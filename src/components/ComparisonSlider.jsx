import React, { useState, useRef, useEffect } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, Move, Sparkles } from 'lucide-react';

export default function ComparisonSlider({
  originalSrc,
  upscaledSrc,
  originalWidth,
  originalHeight,
  upscaledWidth,
  upscaledHeight,
  scaleFactor = 2,
  isProcessing = false
}) {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const startPanRef = useRef({ x: 0, y: 0 });
  const containerRef = useRef(null);

  const handleMove = (clientX) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPosition(percentage);
  };

  const onMouseDownSlider = (e) => {
    e.stopPropagation();
    setIsDragging(true);
  };

  useEffect(() => {
    const onMouseMoveWindow = (e) => {
      if (isDragging) handleMove(e.clientX);
      if (isPanning) {
        setPan({
          x: e.clientX - startPanRef.current.x,
          y: e.clientY - startPanRef.current.y
        });
      }
    };

    const onMouseUpWindow = () => {
      setIsDragging(false);
      setIsPanning(false);
    };

    if (isDragging || isPanning) {
      window.addEventListener('mousemove', onMouseMoveWindow);
      window.addEventListener('mouseup', onMouseUpWindow);
    }
    return () => {
      window.removeEventListener('mousemove', onMouseMoveWindow);
      window.removeEventListener('mouseup', onMouseUpWindow);
    };
  }, [isDragging, isPanning]);

  const onMouseDownContainer = (e) => {
    if (e.target.closest('.slider-divider')) return;
    setIsPanning(true);
    startPanRef.current = {
      x: e.clientX - pan.x,
      y: e.clientY - pan.y
    };
  };

  const zoomIn = () => setZoom((z) => Math.min(8, z + 0.5));
  const zoomOut = () => setZoom((z) => Math.max(1, z - 0.5));
  const resetZoom = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setSliderPosition(50);
  };

  return (
    <div className="comparison-wrapper" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {/* Top Floating Control Bar */}
      <div className="slider-toolbar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#09090b', padding: '6px 14px', borderRadius: '8px', border: '1px solid var(--border-glass)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
          <Move size={14} />
          <span>Drag divider or scroll to zoom & pan</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <button className="btn btn-secondary" style={{ padding: '3px 8px', fontSize: '0.75rem' }} onClick={zoomOut} title="Zoom Out">
            <ZoomOut size={13} />
          </button>
          <span style={{ fontSize: '0.8rem', fontWeight: 600, minWidth: '40px', textAlign: 'center' }}>
            {Math.round(zoom * 100)}%
          </span>
          <button className="btn btn-secondary" style={{ padding: '3px 8px', fontSize: '0.75rem' }} onClick={zoomIn} title="Zoom In">
            <ZoomIn size={13} />
          </button>
          <button className="btn btn-secondary" style={{ padding: '3px 8px', fontSize: '0.75rem' }} onClick={resetZoom} title="Reset View">
            <RotateCcw size={13} />
          </button>
        </div>
      </div>

      {/* Main Interactive Split Container */}
      <div
        data-testid="comparison-slider"
        ref={containerRef}
        onMouseDown={onMouseDownContainer}
        style={{
          position: 'relative',
          width: '100%',
          height: '520px',
          borderRadius: '10px',
          overflow: 'hidden',
          cursor: isPanning ? 'grabbing' : 'grab',
          userSelect: 'none',
          background: '#000000',
          border: '1px solid var(--border-glass)'
        }}
      >
        {/* Loading Overlay */}
        {isProcessing && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 30, background: 'rgba(0, 0, 0, 0.85)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
            <Sparkles size={32} className="animate-spin" style={{ color: '#ffffff' }} />
            <p style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.9rem' }}>Processing Super-Resolution...</p>
          </div>
        )}

        {/* Zoomable Inner Canvas Layer */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transform: `scale(${zoom}) translate(${pan.x / zoom}px, ${pan.y / zoom}px)`,
            transformOrigin: 'center center',
            transition: isPanning ? 'none' : 'transform 0.1s ease-out'
          }}
        >
          {/* Upscaled Image (Right Layer) */}
          <img
            src={upscaledSrc || originalSrc}
            alt="Upscaled View"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              objectFit: 'contain'
            }}
          />

          {/* Original Image (Left Clip Layer) - NO BORDER RIGHT to prevent dual line artifact on zoom */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              bottom: 0,
              width: `${sliderPosition}%`,
              overflow: 'hidden'
            }}
          >
            <img
              src={originalSrc}
              alt="Original View"
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: containerRef.current ? containerRef.current.clientWidth : '100%',
                height: '100%',
                maxWidth: 'none',
                objectFit: 'contain'
              }}
            />
          </div>
        </div>

        {/* Floating Badges */}
        <div style={{ position: 'absolute', top: '14px', left: '14px', zIndex: 10, background: '#09090b', padding: '4px 10px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 600, color: '#a1a1aa', border: '1px solid #27272a' }}>
          Original ({originalWidth || 0} × {originalHeight || 0}px)
        </div>

        <div style={{ position: 'absolute', top: '14px', right: '14px', zIndex: 10, background: '#ffffff', padding: '4px 12px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700, color: '#000000' }}>
          Upscaled ({scaleFactor}x) {upscaledWidth ? `• ${upscaledWidth} × ${upscaledHeight}px` : ''}
        </div>

        {/* Single Draggable Split Divider Line & Handle */}
        <div
          className="slider-divider"
          onMouseDown={onMouseDownSlider}
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: `${sliderPosition}%`,
            width: '2px',
            marginLeft: '-1px',
            background: '#ffffff',
            zIndex: 20,
            cursor: 'ew-resize'
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              background: '#000000',
              border: '2px solid #ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              fontSize: '11px',
              fontWeight: 'bold',
              boxShadow: '0 2px 8px rgba(0,0,0,0.5)'
            }}
          >
            ↔
          </div>
        </div>
      </div>
    </div>
  );
}
