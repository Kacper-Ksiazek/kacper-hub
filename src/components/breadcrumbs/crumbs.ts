import { ancestorPaths, pageUrl, titleFromSegment } from '../../lib/content/paths';

export interface Crumb {
  href: string;
  label: string;
}

/** Ancestor folders for an entry or folder id, outermost first. */
export function folderCrumbs(id: string, titleForPath: (path: string) => string | undefined): Crumb[] {
  return ancestorPaths(id).map((path) => ({
    href: pageUrl(path),
    label: titleForPath(path) ?? titleFromSegment(path),
  }));
}
