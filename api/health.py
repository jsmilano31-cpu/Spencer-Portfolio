"""Vercel serverless route: GET /api/health"""
from fastapi import FastAPI
from api.index import health_check

app = FastAPI()

@app.get("/{rest:path}")
async def handler(rest: str = ""):
    return await health_check()
