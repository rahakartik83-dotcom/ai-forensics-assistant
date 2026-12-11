import os
import logging
import torch
import numpy as np
from PIL import Image
from transformers import AutoImageProcessor, AutoModelForImageClassification

logger = logging.getLogger(__name__)

class AIDetector:
    """
    Pretrained Vision Model for AI-generated / Synthetic Image Detection.
    Uses HuggingFace Transformers with PyTorch.
    Model is loaded once, cached in memory, and evaluated on GPU (if available) or CPU.
    """
    _instance = None
    _model = None
    _processor = None
    _device = None
    _artificial_idx = None
    _human_idx = None

    def __new__(cls, *args, **kwargs):
        if cls._instance is None:
            cls._instance = super(AIDetector, cls).__new__(cls)
        return cls._instance

    def __init__(self, model_name="umm-maybe/AI-image-detector"):
        self.model_name = model_name
        self.load_error = None
        self._initialize_model()

    def _initialize_model(self):
        if AIDetector._model is not None:
            return

        try:
            AIDetector._device = "cuda" if torch.cuda.is_available() else "cpu"
            logger.info("Initializing AIDetector on device '%s' with model '%s'...", AIDetector._device, self.model_name)
            
            AIDetector._processor = AutoImageProcessor.from_pretrained(self.model_name)
            AIDetector._model = AutoModelForImageClassification.from_pretrained(self.model_name)
            AIDetector._model.to(AIDetector._device)
            AIDetector._model.eval()

            # Optimize PyTorch CPU multi-threading
            torch.set_num_threads(min(8, os.cpu_count() or 4))

            # Warm-up pass to eliminate initial inference lag
            try:
                dummy_img = Image.new("RGB", (224, 224), color=(128, 128, 128))
                dummy_inputs = AIDetector._processor(images=dummy_img, return_tensors="pt")
                dummy_inputs = {k: v.to(AIDetector._device) for k, v in dummy_inputs.items()}
                with torch.no_grad():
                    _ = AIDetector._model(**dummy_inputs)
            except Exception as _w_err:
                pass

            # Inspect and map labels dynamically
            id2label = AIDetector._model.config.id2label
            logger.info("MODEL LABELS:")
            for idx, label in id2label.items():
                logger.info("  %s -> %s", idx, label)
                lbl_lower = str(label).lower()
                if any(k in lbl_lower for k in ["artificial", "fake", "ai", "synthetic", "generated"]):
                    AIDetector._artificial_idx = int(idx)
                elif any(k in lbl_lower for k in ["human", "real", "authentic", "natural"]):
                    AIDetector._human_idx = int(idx)

            # Fallback if names are non-standard
            if AIDetector._artificial_idx is None:
                AIDetector._artificial_idx = 0
            if AIDetector._human_idx is None:
                AIDetector._human_idx = 1 if len(id2label) > 1 else 0

            logger.info("Mapped AI/Artificial index: %d ('%s'), Human/Real index: %d ('%s')",
                        AIDetector._artificial_idx, id2label.get(AIDetector._artificial_idx),
                        AIDetector._human_idx, id2label.get(AIDetector._human_idx))

        except Exception as e:
            self.load_error = str(e)
            logger.error("Failed to load pretrained vision model '%s': %s", self.model_name, e, exc_info=True)
            AIDetector._model = None
            AIDetector._processor = None

    def analyze(self, image_path_or_pil) -> dict:
        """
        Analyzes an image and returns probability of synthetic AI origin.
        Returns:
            dict containing:
                ai_score: float (0.0 to 1.0, where 1.0 = strong evidence toward AI-generated)
                predicted_class: str ('Synthetic / AI-Generated' or 'Natural / Real')
                model_used: str
                raw_probabilities: dict
                status: 'available' or 'unavailable'
                error: str or None
        """
        if isinstance(image_path_or_pil, str):
            with Image.open(image_path_or_pil) as opened_img:
                image = opened_img.convert("RGB")
        else:
            image = image_path_or_pil.convert("RGB")

        if max(image.size) > 1024:
            image.thumbnail((1024, 1024), Image.Resampling.LANCZOS)

        if AIDetector._model is None or AIDetector._processor is None:
            self._initialize_model()

        if AIDetector._model is None or AIDetector._processor is None:
            logger.warning("AI Detector model is unavailable: %s", self.load_error)
            return {
                "ai_score": None,
                "predicted_class": "Unknown",
                "model_used": self.model_name,
                "raw_probabilities": {},
                "status": "unavailable",
                "error": self.load_error or "Model could not be loaded"
            }

        try:
            # Preprocess image with official image processor
            inputs = AIDetector._processor(images=image, return_tensors="pt")
            inputs = {k: v.to(AIDetector._device) for k, v in inputs.items()}

            with torch.inference_mode():
                outputs = AIDetector._model(**inputs)
                logits = outputs.logits
                probs = torch.nn.functional.softmax(logits, dim=-1)[0].detach().cpu().numpy()

            id2label = AIDetector._model.config.id2label
            raw_probs = {str(id2label.get(i, f"class_{i}")): float(probs[i]) for i in range(len(probs))}

            ai_prob = float(probs[AIDetector._artificial_idx])
            human_prob = float(probs[AIDetector._human_idx]) if AIDetector._human_idx is not None else (1.0 - ai_prob)

            ai_score = round(float(np.clip(ai_prob, 0.0, 1.0)), 4)
            predicted_class = "Synthetic / AI-Generated" if ai_score >= 0.50 else "Natural / Real"

            logger.info("AI DETECTOR INFERENCE:")
            logger.info("  RAW OUTPUT: %s", raw_probs)
            logger.info("  AI SCORE: %.4f (%s)", ai_score, predicted_class)

            return {
                "ai_score": ai_score,
                "human_score": round(human_prob, 4),
                "predicted_class": predicted_class,
                "model_used": self.model_name,
                "raw_probabilities": raw_probs,
                "status": "available",
                "error": None
            }

        except Exception as e:
            logger.error("Inference failed on image: %s", e, exc_info=True)
            return {
                "ai_score": None,
                "predicted_class": "Error",
                "model_used": self.model_name,
                "raw_probabilities": {},
                "status": "unavailable",
                "error": str(e)
            }
