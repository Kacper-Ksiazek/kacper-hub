export const SCHEMA_VERSION = 2 as const;

export const CONTENT_DIR = 'content';

export const ENTRY_TYPES = ['note', 'cheatsheet', 'case-study'] as const;
export type EntryType = (typeof ENTRY_TYPES)[number];

export const REFERENCE_KINDS = [
  'docs',
  'article',
  'video',
  'repo',
  'paper',
  'course',
  'book',
  'tool',
] as const;
export type ReferenceKind = (typeof REFERENCE_KINDS)[number];

export const ENTRY_TYPE_LABELS: Record<EntryType, string> = {
  note: 'Note',
  cheatsheet: 'Cheatsheet',
  'case-study': 'Case study',
};

const TYPE_RANK: Record<EntryType, number> = { cheatsheet: 0, note: 1, 'case-study': 2 };

/** Sidebar and folder trees list cheatsheets, then notes, then case studies. */
export function entryTypeRank(type: EntryType): number {
  return TYPE_RANK[type];
}

/** Top-level topic icons. Nested folders stay generic folders. */
export const TOPIC_ICONS = ['Shield', 'Smartphone', 'BookOpen'] as const;
export type TopicIcon = (typeof TOPIC_ICONS)[number];

/** Top-level URL segments owned by the app; content folders must not use them. */
export const RESERVED_TOP_LEVEL = [
  'api',
  'glossary',
  'tags',
  'pagefind',
  '_astro',
  'llms.txt',
  'llms-full.txt',
] as const;

export const KEBAB_CASE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
