import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
UPLOAD_DIR = os.path.join(BASE_DIR, "uploads")
DB_PATH = os.path.join(BASE_DIR, "deepverify.db")

# Vision Classifier Model (Organika/sdxl-detector only)
MODEL_NAME = "Organika/sdxl-detector"
USE_ENSEMBLE = False

# Fixed, untuned operational thresholds for Organika/sdxl-detector P('artificial')
THRESHOLD_STRONG_AI = 0.90
THRESHOLD_INCONCLUSIVE_LOW = 0.20

# Deprecated trained calibrated detector - disabled
USE_TRAINED_MODEL = False

MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB
ALLOWED_EXTENSIONS = {"jpg", "jpeg", "png", "webp"}

# Fallback Weighted Combination Weights (auxiliary forensic telemetry)
WEIGHTS = {
    "image_model": 0.55,
    "ela": 0.15,
    "frequency": 0.10,
    "noise": 0.10,
    "metadata": 0.10,
}

HEATMAP_RETENTION_SECONDS = 300  # 5 minutes

