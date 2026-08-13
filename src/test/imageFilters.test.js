import { describe, it, expect } from 'vitest';
import { applyBrightnessContrast, applyUnsharpMask } from '../utils/imageFilters.js';

describe('imageFilters', () => {
  it('modifies pixel brightness and contrast', () => {
    // Create dummy 2x2 ImageData pixel array (RGBA)
    const data = new Uint8ClampedArray([
      100, 100, 100, 255,
      150, 150, 150, 255,
      200, 200, 200, 255,
      50, 50, 50, 255
    ]);
    const imageData = { data, width: 2, height: 2 };
    
    // Apply +20 brightness
    const result = applyBrightnessContrast(imageData, 20, 0);
    expect(result.data[0]).toBe(120);
    expect(result.data[1]).toBe(120);
    expect(result.data[2]).toBe(120);
    expect(result.data[3]).toBe(255); // Alpha unchanged
  });

  it('applies unsharp mask sharpening without crashing', () => {
    const data = new Uint8ClampedArray([
      100, 100, 100, 255,
      150, 150, 150, 255,
      200, 200, 200, 255,
      50, 50, 50, 255
    ]);
    const imageData = { data, width: 2, height: 2 };
    const result = applyUnsharpMask(imageData, 0.5);
    expect(result.data.length).toBe(16);
  });
});
