# Blocks and wiki-links

A note may use only `Callout`, `Compare`, `Side`, `Steps`, `Step`, `Tabs`, `Tab`, `Reveal`, `Figure`, `Pair`, and `Sample`, registered as `contentBlocks` in `src/components/entry-view/entry-view.astro`. The page supplies those components, so the note is `.mdx` and names the tags without an import (`Side` only inside `Compare`, `Step` only inside `Steps`, `Tab` only inside `Tabs`, `Sample` only inside `Pair`); which block to use and which props `bun run validate` accepts is `.cursor/rules/content-blocks.mdc`. A `[[target]]` or `[[target|label]]` must resolve to one entry (the full id, or a file name that belongs to exactly one entry; `related` uses this same resolver); a link inside a closed fence or an inline code span is ignored; `bun run validate` checks schema, the folder tree, content blocks, and these links (an open code fence is outside that check, and a missing or ambiguous link also fails the build through `wikiLinks({ strict: true })` in `astro.config.mjs`).

## Good

```mdx
<!-- content/kacper-hub/callout.mdx -->

The map of every block is [[content-blocks|Content blocks]].

<Callout tone="advice" title="Install Watchman">
  Metro can start without it and fall back to a slower watcher.
</Callout>

<Compare>
  <Side title="Legacy bridge" kicker="Async" icon="Workflow">
    One track of the comparison.
  </Side>
  <Side title="JSI path" kicker="Direct" icon="Smartphone">
    The other track.
  </Side>
</Compare>
```

## Bad

```mdx
import Callout from '../../../src/components/content/Callout.astro';

<Callout class="x" tone="loud" client:load />
<Box />

<!-- Ambiguous when two entries are named xss. Use the full id. -->

See [[xss]].
```
