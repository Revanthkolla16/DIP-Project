"""Colour conversion: RGB→CMY, RGB→Gray, CMY→RGB."""

import cv2
import numpy as np


def process(img: np.ndarray, filter_name: str, params: dict) -> np.ndarray:
    if filter_name == "RGB to CMY":
        # CMY = 255 − RGB
        return 255 - img

    elif filter_name == "RGB to Gray":
        if len(img.shape) == 3:
            return cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        return img  # already grayscale

    elif filter_name == "CMY to RGB":
        # RGB = 255 − CMY
        return 255 - img

    else:
        raise ValueError(f"Unknown color conversion filter: {filter_name}")
