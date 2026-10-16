import { parse } from 'yaml';

const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;

export interface ParsedFile {
  data: Record<string, unknown>;
  body: string;
  hasFrontmatter: boolean;
}

export function splitFrontmatter(source: string): ParsedFile {
  const match = FRONTMATTER.exec(source);
  if (!match) return { data: {}, body: source, hasFrontmatter: false };
  const data = parse(match[1]!) ?? {};
  return {
    data: typeof data === 'object' && !Array.isArray(data) ? (data as Record<string, unknown>) : {},
    body: source.slice(match[0].length),
    hasFrontmatter: true,
  };
}
