export interface FolderNeighbours {
  previous?: string;
  next?: string;
}

/** The entries before and after `id` in its folder's display order. */
export function folderNeighbours(folderEntries: readonly string[], id: string): FolderNeighbours {
  const index = folderEntries.indexOf(id);
  if (index === -1) return {};
  return {
    previous: index > 0 ? folderEntries[index - 1] : undefined,
    next: index < folderEntries.length - 1 ? folderEntries[index + 1] : undefined,
  };
}
