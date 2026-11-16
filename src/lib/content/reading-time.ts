/** Prose words per minute for a technical note. */
export const PROSE_WPM = 200;
/** Code is read slower than prose, so each code line counts as this many words. */
export const WORDS_PER_CODE_LINE = 4;

const FENCE = /^(```|~~~)/;

/** Whole minutes to read a note body, at least 1. Mermaid fences are skipped. */
export function readingMinutes(body: string): number {
  let words = 0;
  let fence: { marker: string; mermaid: boolean } | null = null;

  for (const line of body.split('\n')) {
    const trimmed = line.trim();
    const match = FENCE.exec(trimmed);
    if (match) {
      if (!fence) {
        fence = { marker: match[1], mermaid: trimmed.slice(3).trim().startsWith('mermaid') };
        continue;
      }
      if (trimmed.startsWith(fence.marker)) {
        fence = null;
        continue;
      }
    }
    if (fence) {
      if (!fence.mermaid && trimmed) words += WORDS_PER_CODE_LINE;
      continue;
    }
    const text = trimmed.replace(/<[^>]+>/g, ' ');
    words += text.split(/\s+/).filter(Boolean).length;
  }

  return Math.max(1, Math.round(words / PROSE_WPM));
}
