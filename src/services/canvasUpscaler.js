/**
 * Synchronous Lanczos-3 resampler algorithm (for tests & main thread fallback)
 */
export function upscaleCanvasImageSync(imageData, scaleFactor = 2, algorithm = 'lanczos3') {
  const srcW = imageData.width;
  const srcH = imageData.height;
  const dstW = Math.round(srcW * scaleFactor);
  const dstH = Math.round(srcH * scaleFactor);
  
  const srcData = imageData.data;
  const dstData = new Uint8ClampedArray(dstW * dstH * 4);

  // Sinc formula
  function sinc(x) {
    if (x === 0) return 1;
    const px = Math.PI * x;
    return Math.sin(px) / px;
  }

  function kernel(x) {
    const absX = Math.abs(x);
    if (absX < 3) return sinc(absX) * sinc(absX / 3);
    return 0;
  }

  const radius = 3;

  for (let dy = 0; dy < dstH; dy++) {
    const srcY = (dy + 0.5) / scaleFactor - 0.5;
    const yMin = Math.max(0, Math.floor(srcY - radius + 1));
    const yMax = Math.min(srcH - 1, Math.floor(srcY + radius));

    for (let dx = 0; dx < dstW; dx++) {
      const srcX = (dx + 0.5) / scaleFactor - 0.5;
      const xMin = Math.max(0, Math.floor(srcX - radius + 1));
      const xMax = Math.min(srcW - 1, Math.floor(srcX + radius));

      let r = 0, g = 0, b = 0, a = 0;
      let totalWeight = 0;

      for (let sy = yMin; sy <= yMax; sy++) {
        const wy = kernel(srcY - sy);
        if (wy === 0) continue;

        for (let sx = xMin; sx <= xMax; sx++) {
          const wx = kernel(srcX - sx);
          const w = wx * wy;
          if (w === 0) continue;

          const idx = (sy * srcW + sx) * 4;
          r += srcData[idx] * w;
          g += srcData[idx + 1] * w;
          b += srcData[idx + 2] * w;
          a += srcData[idx + 3] * w;
          totalWeight += w;
        }
      }

      const dstIdx = (dy * dstW + dx) * 4;
      if (totalWeight > 0) {
        dstData[dstIdx] = Math.min(255, Math.max(0, Math.round(r / totalWeight)));
        dstData[dstIdx + 1] = Math.min(255, Math.max(0, Math.round(g / totalWeight)));
        dstData[dstIdx + 2] = Math.min(255, Math.max(0, Math.round(b / totalWeight)));
        dstData[dstIdx + 3] = Math.min(255, Math.max(0, Math.round(a / totalWeight)));
      } else {
        const nIdx = (Math.min(srcH - 1, Math.max(0, Math.round(srcY))) * srcW + Math.min(srcW - 1, Math.max(0, Math.round(srcX)))) * 4;
        dstData[dstIdx] = srcData[nIdx];
        dstData[dstIdx + 1] = srcData[nIdx + 1];
        dstData[dstIdx + 2] = srcData[nIdx + 2];
        dstData[dstIdx + 3] = srcData[nIdx + 3];
      }
    }
  }

  if (typeof ImageData !== 'undefined') {
    try {
      return new ImageData(dstData, dstW, dstH);
    } catch {
      // Fallback
    }
  }
  return { data: dstData, width: dstW, height: dstH };
}

/**
 * Async upscale dispatcher (Worker offloading with fallback to sync)
 */
export async function upscaleCanvasImageAsync(imageData, scaleFactor = 2, algorithm = 'lanczos3') {
  if (typeof Worker === 'undefined') {
    return upscaleCanvasImageSync(imageData, scaleFactor, algorithm);
  }

  return new Promise((resolve) => {
    try {
      const worker = new Worker(new URL('../workers/imageWorker.js', import.meta.url), { type: 'module' });
      const id = Math.random().toString(36).substring(2);
      
      const buffer = imageData.data.buffer.slice(0);
      
      worker.onmessage = (e) => {
        if (e.data.id === id) {
          worker.terminate();
          if (e.data.status === 'success') {
            const dataArray = new Uint8ClampedArray(e.data.buffer);
            if (typeof ImageData !== 'undefined') {
              try {
                resolve(new ImageData(dataArray, e.data.width, e.data.height));
                return;
              } catch {}
            }
            resolve({ data: dataArray, width: e.data.width, height: e.data.height });
          } else {
            // Fallback on error
            resolve(upscaleCanvasImageSync(imageData, scaleFactor, algorithm));
          }
        }
      };

      worker.onerror = () => {
        worker.terminate();
        resolve(upscaleCanvasImageSync(imageData, scaleFactor, algorithm));
      };

      worker.postMessage({
        id,
        buffer,
        width: imageData.width,
        height: imageData.height,
        scaleFactor,
        algorithm
      }, [buffer]);
    } catch {
      resolve(upscaleCanvasImageSync(imageData, scaleFactor, algorithm));
    }
  });
}
