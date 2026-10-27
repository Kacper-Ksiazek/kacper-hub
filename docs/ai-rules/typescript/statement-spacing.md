# Statement spacing

Frontmatter and TypeScript that do more than one thing keep a blank line between the setup, the guard, and the next step. A guard that throws uses braces. Indent stays two spaces, which is what Prettier already does. Prettier will not insert these blank lines, and this repo does not add a plugin to force them. The example in `docs/ai-rules/astro/thin-pages.md` is the shape to copy.

## Good

```ts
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
```

## Bad

```ts
const hub = await loadHub(SITE);
const path = Astro.params.path;
if (!path) throw new Error('Missing path');
const folder = Astro.props.kind === 'folder' ? hub.folders.get(path) : undefined;
const entry = Astro.props.kind === 'entry' ? hub.byId.get(path) : undefined;
if (!folder && !entry) throw new Error(`Unknown path ${path}`);
```
