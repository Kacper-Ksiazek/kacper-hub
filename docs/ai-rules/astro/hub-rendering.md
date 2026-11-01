# Hub rendering

Pages and the JSON and text endpoints call `loadHub()` from `src/lib/content/hub.ts`. `getCollection('hub')` stays inside that function. The collection stays the content-layer definition in `src/content.config.ts` (`loader: glob`, ids from `generateId`). Leave `legacy.collectionsBackwardsCompat` unset. MDX components stay the `contentBlocks` map on `src/components/entry-view/entry-view.astro`, passed to `<Content components={contentBlocks} />` after `render()` from `astro:content`. Markdown plugins stay `mdastPlugins` on `processor: satteri(...)` in `astro.config.mjs`. Schemas import `z` from `astro/zod`.

Keep `Astro.glob()`, `entry.slug`, `entry.render()`, `z` from `astro:content`, and `ViewTransitions` out of new code. `Astro.glob()` was removed in Astro 6. Calling `entry.render()` logs an error in Astro 7; render with `render(entry)` from `astro:content`. The `slug` property is no longer added to entries; use `entry.id`. Both leftovers are marked for removal in Astro 8. Do not add `ClientRouter` either. Do not add remark or rehype plugins, and do not switch the markdown processor off Sätteri.

Close every tag in an `.astro` file in the source. Astro 7 defaults `compressHTML` to `'jsx'`, which removes whitespace and line breaks around elements and collapses multi-line text, so a space that must remain is written `{" "}`.

## Good

```ts
// src/pages/api/index.json.ts
export const GET: APIRoute = async () => jsonResponse((await loadHub(SITE)).index);
```

```astro
---
// entry-view.astro
import { render } from 'astro:content';
import Callout from './content/Callout.astro';
import Compare from './content/Compare.astro';
import Figure from './content/Figure.astro';
import Pair from './content/Pair.astro';
import Reveal from './content/Reveal.astro';
import Sample from './content/Sample.astro';
import Side from './content/Side.astro';
import Step from './content/Step.astro';
import Steps from './content/Steps.astro';
import Tab from './content/Tab.astro';
import Tabs from './content/Tabs.astro';

const { Content } = await render(entry.entry);
const contentBlocks = { Callout, Compare, Side, Steps, Step, Tabs, Tab, Reveal, Figure, Pair, Sample };
const isMdx = entry.entry.filePath?.endsWith('.mdx') ?? false;
---

<div class="prose">{isMdx ? <Content components={contentBlocks} /> : <Content />}</div>
```

```js
// astro.config.mjs
markdown: {
  processor: satteri({
    mdastPlugins: [wikiLinks({ contentDir, strict: true }), mermaidBlocks()],
  }),
},
```

```ts
import { z } from 'astro/zod';
```

## Bad

```astro
---
import { getCollection, z } from 'astro:content';
import { ViewTransitions } from 'astro:transitions';

const pages = await Astro.glob('../content/**/*.mdx');
const entry = (await getCollection('hub')).find((item) => item.slug === Astro.params.path);
const { Content } = await entry.render();
---

<ViewTransitions />
<Content />
```

```js
export default defineConfig({
  legacy: { collectionsBackwardsCompat: true },
  markdown: {
    remarkPlugins: [wikiLinks],
    rehypePlugins: [mermaidBlocks],
  },
});
```
