# Project folders

Astro reserves `src/pages` for routes. This repo also uses `src/components`, `src/layouts`, `src/lib`, `src/scripts`, and `src/styles`; those are conventions, and Astro does not require a folder per component. Keep the MDX block shells grouped in `src/components/content`. Leave `src/fetch.ts` unused: Astro 7 loads that filename as the fetch entrypoint (`fetchFile` defaults to `'fetch'`).

## Good

```text
src/pages/[...path].astro
src/components/content/Compare.astro
src/layouts/HubLayout.astro
src/lib/content/hub.ts
src/scripts/copy-code.ts
src/styles/global.css
```

## Bad

```ts
// src/fetch.ts — Astro 7 treats this file as the request pipeline.
export async function loadHub() {}
```

```text
src/components/Compare.astro
```
