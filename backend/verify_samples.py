import os
from app import create_app
from database.models import ScanRecord
from detectors.ai_detector import AIDetector
from detectors.forensics_detector import ForensicsDetector
from detectors.metadata_detector import MetadataDetector
from scoring.scorer import AuthenticityScorer

app = create_app()

def test_samples():
    with app.app_context():
        upload_folder = app.config["UPLOAD_FOLDER"]
        ai_detector = AIDetector()
        forensics_detector = ForensicsDetector(upload_folder=upload_folder)
        metadata_detector = MetadataDetector()
        scorer = AuthenticityScorer()

        samples = [
            ("sample_images/sample_authentic_camera.jpg", "sample_authentic_camera.jpg"),
            ("sample_images/sample_spliced_photoshop.jpg", "sample_spliced_photoshop.jpg"),
            ("sample_images/sample_midjourney_synthetic.png", "sample_midjourney_synthetic.png"),
        ]

        print("\n" + "="*70)
        print(" DEEPVERIFY MULTI-SIGNAL FORENSIC PIPELINE BENCHMARK")
        print("="*70)

        for path, filename in samples:
            if not os.path.exists(path):
                print(f"File {path} not found.")
                continue

            ai_res = ai_detector.analyze(path)
            forensic_res = forensics_detector.analyze(path, output_folder=upload_folder)
            meta_res = metadata_detector.analyze(path, filename=filename)
            score_res = scorer.evaluate(ai_res, forensic_res, meta_res)

            print(f"\nTarget File: {filename}")
            print(f" -> Final Category:   {score_res['category']}")
            print(f" -> Confidence:       {score_res['confidence']:.1f}%")
            print(f" -> AI Score:         {ai_res['ai_score']:.4f} (Model: {ai_res['model_used']})")
            print(f" -> ELA Score:        {forensic_res['ela_score']:.4f}")
            print(f" -> 2D FFT Score:     {forensic_res['fft_score']:.4f} (Peak Ratio: {forensic_res['fft_peak_ratio']:.2f})")
            print(f" -> Noise COV Score:  {forensic_res['noise_score']:.4f} (COV: {forensic_res['noise_cov']:.2f})")
            print(f" -> Composite Score:  {forensic_res['forensic_score']:.4f}")
            print(f" -> Heatmap File:     {forensic_res['heatmap_filename']}")
            print(f" -> Metadata Flags:   {meta_res['audit_flags']}")
            print(f" -> Explanation:      {score_res['explanation']}")

        print("\n" + "="*70 + "\n")

if __name__ == "__main__":
    test_samples()
