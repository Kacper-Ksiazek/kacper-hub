/** `cybersecurity/web-security/xss` -> `cybersecurity/web-security` ('' for top-level ids). */
export function parentPath(id: string): string {
  const index = id.lastIndexOf('/');
  return index === -1 ? '' : id.slice(0, index);
}

/** `cybersecurity/web-security/xss` -> `xss` */
export function basename(id: string): string {
  return id.slice(id.lastIndexOf('/') + 1);
}

/** All ancestor folder paths, outermost first: `a/b/c` -> [`a`, `a/b`]. */
export function ancestorPaths(id: string): string[] {
  const segments = id.split('/').slice(0, -1);
  return segments.map((_, index) => segments.slice(0, index + 1).join('/'));
}

/** `web-security` -> `Web Security` */
export function titleFromSegment(segment: string): string {
  return segment
    .split('-')
    .filter(Boolean)
    .map((word) => word[0]!.toUpperCase() + word.slice(1))
    .join(' ');
}

export function pageUrl(path: string): string {
  return path === '' ? '/' : `/${path}/`;
}

export function markdownUrl(id: string): string {
  return `/${id}.md`;
}

export function entryJsonUrl(id: string): string {
  return `/api/entries/${id}.json`;
}

export function tagUrl(tag: string): string {
  return `/tags/${tag}/`;
}

export function absoluteUrl(path: string, site: URL | string): string {
  return new URL(path, site).toString();
}

/** File path relative to the content dir -> entry id (`web/xss.md` -> `web/xss`). */
export function idFromFile(file: string): string {
  return file.replace(/\\/g, '/').replace(/\.mdx?$/, '');
}

/** `_meta.yml` path relative to the content dir -> folder path (`web/_meta.yml` -> `web`). */
export function folderFromMetaFile(file: string): string {
  return file.replace(/\\/g, '/').replace(/\/?_meta\.ya?ml$/, '');
}
