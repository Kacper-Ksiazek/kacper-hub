---
name: hub-review-content
description: Reviews learning-hub Markdown for the hub schema, learnable depth, headings, snippets, closed fences, link integrity, and public-content rules. Use after writing or editing content/, or when asked to review notes, terms, diagrams, or resources.
---

# Review hub content

Check the files that changed under `content/`. Do not restyle the app while reviewing content.

## Standards

- Frontmatter matches `.cursor/skills/hub-author-entry/SKILL.md`. `aliases` only on `type: term`.
- `description` is one sentence a card can show. Title is the name, not a sentence.
- The body teaches one subject: the mechanism, what you see in the product, and where it still matters. Delete restated introductions and "in this note we will". Do not shorten a note that already teaches that subject.
- A diagram extracted into its own file while it illustrates a note is a break. Fold the fence back into the note. A standalone diagram is allowed only when the user asked for one.
- A note that only names the parts, with no worked example where a message, config, or API exists, is too thin.
- A run of paragraphs with no `##` / `###` is a break. `##` marks the main parts. `###` marks the pieces inside them. When the fix is headings, keep the sentences.
- When the subject has a message, config, or API, the body includes a fenced snippet and a sentence that names it. React Native samples are `ts` or `tsx`.
- A closing fence that shares its line with the next paragraph is a break. The closing fence is alone on its line.
- Terms define the word and point at the note that uses it. Notes do not re-define a term that already has a glossary file; they `[[link]]` it.
- Diagrams include a Mermaid fence and a sentence that tells the reader what to look at.
- Resource URLs live in `references` only. The body does not repeat that list.
- `status` is honest: `draft` if unfinished, `learning` while it is active material, `mastered` only when the author says so.
- No secrets, tokens, private URLs, or work-confidential detail. This repository is public.
- Wiki-links resolve. Ambiguous short names use the full id.
- A content block outside the catalog, an import, or `class` / `style` / `client:` in the body is a break. `bun run validate` reports it. A block wrapped around an ordinary paragraph is a break: use `Callout`, `Compare`, `Steps`, `Tabs`, or `Reveal` only when the structure is the point. The shapes are in the author skill.
- Emphasis follows the author skill. A sentence that states its own fact and has no bold phrase is a break, unless the sentence only continues the previous one, only points at the next fence, table, or diagram, or already makes its point with a code span. An all-caps abbreviation of two or more letters left plain in a paragraph, list, table, or content block is a break; mark it italic. A wiki-link label, a code span, a fence, a heading, and frontmatter stay plain. `*` or `**` inside a code span, a fence, or a wiki-link label is a break. A cheatsheet gloss does not need bold. Do not restyle entries that this review did not change.

## Verify

Run `bun run validate`. A failing command is a failed review. Validate does not check fences. Read the changed files and fail the review when a heading or `[[link]]` sits inside a fence.

Report only the breaks: file, rule, and the concrete edit. If nothing breaks, say the entries match the standard. Leave a note that already has headings, examples, and closed fences.
