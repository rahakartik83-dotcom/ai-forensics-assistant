import sys
import os
from detectors.ai_detector import AIDetector

def test_single_image(image_path):
    if not os.path.exists(image_path):
        print(f"Error: Image path '{image_path}' does not exist.")
        sys.exit(1)

    print("\n" + "="*60)
    print(" DEEPVERIFY — SINGLE IMAGE AI DETECTOR TEST")
    print("="*60)

    detector = AIDetector()
    result = detector.analyze(image_path)

    print(f"Image:            {image_path}")
    print(f"Status:           {result.get('status')}")
    print(f"Model:            {result.get('model_used')}")
    print(f"AI score:         {result.get('ai_score')}")
    print(f"Predicted class:  {result.get('predicted_class')}")
    print(f"Raw model outputs:")
    for label, prob in result.get("raw_probabilities", {}).items():
        print(f"  - {label}: {prob:.4f} ({prob*100:.2f}%)")

    if result.get("error"):
        print(f"Error details:    {result.get('error')}")

    print("="*60 + "\n")

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python test_detector.py <path_to_image>")
        sys.exit(1)
    test_single_image(sys.argv[1])
