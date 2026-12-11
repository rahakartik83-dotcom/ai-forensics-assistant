# AI-Powered Forensics Assistant (AFA) – Complete Project Map

Welcome! This guide is written in **plain, simple language** so you always know where everything is, which file does what, and how the parts fit together.

---

## Big Picture: Frontend vs Backend

Think of the project like a restaurant:
- **`frontend/` (The Dining Room & Waiter)**: What the user sees on their screen — buttons, dark theme, charts, file upload box, and reports. Built with **React + Vite + Tailwind CSS**.
- **`backend/` (The Kitchen & Chefs)**: The heavy computation engine — runs PyTorch, examines pixel matrices, extracts EXIF camera metadata, and calculates Error Level Analysis (ELA). Built with **Python + Flask**.

```
D:\ai-forensics-assistant\
│
├── frontend/              <--- EVERYTHING the user sees in the browser
│   ├── src/
│   │   ├── components/    <--- Small reusable lego blocks (Buttons, Cards, Navbars)
│   │   ├── pages/         <--- The 9 whole screens (Home, Dashboard, Analyze, Results, etc.)
│   │   ├── context/       <--- Holds temporary shared state (current uploaded file & user)
│   │   ├── data/          <--- Demo numbers & sample report data
│   │   ├── App.jsx        <--- Traffic controller (links URLs like "/dashboard" to pages)
│   │   ├── main.jsx       <--- Starts the React app
│   │   └── index.css      <--- Dark colors, cyber grid, and animations
│   ├── package.json       <--- List of frontend packages (Lucide, Recharts, etc.)
│   ├── tailwind.config.js <--- Dark theme color codes (#07090D, #3B82F6, etc.)
│   └── vite.config.js     <--- Vite dev server settings
│
├── backend/               <--- EVERYTHING that does heavy math & AI calculation
│   ├── detectors/         <--- Python scripts that inspect files
│   │   ├── ai_detector.py <--- Vision Transformer (ViT) deep learning model
│   │   ├── ela_detector.py<--- JPEG Error Level Analysis (compression artifacts)
│   │   ├── fft_detector.py<--- Fast Fourier Transform (frequency grid artifacts)
│   │   └── metadata.py    <--- Reads EXIF camera tags (make, model, software)
│   ├── scoring/           <--- Combines signals to produce final percentage & verdict
│   ├── routes/            <--- Web API endpoints (e.g. POST /api/analyze)
│   ├── database/          <--- SQLite database to save past reports
│   ├── app.py             <--- Creates the Flask server
│   ├── run.py             <--- Starts the Python backend on port 5000
│   └── requirements.txt   <--- List of Python libraries (torch, pillow, flask)
│
└── PROJECT_GUIDE.md       <--- This guide!
```

---

## 1. The frontend/ Folder (In Detail)

### frontend/src/pages/ (The 9 Screens)
- **`Home.jsx`**: The landing page. Has the animated forensic scanner, stats (10K+ files), 6 features, and "How it works". (URL: `/`)
- **`Dashboard.jsx`**: The overview screen with 4 stat cards (Total Analyses, AI Detected, etc.), Recharts activity charts, and recent scans table. (URL: `/dashboard`)
- **`Analyze.jsx`**: The upload screen. Lets the user drag & drop files (JPG, PNG, WEBP, MP4, TXT, PDF) and pick an analysis type. (URL: `/analyze`)
- **`Results.jsx`**: The main result screen. Shows the **87.4% circular confidence gauge**, 4 evidence cards, timeline, and AI summary. (URL: `/results`)
- **`History.jsx`**: Past analysis logs with a live search bar and filter tabs (*All*, *Images*, *Videos*, *Text*). (URL: `/history`)
- **`Report.jsx`**: Official printable forensic dossier with ID `AFA-2026-000184`, demo SHA-256 hash, and PDF print trigger. (URL: `/report`)
- **`Settings.jsx`**: Lets you view/edit your analyst profile (Name: *Kartikey Raha*), toggle notifications, and view security status. (URL: `/settings`)
- **`Login.jsx`**: Sleek login screen with remember me and fast demo bypass into the dashboard. (URL: `/login`)
- **`Register.jsx`**: Account creation screen for new analysts. (URL: `/register`)

### frontend/src/components/ (Reusable Lego Pieces)
- **`common/`**:
  - `Navbar.jsx`: Top navigation bar with logo and mobile menu.
  - `Sidebar.jsx`: Dark sidebar used on the Dashboard and subpages.
  - `Footer.jsx`: Clean bottom footer.
  - `Button.jsx`: Styled buttons (blue primary, dark secondary, danger red).
  - `Card.jsx`: Glassmorphism card container with subtle borders.
  - `StatCard.jsx`: Metric boxes with percentage badges (e.g. `+12.4%`).
  - `FeatureCard.jsx`: The 6 cards on the homepage with icons and hover glow.
  - `LoadingState.jsx`: Radar scanning animation shown while an upload is being analyzed.
  - `PageHeader.jsx`: Top header with title, subtitle, and action buttons.
- **`forensics/`**:
  - `ConfidenceGauge.jsx`: The large circular animated percentage gauge.
  - `EvidenceCard.jsx`: The 4 cards on the results page (AI, Metadata, ELA, Compression).
  - `UploadBox.jsx`: The drag & drop box with file preview and scan simulation.
  - `AnalysisTable.jsx`: The table showing past files with color-coded badges.
  - `ChartCard.jsx`: The Recharts area and donut charts for the dashboard.
- **`layout/`**:
  - `PublicLayout.jsx`: Wraps public pages (Home, Login, Register) with Navbar + Footer.
  - `DashboardLayout.jsx`: Wraps app pages with Sidebar + Top Header bar.

### frontend/src/context/ & data/
- **`ForensicsContext.jsx`**: Global store holding the active analysis result, recent scan history, and logged-in user details.
- **`mockData.js`**: Realistic sample data so the frontend looks fully populated right out of the box.

---

## 2. The backend/ Folder (In Detail)

- **`run.py`**: Run this to start the Python server: `python run.py`.
- **`app.py`**: Creates and configures the Flask application.
- **`config.py`**: Paths for file uploads, database, and score thresholds.
- **`detectors/`**: The actual forensic inspection scripts:
  - `ai_detector.py`: Runs the Vision Transformer (ViT) to detect AI generative patterns.
  - `ela_detector.py`: Generates Error Level Analysis images to detect photo splicing.
  - `fft_detector.py`: Checks high-frequency Fourier spectrum for synthetic grid artifacts.
  - `metadata.py`: Extracts EXIF data (camera make, model, software).
- **`scoring/`**: Multi-signal fusion logic that merges all scores into a final verdict.
- **`routes/`**: Handles HTTP requests (e.g., uploading files from the frontend).
- **`database/`**: SQLite database to permanently remember past scan history.
- **`requirements.txt`**: Python dependencies (`torch`, `transformers`, `pillow`, `flask`, `numpy`).

---

## 3. How to Run Everything

### To Run the Frontend (What You See):
Open a terminal in PowerShell:
```powershell
cd D:\ai-forensics-assistant\frontend
npm run dev
```
Open **`http://localhost:5173`** in your browser.

### To Run the Backend (When Ready to Process Real AI):
Open a second terminal in PowerShell:
```powershell
cd D:\ai-forensics-assistant\backend
python run.py
```
Runs at **`http://127.0.0.1:5000`**.

---

## 4. How Frontend and Backend Will Connect (Next Step)

Right now, the frontend simulates a 2-second scan using realistic mock data so you can test the UI without needing to run Python.

When you are ready to connect them:
1. The user drops a file in `UploadBox.jsx` in the frontend.
2. `UploadBox.jsx` sends the file using `fetch('http://127.0.0.1:5000/api/analyze', { method: 'POST', body: formData })`.
3. The Python backend runs `ai_detector.py` + `ela_detector.py` + `metadata.py`.
4. The backend sends back real JSON scores.
5. The frontend displays the real scores on `Results.jsx`!
