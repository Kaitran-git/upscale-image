/**
 * Helper to construct ImageData object safely in any JS environment
 */
function createResultImageData(data, width, height) {
  if (typeof ImageData !== 'undefined') {
    try {
      return new ImageData(data, width, height);
    } catch {
      // Fallback if constructor fails
    }
  }
  return { data, width, height };
}

/**
 * Applies Brightness & Contrast adjustment to ImageData
 * @param {ImageData} imageData 
 * @param {number} brightness - (-100 to 100)
 * @param {number} contrast - (-100 to 100)
 * @returns {ImageData}
 */
export function applyBrightnessContrast(imageData, brightness = 0, contrast = 0) {
  const data = imageData.data;
  const len = data.length;
  
  if (brightness === 0 && contrast === 0) return imageData;

  // Contrast factor math: factor = (259 * (contrast + 255)) / (255 * (259 - contrast))
  const factor = (259 * (contrast + 255)) / (255 * (259 - contrast));

  for (let i = 0; i < len; i += 4) {
    for (let c = 0; c < 3; c++) {
      let val = data[i + c] + brightness;
      val = factor * (val - 128) + 128;
      data[i + c] = Math.min(255, Math.max(0, Math.round(val)));
    }
  }

  return imageData;
}

/**
 * Applies Unsharp Masking filter for edge sharpening
 * @param {ImageData} imageData 
 * @param {number} strength - (0 to 2.0)
 * @returns {ImageData}
 */
export function applyUnsharpMask(imageData, strength = 0.5) {
  if (strength <= 0) return imageData;

  const width = imageData.width;
  const height = imageData.height;
  const input = imageData.data;
  const output = new Uint8ClampedArray(input.length);
  output.set(input);

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = (y * width + x) * 4;

      for (let c = 0; c < 3; c++) {
        const center = input[i + c];
        const top = input[((y - 1) * width + x) * 4 + c];
        const bottom = input[((y + 1) * width + x) * 4 + c];
        const left = input[(y * width + (x - 1)) * 4 + c];
        const right = input[(y * width + (x + 1)) * 4 + c];

        const detail = (4 * center - top - bottom - left - right);
        const sharpened = center + detail * strength;
        
        output[i + c] = Math.min(255, Math.max(0, Math.round(sharpened)));
      }
    }
  }

  return createResultImageData(output, width, height);
}

/**
 * Applies spatial Denoise filter
 * @param {ImageData} imageData 
 * @param {number} amount - (0 to 1.0)
 * @returns {ImageData}
 */
export function applyDenoise(imageData, amount = 0.3) {
  if (amount <= 0) return imageData;

  const width = imageData.width;
  const height = imageData.height;
  const input = imageData.data;
  const output = new Uint8ClampedArray(input.length);
  output.set(input);

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = (y * width + x) * 4;

      for (let c = 0; c < 3; c++) {
        const neighbors = [];
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            neighbors.push(input[((y + dy) * width + (x + dx)) * 4 + c]);
          }
        }

        neighbors.sort((a, b) => a - b);
        const median = neighbors[4];
        const original = input[i + c];

        const blended = original * (1 - amount) + median * amount;
        output[i + c] = Math.min(255, Math.max(0, Math.round(blended)));
      }
    }
  }

  return createResultImageData(output, width, height);
}
