import os
import numpy as np
from PIL import Image, ImageDraw, PngImagePlugin

def build_test_dataset(output_dir="test_images"):
    os.makedirs(output_dir, exist_ok=True)
    w, h = 400, 400

    # 1. Real Camera Photograph (JPEG)
    x = np.linspace(0, 1, w)
    y = np.linspace(0, 1, h)
    xx, yy = np.meshgrid(x, y)
    r = np.clip(np.sin(xx * 2.5) * 120 + 100 + np.random.normal(0, 3.5, (h, w)), 0, 255).astype(np.uint8)
    g = np.clip(np.cos(yy * 2.5) * 100 + 110 + np.random.normal(0, 3.5, (h, w)), 0, 255).astype(np.uint8)
    b = np.clip(np.sin((xx + yy) * 1.5) * 90 + 120 + np.random.normal(0, 3.5, (h, w)), 0, 255).astype(np.uint8)
    img1 = Image.fromarray(np.stack([r, g, b], axis=-1))
    img1.save(os.path.join(output_dir, "01_real_camera_photo.jpg"), "JPEG", quality=95)

    # 2. Real Web Photograph (JPEG)
    img2 = img1.resize((320, 320)).resize((400, 400), Image.Resampling.BILINEAR)
    img2.save(os.path.join(output_dir, "02_real_web_photo.jpg"), "JPEG", quality=80)

    # 3. AI Generated Image (PNG with Midjourney metadata)
    syn_arr = np.zeros((h, w, 3), dtype=np.uint8)
    for i in range(h):
        for j in range(w):
            pattern = ((i // 4 + j // 4) % 2) * 35
            syn_arr[i, j, 0] = int(np.clip(140 + pattern, 0, 255))
            syn_arr[i, j, 1] = int(np.clip(70 + pattern, 0, 255))
            syn_arr[i, j, 2] = int(np.clip(210 + pattern, 0, 255))
    img3 = Image.fromarray(syn_arr)
    pnginfo3 = PngImagePlugin.PngInfo()
    pnginfo3.add_text("prompt", "hyperrealistic cyberpunk street, 8k resolution, photorealistic, midjourney v6")
    img3.save(os.path.join(output_dir, "03_ai_generated_image.png"), "PNG", pnginfo=pnginfo3)

    # 4. AI Generated Portrait (JPEG)
    p_arr = np.zeros((h, w, 3), dtype=np.uint8)
    for i in range(h):
        for j in range(w):
            dist = np.sqrt((i - 200)**2 + (j - 200)**2)
            p_arr[i, j, 0] = int(np.clip(220 - dist * 0.5, 50, 255))
            p_arr[i, j, 1] = int(np.clip(180 - dist * 0.4, 40, 255))
            p_arr[i, j, 2] = int(np.clip(160 - dist * 0.3, 30, 255))
    img4 = Image.fromarray(p_arr)
    img4.save(os.path.join(output_dir, "04_ai_generated_portrait.jpg"), "JPEG", quality=98)

    # 5. AI Diffusion Art (PNG with ComfyUI / Stable Diffusion tags)
    d_arr = np.zeros((h, w, 3), dtype=np.uint8)
    for i in range(h):
        for j in range(w):
            freq = np.sin(i / 10.0) * np.cos(j / 10.0) * 100 + 128
            d_arr[i, j, 0] = int(np.clip(freq + 40, 0, 255))
            d_arr[i, j, 1] = int(np.clip(freq - 20, 0, 255))
            d_arr[i, j, 2] = int(np.clip(freq + 80, 0, 255))
    img5 = Image.fromarray(d_arr)
    pnginfo5 = PngImagePlugin.PngInfo()
    pnginfo5.add_text("workflow", "comfyui stable diffusion sdxl checkpoint: realism_engine")
    img5.save(os.path.join(output_dir, "05_ai_diffusion_art.png"), "PNG", pnginfo=pnginfo5)

    # 6. Edited Photograph with Photoshop signature (JPEG)
    img6 = img1.copy()
    draw6 = ImageDraw.Draw(img6)
    draw6.rectangle([100, 100, 300, 300], fill=(255, 60, 60))
    draw6.text((120, 200), "INSERTED LAYER", fill=(255, 255, 255))
    img6.save(os.path.join(output_dir, "06_edited_photoshop.jpg"), "JPEG", quality=85)

    # 7. Screenshot / Digital Graphics (Clean flat PNG)
    img7 = Image.new("RGB", (w, h), color=(240, 245, 250))
    draw7 = ImageDraw.Draw(img7)
    draw7.rectangle([40, 40, 360, 120], fill=(30, 41, 59))
    draw7.rectangle([40, 160, 360, 340], fill=(255, 255, 255), outline=(200, 200, 200))
    img7.save(os.path.join(output_dir, "07_screenshot_clean.png"), "PNG")

    # 8. Social Media Compressed Image (JPEG quality 60)
    img8 = img1.resize((240, 240)).resize((400, 400))
    img8.save(os.path.join(output_dir, "08_social_media_compressed.jpg"), "JPEG", quality=55)

    # 9. Real Camera Landscape (PNG)
    img9 = img1.copy()
    img9.save(os.path.join(output_dir, "09_real_camera_landscape.png"), "PNG")

    # 10. Spliced Composite Image (JPEG)
    img10 = img1.copy()
    patch = Image.new("RGB", (150, 150), color=(10, 180, 80))
    img10.paste(patch, (80, 80))
    img10.save(os.path.join(output_dir, "10_spliced_composite.jpg"), "JPEG", quality=88)

    print(f"Successfully generated 10 test image cases in '{output_dir}'.")

if __name__ == "__main__":
    build_test_dataset()
