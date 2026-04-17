"""Interpolation filters: Nearest, Bilinear, Bicubic."""

import cv2
import numpy as np

_INTERP_MAP = {
    "Nearest": cv2.INTER_NEAREST,
    "Bilinear": cv2.INTER_LINEAR,
    "Bicubic": cv2.INTER_CUBIC,
}


def process(img: np.ndarray, filter_name: str, params: dict) -> np.ndarray:
    scale = float(params.get("scale", 1.0))
    scale = max(0.1, min(scale, 5.0))  # clamp

    interp = _INTERP_MAP.get(filter_name)
    if interp is None:
        raise ValueError(f"Unknown interpolation filter: {filter_name}")

    h, w = img.shape[:2]
    new_w, new_h = int(w * scale), int(h * scale)
    return cv2.resize(img, (new_w, new_h), interpolation=interp)
