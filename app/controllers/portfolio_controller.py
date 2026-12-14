"""Portfolio Controller — coordinates PortfolioModel and ResumePdfView."""

from __future__ import annotations

from datetime import datetime, timezone
from typing import Any

from fastapi import HTTPException
from fastapi.responses import Response

from app.models.portfolio_model import PortfolioNotFoundError, load_portfolio
from app.views.resume_pdf_view import render_resume_pdf


def get_health() -> dict[str, str]:
    return {
        "status": "ok",
        "service": "jm-portfolio-api",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


def get_portfolio() -> dict[str, Any]:
    try:
        return load_portfolio()
    except PortfolioNotFoundError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


def get_resume_pdf(inline: bool = False) -> Response:
    data = get_portfolio()
    pdf_bytes = render_resume_pdf(data)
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
