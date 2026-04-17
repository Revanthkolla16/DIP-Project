"""Sharpening filters: Laplacian and Unsharp Mask."""

import cv2
import numpy as np


def process(img: np.ndarray, filter_name: str, params: dict) -> np.ndarray:
    if filter_name == "Laplacian":
        # Apply Laplacian and add back to original for sharpening
        laplacian = cv2.Laplacian(img, cv2.CV_64F)
        sharpened = np.clip(img.astype(np.float64) + laplacian, 0, 255).astype(np.uint8)
        return sharpened

    elif filter_name == "Unsharp Mask":
        amount = float(params.get("amount", 1.5))
        radius = float(params.get("radius", 2.0))
        # Gaussian blur with sigma derived from radius
        k = int(radius * 2) | 1  # ensure odd
        k = max(3, k)
        blurred = cv2.GaussianBlur(img, (k, k), radius)
        # Unsharp mask: original + amount * (original - blurred)
        sharpened = cv2.addWeighted(img, 1.0 + amount, blurred, -amount, 0)
        return sharpened

    else:
        raise ValueError(f"Unknown sharpening filter: {filter_name}")
