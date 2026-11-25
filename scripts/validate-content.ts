import { readFileSync } from 'node:fs';
import { lintContentBlocks } from '../src/lib/content/blocks';
import type { EntryType } from '../src/lib/content/constants';
import { entrySchema, folderMetaSchema } from '../src/lib/content/schema';
import { listContentFiles } from '../src/lib/content/fs-index';
import { splitFrontmatter } from '../src/lib/content/frontmatter';
import { buildLinkGraph } from '../src/lib/content/links';
import { folderFromMetaFile, idFromFile } from '../src/lib/content/paths';
import { readQuizFor } from '../src/lib/content/quiz';
import { buildTree } from '../src/lib/content/tree';
import { parse } from 'yaml';

const contentDir = new URL('../content/', import.meta.url);
const { entries, metas } = listContentFiles(contentDir.pathname);

const errors: string[] = [];
const linkInputs: {
  id: string;
  title: string;
  type: EntryType;
  body: string;
  related: string[];
}[] = [];

for (const file of entries) {
  const source = readFileSync(file.absolutePath, 'utf8');
  const { data, body, hasFrontmatter } = splitFrontmatter(source);
  if (!hasFrontmatter) {
    errors.push(`${file.file}: missing frontmatter`);
    continue;
  }
  errors.push(...lintContentBlocks(file.file, body));
  const parsed = entrySchema.safeParse(data);
  if (!parsed.success) {
    for (const issue of parsed.error.issues)
      errors.push(`${file.file}: ${issue.path.join('.') || 'frontmatter'} ${issue.message}`);
    continue;
  }
  if (parsed.data.type === 'quiz') {
    errors.push(...readQuizFor(file.absolutePath, file.file.replace(/\.mdx?$/, '.quiz.json')).errors);
  }
  linkInputs.push({
    id: idFromFile(file.file),
    title: parsed.data.title,
    type: parsed.data.type,
    body,
    related: parsed.data.related,
  });
}

const folderMetas = metas.flatMap((file) => {
  const parsed = folderMetaSchema.safeParse(parse(readFileSync(file.absolutePath, 'utf8')));
  if (!parsed.success) {
    for (const issue of parsed.error.issues) errors.push(`${file.file}: ${issue.message}`);
    return [];
  }
  return [{ path: folderFromMetaFile(file.file), ...parsed.data }];
});

errors.push(...buildTree(linkInputs, folderMetas).errors);
errors.push(...buildLinkGraph(linkInputs).errors);

if (errors.length > 0) {
  console.error(errors.map((error) => `- ${error}`).join('\n'));
  process.exit(1);
}

console.log(`Validated ${linkInputs.length} entries in ${folderMetas.length} folders.`);
