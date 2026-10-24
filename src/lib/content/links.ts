import type { EntryType } from './constants';
import { basename } from './paths';

export const WIKI_LINK = /\[\[([^\[\]|]+?)(?:\|([^\[\]]+?))?\]\]/g;

export interface WikiLink {
  target: string;
  label?: string;
  raw: string;
}

export interface LinkableEntry {
  id: string;
  title: string;
  type: EntryType;
  description?: string;
}

export type Resolution =
  { ok: true; entry: LinkableEntry } | { ok: false; reason: 'missing' | 'ambiguous'; candidates: string[] };

export type Resolver = (target: string) => Resolution;

const FENCED_CODE = /^(```|~~~)[^\n]*\n[\s\S]*?^\1[ \t]*$/gm;
const INLINE_CODE = /`[^`\n]*`/g;

/** Prose with fenced and inline code removed. A fence that stays open is kept. */
export function stripCodeSpans(markdown: string): string {
  return markdown.replace(FENCED_CODE, '').replace(INLINE_CODE, '');
}

/** Wiki-links in a markdown body, ignoring fenced and inline code. */
export function extractWikiLinks(markdown: string): WikiLink[] {
  const prose = stripCodeSpans(markdown);
  return [...prose.matchAll(WIKI_LINK)].map((match) => ({
    target: match[1]!.trim(),
    label: match[2]?.trim(),
    raw: match[0],
  }));
}

/**
 * Resolves `[[full/entry/id]]` exactly, or `[[name]]` when exactly one entry has that file name.
 */
export function createResolver(entries: readonly LinkableEntry[]): Resolver {
  const byId = new Map(entries.map((entry) => [entry.id, entry]));
  const byName = new Map<string, LinkableEntry[]>();
  for (const entry of entries) {
    const name = basename(entry.id);
    byName.set(name, [...(byName.get(name) ?? []), entry]);
  }

  return (rawTarget) => {
    const target = rawTarget.trim().replace(/^\/+|\/+$/g, '');
    const exact = byId.get(target);
    if (exact) return { ok: true, entry: exact };
    if (target.includes('/')) return { ok: false, reason: 'missing', candidates: [] };
    const matches = byName.get(target) ?? [];
    if (matches.length === 1) return { ok: true, entry: matches[0]! };
    return {
      ok: false,
      reason: matches.length === 0 ? 'missing' : 'ambiguous',
      candidates: matches.map((entry) => entry.id),
    };
  };
}

export function describeResolutionError(source: string, link: string, resolution: Resolution): string {
  if (resolution.ok) return '';
  return resolution.reason === 'missing'
    ? `${source}: [[${link}]] does not match any entry`
    : `${source}: [[${link}]] is ambiguous, use one of: ${resolution.candidates.join(', ')}`;
}

export interface GraphEntryInput extends LinkableEntry {
  body: string;
  related: readonly string[];
}

export interface LinkGraph {
  outgoing: Map<string, string[]>;
  backlinks: Map<string, string[]>;
  related: Map<string, string[]>;
  errors: string[];
}

export function buildLinkGraph(entries: readonly GraphEntryInput[]): LinkGraph {
  const resolve = createResolver(entries);
  const outgoing = new Map<string, string[]>();
  const backlinks = new Map<string, string[]>(entries.map((entry) => [entry.id, []]));
  const related = new Map<string, string[]>();
  const errors: string[] = [];

  for (const entry of entries) {
    const targets = new Set<string>();
    for (const link of extractWikiLinks(entry.body)) {
      const resolution = resolve(link.target);
      if (!resolution.ok) {
        errors.push(describeResolutionError(entry.id, link.target, resolution));
        continue;
      }
      if (resolution.entry.id !== entry.id) targets.add(resolution.entry.id);
    }
    outgoing.set(entry.id, [...targets].sort());
    for (const target of targets) backlinks.get(target)!.push(entry.id);

    const relatedIds: string[] = [];
    for (const ref of entry.related) {
      const resolution = resolve(ref);
      if (!resolution.ok) {
        errors.push(describeResolutionError(`${entry.id} (related)`, ref, resolution));
        continue;
      }
      relatedIds.push(resolution.entry.id);
    }
    related.set(entry.id, relatedIds);
  }

  for (const list of backlinks.values()) list.sort();
  return { outgoing, backlinks, related, errors };
}
