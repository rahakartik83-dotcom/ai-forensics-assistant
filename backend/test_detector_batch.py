import sys
import os
import csv
from pathlib import Path
from detectors.ai_detector import AIDetector
from detectors.forensics_detector import ForensicsDetector
from detectors.metadata_detector import MetadataDetector
from scoring.scorer import AuthenticityScorer

def test_batch(directory_path, output_csv="test_results.csv"):
    dir_p = Path(directory_path)
    if not dir_p.exists() or not dir_p.is_dir():
        print(f"Error: Directory '{directory_path}' does not exist or is not a directory.")
        sys.exit(1)

    image_extensions = {".jpg", ".jpeg", ".png"}
    image_files = [f for f in dir_p.iterdir() if f.suffix.lower() in image_extensions]

    if not image_files:
        print(f"No JPG/JPEG/PNG images found in '{directory_path}'.")
        return

    print("\n" + "="*95)
    print(f" DEEPVERIFY BATCH FORENSIC EVALUATION — {len(image_files)} IMAGES")
    print("="*95)

    ai_detector = AIDetector()
    forensics_detector = ForensicsDetector()
    metadata_detector = MetadataDetector()
    scorer = AuthenticityScorer()

    results = []

    # Table Header
    print(f"{'Filename':<30} | {'AI Score':<9} | {'ELA':<7} | {'FFT':<7} | {'Noise':<7} | {'Verdict':<20} | {'Conf':<6}")
    print("-" * 95)

    for img_path in sorted(image_files):
        filename = img_path.name
        
        # Detect ground truth hypothesis from filename if present
        ground_truth = "Unknown"
        fn_lower = filename.lower()
        if "real" in fn_lower or "authentic" in fn_lower or "camera" in fn_lower:
            ground_truth = "Real / Authentic"
        elif "ai" in fn_lower or "synthetic" in fn_lower or "midjourney" in fn_lower or "diffusion" in fn_lower:
            ground_truth = "AI-Generated"
        elif "spliced" in fn_lower or "manipulated" in fn_lower or "edited" in fn_lower:
            ground_truth = "Manipulated"

        try:
            ai_res = ai_detector.analyze(str(img_path))
            forensic_res = forensics_detector.analyze(str(img_path))
            meta_res = metadata_detector.analyze(str(img_path), filename=filename)
            score_res = scorer.evaluate(ai_res, forensic_res, meta_res)

            ai_val = ai_res.get("ai_score")
            ai_str = f"{ai_val:.4f}" if ai_val is not None else "N/A"
            ela_val = forensic_res.get("ela_score", 0.0)
            fft_val = forensic_res.get("fft_score", 0.0)
            noise_val = forensic_res.get("noise_score", 0.0)
            verdict = score_res.get("category")
            conf = score_res.get("confidence", 0.0)

            print(f"{filename[:30]:<30} | {ai_str:<9} | {ela_val:<7.4f} | {fft_val:<7.4f} | {noise_val:<7.4f} | {verdict:<20} | {conf:<5.1f}%")

            results.append({
                "filename": filename,
                "ground_truth": ground_truth,
                "ai_score": ai_val,
                "ela_score": ela_val,
                "fft_score": fft_val,
                "noise_score": noise_val,
                "forensic_score": score_res.get("forensic_score"),
                "metadata_flags": "; ".join(meta_res.get("audit_flags", [])),
                "final_prediction": verdict,
                "confidence": conf,
                "explanation": score_res.get("explanation")
            })

        except Exception as e:
            print(f"{filename[:30]:<30} | ERROR: {str(e)}")

    print("="*95)

    # Save to CSV
    if results:
        keys = list(results[0].keys())
        with open(output_csv, "w", newline="", encoding="utf-8") as f:
            writer = csv.DictWriter(f, fieldnames=keys)
            writer.writeheader()
            writer.writerows(results)
        print(f"\nSaved batch evaluation report to: {output_csv}\n")

if __name__ == "__main__":
    target_dir = sys.argv[1] if len(sys.argv) > 1 else "./test_images"
    csv_file = sys.argv[2] if len(sys.argv) > 2 else "test_results.csv"
    test_batch(target_dir, csv_file)
