# Client JavaScript

Frontmatter JavaScript runs on the server and is stripped from the page. Zero client JavaScript is the default; static markup such as `Compare.astro` ships none. Shipped JavaScript is a processed `<script>`, or a `client:*` island when the UI is actually interactive. `SearchDialog.tsx` with `client:load` is the existing island; leave static markup as an Astro component. Add `is:inline` only with the reason written beside the script. The head script in `HubLayout.astro` is inline because it sets the theme and sidebar width on `documentElement` before the body is parsed. Existing inline scripts stay until a change already edits that behavior. Pass server data in with `data-*` attributes. A processed script imports what it needs and does not read frontmatter bindings. Shared DOM behavior goes in `src/scripts/`, as `copy-code.ts` and `diagrams.ts` already do.

## Good

```astro
---
// folder-view/list-client.ts — the script imports relativeDay again; it does not read the frontmatter binding.
import { relativeDay } from '../lib/content/dates';
---

<li
  data-title={entry.data.title}
  data-description={entry.data.description}
  data-updated={entry.summary.updated}
>
  <time datetime={entry.summary.updated}>{relativeDay(entry.summary.updated)}</time>
</li>
<script>
  import { relativeDay } from '../lib/content/dates';

  for (const node of document.querySelectorAll<HTMLTimeElement>('.entry-list time')) {
    if (node.dateTime) node.textContent = relativeDay(node.dateTime);
  }

  // Inside that file's sort/filter handler:
  const diff = (a.dataset.updated ?? '').localeCompare(b.dataset.updated ?? '');
  const haystack = `${item.dataset.title ?? ''} ${item.dataset.description ?? ''}`.toLowerCase();
</script>
```

```astro
<!-- entry-view.astro -->
<script>
  import '../scripts/copy-code';
</script>
{hasMermaid && <script>
  import '../scripts/diagrams';
</script>}
```

```astro
<!-- sidebar.astro -->
<SearchDialog client:load />
```

## Bad

```astro
---
const types = ['note', 'term', 'diagram', 'resource', 'cheatsheet'];
---

<TypeFilter client:load />
<script is:inline>
  const selected = new Set(types);
  // Another ~80 lines of filter, tree, or resize behavior inside sidebar.astro.
</script>
```
