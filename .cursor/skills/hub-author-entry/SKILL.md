---
name: hub-author-entry
description: Creates or edits a learning-hub entry under content/ (note, term, diagram, resource, or cheatsheet) with the hub frontmatter, wiki-links, emphasis, and content blocks. Use when adding a note, glossary term, Mermaid diagram, resource list, command cheatsheet, a new topic folder, or a Callout, Compare, Steps, Tabs, or Reveal block.
---

# Author a hub entry

## Decide the file

- Path is kebab-case: `content/<topic>/<folder>/<name>.md`, or `.mdx` when the body uses a content block.
- The entry id is that path without `content/` and without `.md` or `.mdx`.
- Put the file inside a topic folder. Never at `content/` root.
- One learning subject per file. A term defines one word. A comparison (A vs B vs C) is one note. A resource file is a curated list, not a second note. A cheatsheet is the command, flag, or function list for one tool or task. Each command gets a fence and one sentence that says what it does.
- Mermaid that illustrates the subject stays in that note. Add a `type: diagram` file only when the user explicitly asks for a standalone diagram.

## Frontmatter

`title` is the name of the subject, at most 40 characters. It is not a sentence, and it does not list the parts in parentheses. Those parts stay in the body. `entrySchema` rejects a longer title.

```yaml
---
title: Short title # the name, at most 40 characters; parts stay in the body
type: note # note | term | diagram | resource | cheatsheet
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

Optional `_meta.yml` beside the files: `title`, `description`, `order`. A top-level topic can also set `icon`. Icons are Lucide names, drawn from the `lucide` package in `src/components/Icon.astro`. A topic may use only `Shield`, `Smartphone`, or `BookOpen`.

## Body

- Link with `[[id]]`, `[[unique-file-name]]`, or `[[id|visible text]]`.
- A name that matches two files is an error. Use the full id.
- Do not put wiki-links inside code spans.
- Write enough to learn the mechanism: what the code does, what you see in the product, and where it still matters. One concrete example per section. Delete a repeated introduction, not the example that makes the point.
- Use `##` for the main parts and `###` for the pieces inside them. A section longer than a short paragraph gets a heading before it is published. When organizing an existing note, insert the headings and keep the sentences.
- When the subject has a message, config, or API, include a fenced snippet and one sentence that names what it is. React Native samples are `ts` or `tsx`. Say when an example is the shape of the design rather than a captured payload.
- Diagrams use a `mermaid` fence inside the section they explain. Add one sentence that says how to read it. The fence is structure and labels only. Do not add `%%{init}%%`, `classDef`, `style`, or a node `class` to set color, font, or spacing. The site applies one look to every diagram from `src/scripts/diagrams.ts` and `src/lib/theme/mermaid.ts`. Break a label with `<br/>` when it should wrap.
- The closing fence is alone on its line. The next sentence starts on the following line. `bun run validate` does not catch a fence that stays open.
- Images sit next to the Markdown file and use a relative path.
- Put source URLs in `references`. Do not repeat that list in the body.

## Voice

- Do not use an em dash (`—`). Use a period, comma, colon, or parentheses.
- State the fact in plain words. Cut a sentence that only rejects one framing and then announces another, and cut a stack of abstract nouns that adds no mechanism.

## Emphasis

Prose is scanned. Apply both marks whenever you write or edit an entry.

- An all-caps abbreviation of two or more letters is italic on every occurrence in paragraphs, lists, tables, and content blocks: *HTTP*, *API*. Mixed-case names such as iOS stay plain. Leave the abbreviation plain inside a code span, a fence, a heading, frontmatter, and a wiki-link label. A label is plain text, so `*` inside `[[...]]` does not render. When the label is only the abbreviation, italicize the link from the outside: `*[[entry-id|API]]*`. When the abbreviation sits inside a longer title, write it once in the sentence: `call through *API*`.
- Bold the phrase a scanner should land on: the boundary, the failure, the number, or the rule. Bold that phrase in each sentence, list item, or table cell that states its own fact, including the body of a content block. A sentence that only continues the previous one stays plain. Two phrases in one sentence when the sentence states two facts. Bold a phrase, not a whole paragraph. A sentence of a few words may be bold when the sentence is the claim: `**Install it first.**` Do not bold the section's subject on every repetition. A sentence whose point is already a code span does not need a second mark.
- Do not put `*` or `**` inside a code span or a fence.
- Skip a paragraph that only points at the fence, table, or diagram that follows it.
- A cheatsheet gloss stays plain, except for the italic abbreviation.

## Blocks

Use a block only when the structure is the point. A sentence, a table, a code fence, or a `mermaid` fence stays markdown.

Read `.cursor/rules/content-blocks.mdc` before you add a block. That registry is the catalog: what each block offers, when to leave the fact as markdown, and the props `bun run validate` accepts. Do not invent a component that is not listed there. Do not import components. The shapes in that file are the tags to copy. On `Compare`, set each `Side` `kicker` and `icon` when the default **Track** / grid icon would hide the contrast between tracks.

## Finish

Run `bun run validate` from the repo root with Node 24 (`nvm use`). Fix every line it prints. Then read back every fence: a heading or `[[link]]` that still sits inside a fence is a failed note. Stop there. Do not apply `hub-review-content` in this pass. A separate `content-reviewer` pass applies that skill, and that pass is what marks the entry done.
