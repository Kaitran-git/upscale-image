import React, { useState, useEffect } from 'react';
import { Upload, Image as ImageIcon, Clipboard, Sparkles } from 'lucide-react';

// Built-in sample images encoded as high quality Data URLs for instant loading
const SAMPLE_IMAGES = [
  {
    id: 'sample-photo',
    title: 'Portrait Photo',
    tag: 'Photo',
    // 64x64 colorful portrait pattern canvas
    src: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="%238b5cf6"/><stop offset="100%" stop-color="%2306b6d4"/></linearGradient></defs><rect width="128" height="128" fill="url(%23g)"/><circle cx="64" cy="50" r="28" fill="%23ffffff" opacity="0.9"/><path d="M 24 110 Q 64 75 104 110 Z" fill="%23ffffff" opacity="0.9"/></svg>'
  },
  {
    id: 'sample-art',
    title: 'Digital Art',
    tag: 'Anime / Art',
    src: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><defs><linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="%23ec4899"/><stop offset="100%" stop-color="%238b5cf6"/></linearGradient></defs><rect width="128" height="128" fill="url(%23g2)"/><polygon points="64,16 110,96 18,96" fill="%2306b6d4" opacity="0.8"/><circle cx="64" cy="64" r="20" fill="%23f8fafc"/></svg>'
  },
  {
    id: 'sample-text',
    title: 'Text & Graphics',
    tag: 'Text / Logo',
    src: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><rect width="128" height="128" fill="%230f1423"/><text x="64" y="55" font-family="sans-serif" font-size="22" font-weight="bold" fill="%2306b6d4" text-anchor="middle">UPSCALE</text><text x="64" y="85" font-family="sans-serif" font-size="14" font-weight="600" fill="%238b5cf6" text-anchor="middle">4K AI RESOLUTION</text></svg>'
  }
];

export default function DropZone({ onFilesSelected }) {
  const [isDragOver, setIsDragOver] = useState(false);

  // Clipboard Paste Event Listener
  useEffect(() => {
    const handlePaste = (e) => {
      if (e.clipboardData && e.clipboardData.files && e.clipboardData.files.length > 0) {
        const imageFiles = Array.from(e.clipboardData.files).filter((file) =>
          file.type.startsWith('image/')
        );
        if (imageFiles.length > 0 && onFilesSelected) {
          onFilesSelected(imageFiles);
        }
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [onFilesSelected]);

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const files = Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith('image/'));
      if (files.length > 0 && onFilesSelected) {
        onFilesSelected(files);
      }
    }
  };

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files);
      if (onFilesSelected) {
        onFilesSelected(files);
      }
    }
  };

  // Convert Sample SVG to Blob/File
  const selectSampleImage = async (sample) => {
    const response = await fetch(sample.src);
    const blob = await response.blob();
    const file = new File([blob], `${sample.id}.svg`, { type: 'image/svg+xml' });
    if (onFilesSelected) {
      onFilesSelected([file]);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Drop Zone Box */}
      <div
        className="glass-card"
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        style={{
          border: isDragOver ? '2px dashed var(--accent-cyan)' : '2px dashed var(--border-glass)',
          background: isDragOver ? 'rgba(6, 182, 212, 0.08)' : 'var(--bg-card)',
          padding: '48px 24px',
          textAlign: 'center',
          cursor: 'pointer',
          transition: 'all 0.2s ease'
        }}
      >
        <input
          type="file"
          id="file-upload-input"
          accept="image/*"
          multiple
          style={{ display: 'none' }}
          onChange={handleFileInput}
        />
        <label htmlFor="file-upload-input" style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              background: 'rgba(139, 92, 246, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--accent-purple)',
              boxShadow: '0 0 20px rgba(139, 92, 246, 0.3)'
            }}
          >
            <Upload size={28} />
          </div>

          <div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '6px' }}>
              Drag & Drop Image Here
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              or click to browse from computer <span style={{ opacity: 0.6 }}>(PNG, JPG, WebP, GIF, AVIF)</span>
            </p>
          </div>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.05)', padding: '6px 14px', borderRadius: '20px', fontSize: '0.8rem', color: 'var(--text-muted)', border: '1px solid var(--border-glass)' }}>
            <Clipboard size={14} /> Tip: You can also paste an image from clipboard (Cmd/Ctrl + V)
          </div>
        </label>
      </div>

      {/* Try Sample Images */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
          <Sparkles size={16} style={{ color: 'var(--accent-cyan)' }} />
          <span>Try a Sample Image</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '12px' }}>
          {SAMPLE_IMAGES.map((sample) => (
            <div
              key={sample.id}
              className="glass-card"
              onClick={() => selectSampleImage(sample)}
              style={{
                padding: '12px',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px',
                borderRadius: '12px',
                background: 'rgba(20, 25, 45, 0.6)'
              }}
            >
              <img
                src={sample.src}
                alt={sample.title}
                style={{ width: '48px', height: '48px', borderRadius: '8px', objectFit: 'cover' }}
              />
              <div style={{ fontSize: '0.8rem', fontWeight: 700, textAlign: 'center' }}>{sample.title}</div>
              <span style={{ fontSize: '0.7rem', color: 'var(--accent-cyan)', background: 'rgba(6,182,212,0.1)', padding: '2px 8px', borderRadius: '10px' }}>
                {sample.tag}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
