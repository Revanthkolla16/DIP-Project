/**
 * Operation registry — defines all node types, their filters, and parameter schemas.
 *
 * Each param entry has: type ("slider" | "number"), min, max, step, default, label.
 * Params can be top-level (shared by all filters) or nested under a filter key.
 */

export const OPERATIONS = {
  Smoothing: {
    category: "Filtering",
    color: "var(--color-cat-filtering)",
    icon: "🔵",
    filters: ["Mean", "Median"],
    defaultFilter: "Mean",
    params: {
      kernel_size: { type: "slider", min: 3, max: 31, step: 2, default: 3, label: "Kernel Size" },
    },
  },

  Sharpening: {
    category: "Enhancement",
    color: "var(--color-cat-enhancement)",
    icon: "✨",
    filters: ["Laplacian", "Unsharp Mask"],
    defaultFilter: "Laplacian",
    params: {},
    filterParams: {
      "Unsharp Mask": {
        amount: { type: "slider", min: 0.1, max: 5.0, step: 0.1, default: 1.5, label: "Amount" },
        radius: { type: "slider", min: 0.5, max: 10.0, step: 0.5, default: 2.0, label: "Radius" },
      },
    },
  },

  EdgeDetection: {
    category: "Edge Detection",
    color: "var(--color-cat-edge)",
    icon: "📐",
    filters: ["Sobel", "Prewitt", "Canny"],
    defaultFilter: "Sobel",
    params: {},
    filterParams: {
      Canny: {
        low_threshold: { type: "slider", min: 0, max: 255, step: 1, default: 50, label: "Low Threshold" },
        high_threshold: { type: "slider", min: 0, max: 255, step: 1, default: 150, label: "High Threshold" },
      },
    },
  },

  FrequencyDomain: {
    category: "Frequency",
    color: "var(--color-cat-frequency)",
    icon: "🌊",
    filters: ["Ideal LP", "Ideal HP", "Ideal BP", "Gaussian LP", "Gaussian HP", "Gaussian BP"],
    defaultFilter: "Ideal LP",
    params: {
      cutoff: { type: "slider", min: 1, max: 200, step: 1, default: 30, label: "Cutoff Frequency" },
    },
    filterParams: {
      "Ideal BP": {
        bandwidth: { type: "slider", min: 1, max: 100, step: 1, default: 20, label: "Bandwidth" },
      },
      "Gaussian BP": {
        bandwidth: { type: "slider", min: 1, max: 100, step: 1, default: 20, label: "Bandwidth" },
      },
    },
  },

  PointOperations: {
    category: "Point Operations",
    color: "var(--color-cat-point)",
    icon: "💡",
    filters: ["Histogram Equalization", "Contrast Stretch", "Gamma", "Log", "Threshold"],
    defaultFilter: "Histogram Equalization",
    params: {},
    filterParams: {
      "Contrast Stretch": {
        clip_percent: { type: "slider", min: 0, max: 10, step: 0.5, default: 1.0, label: "Clip %" },
      },
      Gamma: {
        gamma: { type: "slider", min: 0.1, max: 5.0, step: 0.1, default: 1.0, label: "Gamma (γ)" },
      },
      Threshold: {
        threshold: { type: "slider", min: 0, max: 255, step: 1, default: 128, label: "Threshold" },
      },
    },
  },

  Interpolation: {
    category: "Interpolation",
    color: "var(--color-cat-interpolation)",
    icon: "🔍",
    filters: ["Nearest", "Bilinear", "Bicubic"],
    defaultFilter: "Bilinear",
    params: {
      scale: { type: "slider", min: 0.1, max: 4.0, step: 0.1, default: 1.0, label: "Scale Factor" },
    },
  },

  Morphological: {
    category: "Morphology",
    color: "var(--color-cat-morphology)",
    icon: "🔶",
    filters: ["Erosion", "Dilation"],
    defaultFilter: "Erosion",
    params: {
      kernel_size: { type: "slider", min: 3, max: 21, step: 2, default: 3, label: "Kernel Size" },
      iterations: { type: "slider", min: 1, max: 10, step: 1, default: 1, label: "Iterations" },
    },
  },

  Segmentation: {
    category: "Segmentation",
    color: "var(--color-cat-segmentation)",
    icon: "🧩",
    filters: ["Otsu", "Region Growing", "Split-Merge"],
    defaultFilter: "Otsu",
    params: {},
    filterParams: {
      "Region Growing": {
        seed_x: { type: "number", min: 0, max: 4096, step: 1, default: 128, label: "Seed X" },
        seed_y: { type: "number", min: 0, max: 4096, step: 1, default: 128, label: "Seed Y" },
        threshold: { type: "slider", min: 1, max: 100, step: 1, default: 15, label: "Threshold" },
      },
      "Split-Merge": {
        threshold: { type: "slider", min: 1, max: 100, step: 1, default: 20, label: "Threshold" },
      },
    },
  },

  Restoration: {
    category: "Restoration",
    color: "var(--color-cat-restoration)",
    icon: "🔧",
    filters: ["Inverse Filter", "Wiener Filter"],
    defaultFilter: "Wiener Filter",
    params: {},
    filterParams: {
      "Wiener Filter": {
        snr: { type: "slider", min: 0.1, max: 100, step: 0.1, default: 25.0, label: "SNR" },
      },
    },
  },

  QualityAssessment: {
    category: "Quality",
    color: "var(--color-cat-quality)",
    icon: "📊",
    filters: ["MSE", "PSNR", "SSIM", "All"],
    defaultFilter: "All",
    params: {},
    isMetrics: true,
  },

  ColorConvert: {
    category: "Color",
    color: "var(--color-cat-color)",
    icon: "🎨",
    filters: ["RGB to CMY", "RGB to Gray", "CMY to RGB"],
    defaultFilter: "RGB to Gray",
    params: {},
  },
};

/**
 * Get the effective params for a given operation + filter combination.
 * Merges shared params with filter-specific params.
 */
export function getParamsForFilter(operationType, filterName) {
  const op = OPERATIONS[operationType];
  if (!op) return {};

  const shared = op.params || {};
  const filterSpecific = op.filterParams?.[filterName] || {};

  return { ...shared, ...filterSpecific };
}

/**
 * Get default param values for a given operation + filter.
 */
export function getDefaultValues(operationType, filterName) {
  const paramDefs = getParamsForFilter(operationType, filterName);
  const defaults = {};
  for (const [key, def] of Object.entries(paramDefs)) {
    defaults[key] = def.default;
  }
  return defaults;
}

/**
 * Group operations by category for the sidebar.
 */
export function getOperationsByCategory() {
  const categories = {};
  for (const [opType, op] of Object.entries(OPERATIONS)) {
    if (!categories[op.category]) {
      categories[op.category] = [];
    }
    categories[op.category].push({ type: opType, ...op });
  }
  return categories;
}
