---
name: hub-author-entry
description: Creates or edits a learning-hub entry under content/ (note, term, diagram, or resource) with the hub frontmatter and wiki-links. Use when adding a note, glossary term, Mermaid diagram, resource list, or a new topic folder.
---

# Author a hub entry

## Decide the file

- Path is kebab-case: `content/<topic>/<folder>/<name>.md`, or `.mdx` when the body uses a content block.
- The entry id is that path without `content/` and without `.md` or `.mdx`.
- Put the file inside a topic folder. Never at `content/` root.
- One learning subject per file. A term defines one word. A comparison (A vs B vs C) is one note. A resource file is a curated list, not a second note.
- Mermaid that illustrates the subject stays in that note. Add a `type: diagram` file only when the user explicitly asks for a standalone diagram.

## Frontmatter

```yaml
---
title: Short title
type: note # note | term | diagram | resource
description: One sentence, 10 to 200 characters, no period-stuffed paragraph.
tags: [web] # kebab-case
status: learning # draft | learning | mastered
created: 2026-10-16
updated: 2026-10-16
aliases: [] # terms only
related: [other-entry-id-or-unique-name]
references:
  - title: Source name
    url: https://example.com/page
    kind: docs # docs | article | video | repo | paper | course | book | tool
---
```

Optional `_meta.yml` beside the files: `title`, `description`, `order`. A top-level topic can also set `icon` to `Shield`, `Smartphone`, or `BookOpen`.

## Body

- Link with `[[id]]`, `[[unique-file-name]]`, or `[[id|visible text]]`.
- A name that matches two files is an error. Use the full id.
- Do not put wiki-links inside code spans.
- Write enough to learn the mechanism: what the code does, what you see in the product, and where it still matters. One concrete example per section. Delete a repeated introduction, not the example that makes the point.
- Use `##` for the main parts and `###` for the pieces inside them. A section longer than a short paragraph gets a heading before it is published. When organizing an existing note, insert the headings and keep the sentences.
- When the subject has a message, config, or API, include a fenced snippet and one sentence that names what it is. React Native samples are `ts` or `tsx`. Say when an example is the shape of the design rather than a captured payload.
- Diagrams use a `mermaid` fence inside the section they explain. Add one sentence that says how to read it.
- The closing fence is alone on its line. The next sentence starts on the following line. `bun run validate` does not catch a fence that stays open.
- Images sit next to the Markdown file and use a relative path.
- Put source URLs in `references`. Do not repeat that list in the body.

## Blocks

Use a block only when the structure is the point. A sentence, a table, a code fence, or a `mermaid` fence stays markdown. Do not import components. Do not set `class`, `style`, or `client:`. Wiki-links stay in the prose of the block, not in a code fence.

`tone` on `Callout` is `see` or `warn`. `Compare` has two or three `Side` blocks. `Steps` and `Tabs` have at least two children. `Side`, `Step`, `Tab`, and `Reveal` each need `title`. The `Reveal` title is the question, and the body is the answer.

```mdx
<Callout tone="see" title="What you see">
A save that never reaches the app is a stale watch.
</Callout>

<Compare>
  <Side title="Save a component">
  Metro rebuilds the bundle.
  </Side>
  <Side title="Change a native library">
  CocoaPods installs it, then Xcode builds a new binary.
  </Side>
</Compare>

<Steps>
  <Step title="Watchman reports the path">
  It answers which files changed.
  </Step>
  <Step title="Metro rebuilds the bundle">
  Fast Refresh pushes the modules you saved.
  </Step>
</Steps>

<Tabs>
  <Tab title="React Native">
  Extend `@react-native/metro-config`.
  </Tab>
  <Tab title="Expo">
  Extend `@expo/metro-config`.
  </Tab>
</Tabs>

<Reveal title="Which tool installs a native iOS library?">
CocoaPods. Saving a component does not.
</Reveal>
```

## Finish

Run `bun run validate`. Fix every line it prints. Then read back every fence: a heading or `[[link]]` that still sits inside a fence is a failed note. Then apply `hub-review-content`.
