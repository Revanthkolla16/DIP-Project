import { useState, useCallback, useEffect, memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { OPERATIONS, getParamsForFilter, getDefaultValues } from '../constants';
import { processNode } from '../api';
import { useDebounce } from '../hooks/useDebounce';

function ImageNode({ id, data, selected }) {
  const op = OPERATIONS[data.operationType];
  const [filter, setFilter] = useState(data.filter || op?.defaultFilter || '');
  const [params, setParams] = useState(data.params || getDefaultValues(data.operationType, filter));
  const [preview, setPreview] = useState(data.preview || null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const paramDefs = getParamsForFilter(data.operationType, filter);

  // Debounce the params for API calls
  const debouncedParams = useDebounce(params, 400);
  const debouncedFilter = useDebounce(filter, 400);

  // Update the node's data when filter/params change
  useEffect(() => {
    if (data.onUpdate) {
      data.onUpdate(id, { filter, params });
    }
  }, [filter, params]);

  // Call /process when debounced values change
  useEffect(() => {
    if (!data.sourceImage) return;

    const processImage = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await processNode({
          image_b64: data.sourceImage,
          operation: data.operationType,
          filter: debouncedFilter,
          params: debouncedParams,
        });
        if (response.data.result_b64) {
          setPreview(`data:image/png;base64,${response.data.result_b64}`);
        }
      } catch (err) {
        setError('Processing failed');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    processImage();
  }, [debouncedFilter, debouncedParams, data.sourceImage, data.operationType]);

  // Update preview when pipeline results come in
  useEffect(() => {
    if (data.pipelineResult) {
      setPreview(`data:image/png;base64,${data.pipelineResult}`);
    }
  }, [data.pipelineResult]);

  const handleFilterChange = useCallback((e) => {
    const newFilter = e.target.value;
    setFilter(newFilter);
    setParams(getDefaultValues(data.operationType, newFilter));
  }, [data.operationType]);

  const handleParamChange = useCallback((key, value) => {
    setParams((prev) => ({ ...prev, [key]: parseFloat(value) }));
  }, []);

  if (!op) return null;

  return (
    <div
      className="rounded-xl overflow-hidden animate-fade-in"
      style={{
        background: 'var(--color-bg-node)',
        border: `1px solid ${selected ? op.color : 'var(--color-border)'}`,
        boxShadow: selected ? `0 0 20px ${op.color}33` : '0 4px 16px rgba(0,0,0,0.3)',
        width: 260,
        transition: 'border-color 0.2s, box-shadow 0.2s',
      }}
    >
      {/* Input handle */}
      <Handle
        type="target"
        position={Position.Top}
        style={{
          background: op.color,
          width: 10,
          height: 10,
          border: '2px solid var(--color-bg-node)',
        }}
      />

      {/* Header */}
      <div
        className="px-3 py-2.5 flex items-center gap-2"
        style={{
          background: `linear-gradient(135deg, ${op.color}22, ${op.color}11)`,
          borderBottom: `1px solid ${op.color}33`,
        }}
      >
        <span className="text-base">{op.icon}</span>
        <span className="text-xs font-semibold flex-1 truncate" style={{ color: 'var(--color-text-primary)' }}>
          {data.operationType.replace(/([A-Z])/g, ' $1').trim()}
        </span>
        <span
          className="text-[10px] px-2 py-0.5 rounded-full font-medium"
          style={{ background: `${op.color}33`, color: op.color }}
        >
          {op.category}
        </span>
      </div>

      {/* Body */}
      <div className="px-3 py-2.5 space-y-2.5">
        {/* Filter selector */}
        <div>
          <label className="text-[10px] font-medium uppercase tracking-wider block mb-1" style={{ color: 'var(--color-text-muted)' }}>
            Filter
          </label>
          <select
            value={filter}
            onChange={handleFilterChange}
            className="w-full px-2.5 py-1.5 rounded-md text-xs outline-none transition-colors cursor-pointer"
            style={{
              background: 'var(--color-bg-card)',
              color: 'var(--color-text-primary)',
              border: '1px solid var(--color-border)',
            }}
          >
            {op.filters.map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
        </div>

        {/* Parameter sliders */}
        {Object.entries(paramDefs).map(([key, def]) => (
          <div key={key}>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[10px] font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                {def.label}
              </label>
              <span className="text-[10px] font-mono" style={{ color: op.color }}>
                {params[key] !== undefined ? params[key] : def.default}
              </span>
            </div>
            {def.type === 'slider' ? (
              <input
                type="range"
                min={def.min}
                max={def.max}
                step={def.step}
                value={params[key] !== undefined ? params[key] : def.default}
                onChange={(e) => handleParamChange(key, e.target.value)}
                className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
                style={{
                  background: `linear-gradient(to right, ${op.color}, ${op.color}66)`,
                  accentColor: op.color,
                }}
              />
            ) : (
              <input
                type="number"
                min={def.min}
                max={def.max}
                step={def.step}
                value={params[key] !== undefined ? params[key] : def.default}
                onChange={(e) => handleParamChange(key, e.target.value)}
                className="w-full px-2 py-1 rounded text-xs outline-none"
                style={{
                  background: 'var(--color-bg-card)',
                  color: 'var(--color-text-primary)',
                  border: '1px solid var(--color-border)',
                }}
              />
            )}
          </div>
        ))}

        {/* Preview */}
        <div
          className="rounded-lg overflow-hidden relative"
          style={{
            background: 'var(--color-bg-card)',
            border: '1px solid var(--color-border)',
            minHeight: 80,
          }}
        >
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center z-10"
              style={{ background: 'rgba(15, 15, 26, 0.7)' }}
            >
              <div
                className="w-5 h-5 rounded-full border-2 border-t-transparent animate-spin"
                style={{ borderColor: `${op.color} transparent ${op.color} ${op.color}` }}
              />
            </div>
          )}
          {preview ? (
            <img src={preview} alt="Preview" className="w-full h-auto" style={{ maxHeight: 160, objectFit: 'contain' }} />
          ) : (
            <div className="flex items-center justify-center py-6 text-xs" style={{ color: 'var(--color-text-muted)' }}>
              {data.sourceImage ? 'Processing…' : 'Load an image to preview'}
            </div>
          )}
          {error && (
            <div className="text-[10px] px-2 py-1 text-center" style={{ color: 'var(--color-danger)' }}>
              {error}
            </div>
          )}
        </div>
      </div>

      {/* Output handle */}
      <Handle
        type="source"
        position={Position.Bottom}
        style={{
          background: op.color,
          width: 10,
          height: 10,
          border: '2px solid var(--color-bg-node)',
        }}
      />
    </div>
  );
}

export default memo(ImageNode);
