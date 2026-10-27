# Where logic lives

Content schema, the folder tree, link resolution, the hub loader, and API shapes live in `src/lib/content/` (for example `schema.ts`, `tree.ts`, `links.ts`, `hub.ts`, `api-types.ts`). MDAST plugins live in `src/lib/markdown/` (`wiki-links.ts`, `mermaid.ts`), theme helpers in `src/lib/theme/` (`css-vars.ts`, `mermaid.ts`), and shared client DOM lives in `src/scripts/` (`copy-code.ts`, `diagrams.ts`). Logic that only one component needs is a sibling module, `src/components/entry-view/related.ts` next to `entry-view.astro` (that folder is the target shape for new files); the frontmatter imports it and passes the result into the template, and a new domain rule stays out of the frontmatter fence.

## Good

```ts
// src/pages/index.astro — shared content helpers stay in src/lib/content/
import { relativeDay } from '../lib/content/dates';
import { loadHub, type HubEntry } from '../lib/content/hub';

// src/scripts/diagrams.ts — shared client DOM; theme helpers stay in src/lib/theme/
import { darkMermaidThemeVariables, lightMermaidThemeVariables } from '../lib/theme/mermaid';

// New file. src/components/entry-view/ is the target shape and is not in the repo yet.
// src/components/entry-view/related.ts next to entry-view.astro
import type { HubEntry } from '../../lib/content/hub';

export function seeAlsoIds(entry: HubEntry): string[] {
  const seen = new Set<string>();
  const ids: string[] = [];
  for (const id of [...entry.detail.related, ...entry.detail.backlinks]) {
    if (seen.has(id)) continue;
    seen.add(id);
    ids.push(id);
  }
  return ids;
}

// src/components/entry-view/entry-view.astro — import the sibling and pass data through
import { seeAlsoIds } from './related';
const seeAlso = seeAlsoIds(entry);
```

## Bad

```astro
---
// src/components/entry-view/entry-view.astro
const seeAlso = [...entry.detail.related, ...entry.detail.backlinks].filter(
  (id, index, ids) => ids.indexOf(id) === index,
);
---
```
