import { describe, expect, test } from 'vitest';
import { seeAlsoIds } from './related';

describe('seeAlsoIds', () => {
  test('keeps related ids ahead of backlinks and drops repeats', () => {
    expect(seeAlsoIds(['a', 'b'], ['b', 'c', 'a'])).toEqual(['a', 'b', 'c']);
  });
});
