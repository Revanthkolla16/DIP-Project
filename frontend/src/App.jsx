import { useState, useCallback, useRef } from 'react';
import { ReactFlowProvider } from '@xyflow/react';
import Canvas from './components/Canvas';
import Sidebar from './components/Sidebar';
import Toolbar from './components/Toolbar';
import { runPipeline } from './api';

function App() {
  const [sourceImage, setSourceImage] = useState(null);
  const [sourcePreview, setSourcePreview] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const canvasRef = useRef(null);

  const handleImageLoad = useCallback((file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target.result;
      setSourcePreview(dataUrl);
      // Strip the data:image/...;base64, prefix for API calls
      const b64 = dataUrl.split(',')[1];
      setSourceImage(b64);
    };
    reader.readAsDataURL(file);
  }, []);

  const handleRunPipeline = useCallback(async () => {
    if (!sourceImage || !canvasRef.current) return;
    setIsProcessing(true);
    try {
      const { nodes, edges } = canvasRef.current.getGraph();
      const pipelineNodes = nodes.map((n) => ({
        id: n.id,
        type: n.data.operationType,
        filter: n.data.filter,
        params: n.data.params || {},
        position: n.position,
      }));
      const pipelineEdges = edges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        sourceHandle: e.sourceHandle || null,
        targetHandle: e.targetHandle || null,
      }));

      const response = await runPipeline({
        nodes: pipelineNodes,
        edges: pipelineEdges,
        source_image_b64: sourceImage,
      });

      // Update each node's preview with the result
      if (canvasRef.current && response.data.results) {
        canvasRef.current.updateResults(response.data.results);
      }
    } catch (err) {
      console.error('Pipeline execution failed:', err);
    } finally {
      setIsProcessing(false);
    }
  }, [sourceImage]);

  const handleExport = useCallback(() => {
    if (!canvasRef.current) return;
    const { nodes, edges } = canvasRef.current.getGraph();
    const data = JSON.stringify({ nodes, edges }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pipeline.json';
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  const handleImport = useCallback((file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        if (canvasRef.current && data.nodes && data.edges) {
          canvasRef.current.loadGraph(data.nodes, data.edges);
        }
      } catch (err) {
        console.error('Failed to import pipeline:', err);
      }
    };
    reader.readAsText(file);
  }, []);

  return (
    <ReactFlowProvider>
      <div className="flex h-screen w-screen overflow-hidden" style={{ background: 'var(--color-bg-primary)' }}>
        {/* Sidebar */}
        <Sidebar />

        {/* Main area */}
        <div className="flex flex-col flex-1 min-w-0">
          {/* Toolbar */}
          <Toolbar
            onLoadImage={handleImageLoad}
            onRunPipeline={handleRunPipeline}
            onExport={handleExport}
            onImport={handleImport}
            isProcessing={isProcessing}
            hasImage={!!sourceImage}
            sourcePreview={sourcePreview}
          />

          {/* Canvas */}
          <div className="flex-1 relative">
            <Canvas
              ref={canvasRef}
              sourceImage={sourceImage}
            />
          </div>
        </div>
      </div>
    </ReactFlowProvider>
  );
}

export default App;
