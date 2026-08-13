import React from 'react';
import { Sparkles, Download, Plus, ShieldCheck, RefreshCw } from 'lucide-react';

export default function Header({
  hasImage = false,
  onNewImage,
  onOpenExport,
  onReset
}) {
  return (
    <header className="glass-card" style={{ padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderRadius: '16px' }}>
      {/* Brand Title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'var(--accent-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', boxShadow: '0 4px 20px rgba(139, 92, 246, 0.4)' }}>
          <Sparkles size={22} />
        </div>
        <div>
          <h1 style={{ fontSize: '1.25rem', fontWeight: 800, background: 'var(--accent-gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            SuperRes AI
          </h1>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>
            100% In-Browser Neural Image Upscaler & Resampler
          </p>
        </div>
      </div>

      {/* Center Security Badge */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(16, 185, 129, 0.1)', padding: '6px 12px', borderRadius: '20px', border: '1px solid rgba(16, 185, 129, 0.2)', fontSize: '0.75rem', color: '#10b981', fontWeight: 600 }}>
        <ShieldCheck size={14} /> Private & Secure (Zero Server Upload)
      </div>

      {/* Right Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        {hasImage && (
          <>
            <button className="btn btn-secondary" onClick={onNewImage} style={{ padding: '8px 14px', fontSize: '0.85rem' }}>
              <Plus size={16} /> New Image
            </button>

            <button className="btn btn-primary" onClick={onOpenExport} style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
              <Download size={16} /> Export Result
            </button>
          </>
        )}
      </div>
    </header>
  );
}
