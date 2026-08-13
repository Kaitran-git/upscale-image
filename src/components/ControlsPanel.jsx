import React from 'react';
import { Sliders, Cpu, Sparkles, Zap, Sun, Contrast, ShieldAlert, Play } from 'lucide-react';

export default function ControlsPanel({
  scaleFactor = 2,
  engine = 'ai',
  sharpen = 20,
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
    <div className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border-glass)', paddingBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Sliders size={20} style={{ color: 'var(--accent-cyan)' }} />
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Upscale & Enhancement Controls</h3>
        </div>
        <button
          className="btn btn-secondary"
          style={{ padding: '4px 10px', fontSize: '0.75rem' }}
          onClick={resetFilters}
        >
          Reset Filters
        </button>
      </div>

      {/* 1. Scale Factor Selector */}
      <div>
        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '10px' }}>
          Upscale Multiplier
        </label>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
          {[2, 4, 8].map((factor) => (
            <button
              key={factor}
              className={`btn ${scaleFactor === factor ? 'btn-primary' : 'btn-secondary'}`}
              style={{
                padding: '12px',
                fontSize: '1rem',
                fontWeight: 700,
                borderRadius: '10px'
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
        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '10px' }}>
          Resampling Engine
        </label>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <button
            className={`btn ${engine === 'ai' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ justifyContent: 'flex-start', textAlign: 'left', padding: '12px' }}
            onClick={() => updateSetting('engine', 'ai')}
          >
            <Sparkles size={18} style={{ color: engine === 'ai' ? '#fff' : 'var(--accent-cyan)' }} />
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>AI Super-Resolution (Neural)</div>
              <div style={{ fontSize: '0.75rem', opacity: 0.8, fontWeight: 400 }}>Reconstructs high detail using ML tensor models</div>
            </div>
          </button>

          <button
            className={`btn ${engine === 'lanczos3' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ justifyContent: 'flex-start', textAlign: 'left', padding: '12px' }}
            onClick={() => updateSetting('engine', 'lanczos3')}
          >
            <Zap size={18} style={{ color: engine === 'lanczos3' ? '#fff' : 'var(--accent-purple)' }} />
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Lanczos-3 (Ultra-Fast Sinc Filter)</div>
              <div style={{ fontSize: '0.75rem', opacity: 0.8, fontWeight: 400 }}>Off-thread Web Worker 3-lobe windowed filter</div>
            </div>
          </button>
        </div>
      </div>

      {/* 3. Fine-Tune Sliders */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', background: 'rgba(0, 0, 0, 0.25)', padding: '16px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
        <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
          Post-Processing Enhancement
        </div>

        {/* Sharpen Slider */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '6px' }}>
            <span style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Cpu size={14} /> Edge Sharpening
            </span>
            <span style={{ fontWeight: 700, color: 'var(--accent-cyan)' }}>{sharpen}%</span>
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
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '6px' }}>
            <span style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <ShieldAlert size={14} /> Noise Reduction
            </span>
            <span style={{ fontWeight: 700, color: 'var(--accent-purple)' }}>{denoise}%</span>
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
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '6px' }}>
            <span style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Sun size={14} /> Brightness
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
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '6px' }}>
            <span style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Contrast size={14} /> Contrast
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
        style={{ padding: '14px', fontSize: '1rem', width: '100%', gap: '10px' }}
        disabled={isProcessing}
        onClick={onRunUpscale}
      >
        <Play size={18} fill="currentColor" />
        {isProcessing ? 'Upscaling Image...' : `Upscale Now (${scaleFactor}x)`}
      </button>
    </div>
  );
}
