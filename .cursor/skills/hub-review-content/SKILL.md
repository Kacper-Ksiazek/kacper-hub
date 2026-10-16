---
name: hub-review-content
description: Reviews learning-hub Markdown for the hub schema, concision, link integrity, and public-content rules. Use after writing or editing content/, or when asked to review notes, terms, diagrams, or resources.
---

# Review hub content

Check the files that changed under `content/`. Do not restyle the app while reviewing content.

## Standards

- Frontmatter matches `.cursor/skills/hub-author-entry/SKILL.md`. `aliases` only on `type: term`.
- `description` is one sentence a card can show. Title is the name, not a sentence.
- The body teaches one idea. Delete restated introductions and "in this note we will".
- Terms define the word and point at the note that uses it. Notes do not re-define a term that already has a glossary file; they `[[link]]` it.
- Diagrams include a Mermaid fence and a sentence that tells the reader what to look at.
- Resource URLs live in `references` only. The body does not repeat that list.
- `status` is honest: `draft` if unfinished, `learning` while it is active material, `mastered` only when the author says so.
- No secrets, tokens, private URLs, or work-confidential detail. This repository is public.
- Wiki-links resolve. Ambiguous short names use the full id.

## Verify

Run `bun run validate`. A failing command is a failed review.

Report only the breaks: file, rule, and the concrete edit. If nothing breaks, say the entries match the standard.
