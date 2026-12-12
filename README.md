# JM. — Creative Developer Portfolio & CV

An editorial Swiss-paper developer portfolio and Curriculum Vitae for **John Spencer R. Milano**, built with **Vanilla HTML, CSS, JavaScript**, and a **Python FastAPI** serverless backend ready for **Vercel** deployment.

## Features

- **Editorial Joker Card Hero**: Warm textured paper aesthetic, crimson accents, diagonal ink geometry, grayscale background portrait bleed, and an interactive **3D tilt & multi-layer parallax** Joker playing card.
- **Single Source of Truth (`data/portfolio.json`)**: Update your bio, projects, skills, experience, education, and links in one JSON file—automatically updating the portfolio page, the interactive `/cv` sheet, and the downloadable PDF resume.
- **Interactive Web CV + Python ATS PDF Generator**:
  - Dedicated `/cv` page with print-ready CSS.
  - On-demand `GET /api/resume.pdf` endpoint powered by **ReportLab** generating a clean, ATS-readable PDF in memory (zero disk writes, ideal for Vercel serverless).
- **Light & Obsidian Dark Themes**: Persistent light/dark toggle in the top header.
- **Contact Form API (`POST /api/contact`)**: Validated FastAPI endpoint supporting optional production email forwarding via [Resend](https://resend.com).

## Project Structure

```text
├── api/
│   ├── index.py            # FastAPI serverless app (/api/health, /api/portfolio, /api/resume.pdf, /api/contact)
│   └── pdf_generator.py    # In-memory ReportLab ATS PDF builder
├── data/
│   └── portfolio.json      # Single editable source of truth for Portfolio & CV
├── public/
│   ├── index.html          # Main Portfolio page
│   ├── cv.html             # Interactive Web CV page (/cv)
│   ├── css/                # styles.css & cv.css
│   ├── js/                 # card3d.js, main.js, cv.js
│   └── assets/             # Processed portrait cutouts & favicon
├── scripts/
│   └── prepare_assets.py   # Pillow script to regenerate portrait crops from a studio photo
├── dev.py                  # Local development server (mirrors Vercel routing)
├── requirements.txt        # Python dependencies
└── vercel.json             # Vercel routing & serverless bundle config
```

## Run Locally

```powershell
# 1. Create and activate virtual environment
python -m venv .venv
.\.venv\Scripts\Activate.ps1

# 2. Install dependencies
pip install -r requirements.txt

# 3. Start local server at http://127.0.0.1:8000
python dev.py
```

## Customize Your Details

1. Edit `data/portfolio.json` with your real projects, work experience, education, skills, email, and social URLs.
2. To replace your portrait photo, run:
   ```powershell
   python scripts/prepare_assets.py path\to\your\studio-photo.jpg
   ```

## Deploy to Vercel

### Option A: GitHub Integration (Recommended)
1. Push this repository to GitHub.
2. Import the repository at [vercel.com/new](https://vercel.com/new).
3. Keep the default settings (Vercel automatically detects `vercel.json`, `public/`, and `api/index.py`).
4. *(Optional)* Add `RESEND_API_KEY` and `CONTACT_EMAIL` under **Project Settings → Environment Variables** to receive contact form emails directly in your inbox.

### Option B: Vercel CLI
```powershell
npm i -g vercel
vercel --prod
```
