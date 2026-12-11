import os
import uuid
import hashlib
from io import BytesIO
from PIL import Image
from fastapi import APIRouter, UploadFile, File, HTTPException
import config
from detectors import run_image_model, run_ela, run_frequency, run_noise, run_metadata
from services.fusion import fuse_signals
from services.cleanup import clean_expired_heatmaps

router = APIRouter()

# Measured error rates from backend/models/app_results.txt (Full-Size Original Images)
BASELINE_STATS = {
    "model_name": "Organika/sdxl-detector",
    "evaluation_mode": "full_size",
    "overall_accuracy_pct": 57.51,
    "total_heldout_tested": 1784,
    "heldout_ai_tested": 1349,
    "heldout_real_tested": 435,
    "ai_recall_pct": 54.04,
    "ai_miss_rate_pct": 45.96,
    "real_fpr_pct": 31.72,
    "strong_ai_recall_pct": 45.00,
    "strong_ai_real_fpr_pct": 22.76,
    "generator_recalls": [
        {"generator": "dalle3", "dataset": "marco-willi/synthbuster-plus", "n": 200, "recall_pct": 96.50, "strong_ai_pct": 94.50},
        {"generator": "midjourney-v5", "dataset": "marco-willi/synthbuster-plus", "n": 200, "recall_pct": 76.00, "strong_ai_pct": 69.50},
        {"generator": "FLUX.1-dev", "dataset": "LukasT9/Flux-1-Dev-Images-1k", "n": 349, "recall_pct": 53.01, "strong_ai_pct": 37.54},
        {"generator": "imagen3", "dataset": "marco-willi/synthbuster-plus", "n": 200, "recall_pct": 42.50, "strong_ai_pct": 33.50},
        {"generator": "FLUX.1-dev", "dataset": "marco-willi/synthbuster-plus", "n": 200, "recall_pct": 31.50, "strong_ai_pct": 24.50},
        {"generator": "SD3-medium", "dataset": "marco-willi/synthbuster-plus", "n": 200, "recall_pct": 25.50, "strong_ai_pct": 16.00},
    ],
    "real_source_fprs": [
        {"source": "Sadhana-24/StreetView-Image-Dataset-10K", "n": 397, "fpr_pct": 33.25, "strong_ai_pct": 23.68},
        {"source": "AbdoTW/COCO_2014", "n": 38, "fpr_pct": 15.79, "strong_ai_pct": 13.16},
    ],
    "crop_512_note": {
        "overall_accuracy_pct": 70.52,
        "ai_recall_pct": 68.05,
        "real_fpr_pct": 21.84,
        "description": "512x512 center crops previously yielded 70.52% accuracy (68.05% recall, 21.84% real FPR) on the same held-out test rows."
    }
}

DISCLAIMER_TEXT = (
    "A missing watermark does not prove an image is real. "
    "'No strong AI indicators found' does not prove an image is authentic. "
    "This tool can be wrong in both directions."
)

def validate_image(file: UploadFile, content: bytes):
    ext = file.filename.split(".")[-1].lower() if "." in file.filename else ""
    if ext not in config.ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type. Allowed formats: {', '.join(config.ALLOWED_EXTENSIONS)}"
        )
    if len(content) > config.MAX_FILE_SIZE:
        raise HTTPException(
            status_code=400,
            detail=f"File exceeds maximum allowed size of {config.MAX_FILE_SIZE // (1024 * 1024)} MB."
        )

@router.post("/api/analyze/image")
@router.post("/api/analyze")
async def analyze_image(file: UploadFile = File(...)):
    content = await file.read()
    validate_image(file, content)

    sha256 = hashlib.sha256(content).hexdigest()

    try:
        img = Image.open(BytesIO(content))
        img.load()
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid image file: {str(e)}")

    os.makedirs(config.UPLOAD_DIR, exist_ok=True)
    scan_id = f"AFA-2026-{uuid.uuid4().hex[:6].upper()}"

    heatmap_filename = f"heatmap_{uuid.uuid4().hex[:12]}.png"
    heatmap_disk_path = os.path.join(config.UPLOAD_DIR, heatmap_filename)
    heatmap_url = f"/uploads/{heatmap_filename}"

    # 1. Run primary Organika/sdxl-detector
    model_score, model_findings = run_image_model(img)

    # 2. Run auxiliary forensic checks
    ela_score, ela_findings, _ = run_ela(img, output_path=heatmap_disk_path)
    freq_score, freq_findings = run_frequency(img)
    noise_score, noise_findings = run_noise(img)
    meta_score, meta_findings = run_metadata(img, raw_bytes=content)

    signals = [
        {"name": "image_model", "score": model_score, "note": model_findings[0] if model_findings else ""},
        {"name": "ela", "score": ela_score, "note": ela_findings[0] if ela_findings else ""},
        {"name": "frequency", "score": freq_score, "note": freq_findings[0] if freq_findings else ""},
        {"name": "noise", "score": noise_score, "note": noise_findings[0] if noise_findings else ""},
        {"name": "metadata", "score": meta_score, "note": meta_findings[0] if meta_findings else ""},
    ]

    # 3. Fuse signals using Organika/sdxl-detector and explicit metadata provenance rule
    fusion = fuse_signals(signals, heatmap_url=heatmap_url)

    clean_expired_heatmaps(config.UPLOAD_DIR, max_age_seconds=config.HEATMAP_RETENTION_SECONDS)

    verdict = fusion["verdict"]
    if verdict == "strong AI indicators":
        assessment = "Strong AI Indicators"
    elif verdict == "possible AI signal (unverified)":
        assessment = "Possible AI Signal (Unverified)"
    elif verdict == "no strong AI indicators found":
        assessment = "No Strong AI Indicators Found"
    else:
        assessment = "Inconclusive"

    evidence_cards = [
        {
            "id": "ai-model",
            "title": "Organika SDXL Detector",
            "value": f"{round(model_score * 100, 2)}%",
            "status": "warning" if model_score >= config.THRESHOLD_STRONG_AI else ("warning" if model_score >= config.THRESHOLD_INCONCLUSIVE_LOW else "success"),
            "description": model_findings[0] if model_findings else "",
            "icon": "Cpu",
        },
        {
            "id": "metadata",
            "title": "Metadata & Provenance",
            "value": "Explicit AI Marker" if meta_score >= 0.85 else ("Camera Hardware EXIF" if meta_score <= 0.10 else "No EXIF Found"),
            "status": "danger" if meta_score >= 0.85 else ("warning" if meta_score > 0.10 else "success"),
            "description": meta_findings[0] if meta_findings else "",
            "icon": "FileCode",
        },
        {
            "id": "ela",
            "title": "Error Level Analysis",
            "value": f"Score {ela_score}",
            "status": "danger" if ela_score >= 0.6 else ("warning" if ela_score >= 0.4 else "success"),
            "description": ela_findings[0] if ela_findings else "",
            "icon": "Scan",
        },
        {
            "id": "frequency",
            "title": "Frequency Spectrum",
            "value": f"Score {freq_score}",
            "status": "danger" if freq_score >= 0.6 else ("warning" if freq_score >= 0.4 else "success"),
            "description": freq_findings[0] if freq_findings else "",
            "icon": "Layers",
        },
        {
            "id": "noise",
            "title": "Sensor Noise",
            "value": f"Score {noise_score}",
            "status": "danger" if noise_score >= 0.6 else ("warning" if noise_score >= 0.4 else "success"),
            "description": noise_findings[0] if noise_findings else "",
            "icon": "Layers",
        },
    ]

    if fusion.get("forced_by_metadata"):
        summary_text = (
            f"Verdict: {verdict.upper()}. An explicit AI provenance marker was detected in the file container "
            f"({fusion.get('reason')}). Model visual score P(artificial) = {model_score:.4f}."
        )
    else:
        summary_text = (
            f"Verdict: {verdict.upper()}. Evaluated with Organika/sdxl-detector yielding P(artificial) = "
            f"{model_score:.4f} ({round(model_score * 100, 2)}%). No explicit AI provenance markers were detected in metadata."
        )

    return {
        "success": True,
        "id": scan_id,
        "filename": file.filename,
        "sha256": sha256,
        "resolution": f"{img.width} x {img.height} px",
        "fileType": "image",
        "verdict": verdict,
        "assessment": assessment,
        "confidence": fusion["confidence"],
        "final_score": fusion["final_score"],
        "ai_probability": model_score,
        "aiScore": model_score,
        "forced_by_metadata": fusion.get("forced_by_metadata", False),
        "reason": fusion.get("reason"),
        "disclaimer": DISCLAIMER_TEXT,
        "baseline_stats": BASELINE_STATS,
        "signals": fusion["signals"],
        "heatmap_url": fusion["heatmap_url"],
        "heatmapUrl": fusion["heatmap_url"],
        "evidenceCards": evidence_cards,
        "summary": summary_text,
    }
