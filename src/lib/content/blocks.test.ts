import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { mdxToJs } from 'satteri';
import { describe, expect, test } from 'vitest';
import { mermaidBlocks } from '../markdown/mermaid';
import { wikiLinks } from '../markdown/wiki-links';
import { lintContentBlocks } from './blocks';
import { listContentFiles } from './fs-index';
import { splitFrontmatter } from './frontmatter';

const contentDir = fileURLToPath(new URL('../../../content/', import.meta.url));

const compare = `<Compare>
  <Side title="Save a component">
  Metro rebuilds the bundle.
  </Side>
  <Side title="Change a native library">
  Xcode builds a new binary.
  </Side>
</Compare>`;

describe('lintContentBlocks', () => {
  test('accepts the catalog and ignores fenced JSX', () => {
    const body = `${compare}

<Callout tone="warning" title="Watch">
The fallback watcher is slower.
</Callout>

<Steps>
  <Step title="Watchman reports the path">It does not parse JavaScript.</Step>
  <Step title="Metro rebuilds">Fast Refresh keeps state when it can.</Step>
</Steps>

<Tabs>
  <Tab title="React Native">Extend the React Native config.</Tab>
  <Tab title="Expo">Extend the Expo config.</Tab>
</Tabs>

<Reveal title="Which tool installs a pod?">
CocoaPods.
</Reveal>

\`\`\`tsx
import { View } from "react-native";
export default function Screen() {
  return <View style={{ flex: 1 }} client:load />;
}
\`\`\`
`;
    expect(lintContentBlocks('notes/clocks.mdx', body)).toEqual([]);
  });

  test('rejects a broken catalog, layout props, and imports outside code', () => {
    const errors = lintContentBlocks(
      'notes/clocks.mdx',
      `<Compare>
  <Side>Only one, and it has no title.</Side>
</Compare>
<Box />
import { View } from "react-native";
<Callout class="x" tone="loud" client:load>No.</Callout>
<div>layout</div>
`,
    );
    expect(errors).toEqual([
      'notes/clocks.mdx: content files cannot import',
      'notes/clocks.mdx: <Side> needs title',
      'notes/clocks.mdx: <Compare> needs 2 or 3 <Side> blocks',
      'notes/clocks.mdx: <Box> is not a content block',
      'notes/clocks.mdx: content files cannot set class, style, or client:',
      'notes/clocks.mdx: <Callout> tone must be advice, warning, or fact',
      'notes/clocks.mdx: <div> is not allowed in content',
    ]);
  });

  test('rejects an unknown Side icon', () => {
    expect(
      lintContentBlocks(
        'notes/clocks.mdx',
        `<Compare>
  <Side title="One" icon="NotAnIcon">Body.</Side>
  <Side title="Two">Body.</Side>
</Compare>`,
      ),
    ).toEqual(['notes/clocks.mdx: <Side> icon must be a hub icon name from Icon.astro']);
  });

  test('rejects catalog tags in a markdown file', () => {
    expect(lintContentBlocks('notes/clocks.md', '<Callout tone="advice">A consequence.</Callout>')).toEqual([
      'notes/clocks.md: <Callout> belongs in an .mdx file',
    ]);
  });

  test('accepts the notes already in content/', () => {
    const failures = listContentFiles(contentDir).entries.flatMap((file) => {
      const source = readFileSync(file.absolutePath, 'utf8');
      return lintContentBlocks(file.file, splitFrontmatter(source).body);
    });
    expect(failures).toEqual([]);
  });
});

describe('mdx blocks', () => {
  const plugins = [wikiLinks({ contentDir, strict: true }), mermaidBlocks()];

  test('resolves a block, a wiki-link inside it, and a mermaid fence', async () => {
    const { code } = await mdxToJs(
      `<Callout tone="advice">See [[compare]].</Callout>\n\n\`\`\`mermaid\nflowchart LR\n  a --> b\n\`\`\`\n`,
      {
        jsxImportSource: 'astro',
        mdastPlugins: plugins,
        fileURL: pathToFileURL(`${contentDir}/kacper-hub/callout.mdx`),
      },
    );
    expect(code).toContain('const { Callout } = _components;');
    expect(code).toContain('href: "/kacper-hub/compare/"');
    expect(code).toContain('data-mermaid');
  });

  test('a missing wiki-link fails the compile', async () => {
    let message = '';
    try {
      await mdxToJs('[[missing-block-target]]\n', {
        jsxImportSource: 'astro',
        mdastPlugins: plugins,
        fileURL: pathToFileURL(`${contentDir}/kacper-hub/callout.mdx`),
      });
    } catch (error) {
      message = error instanceof Error ? error.message : String(error);
    }
    expect(message).toContain('does not match any entry');
  });
});
