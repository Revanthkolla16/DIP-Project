"""Smoothing filters: Mean and Median."""

import cv2
import numpy as np


def process(img: np.ndarray, filter_name: str, params: dict) -> np.ndarray:
    k = int(params.get("kernel_size", 3))
    # Ensure kernel size is odd and >= 3
    k = max(3, k if k % 2 == 1 else k + 1)

    if filter_name == "Mean":
        return cv2.blur(img, (k, k))

    elif filter_name == "Median":
        return cv2.medianBlur(img, k)

    else:
        raise ValueError(f"Unknown smoothing filter: {filter_name}")
