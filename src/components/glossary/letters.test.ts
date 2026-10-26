import { describe, expect, test } from 'vitest';
import { groupByLetter } from './letters';

describe('groupByLetter', () => {
  test('groups by the first letter and keeps first-seen order', () => {
    expect(
      groupByLetter([{ title: 'beta' }, { title: 'Alpha' }, { title: 'anchor' }, { title: '' }]),
    ).toEqual([
      ['B', [{ title: 'beta' }]],
      ['A', [{ title: 'Alpha' }, { title: 'anchor' }]],
      ['#', [{ title: '' }]],
    ]);
  });
});
