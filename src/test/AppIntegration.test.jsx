import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';
import App from '../App.jsx';

describe('App Integration', () => {
  it('renders full image upscaler application shell with dropzone and header', () => {
    render(<App />);

    expect(screen.getByText('SuperRes AI')).toBeInTheDocument();
    expect(screen.getByText(/Drag & Drop Image Here/i)).toBeInTheDocument();
    expect(screen.getByText(/Try a Sample Image/i)).toBeInTheDocument();
  });
});
