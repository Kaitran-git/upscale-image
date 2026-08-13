import React, { useState } from 'react';
import { Download, X, FileImage, Sliders, Archive } from 'lucide-react';

export default function ExportModal({
  isOpen,
  onClose,
  onExport,
  onExportZip,
  fileName = 'upscaled_image.png',
  hasBatchItems = false
}) {
  const [format, setFormat] = useState('png'); // 'png' | 'webp' | 'jpeg'
  const [quality, setQuality] = useState(92);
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
    <div style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(5, 7, 13, 0.8)', backdropFilter: 'blur(12px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
      <div className="glass-card" style={{ width: '100%', maxWidth: '460px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px', position: 'relative' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border-glass)', paddingBottom: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Download size={20} style={{ color: 'var(--accent-cyan)' }} />
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Export Upscaled Image</h3>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
          >
            <X size={20} />
          </button>
        </div>

        {/* File Name Input */}
        <div>
          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
            File Name
          </label>
          <input
            type="text"
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            style={{
              width: '100%',
              background: 'rgba(0, 0, 0, 0.3)',
              border: '1px solid var(--border-glass)',
              borderRadius: '8px',
              padding: '10px 14px',
              color: '#fff',
              outline: 'none',
              fontSize: '0.9rem'
            }}
          />
        </div>

        {/* Format Selector */}
        <div>
          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px' }}>
            Output Format
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
            {[
              { id: 'png', label: 'PNG', desc: 'Lossless' },
              { id: 'webp', label: 'WebP', desc: 'Modern' },
              { id: 'jpeg', label: 'JPEG', desc: 'Standard' }
            ].map((fmt) => (
              <button
                key={fmt.id}
                className={`btn ${format === fmt.id ? 'btn-primary' : 'btn-secondary'}`}
                style={{ flexDirection: 'column', padding: '10px', gap: '2px' }}
                onClick={() => setFormat(fmt.id)}
              >
                <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>{fmt.label}</span>
                <span style={{ fontSize: '0.7rem', opacity: 0.8 }}>{fmt.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Quality Slider (for JPEG & WebP) */}
        {format !== 'png' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '6px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Compression Quality</span>
              <span style={{ fontWeight: 700, color: 'var(--accent-cyan)' }}>{quality}%</span>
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
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '10px' }}>
          <button className="btn btn-primary" style={{ padding: '12px', fontSize: '0.95rem' }} onClick={handleDownload}>
            <Download size={18} /> Download Single Image
          </button>

          {hasBatchItems && onExportZip && (
            <button className="btn btn-secondary" style={{ padding: '12px', fontSize: '0.95rem' }} onClick={onExportZip}>
              <Archive size={18} /> Download All as ZIP Archive
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
