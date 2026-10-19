import { describe, expect, test } from 'vitest';
import { relativeDay } from './dates';

const now = new Date('2026-10-17T22:00:00');

describe('relativeDay', () => {
  test('names today and yesterday', () => {
    expect(relativeDay('2026-10-17', now)).toBe('today');
    expect(relativeDay('2026-10-16', now)).toBe('yesterday');
  });

  test('counts days, then weeks', () => {
    expect(relativeDay('2026-10-15', now)).toBe('2 days ago');
    expect(relativeDay('2026-10-03', now)).toBe('2 weeks ago');
  });
});
