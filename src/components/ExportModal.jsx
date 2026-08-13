import React, { useState } from 'react';
import { Download, X, Archive } from 'lucide-react';

export default function ExportModal({
  isOpen,
  onClose,
  onExport,
  onExportZip,
  fileName = 'upscaled_image.png',
  hasBatchItems = false
}) {
  const [format, setFormat] = useState('png');
  const [quality, setQuality] = useState(95);
  const [customName, setCustomName] = useState(fileName);

  if (!isOpen) return null;

  const handleDownload = () => {
    const ext = format === 'jpeg' ? 'jpg' : format;
    let base = customName.replace(/\.[^/.]+$/, '');
    if (!base) base = 'upscaled_image';
    const finalName = `${base}.${ext}`;
    if (onExport) {
      onExport({ format: `image/${format}`, quality: quality / 100, fileName: finalName });
    }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(0, 0, 0, 0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
      <div className="glass-card" style={{ width: '100%', maxWidth: '440px', padding: '20px', display: 'flex', flexDirection: 'column', gap: '18px', background: '#09090b', border: '1px solid #27272a' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border-glass)', paddingBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Download size={18} style={{ color: '#ffffff' }} />
            <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>Export Upscaled Image</h3>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
          >
            <X size={18} />
          </button>
        </div>

        {/* File Name Input */}
        <div>
          <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px' }}>
            File Name
          </label>
          <input
            type="text"
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            style={{
              width: '100%',
              background: '#000000',
              border: '1px solid var(--border-glass)',
              borderRadius: '6px',
              padding: '8px 12px',
              color: '#ffffff',
              outline: 'none',
              fontSize: '0.85rem'
            }}
          />
        </div>

        {/* Format Selector */}
        <div>
          <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
            Output Format
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
            {[
              { id: 'png', label: 'PNG', desc: 'Lossless' },
              { id: 'webp', label: 'WebP', desc: 'Modern' },
              { id: 'jpeg', label: 'JPEG', desc: 'Standard' }
            ].map((fmt) => (
              <button
                key={fmt.id}
                className={`btn ${format === fmt.id ? 'btn-primary' : 'btn-secondary'}`}
                style={{ flexDirection: 'column', padding: '8px', gap: '2px' }}
                onClick={() => setFormat(fmt.id)}
              >
                <span style={{ fontWeight: 700, fontSize: '0.85rem' }}>{fmt.label}</span>
                <span style={{ fontSize: '0.65rem', opacity: 0.7 }}>{fmt.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Quality Slider */}
        {format !== 'png' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '4px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Compression Quality</span>
              <span style={{ fontWeight: 700, color: '#ffffff' }}>{quality}%</span>
            </div>
            <input
              type="range"
              min="10"
              max="100"
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
            />
          </div>
        )}

        {/* Action Buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '6px' }}>
          <button className="btn btn-primary" style={{ padding: '10px', fontSize: '0.9rem' }} onClick={handleDownload}>
            <Download size={16} /> Download Image
          </button>

          {hasBatchItems && onExportZip && (
            <button className="btn btn-secondary" style={{ padding: '10px', fontSize: '0.9rem' }} onClick={onExportZip}>
              <Archive size={16} /> Download All as ZIP Archive
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
