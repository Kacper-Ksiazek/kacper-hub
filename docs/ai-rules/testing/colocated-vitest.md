# Colocate Vitest files

Put each `*.test.ts` next to the module it tests, the way `src/lib/content/dates.test.ts` sits beside `dates.ts`, and run `bun test`. Vitest includes `src/**/*.test.ts` and `scripts/**/*.test.ts`, so keep the `*.test.ts` name. Do not add a `test/` root or a `src/test/` folder.

## Good

```ts
// src/lib/content/dates.test.ts
import { relativeDay } from './dates';
```

## Bad

```ts
// test/dates.test.ts, a separate root outside the Vitest include
import { relativeDay } from '../src/lib/content/dates';
```
