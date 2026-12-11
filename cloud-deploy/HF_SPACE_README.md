---
title: AI Forensics Assistant API
emoji: 🔍
colorFrom: blue
colorTo: indigo
sdk: docker
app_port: 8080
pinned: false
---

# AI Forensics Assistant Backend

FastAPI forensic analysis API (image, video, text, and OCR) running on Hugging Face Spaces (Docker, 16 GB RAM CPU Basic).

## Required Space Configuration
- **Variable:** `FRONTEND_ORIGINS=https://frontend-nu-three-17.vercel.app`
- **Secret:** `HF_CUSTOM_MODELS_REPO=<your-hf-username>/ai-forensics-custom-models`
- **Secret:** `HF_TOKEN=<your-hf-read-token>` (for restoring the 7 custom `.joblib` models from the private model repo on startup)
