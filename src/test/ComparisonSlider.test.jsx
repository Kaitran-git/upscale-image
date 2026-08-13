import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import ComparisonSlider from '../components/ComparisonSlider.jsx';

describe('ComparisonSlider', () => {
  it('renders split slider component with original and upscaled images', () => {
    const dummySrc = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
    render(
      <ComparisonSlider
        originalSrc={dummySrc}
        upscaledSrc={dummySrc}
        originalWidth={100}
        originalHeight={100}
        upscaledWidth={200}
        upscaledHeight={200}
        scaleFactor={2}
      />
    );

    expect(screen.getByTestId('comparison-slider')).toBeInTheDocument();
    expect(screen.getByText(/Original/i)).toBeInTheDocument();
    expect(screen.getByText(/Upscaled \(2x\)/i)).toBeInTheDocument();
  });
});
