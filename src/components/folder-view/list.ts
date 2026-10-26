import { ENTRY_TYPE_LABELS, ENTRY_TYPES, type EntryType } from '../../lib/content/constants';

export type FolderListSort = 'title' | 'title-desc' | 'updated' | 'updated-asc';

export interface DatedNode {
  entries: readonly string[];
  folders: readonly DatedNode[];
}

export function presentEntries<T>(ids: readonly string[], get: (id: string) => T | undefined): T[] {
  return ids.flatMap((id) => {
    const entry = get(id);
    return entry ? [entry] : [];
  });
}

/** Latest `YYYY-MM-DD` in this folder or a descendant. Empty when nothing is dated. */
export function latestUpdated(node: DatedNode, updatedFor: (id: string) => string | undefined): string {
  const dates = [
    ...node.entries.flatMap((id) => {
      const updated = updatedFor(id);
      return updated ? [updated] : [];
    }),
    ...node.folders.map((child) => latestUpdated(child, updatedFor)),
  ];
  return dates.sort().at(-1) ?? '';
}

export function entriesByType<T extends { data: { type: EntryType } }>(entries: readonly T[]) {
  return ENTRY_TYPES.map((type) => ({
    type,
    label: ENTRY_TYPE_LABELS[type],
    entries: entries.filter((entry) => entry.data.type === type),
  })).filter((group) => group.entries.length > 0);
}

export function compareListRows(
  a: { title: string; updated: string },
  b: { title: string; updated: string },
  mode: FolderListSort,
): number {
  if (mode === 'updated' || mode === 'updated-asc') {
    const diff = a.updated.localeCompare(b.updated);
    return mode === 'updated' ? -diff : diff;
  }
  const diff = a.title.localeCompare(b.title, undefined, { sensitivity: 'base' });
  return mode === 'title-desc' ? -diff : diff;
}

export function listRowMatches(title: string, description: string, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (needle.length === 0) return true;
  return `${title} ${description}`.toLowerCase().includes(needle);
}
