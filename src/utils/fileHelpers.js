/**
 * Formats bytes into human readable string format (B, KB, MB, GB)
 */
export function formatFileSize(bytes) {
  if (!bytes || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  const formatted = (bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1);
  return `${formatted} ${units[i]}`;
}

/**
 * Reads an image File object and resolves metadata (width, height, aspect ratio)
 */
export function getImageDimensions(fileOrUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = typeof fileOrUrl === 'string' ? fileOrUrl : URL.createObjectURL(fileOrUrl);
    
    img.onload = () => {
      const dimensions = {
        width: img.naturalWidth || img.width,
        height: img.naturalHeight || img.height,
        aspectRatio: (img.naturalWidth / img.naturalHeight).toFixed(2),
        src: url
      };
      if (typeof fileOrUrl !== 'string') {
        // Keep URL active for display
      }
      resolve(dimensions);
    };

    img.onerror = (err) => reject(new Error('Failed to load image file: ' + err));
    img.src = url;
  });
}

/**
 * Converts a HTMLCanvasElement to a Blob
 */
export function canvasToBlob(canvas, mimeType = 'image/png', quality = 0.92) {
  return new Promise((resolve) => {
    canvas.toBlob(
      (blob) => resolve(blob),
      mimeType,
      quality
    );
  });
}

/**
 * Creates an Object URL for a given File object
 */
export function createImageUrl(file) {
  return URL.createObjectURL(file);
}

/**
 * Revokes an Object URL
 */
export function revokeImageUrl(url) {
  if (url && url.startsWith('blob:')) {
    URL.revokeObjectURL(url);
  }
}
