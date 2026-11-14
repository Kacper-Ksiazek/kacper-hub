export interface TocHeading {
  depth: number;
  slug: string;
  text: string;
}

export interface TocItem {
  slug: string;
  text: string;
  level: 2 | 3;
}

/** A table of contents earns its space only once a note has this many sections. */
export const TOC_MIN_ITEMS = 3;

/** H2 and H3 headings that have a slug, in document order. */
export function tocItems(headings: readonly TocHeading[]): TocItem[] {
  const items: TocItem[] = [];
  for (const heading of headings) {
    if (heading.depth !== 2 && heading.depth !== 3) continue;
    const text = heading.text.trim();
    if (!heading.slug || !text) continue;
    items.push({ slug: heading.slug, text, level: heading.depth });
  }
  return items;
}

/**
 * Index of the section the reader is in: the last heading whose top edge is at or
 * above `offset` pixels from the viewport top. Before the first heading it is -1.
 */
export function activeHeadingIndex(tops: readonly number[], offset: number): number {
  let active = -1;
  for (const [index, top] of tops.entries()) {
    if (top <= offset) active = index;
    else break;
  }
  return active;
}
