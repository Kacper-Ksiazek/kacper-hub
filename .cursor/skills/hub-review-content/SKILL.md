---
name: hub-review-content
description: Reviews learning-hub Markdown for the hub schema, learnable depth, headings, snippets, closed fences, emphasis, content-block choice, link integrity, and public-content rules. When a source packet is attached, also fails the review if its mechanism, concrete example, or user correction did not survive. Use after writing or editing content/, or when asked to review notes or cheatsheets. This role reports breaks and does not edit.
---

# Review hub content

Check the files that changed under `content/`. Do not restyle the app while reviewing content.

## Standards

- Frontmatter matches `.cursor/skills/hub-author-entry/SKILL.md`.
- `description` is one sentence a card can show. Title is the name, not a sentence, and it is at most 40 characters. A parenthetical list of parts on the title is a break.
- The body teaches one subject: the mechanism, what you see in the product, and where it still matters. Delete restated introductions and "in this note we will". Do not shorten a note that already teaches that subject.
- A note that only names the parts, with no worked example where a message, config, or API exists, is too thin.
- A run of paragraphs with no `##` / `###` is a break. `##` marks the main parts. `###` marks the pieces inside them. When the fix is headings, keep the sentences.
- When the subject has a message, config, or API, the body includes a fenced snippet and a sentence that names it. React Native samples are `ts` or `tsx`.
- A closing fence that shares its line with the next paragraph is a break. The closing fence is alone on its line.
- Mermaid in a note includes a sentence that tells the reader what to look at. A fence that sets `%%{init}%%`, `classDef`, `style`, or a node `class` for color, font, or spacing is a break. The site theme owns the look. Labels and structure stay. A `<br/>` in a label is fine.
- Source URLs live in `references` only. The body does not repeat that list.
- A reference to an ephemeral source is a break: a pull request, issue, commit, branch, ticket, chat, or "the module in this repo" named in the body, frontmatter `description`, or a code comment. The note states the subject itself, so the fix is to restate the fact or snippet without the anchor. A stable source (spec, official docs, header, book) in `references` is fine. A `type: case-study` entry may name its pull request; see the next item.
- A case study follows `docs/ai-rules/content/case-study.md`. These are breaks: a missing or branch-pinned `source`, a fence over about 40 lines, a pasted whole file or diff, a diff tour (line counts, file inventories, a commit-by-commit story) instead of a practice, a lesson missing the why, the example, or the checklist, an example file not in `references` at the pinned commit, and a general mechanism retold instead of linked to its note.
- No secrets, tokens, private URLs, or work-confidential detail. This repository is public.
- Wiki-links resolve. Ambiguous short names use the full id.
- Block choice follows `.cursor/rules/content-blocks.mdc`. Read it when the diff contains a tag. A block outside that catalog, an import, or `style` / `client:` in the body is a break. `class` is a break except on an SVG tag inside `Figure`, where every token must be a figure class from that registry. `bun run validate` reports the shape. A block wrapped around an ordinary paragraph is a break. So is a structure the registry assigns to a different block: an order written as `Compare`, tracks with no order written as `Steps`, two shapes of one fact written as `Steps`, or a consequence the reader must see written as `Reveal`.
- An em dash (`—`) is a break. So is a sentence that only rejects one framing and then announces another. The author skill's Voice section is the check.
- Emphasis follows the author skill. An all-caps abbreviation of two or more letters left plain in a paragraph, list, table, or content block is a break; mark it italic. A wiki-link label, a code span, a fence, a heading, and frontmatter stay plain. `*` or `**` inside a code span, a fence, or a wiki-link label is a break. Do not restyle entries that this review did not change.

## Source packet

When the task includes a source packet, read it in full. These are breaks:

- The mechanism from the packet is missing or contradicted.
- A concrete example, message, config, or API from the packet is missing when the packet contains one.
- A correction the user made in the packet is missing or undone.

A review with no source packet skips this section.

## Verify

Run `bun run validate`. A failing command is a failed review. Validate does not check fences. Read the changed files and fail the review when a heading or `[[link]]` sits inside a fence.

Report only the breaks: file, rule, and the concrete edit. If nothing breaks, say the entries match the standard. Leave a note that already has headings, examples, and closed fences.
