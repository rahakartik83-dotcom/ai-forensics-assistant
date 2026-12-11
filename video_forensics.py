from base64 import b64encode
from functools import lru_cache
from hashlib import sha256
from io import BytesIO
import json
import math
from pathlib import Path
import shutil
import subprocess
import tempfile

from fastapi import HTTPException
import joblib
from PIL import Image
from video_features import extract_video_features
from trained_video_check import analyze_trained_video

MAX_BYTES = 100 * 1024 * 1024
MAX_SECONDS = 120
FORMATS = {".mp4", ".mov", ".webm"}
MOV_FORMATS = {"mov", "mp4", "m4a", "3gp", "3g2", "mj2"}
WEBM_FORMATS = {"matroska", "webm"}


def run_decoder(binary, args, timeout):
    return subprocess.run(
        [binary, "-v", "error", "-protocol_whitelist", "file,pipe", *args],
        capture_output=True, check=True, timeout=timeout,
        creationflags=subprocess.CREATE_NO_WINDOW,
    ).stdout


@lru_cache(maxsize=1)
def load_motion_detector():
    return joblib.load(Path(__file__).with_name("video-training") / "trained-video.joblib")


def motion_evidence(path):
    try:
        features = extract_video_features(path)
        trained = load_motion_detector()
    except (OSError, ValueError):
        return None
    score = float(trained["model"].predict_proba(features[None, :])[0, 1])
    return {"score": score, "cutoff": trained["cutoff"], "flagged": score >= trained["cutoff"]}


def read_video(file, detector):
    suffix = Path(file.filename or "").suffix.lower()
    if suffix not in FORMATS:
        raise HTTPException(400, "Use an MP4, MOV, or WebM video.")
    ffmpeg, ffprobe = shutil.which("ffmpeg"), shutil.which("ffprobe")
    if not ffmpeg or not ffprobe:
        raise HTTPException(503, "The local video decoder is unavailable.")

    digest = sha256()
    size = 0
    with tempfile.TemporaryDirectory(prefix="video-scan-") as temp:
        path = str(Path(temp) / ("upload" + suffix))
        with open(path, "wb") as saved:
            while chunk := file.file.read(1024 * 1024):
                size += len(chunk)
                if size > MAX_BYTES:
                    raise HTTPException(400, "Use a video that is 100 MB or smaller.")
                digest.update(chunk)
                saved.write(chunk)

        try:
            probe = json.loads(run_decoder(ffprobe, ["-show_streams", "-show_format", "-of", "json", path], 15))
            container = probe["format"]
            formats = set(container["format_name"].split(","))
            if not formats & (WEBM_FORMATS if suffix == ".webm" else MOV_FORMATS):
                raise ValueError("Unsupported container")
            stream = next(s for s in probe["streams"] if s.get("codec_type") == "video" and not s.get("disposition", {}).get("attached_pic"))
            duration = float(stream.get("duration") or container["duration"])
            if not math.isfinite(duration) or duration <= 0:
                raise ValueError("Invalid duration")
            width, height = int(stream["width"]), int(stream["height"])
            if not (0 < width <= 4096 and 0 < height <= 4096):
                raise ValueError("Unsupported frame size")
        except (OSError, subprocess.SubprocessError, ValueError, KeyError, StopIteration):
            raise HTTPException(400, "Could not read this video. Use a supported file up to 4096 pixels per side.") from None

        if duration > MAX_SECONDS:
            raise HTTPException(400, "Use a video that is two minutes or shorter.")
        try:
            trained = analyze_trained_video(path, width, height)
        except (OSError, ValueError, RuntimeError):
            trained = None
        motion = motion_evidence(path)
        frames = []
        for fraction in (.10, .30, .50, .70, .90):
            timestamp = duration * fraction
            try:
                png = run_decoder(ffmpeg, [
                    "-ss", f"{timestamp:.4f}", "-threads", "2", "-i", path,
                    "-map", f"0:{stream['index']}", "-frames:v", "1",
                    "-an", "-sn", "-threads", "1", "-c:v", "png", "-f", "image2pipe", "-",
                ], 20)
                with Image.open(BytesIO(png)) as shot:
                    shot.thumbnail((320, 180))
                    thumbnail = BytesIO()
                    shot.convert("RGB").save(thumbnail, format="JPEG", quality=82)
            except (OSError, subprocess.SubprocessError):
                frames.append({"time": round(timestamp, 3), "status": "Frame unavailable"})
                continue

            result = detector.score(png)
            if "confirmation_score" not in result:
                status = "Frame too small to check"
            elif result["verdict"] == "possible AI signal":
                status = "Possible AI signal"
            else:
                status = "No strong AI signs found"
            frames.append({
                "time": round(timestamp, 3), "status": status,
                "confirmation_score": result.get("confirmation_score"),
                "thumbnail": "data:image/jpeg;base64," + b64encode(thumbnail.getvalue()).decode("ascii"),
            })

    checked = sum(r.get("confirmation_score") is not None for r in frames)
    flagged = sum(r["status"] == "Possible AI signal" for r in frames)
    verdict = "Possible AI signs in sampled frames" if flagged else "No strong AI signs in sampled frames" if checked else "No frames could be checked"
    return {
        "filename": file.filename, "duration": round(duration, 3), "bytes": size,
        "resolution": f"{width} × {height}", "codec": stream.get("codec_name"),
        "frame_rate": stream.get("avg_frame_rate"), "audio": any(s.get("codec_type") == "audio" for s in probe["streams"]),
        "sha256": digest.hexdigest(), "checked": checked, "flagged": flagged, "frames": frames, "verdict": verdict, "motion": motion, "trained": trained,
    }



