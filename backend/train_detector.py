"""
Train and calibrate multimodal AI image detector.

Pipeline:
1. Extract CLIP latent embeddings + physical detector signals (Organika, ELA, FFT, Noise).
2. Proper stratified splits: 70% Train, 15% Validation, 15% Test.
3. Fit Logistic Regression on Train split only.
4. Select thresholds (UNCERTAIN_LOW, UNCERTAIN_HIGH) on Validation split ONLY.
   Target: False positive rate on real photos < 3.0% while keeping uncertain band minimal.
5. Evaluate ONCE on held-out Test split.
6. Generate three-way contingency table and performance metrics.
"""

import os
import sys
import io
import time
import json
import joblib
import numpy as np
from PIL import Image
import torch
from transformers import CLIPModel, CLIPProcessor
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import config
from detectors import run_image_model, run_ela, run_frequency, run_noise

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
TRAIN_REAL = os.path.join(BASE_DIR, "eval", "train", "real")
TRAIN_AI = os.path.join(BASE_DIR, "eval", "train", "ai")
MODEL_OUT = os.path.join(BASE_DIR, "models", "detector.joblib")
CACHE_FILE = os.path.join(BASE_DIR, "eval", "features_cache_base.npz")

_clip_proc = None
_clip_mod = None
CLIP_NAME = "openai/clip-vit-base-patch32"

def get_clip(model_name=CLIP_NAME):
    global _clip_proc, _clip_mod
    if _clip_mod is None:
        _clip_proc = CLIPProcessor.from_pretrained(model_name)
        _clip_mod = CLIPModel.from_pretrained(model_name)
        _clip_mod.eval()
    return _clip_proc, _clip_mod


def extract_batch_features(img_paths, labels, batch_size=16):
    proc, clip = get_clip()
    all_X = []
    all_y = []
    all_paths = []

    total = len(img_paths)
    print(f"Extracting features for {total} images using {CLIP_NAME}...")
    t0 = time.time()

    for i in range(0, total, batch_size):
        batch_paths = img_paths[i:i+batch_size]
        batch_labels = labels[i:i+batch_size]

        pil_imgs = []
        valid_paths = []
        valid_labels = []

        for p, l in zip(batch_paths, batch_labels):
            try:
                im = Image.open(p).convert("RGB")
                pil_imgs.append(im)
                valid_paths.append(p)
                valid_labels.append(l)
            except Exception as e:
                print(f"Skip {p}: {e}")

        if not pil_imgs:
            continue

        # 1. CLIP features in batch
        with torch.inference_mode():
            inputs = proc(images=pil_imgs, return_tensors="pt")
            out = clip.get_image_features(**inputs)
            clip_vecs = out.pooler_output.cpu().numpy()

        # 2. Physics features per image
        for idx, (im, p, l) in enumerate(zip(pil_imgs, valid_paths, valid_labels)):
            try:
                m_score, _ = run_image_model(im, use_ensemble=False)
                e_score, _, _ = run_ela(im)
                f_score, _ = run_frequency(im)
                n_score, _ = run_noise(im)
                extra = np.array([m_score, e_score, f_score, n_score], dtype=np.float32)

                full_vec = np.concatenate([clip_vecs[idx], extra])
                all_X.append(full_vec)
                all_y.append(l)
                all_paths.append(p)
            except Exception as e:
                print(f"Physics error on {p}: {e}")

        if (i + batch_size) % 200 < batch_size or (i + batch_size) >= total:
            elapsed = time.time() - t0
            done = min(i + batch_size, total)
            rate = done / max(0.001, elapsed)
            print(f"  Processed {done}/{total} images ({rate:.1f} img/s, {elapsed:.1f}s)")

    return np.array(all_X, dtype=np.float32), np.array(all_y, dtype=np.int32), all_paths


def get_dataset(max_per_class=1500, use_cache=True):
    if use_cache and os.path.exists(CACHE_FILE):
        print(f"Loading cached features from {CACHE_FILE}...")
        data = np.load(CACHE_FILE, allow_pickle=True)
        return data["X"], data["y"], list(data["paths"])

    real_files = sorted([os.path.join(TRAIN_REAL, f) for f in os.listdir(TRAIN_REAL) if f.endswith(".jpg")])[:max_per_class]
    ai_files = sorted([os.path.join(TRAIN_AI, f) for f in os.listdir(TRAIN_AI) if f.endswith(".jpg")])[:max_per_class]

    all_paths = real_files + ai_files
    labels = [0] * len(real_files) + [1] * len(ai_files)

    X, y, paths = extract_batch_features(all_paths, labels, batch_size=16)

    # Save to cache
    np.savez_compressed(CACHE_FILE, X=X, y=y, paths=paths)
    print(f"Saved feature cache to {CACHE_FILE}")
    return X, y, paths


def select_thresholds_on_validation(val_probs, y_val, target_fpr=0.03):
    """
    Selects UNCERTAIN_LOW and UNCERTAIN_HIGH using Validation split ONLY.
    - UNCERTAIN_HIGH: smallest threshold such that FPR on real validation photos <= target_fpr (3%).
    - UNCERTAIN_LOW: largest threshold such that FNR on AI validation photos <= target_fpr (3%).
    """
    real_probs = val_probs[y_val == 0]
    ai_probs = val_probs[y_val == 1]

    # For AI verdict: any real photo with P >= th is a false positive
    # We want sum(real_probs >= th) / len(real_probs) <= target_fpr
    sorted_real = np.sort(real_probs)
    # The (1 - target_fpr) quantile
    idx_high = int(np.floor((1.0 - target_fpr) * len(sorted_real)))
    idx_high = min(idx_high, len(sorted_real) - 1)
    unc_high = float(sorted_real[idx_high])
    # Add a tiny margin to ensure strict compliance
    unc_high = round(min(0.99, max(0.50, unc_high + 0.01)), 3)

    # For Real verdict: any AI image with P <= th is a false negative
    # We want sum(ai_probs <= th) / len(ai_probs) <= target_fpr
    sorted_ai = np.sort(ai_probs)
    idx_low = int(np.ceil(target_fpr * len(sorted_ai)))
    idx_low = max(0, min(idx_low, len(sorted_ai) - 1))
    unc_low = float(sorted_ai[idx_low])
    unc_low = round(max(0.01, min(0.50, unc_low - 0.01)), 3)

    return unc_low, unc_high


def evaluate_split(y_true, probs, low_th, high_th):
    """Computes exact 3-way contingency table and metrics."""
    # Predictions: 0 = likely_real, -1 = uncertain, 1 = likely_ai
    preds = []
    for p in probs:
        if p >= high_th:
            preds.append(1)
        elif p <= low_th:
            preds.append(0)
        else:
            preds.append(-1)
    preds = np.array(preds)

    # Table breakdown
    real_mask = (y_true == 0)
    ai_mask = (y_true == 1)

    r_real = int(np.sum((preds == 0) & real_mask))
    r_unc  = int(np.sum((preds == -1) & real_mask))
    r_ai   = int(np.sum((preds == 1) & real_mask))
    n_real = int(np.sum(real_mask))

    a_real = int(np.sum((preds == 0) & ai_mask))
    a_unc  = int(np.sum((preds == -1) & ai_mask))
    a_ai   = int(np.sum((preds == 1) & ai_mask))
    n_ai   = int(np.sum(ai_mask))

    # Metrics
    fpr_ai = (r_ai / n_real * 100.0) if n_real > 0 else 0.0
    real_not_real = ((r_unc + r_ai) / n_real * 100.0) if n_real > 0 else 0.0
    ai_recall = (a_ai / n_ai * 100.0) if n_ai > 0 else 0.0
    ai_fnr = (a_real / n_ai * 100.0) if n_ai > 0 else 0.0
    uncertain_rate = ((r_unc + a_unc) / (n_real + n_ai) * 100.0)

    table = {
        "real": {"likely_real": r_real, "uncertain": r_unc, "likely_ai": r_ai, "total": n_real},
        "ai":   {"likely_real": a_real, "uncertain": a_unc, "likely_ai": a_ai, "total": n_ai},
    }

    metrics = {
        "fpr_real_called_ai": round(fpr_ai, 2),
        "real_called_not_likely_real": round(real_not_real, 2),
        "ai_recall": round(ai_recall, 2),
        "ai_fnr": round(ai_fnr, 2),
        "uncertain_share": round(uncertain_rate, 2),
        "uncertain_real": r_unc,
        "uncertain_ai": a_unc,
    }

    return table, metrics


def main():
    print("=== Training & Calibrating Multimodal Forensics Detector ===")
    X, y, paths = get_dataset(max_per_class=1500)
    print(f"Total dataset: {len(X)} samples (Real: {np.sum(y==0)}, AI: {np.sum(y==1)}), Features: {X.shape[1]}")

    # Splits: 70% Train, 15% Validation, 15% Test
    indices = np.arange(len(X))
    train_idx, test_val_idx = train_test_split(
        indices, test_size=0.30, random_state=42, stratify=y
    )
    val_idx, test_idx = train_test_split(
        test_val_idx, test_size=0.50, random_state=42, stratify=y[test_val_idx]
    )

    X_train, y_train = X[train_idx], y[train_idx]
    X_val, y_val = X[val_idx], y[val_idx]
    X_test, y_test = X[test_idx], y[test_idx]

    print(f"Train split: {len(X_train)} samples ({np.sum(y_train==0)} real, {np.sum(y_train==1)} AI)")
    print(f"Validation split: {len(X_val)} samples ({np.sum(y_val==0)} real, {np.sum(y_val==1)} AI)")
    print(f"Test split: {len(X_test)} samples ({np.sum(y_test==0)} real, {np.sum(y_test==1)} AI)")

    # 1. Fit scaler and model on Train ONLY
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_val_scaled = scaler.transform(X_val)
    X_test_scaled = scaler.transform(X_test)

    print("\nFitting Logistic Regression model on Train split...")
    model = LogisticRegression(max_iter=1000, C=1.0)
    model.fit(X_train_scaled, y_train)

    train_acc = model.score(X_train_scaled, y_train) * 100.0
    val_acc = model.score(X_val_scaled, y_val) * 100.0
    print(f"Train Raw Accuracy: {train_acc:.2f}%")
    print(f"Validation Raw Accuracy: {val_acc:.2f}%")

    # 2. Choose thresholds on Validation split ONLY
    val_probs = model.predict_proba(X_val_scaled)[:, 1]
    low_th, high_th = select_thresholds_on_validation(val_probs, y_val, target_fpr=0.03)
    print(f"\nThresholds selected on Validation split (target FPR < 3%):")
    print(f"  UNCERTAIN_LOW:  {low_th}")
    print(f"  UNCERTAIN_HIGH: {high_th}")

    val_table, val_metrics = evaluate_split(y_val, val_probs, low_th, high_th)
    print(f"Validation FPR (Real called AI): {val_metrics['fpr_real_called_ai']}%")
    print(f"Validation Real called not likely_real: {val_metrics['real_called_not_likely_real']}%")

    # 3. Evaluate ONCE on Test split
    print("\n" + "="*50)
    print("FINAL EVALUATION ON HELD-OUT TEST SPLIT (ONCE)")
    print("="*50)
    test_probs = model.predict_proba(X_test_scaled)[:, 1]
    test_table, test_metrics = evaluate_split(y_test, test_probs, low_th, high_th)

    print("\nThree-Way Contingency Table (Test Split):")
    print(f"{'Class':<10} | {'likely_real':<12} | {'uncertain':<10} | {'likely_ai':<10} | {'Total':<6}")
    print("-" * 58)
    for cls_name in ["real", "ai"]:
        t = test_table[cls_name]
        print(f"{cls_name.upper():<10} | {t['likely_real']:<12} | {t['uncertain']:<10} | {t['likely_ai']:<10} | {t['total']:<6}")

    print("\nTest Split Performance Metrics:")
    print(f"  - False Positive Rate (Real called likely_ai):     {test_metrics['fpr_real_called_ai']}% (Aim: <3.0%)")
    print(f"  - Real called not likely_real (uncertain + ai):    {test_metrics['real_called_not_likely_real']}%")
    print(f"  - AI Recall (AI called likely_ai):                 {test_metrics['ai_recall']}%")
    print(f"  - AI False Negative Rate (AI called likely_real):  {test_metrics['ai_fnr']}%")
    print(f"  - Total images in Uncertain Band:                  {test_metrics['uncertain_share']}% ({test_metrics['uncertain_real']} real, {test_metrics['uncertain_ai']} AI)")

    # 4. Save trained artifact
    artifact = {
        "scaler": scaler,
        "model": model,
        "feature_dim": X.shape[1],
        "clip_model": CLIP_NAME,
        "uncertain_low": low_th,
        "uncertain_high": high_th,
        "test_table": test_table,
        "test_metrics": test_metrics,
    }
    joblib.dump(artifact, MODEL_OUT)
    print(f"\nSaved calibrated detector to: {MODEL_OUT}")

    # 5. Update config.py with the validation-derived thresholds
    config_path = os.path.join(BASE_DIR, "config.py")
    with open(config_path, "r") as f:
        cfg_content = f.read()

    import re
    cfg_content = re.sub(r"UNCERTAIN_LOW\s*=\s*[0-9.]+", f"UNCERTAIN_LOW = {low_th}", cfg_content)
    cfg_content = re.sub(r"UNCERTAIN_HIGH\s*=\s*[0-9.]+", f"UNCERTAIN_HIGH = {high_th}", cfg_content)
    with open(config_path, "w") as f:
        f.write(cfg_content)
    print(f"Updated {config_path} with UNCERTAIN_LOW={low_th}, UNCERTAIN_HIGH={high_th}")


if __name__ == "__main__":
    main()
