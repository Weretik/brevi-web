import { describe, expect, it } from 'vitest';

import { formatFileSize } from './file-size';

describe('formatFileSize', () => {
  it('shows kilobytes up to a megabyte, never zero', () => {
    expect(formatFileSize(10)).toBe('1 КБ');
    expect(formatFileSize(250 * 1024)).toBe('250 КБ');
  });

  it('shows megabytes with one decimal', () => {
    expect(formatFileSize(1.5 * 1024 * 1024)).toBe('1,5 МБ');
  });
});
