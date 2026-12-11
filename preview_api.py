from hashlib import sha256
from io import BytesIO
from pathlib import Path
from uuid import uuid4
import sys
from threading import Lock

import httpx
from fastapi import FastAPI, File, HTTPException, Request, UploadFile
from fastapi.responses import FileResponse, Response
from fastapi.staticfiles import StaticFiles
from PIL import Image, UnidentifiedImageError
import torch

root = Path(__file__).resolve().parent
sys.path.insert(0, str(root / "low-false-flag"))
sys.path.insert(0, str(root / 'image-training'))
from score_image import Detector
from metadata import run_metadata
from visual_detector import VisualDetector
from video_forensics import read_video

torch.set_num_threads(4)
detector = Detector()
image_detector = VisualDetector()
image_inference_lock = Lock()
app = FastAPI(title="AI Forensics Assistant local preview")
dist = root / "site-preview" / "dist"
app.mount("/assets", StaticFiles(directory=dist / "assets"), name="assets")


@app.get("/api/health")
def health():
    return {"status": "healthy", "detector": "trained-image-detector"}


@app.post("/api/analyze/image")
@app.post("/api/analyze")
def analyze(file: UploadFile = File(...)):
    if Path(file.filename or "").suffix.lower() not in {".jpg", ".jpeg", ".png", ".webp"}:
        raise HTTPException(400, "Use a JPG, PNG, or WebP image.")
    data = file.file.read(10 * 1024 * 1024 + 1)
    if len(data) > 10 * 1024 * 1024:
        raise HTTPException(400, "The image must be 10 MB or smaller.")
    try:
        with Image.open(BytesIO(data)) as image:
            image.load()
            width, height = image.size
            provenance_score, notes = run_metadata(image, raw_bytes=data)
            found_claim = provenance_score >= 0.85 and any(tag in notes[0] for tag in ("C2PA", "IPTC"))
            if found_claim:
                result = {"verdict": "AI provenance claim found", "evidence": notes[0]}
            else:
                with image_inference_lock:
                    flagged = image_detector.flags_ai(image.convert("RGB"))
                result = {"verdict": "possible AI signal" if flagged else "inconclusive"}
    except (UnidentifiedImageError, OSError, Image.DecompressionBombError):
        raise HTTPException(400, "The image could not be decoded.") from None
    found_claim = result["verdict"] == "AI provenance claim found"
    possible = result["verdict"] == "possible AI signal"
    assessment = "AI Provenance Claim Found" if found_claim else "Possible AI Signal (Unverified)" if possible else "Inconclusive"
    summary = (
        "The file contains an AI provenance claim. Its signature was not verified."
        if found_claim else
        "The image checker found visual signs often seen in AI-generated images."
        if possible else
        result.get("evidence", "The image checker found no strong visual signs of AI generation.")
    )
    note = result.get("evidence", summary)
    evidence = [{"id": "preview", "title": "Image check", "value": assessment,
                 "status": "warning" if possible else "neutral", "description": summary, "icon": "Cpu"}]
    return {
        "success": True, "id": f"AFA-{uuid4().hex[:8].upper()}", "filename": file.filename,
        "sha256": sha256(data).hexdigest(), "resolution": f"{width} x {height} px",
        "fileType": "image", "assessment": assessment, "status": assessment,
        "verdict": "metadata claim" if found_claim else "possible AI signal (unverified)" if possible else "inconclusive",
        "summary": summary, "evidenceCards": evidence, "reason": note,
        "signals": [{"name": "metadata", "score": .99, "note": note}] if found_claim else [],
        "forced_by_metadata": found_claim,
    }


@app.post("/api/analyze/video")
def analyze_video(file: UploadFile = File(...)):
    return read_video(file, detector)


@app.post("/api/analyze/text")
@app.post("/api/analyze/text/extract")
async def forward_text(request: Request):
    is_upload = request.url.path.endswith("/extract")
    limit = (10 * 1024 * 1024 + 64 * 1024) if is_upload else (128 * 1024)
    body = bytearray()
    async for chunk in request.stream():
        if len(body) + len(chunk) > limit:
            raise HTTPException(413, "The request exceeds the upload limit.")
        body.extend(chunk)
    try:
        async with httpx.AsyncClient(timeout=100, trust_env=False) as client:
            upstream = await client.post(
                "http://127.0.0.1:5175" + request.url.path,
                content=bytes(body),
                headers={"Content-Type": request.headers.get("content-type", "")},
            )
    except httpx.RequestError:
        raise HTTPException(503, "The text service is temporarily unavailable.") from None
    return Response(upstream.content, status_code=upstream.status_code, media_type="application/json")


@app.get("/{route:path}")
def frontend(route: str):
    asset = dist / route
    if route in {"favicon.svg", "icons.svg"} and asset.is_file():
        return FileResponse(asset)
    return FileResponse(dist / "index.html")




