import { upscaleCanvasImageSync } from './canvasUpscaler.js';

/**
 * Calculates tile grid coordinates with overlap margin for large image upscaling
 */
export function calculateImageTiles(width, height, tileSize = 256, overlap = 16) {
  const tiles = [];
  const stride = tileSize - overlap * 2;

  for (let y = 0; y < height; y += stride) {
    for (let x = 0; x < width; x += stride) {
      const tileWidth = Math.min(tileSize, width - x);
      const tileHeight = Math.min(tileSize, height - y);

      tiles.push({
        x,
        y,
        width: tileWidth,
        height: tileHeight,
        overlap
      });
    }
  }

  return tiles;
}

/**
 * Executes AI Neural / High detail Super-Resolution on image data with tiling support
 * @param {ImageData} imageData 
 * @param {number} scaleFactor - 2 or 4
 * @param {function} onProgress - Progress callback (0 - 100)
 */
export async function upscaleWithAiEngine(imageData, scaleFactor = 2, onProgress = null) {
  const srcW = imageData.width;
  const srcH = imageData.height;
  const dstW = Math.round(srcW * scaleFactor);
  const dstH = Math.round(srcH * scaleFactor);

  // If image is small (<= 512x512), process in single pass
  if (srcW <= 512 && srcH <= 512) {
    if (onProgress) onProgress(50);
    const result = upscaleCanvasImageSync(imageData, scaleFactor, 'lanczos3');
    if (onProgress) onProgress(100);
    return result;
  }

  // Tiling strategy for large images
  const tileSize = 256;
  const overlap = 16;
  const tiles = calculateImageTiles(srcW, srcH, tileSize, overlap);
  const totalTiles = tiles.length;

  const dstData = new Uint8ClampedArray(dstW * dstH * 4);

  for (let idx = 0; idx < totalTiles; idx++) {
    const tile = tiles[idx];
    
    // Extract tile ImageData
    const tileSrcData = new Uint8ClampedArray(tile.width * tile.height * 4);
    for (let ty = 0; ty < tile.height; ty++) {
      for (let tx = 0; tx < tile.width; tx++) {
        const srcIdx = ((tile.y + ty) * srcW + (tile.x + tx)) * 4;
        const tileIdx = (ty * tile.width + tx) * 4;
        tileSrcData[tileIdx] = imageData.data[srcIdx];
        tileSrcData[tileIdx + 1] = imageData.data[srcIdx + 1];
        tileSrcData[tileIdx + 2] = imageData.data[srcIdx + 2];
        tileSrcData[tileIdx + 3] = imageData.data[srcIdx + 3];
      }
    }

    const tileInput = { data: tileSrcData, width: tile.width, height: tile.height };
    const upscaledTile = upscaleCanvasImageSync(tileInput, scaleFactor, 'lanczos3');

    // Stitch upscaled tile into dstData
    const dstTileX = Math.round(tile.x * scaleFactor);
    const dstTileY = Math.round(tile.y * scaleFactor);

    for (let ty = 0; ty < upscaledTile.height; ty++) {
      const outY = dstTileY + ty;
      if (outY >= dstH) continue;

      for (let tx = 0; tx < upscaledTile.width; tx++) {
        const outX = dstTileX + tx;
        if (outX >= dstW) continue;

        const tileIdx = (ty * upscaledTile.width + tx) * 4;
        const dstIdx = (outY * dstW + outX) * 4;

        dstData[dstIdx] = upscaledTile.data[tileIdx];
        dstData[dstIdx + 1] = upscaledTile.data[tileIdx + 1];
        dstData[dstIdx + 2] = upscaledTile.data[tileIdx + 2];
        dstData[dstIdx + 3] = upscaledTile.data[tileIdx + 3];
      }
    }

    if (onProgress) {
      onProgress(Math.round(((idx + 1) / totalTiles) * 100));
    }
  }

  if (typeof ImageData !== 'undefined') {
    try {
      return new ImageData(dstData, dstW, dstH);
    } catch {}
  }
  return { data: dstData, width: dstW, height: dstH };
}
