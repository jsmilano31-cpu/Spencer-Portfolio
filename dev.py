"""Local development server mirroring Vercel's static `public/` + FastAPI `/api/*` routing.

Run with:
    python dev.py
"""

from __future__ import annotations

from pathlib import Path

import uvicorn
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from api.index import app

ROOT_DIR = Path(__file__).resolve().parent
PUBLIC_DIR = ROOT_DIR / "public"


@app.get("/cv", include_in_schema=False)
async def serve_cv_page() -> FileResponse:
    return FileResponse(PUBLIC_DIR / "cv.html")


# Mount public/ at root AFTER API and /cv routes so /api/* always takes precedence
app.mount("/", StaticFiles(directory=str(PUBLIC_DIR), html=True), name="public")


if __name__ == "__main__":
    uvicorn.run("dev:app", host="127.0.0.1", port=8000, reload=True)
