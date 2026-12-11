import config
from detectors.image_model import get_verdict_from_prob

def fuse_signals(signals: list[dict], heatmap_url: str = None, **kwargs) -> dict:
    """
    Fuses forensic signals using Organika/sdxl-detector and metadata rules:
    - The image model alone can NEVER produce "strong AI indicators".
    - Image-model-only results:
        >= 0.90: "possible AI signal (unverified)"
        0.20 to 0.90: "inconclusive"
        < 0.20: "no strong AI indicators found"
    - ONLY an explicit C2PA or IPTC AI provenance marker may produce "strong AI indicators".
    """
    # 1. Primary AI probability from Organika/sdxl-detector
    model_sig = next((s for s in signals if s["name"] == "image_model"), None)
    ai_prob = float(model_sig["score"]) if model_sig else 0.5

    # 2. Check metadata signal for explicit C2PA or IPTC AI provenance marker
    meta_sig = next((s for s in signals if s["name"] == "metadata"), None)
    meta_note = meta_sig.get("note", "") if meta_sig else ""
    has_explicit_ai_marker = (
        meta_sig is not None
        and meta_sig.get("score", 0.0) >= 0.85
        and ("C2PA" in meta_note or "IPTC" in meta_note)
    )

    if has_explicit_ai_marker:
        verdict = "strong AI indicators"
        reason = meta_sig.get("note", "Explicit AI provenance marker identified in image container metadata")
        confidence = 99.0
        forced_by_metadata = True
    else:
        verdict = get_verdict_from_prob(ai_prob)
        reason = None
        forced_by_metadata = False
        if verdict == "possible AI signal (unverified)":
            confidence = round(ai_prob * 100.0, 1)
        elif verdict == "no strong AI indicators found":
            confidence = round((1.0 - ai_prob) * 100.0, 1)
        else:
            confidence = 50.0

    return {
        "verdict": verdict,
        "confidence": confidence,
        "final_score": round(ai_prob, 4),
        "ai_probability": round(ai_prob, 4),
        "reason": reason,
        "forced_by_metadata": forced_by_metadata,
        "signals": signals,
        "heatmap_url": heatmap_url
    }

