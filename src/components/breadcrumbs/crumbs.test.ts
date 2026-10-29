import { describe, expect, test } from 'vitest';
import { folderCrumbs } from './crumbs';

describe('folderCrumbs', () => {
  test('lists ancestor folders and falls back to the segment title', () => {
    const titles = new Map([['kacper-hub', 'Kacper Hub']]);
    expect(folderCrumbs('kacper-hub/blocks/callout', (path) => titles.get(path))).toEqual([
      { href: '/kacper-hub/', label: 'Kacper Hub' },
      { href: '/kacper-hub/blocks/', label: 'Kacper Hub/blocks' },
    ]);
  });
});
