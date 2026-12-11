## Current site and deployment

The current React frontend is in `site-preview`. The current local API entry points are `preview_api.py` for image and video analysis and `text_api.py` for text analysis and OCR. The `frontend` and `backend` directories contain the earlier prototype and its data.

To run the updated local site, open two PowerShell terminals in this directory:

```powershell
.\start-preview.ps1 -Service image
```

```powershell
.\start-preview.ps1 -Service text
```

Then open http://127.0.0.1:5174. See [Azure and Vercel deployment](cloud-deploy/AZURE.md) for the cloud version.

# AI Forensics Assistant (AFA)

> **Tagline:** Detect. Analyze. Verify.

AI Forensics Assistant (AFA) is an open, multi-vector digital forensics research platform designed to inspect images for AI generation and synthetic manipulations. It examines deep neural representations, re-compression error levels, Fourier frequency lattice anomalies, sensor noise variance, and embedded provenance metadata.

---

## Technical Architecture

- **Frontend:** React 19 + Vite + Tailwind CSS + Lucide Icons (Dark cybersecurity UI with JetBrains Mono data typography, dual canvas image comparison, and real-time forensic telemetry).
- **Backend:** FastAPI + Uvicorn Python 3.12+ REST service with modular detector pipelines:
  - `detectors/image_model.py`: Hugging Face neural classifier (`Organika/sdxl-detector`).
  - `detectors/ela.py`: Recompression Error Level Analysis with adaptive dynamic scaling and JET colormap visualization.
  - `detectors/frequency.py`: 2D Fast Fourier Transform (FFT) high-frequency radial lattice analysis.
  - `detectors/noise.py`: Laplacian residual noise variance and coefficient of variation.
  - `detectors/metadata.py`: EXIF camera hardware tags and generator signatures (Midjourney, ComfyUI, NovelAI, C2PA claims).
  - `services/fusion.py`: Calibrated multi-vector fusion using CLIP Latent representations + physical detector signals.
  - `services/cleanup.py`: Automatic temporary upload cleanup with short retention for active inspection.

---

## Honest Verdict System & Scientific Limitations

Statistical AI-image detection is probabilistic. No neural network or pixel analysis can guarantee 100% certainty across arbitrary web compression and unseen generator models.

The platform uses three strictly defined verdicts:

1. **`strong AI indicators`**:
   - The combined forensic features (or explicit provenance markers) demonstrate strong statistical characteristics of synthetic image generation.
2. **`no strong AI indicators found`**:
   - The analysis did not find strong markers of known generative models or synthetic frequency lattices.
   - **Crucial Notice:** This does **not** prove an image is authentic or camera-original. An AI generator that produces clean natural noise, or an image degraded by heavy social media re-compression, may yield this verdict.
3. **`inconclusive`**:
   - The forensic signals were contradictory, ambiguous, or landed within the uncertainty margin.
   - This verdict does **not** prove whether content is real or fake.

### Provenance Override Rule
If metadata inspection uncovers an explicit generative signature (such as a C2PA claim identifying an AI generator, or software tags like Midjourney, ComfyUI, or Stable Diffusion webUI), the system immediately outputs **`strong AI indicators`** (95% confidence) with the provenance finding recorded as the stated reason, regardless of visual detector scores.

---

## GPU Model Training & LOSO Benchmark on Google Colab

Because feature extraction across multi-thousand image sets requires significant compute, training and cross-source Leave-One-Source-Out (LOSO) benchmarking are designed to run on a free GPU (Google Colab T4 or Kaggle).

### Step-by-Step Instructions:

1. **Open Google Colab:**
   - Go to [Google Colab](https://colab.research.google.com).
   - Click **Upload** and upload `backend/colab/train_colab.ipynb` (or upload `train_colab.py`).

2. **Select GPU Accelerator:**
   - Navigate to **Runtime > Change runtime type**.
   - Under **Hardware accelerator**, select **T4 GPU** (or A100 if available) and click **Save**.

3. **Execute the Training Notebook / Script:**
   - Run the cells in `train_colab.ipynb` or run:
     ```bash
     python backend/colab/train_colab.py
     ```
   - What the GPU script does:
     - Downloads and normalizes ~4,000 real photos (8+ camera sources, e.g. Unsplash, COCO, FFHQ, Google Landmarks, Tellif Real, RAISE Nikon) and ~4,000 AI images (8+ generators, e.g. Flux, SD 3.5, SDXL, Gemini/Imagen, DALL-E 3, Midjourney v5/v6, SD 2.1, Ideogram), with no source exceeding 20% of its class.
     - Enforces short side $\ge 512$, takes unresized 512x512 center crops, and applies uniform random JPEG Q [70, 95].
     - Compares **Pipeline A** (Resized ViT-B/32) vs **Pipeline B** (Native Multi-Crop ViT-L/14 with intermediate CLS tokens from layers 12, 16, 20, 24 + physical signals).
     - Fits both **Logistic Regression** and **MLP Classifier**, selecting the winning architecture on validation data.
     - Evaluates off-the-shelf public baselines (`Organika/sdxl-detector`, `umm-maybe/AI-image-detector`, `dima806/ai_vs_real_image_detection`).
     - Computes the full **Leave-One-Source-Out (LOSO)** matrix across all 16 sources.
     - Saves `detector.joblib` and `evaluation_results.json`.

4. **Copy the Trained Model to Local Backend:**
   - Download the generated `detector.joblib` from Colab.
   - Place the file in your local project at:
     ```
     D:\ai-forensics-assistant\backend\models\detector.joblib
     ```
   - Restart the FastAPI backend to load the updated weights.

---

## Local Setup & Quick Start

### 1. Backend Server
```powershell
cd D:\ai-forensics-assistant\backend
python -m uvicorn main:app --host 127.0.0.1 --port 5000
```
API runs at **http://127.0.0.1:5000** (Health check: `GET /api/health`).

### 2. Frontend Application
```powershell
cd D:\ai-forensics-assistant\frontend
npm run dev
```
UI runs at **http://localhost:5173**.

---

## User Evaluation Folders

Drop your own personal photos or re-compressed files into the following directories for local evaluation:
- `backend/eval/real/mine/`: Your own smartphone / DSLR camera photos.
- `backend/eval/real/recompressed/`: Camera photos re-saved through WhatsApp, Instagram, or messaging apps.
- `backend/eval/ai/mine/`: Your own AI generations.
