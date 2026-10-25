import type { Hub, HubEntry } from './hub';
import { ancestorPaths } from './paths';

function sectionFor(entry: HubEntry, hub: Hub): string {
  const top = ancestorPaths(entry.id)[0] ?? entry.folder;
  return hub.folders.get(top)?.title ?? top;
}

export function renderLlmsTxt(hub: Hub): string {
  const groups = new Map<string, HubEntry[]>();
  for (const entry of hub.entries) {
    const section = sectionFor(entry, hub);
    groups.set(section, [...(groups.get(section) ?? []), entry]);
  }

  const lines = [
    `# ${'kacper-learning-hub'}`,
    '',
    '> Static learning notes, glossary terms, cheatsheets, diagrams, and references. One Markdown file per entry.',
    '',
  ];
  for (const [section, entries] of groups) {
    lines.push(`## ${section}`, '');
    for (const entry of entries) {
      lines.push(`- [${entry.data.title}](${entry.summary.markdown}): ${entry.data.description}`);
    }
    lines.push('');
  }
  return lines.join('\n');
}

export function renderLlmsFull(hub: Hub): string {
  return hub.entries
    .map((entry) => `# ${entry.data.title}\n\nSource: ${entry.summary.markdown}\n\n${entry.body}`)
    .join('\n\n---\n\n');
}
