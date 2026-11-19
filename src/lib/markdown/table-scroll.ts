import { defineMdastPlugin, type MdastPluginEntry } from 'satteri';

/** Wraps every table in a scroll container so wide tables scroll on their own and narrow ones stay full width. */
export function tableScroll(): MdastPluginEntry {
  return (factory) => {
    if (!factory.source.includes('|')) return null;
    return defineMdastPlugin({
      name: 'hub-table-scroll',
      table(node, ctx) {
        if ((node.data as { hubWrapped?: boolean } | undefined)?.hubWrapped) return;
        ctx.replaceNode(node, {
          type: 'tableScroll',
          data: { hName: 'div', hProperties: { className: ['table-scroll'] } },
          children: [{ ...node, data: { ...node.data, hubWrapped: true } }],
        });
      },
    });
  };
}
