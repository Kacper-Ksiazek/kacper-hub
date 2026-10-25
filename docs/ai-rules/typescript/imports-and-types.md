# Imports and types

TypeScript and Astro import a local `.ts` module with a relative path and no extension (`from './dates'`, `from '../lib/content/hub'`). An Astro component import keeps the `.astro` suffix (`from '../layouts/HubLayout.astro'`). `astro.config.mjs` already keeps a `.ts` suffix on its local imports; `.ts` and `.astro` files omit that `.ts` suffix, and this ruleset adds no `@/` path alias. Types use `import type` or an inline `type` modifier, content-collection Zod is `import { z } from 'astro/zod'` in `src/lib/content/schema.ts`, and `tsconfig.json` extends `astro/tsconfigs/strict` (`strict: true`, and `verbatimModuleSyntax: true` from `astro/tsconfigs/base.json`); leave both enabled.

## Good

```ts
// src/lib/content/schema.ts
import { z } from 'astro/zod';
import { ENTRY_TYPES, KEBAB_CASE, REFERENCE_KINDS, STATUSES, TOPIC_ICONS } from './constants';

// src/content.config.ts — collection API from astro:content; the Zod schema stays local
import { defineCollection } from 'astro:content';
import { entrySchema } from './lib/content/schema';

// src/lib/content/links.ts
import type { EntryType } from './constants';
import { basename } from './paths';

// src/pages/index.astro
import { loadHub, type HubEntry } from '../lib/content/hub';
import HubLayout from '../layouts/HubLayout.astro';
```

## Bad

```ts
import { relativeDay } from '@/lib/content/dates';
import { formatDate } from './dates.ts';
import { HubEntry } from '../lib/content/hub';
import HubLayout from '../layouts/HubLayout';
import { z } from 'astro:content';

// tsconfig.json — leave the Astro strict preset intact:
// "strict": false
// "verbatimModuleSyntax": false
// "paths": { "@/*": ["src/*"] }
```
