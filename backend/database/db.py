import sqlite3
from flask import g, current_app
from config import get_db_path

def get_db():
    """Connects to the SQLite database and returns the connection."""
    if "db" not in g:
        db_path = current_app.config.get("DATABASE_PATH", get_db_path())
        g.db = sqlite3.connect(db_path)
        g.db.row_factory = sqlite3.Row
    return g.db

def close_db(e=None):
    """Closes database connection if open."""
    db = g.pop("db", None)
    if db is not None:
        db.close()

def init_db(app=None):
    """Initializes the database schema."""
    db_path = app.config.get("DATABASE_PATH", get_db_path()) if app else get_db_path()
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS scans (
            id TEXT PRIMARY KEY,
            filename TEXT NOT NULL,
            stored_filename TEXT NOT NULL,
            upload_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            ai_score REAL NOT NULL,
            forensic_score REAL NOT NULL,
            ela_score REAL NOT NULL,
            fft_score REAL NOT NULL,
            noise_score REAL NOT NULL,
            metadata_flags TEXT NOT NULL,
            final_score REAL NOT NULL,
            category TEXT NOT NULL,
            explanation TEXT NOT NULL,
            heatmap_path TEXT NOT NULL
        )
    """)
    conn.commit()
    conn.close()
