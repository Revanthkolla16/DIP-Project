import { useState, useEffect, memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { OPERATIONS } from '../constants';

function MetricsNode({ id, data, selected }) {
  const op = OPERATIONS.QualityAssessment;
  const [filter, setFilter] = useState(data.filter || op.defaultFilter);
  const [metrics, setMetrics] = useState(data.metrics || null);

  // Update metrics when pipeline results come in
  useEffect(() => {
    if (data.pipelineResult && typeof data.pipelineResult === 'object') {
      setMetrics(data.pipelineResult);
    }
  }, [data.pipelineResult]);

  useEffect(() => {
    if (data.onUpdate) {
      data.onUpdate(id, { filter, params: {} });
    }
  }, [filter]);

  const metricItems = [
    { key: 'mse', label: 'MSE', desc: 'Mean Squared Error', color: '#ef4444', icon: '📉' },
    { key: 'psnr', label: 'PSNR', desc: 'Peak Signal-to-Noise', color: '#10b981', icon: '📈', unit: 'dB' },
    { key: 'ssim', label: 'SSIM', desc: 'Structural Similarity', color: '#6366f1', icon: '🎯' },
  ];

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
      {/* Two input handles */}
      <Handle
        type="target"
        position={Position.Top}
        id="original"
        style={{
          background: '#10b981',
          width: 10,
          height: 10,
          border: '2px solid var(--color-bg-node)',
          left: '30%',
        }}
      />
      <Handle
        type="target"
        position={Position.Top}
        id="processed"
        style={{
          background: '#ef4444',
          width: 10,
          height: 10,
          border: '2px solid var(--color-bg-node)',
          left: '70%',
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
        <span className="text-xs font-semibold flex-1" style={{ color: 'var(--color-text-primary)' }}>
          Quality Assessment
        </span>
        <span
          className="text-[10px] px-2 py-0.5 rounded-full font-medium"
          style={{ background: `${op.color}33`, color: op.color }}
        >
          Metrics
        </span>
      </div>

      {/* Handle labels */}
      <div className="flex justify-between px-4 py-1"
        style={{ borderBottom: '1px solid var(--color-border)' }}
      >
        <span className="text-[10px] font-medium" style={{ color: '#10b981' }}>● Original</span>
        <span className="text-[10px] font-medium" style={{ color: '#ef4444' }}>● Processed</span>
      </div>

      {/* Body */}
      <div className="px-3 py-2.5 space-y-2.5">
        {/* Filter selector */}
        <div>
          <label
            className="text-[10px] font-medium uppercase tracking-wider block mb-1"
            style={{ color: 'var(--color-text-muted)' }}
          >
            Metric
          </label>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="w-full px-2.5 py-1.5 rounded-md text-xs outline-none cursor-pointer"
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

        {/* Metrics display */}
        <div className="space-y-1.5">
          {metricItems
            .filter((m) => filter === 'All' || m.label === filter)
            .map((m) => (
              <div
                key={m.key}
                className="flex items-center gap-2.5 px-3 py-2 rounded-lg"
                style={{
                  background: metrics?.[m.key] !== undefined ? `${m.color}11` : 'var(--color-bg-card)',
                  border: `1px solid ${metrics?.[m.key] !== undefined ? `${m.color}33` : 'var(--color-border)'}`,
                }}
              >
                <span className="text-sm">{m.icon}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-medium" style={{ color: 'var(--color-text-muted)' }}>
                    {m.desc}
                  </p>
                  <p className="text-sm font-bold font-mono" style={{ color: metrics?.[m.key] !== undefined ? m.color : 'var(--color-text-muted)' }}>
                    {metrics?.[m.key] !== undefined
                      ? `${metrics[m.key].toFixed(4)}${m.unit ? ` ${m.unit}` : ''}`
                      : '—'}
                  </p>
                </div>
              </div>
            ))}
        </div>

        {!metrics && (
          <div className="text-[10px] text-center py-2" style={{ color: 'var(--color-text-muted)' }}>
            Connect two images and run pipeline to see metrics
          </div>
        )}
      </div>

      {/* No output handle — metrics nodes don't produce images */}
    </div>
  );
}

export default memo(MetricsNode);
