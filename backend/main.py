"""
FastAPI backend for the Visual Image Processing Pipeline Tool.

Endpoints:
    POST /api/process   — Execute a single node operation
    POST /api/pipeline  — Execute a full pipeline graph
    POST /api/validate  — Check if two nodes can connect
    GET  /api/health    — Health check
"""

from __future__ import annotations

import base64
import traceback

import cv2
import numpy as np
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from models import (
    ProcessRequest,
    ProcessResponse,
    PipelineRequest,
    PipelineResponse,
    ValidateRequest,
    ValidateResponse,
)
from processors import PROCESSORS
from pipeline import execute_pipeline
from validator import validate_connection

app = FastAPI(title="DIP Pipeline API", version="1.0.0")

# CORS — allow the Vite dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Helpers ───────────────────────────────────────────────────────────


def _b64_to_img(b64: str) -> np.ndarray:
    img_data = base64.b64decode(b64)
    arr = np.frombuffer(img_data, np.uint8)
    img = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    if img is None:
        raise HTTPException(status_code=400, detail="Invalid image data")
    return img


def _img_to_b64(img: np.ndarray) -> str:
    _, buf = cv2.imencode(".png", img)
    return base64.b64encode(buf).decode("utf-8")


# ── Endpoints ─────────────────────────────────────────────────────────


@app.get("/api/health")
async def health():
    return {"status": "ok"}


@app.post("/api/process", response_model=ProcessResponse)
async def process_node(req: ProcessRequest):
    processor = PROCESSORS.get(req.operation)
    if processor is None:
        raise HTTPException(
            status_code=400, detail=f"Unknown operation: {req.operation}"
        )

    try:
        img = _b64_to_img(req.image_b64)
        params = dict(req.params)

        # If this is a QA operation, decode the reference image too
        if req.operation == "QualityAssessment" and req.reference_b64:
            params["reference_image"] = _b64_to_img(req.reference_b64)

        result = processor(img, req.filter, params)

        if isinstance(result, dict):
            return ProcessResponse(metrics=result)
        else:
            return ProcessResponse(result_b64=_img_to_b64(result))

    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/pipeline", response_model=PipelineResponse)
async def run_pipeline(req: PipelineRequest):
    try:
        results = execute_pipeline(req.nodes, req.edges, req.source_image_b64)
        return PipelineResponse(results=results)
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/validate", response_model=ValidateResponse)
async def validate(req: ValidateRequest):
    valid, warning = validate_connection(req.source_type, req.target_type)
    return ValidateResponse(valid=valid, warning=warning)


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000)
