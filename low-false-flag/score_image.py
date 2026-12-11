"""Score an image with the low-false-flag detector."""
import argparse
from functools import cached_property
from io import BytesIO
import json
from pathlib import Path

import joblib
from PIL import Image
import torch
from transformers import CLIPImageProcessor, CLIPVisionModel, pipeline

from metadata import run_metadata

CONFIRMATION_CUTOFF = 0.5
CLIP_ID = "openai/clip-vit-large-patch14"
CLIP_REVISION = "32bd64288804d66eefd0ccbe215aa642df71cc41"
DETECTOR_ID = "Organika/sdxl-detector"
DETECTOR_REVISION = "b37fede8562cb72b89ec201c0987f96ba21b518a"


class Detector:
    @cached_property
    def verifier(self):
        return pipeline("image-classification", model=DETECTOR_ID, revision=DETECTOR_REVISION, device=-1)

    @cached_property
    def encoder(self):
        return CLIPVisionModel.from_pretrained(CLIP_ID, revision=CLIP_REVISION).eval()

    @cached_property
    def processor(self):
        return CLIPImageProcessor.from_pretrained(CLIP_ID, revision=CLIP_REVISION)

    @cached_property
    def trained(self):
        return joblib.load(Path(__file__).with_name("source_adapted.joblib"))

    def score(self, data):
        with Image.open(BytesIO(data)) as image:
            provenance_score, notes = run_metadata(image, raw_bytes=data)
            if provenance_score >= 0.85 and ("C2PA" in notes[0] or "IPTC" in notes[0]):
                return {"verdict": "AI provenance claim found", "evidence": notes[0]}
            width, height = image.size
            if min(width, height) < 512:
                return {"verdict": "inconclusive", "evidence": "Visual confirmation requires at least 512 pixels on each side"}
            x, y = (width - 512) // 2, (height - 512) // 2
            crop = image.convert("RGB").crop((x, y, x + 512, y + 512))

        scores = self.verifier(crop, top_k=None)
        probability = next(item["score"] for item in scores if item["label"].lower() == "artificial")
        if probability < CONFIRMATION_CUTOFF:
            return {"verdict": "inconclusive", "confirmation_score": probability}

        with torch.inference_mode():
            inputs = self.processor(images=crop, return_tensors="pt")
            layers = self.encoder(**inputs, output_hidden_states=True).hidden_states
            features = torch.cat([layers[layer][:, 0] for layer in (12, 16, 20, 24)], dim=1).numpy()
        artifact = self.trained
        score = float(artifact["model"].decision_function(artifact["scaler"].transform(features))[0])
        return {
            "verdict": "possible AI signal" if score >= artifact["threshold"] else "inconclusive",
            "confirmation_score": probability,
            "trained_score": score,
        }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("images", nargs="+", type=Path)
    args = parser.parse_args()
    torch.set_num_threads(4)
    detector = Detector()
    for path in args.images:
        print(json.dumps({"image": str(path), **detector.score(path.read_bytes())}))


if __name__ == "__main__":
    main()

