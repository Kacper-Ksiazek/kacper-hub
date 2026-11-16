import { describe, expect, test } from 'vitest';
import { PROSE_WPM, readingMinutes, WORDS_PER_CODE_LINE } from './reading-time';

const words = (count: number) => Array.from({ length: count }, () => 'word').join(' ');

describe('readingMinutes', () => {
  test('is at least one minute', () => {
    expect(readingMinutes('')).toBe(1);
    expect(readingMinutes('A short note.')).toBe(1);
  });

  test('counts prose words and ignores MDX tags', () => {
    expect(readingMinutes(`<Callout kind="warning">\n${words(PROSE_WPM * 3)}\n</Callout>`)).toBe(3);
  });

  test('weights code lines and skips mermaid', () => {
    const codeLines = (PROSE_WPM * 2) / WORDS_PER_CODE_LINE;
    const code = Array.from({ length: codeLines }, () => 'int x = 1;').join('\n');
    const mermaid = `\`\`\`mermaid\nflowchart LR\n${words(PROSE_WPM * 5)}\n\`\`\``;
    expect(readingMinutes(`\`\`\`cpp\n${code}\n\`\`\`\n${mermaid}`)).toBe(2);
  });
});
