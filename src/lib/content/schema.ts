import { z } from 'astro/zod';
import { ENTRY_TYPES, KEBAB_CASE, REFERENCE_KINDS, STATUSES, TOPIC_ICONS } from './constants';

export const referenceSchema = z.object({
  title: z.string().min(1),
  url: z.url(),
  kind: z.enum(REFERENCE_KINDS).default('article'),
});

export const entrySchema = z
  .object({
    title: z.string().min(1).max(40),
    type: z.enum(ENTRY_TYPES),
    description: z.string().min(10).max(200),
    tags: z.array(z.string().regex(KEBAB_CASE, 'tags must be kebab-case')).default([]),
    status: z.enum(STATUSES).default('draft'),
    order: z.number().int().optional(),
    created: z.coerce.date(),
    updated: z.coerce.date().optional(),
    aliases: z.array(z.string().min(1)).default([]),
    references: z.array(referenceSchema).default([]),
    related: z.array(z.string().min(1)).default([]),
  })
  .superRefine((data, ctx) => {
    if (data.aliases.length > 0 && data.type !== 'term') {
      ctx.addIssue({ code: 'custom', path: ['aliases'], message: 'aliases are only allowed on type: term' });
    }
    if (data.updated && data.updated < data.created) {
      ctx.addIssue({ code: 'custom', path: ['updated'], message: 'updated must not be before created' });
    }
  });

export const folderMetaSchema = z.object({
  title: z.string().min(1).max(60),
  description: z.string().max(200).optional(),
  order: z.number().int().optional(),
  icon: z.enum(TOPIC_ICONS).optional(),
});

export type EntryData = z.output<typeof entrySchema>;
export type FolderMetaData = z.output<typeof folderMetaSchema>;
export type Reference = z.output<typeof referenceSchema>;
