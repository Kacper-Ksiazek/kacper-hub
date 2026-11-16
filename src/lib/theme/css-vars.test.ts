import { describe, expect, test } from 'vitest';
import { readCssVar } from './css-vars';

describe('readCssVar', () => {
  test('returns fallback when document is unavailable', () => {
    expect(readCssVar('--bg', '#ffffff')).toBe('#ffffff');
  });
});
