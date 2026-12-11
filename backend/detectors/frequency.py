import numpy as np
from PIL import Image

def run_frequency(img: Image.Image) -> tuple[float, list[str]]:
    gray = img.convert("L")
    w, h = gray.size
    arr = np.asarray(gray, dtype=np.float32)

    f_transform = np.fft.fft2(arr)
    f_shift = np.fft.fftshift(f_transform)
    magnitude = 20.0 * np.log10(np.abs(f_shift) + 1e-8)

    cx, cy = w // 2, h // 2
    radius = max(1, min(h, w) // 8)

    y_idx, x_idx = np.ogrid[:h, :w]
    dist = np.sqrt((x_idx - cx) ** 2 + (y_idx - cy) ** 2)

    high_freq = magnitude[dist > radius]

    if len(high_freq) > 0:
        p95 = float(np.percentile(high_freq, 95))
        med = float(np.median(high_freq))
        std = float(np.std(high_freq))
        peak_ratio = (p95 - med) / (std + 1e-5)
        score = min(1.0, max(0.0, (peak_ratio - 2.0) / 4.0))
    else:
        peak_ratio = 0.0
        score = 0.0

    score = round(float(score), 4)

    findings = []
    if score > 0.5:
        findings.append(f"Periodic frequency spikes detected (peak ratio: {round(peak_ratio, 2)}), typical of generative upsampling")
    else:
        findings.append(f"Natural continuous frequency decay (peak ratio: {round(peak_ratio, 2)})")

    return score, findings

