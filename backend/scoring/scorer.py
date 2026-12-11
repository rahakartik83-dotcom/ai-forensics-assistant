import numpy as np

class AuthenticityScorer:
    """
    Multi-Signal Decision and Scoring Engine for DeepVerify.
    Separates AI Generation evidence from Image Manipulation evidence.
    Generates explainable reports with calibrated, evidence-grounded confidence.
    """

    def evaluate(self, ai_results: dict, forensic_results: dict, metadata_results: dict) -> dict:
        ai_available = ai_results.get("status") == "available" and ai_results.get("ai_score") is not None
        ai_score = float(ai_results.get("ai_score", 0.0)) if ai_available else None
        
        ela_score = float(forensic_results.get("ela_score", 0.0))
        fft_score = float(forensic_results.get("fft_score", 0.0))
        noise_score = float(forensic_results.get("noise_score", 0.0))
        
        has_ai_meta = bool(metadata_results.get("has_ai_metadata", False))
        has_edit_meta = bool(metadata_results.get("has_editing_metadata", False))
        has_exif = bool(metadata_results.get("has_exif", False))
        camera_make = metadata_results.get("camera_make")
        camera_model = metadata_results.get("camera_model")
        ai_sigs = metadata_results.get("ai_signatures_found", [])
        edit_sigs = metadata_results.get("editing_signatures_found", [])

        # 1. Compute Separate Signal Indices
        edit_meta_factor = 0.40 if has_edit_meta else 0.0
        manipulation_score = min(1.0, round(
            0.50 * ela_score + 0.50 * noise_score + edit_meta_factor,
            4
        ))

        # Composite Forensic Anomaly (Physical signals)
        forensic_anomaly = min(1.0, round(
            0.40 * ela_score + 0.30 * fft_score + 0.30 * noise_score,
            4
        ))

        # 2. Decision Logic
        category = "Inconclusive"
        confidence = 50.0
        reasons = []

        # Rule 1: Explicit AI Metadata Signature in headers / PNG chunks
        if has_ai_meta:
            category = "Likely AI-Generated"
            confidence = max(85.0, (ai_score or 0.5) * 100.0)
            reasons.append(f"AI generator metadata signature identified in file headers ({', '.join(ai_sigs)}).")
            if ai_available:
                if ai_score >= 0.40:
                    reasons.append(f"Pretrained vision model corroborates synthetic origin (AI Score: {ai_score:.1%}).")
                else:
                    reasons.append(f"Neural vision model yielded low probability ({ai_score:.1%}), but direct metadata parameters confirm generative synthesis.")

        # Rule 2: Strong AI Vision Model Evidence
        elif ai_available and ai_score >= 0.55:
            category = "Likely AI-Generated"
            confidence = float(np.clip(ai_score * 100.0, 60.0, 98.0))
            reasons.append(f"Pretrained vision classifier detected strong synthetic-image characteristics (AI Score: {ai_score:.1%}).")
            if fft_score >= 0.35:
                reasons.append(f"2D Fourier frequency spectrum exhibits periodic lattice artifacts (FFT Score: {fft_score:.3f}).")

        # Rule 3: Moderate AI Vision Model + Supporting Frequency / Physical Anomaly
        elif ai_available and ai_score >= 0.42 and (fft_score >= 0.35 or forensic_anomaly >= 0.35):
            category = "Likely AI-Generated"
            confidence = max(60.0, ai_score * 100.0)
            reasons.append(f"Vision classifier indicated elevated synthetic likelihood (AI Score: {ai_score:.1%}) supported by frequency/forensic anomalies.")

        # Rule 4: Manipulation / Splicing Evidence (Editing headers or anomalous ELA / noise)
        elif has_edit_meta or manipulation_score >= 0.35 or (ela_score >= 0.35 and noise_score >= 0.25):
            category = "Possibly Manipulated"
            confidence = min(92.0, max(60.0, manipulation_score * 100.0))
            if has_edit_meta:
                reasons.append(f"Photo manipulation software signature detected in headers ({', '.join(edit_sigs)}).")
            if ela_score >= 0.35:
                reasons.append(f"JPEG Error Level Analysis shows localized compression discrepancy (ELA Score: {ela_score:.3f}).")
            if noise_score >= 0.25:
                reasons.append(f"Inconsistent block noise variance observed across image tiles (Noise COV: {forensic_results.get('noise_cov', 0.0):.2f}).")
            if ai_available:
                reasons.append(f"Neural AI score is low ({ai_score:.1%}), indicating localized manipulation rather than full AI synthesis.")

        # Rule 5: Borderline / Ambiguous signals
        elif ai_available and (0.38 <= ai_score < 0.55):
            category = "Inconclusive"
            confidence = 50.0 + abs(ai_score - 0.50) * 30.0
            reasons.append(f"Vision classifier produced borderline output (AI Score: {ai_score:.1%}) without decisive physical forensic anomalies or metadata signatures. Evidence is inconclusive.")

        # Rule 6: Neural Model Offline fallback
        elif not ai_available:
            category = "Inconclusive"
            confidence = 45.0
            reasons.append("Neural AI classifier is currently offline. Physical forensic signals alone are insufficient to confirm authenticity.")

        # Rule 7: Likely Authentic (No suspicious evidence)
        else:
            category = "Likely Authentic"
            ai_penalty = ai_score if ai_available else 0.0
            confidence = (1.0 - max(ai_penalty, manipulation_score)) * 100.0
            ai_display = f"{ai_score:.1%}" if ai_available else "N/A"
            reasons.append(f"No strong evidence of AI generation or localized manipulation was detected (AI Score: {ai_display}). Physical signals indicate consistent compression and sensor noise.")
            if camera_make or camera_model:
                reasons.append(f"Hardware provenance recorded in EXIF ({camera_make or ''} {camera_model or ''}).")
            elif not has_exif:
                reasons.append("EXIF metadata is absent (typical for web exports), but physical pixel characteristics show no anomalies.")

        # Clamp confidence to [30.0%, 98.5%]
        confidence = float(np.clip(confidence, 30.0, 98.5))
        explanation = " ".join(reasons)

        return {
            "category": category,
            "confidence": round(confidence, 1),
            "ai_generation_score": round(ai_score if ai_score is not None else 0.0, 4),
            "manipulation_score": manipulation_score,
            "forensic_score": forensic_anomaly,
            "explanation": explanation,
            "reasons": reasons
        }
