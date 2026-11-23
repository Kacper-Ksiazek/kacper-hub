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
    expect(parsed.tags).toEqual(['web']);
    expect(parsed.created.toISOString().slice(0, 10)).toBe('2026-10-16');
  });

  test('rejects bad tags and an updated date before created', () => {
    expect(entrySchema.safeParse({ ...valid, tags: ['Web Security'] }).success).toBe(false);
    expect(entrySchema.safeParse({ ...valid, updated: '2026-10-01' }).success).toBe(false);
  });

  test('rejects a title longer than 40 characters', () => {
    expect(entrySchema.safeParse({ ...valid, title: 'x'.repeat(40) }).success).toBe(true);
    expect(entrySchema.safeParse({ ...valid, title: 'x'.repeat(41) }).success).toBe(false);
  });

  test('requires a pinned source on a case study and rejects it elsewhere', () => {
    const source = {
      repo: 'https://github.com/owner/app',
      pullRequest: 'https://github.com/owner/app/pull/42',
      commit: 'abc1234',
    };
    const caseStudy = { ...valid, type: 'case-study' };

    expect(entrySchema.safeParse(caseStudy).success).toBe(false);
    expect(entrySchema.safeParse({ ...caseStudy, source }).success).toBe(true);
    expect(entrySchema.safeParse({ ...caseStudy, source: { ...source, commit: 'main' } }).success).toBe(
      false,
    );
    expect(entrySchema.safeParse({ ...valid, source }).success).toBe(false);
  });
});
