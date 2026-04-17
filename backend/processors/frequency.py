"""Frequency-domain filters: Ideal/Gaussian LP/HP/BP."""

import cv2
import numpy as np


def _to_gray(img: np.ndarray) -> np.ndarray:
    if len(img.shape) == 3:
        return cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    return img


def _make_distance_matrix(rows: int, cols: int) -> np.ndarray:
    """Create a matrix of distances from the centre of the spectrum."""
    crow, ccol = rows // 2, cols // 2
    u = np.arange(rows) - crow
    v = np.arange(cols) - ccol
    U, V = np.meshgrid(v, u)
    return np.sqrt(U ** 2 + V ** 2)


def _apply_freq_filter(gray: np.ndarray, mask: np.ndarray) -> np.ndarray:
    """Apply a frequency-domain mask and return the filtered image."""
    dft = np.fft.fft2(gray.astype(np.float64))
    dft_shift = np.fft.fftshift(dft)
    filtered = dft_shift * mask
    result = np.fft.ifftshift(filtered)
    result = np.fft.ifft2(result)
    result = np.abs(result)
    return np.clip(result, 0, 255).astype(np.uint8)


def process(img: np.ndarray, filter_name: str, params: dict) -> np.ndarray:
    gray = _to_gray(img)
    rows, cols = gray.shape
    D = _make_distance_matrix(rows, cols)
    cutoff = float(params.get("cutoff", 30))
    bandwidth = float(params.get("bandwidth", 20))

    # --- Ideal filters ---
    if filter_name == "Ideal LP":
        mask = (D <= cutoff).astype(np.float64)
    elif filter_name == "Ideal HP":
        mask = (D > cutoff).astype(np.float64)
    elif filter_name == "Ideal BP":
        mask = ((D >= cutoff - bandwidth / 2) & (D <= cutoff + bandwidth / 2)).astype(
            np.float64
        )

    # --- Gaussian filters ---
    elif filter_name == "Gaussian LP":
        mask = np.exp(-(D ** 2) / (2 * cutoff ** 2))
    elif filter_name == "Gaussian HP":
        mask = 1.0 - np.exp(-(D ** 2) / (2 * cutoff ** 2))
    elif filter_name == "Gaussian BP":
        lp = np.exp(-(D ** 2) / (2 * (cutoff + bandwidth / 2) ** 2))
        hp = 1.0 - np.exp(-(D ** 2) / (2 * max(1, cutoff - bandwidth / 2) ** 2))
        mask = lp * hp

    else:
        raise ValueError(f"Unknown frequency filter: {filter_name}")

    return _apply_freq_filter(gray, mask)
