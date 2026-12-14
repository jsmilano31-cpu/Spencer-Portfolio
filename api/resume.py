"""Vercel serverless route shim: GET /api/resume & /api/resume.pdf"""
from fastapi import FastAPI, Query
from app.controllers import portfolio_controller

app = FastAPI()


@app.get("/{rest:path}")
async def handler(rest: str = "", inline: bool = Query(default=False)):
    return portfolio_controller.get_resume_pdf(inline=inline)
