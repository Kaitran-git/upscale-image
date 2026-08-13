import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import DropZone from '../components/DropZone.jsx';

describe('DropZone', () => {
  it('renders upload area and sample image choices', () => {
    const onFilesSelected = vi.fn();
    render(<DropZone onFilesSelected={onFilesSelected} />);

    expect(screen.getByText(/Drag & Drop Image/i)).toBeInTheDocument();
    expect(screen.getByText(/Try a Sample Image/i)).toBeInTheDocument();
  });
});
