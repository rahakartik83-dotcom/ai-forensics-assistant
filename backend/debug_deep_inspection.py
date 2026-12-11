import os
import torch
import numpy as np
from PIL import Image
from transformers import AutoImageProcessor, AutoModelForImageClassification

def inspect_all():
    model_name = "umm-maybe/AI-image-detector"
    device = "cuda" if torch.cuda.is_available() else "cpu"

    print("=" * 80)
    print(" DEEPVERIFY — DEEP MODEL INFERENCE & PIPELINE INSPECTION")
    print("=" * 80)
    print(f"Device: {device}")
    print(f"Model: {model_name}")

    processor = AutoImageProcessor.from_pretrained(model_name)
    model = AutoModelForImageClassification.from_pretrained(model_name)
    model.to(device)
    model.eval()

    print("\n--- 1. MODEL CONFIGURATION & LABELS ---")
    print(f"Model Architecture: {model.__class__.__name__}")
    print(f"id2label: {model.config.id2label}")
    print(f"label2id: {model.config.label2id}")
    print(f"num_labels: {model.config.num_labels}")

    print("\n--- 2. PROCESSOR CONFIGURATION ---")
    for k, v in processor.to_dict().items():
        print(f"  {k}: {v}")

    # Inspect test images
    test_dir = "test_images"
    image_files = sorted([f for f in os.listdir(test_dir) if f.endswith(('.jpg', '.jpeg', '.png'))])

    print("\n" + "=" * 80)
    print("--- 3. PER-IMAGE RAW INFERENCE INSPECTION ---")
    print("=" * 80)

    for fn in image_files:
        img_path = os.path.join(test_dir, fn)
        with Image.open(img_path) as opened:
            orig_mode = opened.mode
            orig_size = opened.size  # (W, H)
            img_rgb = opened.convert("RGB")
            rgb_mode = img_rgb.mode
            rgb_size = img_rgb.size

        # Preprocessing
        inputs = processor(images=img_rgb, return_tensors="pt")
        pixel_values = inputs["pixel_values"].to(device)
        preprocessed_shape = list(pixel_values.shape)
        min_val = float(pixel_values.min())
        max_val = float(pixel_values.max())
        mean_val = float(pixel_values.mean())

        # Inference
        with torch.no_grad():
            outputs = model(pixel_values=pixel_values)
            logits = outputs.logits[0].detach().cpu()
            probs = torch.nn.functional.softmax(logits, dim=-1).numpy()

        id2label = model.config.id2label
        raw_logits_dict = {id2label[i]: float(logits[i]) for i in range(len(logits))}
        softmax_probs_dict = {id2label[i]: float(probs[i]) for i in range(len(probs))}

        # Find artificial vs human indices
        art_idx = 0 if "art" in id2label[0].lower() else 1
        hum_idx = 1 if art_idx == 0 else 0

        art_prob = float(probs[art_idx])
        hum_prob = float(probs[hum_idx])

        print(f"\nTarget File: {fn}")
        print(f"  1. Raw Logits:                   {raw_logits_dict}")
        print(f"  2. Softmax Probabilities:         {softmax_probs_dict}")
        print(f"  3. model.config.id2label:         {id2label}")
        print(f"  4. Image Dimensions (Original):   {orig_size} [Mode: {orig_mode}]")
        print(f"  5. RGB Mode:                      {rgb_mode} [Size: {rgb_size}]")
        print(f"  6. Tensor Dimensions (Processed): {preprocessed_shape}")
        print(f"     Tensor Value Range:            min={min_val:.3f}, max={max_val:.3f}, mean={mean_val:.3f}")
        print(f"  7. Final Artificial Probability:  {art_prob:.6f} ({art_prob*100:.2f}%)")
        print(f"  8. Final Human Probability:       {hum_prob:.6f} ({hum_prob*100:.2f}%)")
        print(f"  9. Predicted Class:               {'Synthetic / AI-Generated' if art_prob >= 0.50 else 'Natural / Real'}")
        print("-" * 80)

if __name__ == "__main__":
    inspect_all()
