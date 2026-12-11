"""Loopback inference service for an image detector selected by train_image.py."""
from functools import cached_property

from pathlib import Path




import joblib
import numpy as np
import torch

ROOT = Path(__file__).parent





class VisualDetector:
    @cached_property
    def artifact(self):
        return joblib.load(ROOT / 'image-model.joblib')

    @cached_property
    def tamarillo(self):
        from transformers import AutoImageProcessor, AutoModelForImageClassification
        processor = AutoImageProcessor.from_pretrained(ROOT / 'tamarillo', trust_remote_code=False)
        model = AutoModelForImageClassification.from_pretrained(
            ROOT / 'tamarillo', trust_remote_code=False, use_safetensors=True
        ).eval()
        ai = next(int(i) for i, label in model.config.id2label.items()
                  if label.lower() in ('artificial', 'ai', 'fake', 'ai-generated'))
        return processor, model, ai

    @cached_property
    def smaug(self):
        from smaug_image_detect import SmaugImageDetect
        device = 'cuda' if self.artifact['smaug_gpu'] else 'cpu'
        return SmaugImageDetect.from_pretrained(str(ROOT / 'smaug'), device=device)

    @torch.inference_mode()
    def score(self, image):
        kind = self.artifact['kind']
        if kind == 'smaug':
            return float(self.smaug(image, crops=1))
        processor, model, ai = self.tamarillo
        w, h = image.size
        x, y = (w - 512) // 2, (h - 512) // 2
        crop = image.crop((x, y, x + 512, y + 512)) if min(w, h) >= 512 else image
        images = [image] if kind == 'full' else [crop] if kind == 'crop' else [image, crop]
        output = model(**processor(images=images, return_tensors='pt'), output_hidden_states=kind == 'transfer')
        values = (output.logits[:, ai] - output.logits[:, 1 - ai]).float().numpy()
        if kind in ('full', 'crop'):
            return float(values[0])
        if kind == 'transfer':
            values = np.r_[values, output.hidden_states[-1][0].mean(dim=0).float().numpy()]
        if kind == 'fusion':
            values = np.r_[values, self.smaug(image, crops=1)]
        return float(self.artifact['head'].decision_function(values.reshape(1,-1))[0])


    def flags_ai(self, image):
        return self.score(image) >= self.artifact['threshold']

