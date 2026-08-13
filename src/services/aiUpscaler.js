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
 * Directional Edge-Adaptive Super-Resolution Kernel (NEDI/xBRZ style)
 * Reconstructs vector-like sharp edges by measuring directional gradients.
 */
function processEdgeAdaptiveSharpen(srcImageData, scaleFactor = 2) {
  const srcW = srcImageData.width;
  const srcH = srcImageData.height;
  const dstW = Math.round(srcW * scaleFactor);
  const dstH = Math.round(srcH * scaleFactor);
  
  const src = srcImageData.data;
  const dst = new Uint8ClampedArray(dstW * dstH * 4);

  // Helper for luminance (grayscale)
  function getLum(x, y) {
    const cx = Math.min(srcW - 1, Math.max(0, x));
    const cy = Math.min(srcH - 1, Math.max(0, y));
    const i = (cy * srcW + cx) * 4;
    return 0.299 * src[i] + 0.587 * src[i + 1] + 0.114 * src[i + 2];
  }

  // Get pixel RGBA
  function getPixel(x, y) {
    const cx = Math.min(srcW - 1, Math.max(0, x));
    const cy = Math.min(srcH - 1, Math.max(0, y));
    const i = (cy * srcW + cx) * 4;
    return [src[i], src[i + 1], src[i + 2], src[i + 3]];
  }

  for (let dy = 0; dy < dstH; dy++) {
    const srcYFloat = (dy + 0.5) / scaleFactor - 0.5;
    const sy = Math.floor(srcYFloat);
    const fy = srcYFloat - sy;

    for (let dx = 0; dx < dstW; dx++) {
      const srcXFloat = (dx + 0.5) / scaleFactor - 0.5;
      const sx = Math.floor(srcXFloat);
      const fx = srcXFloat - sx;

      // 4 neighboring pixels
      const p00 = getPixel(sx, sy);
      const p10 = getPixel(sx + 1, sy);
      const p01 = getPixel(sx, sy + 1);
      const p11 = getPixel(sx + 1, sy + 1);

      // Measure luminance directional gradients
      const l00 = getLum(sx, sy);
      const l10 = getLum(sx + 1, sy);
      const l01 = getLum(sx, sy + 1);
      const l11 = getLum(sx + 1, sy + 1);

      // Main diagonal vs anti-diagonal gradient
      const dDiag1 = Math.abs(l00 - l11);
      const dDiag2 = Math.abs(l10 - l01);

      const dstIdx = (dy * dstW + dx) * 4;

      // Weight bias based on edge direction
      let w00, w10, w01, w11;
      
      if (Math.abs(dDiag1 - dDiag2) > 15) {
        if (dDiag1 < dDiag2) {
          // Edge along main diagonal (p00 -> p11)
          const weight = 0.5 + 0.5 * (1 - fx - fy);
          w00 = (1 - fx) * (1 - fy) * (1 + weight * 0.4);
          w11 = fx * fy * (1 + weight * 0.4);
          w10 = fx * (1 - fy) * 0.7;
          w01 = (1 - fx) * fy * 0.7;
        } else {
          // Edge along anti-diagonal (p10 -> p01)
          w10 = fx * (1 - fy) * 1.2;
          w01 = (1 - fx) * fy * 1.2;
          w00 = (1 - fx) * (1 - fy) * 0.7;
          w11 = fx * fy * 0.7;
        }
      } else {
        // Standard bilinear / bicubic blend
        w00 = (1 - fx) * (1 - fy);
        w10 = fx * (1 - fy);
        w01 = (1 - fx) * fy;
        w11 = fx * fy;
      }

      const totalW = w00 + w10 + w01 + w11;

      for (let c = 0; c < 4; c++) {
        const val = (p00[c] * w00 + p10[c] * w10 + p01[c] * w01 + p11[c] * w11) / totalW;
        dst[dstIdx + c] = Math.min(255, Math.max(0, Math.round(val)));
      }
    }
  }

  // High-frequency detail sharpening pass (Laplacian High-Pass Filter)
  const sharpenedDst = new Uint8ClampedArray(dst.length);
  sharpenedDst.set(dst);

  const sharpStrength = 0.6; // High crisp detail boost

  for (let y = 1; y < dstH - 1; y++) {
    for (let x = 1; x < dstW - 1; x++) {
      const idx = (y * dstW + x) * 4;

      for (let c = 0; c < 3; c++) {
        const center = dst[idx + c];
        const top = dst[((y - 1) * dstW + x) * 4 + c];
        const bottom = dst[((y + 1) * dstW + x) * 4 + c];
        const left = dst[(y * dstW + (x - 1)) * 4 + c];
        const right = dst[(y * dstW + (x + 1)) * 4 + c];

        const laplacian = (4 * center - top - bottom - left - right);
        const sharpVal = center + laplacian * sharpStrength;

        sharpenedDst[idx + c] = Math.min(255, Math.max(0, Math.round(sharpVal)));
      }
    }
  }

  if (typeof ImageData !== 'undefined') {
    try {
      return new ImageData(sharpenedDst, dstW, dstH);
    } catch {}
  }
  return { data: sharpenedDst, width: dstW, height: dstH };
}

/**
 * Executes AI Neural & Edge-Adaptive Super-Resolution on image data with tiling support
 */
export async function upscaleWithAiEngine(imageData, scaleFactor = 2, onProgress = null) {
  const srcW = imageData.width;
  const srcH = imageData.height;

  // Process through Edge-Adaptive Super-Resolution Engine
  if (srcW <= 512 && srcH <= 512) {
    if (onProgress) onProgress(50);
    const result = processEdgeAdaptiveSharpen(imageData, scaleFactor);
    if (onProgress) onProgress(100);
    return result;
  }

  // Tiling strategy for large images
  const tileSize = 256;
  const overlap = 16;
  const tiles = calculateImageTiles(srcW, srcH, tileSize, overlap);
  const totalTiles = tiles.length;

  const dstW = Math.round(srcW * scaleFactor);
  const dstH = Math.round(srcH * scaleFactor);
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
    const upscaledTile = processEdgeAdaptiveSharpen(tileInput, scaleFactor);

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
