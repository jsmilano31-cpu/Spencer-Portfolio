"""Vercel serverless route: GET /api/portfolio"""
from fastapi import FastAPI
from api.index import get_portfolio

app = FastAPI()

@app.get("/{rest:path}")
async def handler(rest: str = ""):
    return await get_portfolio()
