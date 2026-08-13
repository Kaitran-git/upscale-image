import { describe, it, expect } from 'vitest';
import { upscaleCanvasImageSync } from '../services/canvasUpscaler.js';

describe('canvasUpscaler', () => {
  it('upscales ImageData synchronously using Lanczos-3 algorithm', () => {
    // 2x2 red pixel input
    const data = new Uint8ClampedArray([
      255, 0, 0, 255,   255, 0, 0, 255,
      255, 0, 0, 255,   255, 0, 0, 255
    ]);
    const input = { data, width: 2, height: 2 };
    
    // Upscale 2x -> 4x4
    const result = upscaleCanvasImageSync(input, 2, 'lanczos3');
    
    expect(result.width).toBe(4);
    expect(result.height).toBe(4);
    expect(result.data.length).toBe(4 * 4 * 4);
    // Red channel should be preserved near 255
    expect(result.data[0]).toBeGreaterThan(200);
    expect(result.data[1]).toBe(0);
  });
});
