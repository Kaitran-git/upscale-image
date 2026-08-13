import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';
import ExportModal from '../components/ExportModal.jsx';

describe('ExportModal', () => {
  it('renders format selector and export trigger buttons', () => {
    render(
      <ExportModal
        isOpen={true}
        onClose={vi.fn()}
        onExport={vi.fn()}
        fileName="upscaled_image.png"
      />
    );

    expect(screen.getByText('Export Upscaled Image')).toBeInTheDocument();
    expect(screen.getByText('PNG')).toBeInTheDocument();
    expect(screen.getByText('WebP')).toBeInTheDocument();
    expect(screen.getByText('JPEG')).toBeInTheDocument();
  });
});
