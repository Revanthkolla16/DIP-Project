import { useState, useCallback, useRef, forwardRef, useImperativeHandle } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  MarkerType,
} from '@xyflow/react';
import ImageNode from './ImageNode';
import MetricsNode from './MetricsNode';
import { OPERATIONS, getDefaultValues } from '../constants';
import { validateConnection } from '../api';

const nodeTypes = {
  imageNode: ImageNode,
  metricsNode: MetricsNode,
};

let nodeIdCounter = 0;

const Canvas = forwardRef(function Canvas({ sourceImage }, ref) {
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const reactFlowWrapper = useRef(null);
  const [reactFlowInstance, setReactFlowInstance] = useState(null);

  // Expose methods to parent via ref
  useImperativeHandle(ref, () => ({
    getGraph: () => ({ nodes, edges }),
    loadGraph: (newNodes, newEdges) => {
      setNodes(newNodes);
      setEdges(newEdges);
    },
    updateResults: (results) => {
      setNodes((nds) =>
        nds.map((n) => {
          const result = results[n.id];
          if (result !== undefined) {
            return {
              ...n,
              data: { ...n.data, pipelineResult: result },
            };
          }
          return n;
        })
      );
    },
  }));

  const onNodesChange = useCallback(
    (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
    []
  );

  const onEdgesChange = useCallback(
    (changes) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    []
  );

  const handleNodeUpdate = useCallback((nodeId, updates) => {
    setNodes((nds) =>
      nds.map((n) =>
        n.id === nodeId
          ? { ...n, data: { ...n.data, ...updates } }
          : n
      )
    );
  }, []);

  const onConnect = useCallback(
    async (connection) => {
      // Find source and target node types for validation
      const sourceNode = nodes.find((n) => n.id === connection.source);
      const targetNode = nodes.find((n) => n.id === connection.target);

      if (sourceNode && targetNode) {
        try {
          const res = await validateConnection({
            source_type: sourceNode.data.operationType,
            target_type: targetNode.data.operationType,
          });
          if (!res.data.valid) {
            console.warn('Connection blocked:', res.data.warning);
            return;
          }
          if (res.data.warning) {
            console.warn('Connection warning:', res.data.warning);
          }
        } catch {
          // Allow connection on validation failure (backend might be down)
        }
      }

      setEdges((eds) =>
        addEdge(
          {
            ...connection,
            animated: true,
            style: { stroke: 'var(--color-accent)', strokeWidth: 2 },
            markerEnd: { type: MarkerType.ArrowClosed, color: 'var(--color-accent)' },
          },
          eds
        )
      );
    },
    [nodes]
  );

  // Client-side fast validation: block connections from metrics nodes
  const isValidConnection = useCallback(
    (connection) => {
      const sourceNode = nodes.find((n) => n.id === connection.source);
      if (sourceNode && OPERATIONS[sourceNode.data.operationType]?.isMetrics) {
        return false; // Metrics nodes have no image output
      }
      return true;
    },
    [nodes]
  );

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event) => {
      event.preventDefault();
      const operationType = event.dataTransfer.getData('application/reactflow-type');
      if (!operationType || !OPERATIONS[operationType]) return;

      const position = reactFlowInstance.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const op = OPERATIONS[operationType];
      const defaultFilter = op.defaultFilter;
      const isMetrics = op.isMetrics || false;

      const newNode = {
        id: `node_${++nodeIdCounter}`,
        type: isMetrics ? 'metricsNode' : 'imageNode',
        position,
        data: {
          operationType,
          filter: defaultFilter,
          params: getDefaultValues(operationType, defaultFilter),
          sourceImage: sourceImage,
          onUpdate: handleNodeUpdate,
        },
      };

      setNodes((nds) => [...nds, newNode]);
    },
    [reactFlowInstance, sourceImage, handleNodeUpdate]
  );

  // When source image changes, update all nodes
  const prevSourceRef = useRef(sourceImage);
  if (sourceImage !== prevSourceRef.current) {
    prevSourceRef.current = sourceImage;
    setNodes((nds) =>
      nds.map((n) => ({
        ...n,
        data: { ...n.data, sourceImage },
      }))
    );
  }

  return (
    <div ref={reactFlowWrapper} className="w-full h-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        isValidConnection={isValidConnection}
        onDragOver={onDragOver}
        onDrop={onDrop}
        onInit={setReactFlowInstance}
        nodeTypes={nodeTypes}
        fitView
        colorMode="dark"
        defaultEdgeOptions={{
          animated: true,
          style: { stroke: 'var(--color-accent)', strokeWidth: 2 },
          markerEnd: { type: MarkerType.ArrowClosed, color: 'var(--color-accent)' },
        }}
        proOptions={{ hideAttribution: true }}
      >
        <Background color="var(--color-border)" gap={20} size={1} />
        <Controls
          style={{
            bottom: 16,
            left: 16,
          }}
        />
        <MiniMap
          nodeColor={(node) => {
            const op = OPERATIONS[node.data?.operationType];
            return op?.color || '#6366f1';
          }}
          maskColor="rgba(15, 15, 26, 0.8)"
          style={{
            bottom: 16,
            right: 16,
          }}
        />
      </ReactFlow>
    </div>
  );
});

export default Canvas;
