import { describe, expect, test } from 'vitest';
import { folderNeighbours } from './sequence';

describe('folderNeighbours', () => {
  const ids = ['a', 'b', 'c'];

  test('returns both sides in the middle', () => {
    expect(folderNeighbours(ids, 'b')).toEqual({ previous: 'a', next: 'c' });
  });

  test('has no previous at the start and no next at the end', () => {
    expect(folderNeighbours(ids, 'a')).toEqual({ previous: undefined, next: 'b' });
    expect(folderNeighbours(ids, 'c')).toEqual({ previous: 'b', next: undefined });
  });

  test('is empty for a lone or missing entry', () => {
    expect(folderNeighbours(['a'], 'a')).toEqual({ previous: undefined, next: undefined });
    expect(folderNeighbours(ids, 'z')).toEqual({});
  });
});
