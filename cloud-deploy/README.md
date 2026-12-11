# Deploy AI Forensics Assistant on Render and Vercel

Use this directory as the root of a private Git repository. The frontend sends uploads directly to the FastAPI backend. Render runs the image, video, text and OCR analyzers. Vercel serves the static React site.

## Render backend

Create a Docker Web Service using this directory as the repository root and Dockerfile as the Dockerfile path. The health check is /api/health. The render.yaml blueprint selects the paid 2 CPU / 16 GB plan as an initial sizing estimate. Review the cost before applying the blueprint. Render Free provides 512 MB RAM and cannot run the existing models.

Set FRONTEND_ORIGINS to the exact HTTPS origin shown by Vercel, with no path. Separate multiple allowed origins with commas. This is a CORS allowlist for browser requests. The backend download script retrieves the pinned models at build time, including the WaveRep checkpoint published by its authors. Review the [WaveRep license](https://github.com/grip-unina/WaveRep-SyntheticVideoDetection/blob/main/LICENSE.md) for your intended use.

## Vercel frontend

Import the same repository and set Root Directory to frontend. Choose the Vite framework. Set VITE_API_BASE_URL to the Render service HTTPS URL and deploy. After changing it, redeploy Vercel because Vite reads this variable at build time. The site uses Vercel static assets and sends videos directly to Render.

## Verify

Check /api/health on Render, then open /analyze, /text and /video on Vercel. Submit a supported sample on each page, including an image with English text on the text page. Benchmark Linux OCR and CPU inference before reusing accuracy or latency figures measured on the Windows development PC.

