export const SCHEMA_VERSION = 1 as const;

export const CONTENT_DIR = 'content';

export const ENTRY_TYPES = ['note', 'term', 'diagram', 'resource', 'cheatsheet'] as const;
export type EntryType = (typeof ENTRY_TYPES)[number];

export const STATUSES = ['draft', 'learning', 'mastered'] as const;
export type Status = (typeof STATUSES)[number];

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
  term: 'Term',
  diagram: 'Diagram',
  resource: 'Resource',
  cheatsheet: 'Cheatsheet',
};

export const STATUS_LABELS: Record<Status, string> = {
  draft: 'Draft',
  learning: 'Learning',
  mastered: 'Mastered',
};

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
  'blocks',
] as const;

export const KEBAB_CASE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
