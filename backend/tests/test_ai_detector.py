import unittest
import numpy as np
from PIL import Image
from detectors.ai_detector import AIDetector

class TestAIDetector(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.detector = AIDetector()

    def test_model_initialization(self):
        """Verify that the model initializes properly and maps labels."""
        self.assertIsNotNone(self.detector.model_name)
        # Check that artificial and human indices are mapped
        self.assertIsNotNone(AIDetector._artificial_idx)
        self.assertIsNotNone(AIDetector._human_idx)
        self.assertNotEqual(AIDetector._artificial_idx, AIDetector._human_idx)

    def test_inference_output_structure(self):
        """Verify inference returns proper normalized score and structure."""
        # Create blank test image
        img = Image.new("RGB", (224, 224), color=(100, 150, 200))
        result = self.detector.analyze(img)

        self.assertIn("ai_score", result)
        self.assertIn("predicted_class", result)
        self.assertIn("raw_probabilities", result)
        self.assertIn("status", result)
        
        if result["status"] == "available":
            self.assertGreaterEqual(result["ai_score"], 0.0)
            self.assertLessEqual(result["ai_score"], 1.0)
            self.assertIn(result["predicted_class"], ["Synthetic / AI-Generated", "Natural / Real"])
            # Verify probabilities sum close to 1.0
            total_prob = sum(result["raw_probabilities"].values())
            self.assertAlmostEqual(total_prob, 1.0, places=2)

    def test_score_non_inversion(self):
        """Verify that artificial score maps directly to the artificial probability."""
        img = Image.new("RGB", (224, 224), color=(50, 80, 120))
        result = self.detector.analyze(img)
        if result["status"] == "available":
            raw_artificial = result["raw_probabilities"].get("artificial", None)
            if raw_artificial is not None:
                self.assertAlmostEqual(result["ai_score"], round(raw_artificial, 4), places=3)

if __name__ == "__main__":
    unittest.main()
