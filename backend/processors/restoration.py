"""Image restoration: Inverse Filter and Wiener Filter."""

import cv2
import numpy as np


def _to_gray(img: np.ndarray) -> np.ndarray:
    if len(img.shape) == 3:
        return cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    return img


def _create_motion_blur_psf(size: int = 15, angle: float = 0) -> np.ndarray:
    """Create a simple horizontal motion-blur PSF for demonstration."""
    psf = np.zeros((size, size), dtype=np.float64)
    psf[size // 2, :] = 1.0
    psf /= psf.sum()
    return psf


def process(img: np.ndarray, filter_name: str, params: dict) -> np.ndarray:
    gray = _to_gray(img).astype(np.float64)
    rows, cols = gray.shape

    # Create a simple PSF (motion blur) for demonstration
    psf = _create_motion_blur_psf(15)

    # Pad PSF to image size
    psf_padded = np.zeros_like(gray)
    kh, kw = psf.shape
    psf_padded[:kh, :kw] = psf

    # FFTs
    G = np.fft.fft2(gray)
    H = np.fft.fft2(psf_padded)

    # Avoid division by zero
    H_safe = np.where(np.abs(H) < 1e-10, 1e-10, H)

    if filter_name == "Inverse Filter":
        F_hat = G / H_safe
        result = np.abs(np.fft.ifft2(F_hat))
        return np.clip(result, 0, 255).astype(np.uint8)

    elif filter_name == "Wiener Filter":
        snr = float(params.get("snr", 25.0))
        K = 1.0 / max(0.01, snr)
        H_conj = np.conj(H)
        W = H_conj / (np.abs(H) ** 2 + K)
        F_hat = W * G
        result = np.abs(np.fft.ifft2(F_hat))
        return np.clip(result, 0, 255).astype(np.uint8)

    else:
        raise ValueError(f"Unknown restoration filter: {filter_name}")
