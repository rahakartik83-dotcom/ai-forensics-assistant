import io
import os
import tempfile
import unittest
import numpy as np
from PIL import Image

from app import create_app
from config import Config
from database.models import ScanRecord
from detectors.ai_detector import AIDetector
from detectors.forensics_detector import ForensicsDetector
from detectors.metadata_detector import MetadataDetector
from scoring.scorer import AuthenticityScorer

class TestConfig(Config):
    TESTING = True
    DATABASE_PATH = os.path.join(tempfile.gettempdir(), "test_deepverify.db")
    UPLOAD_FOLDER = os.path.join(tempfile.gettempdir(), "test_deepverify_uploads")

class DeepVerifyTestCase(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        os.makedirs(TestConfig.UPLOAD_FOLDER, exist_ok=True)
        cls.app = create_app(TestConfig)
        cls.client = cls.app.test_client()

    def setUp(self):
        self.app_context = self.app.app_context()
        self.app_context.push()

    def tearDown(self):
        self.app_context.pop()

    def test_01_ela_computation(self):
        """Test Error Level Analysis (ELA) returns valid numerical scores in [0, 1]."""
        detector = ForensicsDetector(upload_folder=TestConfig.UPLOAD_FOLDER)
        img = Image.new("RGB", (200, 200), color=(100, 150, 200))
        res = detector._compute_ela(img, quality=90)
        
        self.assertIn("ela_score", res)
        self.assertGreaterEqual(res["ela_score"], 0.0)
        self.assertLessEqual(res["ela_score"], 1.0)
        self.assertIn("diff_array", res)

    def test_02_fft_analysis(self):
        """Test 2D Fast Fourier Transform frequency domain analysis."""
        detector = ForensicsDetector(upload_folder=TestConfig.UPLOAD_FOLDER)
        # Create image with artificial periodic grid
        arr = np.zeros((256, 256), dtype=np.uint8)
        for i in range(0, 256, 8):
            arr[i, :] = 255
            arr[:, i] = 255
        img = Image.fromarray(arr)
        
        res = detector._compute_fft_analysis(img)
        self.assertIn("fft_score", res)
        self.assertIn("peak_ratio", res)
        self.assertGreaterEqual(res["fft_score"], 0.0)
        self.assertLessEqual(res["fft_score"], 1.0)

    def test_03_block_noise_consistency(self):
        """Test 32x32 block-level noise consistency calculation."""
        detector = ForensicsDetector(upload_folder=TestConfig.UPLOAD_FOLDER)
        img = Image.new("RGB", (128, 128), color=(120, 120, 120))
        res = detector._compute_block_noise_consistency(img, block_size=32)
        
        self.assertIn("noise_score", res)
        self.assertIn("cov", res)
        self.assertGreaterEqual(res["noise_score"], 0.0)
        self.assertLessEqual(res["noise_score"], 1.0)

    def test_04_forensics_detector_full_battery(self):
        """Test full forensic analysis pipeline and heatmap generation."""
        detector = ForensicsDetector(upload_folder=TestConfig.UPLOAD_FOLDER)
        img = Image.new("RGB", (128, 128), color=(50, 100, 150))
        res = detector.analyze(img, output_folder=TestConfig.UPLOAD_FOLDER)
        
        self.assertIn("forensic_score", res)
        self.assertIn("heatmap_filename", res)
        heatmap_path = os.path.join(TestConfig.UPLOAD_FOLDER, res["heatmap_filename"])
        self.assertTrue(os.path.exists(heatmap_path))

    def test_05_metadata_detection(self):
        """Test detection of AI generators and editing software in metadata/filename."""
        detector = MetadataDetector()
        img = Image.new("RGB", (100, 100))
        
        # Test AI filename detection
        res_ai = detector.analyze(img, filename="midjourney_v6_portrait.png")
        self.assertTrue(res_ai["has_ai_metadata"])
        self.assertIn("midjourney", res_ai["ai_signatures_found"])

        # Test Photoshop filename detection
        res_ps = detector.analyze(img, filename="edited_photoshop_layer.jpg")
        self.assertTrue(res_ps["has_editing_metadata"])
        self.assertIn("photoshop", res_ps["editing_signatures_found"])

    def test_06_ai_detector_fallback(self):
        """Test AI detector fallback texture analysis."""
        detector = AIDetector()
        img = Image.new("RGB", (256, 256), color=(80, 120, 160))
        res = detector.analyze(img)
        self.assertIn("ai_score", res)
        self.assertGreaterEqual(res["ai_score"], 0.0)
        self.assertLessEqual(res["ai_score"], 1.0)

    def test_07_scorer_ai_detection_no_spurious_override(self):
        """Test that strong neural AI evidence is NOT overridden by low ELA/noise scores."""
        scorer = AuthenticityScorer()
        
        # Neural score is 0.85 (strong AI flag), and canvas is uniform (low ELA/FFT)
        ai_results = {"ai_score": 0.85, "status": "available"}
        forensic_results = {
            "forensic_score": 0.05,
            "ela_score": 0.02,
            "fft_score": 0.00,
            "noise_score": 0.01
        }
        metadata_results = {"has_ai_metadata": False, "has_editing_metadata": False, "has_exif": False}
        
        verdict = scorer.evaluate(ai_results, forensic_results, metadata_results)
        # Must correctly identify as Likely AI-Generated
        self.assertEqual(verdict["category"], "Likely AI-Generated")
        self.assertGreaterEqual(verdict["confidence"], 80.0)
        self.assertIn("synthetic-image characteristics", verdict["explanation"].lower())

    def test_08_scorer_manipulation_verdict(self):
        """Test that high ELA or noise variance triggers 'Possibly Manipulated'."""
        scorer = AuthenticityScorer()
        ai_results = {"ai_score": 0.15}
        forensic_results = {
            "forensic_score": 0.55,
            "ela_score": 0.60,
            "fft_score": 0.10,
            "noise_score": 0.50
        }
        metadata_results = {"has_ai_metadata": False, "has_editing_metadata": True, "editing_signatures_found": ["photoshop"]}
        
        verdict = scorer.evaluate(ai_results, forensic_results, metadata_results)
        self.assertEqual(verdict["category"], "Possibly Manipulated")
        self.assertGreaterEqual(verdict["confidence"], 60.0)

    def test_09_database_crud(self):
        """Test ScanRecord creation, retrieval, and deletion."""
        record = ScanRecord.create(
            scan_id="test1234",
            filename="sample.jpg",
            stored_filename="test_stored.jpg",
            ai_score=0.12,
            forensic_score=0.18,
            ela_score=0.15,
            fft_score=0.10,
            noise_score=0.20,
            metadata_flags=["Hardware Detected: Canon EOS"],
            final_score=88.5,
            category="Likely Authentic",
            explanation="Natural sensor noise observed.",
            heatmap_path="test_heatmap.png"
        )
        self.assertIsNotNone(record)
        self.assertEqual(record.id, "test1234")

        fetched = ScanRecord.get_by_id("test1234")
        self.assertIsNotNone(fetched)
        self.assertEqual(fetched.category, "Likely Authentic")

        recent = ScanRecord.get_recent(limit=5)
        self.assertTrue(any(r.id == "test1234" for r in recent))

        ScanRecord.delete_all()
        self.assertIsNone(ScanRecord.get_by_id("test1234"))

    def test_10_flask_routes(self):
        """Test Flask web endpoints: index, analyze, results, and clear_history."""
        # 1. GET /
        resp_index = self.client.get("/")
        self.assertEqual(resp_index.status_code, 200)
        self.assertIn(b"DeepVerify", resp_index.data)

        # 2. POST /analyze with valid image
        img_bytes = io.BytesIO()
        Image.new("RGB", (100, 100), color=(120, 180, 240)).save(img_bytes, format="JPEG")
        img_bytes.seek(0)
        
        resp_analyze = self.client.post(
            "/analyze",
            data={"image": (img_bytes, "test_upload.jpg")},
            content_type="multipart/form-data"
        )
        self.assertEqual(resp_analyze.status_code, 200)
        data = resp_analyze.get_json()
        self.assertTrue(data["success"])
        self.assertIn("scan_id", data)
        scan_id = data["scan_id"]

        # 3. GET /results/<scan_id>
        resp_results = self.client.get(f"/results/{scan_id}")
        self.assertEqual(resp_results.status_code, 200)
        self.assertIn(b"PRIMARY FORENSIC ASSESSMENT", resp_results.data)

        # 4. POST /clear_history
        resp_clear = self.client.post("/clear_history")
        self.assertEqual(resp_clear.status_code, 200)
        self.assertTrue(resp_clear.get_json()["success"])

if __name__ == "__main__":
    unittest.main()
