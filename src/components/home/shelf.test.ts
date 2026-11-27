import { describe, expect, test } from 'vitest';
import { censusByType, censusHeading, editedWhen, recentEntries, topicTitle } from './shelf';

const now = new Date('2026-10-17T22:00:00');

describe('home', () => {
  test('counts types that are present, in type order', () => {
    expect(
      censusByType([{ data: { type: 'cheatsheet' } }, { data: { type: 'note' } }, { data: { type: 'note' } }]),
    ).toEqual([
      { type: 'note', count: 2 },
      { type: 'cheatsheet', count: 1 },
    ]);
  });

  test('names case studies in the plural', () => {
    expect(censusHeading('case-study', 1)).toBe('Case study');
    expect(censusHeading('case-study', 3)).toBe('Case studies');
  });

  test('takes the six newest entries and breaks ties by title', () => {
    const day = (iso: string, title: string) => ({ updated: new Date(`${iso}T00:00:00Z`), data: { title } });
    const recent = recentEntries(
      [day('2026-01-01', 'Later'), day('2026-05-01', 'Zed'), day('2026-05-01', 'Amy')],
      2,
    );
    expect(recent.map((entry) => entry.data.title)).toEqual(['Amy', 'Zed']);
  });

  test('names the top-level topic', () => {
    expect(
      topicTitle('kacper-hub/blocks', (path) => (path === 'kacper-hub' ? 'Kacper Hub' : undefined)),
    ).toBe('Kacper Hub');
  });

  test('pluralizes the census heading and capitalizes a relative day', () => {
    expect(censusHeading('note', 1)).toBe('Note');
    expect(censusHeading('cheatsheet', 2)).toBe('Cheatsheets');
    expect(editedWhen('2026-10-17', now)).toBe('Today');
  });
});
