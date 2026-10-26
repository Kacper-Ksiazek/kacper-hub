export function groupByLetter<T extends { title: string }>(items: readonly T[]): [string, T[]][] {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const letter = item.title[0]?.toUpperCase() ?? '#';
    const existing = groups.get(letter) ?? [];
    existing.push(item);
    groups.set(letter, existing);
  }
  return [...groups.entries()];
}
