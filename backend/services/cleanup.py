import os
import time

def delete_file(file_path: str):
    try:
        if file_path and os.path.exists(file_path):
            os.remove(file_path)
    except Exception:
        pass

def clean_expired_heatmaps(folder: str, max_age_seconds: int = 300):
    if not os.path.isdir(folder):
        return
    now = time.time()
    for fname in os.listdir(folder):
        if fname.startswith("heatmap_") and fname.endswith(".png"):
            fpath = os.path.join(folder, fname)
            try:
                if now - os.path.getmtime(fpath) > max_age_seconds:
                    os.remove(fpath)
            except Exception:
                pass

