import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';
import BatchQueue from '../components/BatchQueue.jsx';

describe('BatchQueue', () => {
  it('renders queue list with item count and action buttons', () => {
    const items = [
      { id: '1', name: 'photo.jpg', status: 'completed', previewSrc: '' },
      { id: '2', name: 'art.png', status: 'queued', previewSrc: '' }
    ];

    render(
      <BatchQueue
        items={items}
        activeId="1"
        onSelectItem={vi.fn()}
        onRemoveItem={vi.fn()}
        onClearQueue={vi.fn()}
        onUpscaleAll={vi.fn()}
      />
    );

    expect(screen.getByText(/Batch Queue \(2\)/i)).toBeInTheDocument();
    expect(screen.getByText('photo.jpg')).toBeInTheDocument();
    expect(screen.getByText('art.png')).toBeInTheDocument();
  });
});
