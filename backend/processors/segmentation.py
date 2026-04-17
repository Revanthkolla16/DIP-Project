"""Segmentation: Otsu, Region Growing, Split-Merge."""

import cv2
import numpy as np
from collections import deque


def _to_gray(img: np.ndarray) -> np.ndarray:
    if len(img.shape) == 3:
        return cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    return img


def _region_growing(gray: np.ndarray, seed: tuple[int, int], threshold: int) -> np.ndarray:
    """Simple region growing from a seed point."""
    h, w = gray.shape
    visited = np.zeros((h, w), dtype=np.uint8)
    output = np.zeros((h, w), dtype=np.uint8)

    seed_y, seed_x = seed
    seed_y = max(0, min(seed_y, h - 1))
    seed_x = max(0, min(seed_x, w - 1))
    seed_val = int(gray[seed_y, seed_x])

    queue = deque()
    queue.append((seed_y, seed_x))
    visited[seed_y, seed_x] = 1

    while queue:
        y, x = queue.popleft()
        if abs(int(gray[y, x]) - seed_val) <= threshold:
            output[y, x] = 255
            for dy, dx in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
                ny, nx = y + dy, x + dx
                if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx]:
                    visited[ny, nx] = 1
                    queue.append((ny, nx))

    return output


def _split_merge(gray: np.ndarray, threshold: int) -> np.ndarray:
    """Simple quad-tree split-and-merge segmentation."""
    h, w = gray.shape
    labels = np.zeros((h, w), dtype=np.int32)
    label_counter = [1]

    def _is_homogeneous(region: np.ndarray, thresh: int) -> bool:
        return region.max() - region.min() <= thresh

    def _split(y: int, x: int, rh: int, rw: int):
        if rh < 2 or rw < 2 or _is_homogeneous(gray[y : y + rh, x : x + rw], threshold):
            labels[y : y + rh, x : x + rw] = label_counter[0]
            label_counter[0] += 1
            return
        mh, mw = rh // 2, rw // 2
        _split(y, x, mh, mw)
        _split(y, x + mw, mh, rw - mw)
        _split(y + mh, x, rh - mh, mw)
        _split(y + mh, x + mw, rh - mh, rw - mw)

    _split(0, 0, h, w)

    # Map labels to mean intensities for visualisation
    output = np.zeros_like(gray)
    for lbl in range(1, label_counter[0]):
        mask = labels == lbl
        if mask.any():
            output[mask] = int(gray[mask].mean())

    return output


def process(img: np.ndarray, filter_name: str, params: dict) -> np.ndarray:
    gray = _to_gray(img)

    if filter_name == "Otsu":
        _, result = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
        return result

    elif filter_name == "Region Growing":
        seed_x = int(params.get("seed_x", gray.shape[1] // 2))
        seed_y = int(params.get("seed_y", gray.shape[0] // 2))
        threshold = int(params.get("threshold", 15))
        return _region_growing(gray, (seed_y, seed_x), threshold)

    elif filter_name == "Split-Merge":
        threshold = int(params.get("threshold", 20))
        return _split_merge(gray, threshold)

    else:
        raise ValueError(f"Unknown segmentation filter: {filter_name}")
