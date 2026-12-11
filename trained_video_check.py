from functools import lru_cache
from importlib.util import spec_from_file_location, module_from_spec
from pathlib import Path

import joblib
import numpy as np

from native_patch_features import clip_features

root = Path(__file__).resolve().parent / "video-training" / "waverep"
HIGH_RESOLUTION_MIN_SIDE = 400


@lru_cache(maxsize=1)
def low_resolution_model():
    return joblib.load(root / "native-spectral.joblib")


@lru_cache(maxsize=1)
def wave_rep():
    spec = spec_from_file_location("local_waverep", root / "score_wave.py")
    module = module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def analyze_trained_video(path, width, height):
    if min(width, height) < HIGH_RESOLUTION_MIN_SIDE:
        values = clip_features(path)
        if values is None:
            return None
        bundle = low_resolution_model()
        score = float(bundle["model"].predict_proba([values])[0, 1])
        return {"name": "Low-resolution texture", "flagged": score >= bundle["cutoff"]}
    module = wave_rep()
    samples = module.frames(path)
    if not samples:
        return None
    score = float(np.mean(module.score_batch([samples])[0]))
    return {"name": "WaveRep frame artifacts", "flagged": score >= 0.0}

