import os
from PIL import Image, ExifTags

AI_SIGNATURES = [
    "chatgpt", "dall-e", "dalle", "midjourney", "stable diffusion",
    "stablediffusion", "comfyui", "automatic1111", "novelai",
    "firefly", "invokeai", "civitai", "bing_creator", "latent diffusion"
]

EDITING_SIGNATURES = [
    "photoshop", "adobe", "gimp", "lightroom", "paint.net",
    "photopea", "affinity", "coreldraw", "canva", "pixlr",
    "snapseed", "vsco", "facetune"
]

class MetadataDetector:
    def analyze(self, image_path_or_pil, filename: str = "") -> dict:
        """Parses EXIF, PNG info chunks, and string fields for camera/AI/editing signatures."""
        if isinstance(image_path_or_pil, str):
            if not filename:
                filename = os.path.basename(image_path_or_pil)
            with Image.open(image_path_or_pil) as opened_img:
                image = opened_img.copy()
                if hasattr(opened_img, "info"):
                    image.info = dict(opened_img.info)
        else:
            image = image_path_or_pil

        exif_data = {}
        raw_metadata_text = []

        # 1. Read EXIF
        has_exif = False
        camera_make = None
        camera_model = None
        software_tag = None
        date_time = None

        try:
            exif_raw = image._getexif()
            if exif_raw:
                has_exif = True
                for tag_id, value in exif_raw.items():
                    tag_name = ExifTags.TAGS.get(tag_id, str(tag_id))
                    val_str = str(value)
                    exif_data[tag_name] = val_str
                    raw_metadata_text.append(f"{tag_name}: {val_str}")

                    if tag_name.lower() == "make":
                        camera_make = val_str.strip()
                    elif tag_name.lower() == "model":
                        camera_model = val_str.strip()
                    elif tag_name.lower() == "software":
                        software_tag = val_str.strip()
                    elif tag_name.lower() == "datetime":
                        date_time = val_str.strip()
        except Exception:
            pass

        # 2. Read PNG chunks / Image info
        if hasattr(image, "info") and image.info:
            for k, v in image.info.items():
                val_str = str(v)
                raw_metadata_text.append(f"Info-{k}: {val_str}")
                if "software" in k.lower() and not software_tag:
                    software_tag = val_str.strip()

        # Combine text for signature searching
        combined_text = (filename + " " + " ".join(raw_metadata_text)).lower()

        # 3. Detect Signatures
        ai_found = [sig for sig in AI_SIGNATURES if sig in combined_text]
        editing_found = [sig for sig in EDITING_SIGNATURES if sig in combined_text]

        has_ai_metadata = len(ai_found) > 0
        has_editing_metadata = len(editing_found) > 0

        # Construct audit details
        audit_flags = []
        if camera_make or camera_model:
            audit_flags.append(f"Hardware Detected: {camera_make or ''} {camera_model or ''}".strip())
        if software_tag:
            audit_flags.append(f"Software Header: {software_tag}")
        if has_ai_metadata:
            audit_flags.append(f"AI Generator Signature(s): {', '.join(ai_found)}")
        if has_editing_metadata:
            audit_flags.append(f"Editing Software Signature(s): {', '.join(editing_found)}")
        if not has_exif and not audit_flags:
            audit_flags.append("No Camera or EXIF Metadata Found (Typical for Web / Social Media Images)")

        return {
            "has_exif": has_exif,
            "has_ai_metadata": has_ai_metadata,
            "has_editing_metadata": has_editing_metadata,
            "ai_signatures_found": ai_found,
            "editing_signatures_found": editing_found,
            "camera_make": camera_make,
            "camera_model": camera_model,
            "software": software_tag,
            "datetime": date_time,
            "audit_flags": audit_flags,
            "exif_summary": {k: exif_data[k] for k in list(exif_data.keys())[:10]}
        }
