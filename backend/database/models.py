import json
import os
from pathlib import Path
from flask import current_app
from .db import get_db

class ScanRecord:
    def __init__(self, **kwargs):
        self.id = kwargs.get("id")
        self.filename = kwargs.get("filename")
        self.stored_filename = kwargs.get("stored_filename")
        self.upload_time = kwargs.get("upload_time")
        self.ai_score = kwargs.get("ai_score")
        self.forensic_score = kwargs.get("forensic_score")
        self.ela_score = kwargs.get("ela_score")
        self.fft_score = kwargs.get("fft_score")
        self.noise_score = kwargs.get("noise_score")
        self.metadata_flags = kwargs.get("metadata_flags", {})
        self.final_score = kwargs.get("final_score")
        self.category = kwargs.get("category")
        self.explanation = kwargs.get("explanation")
        self.heatmap_path = kwargs.get("heatmap_path")

    @classmethod
    def create(cls, scan_id, filename, stored_filename, ai_score, forensic_score,
               ela_score, fft_score, noise_score, metadata_flags, final_score,
               category, explanation, heatmap_path):
        db = get_db()
        flags_json = json.dumps(metadata_flags) if isinstance(metadata_flags, (dict, list)) else str(metadata_flags)
        
        db.execute(
            """
            INSERT INTO scans (
                id, filename, stored_filename, ai_score, forensic_score,
                ela_score, fft_score, noise_score, metadata_flags,
                final_score, category, explanation, heatmap_path
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                scan_id, filename, stored_filename, float(ai_score), float(forensic_score),
                float(ela_score), float(fft_score), float(noise_score), flags_json,
                float(final_score), category, explanation, heatmap_path
            )
        )
        db.commit()
        return cls.get_by_id(scan_id)

    @classmethod
    def get_by_id(cls, scan_id):
        db = get_db()
        cursor = db.execute("SELECT * FROM scans WHERE id = ?", (scan_id,))
        row = cursor.fetchone()
        if not row:
            return None
        
        row_dict = dict(row)
        try:
            row_dict["metadata_flags"] = json.loads(row_dict["metadata_flags"])
        except Exception:
            pass
        return cls(**row_dict)

    @classmethod
    def get_recent(cls, limit=7):
        db = get_db()
        cursor = db.execute("SELECT * FROM scans ORDER BY upload_time DESC LIMIT ?", (limit,))
        rows = cursor.fetchall()
        results = []
        for row in rows:
            row_dict = dict(row)
            try:
                row_dict["metadata_flags"] = json.loads(row_dict["metadata_flags"])
            except Exception:
                pass
            results.append(cls(**row_dict))
        return results

    @classmethod
    def delete_all(cls):
        db = get_db()
        # Retrieve all file paths to physically delete from disk
        cursor = db.execute("SELECT stored_filename, heatmap_path FROM scans")
        rows = cursor.fetchall()
        
        upload_folder = current_app.config.get("UPLOAD_FOLDER")
        for row in rows:
            stored_file = row["stored_filename"]
            heatmap_file = row["heatmap_path"]
            
            if stored_file and upload_folder:
                file_p = Path(upload_folder) / stored_file
                if file_p.exists():
                    try:
                        file_p.unlink()
                    except Exception:
                        pass
            
            if heatmap_file and upload_folder:
                # heatmap_path could be filename or full path
                h_name = Path(heatmap_file).name
                heat_p = Path(upload_folder) / h_name
                if heat_p.exists():
                    try:
                        heat_p.unlink()
                    except Exception:
                        pass

        db.execute("DELETE FROM scans")
        db.commit()
        return True
