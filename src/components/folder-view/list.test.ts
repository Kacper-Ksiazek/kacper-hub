import { describe, expect, test } from 'vitest';
import { compareListRows, entriesByType, latestUpdated, listRowMatches, presentEntries } from './list';

describe('folder list', () => {
  test('drops missing ids and keeps the rest in order', () => {
    expect(presentEntries(['a', 'gone', 'b'], (id) => (id === 'gone' ? undefined : id))).toEqual(['a', 'b']);
  });

  test('picks the latest date in a nested folder', () => {
    const updated = latestUpdated(
      {
        entries: ['old'],
        folders: [{ entries: ['new'], folders: [] }],
      },
      (id) => (id === 'new' ? '2026-10-02' : '2026-01-01'),
    );
    expect(updated).toBe('2026-10-02');
  });

  test('groups entries in type order and skips empty types', () => {
    const groups = entriesByType([
      { data: { type: 'case-study' as const } },
      { data: { type: 'cheatsheet' as const } },
      { data: { type: 'note' as const } },
    ]);
    expect(groups.map((group) => group.type)).toEqual(['note', 'cheatsheet', 'case-study']);
    expect(groups[0]?.label).toBe('Note');
  });

  test('sorts titles case-insensitively and dates newest first', () => {
    const rows = [
      { title: 'b', updated: '2026-01-01' },
      { title: 'A', updated: '2026-06-01' },
    ];
    expect([...rows].sort((a, b) => compareListRows(a, b, 'title')).map((row) => row.title)).toEqual([
      'A',
      'b',
    ]);
    expect([...rows].sort((a, b) => compareListRows(a, b, 'updated')).map((row) => row.updated)).toEqual([
      '2026-06-01',
      '2026-01-01',
    ]);
  });

  test('matches a query against the title or description', () => {
    expect(listRowMatches('Callout', 'A boxed note', 'BOX')).toBe(true);
    expect(listRowMatches('Callout', 'A boxed note', 'missing')).toBe(false);
    expect(listRowMatches('Callout', 'A boxed note', '  ')).toBe(true);
  });
});
