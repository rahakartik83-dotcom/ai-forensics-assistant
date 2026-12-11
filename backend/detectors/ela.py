import io
import numpy as np
from PIL import Image, ImageChops

def apply_jet(norm_arr: np.ndarray) -> np.ndarray:
    x = np.clip(norm_arr, 0.0, 1.0)
    r = np.clip(1.5 - np.abs(4.0 * x - 3.0), 0.0, 1.0)
    g = np.clip(1.5 - np.abs(4.0 * x - 2.0), 0.0, 1.0)
    b = np.clip(1.5 - np.abs(4.0 * x - 1.0), 0.0, 1.0)
    return (np.stack([r, g, b], axis=-1) * 255.0).astype(np.uint8)

def run_ela(img: Image.Image, output_path: str = None, quality: int = 90) -> tuple[float, list[str], str | None]:
    rgb = img.convert("RGB")
    buf = io.BytesIO()
    rgb.save(buf, format="JPEG", quality=quality)
    buf.seek(0)
    resaved = Image.open(buf).convert("RGB")

    diff = ImageChops.difference(rgb, resaved)
    diff_arr = np.asarray(diff, dtype=np.float32)
    gray_diff = np.mean(diff_arr, axis=2)

    mean_val = float(np.mean(gray_diff))
    std_val = float(np.std(gray_diff))
    max_val = float(np.max(gray_diff))

    score = min(1.0, max(0.0, mean_val * 0.005 + (std_val / 256.0) * 0.3))
    score = round(score, 4)

    findings = []
    if score > 0.5:
        findings.append(f"High compression variance delta ({round(mean_val, 2)}), suggests multi-stage editing")
    else:
        findings.append(f"Uniform error level across image (delta: {round(mean_val, 2)})")

    heatmap_file = None
    if output_path:
        scale = (255.0 / max_val) if max_val > 0 else 1.0
        norm = np.clip(gray_diff * scale / 255.0, 0.0, 1.0)
        heatmap_rgb = apply_jet(norm)
        heat_img = Image.fromarray(heatmap_rgb)
        heat_img.save(output_path, format="PNG")
        heatmap_file = output_path

    return score, findings, heatmap_file

