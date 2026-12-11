"""Restore and verify custom trained .joblib models from separate model storage."""

from __future__ import annotations

import argparse
from hashlib import sha256
import json
import os
from pathlib import Path
import shutil
from urllib.parse import quote
from urllib.request import urlopen


ROOT = Path(__file__).resolve().parent
MANIFEST_PATH = ROOT / "custom_models_manifest.json"
BACKEND_DIR = ROOT / "backend" if (ROOT / "backend").is_dir() else ROOT


def file_sha256(path: Path) -> str:
    digest = sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def build_url(base_url: str, rel_path: str, sas_token: str) -> str:
    base = base_url.rstrip("/")
    encoded_rel = "/".join(quote(part) for part in rel_path.split("/"))
    url = f"{base}/{encoded_rel}"
    if sas_token:
        sep = "&" if "?" in url else "?"
        url = f"{url}{sep}{sas_token.lstrip('?')}"
    return url


def download_from_hf(repo_id: str, rel_path: str, target: Path, token: str | None) -> None:
    os.environ.pop("HF_HUB_OFFLINE", None)
    from huggingface_hub import hf_hub_download

    cached = Path(
        hf_hub_download(
            repo_id=repo_id,
            filename=rel_path,
            repo_type="model",
            token=token or None,
        )
    )
    shutil.copy2(cached, target)


def restore_models(verify_only: bool = False) -> None:
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    base_url = os.getenv("CUSTOM_MODELS_BASE_URL", "").strip()
    sas_token = os.getenv("CUSTOM_MODELS_SAS_TOKEN", "").strip()
    hf_repo = os.getenv("HF_CUSTOM_MODELS_REPO", "").strip()
    hf_token = os.getenv("HF_TOKEN", "").strip() or None

    for entry in manifest["models"]:
        rel_path = entry["path"]
        expected_hash = entry["sha256"]
        target = BACKEND_DIR / rel_path

        if target.is_file() and file_sha256(target) == expected_hash:
            print(f"OK (cached): {rel_path}")
            continue

        if verify_only:
            raise RuntimeError(f"Missing or invalid custom model: {rel_path}")

        target.parent.mkdir(parents=True, exist_ok=True)
        if hf_repo:
            print(f"Downloading {rel_path} from HF repo {hf_repo}...")
            download_from_hf(hf_repo, rel_path, target, hf_token)
        elif base_url:
            url = build_url(base_url, rel_path, sas_token)
            print(f"Downloading {rel_path}...")
            with urlopen(url, timeout=120) as response, target.open("wb") as output:
                shutil.copyfileobj(response, output)
        else:
            raise RuntimeError(
                f"Custom model {rel_path} is missing locally and neither "
                "HF_CUSTOM_MODELS_REPO nor CUSTOM_MODELS_BASE_URL is set."
            )

        actual_hash = file_sha256(target)
        if actual_hash != expected_hash:
            target.unlink(missing_ok=True)
            raise RuntimeError(
                f"Checksum mismatch for {rel_path}: expected {expected_hash}, got {actual_hash}"
            )
        print(f"OK (restored): {rel_path}")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--verify-only",
        action="store_true",
        help="Verify all custom models exist locally with matching SHA-256 checksums.",
    )
    args = parser.parse_args()
    restore_models(verify_only=args.verify_only)


if __name__ == "__main__":
    main()
