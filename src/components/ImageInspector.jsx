import React from 'react';
import { Image as ImageIcon, Zap, Maximize2, HardDrive } from 'lucide-react';
import { formatFileSize } from '../utils/fileHelpers.js';

export default function ImageInspector({
  fileSize,
  originalWidth,
  originalHeight,
  upscaledWidth,
  upscaledHeight,
  scaleFactor = 2,
  engineName = 'Lanczos-3'
}) {
  const origPixels = originalWidth && originalHeight ? (originalWidth * originalHeight / 1000000).toFixed(2) : '0';
  const upPixels = upscaledWidth && upscaledHeight ? (upscaledWidth * upscaledHeight / 1000000).toFixed(2) : '0';

  return (
    <div className="glass-card" style={{ padding: '16px 20px', display: 'flex', flexWrap: 'wrap', gap: '20px', alignItems: 'center', justifyContent: 'space-between' }}>
      {/* File Stats */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <ImageIcon size={18} style={{ color: 'var(--accent-purple)' }} />
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Input Resolution</div>
            <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>
              {originalWidth || 0} × {originalHeight || 0} <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>({origPixels} MP)</span>
            </div>
          </div>
        </div>

        <div style={{ width: '1px', height: '28px', background: 'var(--border-glass)' }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Maximize2 size={18} style={{ color: 'var(--accent-cyan)' }} />
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Output Resolution ({scaleFactor}x)</div>
            <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--accent-cyan)' }}>
              {upscaledWidth || (originalWidth ? originalWidth * scaleFactor : 0)} × {upscaledHeight || (originalHeight ? originalHeight * scaleFactor : 0)} <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>({upPixels} MP)</span>
            </div>
          </div>
        </div>

        {fileSize > 0 && (
          <>
            <div style={{ width: '1px', height: '28px', background: 'var(--border-glass)' }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <HardDrive size={18} style={{ color: 'var(--text-secondary)' }} />
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Original Size</div>
                <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{formatFileSize(fileSize)}</div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Engine Status Tag */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(139, 92, 246, 0.1)', padding: '6px 12px', borderRadius: '8px', border: '1px solid rgba(139, 92, 246, 0.2)' }}>
        <Zap size={14} style={{ color: 'var(--accent-purple)' }} />
        <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--accent-purple)' }}>Engine: {engineName}</span>
      </div>
    </div>
  );
}
