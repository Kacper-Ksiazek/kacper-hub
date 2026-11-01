import { entryTypeRank, KEBAB_CASE, RESERVED_TOP_LEVEL, type EntryType, type TopicIcon } from './constants';
import { ancestorPaths, basename, parentPath, titleFromSegment } from './paths';

export interface TreeEntryInput {
  id: string;
  title: string;
  type: EntryType;
  order?: number;
}

export interface FolderMetaInput {
  path: string;
  title: string;
  description?: string;
  order?: number;
  icon?: TopicIcon;
}

export interface FolderNode {
  path: string;
  title: string;
  description?: string;
  icon?: TopicIcon;
  order: number;
  folders: FolderNode[];
  /** Entry ids, sorted for display. */
  entries: string[];
}

export interface TreeResult {
  root: FolderNode;
  /** Every folder keyed by path, root included under ''. */
  folders: Map<string, FolderNode>;
  errors: string[];
}

const UNORDERED = Number.MAX_SAFE_INTEGER;

function byOrderThenTitle(a: { order: number; title: string }, b: { order: number; title: string }): number {
  return a.order - b.order || a.title.localeCompare(b.title);
}

export function buildTree(entries: readonly TreeEntryInput[], metas: readonly FolderMetaInput[]): TreeResult {
  const errors: string[] = [];
  const metaByPath = new Map(metas.map((meta) => [meta.path, meta]));
  const folders = new Map<string, FolderNode>();

  const root: FolderNode = { path: '', title: 'Home', order: 0, folders: [], entries: [] };
  folders.set('', root);

  const ensureFolder = (path: string): FolderNode => {
    const existing = folders.get(path);
    if (existing) return existing;
    const meta = metaByPath.get(path);
    const node: FolderNode = {
      path,
      title: meta?.title ?? titleFromSegment(basename(path)),
      description: meta?.description,
      icon: meta?.icon && !path.includes('/') ? meta.icon : undefined,
      order: meta?.order ?? UNORDERED,
      folders: [],
      entries: [],
    };
    folders.set(path, node);
    ensureFolder(parentPath(path)).folders.push(node);
    return node;
  };

  const entryById = new Map(entries.map((entry) => [entry.id, entry]));

  for (const entry of entries) {
    for (const segment of entry.id.split('/')) {
      if (!KEBAB_CASE.test(segment)) {
        errors.push(`${entry.id}: path segment "${segment}" must be kebab-case`);
      }
    }
    const folderPath = parentPath(entry.id);
    if (folderPath === '') {
      errors.push(`${entry.id}: entries must live inside a topic folder, not at the content root`);
      continue;
    }
    for (const ancestor of ancestorPaths(entry.id)) ensureFolder(ancestor);
    ensureFolder(folderPath).entries.push(entry.id);
  }

  for (const meta of metas) {
    if (!folders.has(meta.path)) {
      errors.push(`${meta.path || '<root>'}/_meta.yml: folder has no entries`);
      continue;
    }
    if (meta.icon && meta.path.includes('/')) {
      errors.push(`${meta.path}/_meta.yml: icon is only allowed on a top-level topic`);
    }
  }

  for (const path of folders.keys()) {
    if (path !== '' && entryById.has(path)) {
      errors.push(`${path}: an entry and a folder share the same URL`);
    }
  }

  for (const top of root.folders) {
    if ((RESERVED_TOP_LEVEL as readonly string[]).includes(top.path)) {
      errors.push(`${top.path}: top-level folder name is reserved by the app`);
    }
  }

  const sortFolder = (folder: FolderNode) => {
    folder.folders.sort(byOrderThenTitle);
    folder.entries.sort((a, b) => {
      const left = entryById.get(a)!;
      const right = entryById.get(b)!;
      return (
        entryTypeRank(left.type) - entryTypeRank(right.type) ||
        byOrderThenTitle(
          { order: left.order ?? UNORDERED, title: left.title },
          { order: right.order ?? UNORDERED, title: right.title },
        )
      );
    });
    folder.folders.forEach(sortFolder);
  };
  sortFolder(root);

  return { root, folders, errors };
}

/** Number of entries in a folder, including all nested folders. */
export function countEntries(folder: FolderNode): number {
  return folder.entries.length + folder.folders.reduce((sum, child) => sum + countEntries(child), 0);
}
