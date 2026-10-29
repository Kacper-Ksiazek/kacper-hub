import { describe, expect, test } from 'vitest';
import {
  SIDEBAR_ENTRY_TYPES,
  SIDEBAR_FILTER_LABELS,
  clampSidebarWidth,
  toggleTypeFilter,
  typeFilterLabel,
} from './filters';

describe('sidebar type filter', () => {
  test('selecting all restores every type', () => {
    const selected = toggleTypeFilter(new Set(['note']), 'all', SIDEBAR_ENTRY_TYPES);
    expect(typeFilterLabel(selected, SIDEBAR_ENTRY_TYPES, SIDEBAR_FILTER_LABELS)).toBe('All');
  });

  test('labels a subset in sidebar order and names an empty selection', () => {
    const selected = toggleTypeFilter(new Set(SIDEBAR_ENTRY_TYPES), 'note', SIDEBAR_ENTRY_TYPES);
    expect(typeFilterLabel(selected, SIDEBAR_ENTRY_TYPES, SIDEBAR_FILTER_LABELS)).toBe(
      'Terms, Diagrams, Links, Cheatsheets',
    );
    expect(typeFilterLabel(new Set(), SIDEBAR_ENTRY_TYPES, SIDEBAR_FILTER_LABELS)).toBe('None');
  });
});

describe('clampSidebarWidth', () => {
  test('keeps the handle between 280 and 560', () => {
    expect(clampSidebarWidth(100)).toBe(280);
    expect(clampSidebarWidth(300.6)).toBe(301);
    expect(clampSidebarWidth(900)).toBe(560);
  });
});
