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
    <div className="glass-card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Layers size={16} style={{ color: '#ffffff' }} />
          <h3 style={{ fontSize: '0.9rem', fontWeight: 700 }}>
            Batch Queue ({items.length})
          </h3>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <button className="btn btn-secondary" style={{ padding: '5px 10px', fontSize: '0.75rem' }} onClick={onClearQueue}>
            <Trash2 size={13} /> Clear
          </button>
          <button className="btn btn-primary" style={{ padding: '5px 12px', fontSize: '0.75rem' }} onClick={onUpscaleAll}>
            <Play size={13} fill="currentColor" /> Upscale All
          </button>
        </div>
      </div>

      {/* Grid Thumbnail List */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: '10px' }}>
        {items.map((item) => {
          const isActive = item.id === activeId;
          return (
            <div
              key={item.id}
              onClick={() => onSelectItem && onSelectItem(item.id)}
              style={{
                position: 'relative',
                padding: '8px',
                borderRadius: '8px',
                background: isActive ? '#18181b' : '#09090b',
                border: isActive ? '1px solid #ffffff' : '1px solid var(--border-glass)',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}
            >
              {/* Thumbnail */}
              <div style={{ width: '40px', height: '40px', borderRadius: '6px', overflow: 'hidden', background: '#000000', border: '1px solid #27272a', flexShrink: 0 }}>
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
                <div style={{ fontSize: '0.75rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {item.name}
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                  {item.status === 'completed' && (
                    <span style={{ fontSize: '0.7rem', color: '#10b981', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                      <CheckCircle2 size={11} /> Done
                    </span>
                  )}
                  {item.status === 'processing' && (
                    <span style={{ fontSize: '0.7rem', color: '#ffffff', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                      <Loader2 size={11} className="animate-spin" /> {item.progress || 0}%
                    </span>
                  )}
                  {item.status === 'queued' && (
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Queued</span>
                  )}
                  {item.status === 'error' && (
                    <span style={{ fontSize: '0.7rem', color: '#ef4444', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                      <AlertCircle size={11} /> Error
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
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '2px 4px' }}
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
