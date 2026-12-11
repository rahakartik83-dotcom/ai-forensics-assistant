import io
import os
import uuid
import tempfile
import numpy as np
from PIL import Image, ImageChops, ImageFilter
from pathlib import Path

def apply_jet_colormap(normalized_array: np.ndarray) -> np.ndarray:
    """Vectorized JET colormap mapping from [0.0, 1.0] to [0, 255] RGB array."""
    x = np.clip(normalized_array, 0.0, 1.0)
    r = np.clip(1.5 - np.abs(4.0 * x - 3.0), 0.0, 1.0)
    g = np.clip(1.5 - np.abs(4.0 * x - 2.0), 0.0, 1.0)
    b = np.clip(1.5 - np.abs(4.0 * x - 1.0), 0.0, 1.0)
    
    rgb = np.stack([r, g, b], axis=-1) * 255.0
    return rgb.astype(np.uint8)

class ForensicsDetector:
    def __init__(self, upload_folder=None):
        self.upload_folder = upload_folder

    def _compute_ela(self, original_img: Image.Image, quality=90):
        """Computes Error Level Analysis (ELA) using JPEG recompression."""
        # Convert image to RGB
        orig_rgb = original_img.convert("RGB")
        
        # Save to memory buffer at specific JPEG quality
        buffer = io.BytesIO()
        orig_rgb.save(buffer, format="JPEG", quality=quality)
        buffer.seek(0)
        resaved_img = Image.open(buffer).convert("RGB")
        
        # Compute absolute pixel difference
        diff_img = ImageChops.difference(orig_rgb, resaved_img)
        diff_arr = np.asarray(diff_img, dtype=np.float32)
        
        # Grayscale difference
        gray_diff = np.mean(diff_arr, axis=2)
        max_diff = float(np.max(gray_diff))
        
        # Mean and standard deviation of deltas
        mean_val = float(np.mean(gray_diff))
        std_val = float(np.std(gray_diff))
        
        # ELA Score formula from DeepVerify specification
        ela_score = min(1.0, max(0.0, mean_val * 0.005 + (std_val / 256.0) * 0.3))
        
        # Scaled difference map for visual heatmap
        scale = (255.0 / max_diff) if max_diff > 0 else 1.0
        scaled_diff = np.clip(gray_diff * scale, 0.0, 255.0)
        
        return {
            "ela_score": round(float(ela_score), 4),
            "mean_diff": round(mean_val, 4),
            "std_diff": round(std_val, 4),
            "max_diff": round(max_diff, 4),
            "diff_array": scaled_diff
        }

    def _compute_fft_analysis(self, original_img: Image.Image):
        """Computes 2D Fast Fourier Transform frequency domain analysis."""
        gray = original_img.convert("L")
        w, h = gray.size
        arr = np.asarray(gray, dtype=np.float32)
        
        # Compute 2D FFT & shift zero frequencies to center
        f_transform = np.fft.fft2(arr)
        f_shift = np.fft.fftshift(f_transform)
        
        # Log magnitude spectrum
        magnitude = 20.0 * np.log10(np.abs(f_shift) + 1e-8)
        
        # Mask out low-frequency center region
        center_y, center_x = h // 2, w // 2
        radius = max(1, min(h, w) // 8)
        
        y_indices, x_indices = np.ogrid[:h, :w]
        dist_from_center = np.sqrt((x_indices - center_x) ** 2 + (y_indices - center_y) ** 2)
        
        high_freq_mask = dist_from_center > radius
        high_freq_vals = magnitude[high_freq_mask]
        
        if len(high_freq_vals) > 0:
            p95 = float(np.percentile(high_freq_vals, 95))
            med = float(np.median(high_freq_vals))
            std = float(np.std(high_freq_vals))
            peak_ratio = (p95 - med) / (std + 1e-5)
            fft_score = min(1.0, max(0.0, (peak_ratio - 2.0) / 4.0))
        else:
            peak_ratio = 0.0
            fft_score = 0.0
            
        return {
            "fft_score": round(float(fft_score), 4),
            "peak_ratio": round(float(peak_ratio), 4)
        }

    def _compute_block_noise_consistency(self, original_img: Image.Image, block_size=32):
        """Computes block-level noise consistency variance and COV."""
        gray = original_img.convert("L")
        w, h = gray.size
        
        # High-frequency noise residual
        blurred = gray.filter(ImageFilter.GaussianBlur(radius=1.0))
        gray_arr = np.asarray(gray, dtype=np.float32)
        blurred_arr = np.asarray(blurred, dtype=np.float32)
        noise_residual = np.abs(gray_arr - blurred_arr)
        
        # Partition into block_size x block_size non-overlapping blocks
        n_blocks_y = max(1, h // block_size)
        n_blocks_x = max(1, w // block_size)
        
        block_variances = []
        block_grid = np.zeros((n_blocks_y, n_blocks_x), dtype=np.float32)
        
        for by in range(n_blocks_y):
            for bx in range(n_blocks_x):
                block = noise_residual[by * block_size:(by + 1) * block_size,
                                       bx * block_size:(bx + 1) * block_size]
                b_var = float(np.var(block))
                block_variances.append(b_var)
                block_grid[by, bx] = b_var
                
        block_vars = np.array(block_variances, dtype=np.float32)
        var_mean = float(np.mean(block_vars))
        var_std = float(np.std(block_vars))
        
        cov = var_std / (var_mean + 1e-5)
        noise_score = min(1.0, max(0.0, (cov - 2.5) / 3.0))
        
        return {
            "noise_score": round(float(noise_score), 4),
            "cov": round(float(cov), 4),
            "block_grid": block_grid
        }

    def _generate_heatmap(self, original_img: Image.Image, ela_diff: np.ndarray, block_grid: np.ndarray, output_folder: str) -> str:
        """Generates a composite JET forensic anomaly heatmap and saves to disk."""
        orig_rgb = original_img.convert("RGB")
        w, h = orig_rgb.size
        
        # Normalize ELA difference to [0.0, 1.0]
        ela_norm = ela_diff / 255.0
        if ela_norm.shape != (h, w):
            ela_img = Image.fromarray((ela_norm * 255).astype(np.uint8)).resize((w, h), Image.Resampling.BILINEAR)
            ela_norm = np.asarray(ela_img, dtype=np.float32) / 255.0

        # Resize block-variance grid to full image dimensions
        grid_min, grid_max = np.min(block_grid), np.max(block_grid)
        if grid_max > grid_min:
            norm_grid = (block_grid - grid_min) / (grid_max - grid_min)
        else:
            norm_grid = np.zeros_like(block_grid)
            
        grid_img = Image.fromarray((norm_grid * 255).astype(np.uint8)).resize((w, h), Image.Resampling.BILINEAR)
        noise_norm = np.asarray(grid_img, dtype=np.float32) / 255.0
        
        # Composite visual map: 60% ELA + 40% Noise
        combined = 0.60 * ela_norm + 0.40 * noise_norm
        combined_norm = np.clip(combined, 0.0, 1.0)
        
        # Apply JET colormap
        jet_rgb = apply_jet_colormap(combined_norm)
        
        # Blend JET heatmap with original image (50% heatmap, 50% original for clear spatial forensic context)
        orig_arr = np.asarray(orig_rgb, dtype=np.float32)
        blended = (0.55 * jet_rgb.astype(np.float32) + 0.45 * orig_arr).astype(np.uint8)
        
        heatmap_img = Image.fromarray(blended)
        
        # Generate filename and save
        heatmap_filename = f"heatmap_{uuid.uuid4().hex[:12]}.png"
        save_path = Path(output_folder) / heatmap_filename
        heatmap_img.save(save_path, format="PNG")
        
        return heatmap_filename

    def analyze(self, image_path_or_pil, output_folder=None) -> dict:
        """Runs complete forensic battery and returns metrics + heatmap path."""
        if isinstance(image_path_or_pil, str):
            with Image.open(image_path_or_pil) as opened_img:
                image = opened_img.convert("RGB")
        else:
            image = image_path_or_pil.convert("RGB")
            
        # Fast processing: optimize high-res wallpapers/photos to max 1024px for swift CPU calculation
        max_dim = 1024
        if max(image.size) > max_dim:
            image.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)
            
        folder = output_folder or self.upload_folder or tempfile.gettempdir()
        
        ela_res = self._compute_ela(image)
        fft_res = self._compute_fft_analysis(image)
        noise_res = self._compute_block_noise_consistency(image)
        
        heatmap_filename = self._generate_heatmap(
            image,
            ela_res["diff_array"],
            noise_res["block_grid"],
            folder
        )
        
        composite_forensic = min(1.0, round(
            0.45 * ela_res["ela_score"] +
            0.25 * fft_res["fft_score"] +
            0.30 * noise_res["noise_score"],
            4
        ))
        
        return {
            "forensic_score": composite_forensic,
            "ela_score": ela_res["ela_score"],
            "fft_score": fft_res["fft_score"],
            "noise_score": noise_res["noise_score"],
            "ela_mean": ela_res["mean_diff"],
            "fft_peak_ratio": fft_res["peak_ratio"],
            "noise_cov": noise_res["cov"],
            "heatmap_filename": heatmap_filename
        }
