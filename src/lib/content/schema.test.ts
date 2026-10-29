import { describe, expect, test } from 'vitest';
import { entrySchema } from './schema';

const valid = {
  title: 'Cross-site scripting',
  type: 'note',
  description: 'Injected script running in another user browser.',
  created: '2026-10-16',
  tags: ['web'],
};

describe('entrySchema', () => {
  test('accepts a note and fills defaults', () => {
    const parsed = entrySchema.parse(valid);
    expect(parsed.status).toBe('draft');
    expect(parsed.created.toISOString().slice(0, 10)).toBe('2026-10-16');
  });

  test('rejects aliases on notes, bad tags, and an updated date before created', () => {
    expect(entrySchema.safeParse({ ...valid, aliases: ['XSS'] }).success).toBe(false);
    expect(entrySchema.safeParse({ ...valid, tags: ['Web Security'] }).success).toBe(false);
    expect(entrySchema.safeParse({ ...valid, updated: '2026-10-01' }).success).toBe(false);
  });

  test('rejects a title longer than 40 characters', () => {
    expect(entrySchema.safeParse({ ...valid, title: 'x'.repeat(40) }).success).toBe(true);
    expect(entrySchema.safeParse({ ...valid, title: 'x'.repeat(41) }).success).toBe(false);
  });
});
