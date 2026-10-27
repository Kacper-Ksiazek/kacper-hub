# Keep URLs and the API contract

Keep `trailingSlash: 'always'`: entry pages are `/<id>/` (`pageUrl`) and the raw note is `/<id>.md` (`markdownUrl`), with absolute `url`, `json`, and `markdown` on each entry summary. `/api/index.json`, `/api/glossary.json`, and `/api/tags.json` keep `schemaVersion: 1`; `/api/entries/<id>.json` is `EntryDetail` and has no `schemaVersion`. Content folders must avoid `RESERVED_TOP_LEVEL` (`api`, `glossary`, `tags`, `pagefind`, `_astro`, `llms.txt`, `llms-full.txt`), and `jsonResponse` / `textResponse` keep `Access-Control-Allow-Origin: *` plus `Cache-Control: public, max-age=300`, and new app work keeps this contract.

## Good

```ts
// astro.config.mjs
trailingSlash: 'always',

// src/lib/content/paths.ts
export function pageUrl(path: string): string {
  return path === '' ? '/' : `/${path}/`;
}
export function markdownUrl(id: string): string {
  return `/${id}.md`;
}

// src/lib/content/constants.ts
export const SCHEMA_VERSION = 1 as const;

// src/lib/content/response.ts
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Cache-Control': 'public, max-age=300',
};
```

## Bad

```ts
trailingSlash: 'never';

export function pageUrl(path: string): string {
  return `/${path}`;
}
export function markdownUrl(id: string): string {
  return `/${id}.md/`;
}

export const SCHEMA_VERSION = 2 as const;

// content folder "api" fails validate:
// "api: top-level folder name is reserved by the app"
headers: { 'Content-Type': 'application/json; charset=utf-8' };
```
