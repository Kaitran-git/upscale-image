import React from 'react';
import { Layers, Trash2, Play, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';

export default function BatchQueue({
  items = [],
  activeId,
  onSelectItem,
  onRemoveItem,
  onClearQueue,
  onUpscaleAll
}) {
  if (!items || items.length === 0) return null;

  return (
    <div className="glass-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Layers size={18} style={{ color: 'var(--accent-purple)' }} />
          <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>
            Batch Queue ({items.length})
          </h3>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem' }} onClick={onClearQueue}>
            <Trash2 size={14} /> Clear Queue
          </button>
          <button className="btn btn-primary" style={{ padding: '6px 14px', fontSize: '0.8rem' }} onClick={onUpscaleAll}>
            <Play size={14} fill="currentColor" /> Upscale All
          </button>
        </div>
      </div>

      {/* Grid Thumbnail List */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '12px' }}>
        {items.map((item) => {
          const isActive = item.id === activeId;
          return (
            <div
              key={item.id}
              onClick={() => onSelectItem && onSelectItem(item.id)}
              style={{
                position: 'relative',
                padding: '10px',
                borderRadius: '12px',
                background: isActive ? 'rgba(139, 92, 246, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                border: isActive ? '1.5px solid var(--accent-purple)' : '1px solid var(--border-glass)',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}
            >
              {/* Thumbnail */}
              <div style={{ width: '44px', height: '44px', borderRadius: '8px', overflow: 'hidden', background: '#05070d', flexShrink: 0 }}>
                {item.previewSrc ? (
                  <img src={item.previewSrc} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                    🖼️
                  </div>
                )}
              </div>

              {/* Title & Status */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {item.name}
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
                  {item.status === 'completed' && (
                    <span style={{ fontSize: '0.7rem', color: '#10b981', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                      <CheckCircle2 size={12} /> Done
                    </span>
                  )}
                  {item.status === 'processing' && (
                    <span style={{ fontSize: '0.7rem', color: 'var(--accent-cyan)', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                      <Loader2 size={12} className="animate-spin" /> {item.progress || 0}%
                    </span>
                  )}
                  {item.status === 'queued' && (
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Queued</span>
                  )}
                  {item.status === 'error' && (
                    <span style={{ fontSize: '0.7rem', color: '#ef4444', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                      <AlertCircle size={12} /> Error
                    </span>
                  )}
                </div>
              </div>

              {/* Delete Icon */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (onRemoveItem) onRemoveItem(item.id);
                }}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px' }}
                title="Remove item"
              >
                ×
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
