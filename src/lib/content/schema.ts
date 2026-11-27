import { z } from 'astro/zod';
import { ENTRY_TYPES, KEBAB_CASE, REFERENCE_KINDS, TOPIC_ICONS } from './constants';

export const referenceSchema = z.object({
  title: z.string().min(1),
  url: z.url(),
  kind: z.enum(REFERENCE_KINDS).default('article'),
});

/** The pull request a case study is built on, pinned to one commit so links stay stable. */
export const caseStudySourceSchema = z.object({
  repo: z.url(),
  pullRequest: z.url(),
  commit: z.string().regex(/^[0-9a-f]{7,40}$/, 'commit must be a 7 to 40 character hex SHA'),
});

export const entrySchema = z
  .object({
    title: z.string().min(1).max(40),
    type: z.enum(ENTRY_TYPES),
    description: z.string().min(10).max(200),
    tags: z.array(z.string().regex(KEBAB_CASE, 'tags must be kebab-case')).default([]),
    order: z.number().int().optional(),
    created: z.coerce.date(),
    updated: z.coerce.date().optional(),
    references: z.array(referenceSchema).default([]),
    related: z.array(z.string().min(1)).default([]),
    source: caseStudySourceSchema.optional(),
  })
  .superRefine((data, ctx) => {
    if (data.updated && data.updated < data.created) {
      ctx.addIssue({ code: 'custom', path: ['updated'], message: 'updated must not be before created' });
    }

    if (data.type === 'case-study' && !data.source) {
      ctx.addIssue({ code: 'custom', path: ['source'], message: 'a case study needs a source pull request' });
    }

    if (data.type !== 'case-study' && data.source) {
      ctx.addIssue({ code: 'custom', path: ['source'], message: 'only a case study has a source' });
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
export type CaseStudySource = z.output<typeof caseStudySourceSchema>;
