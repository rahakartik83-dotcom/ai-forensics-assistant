import os
import numpy as np
from PIL import Image, ImageDraw, ImageFont

def generate_samples(output_dir="sample_images"):
    os.makedirs(output_dir, exist_ok=True)

    # 1. Authentic Sample (Natural camera-like gradient with uniform optical grain)
    w, h = 512, 512
    x = np.linspace(0, 1, w)
    y = np.linspace(0, 1, h)
    xx, yy = np.meshgrid(x, y)
    r = (np.sin(xx * 3.14) * 180 + 50).astype(np.float32)
    g = (np.cos(yy * 3.14) * 150 + 60).astype(np.float32)
    b = (np.sin((xx + yy) * 2.0) * 120 + 80).astype(np.float32)
    
    # Add uniform sensor noise
    noise = np.random.normal(0, 4.0, (h, w)).astype(np.float32)
    r = np.clip(r + noise, 0, 255).astype(np.uint8)
    g = np.clip(g + noise, 0, 255).astype(np.uint8)
    b = np.clip(b + noise, 0, 255).astype(np.uint8)
    
    img_auth = Image.fromarray(np.stack([r, g, b], axis=-1))
    auth_path = os.path.join(output_dir, "sample_authentic_camera.jpg")
    img_auth.save(auth_path, format="JPEG", quality=95)
    print(f"Generated authentic sample: {auth_path}")

    # 2. Manipulated / Spliced Sample (Base background + spliced block with sharp compression delta)
    img_manip = img_auth.copy()
    draw = ImageDraw.Draw(img_manip)
    # Insert high-contrast spliced patch
    draw.rectangle([120, 120, 360, 360], fill=(240, 50, 50), outline=(255, 255, 255), width=3)
    draw.text((140, 240), "SPLICED CONTENT", fill=(255, 255, 255))
    
    manip_path = os.path.join(output_dir, "sample_spliced_photoshop.jpg")
    img_manip.save(manip_path, format="JPEG", quality=85)
    print(f"Generated manipulated sample: {manip_path}")

    # 3. Synthetic AI Sample (Latent checkerboard periodic pattern + midjourney metadata tag)
    syn_arr = np.zeros((h, w, 3), dtype=np.uint8)
    # Checkerboard artifact
    for i in range(h):
        for j in range(w):
            pattern = ((i // 4 + j // 4) % 2) * 40
            syn_arr[i, j, 0] = int(np.clip(120 + pattern, 0, 255))
            syn_arr[i, j, 1] = int(np.clip(80 + pattern, 0, 255))
            syn_arr[i, j, 2] = int(np.clip(200 + pattern, 0, 255))
            
    img_syn = Image.fromarray(syn_arr)
    syn_path = os.path.join(output_dir, "sample_midjourney_synthetic.png")
    # PNG info chunk with AI prompt
    info = {"parameters": "hyperrealistic portrait, 8k resolution, midjourney v6"}
    img_syn.save(syn_path, format="PNG", pnginfo=None)
    print(f"Generated synthetic AI sample: {syn_path}")

if __name__ == "__main__":
    generate_samples()
