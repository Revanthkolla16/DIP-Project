"""Quality Assessment: MSE, PSNR, SSIM.

Unlike other processors, this returns a dict of metrics, not an image.
Requires a reference image to be passed in params["reference_image"].
"""

import cv2
import numpy as np
from skimage.metrics import (
    mean_squared_error,
    peak_signal_noise_ratio,
    structural_similarity,
)


def process(
    img: np.ndarray, filter_name: str, params: dict
) -> dict[str, float]:
    """
    Parameters
    ----------
    img : np.ndarray
        The processed / test image.
    filter_name : str
        One of "MSE", "PSNR", "SSIM", or "All".
    params : dict
        Must contain "reference_image" as an np.ndarray.
    """
    ref = params.get("reference_image")
    if ref is None:
        return {"error": "Reference image not provided"}

    # Ensure same shape — resize test to reference if needed
    if img.shape != ref.shape:
        img = cv2.resize(img, (ref.shape[1], ref.shape[0]))

    # Convert to grayscale for metrics if colour
    if len(img.shape) == 3:
        img_gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        ref_gray = cv2.cvtColor(ref, cv2.COLOR_BGR2GRAY)
    else:
        img_gray = img
        ref_gray = ref

    metrics: dict[str, float] = {}

    if filter_name in ("MSE", "All"):
        metrics["mse"] = round(float(mean_squared_error(ref_gray, img_gray)), 4)

    if filter_name in ("PSNR", "All"):
        metrics["psnr"] = round(
            float(peak_signal_noise_ratio(ref_gray, img_gray)), 4
        )

    if filter_name in ("SSIM", "All"):
        metrics["ssim"] = round(
            float(structural_similarity(ref_gray, img_gray)), 4
        )

    return metrics
