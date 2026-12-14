"""FastAPI Serverless Application for JM. Portfolio & CV (Vercel-ready).

Mounts all endpoints under BOTH `/api` and `/` via an APIRouter so Vercel's
`/api/(.*)` -> `/api/index` rewrite works regardless of whether the runtime
preserves or strips the `/api` prefix.
"""

from __future__ import annotations

import json
import os
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import httpx
from fastapi import APIRouter, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel, Field

from api.pdf_generator import generate_resume_pdf

ROOT_DIR = Path(__file__).resolve().parent.parent
PRIMARY_DATA_FILE = ROOT_DIR / "public" / "data" / "portfolio.json"
FALLBACK_DATA_FILE = ROOT_DIR / "data" / "portfolio.json"

app = FastAPI(
    title="JM. Developer Portfolio & CV API",
    version="2.0.0",
    docs_url="/api/docs",
    openapi_url="/api/openapi.json",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


def load_portfolio_data() -> dict[str, Any]:
    target = PRIMARY_DATA_FILE if PRIMARY_DATA_FILE.exists() else FALLBACK_DATA_FILE
    if not target.exists():
        raise HTTPException(status_code=500, detail="Portfolio data file not found.")
    with target.open("r", encoding="utf-8") as f:
        return json.load(f)


class ContactRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    email: str = Field(..., min_length=5, max_length=180)
    subject: str = Field(default="Portfolio Inquiry", max_length=160)
    message: str = Field(..., min_length=10, max_length=4000)


router = APIRouter()


@router.get("/health")
async def health_check() -> dict[str, str]:
    return {
        "status": "ok",
        "service": "jm-portfolio-api",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@router.get("/portfolio")
async def get_portfolio() -> dict[str, Any]:
    return load_portfolio_data()


@router.get("/resume.pdf")
@router.get("/resume")
async def get_resume_pdf(
    inline: bool = Query(default=False, description="Render inline in browser instead of downloading"),
) -> Response:
    data = load_portfolio_data()
    pdf_bytes = generate_resume_pdf(data)
    full_name = data.get("identity", {}).get("fullName", "Resume").replace(" ", "_")
    filename = f"{full_name}_CV.pdf"
    disposition = "inline" if inline else "attachment"
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'{disposition}; filename="{filename}"',
            "Cache-Control": "public, max-age=300",
        },
    )


@router.post("/contact")
async def submit_contact(payload: ContactRequest) -> dict[str, Any]:
    email = payload.email.strip()
    if "@" not in email or "." not in email.split("@")[-1]:
        raise HTTPException(status_code=422, detail="Please enter a valid email address.")

    resend_key = os.getenv("RESEND_API_KEY", "").strip()
    target_email = os.getenv("CONTACT_EMAIL", "").strip()
    from_email = os.getenv("CONTACT_FROM_EMAIL", "Portfolio Contact <onboarding@resend.dev>").strip()

    if resend_key and target_email:
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                resp = await client.post(
                    "https://api.resend.com/emails",
                    headers={
                        "Authorization": f"Bearer {resend_key}",
                        "Content-Type": "application/json",
                    },
                    json={
                        "from": from_email,
                        "to": [target_email],
                        "reply_to": email,
                        "subject": f"[Portfolio] {payload.subject.strip()} — {payload.name.strip()}",
                        "text": (
                            f"From: {payload.name.strip()} <{email}>\n"
                            f"Subject: {payload.subject.strip()}\n\n"
                            f"{payload.message.strip()}"
                        ),
                    },
                )
            if resp.status_code >= 400:
                raise HTTPException(status_code=502, detail="Email delivery provider rejected the request.")
            return {
                "ok": True,
                "mode": "email_sent",
                "message": "Message sent! Thanks for reaching out — I'll get back to you soon.",
            }
        except httpx.HTTPError as exc:
            raise HTTPException(status_code=502, detail=f"Failed to contact email provider: {exc}") from exc

    return {
        "ok": True,
        "mode": "demo",
        "message": (
            "Message received! (Demo mode active — add RESEND_API_KEY & CONTACT_EMAIL "
            "in Vercel environment variables to forward messages to your inbox.)"
        ),
        "receivedAt": datetime.now(timezone.utc).isoformat(),
    }


# Register under both `/api` and root `/` so Vercel rewrites never 404
app.include_router(router, prefix="/api")
app.include_router(router)
