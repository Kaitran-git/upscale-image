import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import ControlsPanel from '../components/ControlsPanel.jsx';

describe('ControlsPanel', () => {
  it('renders scale factor buttons and triggers settings callback', () => {
    const onSettingsChange = vi.fn();
    const onRunUpscale = vi.fn();

    render(
      <ControlsPanel
        scaleFactor={2}
        engine="ai"
        sharpen={25}
        denoise={10}
        brightness={0}
        contrast={0}
        onSettingsChange={onSettingsChange}
        onRunUpscale={onRunUpscale}
      />
    );

    expect(screen.getByText('Upscale Multiplier')).toBeInTheDocument();
    
    // Click 4x button
    const btn4x = screen.getByText('4x');
    fireEvent.click(btn4x);
    expect(onSettingsChange).toHaveBeenCalledWith(expect.objectContaining({ scaleFactor: 4 }));
  });
});
