import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { getCollection, type CollectionEntry } from 'astro:content';
import { parse } from 'yaml';
import { SCHEMA_VERSION } from './constants';
import { formatDate } from './dates';
import { listContentFiles } from './fs-index';
import { splitFrontmatter } from './frontmatter';
import { buildLinkGraph } from './links';
import { absoluteUrl, entryJsonUrl, folderFromMetaFile, markdownUrl, pageUrl, parentPath } from './paths';
import { folderMetaSchema } from './schema';
import { buildTree, type FolderNode } from './tree';
import type {
  EntryDetail,
  EntrySummary,
  FolderNodeJson,
  GlossaryIndex,
  HubIndex,
  TagIndex,
} from './api-types';

export interface HubEntry {
  id: string;
  entry: CollectionEntry<'hub'>;
  data: CollectionEntry<'hub'>['data'];
  body: string;
  /** Full file, frontmatter included, served at `/{id}.md`. */
  source: string;
  folder: string;
  updated: Date;
  summary: EntrySummary;
  detail: EntryDetail;
}

export interface Hub {
  entries: HubEntry[];
  byId: Map<string, HubEntry>;
  folders: Map<string, FolderNode>;
  root: FolderNode;
  index: HubIndex;
  glossary: GlossaryIndex;
  tags: TagIndex;
}

function toFolderJson(folder: FolderNode): FolderNodeJson {
  return {
    path: folder.path,
    title: folder.title,
    description: folder.description,
    icon: folder.icon,
    order: folder.order,
    folders: folder.folders.map(toFolderJson),
    entries: folder.entries,
  };
}

function readFolderMetas(contentDir: string) {
  return listContentFiles(contentDir).metas.map(({ file, absolutePath }) => {
    const path = folderFromMetaFile(file);
    const parsed = folderMetaSchema.safeParse(parse(readFileSync(absolutePath, 'utf8')));
    if (!parsed.success) {
      const details = parsed.error.issues.map((issue) => issue.message).join('; ');
      throw new Error(`${file}: ${details}`);
    }
    return { path, ...parsed.data };
  });
}

export async function loadHub(site: URL, contentPath = join(process.cwd(), 'content')): Promise<Hub> {
  const collection = await getCollection('hub');
  const metas = readFolderMetas(contentPath);

  const tree = buildTree(
    collection.map((entry) => ({
      id: entry.id,
      title: entry.data.title,
      type: entry.data.type,
      order: entry.data.order,
    })),
    metas,
  );

  const graph = buildLinkGraph(
    collection.map((entry) => ({
      id: entry.id,
      title: entry.data.title,
      type: entry.data.type,
      body: entry.body ?? '',
      related: entry.data.related,
    })),
  );

  const errors = [...tree.errors, ...graph.errors];
  if (errors.length > 0)
    throw new Error(`Content validation failed:\n${errors.map((error) => `- ${error}`).join('\n')}`);

  const entries = collection.map((entry) => {
    const source = readFileSync(entry.filePath!, 'utf8');
    const body = splitFrontmatter(source).body.trim();
    const updated = entry.data.updated ?? entry.data.created;
    const summary: EntrySummary = {
      id: entry.id,
      type: entry.data.type,
      title: entry.data.title,
      description: entry.data.description,
      folder: parentPath(entry.id),
      tags: entry.data.tags,
      status: entry.data.status,
      updated: formatDate(updated),
      url: absoluteUrl(pageUrl(entry.id), site),
      json: absoluteUrl(entryJsonUrl(entry.id), site),
      markdown: absoluteUrl(markdownUrl(entry.id), site),
    };
    const detail: EntryDetail = {
      ...summary,
      created: formatDate(entry.data.created),
      aliases: entry.data.aliases,
      references: entry.data.references,
      related: graph.related.get(entry.id) ?? [],
      outgoingLinks: graph.outgoing.get(entry.id) ?? [],
      backlinks: graph.backlinks.get(entry.id) ?? [],
      body,
    };
    return {
      id: entry.id,
      entry,
      data: entry.data,
      body,
      source,
      folder: summary.folder,
      updated,
      summary,
      detail,
    };
  });

  entries.sort((a, b) => a.id.localeCompare(b.id));
  const byId = new Map(entries.map((entry) => [entry.id, entry]));

  const summaries = entries.map((entry) => entry.summary);
  const index: HubIndex = {
    schemaVersion: SCHEMA_VERSION,
    generatedAt: new Date().toISOString(),
    folders: tree.root.folders.map(toFolderJson),
    entries: summaries,
  };
  const glossary: GlossaryIndex = {
    schemaVersion: SCHEMA_VERSION,
    terms: entries
      .filter((entry) => entry.data.type === 'term')
      .sort((a, b) => a.data.title.localeCompare(b.data.title))
      .map((entry) => ({ ...entry.summary, aliases: entry.data.aliases })),
  };
  const tags: TagIndex = { schemaVersion: SCHEMA_VERSION, tags: {} };
  for (const entry of entries) {
    for (const tag of entry.data.tags) {
      tags.tags[tag] = [...(tags.tags[tag] ?? []), entry.id];
    }
  }

  return { entries, byId, folders: tree.folders, root: tree.root, index, glossary, tags };
}
