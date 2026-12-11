import numpy as np
from PIL import Image, ImageFilter

def run_noise(img: Image.Image, block_size: int = 32) -> tuple[float, list[str]]:
    gray = img.convert("L")
    w, h = gray.size

    blurred = gray.filter(ImageFilter.GaussianBlur(radius=1.0))
    gray_arr = np.asarray(gray, dtype=np.float32)
    blurred_arr = np.asarray(blurred, dtype=np.float32)
    residual = np.abs(gray_arr - blurred_arr)

    ny = max(1, h // block_size)
    nx = max(1, w // block_size)

    variances = []
    for by in range(ny):
        for bx in range(nx):
            patch = residual[by * block_size:(by + 1) * block_size,
                             bx * block_size:(bx + 1) * block_size]
            variances.append(float(np.var(patch)))

    vars_arr = np.array(variances, dtype=np.float32)
    mean_v = float(np.mean(vars_arr))
    std_v = float(np.std(vars_arr))

    cov = std_v / (mean_v + 1e-5)
    score = min(1.0, max(0.0, (cov - 2.0) / 3.0))
    score = round(float(score), 4)

    findings = []
    if score > 0.5:
        findings.append(f"Inconsistent noise patterns across patches (COV: {round(cov, 2)}), suggests compositing")
    else:
        findings.append(f"Uniform sensor noise distribution (COV: {round(cov, 2)})")

    return score, findings

