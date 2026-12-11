import os
import io
from PIL import Image
from PIL.ExifTags import TAGS

AI_KEYWORDS = [
    "midjourney", "stable diffusion", "stablediffusion", "dall-e", "dalle",
    "comfyui", "novelai", "deepfloyd", "civitai", "adobe firefly", "firefly"
]

def run_metadata(img: Image.Image, raw_bytes: bytes = None) -> tuple[float, list[str]]:
    findings = []
    has_camera_exif = False
    ai_signature = None

    # 1. Inspect raw bytes for C2PA / IPTC DigitalSourceType AI standard values
    # Note: Provenance score depends strictly on AI-generated DigitalSourceType, NOT on C2PA presence alone.
    if raw_bytes is None:
        try:
            if hasattr(img, "filename") and img.filename and os.path.exists(img.filename):
                with open(img.filename, "rb") as f:
                    raw_bytes = f.read(2 * 1024 * 1024)
            elif hasattr(img, "fp"):
                if hasattr(img.fp, "getvalue"):
                    raw_bytes = img.fp.getvalue()
                elif hasattr(img.fp, "seek") and hasattr(img.fp, "read"):
                    pos = img.fp.tell()
                    img.fp.seek(0)
                    raw_bytes = img.fp.read(2 * 1024 * 1024)
                    img.fp.seek(pos)
        except Exception:
            pass

    if raw_bytes:
        if b"trainedAlgorithmicMedia" in raw_bytes:
            if b"c2pa" in raw_bytes or b"jumb" in raw_bytes:
                ai_signature = "C2PA manifest asserts trainedAlgorithmicMedia"
            else:
                ai_signature = "IPTC DigitalSourceType: trainedAlgorithmicMedia"
        elif b"compositeSynthetic" in raw_bytes:
            if b"c2pa" in raw_bytes or b"jumb" in raw_bytes:
                ai_signature = "C2PA manifest asserts compositeSynthetic"
            else:
                ai_signature = "IPTC DigitalSourceType: compositeSynthetic"

    # 2. Check PNG info chunks and comments
    if not ai_signature:
        info_text = " ".join(f"{k} {v}" for k, v in img.info.items()).lower()
        for kw in AI_KEYWORDS:
            if kw in info_text:
                ai_signature = f"Generator metadata tag: {kw}"
                break
        if not ai_signature:
            if "trainedalgorithmicmedia" in info_text:
                ai_signature = "IPTC DigitalSourceType: trainedAlgorithmicMedia"

    # 3. Check EXIF tags
    try:
        exif = img.getexif()
        if exif:
            for tag_id, val in exif.items():
                tag_name = TAGS.get(tag_id, str(tag_id))
                val_str = str(val).lower()
                if not ai_signature:
                    for kw in AI_KEYWORDS:
                        if kw in val_str:
                            ai_signature = f"EXIF metadata generator tag: {kw}"
                            break
                    if "trainedalgorithmicmedia" in val_str:
                        ai_signature = "IPTC DigitalSourceType: trainedAlgorithmicMedia"
                if tag_name in ("Make", "Model", "FNumber", "ExposureTime", "ISOSpeedRatings"):
                    has_camera_exif = True
    except Exception:
        pass

    if ai_signature:
        score = 0.99
        findings.append(f"Explicit AI provenance marker found in metadata: {ai_signature}")
    elif has_camera_exif:
        score = 0.05
        findings.append("Camera hardware provenance tags present in EXIF")
    else:
        score = 0.20
        findings.append("No camera EXIF metadata found (typical for web exports; does not confirm manipulation)")

    return score, findings

