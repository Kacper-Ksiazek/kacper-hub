---
title: Content blocks
type: note
description: Which block fits a fact, with a note for Callout, Compare, Steps, Tabs, Reveal, Figure, and Pair.
tags: [kacper-hub]
order: 1
created: 2026-10-24
updated: 2026-11-01
related: [callout, compare, steps, tabs, reveal, figure, pair]
---

## How you choose

Start at the question. Each branch is one block, and the name in the table opens that block's note.

```mermaid
flowchart TD
  q["What is the structure?"]
  q --> callout["One consequence: Callout"]
  q --> compare["Two or three tracks: Compare"]
  q --> steps["An order: Steps"]
  q --> tabs["Two shapes: Tabs"]
  q --> reveal["A question on the page: Reveal"]
  q --> figure["One picture: Figure"]
  q --> pair["Picture and snippet: Pair"]
```

| Structure | Note |
| --- | --- |
| One consequence | [[callout]] |
| Two or three tracks | [[compare]] |
| An order of at least two steps | [[steps]] |
| Two shapes of one fact | [[tabs]] |
| A question whose answer stays on the page | [[reveal]] |
| One inline picture | [[figure]] |
| A picture beside the snippet that draws it | [[pair]] |

A picture belongs in [[figure|Figure]]. A picture beside the snippet that draws it belongs in [[pair|Pair]]. A fact that matches none of them stays a paragraph, a table, or a fence.

## A tag, not an import

An `.mdx` note names the block. The file does not import it. A `.md` note stays markdown, and a tag from this list in a `.md` file fails the build. Do not set `class`, `style`, or `client:` on a block. The build rejects those, and it rejects a tag outside this list.

```mdx
<Callout tone="advice" title="What you see">
A save that never reaches the app is a stale watch.
</Callout>
```

That fence is the shape of the tag. It is not a component import. The worked example is [[callout|Callout]].
