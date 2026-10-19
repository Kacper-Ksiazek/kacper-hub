import { fileURLToPath } from 'node:url';
import { relative } from 'node:path';
import { defineMdastPlugin, type MdastPluginEntry } from 'satteri';
import { readLinkIndex } from '../content/fs-index';
import { WIKI_LINK, createResolver, describeResolutionError } from '../content/links';
import { pageUrl } from '../content/paths';

interface WikiLinkOptions {
  contentDir: string;
  /** Throw on unresolved links instead of rendering them as broken. */
  strict: boolean;
}

/**
 * Turns `[[target]]` / `[[target|label]]` into links to hub entries.
 * Labels must be plain text; inline markup inside `[[...]]` is not supported.
 */
export function wikiLinks({ contentDir, strict }: WikiLinkOptions): MdastPluginEntry {
  return (factory) => {
    if (!factory.source.includes('[[')) return null;
    const resolve = createResolver(readLinkIndex(contentDir));
    const source = factory.fileURL ? relative(process.cwd(), fileURLToPath(factory.fileURL)) : '<markdown>';

    return defineMdastPlugin({
      name: 'hub-wiki-links',
      text(node, ctx) {
        if (!node.value.includes('[[')) return;
        const parts: Parameters<typeof ctx.replaceNode>[1] = [];
        let cursor = 0;
        for (const match of node.value.matchAll(WIKI_LINK)) {
          const [raw, target, label] = match;
          const index = match.index;
          if (index > cursor) parts.push({ type: 'text', value: node.value.slice(cursor, index) });
          cursor = index + raw.length;

          const resolution = resolve(target!);
          if (!resolution.ok) {
            const message = describeResolutionError(source, target!, resolution);
            if (strict) throw new Error(message);
            console.warn(`[wiki-links] ${message}`);
            parts.push({
              type: 'wikiLinkBroken',
              data: {
                hName: 'span',
                hProperties: { className: ['wiki-link', 'wiki-link--broken'], title: message },
              },
              children: [{ type: 'text', value: label ?? target! }],
            });
            continue;
          }

          parts.push({
            type: 'link',
            url: pageUrl(resolution.entry.id),
            children: [{ type: 'text', value: label?.trim() || resolution.entry.title }],
            data: {
              hProperties: {
                className: ['wiki-link'],
                'data-entry-type': resolution.entry.type,
                'data-title': resolution.entry.title,
                'data-description': resolution.entry.description ?? '',
              },
            },
          });
        }
        if (cursor === 0) return;
        if (cursor < node.value.length) parts.push({ type: 'text', value: node.value.slice(cursor) });
        ctx.replaceNode(node, parts);
      },
    });
  };
}
