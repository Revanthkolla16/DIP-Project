"""
Processor registry — maps operation name → handler function.

Each handler has the signature:
    process(img: np.ndarray, filter_name: str, params: dict) → np.ndarray | dict
"""

from processors import (
    smoothing,
    sharpening,
    edge_detection,
    frequency,
    point_ops,
    interpolation,
    morphological,
    segmentation,
    restoration,
    quality,
    color_convert,
)

PROCESSORS: dict = {
    "Smoothing": smoothing.process,
    "Sharpening": sharpening.process,
    "EdgeDetection": edge_detection.process,
    "FrequencyDomain": frequency.process,
    "PointOperations": point_ops.process,
    "Interpolation": interpolation.process,
    "Morphological": morphological.process,
    "Segmentation": segmentation.process,
    "Restoration": restoration.process,
    "QualityAssessment": quality.process,
    "ColorConvert": color_convert.process,
}
