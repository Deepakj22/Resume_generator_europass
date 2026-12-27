from __future__ import annotations

import re

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response

from pdf_generator import generate_pdf_bytes
from schemas import ResumePayload

app = FastAPI(
    title="EuroFolio FastAPI Backend",
    description="European & Europass CV PDF generation API powered by FastAPI and ReportLab.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _safe_filename(cv: ResumePayload) -> str:
    parts = [cv.personal.firstName, cv.personal.lastName, cv.template, "CV"]
    clean = [re.sub(r"[^a-zA-Z0-9_-]+", "_", p.strip()) for p in parts if p and p.strip()]
    return f"{'_'.join(clean) or 'EuroFolio_CV'}.pdf"


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "eurofolio-fastapi"}


@app.post("/api/export-pdf")
def export_pdf(payload: ResumePayload) -> Response:
    try:
        pdf_bytes = generate_pdf_bytes(payload)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"PDF generation failed: {exc}") from exc

    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="{_safe_filename(payload)}"',
            "Content-Length": str(len(pdf_bytes)),
        },
    )
