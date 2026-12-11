import sqlite3
import config

def get_db():
    conn = sqlite3.connect(config.DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    cur = conn.cursor()
    cur.execute("""
        CREATE TABLE IF NOT EXISTS scans (
            id TEXT PRIMARY KEY,
            filename TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            verdict TEXT NOT NULL,
            confidence REAL NOT NULL,
            final_score REAL NOT NULL,
            model_score REAL,
            ela_score REAL,
            freq_score REAL,
            noise_score REAL,
            metadata_score REAL,
            findings_json TEXT,
            heatmap_path TEXT
        )
    """)
    conn.commit()
    conn.close()

