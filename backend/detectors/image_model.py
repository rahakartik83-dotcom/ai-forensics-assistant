from PIL import Image
from transformers import pipeline
import config

_sdxl_pipeline = None

def get_sdxl_detector():
    """
    Loads Organika/sdxl-detector with the transformers image-classification pipeline.
    """
    global _sdxl_pipeline
    if _sdxl_pipeline is None:
        _sdxl_pipeline = pipeline("image-classification", model="Organika/sdxl-detector", device=-1)
    return _sdxl_pipeline

def predict_sdxl_artificial_prob(img: Image.Image) -> float:
    """
    Runs Organika/sdxl-detector on an uploaded image and extracts P('artificial').
    """
    classifier = get_sdxl_detector()
    rgb = img.convert("RGB")
    outputs = classifier(rgb)

    ai_prob = 0.5
    for item in outputs:
        lbl = item["label"].lower()
        score = float(item["score"])
        if lbl in ("artificial", "fake", "ai"):
            ai_prob = score
            break
        if lbl in ("human", "real"):
            ai_prob = 1.0 - score
            break
    return max(0.0, min(1.0, float(ai_prob)))

def get_verdict_from_prob(p_artificial: float) -> str:
    """
    Maps P('artificial') to operational verdicts for image-model-only analysis:
    - The image model alone can NEVER produce "strong AI indicators".
    - P(artificial) >= 0.90: "possible AI signal (unverified)"
    - 0.20 to 0.90: "inconclusive"
    - below 0.20: "no strong AI indicators found"
    """
    if p_artificial >= config.THRESHOLD_STRONG_AI:
        return "possible AI signal (unverified)"
    elif p_artificial >= config.THRESHOLD_INCONCLUSIVE_LOW:
        return "inconclusive"
    else:
        return "no strong AI indicators found"

def run_image_model(img: Image.Image) -> tuple[float, list[str]]:
    """
    Wraps predict_sdxl_artificial_prob for the multi-signal telemetry array.
    """
    ai_score = round(predict_sdxl_artificial_prob(img), 4)
    pct = round(ai_score * 100, 1)
    verdict = get_verdict_from_prob(ai_score)
    note = f"Organika/sdxl-detector scored P(artificial) = {ai_score:.4f} ({pct}%) -> {verdict}"
    return ai_score, [note]

