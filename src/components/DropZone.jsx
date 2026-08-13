import React, { useState, useEffect } from 'react';
import { Upload, Image as ImageIcon, Clipboard, Sparkles } from 'lucide-react';

const SAMPLE_IMAGES = [
  {
    id: 'sample-photo',
    title: 'Portrait Photo',
    tag: 'Photo',
    src: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><rect width="128" height="128" fill="%2318181b"/><circle cx="64" cy="50" r="28" fill="%23f4f4f5" opacity="0.9"/><path d="M 24 110 Q 64 75 104 110 Z" fill="%23f4f4f5" opacity="0.9"/></svg>'
  },
  {
    id: 'sample-art',
    title: 'Digital Art',
    tag: 'Anime / Art',
    src: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><rect width="128" height="128" fill="%2309090b"/><polygon points="64,16 110,96 18,96" fill="%2352525b" opacity="0.8"/><circle cx="64" cy="64" r="20" fill="%23ffffff"/></svg>'
  },
  {
    id: 'sample-text',
    title: 'Text & Graphics',
    tag: 'Text / Logo',
    src: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><rect width="128" height="128" fill="%23000000"/><text x="64" y="55" font-family="sans-serif" font-size="20" font-weight="bold" fill="%23ffffff" text-anchor="middle">UPSCALE</text><text x="64" y="85" font-family="sans-serif" font-size="13" font-weight="600" fill="%23a1a1aa" text-anchor="middle">4K ULTRA AI</text></svg>'
  }
];

export default function DropZone({ onFilesSelected }) {
  const [isDragOver, setIsDragOver] = useState(false);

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
          border: isDragOver ? '2px dashed #ffffff' : '2px dashed var(--border-glass)',
          background: isDragOver ? '#121215' : 'var(--bg-card)',
          padding: '48px 24px',
          textAlign: 'center',
          cursor: 'pointer',
          transition: 'all 0.15s ease'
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
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              background: '#18181b',
              border: '1px solid #27272a',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff'
            }}
          >
            <Upload size={24} />
          </div>

          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '4px' }}>
              Drag & Drop Image Here
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              or click to browse from computer <span style={{ opacity: 0.6 }}>(PNG, JPG, WebP, GIF, AVIF)</span>
            </p>
          </div>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: '#18181b', padding: '5px 12px', borderRadius: '6px', fontSize: '0.75rem', color: 'var(--text-muted)', border: '1px solid var(--border-glass)' }}>
            <Clipboard size={13} /> Tip: You can also paste an image from clipboard (Cmd/Ctrl + V)
          </div>
        </label>
      </div>

      {/* Try Sample Images */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
          <Sparkles size={15} style={{ color: '#ffffff' }} />
          <span>Try a Sample Image</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '10px' }}>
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
                borderRadius: '8px',
                background: '#09090b'
              }}
            >
              <img
                src={sample.src}
                alt={sample.title}
                style={{ width: '44px', height: '44px', borderRadius: '6px', objectFit: 'cover', border: '1px solid #27272a' }}
              />
              <div style={{ fontSize: '0.8rem', fontWeight: 700, textAlign: 'center' }}>{sample.title}</div>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', background: '#18181b', padding: '2px 6px', borderRadius: '4px' }}>
                {sample.tag}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
