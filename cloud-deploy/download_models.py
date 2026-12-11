from hashlib import file_digest
from pathlib import Path
import shutil
from urllib.request import urlopen

from huggingface_hub import snapshot_download

image_files = ["config.json", "preprocessor_config.json", "model.safetensors"]
text_files = ["config.json", "tokenizer.json", "tokenizer_config.json", "model.safetensors"]

snapshot_download("Tamarillo/ai-image-forensics-guard-base",
                  revision="5788b8d2b073f19747034ce13582c2ad8e460a99",
                  allow_patterns=image_files, local_dir="/app/image-training/tamarillo")
snapshot_download("nakas/gpttrace-v8s-1b",
                  revision="80ab78ad0a5a7072ac91cbc72904e6b1ee0c8cc1",
                  allow_patterns=["model/" + file for file in text_files],
                  local_dir="/app/text-training/modern/v8")
for name, revision, files in (
    ("openai/clip-vit-large-patch14", "32bd64288804d66eefd0ccbe215aa642df71cc41", image_files),
    ("Organika/sdxl-detector", "b37fede8562cb72b89ec201c0987f96ba21b518a", image_files),
    ("fakespot-ai/roberta-base-ai-text-detection-v1", "f9cdb14d1f8b105f597d80fa7b56f20c6ea0e9db",
     text_files + ["merges.txt", "vocab.json", "special_tokens_map.json"]),
):
    snapshot_download(name, revision=revision, allow_patterns=files)

checkpoint = Path("/app/video-training/waverep/weights_dinov2_G4.ckpt")
checkpoint.parent.mkdir(parents=True, exist_ok=True)
expected_digest = "50d639049d928986ba7d69861a4fe4f3e7afbba1843e3e089cdf6b4748f53d5b"
try:
    with urlopen("https://www.grip.unina.it/download/prog/WaveRep_SynthVideoDet/weights_dinov2_G4.ckpt",
                 timeout=20) as response, checkpoint.open("wb") as output:
        shutil.copyfileobj(response, output)
    with checkpoint.open("rb") as model:
        if file_digest(model, "sha256").hexdigest() != expected_digest:
            checkpoint.unlink(missing_ok=True)
            print("WaveRep upstream digest mismatch; will restore from model storage at startup.")
except Exception as exc:
    checkpoint.unlink(missing_ok=True)
    print(f"WaveRep upstream download skipped ({exc}); will restore from model storage at startup.")
