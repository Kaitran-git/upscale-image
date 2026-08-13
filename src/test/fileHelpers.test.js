import { describe, it, expect } from 'vitest';
import { formatFileSize } from '../utils/fileHelpers.js';

describe('fileHelpers', () => {
  it('formats bytes into readable string units', () => {
    expect(formatFileSize(0)).toBe('0 B');
    expect(formatFileSize(512)).toBe('512 B');
    expect(formatFileSize(1024)).toBe('1.0 KB');
    expect(formatFileSize(1572864)).toBe('1.5 MB');
    expect(formatFileSize(1073741824)).toBe('1.0 GB');
  });
});
