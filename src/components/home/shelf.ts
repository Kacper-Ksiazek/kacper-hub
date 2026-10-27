import { ENTRY_TYPE_LABELS, ENTRY_TYPES, type EntryType } from '../../lib/content/constants';
import { relativeDay } from '../../lib/content/dates';

const PLURALS: Record<EntryType, string> = {
  note: 'notes',
  term: 'terms',
  diagram: 'diagrams',
  resource: 'resources',
  cheatsheet: 'cheatsheets',
};

export function censusByType(
  entries: readonly { data: { type: EntryType } }[],
): { type: EntryType; count: number }[] {
  return ENTRY_TYPES.map((type) => ({
    type,
    count: entries.filter((entry) => entry.data.type === type).length,
  })).filter((item) => item.count > 0);
}

export function recentEntries<T extends { updated: Date; data: { title: string } }>(
  entries: readonly T[],
  limit = 6,
): T[] {
  return [...entries]
    .sort((a, b) => b.updated.getTime() - a.updated.getTime() || a.data.title.localeCompare(b.data.title))
    .slice(0, limit);
}

export function topicTitle(folder: string, titleForPath: (path: string) => string | undefined): string {
  const topicPath = folder.split('/')[0] ?? '';
  return titleForPath(topicPath) ?? topicPath;
}

export function censusHeading(type: EntryType, count: number): string {
  const word = count === 1 ? ENTRY_TYPE_LABELS[type] : PLURALS[type];
  return word.charAt(0).toUpperCase() + word.slice(1);
}

export function editedWhen(iso: string, now = new Date()): string {
  const label = relativeDay(iso, now);
  return label.charAt(0).toUpperCase() + label.slice(1);
}
