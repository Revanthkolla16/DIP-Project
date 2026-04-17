"""Edge detection filters: Sobel, Prewitt, Canny."""

import cv2
import numpy as np


def process(img: np.ndarray, filter_name: str, params: dict) -> np.ndarray:
    # Convert to grayscale if needed
    if len(img.shape) == 3:
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    else:
        gray = img

    if filter_name == "Sobel":
        grad_x = cv2.Sobel(gray, cv2.CV_64F, 1, 0, ksize=3)
        grad_y = cv2.Sobel(gray, cv2.CV_64F, 0, 1, ksize=3)
        magnitude = np.sqrt(grad_x ** 2 + grad_y ** 2)
        return np.clip(magnitude, 0, 255).astype(np.uint8)

    elif filter_name == "Prewitt":
        kernel_x = np.array([[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]], dtype=np.float64)
        kernel_y = np.array([[-1, -1, -1], [0, 0, 0], [1, 1, 1]], dtype=np.float64)
        grad_x = cv2.filter2D(gray, cv2.CV_64F, kernel_x)
        grad_y = cv2.filter2D(gray, cv2.CV_64F, kernel_y)
        magnitude = np.sqrt(grad_x ** 2 + grad_y ** 2)
        return np.clip(magnitude, 0, 255).astype(np.uint8)

    elif filter_name == "Canny":
        low = int(params.get("low_threshold", 50))
        high = int(params.get("high_threshold", 150))
        return cv2.Canny(gray, low, high)

    else:
        raise ValueError(f"Unknown edge detection filter: {filter_name}")
