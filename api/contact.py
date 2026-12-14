"""Vercel serverless route: POST /api/contact"""
from fastapi import FastAPI
from api.index import ContactRequest, submit_contact

app = FastAPI()

@app.post("/{rest:path}")
async def handler(payload: ContactRequest, rest: str = ""):
    return await submit_contact(payload)
