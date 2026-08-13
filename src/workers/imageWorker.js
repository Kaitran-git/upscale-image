/**
 * Lanczos-3 Sinc Kernel Function
 */
function sinc(x) {
  if (x === 0) return 1;
  const px = Math.PI * x;
  return Math.sin(px) / px;
}

function lanczos3Kernel(x) {
  const absX = Math.abs(x);
  if (absX < 3) {
    return sinc(absX) * sinc(absX / 3);
  }
  return 0;
}

/**
 * Resamples an ImageData buffer using Lanczos-3 2D kernel
 */
function processLanczos3(srcBuffer, srcW, srcH, scaleFactor) {
  const dstW = Math.round(srcW * scaleFactor);
  const dstH = Math.round(srcH * scaleFactor);
  const dstBuffer = new Uint8ClampedArray(dstW * dstH * 4);

  const srcData = new Uint8ClampedArray(srcBuffer);
  const a = 3; // 3-lobe radius

  for (let dy = 0; dy < dstH; dy++) {
    const srcY = (dy + 0.5) / scaleFactor - 0.5;
    const yMin = Math.max(0, Math.floor(srcY - a + 1));
    const yMax = Math.min(srcH - 1, Math.floor(srcY + a));

    for (let dx = 0; dx < dstW; dx++) {
      const srcX = (dx + 0.5) / scaleFactor - 0.5;
      const xMin = Math.max(0, Math.floor(srcX - a + 1));
      const xMax = Math.min(srcW - 1, Math.floor(srcX + a));

      let r = 0, g = 0, b = 0, alpha = 0;
      let totalWeight = 0;

      for (let sy = yMin; sy <= yMax; sy++) {
        const wy = lanczos3Kernel(srcY - sy);
        if (wy === 0) continue;

        for (let sx = xMin; sx <= xMax; sx++) {
          const wx = lanczos3Kernel(srcX - sx);
          const weight = wx * wy;
          if (weight === 0) continue;

          const idx = (sy * srcW + sx) * 4;
          r += srcData[idx] * weight;
          g += srcData[idx + 1] * weight;
          b += srcData[idx + 2] * weight;
          alpha += srcData[idx + 3] * weight;
          totalWeight += weight;
        }
      }

      const dstIdx = (dy * dstW + dx) * 4;
      if (totalWeight > 0) {
        dstBuffer[dstIdx] = Math.min(255, Math.max(0, Math.round(r / totalWeight)));
        dstBuffer[dstIdx + 1] = Math.min(255, Math.max(0, Math.round(g / totalWeight)));
        dstBuffer[dstIdx + 2] = Math.min(255, Math.max(0, Math.round(b / totalWeight)));
        dstBuffer[dstIdx + 3] = Math.min(255, Math.max(0, Math.round(alpha / totalWeight)));
      } else {
        const nearestIdx = (Math.min(srcH - 1, Math.max(0, Math.round(srcY))) * srcW + Math.min(srcW - 1, Math.max(0, Math.round(srcX)))) * 4;
        dstBuffer[dstIdx] = srcData[nearestIdx];
        dstBuffer[dstIdx + 1] = srcData[nearestIdx + 1];
        dstBuffer[dstIdx + 2] = srcData[nearestIdx + 2];
        dstBuffer[dstIdx + 3] = srcData[nearestIdx + 3];
      }
    }
  }

  return { buffer: dstBuffer.buffer, width: dstW, height: dstH };
}

// Web Worker message listener
if (typeof self !== 'undefined' && typeof self.addEventListener === 'function') {
  self.addEventListener('message', (e) => {
    const { id, buffer, width, height, scaleFactor } = e.data;
    try {
      const result = processLanczos3(buffer, width, height, scaleFactor);
      self.postMessage(
        { id, status: 'success', buffer: result.buffer, width: result.width, height: result.height },
        [result.buffer]
      );
    } catch (err) {
      self.postMessage({ id, status: 'error', error: err.message });
    }
  });
}
