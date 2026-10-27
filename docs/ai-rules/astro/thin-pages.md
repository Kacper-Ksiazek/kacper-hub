# Thin pages

A route calls `loadHub()` and renders a component. `src/pages/[...path].astro` is the pattern: it builds paths from the hub and dispatches `FolderView` or `EntryView`. `index.astro` and `glossary.astro` still aggregate in the page; that is legacy. A new page stays a route plus a component. `getStaticPaths` may read the hub to emit paths; counts, letter groups, and display sorts belong in the component.

## Good

```astro
---
// src/pages/[...path].astro
import EntryView from '../components/EntryView.astro';
import FolderView from '../components/FolderView.astro';
import { loadHub } from '../lib/content/hub';
import { SITE } from '../lib/site';

export async function getStaticPaths() {
  const hub = await loadHub(SITE);
  return [
    ...[...hub.folders.keys()]
      .filter(Boolean)
      .map((path) => ({ params: { path }, props: { kind: 'folder' as const } })),
    ...hub.entries.map((entry) => ({ params: { path: entry.id }, props: { kind: 'entry' as const } })),
  ];
}

interface Props {
  kind: 'folder' | 'entry';
}

const hub = await loadHub(SITE);
const path = Astro.params.path;

if (!path) {
  throw new Error('Missing path');
}

const folder = Astro.props.kind === 'folder' ? hub.folders.get(path) : undefined;
const entry = Astro.props.kind === 'entry' ? hub.byId.get(path) : undefined;

if (!folder && !entry) {
  throw new Error(`Unknown path ${path}`);
}
---

{folder && <FolderView hub={hub} folder={folder} />}
{entry && <EntryView hub={hub} entry={entry} />}
```

## Bad

```astro
---
// src/pages/index.astro — legacy aggregation. A new page does not grow this in the route.
const hub = await loadHub(SITE);

const census = ENTRY_TYPES.map((type) => ({
  type,
  count: hub.entries.filter((entry) => entry.data.type === type).length,
})).filter((item) => item.count > 0);

const recent = [...hub.entries]
  .sort((a, b) => b.updated.getTime() - a.updated.getTime() || a.data.title.localeCompare(b.data.title))
  .slice(0, 6);
---
```
