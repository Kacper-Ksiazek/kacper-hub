import { describe, expect, test } from 'vitest';
import { buildLinkGraph, createResolver, extractWikiLinks } from './links';

const entries = [
  { id: 'web/xss', title: 'Cross-site scripting', type: 'note' as const },
  { id: 'web/csp', title: 'Content Security Policy', type: 'note' as const },
  { id: 'glossary/xss', title: 'XSS', type: 'term' as const },
];

describe('extractWikiLinks', () => {
  test('ignores links inside code and keeps an optional label', () => {
    const links = extractWikiLinks(
      'See [[web/xss|XSS]] and `[[csp]]`.\n\n```ts\nconst x = "[[xss]]";\n```\n',
    );
    expect(links).toEqual([{ target: 'web/xss', label: 'XSS', raw: '[[web/xss|XSS]]' }]);
  });
});

describe('createResolver', () => {
  const resolve = createResolver(entries);

  test('resolves a full id and a unique file name', () => {
    expect(resolve('web/csp').ok && resolve('web/csp')).toMatchObject({ entry: { id: 'web/csp' } });
    expect(resolve('csp').ok && resolve('csp')).toMatchObject({ entry: { id: 'web/csp' } });
  });

  test('reports missing and ambiguous targets', () => {
    expect(resolve('nope')).toMatchObject({ ok: false, reason: 'missing' });
    expect(resolve('xss')).toMatchObject({
      ok: false,
      reason: 'ambiguous',
      candidates: ['web/xss', 'glossary/xss'],
    });
  });
});

describe('buildLinkGraph', () => {
  test('records outgoing links, backlinks, and resolved related ids', () => {
    const graph = buildLinkGraph([
      { ...entries[0]!, body: 'Mitigate with [[csp]].', related: ['glossary/xss'] },
      { ...entries[1]!, body: 'Stops [[web/xss]].', related: [] },
      { ...entries[2]!, body: 'See [[missing]].', related: [] },
    ]);

    expect(graph.outgoing.get('web/xss')).toEqual(['web/csp']);
    expect(graph.backlinks.get('web/xss')).toEqual(['web/csp']);
    expect(graph.related.get('web/xss')).toEqual(['glossary/xss']);
    expect(graph.errors).toEqual(['glossary/xss: [[missing]] does not match any entry']);
  });
});
