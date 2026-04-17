"""Morphological operations: Erosion and Dilation."""

import cv2
import numpy as np


def process(img: np.ndarray, filter_name: str, params: dict) -> np.ndarray:
    k = int(params.get("kernel_size", 3))
    k = max(3, k if k % 2 == 1 else k + 1)
    iterations = int(params.get("iterations", 1))
    iterations = max(1, min(iterations, 20))

    kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (k, k))

    if filter_name == "Erosion":
        return cv2.erode(img, kernel, iterations=iterations)

    elif filter_name == "Dilation":
        return cv2.dilate(img, kernel, iterations=iterations)

    else:
        raise ValueError(f"Unknown morphological filter: {filter_name}")
