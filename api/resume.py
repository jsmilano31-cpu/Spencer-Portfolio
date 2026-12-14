"""Vercel serverless route: GET /api/resume & /api/resume.pdf"""
from fastapi import FastAPI, Query
from api.index import get_resume_pdf

app = FastAPI()

@app.get("/{rest:path}")
async def handler(rest: str = "", inline: bool = Query(default=False)):
    return await get_resume_pdf(inline=inline)
