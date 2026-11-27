import type { SCHEMA_VERSION } from './constants';
import type { EntryType, ReferenceKind } from './constants';

export interface FolderNodeJson {
  path: string;
  title: string;
  description?: string;
  icon?: string;
  order: number;
  folders: FolderNodeJson[];
  entries: string[];
}

export interface EntrySummary {
  id: string;
  type: EntryType;
  title: string;
  description: string;
  folder: string;
  tags: string[];
  updated: string;
  url: string;
  json: string;
  markdown: string;
}

export interface EntryDetail extends EntrySummary {
  created: string;
  references: { title: string; url: string; kind: ReferenceKind }[];
  related: string[];
  /** Present only on a case study. */
  source?: { repo: string; pullRequest: string; commit: string };
  /** Present only on a quiz: every question with its correct letters. */
  quiz?: {
    questions: {
      id: string;
      prompt: string;
      code?: string;
      options: string[];
      correct: string[];
      explanation?: string;
    }[];
  };
  outgoingLinks: string[];
  backlinks: string[];
  body: string;
}

export interface HubIndex {
  schemaVersion: typeof SCHEMA_VERSION;
  generatedAt: string;
  folders: FolderNodeJson[];
  entries: EntrySummary[];
}

export interface TagIndex {
  schemaVersion: typeof SCHEMA_VERSION;
  tags: Record<string, string[]>;
}
