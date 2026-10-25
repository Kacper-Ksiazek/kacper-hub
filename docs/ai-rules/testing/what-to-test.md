# What to test

When you add or change a pure function that branches or formats, test it: path helpers, dates, link resolution, schema checks, and an extracted UI helper with real behavior (a sibling such as `sidebar-filters.ts`, or `src/components/entry-view/related.test.ts` beside `related.ts` once that module exists). Do not require a test for static markup, and do not add a test that only asserts a constant string. Do not add Playwright, `experimental_AstroContainer`, or a browser component test runner, and do not change `vitest.config.ts` unless the task is explicitly about rendering `.astro`.

## Good

```ts
// src/lib/content/dates.test.ts
import { describe, expect, test } from 'vitest';
import { relativeDay } from './dates';

const now = new Date('2026-10-17T22:00:00');

describe('relativeDay', () => {
  test('names today and yesterday', () => {
    expect(relativeDay('2026-10-17', now)).toBe('today');
    expect(relativeDay('2026-10-16', now)).toBe('yesterday');
  });
});
```

## Bad

```ts
import { expect, test } from 'vitest';
import { ENTRY_TYPE_LABELS } from './constants';

test('note label', () => {
  expect(ENTRY_TYPE_LABELS.note).toBe('Note');
});
```
