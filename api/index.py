"""FastAPI ASGI Router — thin entrypoint delegating to app.controllers.portfolio_controller."""

from __future__ import annotations

from fastapi import APIRouter, FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware

from app.controllers import portfolio_controller

app = FastAPI(
    title="JM. Developer Portfolio & CV API",
    version="3.0.0",
    docs_url="/api/docs",
    openapi_url="/api/openapi.json",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET", "OPTIONS"],
    allow_headers=["*"],
)

router = APIRouter()


@router.get("/health")
async def health_route():
    return portfolio_controller.get_health()


@router.get("/portfolio")
async def portfolio_route():
    return portfolio_controller.get_portfolio()


@router.get("/resume.pdf")
@router.get("/resume")
async def resume_route(
    inline: bool = Query(default=False, description="Render inline in browser instead of downloading"),
):
    return portfolio_controller.get_resume_pdf(inline=inline)


app.include_router(router, prefix="/api")
app.include_router(router)
