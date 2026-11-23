---
name: hub-author-entry
description: Creates or edits a learning-hub entry under content/ (note, cheatsheet, or case study) with the hub frontmatter, wiki-links, emphasis, and content blocks. Use when adding a note, command cheatsheet, a new topic folder, or a Callout, Compare, Steps, Tabs, Reveal, Figure, or Pair block.
---

# Author a hub entry

## Decide the file

- Path is kebab-case: `content/<topic>/<folder>/<name>.md`, or `.mdx` when the body uses a content block.
- The entry id is that path without `content/` and without `.md` or `.mdx`.
- Put the file inside a topic folder. Never at `content/` root.
- One learning subject per file. A comparison (A vs B vs C) is one note. A cheatsheet is the command, flag, or function list for one tool or task. Each command gets a fence and one sentence that says what it does.
- Mermaid that illustrates the subject stays in that note.
- A case study is a practice guide in a folder under `content/react-native/case-studies/<slug>/`: `overview.mdx` at `order: 0`, then one practice per file at `order` 1..n. Read `docs/ai-rules/content/case-study.md` first.

## Frontmatter

`title` is the name of the subject, at most 40 characters. It is not a sentence, and it does not list the parts in parentheses. Those parts stay in the body. `entrySchema` rejects a longer title.

```yaml
---
title: Short title # the name, at most 40 characters; parts stay in the body
type: note # note | cheatsheet | case-study
description: One sentence, 10 to 200 characters, no period-stuffed paragraph.
tags: [web] # kebab-case
created: 2026-10-16
updated: 2026-10-16
related: [other-entry-id-or-unique-name]
references:
  - title: Source name
    url: https://example.com/page
    kind: docs # docs | article | video | repo | paper | course | book | tool
source: # case-study only, and required there
  repo: https://github.com/owner/app
  pullRequest: https://github.com/owner/app/pull/13
  commit: 267f798b10c918e2b4a41e2c72fde7e514ec7102 # pinned SHA, never a branch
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
- Write the subject, not where the material came from. Do not point the reader at a pull request, an issue, a commit, a branch, a ticket, a chat, or a repository that may change or disappear ("the pull request's `calculate`", "in PR 12", "the module in this repo"). State the code, API, or behavior itself, and use neutral names for example identifiers. A stable source (a spec, official docs, a header, a book) goes in `references` and may be named in the body.
- A case study is the exception: it names its pull request, commits, and files, and quotes trimmed excerpts (about 40 lines per fence, never a whole file). A lesson teaches one practice: the practice, why, in the example, variants and pitfalls, checklist. Example files go in `references` as `kind: repo` at the pinned commit. Link the general mechanism to its note instead of retelling it.

## Voice

- Do not use an em dash (`—`). Use a period, comma, colon, or parentheses.
- State the fact in plain words. Cut a sentence that only rejects one framing and then announces another, and cut a stack of abstract nouns that adds no mechanism.

## Emphasis

- An all-caps abbreviation of two or more letters is italic on every occurrence in paragraphs, lists, tables, and content blocks: _HTTP_, _API_. Mixed-case names such as iOS stay plain. Leave the abbreviation plain inside a code span, a fence, a heading, frontmatter, and a wiki-link label. A label is plain text, so `*` inside `[[...]]` does not render. When the label is only the abbreviation, italicize the link from the outside: `*[[entry-id|API]]*`. When the abbreviation sits inside a longer title, write it once in the sentence: `call through *API*`.
- Do not put `*` or `**` inside a code span or a fence.
- Skip a paragraph that only points at the fence, table, or diagram that follows it.
- A cheatsheet gloss stays plain, except for the italic abbreviation.

## Blocks

Use a block only when the structure is the point. A sentence, a table, a code fence, or a `mermaid` fence stays markdown.

Read `.cursor/rules/content-blocks.mdc` before you add a block. That registry is the catalog: what each block offers, when to leave the fact as markdown, and the props `bun run validate` accepts. Do not invent a component that is not listed there. Do not import components. The shapes in that file are the tags to copy. On `Compare`, set each `Side` `kicker` and `icon` when the default Track kicker and grid icon would hide the contrast between tracks.

## Finish

Run `bun run validate` from the repo root with Node 24 (`nvm use`). Fix every line it prints. Then read back every fence: a heading or `[[link]]` that still sits inside a fence is a failed note. Stop there. Do not apply `hub-review-content` in this pass. A separate `content-reviewer` pass applies that skill, and that pass is what marks the entry done.
