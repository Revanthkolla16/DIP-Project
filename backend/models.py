"""Pydantic request/response schemas for the image processing API."""

from __future__ import annotations
from typing import Any, Optional
from pydantic import BaseModel


# ── Single-node execution ────────────────────────────────────────────

class ProcessRequest(BaseModel):
    image_b64: str
    operation: str
    filter: str
    params: dict[str, Any] = {}
    # For QA nodes: the second (reference) image
    reference_b64: Optional[str] = None


class ProcessResponse(BaseModel):
    # Populated for image-producing operations
    result_b64: Optional[str] = None
    # Populated for QA / metrics operations
    metrics: Optional[dict[str, float]] = None


# ── Full pipeline execution ──────────────────────────────────────────

class NodeData(BaseModel):
    id: str
    type: str
    filter: str
    params: dict[str, Any] = {}
    position: dict[str, float] = {"x": 0, "y": 0}


class EdgeData(BaseModel):
    id: str
    source: str
    target: str
    sourceHandle: Optional[str] = None
    targetHandle: Optional[str] = None


class PipelineRequest(BaseModel):
    nodes: list[NodeData]
    edges: list[EdgeData]
    source_image_b64: str


class PipelineResponse(BaseModel):
    results: dict[str, Any]  # node_id → base64 string or metrics dict


# ── Connection validation ────────────────────────────────────────────

class ValidateRequest(BaseModel):
    source_type: str
    target_type: str


class ValidateResponse(BaseModel):
    valid: bool
    warning: Optional[str] = None
