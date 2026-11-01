import { describe, expect, test } from 'vitest';
import { clampSidebarWidth } from './filters';

describe('clampSidebarWidth', () => {
  test('keeps the handle between 280 and 560', () => {
    expect(clampSidebarWidth(100)).toBe(280);
    expect(clampSidebarWidth(300.6)).toBe(301);
    expect(clampSidebarWidth(900)).toBe(560);
  });
});
