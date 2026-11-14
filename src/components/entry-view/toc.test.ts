import { describe, expect, test } from 'vitest';
import { activeHeadingIndex, tocItems } from './toc';

describe('tocItems', () => {
  test('keeps h2 and h3 with a slug and text', () => {
    expect(
      tocItems([
        { depth: 1, slug: 'title', text: 'Title' },
        { depth: 2, slug: 'intro', text: ' Intro ' },
        { depth: 3, slug: 'detail', text: 'Detail' },
        { depth: 4, slug: 'deep', text: 'Deep' },
        { depth: 2, slug: '', text: 'No slug' },
        { depth: 2, slug: 'empty', text: '  ' },
      ]),
    ).toEqual([
      { slug: 'intro', text: 'Intro', level: 2 },
      { slug: 'detail', text: 'Detail', level: 3 },
    ]);
  });
});

describe('activeHeadingIndex', () => {
  test('is -1 before the first heading', () => {
    expect(activeHeadingIndex([200, 800], 100)).toBe(-1);
  });

  test('picks the last heading at or above the offset', () => {
    expect(activeHeadingIndex([-400, 100, 600], 100)).toBe(1);
    expect(activeHeadingIndex([-900, -300, -10], 100)).toBe(2);
  });
});
