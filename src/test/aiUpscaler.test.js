import { describe, it, expect } from 'vitest';
import { calculateImageTiles, upscaleWithAiEngine } from '../services/aiUpscaler.js';

describe('aiUpscaler', () => {
  it('calculates overlapping tile coordinates correctly for large images', () => {
    // 600x600 image with 256 tile size and 16 overlap
    const tiles = calculateImageTiles(600, 600, 256, 16);
    expect(tiles.length).toBeGreaterThan(1);
    
    // First tile starts at (0,0)
    expect(tiles[0].x).toBe(0);
    expect(tiles[0].y).toBe(0);
  });

  it('runs upscaleWithAiEngine and returns valid ImageData output', async () => {
    const data = new Uint8ClampedArray([
      255, 255, 255, 255,   0, 0, 0, 255,
      0, 0, 0, 255,         255, 255, 255, 255
    ]);
    const input = { data, width: 2, height: 2 };
    
    const result = await upscaleWithAiEngine(input, 2);
    expect(result.width).toBe(4);
    expect(result.height).toBe(4);
  });
});
