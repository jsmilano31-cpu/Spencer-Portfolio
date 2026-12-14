"""Vercel serverless route shim: GET /api/health"""
from fastapi import FastAPI
from app.controllers import portfolio_controller

app = FastAPI()


@app.get("/{rest:path}")
async def handler(rest: str = ""):
    return portfolio_controller.get_health()
