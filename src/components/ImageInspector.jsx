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
  engineName = 'Edge-Adaptive AI'
}) {
  const origPixels = originalWidth && originalHeight ? (originalWidth * originalHeight / 1000000).toFixed(2) : '0';
  const upPixels = upscaledWidth && upscaledHeight ? (upscaledWidth * upscaledHeight / 1000000).toFixed(2) : '0';

  return (
    <div className="glass-card" style={{ padding: '14px 18px', display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center', justifyContent: 'space-between' }}>
      {/* File Stats */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ImageIcon size={16} style={{ color: 'var(--text-muted)' }} />
          <div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Input Resolution</div>
            <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>
              {originalWidth || 0} × {originalHeight || 0} <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>({origPixels} MP)</span>
            </div>
          </div>
        </div>

        <div style={{ width: '1px', height: '24px', background: 'var(--border-glass)' }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Maximize2 size={16} style={{ color: '#ffffff' }} />
          <div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Output Resolution ({scaleFactor}x)</div>
            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#ffffff' }}>
              {upscaledWidth || (originalWidth ? originalWidth * scaleFactor : 0)} × {upscaledHeight || (originalHeight ? originalHeight * scaleFactor : 0)} <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>({upPixels} MP)</span>
            </div>
          </div>
        </div>

        {fileSize > 0 && (
          <>
            <div style={{ width: '1px', height: '24px', background: 'var(--border-glass)' }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <HardDrive size={16} style={{ color: 'var(--text-muted)' }} />
              <div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Original Size</div>
                <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{formatFileSize(fileSize)}</div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Engine Status Tag */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#18181b', padding: '4px 10px', borderRadius: '6px', border: '1px solid #27272a' }}>
        <Zap size={13} style={{ color: '#ffffff' }} />
        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#ffffff' }}>{engineName}</span>
      </div>
    </div>
  );
}
