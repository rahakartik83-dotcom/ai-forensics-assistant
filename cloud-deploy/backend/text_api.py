from functools import lru_cache
from io import BytesIO
from pathlib import Path
import subprocess
import sys
import tempfile
from threading import Lock
from typing import Literal

from fastapi import FastAPI, File, HTTPException, UploadFile
from PIL import Image, ImageOps
import joblib
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import torch
from transformers import AutoModelForSequenceClassification, AutoTokenizer

sys.path.insert(0, str(Path(__file__).with_name('text-training') / 'modern'))
from v8_detector import Detector

modern_detector = Detector()
modern_inference_lock = Lock()

MODEL = "fakespot-ai/roberta-base-ai-text-detection-v1"
torch.set_num_threads(4)
@lru_cache(maxsize=1)
def legacy_model():
    revision = "f9cdb14d1f8b105f597d80fa7b56f20c6ea0e9db"
    tokenizer = AutoTokenizer.from_pretrained(MODEL, revision=revision, trust_remote_code=False)
    model = AutoModelForSequenceClassification.from_pretrained(
        MODEL, revision=revision, trust_remote_code=False, use_safetensors=True
    ).eval()
    labels = {int(k): str(v).lower() for k, v in model.config.id2label.items()}
    ai_index = next(i for i, label in labels.items() if "ai" in label or "generated" in label)
    return tokenizer, model, ai_index

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["http://127.0.0.1:5174", "http://localhost:5174"], allow_methods=["POST"], allow_headers=["Content-Type"])


class Request(BaseModel):
    text: str = Field(max_length=12000)
    detector: Literal['general', 'qa', 'raid', 'legacy'] = 'general'


@lru_cache(maxsize=2)
def load_trained_detector(detector):
    filename = {"qa": "hc3-text.joblib", "raid": "raid-general.joblib"}[detector]
    return joblib.load(Path(__file__).with_name("text-training") / filename)


@app.post("/api/analyze/text")
def analyze_text(request: Request):
    words = len(request.text.split())
    if words < 50:
        raise HTTPException(400, "Paste at least 50 words for the text check.")
    normalized = " ".join(request.text.split())
    if request.detector == "general":
        with modern_inference_lock:
            result = modern_detector.score(normalized)
        return {**result, "words": words, "detector": "general"}
    if request.detector in ("qa", "raid"):
        detector = load_trained_detector(request.detector)
        score = float(detector["model"].predict_proba([normalized])[0, 1])
        cutoff = detector["cutoff"]
        strong_cutoff = .90 if request.detector == "qa" else cutoff
        verdict = "Strong AI-writing signal" if score >= strong_cutoff else "No strong AI-writing signal" if score < cutoff else "Mixed signal"
        return {"verdict": verdict, "score": score, "words": words, "detector": request.detector}
    tokenizer, model, ai_index = legacy_model()
    ids = tokenizer.encode(normalized, add_special_tokens=False, verbose=False)
    # Review every chunk and weight scores by the amount of text in each.
    size = 510
    chunks = [ids[i:i + size] for i in range(0, len(ids), size)]
    probabilities = []
    with torch.inference_mode():
        for chunk in chunks:
            inputs = torch.tensor([[tokenizer.cls_token_id, *chunk, tokenizer.sep_token_id]])
            probabilities.append(float(model(inputs).logits.softmax(dim=-1)[0, ai_index]))
    score = sum(len(chunk) * p for chunk, p in zip(chunks, probabilities)) / len(ids)
    verdict = "Strong AI-writing signal" if score >= .90 else "No strong AI-writing signal" if score <= .10 else "Mixed signal"
    return {"verdict": verdict, "score": score, "words": words, "sections": len(chunks)}




@app.post("/api/analyze/text/extract")
def extract_text(file: UploadFile = File(...)):
    payload = file.file.read(10 * 1024 * 1024 + 1)
    if len(payload) > 10 * 1024 * 1024:
        raise HTTPException(400, "Use an image that is 10 MB or smaller.")
    try:
        with Image.open(BytesIO(payload)) as image:
            if image.format not in {"JPEG", "PNG", "WEBP"}:
                raise HTTPException(400, "Use a JPG, PNG, or WebP image.")
            if image.width * image.height > 40_000_000:
                raise HTTPException(400, "Use an image smaller than 40 megapixels.")
            image = ImageOps.exif_transpose(image).convert("RGB")
            image.thumbnail((2500, 2500))
    except (OSError, Image.DecompressionBombError):
        raise HTTPException(400, "The image could not be opened.") from None

    with tempfile.TemporaryDirectory() as temp:
        image_path = Path(temp) / "image.png"
        image.save(image_path)
        try:
            result = subprocess.run(
                ["tesseract", str(image_path), "stdout", "-l", "eng", "--psm", "3"],
                capture_output=True, encoding="utf-8", errors="replace", timeout=30, check=True,
            )
        except (OSError, subprocess.SubprocessError):
            raise HTTPException(503, "The text reader couldn't read this image.") from None
    text = result.stdout.strip()
    if not text:
        raise HTTPException(422, "No readable English text found. Try a clearer image.")
    return {"text": text}






