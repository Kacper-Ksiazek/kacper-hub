import { defineMdastPlugin, type MdastPluginEntry } from 'satteri';

/** Replaces ```mermaid fences with a figure the browser renders after load. */
export function mermaidBlocks(): MdastPluginEntry {
  return (factory) => {
    if (!/```mermaid|~~~mermaid/.test(factory.source)) return null;
    return defineMdastPlugin({
      name: 'hub-mermaid',
      code(node, ctx) {
        if (node.lang !== 'mermaid') return;
        ctx.replaceNode(node, {
          type: 'mermaidDiagram',
          data: {
            hName: 'figure',
            hProperties: { className: ['diagram'], 'data-mermaid': '' },
          },
          children: [
            {
              type: 'mermaidSource',
              data: {
                hName: 'pre',
                hProperties: { className: ['diagram-source'] },
              },
              children: [{ type: 'text', value: node.value }],
            },
          ],
        });
      },
    });
  };
}
