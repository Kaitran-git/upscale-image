import React from 'react';
import { Sparkles, Download, Plus, ShieldCheck } from 'lucide-react';

export default function Header({
  hasImage = false,
  onNewImage,
  onOpenExport
}) {
  return (
    <header className="glass-card" style={{ padding: '14px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderRadius: '10px' }}>
      {/* Brand Title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#000000' }}>
          <Sparkles size={20} />
        </div>
        <div>
          <h1 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#ffffff' }}>
            SuperRes AI
          </h1>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>
            Minimalist In-Browser Image Upscaler
          </p>
        </div>
      </div>

      {/* Center Security Badge */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#18181b', padding: '5px 12px', borderRadius: '6px', border: '1px solid #27272a', fontSize: '0.75rem', color: '#a1a1aa', fontWeight: 500 }}>
        <ShieldCheck size={14} style={{ color: '#ffffff' }} /> 100% In-Browser Privacy
      </div>

      {/* Right Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        {hasImage && (
          <>
            <button className="btn btn-secondary" onClick={onNewImage} style={{ padding: '7px 12px', fontSize: '0.8rem' }}>
              <Plus size={15} /> New Image
            </button>

            <button className="btn btn-primary" onClick={onOpenExport} style={{ padding: '7px 14px', fontSize: '0.8rem' }}>
              <Download size={15} /> Export
            </button>
          </>
        )}
      </div>
    </header>
  );
}
