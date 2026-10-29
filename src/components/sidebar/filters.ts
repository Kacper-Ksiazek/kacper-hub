import type { EntryType } from '../../lib/content/constants';

export const SIDEBAR_ENTRY_TYPES = [
  'note',
  'term',
  'diagram',
  'resource',
  'cheatsheet',
] as const satisfies readonly EntryType[];

export const SIDEBAR_FILTERS: { value: 'all' | EntryType; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'note', label: 'Notes' },
  { value: 'term', label: 'Terms' },
  { value: 'diagram', label: 'Diagrams' },
  { value: 'resource', label: 'Links' },
  { value: 'cheatsheet', label: 'Cheatsheets' },
];

export const SIDEBAR_FILTER_LABELS: Record<string, string> = Object.fromEntries(
  SIDEBAR_FILTERS.filter((filter) => filter.value !== 'all').map((filter) => [filter.value, filter.label]),
);

export function everyTypeSelected(selected: ReadonlySet<string>, types: readonly string[]): boolean {
  return types.every((type) => selected.has(type));
}

export function toggleTypeFilter(
  selected: ReadonlySet<string>,
  value: string,
  types: readonly string[],
): Set<string> {
  if (value === 'all') return new Set(types);
  const next = new Set(selected);
  if (next.has(value)) next.delete(value);
  else next.add(value);
  return next;
}

/** "All", "None", or the selected labels in sidebar type order. */
export function typeFilterLabel(
  selected: ReadonlySet<string>,
  types: readonly string[],
  labels: Readonly<Record<string, string>>,
): string {
  if (everyTypeSelected(selected, types)) return 'All';
  const names = types.filter((type) => selected.has(type)).map((type) => labels[type]);
  if (names.length === 0) return 'None';
  return names.join(', ');
}

export function clampSidebarWidth(value: number): number {
  return Math.min(560, Math.max(280, Math.round(value)));
}
