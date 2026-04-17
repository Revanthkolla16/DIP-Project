"""Point operations: Histogram EQ, Contrast Stretch, Gamma, Log, Threshold."""

import cv2
import numpy as np


def process(img: np.ndarray, filter_name: str, params: dict) -> np.ndarray:
    if filter_name == "Histogram Equalization":
        if len(img.shape) == 3:
            # Convert to YCrCb and equalize Y channel
            ycrcb = cv2.cvtColor(img, cv2.COLOR_BGR2YCrCb)
            ycrcb[:, :, 0] = cv2.equalizeHist(ycrcb[:, :, 0])
            return cv2.cvtColor(ycrcb, cv2.COLOR_YCrCb2BGR)
        else:
            return cv2.equalizeHist(img)

    elif filter_name == "Contrast Stretch":
        clip_pct = float(params.get("clip_percent", 1.0))
        if len(img.shape) == 3:
            gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        else:
            gray = img
        total = gray.size
        lo_count = int(total * clip_pct / 100.0)
        hi_count = int(total * (1.0 - clip_pct / 100.0))
        sorted_vals = np.sort(gray.ravel())
        lo_val = sorted_vals[lo_count]
        hi_val = sorted_vals[hi_count]
        stretched = np.clip((img.astype(np.float64) - lo_val) / max(1, hi_val - lo_val) * 255,
                            0, 255).astype(np.uint8)
        return stretched

    elif filter_name == "Gamma":
        gamma = float(params.get("gamma", 1.0))
        inv_gamma = 1.0 / max(0.01, gamma)
        table = np.array(
            [((i / 255.0) ** inv_gamma) * 255 for i in range(256)]
        ).astype(np.uint8)
        return cv2.LUT(img, table)

    elif filter_name == "Log":
        c = 255.0 / np.log(1 + 255)
        log_img = c * np.log(1 + img.astype(np.float64))
        return np.clip(log_img, 0, 255).astype(np.uint8)

    elif filter_name == "Threshold":
        thresh_val = int(params.get("threshold", 128))
        if len(img.shape) == 3:
            gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        else:
            gray = img
        _, result = cv2.threshold(gray, thresh_val, 255, cv2.THRESH_BINARY)
        return result

    else:
        raise ValueError(f"Unknown point operation filter: {filter_name}")
