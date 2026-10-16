import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { entrySchema } from './lib/content/schema';
import { idFromFile } from './lib/content/paths';

export const collections = {
  hub: defineCollection({
    loader: glob({
      pattern: '**/*.{md,mdx}',
      base: './content',
      generateId: ({ entry }) => idFromFile(entry),
    }),
    schema: entrySchema,
  }),
};
