"""
Full pipeline executor — topological sort + sequential node processing.
"""

from __future__ import annotations
import base64
from collections import deque

import cv2
import numpy as np

from models import NodeData, EdgeData
from processors import PROCESSORS


def _b64_to_img(b64: str) -> np.ndarray:
    """Decode a base64 string to an OpenCV image (BGR numpy array)."""
    img_data = base64.b64decode(b64)
    arr = np.frombuffer(img_data, np.uint8)
    img = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    if img is None:
        raise ValueError("Failed to decode image from base64")
    return img


def _img_to_b64(img: np.ndarray) -> str:
    """Encode an OpenCV image to a base64 PNG string."""
    _, buf = cv2.imencode(".png", img)
    return base64.b64encode(buf).decode("utf-8")


def _topological_sort(nodes: list[NodeData], edges: list[EdgeData]) -> list[str]:
    """Kahn's algorithm for topological sort. Returns ordered node IDs."""
    node_ids = {n.id for n in nodes}
    in_degree: dict[str, int] = {nid: 0 for nid in node_ids}
    adj: dict[str, list[str]] = {nid: [] for nid in node_ids}

    for e in edges:
        if e.source in node_ids and e.target in node_ids:
            adj[e.source].append(e.target)
            in_degree[e.target] += 1

    queue: deque[str] = deque(nid for nid, deg in in_degree.items() if deg == 0)
    order: list[str] = []

    while queue:
        nid = queue.popleft()
        order.append(nid)
        for neighbour in adj[nid]:
            in_degree[neighbour] -= 1
            if in_degree[neighbour] == 0:
                queue.append(neighbour)

    if len(order) != len(node_ids):
        raise ValueError("Pipeline contains a cycle")

    return order


def execute_pipeline(
    nodes: list[NodeData],
    edges: list[EdgeData],
    source_image_b64: str,
) -> dict[str, any]:
    """
    Execute the full pipeline graph.

    Returns a dict mapping node_id → base64 result (or metrics dict for QA nodes).
    """
    order = _topological_sort(nodes, edges)
    node_map = {n.id: n for n in nodes}

    # Build reverse lookup: target_node_id → list of source_node_ids (with handle info)
    incoming: dict[str, list[tuple[str, str | None]]] = {n.id: [] for n in nodes}
    for e in edges:
        incoming[e.target].append((e.source, e.targetHandle))

    # Store intermediate results
    results: dict[str, np.ndarray | dict] = {}
    output: dict[str, any] = {}

    source_img = _b64_to_img(source_image_b64)

    for nid in order:
        node = node_map[nid]
        processor = PROCESSORS.get(node.type)
        if processor is None:
            output[nid] = None
            continue

        # Determine input image(s)
        incoming_edges = incoming[nid]

        if node.type == "QualityAssessment":
            # QA nodes need two images
            images = []
            for src_id, handle in incoming_edges:
                if src_id in results and isinstance(results[src_id], np.ndarray):
                    images.append(results[src_id])
            if len(images) < 2:
                # Use source image as default reference
                if len(images) == 0:
                    images = [source_img, source_img]
                else:
                    images = [source_img, images[0]]
            params = dict(node.params)
            params["reference_image"] = images[0]
            metrics = processor(images[1], node.filter, params)
            results[nid] = metrics
            output[nid] = metrics
        else:
            # Regular image node — use the first incoming image, or source
            input_img = source_img
            for src_id, _ in incoming_edges:
                if src_id in results and isinstance(results[src_id], np.ndarray):
                    input_img = results[src_id]
                    break

            result_img = processor(input_img, node.filter, dict(node.params))
            results[nid] = result_img
            output[nid] = _img_to_b64(result_img)

    return output
