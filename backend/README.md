# EuroFolio Python FastAPI Backend

This directory provides the standalone **Python FastAPI + ReportLab** backend implementing the exact same JSON schema (`ResumePayload`) and `/api/export-pdf` contract used by the React + TypeScript frontend.

## Run locally

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Interactive OpenAPI docs will be available at `http://localhost:8000/docs`.

## Endpoints

- `GET /api/health` — Service health check.
- `POST /api/export-pdf` — Accepts a `ResumePayload` JSON body and returns an A4 vector `application/pdf` file with CEFR language table, EQF qualification levels, and optional embedded portrait photo.
