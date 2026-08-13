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
  const [sliderPosition, setSliderPosition] = useState(50); // percentage 0 - 100
  const [isDragging, setIsDragging] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const startPanRef = useRef({ x: 0, y: 0 });
  const containerRef = useRef(null);

  // Handle Dragging Split Divider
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

  // Pan On Drag Container
  const onMouseDownContainer = (e) => {
    if (e.target.closest('.slider-divider')) return;
    setIsPanning(true);
    startPanRef.current = {
      x: e.clientX - pan.x,
      y: e.clientY - pan.y
    };
  };

  // Zoom Controls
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
      <div className="slider-toolbar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(15, 20, 35, 0.6)', padding: '8px 16px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          <Move size={14} />
          <span>Drag divider or scroll to zoom & pan</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: '0.8rem' }} onClick={zoomOut} title="Zoom Out">
            <ZoomOut size={14} />
          </button>
          <span style={{ fontSize: '0.85rem', fontWeight: 600, minWidth: '45px', textAlign: 'center' }}>
            {Math.round(zoom * 100)}%
          </span>
          <button className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: '0.8rem' }} onClick={zoomIn} title="Zoom In">
            <ZoomIn size={14} />
          </button>
          <button className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: '0.8rem' }} onClick={resetZoom} title="Reset View">
            <RotateCcw size={14} />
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
          borderRadius: '16px',
          overflow: 'hidden',
          cursor: isPanning ? 'grabbing' : 'grab',
          userSelect: 'none',
          background: '#05070d',
          border: '1px solid rgba(255,255,255,0.1)'
        }}
      >
        {/* Loading Overlay */}
        {isProcessing && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 30, background: 'rgba(10, 12, 22, 0.75)', backdropFilter: 'blur(8px)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
            <Sparkles size={36} className="animate-spin" style={{ color: 'var(--accent-cyan)' }} />
            <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Processing Super-Resolution...</p>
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

          {/* Original Image (Left Clip Layer) */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              bottom: 0,
              width: `${sliderPosition}%`,
              overflow: 'hidden',
              borderRight: '2px solid rgba(255,255,255,0.9)'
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
        <div style={{ position: 'absolute', top: '16px', left: '16px', zIndex: 10, background: 'rgba(0, 0, 0, 0.65)', backdropFilter: 'blur(8px)', padding: '6px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 600, color: '#fff', border: '1px solid rgba(255, 255, 255, 0.15)' }}>
          Original ({originalWidth || 0} × {originalHeight || 0}px)
        </div>

        <div style={{ position: 'absolute', top: '16px', right: '16px', zIndex: 10, background: 'var(--accent-gradient)', padding: '6px 14px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 700, color: '#fff', boxShadow: '0 4px 15px rgba(139, 92, 246, 0.4)' }}>
          Upscaled ({scaleFactor}x) {upscaledWidth ? `• ${upscaledWidth} × ${upscaledHeight}px` : ''}
        </div>

        {/* Draggable Split Divider Line & Handle */}
        <div
          className="slider-divider"
          onMouseDown={onMouseDownSlider}
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: `${sliderPosition}%`,
            width: '4px',
            marginLeft: '-2px',
            background: 'var(--accent-gradient)',
            zIndex: 20,
            cursor: 'ew-resize',
            boxShadow: '0 0 12px rgba(6, 182, 212, 0.8)'
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: '#090a10',
              border: '2px solid var(--accent-cyan)',
              boxShadow: '0 0 16px rgba(139, 92, 246, 0.8)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              fontSize: '12px',
              fontWeight: 'bold'
            }}
          >
            ↔
          </div>
        </div>
      </div>
    </div>
  );
}
