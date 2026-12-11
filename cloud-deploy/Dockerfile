FROM python:3.14-slim-bookworm
ENV PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1 HF_HOME=/opt/model-cache OMP_NUM_THREADS=2 OPENBLAS_NUM_THREADS=2
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates ffmpeg tesseract-ocr tesseract-ocr-eng libgomp1 && rm -rf /var/lib/apt/lists/*
COPY requirements.txt download_models.py restore_custom_models.py custom_models_manifest.json ./
RUN python -m pip install --no-cache-dir torch==2.13.0 torchvision==0.28.0 --index-url https://download.pytorch.org/whl/cpu && python -m pip install --no-cache-dir -r requirements.txt
RUN python download_models.py
COPY backend/ .
RUN useradd --system --create-home appuser \
    && mkdir -p /app/image-training /app/low-false-flag /app/text-training/modern /app/video-training/waverep \
    && chown appuser /app/image-training /app/low-false-flag /app/text-training /app/text-training/modern /app/video-training /app/video-training/waverep
USER appuser
EXPOSE 8080
CMD ["sh", "-c", "HF_HOME=/tmp/hf-restore python restore_custom_models.py && HF_HUB_OFFLINE=1 exec uvicorn preview_api:app --host 0.0.0.0 --port \"${PORT:-8080}\" --workers 1 --limit-concurrency 12"]
