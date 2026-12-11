import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import config
from db import init_db
from routes.image import router as image_router

os.makedirs(config.UPLOAD_DIR, exist_ok=True)
init_db()

app = FastAPI(title="AI Forensics Assistant (AFA)")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Static file serving for generated heatmaps
app.mount("/uploads", StaticFiles(directory=config.UPLOAD_DIR), name="uploads")

app.include_router(image_router)

@app.get("/")
def root():
    return {
        "service": "AI Forensics Assistant (AFA) API",
        "status": "online",
        "tagline": "Detect. Analyze. Verify."
    }

@app.get("/api/health")
def health():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=5000, reload=True)

