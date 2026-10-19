import type { SCHEMA_VERSION } from './constants';
import type { EntryType, ReferenceKind, Status } from './constants';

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
  status: Status;
  updated: string;
  url: string;
  json: string;
  markdown: string;
}

export interface EntryDetail extends EntrySummary {
  created: string;
  aliases: string[];
  references: { title: string; url: string; kind: ReferenceKind }[];
  related: string[];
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

export interface GlossaryIndex {
  schemaVersion: typeof SCHEMA_VERSION;
  terms: (EntrySummary & { aliases: string[] })[];
}

export interface TagIndex {
  schemaVersion: typeof SCHEMA_VERSION;
  tags: Record<string, string[]>;
}
