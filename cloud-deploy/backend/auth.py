from __future__ import annotations

import base64
from hashlib import scrypt, sha256
import hmac
import json
import os
from pathlib import Path
import secrets
import sqlite3
import time

from fastapi import Header, HTTPException
from pydantic import BaseModel, Field


DATA_DIR = Path(os.getenv("AUTH_DATA_DIR", "/data" if Path("/data").is_dir() else "/tmp"))
DB_PATH = DATA_DIR / "users.db"
SECRET_PATH = DATA_DIR / ".auth_secret"
TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60


def _get_secret() -> bytes:
    env_secret = os.getenv("AUTH_SECRET", "").strip()
    if env_secret:
        return env_secret.encode("utf-8")
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    if SECRET_PATH.is_file():
        return SECRET_PATH.read_text(encoding="utf-8").strip().encode("utf-8")
    generated = secrets.token_hex(32)
    SECRET_PATH.write_text(generated, encoding="utf-8")
    try:
        os.chmod(SECRET_PATH, 0o600)
    except OSError:
        pass
    return generated.encode("utf-8")


def _connect() -> sqlite3.Connection:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            role TEXT NOT NULL DEFAULT 'Forensic Analyst',
            organization TEXT NOT NULL DEFAULT 'AI Forensics Lab',
            created_at INTEGER NOT NULL
        )
        """
    )
    conn.commit()
    return conn


def _hash_password(password: str, salt: bytes | None = None) -> str:
    salt_bytes = salt or secrets.token_bytes(16)
    derived = scrypt(password.encode("utf-8"), salt=salt_bytes, n=16384, r=8, p=1, dklen=32)
    return f"{salt_bytes.hex()}:{derived.hex()}"


def _verify_password(password: str, stored: str) -> bool:
    try:
        salt_hex, hash_hex = stored.split(":", 1)
        expected = bytes.fromhex(hash_hex)
        actual = scrypt(
            password.encode("utf-8"),
            salt=bytes.fromhex(salt_hex),
            n=16384,
            r=8,
            p=1,
            dklen=32,
        )
        return hmac.compare_digest(actual, expected)
    except Exception:
        return False


def _b64_encode(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")


def _b64_decode(text: str) -> bytes:
    padding = "=" * (-len(text) % 4)
    return base64.urlsafe_b64decode(text + padding)


def _create_token(user_id: int, email: str) -> str:
    payload = json.dumps(
        {"sub": user_id, "email": email, "exp": int(time.time()) + TOKEN_TTL_SECONDS},
        separators=(",", ":"),
    ).encode("utf-8")
    body = _b64_encode(payload)
    sig = _b64_encode(hmac.new(_get_secret(), body.encode("ascii"), sha256).digest())
    return f"{body}.{sig}"


def _verify_token(token: str) -> dict:
    try:
        body, sig = token.split(".", 1)
        expected_sig = _b64_encode(hmac.new(_get_secret(), body.encode("ascii"), sha256).digest())
        if not hmac.compare_digest(sig, expected_sig):
            raise ValueError("Invalid signature")
        payload = json.loads(_b64_decode(body).decode("utf-8"))
        if int(payload.get("exp", 0)) < int(time.time()):
            raise ValueError("Token expired")
        return payload
    except Exception as exc:
        raise HTTPException(401, "Invalid or expired session. Please log in again.") from exc


def _public_user(row: sqlite3.Row) -> dict:
    return {
        "id": row["id"],
        "name": row["name"],
        "email": row["email"],
        "role": row["role"],
        "organization": row["organization"],
    }


class RegisterRequest(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    email: str = Field(min_length=5, max_length=160)
    password: str = Field(min_length=8, max_length=128)


class LoginRequest(BaseModel):
    email: str = Field(min_length=5, max_length=160)
    password: str = Field(min_length=1, max_length=128)


def register_user(req: RegisterRequest) -> dict:
    email = req.email.strip().lower()
    name = req.name.strip()
    if "@" not in email or "." not in email.split("@")[-1]:
        raise HTTPException(400, "Enter a valid email address.")
    with _connect() as conn:
        existing = conn.execute("SELECT id FROM users WHERE email = ?", (email,)).fetchone()
        if existing:
            raise HTTPException(409, "An account with this email already exists.")
        pw_hash = _hash_password(req.password)
        cur = conn.execute(
            "INSERT INTO users (name, email, password_hash, created_at) VALUES (?, ?, ?, ?)",
            (name, email, pw_hash, int(time.time())),
        )
        conn.commit()
        row = conn.execute("SELECT * FROM users WHERE id = ?", (cur.lastrowid,)).fetchone()
    return {"token": _create_token(row["id"], row["email"]), "user": _public_user(row)}


def login_user(req: LoginRequest) -> dict:
    email = req.email.strip().lower()
    with _connect() as conn:
        row = conn.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()
    if not row or not _verify_password(req.password, row["password_hash"]):
        raise HTTPException(401, "Invalid email or password.")
    return {"token": _create_token(row["id"], row["email"]), "user": _public_user(row)}


def get_current_user(authorization: str | None = Header(default=None)) -> dict:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(401, "Authentication required.")
    token = authorization.split(" ", 1)[1].strip()
    payload = _verify_token(token)
    with _connect() as conn:
        row = conn.execute("SELECT * FROM users WHERE id = ?", (payload["sub"],)).fetchone()
    if not row:
        raise HTTPException(401, "Account not found.")
    return {"user": _public_user(row)}
