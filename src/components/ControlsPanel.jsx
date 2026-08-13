import React from 'react';
import { Sliders, Cpu, Sparkles, Zap, Sun, Contrast, ShieldAlert, Play } from 'lucide-react';

export default function ControlsPanel({
  scaleFactor = 2,
  engine = 'ai',
  sharpen = 40,
  denoise = 10,
  brightness = 0,
  contrast = 0,
  isProcessing = false,
  onSettingsChange,
  onRunUpscale
}) {
  const updateSetting = (key, value) => {
    if (onSettingsChange) {
      onSettingsChange({
        scaleFactor,
        engine,
        sharpen,
        denoise,
        brightness,
        contrast,
        [key]: value
      });
    }
  };

  const resetFilters = () => {
    if (onSettingsChange) {
      onSettingsChange({
        scaleFactor,
        engine,
        sharpen: 0,
        denoise: 0,
        brightness: 0,
        contrast: 0
      });
    }
  };

  return (
    <div className="glass-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border-glass)', paddingBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Sliders size={18} style={{ color: '#ffffff' }} />
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700 }}>Upscale & Enhancement</h3>
        </div>
        <button
          className="btn btn-secondary"
          style={{ padding: '3px 8px', fontSize: '0.75rem' }}
          onClick={resetFilters}
        >
          Reset
        </button>
      </div>

      {/* 1. Scale Factor Selector */}
      <div>
        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px' }}>
          Upscale Multiplier
        </label>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
          {[2, 4, 8].map((factor) => (
            <button
              key={factor}
              className={`btn ${scaleFactor === factor ? 'btn-primary' : 'btn-secondary'}`}
              style={{
                padding: '10px',
                fontSize: '0.95rem',
                fontWeight: 700
              }}
              onClick={() => updateSetting('scaleFactor', factor)}
            >
              {factor}x
            </button>
          ))}
        </div>
      </div>

      {/* 2. Engine Selection */}
      <div>
        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px' }}>
          Resampling Engine
        </label>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <button
            className={`btn ${engine === 'ai' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ justifyContent: 'flex-start', textAlign: 'left', padding: '10px' }}
            onClick={() => updateSetting('engine', 'ai')}
          >
            <Sparkles size={16} />
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>Edge-Adaptive AI (Ultra-Sharp)</div>
              <div style={{ fontSize: '0.7rem', opacity: 0.7, fontWeight: 400 }}>Directional edge synthesis & Laplacian contrast</div>
            </div>
          </button>

          <button
            className={`btn ${engine === 'lanczos3' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ justifyContent: 'flex-start', textAlign: 'left', padding: '10px' }}
            onClick={() => updateSetting('engine', 'lanczos3')}
          >
            <Zap size={16} />
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>Lanczos-3 Sinc (Smooth)</div>
              <div style={{ fontSize: '0.7rem', opacity: 0.7, fontWeight: 400 }}>Mathematical 3-lobe windowed filter</div>
            </div>
          </button>
        </div>
      </div>

      {/* 3. Fine-Tune Sliders */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', background: '#121215', padding: '14px', borderRadius: '8px', border: '1px solid var(--border-glass)' }}>
        <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '2px' }}>
          Post-Processing Enhancement
        </div>

        {/* Sharpen Slider */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '4px' }}>
            <span style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Cpu size={13} /> Edge Sharpness Boost
            </span>
            <span style={{ fontWeight: 700, color: '#ffffff' }}>{sharpen}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={sharpen}
            onChange={(e) => updateSetting('sharpen', Number(e.target.value))}
          />
        </div>

        {/* Denoise Slider */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '4px' }}>
            <span style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <ShieldAlert size={13} /> Noise Reduction
            </span>
            <span style={{ fontWeight: 700, color: '#ffffff' }}>{denoise}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={denoise}
            onChange={(e) => updateSetting('denoise', Number(e.target.value))}
          />
        </div>

        {/* Brightness Slider */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '4px' }}>
            <span style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Sun size={13} /> Brightness
            </span>
            <span style={{ fontWeight: 700 }}>{brightness > 0 ? `+${brightness}` : brightness}</span>
          </div>
          <input
            type="range"
            min="-100"
            max="100"
            value={brightness}
            onChange={(e) => updateSetting('brightness', Number(e.target.value))}
          />
        </div>

        {/* Contrast Slider */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '4px' }}>
            <span style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Contrast size={13} /> Contrast
            </span>
            <span style={{ fontWeight: 700 }}>{contrast > 0 ? `+${contrast}` : contrast}</span>
          </div>
          <input
            type="range"
            min="-100"
            max="100"
            value={contrast}
            onChange={(e) => updateSetting('contrast', Number(e.target.value))}
          />
        </div>
      </div>

      {/* Process Button */}
      <button
        className="btn btn-primary"
        style={{ padding: '12px', fontSize: '0.9rem', width: '100%', gap: '8px' }}
        disabled={isProcessing}
        onClick={onRunUpscale}
      >
        <Play size={16} fill="currentColor" />
        {isProcessing ? 'Upscaling Image...' : `Upscale Now (${scaleFactor}x)`}
      </button>
    </div>
  );
}
