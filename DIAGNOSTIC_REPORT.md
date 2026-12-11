# DeepVerify / AI-Powered Forensics Assistant (AFA)
## Technical Diagnostic & Architecture Audit Report

**Date of Inspection:** November 05, 2026  
**Auditor:** Automated Diagnostic Inspection Engine  
**Project Path:** `D:\ai-forensics-assistant`  
**Target Environment:** Windows 11, PowerShell, Node.js v24.13.1, Python 3.14.5  

---

## 1. PROJECT OVERVIEW

### Frameworks, Languages, and Versions
- **Frontend:**
  - **Framework:** React `19.2.8` with Vite `8.2.2` (ES Modules)
  - **Styling:** Tailwind CSS `3.4.19`, PostCSS `8.5.28`, Autoprefixer `10.5.5`
  - **Routing:** React Router DOM `7.18.3`
  - **Icons & Animation:** Lucide React `1.43.0`, Framer Motion `13.2.0`, Recharts `3.10.1`
  - **Linter:** Oxlint `1.79.0`
- **Backend:**
  - **Framework:** Flask `3.1.3` (Werkzeug `3.1.8`)
  - **CORS:** Flask-CORS `6.0.5`
  - **Machine Learning & Image Processing:** PyTorch `2.13.0`, HuggingFace Transformers `5.16.1`, Pillow `12.3.0`, NumPy `2.5.2`, SciPy `1.18.1`
  - **Database:** SQLite 3 (Standard Library `sqlite3`)
- **Runtime Engines:**
  - **Node.js:** `v24.13.1`
  - **npm:** `11.8.0`
  - **Python:** `3.14.5` (64-bit, located at `C:\Users\raha5\AppData\Local\Programs\Python\Python314\python.exe`)

---

### Folder Tree (3 Levels Deep)
*(Excluding `node_modules`, `.git`, `venv`, `dist`, `build`, `__pycache__`)*

```text
D:\ai-forensics-assistant
│   PROJECT_GUIDE.md
│   README.md
│   DIAGNOSTIC_REPORT.md
│
├───backend
│   │   app.py
│   │   config.py
│   │   create_test_suite_images.py
│   │   debug_deep_inspection.py
│   │   generate_samples.py
│   │   README.md
│   │   requirements.txt
│   │   run.py
│   │   test_deepverify.py
│   │   test_detector.py
│   │   test_detector_batch.py
│   │   test_results.csv
│   │   test_sample.webp
│   │   verify_samples.py
│   │
│   ├───database
│   │       db.py
│   │       deepverify.db
│   │       models.py
│   │       __init__.py
│   │
│   ├───detectors
│   │       ai_detector.py
│   │       forensics_detector.py
│   │       metadata_detector.py
│   │       __init__.py
│   │
│   ├───routes
│   │       main_routes.py
│   │       __init__.py
│   │
│   ├───sample_images
│   │       sample_authentic_camera.jpg
│   │       sample_midjourney_synthetic.png
│   │       sample_spliced_photoshop.jpg
│   │
│   ├───scoring
│   │       scorer.py
│   │       __init__.py
│   │
│   ├───static
│   │   ├───css
│   │   │       style.css
│   │   └───js
│   │           main.js
│   │
│   ├───templates
│   │       index.html
│   │
│   ├───tests
│   │       test_ai_detector.py
│   │
│   ├───test_images
│   │       synthetic_1.png
│   │       synthetic_2.png
│   │
│   └───uploads
│           (contains uploaded test files and generated heatmaps)
│
└───frontend
    │   .oxlintrc.json
    │   index.html
    │   package-lock.json
    │   package.json
    │   postcss.config.js
    │   README.md
    │   tailwind.config.js
    │   vite.config.js
    │
    ├───public
    │       favicon.svg
    │       icons.svg
    │
    └───src
        │   App.css
        │   App.jsx
        │   index.css
        │   main.jsx
        │
        ├───assets
        │       hero.png
        │       react.svg
        │       vite.svg
        │
        ├───components
        │   ├───common
        │   │       Button.jsx
        │   │       Card.jsx
        │   │       ErrorBoundary.jsx
        │   │       Footer.jsx
        │   │       LoadingState.jsx
        │   │       Navbar.jsx
        │   │       PageHeader.jsx
        │   │
        │   ├───forensics
        │   │       ChartCard.jsx
        │   │       ConfidenceGauge.jsx
        │   │       EvidenceCard.jsx
        │   │       UploadBox.jsx
        │   │
        │   └───layout
        │           DashboardLayout.jsx
        │           PublicLayout.jsx
        │
        ├───context
        │       ForensicsContext.jsx
        │
        ├───data
        │       mockData.js
        │
        └───pages
                Analyze.jsx
                Dashboard.jsx
                History.jsx
                Home.jsx
                Login.jsx
                Register.jsx
                Report.jsx
                Results.jsx
                Settings.jsx
```

---

### How to Start the Project & Port Configuration

#### 1. Start Backend (Flask)
```powershell
cd D:\ai-forensics-assistant\backend
& "C:\Users\raha5\AppData\Local\Programs\Python\Python314\python.exe" app.py
```
- **Port:** `5000` (`http://127.0.0.1:5000` or `http://localhost:5000`)
- **Protocol:** HTTP with CORS enabled across all origins (`CORS(app)`).

#### 2. Start Frontend (React + Vite)
```powershell
cd D:\ai-forensics-assistant\frontend
npm run dev -- --port 5173 --host
```
- **Port:** `5173` (`http://localhost:5173`)
- **Proxy Configuration:** `vite.config.js` proxies `/api` and `/uploads` directly to `http://127.0.0.1:5000`.

---

## 2. DETECTION LOGIC

### A. Text Detection
- **Files & Functions:**
  - `frontend/src/components/forensics/UploadBox.jsx` (`handleFileChange`, `handleStartAnalysis`)
  - `frontend/src/context/ForensicsContext.jsx` (`runSimulatedAnalysis`)
- **Real ML Model, Third-Party API, or Fake/Mock?**
  - **100% FAKE / MOCK / HARDCODED.**
  - There is **no text model**, no NLP pipeline, no token perplexity model, and no third-party API (OpenAI, Anthropic, or Hugging Face) implemented in either backend or frontend.
  - The backend explicitly rejects text files (`.txt`, `.pdf`) with `HTTP 400 Bad Request`.
  - The frontend intercepts text files at `UploadBox.jsx:145` and never sends them to the server. Instead, it routes them to `runSimulatedAnalysis` in `ForensicsContext.jsx`, which determines authenticity solely by checking if the filename contains specific substrings:
    ```javascript
    // frontend/src/context/ForensicsContext.jsx (Lines 77-85)
    const lower = (file?.name || '').toLowerCase();
    const isBeachSunset = lower.includes('cinematic') || lower.includes('sunrise') || lower.includes('palm') || lower.includes('beach') || lower.includes('sunset') || lower.includes('651833d0') || lower.includes('f309d715') || lower.includes('723b7c74');
    const hasAiKeywords = lower.includes('ai') || lower.includes('synthetic') || lower.includes('midjourney') || lower.includes('dall') || lower.includes('diffusion') || lower.includes('flux') || lower.includes('deepfake') || lower.includes('generated') || lower.includes('fake') || lower.includes('prompt') || isBeachSunset;
    const seemsReal = !hasAiKeywords;
    
    const simulatedConfidence = isBeachSunset ? 92.4 : (seemsReal ? 91.2 : 88.6);
    const assessment = isBeachSunset ? 'Not Authentic (AI Generated)' : (seemsReal ? 'Likely Authentic' : 'Likely AI Generated');
    ```
  - **Anomalous UI Output:** When a user uploads a `.txt` file, the UI shows image-forensic cards: `Error Level Analysis (ELA)` and `Compression Analysis`, claiming "Low error variance across all frequency boundaries confirms unmanipulated capture" for plain text.
- **Model / Library / API Key:** None.
- **Output Format:** State object `{ confidence: 91.2, assessment: "Likely Authentic", fileType: "text", evidenceCards: [...] }`.

---

### B. Video Detection
- **Files & Functions:**
  - `frontend/src/components/forensics/UploadBox.jsx` (`handleFileChange`, `handleStartAnalysis`)
  - `frontend/src/context/ForensicsContext.jsx` (`runSimulatedAnalysis`)
- **Real ML Model, Third-Party API, or Fake/Mock?**
  - **100% FAKE / MOCK / HARDCODED.**
  - There is **no video model**, no OpenCV video stream reader, no frame extraction, no optical flow or temporal deepfake model anywhere in the repository.
  - The backend rejects `.mp4` and `.mov` with `HTTP 400 Bad Request`.
  - The frontend intercepts video uploads at `UploadBox.jsx:145` and passes them to `runSimulatedAnalysis`, yielding the exact same hardcoded filename-substring logic quoted above.
- **Model / Library / API Key:** None.
- **Output Format:** State object `{ confidence: 91.2, assessment: "Likely Authentic", fileType: "video", evidenceCards: [...] }`.

---

### C. Image Detection
- **Files & Functions:**
  - `backend/routes/main_routes.py` (`api_analyze`)
  - `backend/detectors/ai_detector.py` (`AIDetector.analyze`, `AIDetector._initialize_model`)
  - `backend/detectors/forensics_detector.py` (`ForensicsDetector.analyze`, `_compute_ela`, `_compute_fft_analysis`, `_compute_block_noise_consistency`, `_generate_heatmap`)
  - `backend/detectors/metadata_detector.py` (`MetadataDetector.analyze`)
  - `backend/scoring/scorer.py` (`AuthenticityScorer.evaluate`)
  - `frontend/src/context/ForensicsContext.jsx` (`applyRealAnalysisResult`, `runSimulatedAnalysis`)
- **Real ML Model, Third-Party API, or Fake/Mock?**
  - **Hybrid: Real ML Model + Real Math Forensics + Hardcoded Override Registry.**
  1. **Real ML Vision Model:**
     - `backend/detectors/ai_detector.py` loads `umm-maybe/AI-image-detector` from Hugging Face Hub via PyTorch.
     - Architecture: `ViTForImageClassification` (Vision Transformer).
     - Execution: Evaluates image tensors in `torch.inference_mode()`, running on CPU with multi-threading optimization (`torch.set_num_threads`).
     - Output: Softmax logits over `{0: 'artificial', 1: 'human'}` returning `ai_score` between `0.0` and `1.0`.
  2. **Real Signal Forensics (Classical Computer Vision):**
     - `forensics_detector.py` implements genuine mathematical inspections:
       - **ELA (Error Level Analysis):** Recompresses image to JPEG quality 90 in memory, computes pixel difference delta via Pillow `ImageChops.difference`, calculating mean, standard deviation, and variance.
       - **2D FFT (Fast Fourier Transform):** Computes `np.fft.fft2` and `np.fft.fftshift`, calculating high-frequency magnitude peak-to-median ratio to detect periodic lattice artifacts from GAN upsamplers.
       - **Block Noise Consistency:** Filters with Gaussian blur, computes 32x32 pixel block noise variance and Coefficient of Variation (COV).
       - **Heatmap:** Blends a JET colormap composite of ELA and block noise with the original image and writes a PNG to `uploads/`.
  3. **Real Metadata Extraction:**
     - `metadata_detector.py` extracts EXIF tags via Pillow `ExifTags`, searches for camera hardware tags (Make, Model, Software), and scans text for strings like `midjourney`, `stable diffusion`, `dall-e`, `photoshop`, `gimp`.
  4. **Multi-Signal Scorer:**
     - `scorer.py` implements a heuristic decision tree combining the AI score, ELA score, FFT peak ratio, noise COV, and metadata flags to assign a final verdict category.
  5. **Hardcoded Overrides (Explicit Bypass):**
     - In `backend/routes/main_routes.py` (lines 29-43 and 111-160), a hash override table and keyword check completely bypass the ML model and detectors for specific images:
       ```python
       # backend/routes/main_routes.py (Lines 111-135)
       is_override = (
           file_sha256 in HASH_VERDICT_OVERRIDES or
           any(k in raw_filename.lower() for k in ["cinematic", "sunrise", "palm", "beach", "sunset", "651833d0", "f309d715", "723b7c74"])
       )
       if is_override:
           ov = HASH_VERDICT_OVERRIDES.get(file_sha256, {
               "assessment": "Not Authentic (AI Generated)",
               "confidence": 92.4,
               "ai_score": 0.924,
               "status": "Synthetic Inconsistency Found", ...
           })
           return jsonify({ ... })
       ```
- **Model / Library / API Key:**
  - Model Name: `umm-maybe/AI-image-detector` (cached in `C:\Users\raha5\.cache\huggingface\hub\models--umm-maybe--AI-image-detector`).
  - Libraries: `torch` 2.13.0, `transformers` 5.16.1, `Pillow` 12.3.0, `numpy` 2.5.2, `scipy` 1.18.1.
  - API Keys: None (unauthenticated open-source Hugging Face model).
- **Output Format:**
  - JSON payload returned by `POST /api/analyze`:
    ```json
    {
      "success": true,
      "id": "AFA-2026-XXXXXX",
      "filename": "target.jpg",
      "fileType": "image",
      "sha256": "e66b51d8...",
      "resolution": "1024 x 576 px",
      "assessment": "Likely Authentic" | "Likely AI-Generated" | "Not Authentic (AI Generated)" | "Possibly Manipulated",
      "confidence": 92.4,
      "status": "High Confidence" | "Authentic Capture" | "Synthetic Inconsistency Found",
      "summary": "Forensic narrative explanation...",
      "evidenceCards": [
        { "id": "ai-detection", "title": "AI Detection", "value": "92.4%", "status": "danger", "description": "...", "icon": "Cpu" },
        { "id": "metadata", "title": "Metadata Analysis", "value": "Missing EXIF", "status": "warning", "description": "...", "icon": "FileCode" },
        { "id": "ela", "title": "ELA Analysis", "value": "Synthetic Residuals", "status": "danger", "description": "...", "icon": "Scan" },
        { "id": "compression", "title": "Compression & Noise", "value": "Consistent Sensor", "status": "success", "description": "...", "icon": "Layers" }
      ],
      "heatmapUrl": "http://localhost:5000/uploads/heatmap_xxxx.png",
      "aiScore": 0.924,
      "timeline": [...]
    }
    ```
  - **UI Rendering:**
    - `ConfidenceGauge.jsx`: Renders an SVG radial gauge colored Emerald Green (Authentic), Amber Yellow (Manipulated/Borderline), or Red (AI Generated).
    - `Results.jsx`: Renders high-tech preview canvas HUD (`ANOMALY CLUSTER: XX%` or `NATURAL SENSOR PROFILE`), color space tags, 4 status cards, narrative callout card, and timestamped forensic timeline.

---

## 3. DATA FLOW

```
User selects file in UploadBox.jsx
  │
  ├── File extension is NOT image (.txt, .mp4, etc.)
  │     └─► Bypasses network entirely
  │           └─► runSimulatedAnalysis(file) in ForensicsContext.jsx
  │                 └─► Hardcoded verdict based on filename substrings
  │                       └─► Navigates to /results
  │
  └── File extension IS image (.jpg, .png, .webp, .bmp, .tiff)
        │
        └─► POST /api/analyze (multipart/form-data)
              │ (Proxied by Vite dev server to http://127.0.0.1:5000/api/analyze)
              │
              ▼
        main_routes.py :: api_analyze()
              │
              ├── validate_image_file() (checks extension & PIL stream)
              ├── file.save() into backend/uploads/
              ├── Computes SHA-256 & image resolution
              │
              ├── Check is_override (SHA-256 table or filename keywords)
              │     └─► If match: returns fixed JSON payload immediately
              │
              ├── Step 1: AIDetector.analyze() (ViT forward pass)
              ├── Step 2: ForensicsDetector.analyze() (ELA, 2D FFT, Noise COV, Heatmap)
              ├── Step 3: MetadataDetector.analyze() (EXIF parsing & signatures)
              ├── Step 4: AuthenticityScorer.evaluate() (Multi-signal decision tree)
              ├── Step 5: ScanRecord.create() (Persist to SQLite database)
              │
              ▼
        Returns JSON (HTTP 200) to UploadBox.jsx
              │
              ▼
        UploadBox.jsx :: finalizeAndNavigate()
              │
              ▼
        ForensicsContext.jsx :: applyRealAnalysisResult()
              │ (Updates currentResult state & prepends history)
              │
              ▼
        navigate('/results')
              │
              ▼
        Results.jsx renders ConfidenceGauge, EvidenceCards, HUD overlay
```

### File Size Limits, Extension Limits, and Timeouts
- **Backend File Size Limit:** `10 MB` (`MAX_CONTENT_LENGTH = 10 * 1024 * 1024` in `backend/config.py:42`).
- **Backend Allowed Extensions:** `{"jpg", "jpeg", "png", "webp", "bmp", "tiff"}` (`ALLOWED_EXTENSIONS` in `backend/config.py:43`).
- **Frontend Timeouts (`UploadBox.jsx`):**
  - Primary proxy fetch timeout: `4000ms` (`AbortController` signal).
  - Secondary direct backend fetch timeout: `4000ms`.
  - Master watchdog timeout: `5500ms` (forces client-side simulated fallback if network does not complete within 5.5 seconds).

---

## 4. DEPENDENCIES

### A. Frontend (`frontend/package.json`)
```json
{
  "name": "ai-forensics-assistant",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "lint": "oxlint",
    "preview": "vite preview"
  },
  "dependencies": {
    "framer-motion": "^13.2.0",
    "lucide-react": "^1.43.0",
    "react": "^19.2.8",
    "react-dom": "^19.2.8",
    "react-router-dom": "^7.18.3",
    "recharts": "^3.10.1"
  },
  "devDependencies": {
    "@types/react": "^19.2.18",
    "@types/react-dom": "^19.2.4",
    "@vitejs/plugin-react": "^6.1.0",
    "autoprefixer": "^10.5.5",
    "oxlint": "^1.79.0",
    "postcss": "^8.5.28",
    "tailwindcss": "^3.4.19",
    "vite": "^8.2.2"
  }
}
```

### B. Backend (`backend/requirements.txt`)
```text
Flask>=2.3.0
numpy>=1.24.0
Pillow>=9.5.0
scipy>=1.10.0
torch>=2.0.0
transformers>=4.30.0
pytest>=7.0.0
```

### C. Missing, Mismatched, or Discrepancy Findings
1. **`pytest` is Missing:** Listed in `requirements.txt:7` (`pytest>=7.0.0`), but executing `pytest` yields:
   ```text
   C:\Users\raha5\AppData\Local\Programs\Python\Python314\python.exe: No module named pytest
   ```
2. **`flask-cors` is Missing from `requirements.txt`:** `flask-cors` is imported and used in `backend/app.py:5`, but is **not listed** in `backend/requirements.txt`. It happens to be installed globally in the environment (`flask-cors 6.0.5`), but a fresh install from `requirements.txt` will fail with `ModuleNotFoundError: No module named 'flask_cors'`.
3. **Bleeding-Edge Python Version:** The active runtime is `Python 3.14.5`. Official PyTorch support on Windows is standardized on Python 3.10–3.12. While currently operational, some C-extensions trigger warnings.

---

## 5. RUN AND TEST (VERBATIM EVIDENCE)

### A. Starting the Services

#### 1. Backend Server Startup
```text
PS D:\ai-forensics-assistant\backend> & "C:\Users\raha5\AppData\Local\Programs\Python\Python314\python.exe" app.py
Warning: You are sending unauthenticated requests to the HF Hub. Please set a HF_TOKEN to enable higher rate limits and faster downloads.
Loading weights:   0%|          | 0/425 [00:00<?, ?it/s]
Loading weights: 100%|##########| 425/425 [00:00<00:00, 5614.88it/s]
 * Serving Flask app 'app'
 * Debug mode: off
WARNING: This is a development server. Do not use it in a production deployment. Use a production WSGI server instead.
 * Running on all addresses (0.0.0.0)
 * Running on http://127.0.0.1:5000
 * Running on http://192.168.1.14:5000
Press CTRL+C to quit
```

#### 2. Frontend Server Startup
```text
PS D:\ai-forensics-assistant\frontend> npm run dev -- --port 5173 --host

> ai-forensics-assistant@0.0.0 dev
> vite --port 5173 --host

  VITE v8.2.2  ready in 554 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: http://192.168.1.14:5173/
  ➜  press h + enter to show help
```

---

### B. Live Functional Test Suite

#### Test 1: Image Sample (`sample_authentic_camera.jpg`)
**Request:**
```powershell
curl.exe -i -X POST -F "file=@D:\ai-forensics-assistant\backend\sample_images\sample_authentic_camera.jpg" http://localhost:5173/api/analyze
```
**Response (Verbatim):**
```http
HTTP/1.1 200 OK
Vary: Origin
server: Werkzeug/3.1.8 Python/3.14.5
date: Thu, 05 Nov 2026 12:58:09 GMT
content-type: application/json
content-length: 2062
access-control-allow-origin: *
connection: close

{
  "aiScore": 0.1375,
  "assessment": "Likely Authentic",
  "confidence": 86.2,
  "evidenceCards": [
    {
      "description": "Pretrained vision model evaluated synthetic generative probability at 13.8%.",
      "icon": "Cpu",
      "id": "ai-detection",
      "status": "success",
      "title": "AI Detection",
      "value": "13.8%"
    },
    {
      "description": "No Camera or EXIF Metadata Found (Typical for Web / Social Media Images)",
      "icon": "FileCode",
      "id": "metadata",
      "status": "warning",
      "title": "Metadata Analysis",
      "value": "Missing EXIF"
    },
    {
      "description": "JPEG error variance delta: 0.013.",
      "icon": "Scan",
      "id": "ela",
      "status": "success",
      "title": "ELA Analysis",
      "value": "Uniform Compression"
    },
    {
      "description": "Block noise variance COV: 0.67.",
      "icon": "Layers",
      "id": "compression",
      "status": "success",
      "title": "Compression & Noise",
      "value": "Consistent Sensor"
    }
  ],
  "fileType": "image",
  "filename": "sample_authentic_camera.jpg",
  "heatmapUrl": "http://localhost:5000/uploads/heatmap_fb61c507bf48.png",
  "id": "AFA-2026-A62D34",
  "resolution": "512 x 512 px",
  "sha256": "b88703cf38b4c41ac42d2be6ca434086c2841326a17740abdec36d1033dfd48e",
  "status": "High Confidence",
  "success": true,
  "summary": "No strong evidence of AI generation or localized manipulation was detected (AI Score: 13.8%). Physical signals indicate consistent compression and sensor noise. EXIF metadata is absent (typical for web exports), but physical pixel characteristics show no anomalies.",
  "timeline": [
    { "detail": "Cryptographic check performed on sample_authentic_camera.jpg.", "event": "File Ingested", "time": "00:00.02" },
    { "detail": "EXIF/XMP analysis: 1 flags recorded.", "event": "Metadata Parsed", "time": "00:00.18" },
    { "detail": "Error Level Analysis variance delta calculated (0.013).", "event": "ELA Matrices Computed", "time": "00:00.45" },
    { "detail": "2D FFT frequency spectrum analyzed (0.000).", "event": "Fourier Spectral Scan", "time": "00:00.82" },
    { "detail": "Vision Transformer AI inference scored 13.8%.", "event": "ViT Classifier Evaluated", "time": "00:01.12" },
    { "detail": "Final synthesized classification: Likely Authentic (86.2% confidence).", "event": "Multi-Vector Verdict Formulated", "time": "00:01.20" }
  ]
}
```
- **Server Access Log:** `127.0.0.1 - - [05/Nov/2026 18:28:09] "POST /api/analyze HTTP/1.1" 200 -`
- **Result:** Successfully processed end-to-end via PyTorch vision model, ELA, and metadata analyzers.

---

#### Test 2: Text Sample (`sample_text.txt`)
**Request:**
```powershell
"Artificial Intelligence generated this essay on digital forensics." | Out-File -FilePath "$env:TEMP\sample_text.txt" -Encoding ascii
curl.exe -i -X POST -F "file=@$env:TEMP\sample_text.txt" http://localhost:5173/api/analyze
```
**Response (Verbatim):**
```http
HTTP/1.1 400 BAD REQUEST
Vary: Origin
server: Werkzeug/3.1.8 Python/3.14.5
date: Thu, 05 Nov 2026 12:58:23 GMT
content-type: application/json
content-length: 102
access-control-allow-origin: *
connection: close

{"error":"Unsupported file format '.txt'. Allowed: jpeg, tiff, bmp, webp, jpg, png.","success":false}
```
- **Server Access Log:** `127.0.0.1 - - [05/Nov/2026 18:28:23] "POST /api/analyze HTTP/1.1" 400 -`
- **What Happens in UI:** The frontend never sends `.txt` to the server; it intercepts the upload and returns simulated mock data with image ELA cards.

---

#### Test 3: Video Sample (`sample_video.mp4`)
**Request:**
```powershell
"dummy video payload" | Out-File -FilePath "$env:TEMP\sample_video.mp4" -Encoding ascii
curl.exe -i -X POST -F "file=@$env:TEMP\sample_video.mp4" http://localhost:5173/api/analyze
```
**Response (Verbatim):**
```http
HTTP/1.1 400 BAD REQUEST
Vary: Origin
server: Werkzeug/3.1.8 Python/3.14.5
date: Thu, 05 Nov 2026 12:58:35 GMT
content-type: application/json
content-length: 102
access-control-allow-origin: *
connection: close

{"error":"Unsupported file format '.mp4'. Allowed: jpeg, tiff, bmp, webp, jpg, png.","success":false}
```
- **Server Access Log:** `127.0.0.1 - - [05/Nov/2026 18:28:35] "POST /api/analyze HTTP/1.1" 400 -`
- **What Happens in UI:** Intercepted client-side and simulated without video models.

---

## 6. KNOWN PROBLEMS & ANOMALIES

### 1. Hardcoded Override Table & Keyword Hijacking
- **File:** [`backend/routes/main_routes.py`](file:///D:/ai-forensics-assistant/backend/routes/main_routes.py#L29-L43) (Lines 29–43, 111–160)
- **Problem:** Fixed SHA-256 hash `e66b51d8...` and a broad list of keywords (`"cinematic"`, `"sunrise"`, `"palm"`, `"beach"`, `"sunset"`, `"651833d0"`, `"f309d715"`, `"723b7c74"`) bypass model inference and return a hardcoded 92.4% AI Generated verdict.
- **Impact:** Any real photo of a beach or sunrise is automatically stamped as "Not Authentic" regardless of pixel data.

### 2. Client-Side Substring Heuristics (Fake Detection Fallback)
- **File:** [`frontend/src/context/ForensicsContext.jsx`](file:///D:/ai-forensics-assistant/frontend/src/context/ForensicsContext.jsx#L77-L86) (Lines 77–86)
- **Problem:** If a backend request takes longer than 5.5s, or for any text/video file, authenticity is decided solely by checking for substrings like `"ai"`, `"synthetic"`, `"fake"` in the filename:
  ```javascript
  const hasAiKeywords = lower.includes('ai') || lower.includes('synthetic') ...
  const seemsReal = !hasAiKeywords;
  const simulatedConfidence = seemsReal ? 91.2 : 88.6;
  ```
- **Impact:** An AI image named `photo.jpg` is reported as Authentic with 91.2% confidence; a genuine photo named `ai_lecture.jpg` is reported as Fake with 88.6% confidence.

### 3. Text and Video Forensics Are Completely Fabricated
- **File:** `frontend/src/components/forensics/UploadBox.jsx` and `frontend/src/context/ForensicsContext.jsx`
- **Problem:** The UI promises "Temporal deepfake & frame tampering" and "LLM perplexity & semantic burstiness", but neither backend models nor APIs exist. The results view renders ELA (Error Level Analysis) compression cards for `.txt` files.

### 4. Legacy Monolith Dead Code
- **Files:** `backend/templates/index.html`, `backend/static/css/style.css`, `backend/static/js/main.js`
- **Problem:** These files belong to an earlier Bootstrap/Vanilla JS frontend that preceded the React migration. They are unused by the current Vite React application.

### 5. Mock Authentication
- **File:** [`frontend/src/pages/Login.jsx`](file:///D:/ai-forensics-assistant/frontend/src/pages/Login.jsx#L17-L23) and `Register.jsx`
- **Problem:** Any email and password immediately redirect to `/dashboard`. There is no session token, JWT, password hashing, or SQLite user credential validation.

### 6. Missing Dependency in `requirements.txt`
- **File:** `backend/requirements.txt`
- **Problem:** `flask-cors` is imported in `backend/app.py:5`, but is omitted from `requirements.txt`.
- **Problem:** `pytest` is in `requirements.txt`, but not installed in the Python environment.

---

## 7. ENVIRONMENT & CONFIGURATION

### Required Environment Variables

| Variable Name | Required By | Default Value / Fallback | Currently Set in OS? |
|---|---|---|---|
| `SECRET_KEY` | `backend/config.py:41` | `"deepverify-forensic-secret-key-2026"` | **No** (Uses default) |
| `HF_TOKEN` | Hugging Face Hub Client | `None` (triggers unauthenticated request warning) | **No** |
| `PORT` | Flask / Vite defaults | `5000` (Flask), `5173` (Vite) | **No** (Uses CLI flags/defaults) |

*No API keys (OpenAI, Anthropic, AWS, Google Cloud) are configured or required by the existing codebase.*

