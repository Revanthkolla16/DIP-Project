"""Connection validation logic for the image processing pipeline."""

# Operations that output metrics (not images) — they cannot feed into other nodes
METRICS_OPERATIONS = {"QualityAssessment"}

# Operations that expect RGB input
RGB_OPERATIONS = {"RGB to CMY", "RGB to Gray"}

# Operations that produce grayscale output
GRAYSCALE_PRODUCING = {
    "EdgeDetection",
    "FrequencyDomain",
    "Segmentation",
}


def validate_connection(source_type: str, target_type: str) -> tuple[bool, str | None]:
    """
    Check whether a connection from source_type → target_type is valid.

    Returns (valid: bool, warning: str | None).
    """
    # Rule: Metrics nodes have no image output → cannot connect to anything
    if source_type in METRICS_OPERATIONS:
        return False, "Quality Assessment nodes produce metrics, not images. They cannot connect to downstream nodes."

    # Rule: Any node can connect to a metrics node
    if target_type in METRICS_OPERATIONS:
        return True, None

    # Rule: Grayscale output → RGB-expecting node → allowed with warning
    if source_type in GRAYSCALE_PRODUCING and target_type == "ColorConvert":
        return True, "Source may produce a grayscale image. Colour conversion may not behave as expected."

    # Default: allowed
    return True, None
