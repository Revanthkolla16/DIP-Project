# VisionFlow — Visual Image Processing Pipeline

A browser-based, node-graph visual image processing tool. Build complex image processing pipelines by dragging, connecting, and configuring nodes on an interactive canvas — powered by **React Flow** on the frontend and **FastAPI + OpenCV** on the backend.

---

## ✨ Features

| Area | Details |
|---|---|
| **Visual Node Graph** | Drag-and-drop interface built with React Flow; connect nodes to define processing order |
| **Real-time Previews** | Each node shows a live preview of its output, updating as you tweak parameters |
| **11 Operation Categories** | Filtering, Enhancement, Edge Detection, Frequency Domain, Point Operations, Interpolation, Morphology, Segmentation, Restoration, Quality Assessment, Color Conversion |
| **30+ Filters** | Mean, Median, Laplacian, Unsharp Mask, Sobel, Prewitt, Canny, Ideal/Gaussian LP/HP/BP, Histogram EQ, Gamma, Otsu, Region Growing, Wiener, SSIM, and more |
| **Pipeline Execution** | Run the entire graph end-to-end with topological sort — results cascade through the DAG |
| **Connection Validation** | Backend validates node connections to prevent invalid pipelines |
| **Import / Export** | Save and load pipeline graphs as JSON files |
| **Quality Metrics** | Dedicated metrics nodes for MSE, PSNR, and SSIM comparisons |

---

## 🏗️ Architecture

```
DIP_project/
├── backend/                   # FastAPI server
│   ├── main.py                # App entry point & API routes
│   ├── models.py              # Pydantic request/response schemas
│   ├── pipeline.py            # DAG executor (topological sort)
│   ├── validator.py           # Connection validation logic
│   ├── requirements.txt       # Python dependencies
│   └── processors/            # Image processing modules
│       ├── __init__.py        # Processor registry
│       ├── smoothing.py       # Mean, Median filters
│       ├── sharpening.py      # Laplacian, Unsharp Mask
│       ├── edge_detection.py  # Sobel, Prewitt, Canny
│       ├── frequency.py       # Ideal/Gaussian LP, HP, BP
│       ├── point_ops.py       # Histogram EQ, Gamma, Log, Threshold
│       ├── interpolation.py   # Nearest, Bilinear, Bicubic
│       ├── morphological.py   # Erosion, Dilation
│       ├── segmentation.py    # Otsu, Region Growing, Split-Merge
│       ├── restoration.py     # Inverse Filter, Wiener Filter
│       ├── quality.py         # MSE, PSNR, SSIM
│       └── color_convert.py   # RGB↔CMY, RGB→Gray
│
└── frontend/                  # React + Vite app
    └── src/
        ├── main.jsx           # App bootstrap
        ├── App.jsx            # Root layout (Sidebar + Toolbar + Canvas)
        ├── index.css          # Design tokens & global styles
        ├── api.js             # Axios API client
        ├── constants.js       # Operation registry & param schemas
        ├── hooks/             # Custom React hooks
        │   └── useDebounce.js
        └── components/
            ├── Sidebar.jsx    # Draggable node library
            ├── Toolbar.jsx    # Top action bar
            ├── Canvas.jsx     # React Flow canvas wrapper
            ├── ImageNode.jsx  # Processing node component
            └── MetricsNode.jsx# Quality assessment node component
```

---

## 🚀 Getting Started

### Prerequisites

- **Python** 3.10+
- **Node.js** 18+
- **npm** 9+

### 1. Clone the repository

```bash
git clone <repository-url>
cd DIP_project
```

### 2. Start the Backend

```bash
cd backend

# Create and activate a virtual environment
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # macOS / Linux

# Install dependencies
pip install -r requirements.txt

# Run the server
python main.py
```

The API server starts at **http://localhost:8000**. Verify with:

```
GET http://localhost:8000/api/health → { "status": "ok" }
```

### 3. Start the Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start the dev server
npm run dev
```

The app opens at **http://localhost:5173**.

---

## 🎮 Usage

1. **Load an image** — Click "Load New Image" in the toolbar to upload a source image.
2. **Add nodes** — Expand a category in the sidebar and drag a node onto the canvas.
3. **Configure** — Select a filter from the dropdown and adjust parameters with the sliders. Each node shows a real-time preview.
4. **Connect nodes** — Drag from the bottom handle of one node to the top handle of another to chain operations.
5. **Run the pipeline** — Click "Run Pipeline" to execute the full graph. Results propagate through every connected node.
6. **Assess quality** — Add a "Quality Assessment" node and connect two image nodes to compute MSE, PSNR, or SSIM.
7. **Export / Import** — Save your pipeline layout as JSON, or load a previously saved one.

---

## 🔌 API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Health check |
| `POST` | `/api/process` | Execute a single node operation |
| `POST` | `/api/pipeline` | Execute a full pipeline graph (topological sort) |
| `POST` | `/api/validate` | Validate whether two nodes can connect |

### `POST /api/process`

```json
{
  "image_b64": "<base64-encoded image>",
  "operation": "Smoothing",
  "filter": "Mean",
  "params": { "kernel_size": 5 }
}
```

### `POST /api/pipeline`

```json
{
  "source_image_b64": "<base64>",
  "nodes": [
    { "id": "node_1", "type": "Smoothing", "filter": "Mean", "params": { "kernel_size": 5 }, "position": { "x": 0, "y": 0 } }
  ],
  "edges": [
    { "id": "e1", "source": "node_1", "target": "node_2" }
  ]
}
```

---

## 🛠️ Available Operations

| Category | Operations | Filters |
|----------|-----------|---------|
| **Filtering** | Smoothing | Mean, Median |
| **Enhancement** | Sharpening | Laplacian, Unsharp Mask |
| **Edge Detection** | Edge Detection | Sobel, Prewitt, Canny |
| **Frequency** | Frequency Domain | Ideal LP/HP/BP, Gaussian LP/HP/BP |
| **Point Operations** | Point Operations | Histogram EQ, Contrast Stretch, Gamma, Log, Threshold |
| **Interpolation** | Interpolation | Nearest, Bilinear, Bicubic |
| **Morphology** | Morphological | Erosion, Dilation |
| **Segmentation** | Segmentation | Otsu, Region Growing, Split-Merge |
| **Restoration** | Restoration | Inverse Filter, Wiener Filter |
| **Quality** | Quality Assessment | MSE, PSNR, SSIM, All |
| **Color** | Color Convert | RGB→CMY, RGB→Gray, CMY→RGB |

---

## 🧰 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite 8, React Flow, Tailwind CSS 4, Axios |
| Backend | FastAPI, Uvicorn, OpenCV, NumPy, scikit-image, Pillow |
| Language | JavaScript (frontend), Python 3.10+ (backend) |

---

## 📄 License

This project is for educational / academic purposes.
