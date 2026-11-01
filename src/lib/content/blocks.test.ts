import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { mdxToJs } from 'satteri';
import { describe, expect, test } from 'vitest';
import { mermaidBlocks } from '../markdown/mermaid';
import { wikiLinks } from '../markdown/wiki-links';
import {
  FIGURE_CUE_CLASSES,
  FIGURE_FILL_CLASSES,
  FIGURE_MOTION_CLASSES,
  FIGURE_STROKE_CLASSES,
  lintContentBlocks,
} from './blocks';
import { listContentFiles } from './fs-index';
import { splitFrontmatter } from './frontmatter';

const contentDir = fileURLToPath(new URL('../../../content/', import.meta.url));

function tsxFence(code: string): string {
  return '```tsx\n' + code.trim() + '\n```\n';
}

const rose = `<Figure caption="Rose">
  <svg viewBox="0 0 320 140" role="img" aria-label="Rose circle">
    <circle class="fig-rose fig-pulse" cx="160" cy="70" r="22" />
  </svg>
</Figure>`;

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

  test('accepts a finger label that rides with one motion group', () => {
    const body = `<Figure caption="Finger 1 drags the block.">
  <svg viewBox="0 0 320 140" role="img" aria-label="Finger 1 drags a block">
    <rect class="fig-stroke-line" x="24" y="48" width="272" height="44" rx="22" stroke-width="3" />
    <g class="fig-slide">
      <rect class="fig-rose" x="32" y="56" width="36" height="28" rx="14" />
      <circle class="fig-ink" cx="50" cy="34" r="9" />
      <text class="fig-ink" x="64" y="38" text-anchor="start">Press 1</text>
    </g>
  </svg>
</Figure>`;
    expect(lintContentBlocks('notes/clocks.mdx', body)).toEqual([]);
  });

  test('rejects a figure label that is a sentence', () => {
    expect(
      lintContentBlocks(
        'notes/clocks.mdx',
        `<Figure caption="Finger">
  <svg viewBox="0 0 320 140" role="img" aria-label="Finger">
    <circle class="fig-ink" cx="50" cy="34" r="9" />
    <text class="fig-paper" x="50" y="38">The finger presses the circle</text>
  </svg>
</Figure>`,
      ),
    ).toEqual(['notes/clocks.mdx: <text> label must be at most 16 letters, digits, or spaces']);
  });

  test('accepts a figure whose shapes use color classes', () => {
    const body = `<Figure caption="A rose block settles on the track.">
  <svg viewBox="0 0 320 140" role="img" aria-label="Rose block springs into place">
    <rect class="fig-stroke-line" x="24" y="48" width="272" height="44" rx="22" stroke-width="3" />
    <g class="fig-ink">
      <rect x="40" y="60" width="16" height="16"></rect>
    </g>
    <circle class="fig-rose fig-pulse" cx="160" cy="70" r="18" />
  </svg>
</Figure>`;
    expect(lintContentBlocks('notes/clocks.mdx', body)).toEqual([]);
  });

  test('rejects a figure that leaves the token palette', () => {
    const errors = lintContentBlocks(
      'notes/clocks.mdx',
      `<svg viewBox="0 0 10 10" role="img" aria-label="Loose"></svg>
<Figure class="wide">
  <svg viewBox="0 0 10 10" role="img" aria-label="Swatch">
    <rect width="10" height="10" fill="#9f1239" onclick="void 0" />
    <circle class="fig-spring fig-slide" cx="4" cy="4" r="2" />
    <path class="spin" d="M0 0 L1 1" />
  </svg>
  <p>caption</p>
</Figure>`,
    );
    expect(errors).toEqual([
      'notes/clocks.mdx: <svg> belongs inside <Figure>',
      'notes/clocks.mdx: <svg> needs a shape',
      'notes/clocks.mdx: content files cannot set class, style, or client:',
      'notes/clocks.mdx: <rect> cannot set fill. Use a figure color class',
      'notes/clocks.mdx: <rect> cannot set an event handler',
      'notes/clocks.mdx: <rect> needs a color class',
      'notes/clocks.mdx: <circle> can set only one motion class',
      'notes/clocks.mdx: <circle> needs a color class',
      'notes/clocks.mdx: <path> class "spin" is not a figure class',
      'notes/clocks.mdx: <path> needs a color class',
      'notes/clocks.mdx: <p> is not allowed inside <Figure>',
      'notes/clocks.mdx: <Figure> can only contain <svg>',
    ]);
  });

  test('figure color classes exist in Figure.astro', () => {
    const source = readFileSync(new URL('../../components/content/Figure.astro', import.meta.url), 'utf8');
    for (const name of [
      ...FIGURE_FILL_CLASSES,
      ...FIGURE_STROKE_CLASSES,
      ...FIGURE_MOTION_CLASSES,
      ...FIGURE_CUE_CLASSES,
    ]) {
      expect(source).toContain(`.${name}`);
    }
  });

  test('accepts a figure beside one snippet', () => {
    const body = `<Pair>
  ${rose}
  <Sample>
  The callback logs the tap.

${tsxFence(`const gesture = Gesture.Tap().onEnd(() => {
  return <View client:load />;
});`)}
  </Sample>
</Pair>`;
    expect(lintContentBlocks('notes/clocks.mdx', body)).toEqual([]);
  });

  test('rejects a pair that breaks the column shape', () => {
    const errors = lintContentBlocks(
      'notes/clocks.mdx',
      `<Sample>
${tsxFence('const gesture = Gesture.Tap();')}
</Sample>
<Pair class="wide">
  <Sample>
${tsxFence('const first = Gesture.Tap();')}
${tsxFence('const second = Gesture.Tap();')}
  </Sample>
  ${rose}
</Pair>
<Pair>
  ${rose}
  <Sample>
  One sentence.

  Another sentence.

${tsxFence('const gesture = Gesture.Tap();')}
  </Sample>
</Pair>
<Pair>
  ${rose}
  <Sample>
${tsxFence('const gesture = Gesture.Tap();')}
  <Callout tone="advice">No.</Callout>
  </Sample>
</Pair>`,
    );
    expect(errors).toEqual([
      'notes/clocks.mdx: <Sample> belongs inside <Pair>',
      'notes/clocks.mdx: content files cannot set class, style, or client:',
      'notes/clocks.mdx: <Sample> needs one fenced snippet',
      'notes/clocks.mdx: <Pair> needs one <Figure> then one <Sample>',
      'notes/clocks.mdx: <Sample> can contain one sentence',
      'notes/clocks.mdx: <Sample> can only contain a snippet',
    ]);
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
