import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import '@testing-library/jest-dom';

// Polyfill ImageData for Node/JSDOM environment if missing
if (typeof global.ImageData === 'undefined') {
  global.ImageData = class ImageData {
    constructor(data, width, height) {
      if (data instanceof Uint8ClampedArray) {
        this.data = data;
        this.width = width;
        this.height = height;
      } else {
        this.width = data;
        this.height = width;
        this.data = new Uint8ClampedArray(this.width * this.height * 4);
      }
    }
  };
}

afterEach(() => {
  cleanup();
});
