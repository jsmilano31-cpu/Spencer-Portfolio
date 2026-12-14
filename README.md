# JM. — Creative Developer Portfolio & CV

An editorial Swiss-paper 6-page developer portfolio and Curriculum Vitae for **John Spencer R. Milano**, architected with clean **MVC** separation across **Vanilla HTML/CSS/JavaScript**, **WebGL**, and **Python FastAPI**, deployed on **Vercel** with **Vercel Web Analytics**.

## Highlights

- **Full-Screen 6-Page Snap Experience:** `01 Home`, `02 About`, `03 Experience & CV`, `04 Projects`, `05 Skills`, `06 Contact` — with minimalist corner navigation, right-edge page rail, and full-screen menu overlay.
- **Static Editorial `SPENCER / MILANO` Card & WebGL Shaders:** Procedural paper grain shader, static directional SDF cast shadow, card-face paper lighting, aged vintage stock, and real handwritten signature.
- **Real GitHub / Vercel / Hostinger Projects Showcase:** Editorial Split Stage featuring static app screenshots, Niche, How It Works, tech stack, and direct live links (`Archi1` repository kept private).
- **Direct Email Calling Card & Brand-Logo Social Grid:** One-click `mailto:`, Gmail compose, clipboard copy, and inline SVG brand logos (Email/Gmail, GitHub, LinkedIn, Facebook/Messenger).
- **Interactive Web CV + Python ATS PDF Generator:** Printable `/cv` sheet + on-demand `GET /api/resume.pdf` built in memory via **ReportLab**.
- **Vercel Web Analytics:** Integrated on `/` and `/cv` via Vercel's official Plain HTML script (`/_vercel/insights/script.js`) plus custom section/project events (`window.va`).

## Clean MVC Project Structure

```text
├── app/                              # Python Backend MVC
│   ├── models/
│   │   └── portfolio_model.py        # Loads public/data/portfolio.json
│   ├── views/
│   │   └── resume_pdf_view.py        # ReportLab in-memory ATS PDF renderer
│   └── controllers/
│       └── portfolio_controller.py   # Health, Portfolio JSON & PDF actions
├── api/                              # Thin Vercel Serverless Route Shims
│   ├── index.py                      # Combined FastAPI app (local + Vercel)
│   ├── health.py                     # GET /api/health
│   ├── portfolio.py                  # GET /api/portfolio
│   └── resume.py                     # GET /api/resume & /api/resume.pdf
├── public/                           # Static Frontend (Vercel CDN)
│   ├── index.html                    # Main 6-page portfolio view
│   ├── cv.html                       # Printable Web CV view (/cv)
│   ├── data/portfolio.json           # Single editable source of truth
│   ├── css/                          # Modular stylesheets (tokens, base, textures, nav, pages, hero, joker-card, projects, modals, cv)
│   ├── js/                           # Frontend MVC
│   │   ├── models/                   # portfolio-model.js
│   │   ├── views/                    # portfolio-view.js, cv-view.js, paper-shader.js, hero-light.js
│   │   └── controllers/              # portfolio-controller.js, cv-controller.js, pager-controller.js, nav-controller.js
│   └── assets/                       # Portraits, signature, baked textures, project screenshots
├── data/projects.config.json         # Curated GitHub project sync config
├── scripts/                          # Local asset & project sync scripts
├── dev.py                            # Local dev server mirroring Vercel routing
├── requirements.txt                  # Lean Vercel runtime deps (fastapi, uvicorn, reportlab)
├── requirements-dev.txt              # Local-only asset/sync deps (httpx, Pillow, numpy)
└── vercel.json                       # Vercel serverless bundle & /cv rewrite
```

## Run Locally

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements-dev.txt
python dev.py
```

Open `http://127.0.0.1:8000` and `http://127.0.0.1:8000/cv`.

## Deploy & Analytics on Vercel

1. Push to `main` (or run `vercel --prod`).
2. In your Vercel project dashboard, open the **Analytics** tab and click **Enable** to start viewing visitor counts, referrers, and page views.
