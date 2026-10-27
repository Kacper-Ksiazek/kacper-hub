# Component files

A new component uses a kebab-case folder and a matching filename (`src/components/entry-view/entry-view.astro`) and imports the `.astro` file with no `index.ts` barrel. Keep non-trivial props in a sibling `types.ts`, pure logic in a sibling `.ts` with a colocated test, and private children in `components/` inside that folder. A component under about 100 lines with no private children stays one file, and the MDX shells in `src/components/content/` (`Compare.astro`, `Callout.astro`, `Steps.astro`, and the other small block files) stay siblings there. Split a view past about 200 lines, or when a client `<script>` is doing real behavior (an agent guideline; do not add an ESLint `max-lines` rule). `Icon.astro`, `TypeIcon.astro`, `FolderTree.astro`, `EntryCard.astro`, and `SearchDialog.tsx` stay single files. A file the task does not already change stays as it is.

## Good

```astro
---
// src/components/entry-view/entry-view.astro
// src/components/entry-view/entry-view.astro
import type { EntryViewProps } from './types';
import EntryHeader from './components/entry-header.astro';

interface Props extends EntryViewProps {}

const { hub, entry } = Astro.props;
---

<EntryHeader hub={hub} entry={entry} />
```

```astro
---
import EntryView from '../components/entry-view/entry-view.astro';
---

<EntryView hub={hub} entry={entry} />
```

```astro
<!-- src/components/content/Compare.astro stays a sibling shell in this directory -->
<div class="compare">
  <slot />
</div>
```

## Bad

```astro
<!-- src/components/sidebar/sidebar.astro — do not put another behavior script in this file -->
<script>
  const sections = [...document.querySelectorAll('article h2')];
  const jump = document.querySelector('#section-jump');
  // About 80 more lines of section-jump, scroll-spy, and storage behavior
  // do not belong in this file.
  sections.forEach((heading) => {
    jump?.append(heading.textContent ?? '');
  });
</script>
```

```ts
// src/components/entry-view/index.ts
export { default } from './entry-view.astro';
```
