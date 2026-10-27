export function uniqueIds(ids: readonly string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const id of ids) {
    if (seen.has(id)) continue;
    seen.add(id);
    out.push(id);
  }
  return out;
}

/** Related ids first, then backlinks, with duplicates removed. */
export function seeAlsoIds(related: readonly string[], backlinks: readonly string[]): string[] {
  return uniqueIds([...related, ...backlinks]);
}
