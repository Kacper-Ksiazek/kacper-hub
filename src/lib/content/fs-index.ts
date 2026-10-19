import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { ENTRY_TYPES, type EntryType } from './constants';
import { splitFrontmatter } from './frontmatter';
import type { LinkableEntry } from './links';
import { idFromFile } from './paths';

export interface ContentFile {
  /** Path relative to the content dir, forward slashes. */
  file: string;
  absolutePath: string;
}

/** Entry files (`.md`/`.mdx`, not starting with `_`) and `_meta.yml` files under `contentDir`. */
export function listContentFiles(contentDir: string): { entries: ContentFile[]; metas: ContentFile[] } {
  const entries: ContentFile[] = [];
  const metas: ContentFile[] = [];
  for (const dirent of readdirSync(contentDir, { recursive: true, withFileTypes: true })) {
    if (!dirent.isFile()) continue;
    const absolutePath = join(dirent.parentPath, dirent.name);
    const file = relative(contentDir, absolutePath).replace(/\\/g, '/');
    if (/^_meta\.ya?ml$/.test(dirent.name)) metas.push({ file, absolutePath });
    else if (/\.mdx?$/.test(dirent.name) && !dirent.name.startsWith('_'))
      entries.push({ file, absolutePath });
  }
  entries.sort((a, b) => a.file.localeCompare(b.file));
  metas.sort((a, b) => a.file.localeCompare(b.file));
  return { entries, metas };
}

/** Lightweight id/title/type index read straight from disk, for markdown plugins and scripts. */
export function readLinkIndex(contentDir: string): LinkableEntry[] {
  return listContentFiles(contentDir).entries.map(({ file, absolutePath }) => {
    const { data } = splitFrontmatter(readFileSync(absolutePath, 'utf8'));
    const id = idFromFile(file);
    const type = ENTRY_TYPES.includes(data.type as EntryType) ? (data.type as EntryType) : 'note';
    return {
      id,
      title: typeof data.title === 'string' ? data.title : id,
      type,
      description: typeof data.description === 'string' ? data.description : undefined,
    };
  });
}
