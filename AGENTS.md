# kacper-learning-hub

Static learning notes and cheatsheets. One file per subject; Mermaid and examples that teach that subject stay in the note. A `cheatsheet` entry is a command or function list for one tool. A `case-study` entry is a lesson from one pinned public pull request (`docs/ai-rules/content/case-study.md`). The site, the JSON API, and `llms.txt` are generated from `content/`.

## Commands

Use bun. Node 24 (`nvm use`) is required because Astro 7 refuses older Node.

- `bun run dev` — local site. Search works after `bun run build`.
- `bun run validate` — schema, folder tree, and wiki-links. Run this after every content edit.
- `bun test` — unit tests for the content model.
- `bun run build` — static site plus Pagefind index.

## Content

Read `.cursor/skills/hub-author-entry/SKILL.md` before adding or editing an entry. Read `.cursor/rules/content-blocks.mdc` before adding a content block. `bun run validate` does not catch a code fence that stays open. A note that uses a content block is `.mdx` and does not import components.

Roles for every add or update:

- The writing role named `content-author` follows the author skill, runs `bun run validate`, reads every fence, and stops. It does not review the entry and does not spawn another agent.
- The review role named `content-reviewer` follows `.cursor/skills/hub-review-content/SKILL.md`, reports breaks, and does not edit the entry.
- Any other agent does not write the note itself. It spawns `content-author` with the full source material, then a fresh `content-reviewer` with the written paths and that same source. On breaks, it resumes the author with the reviewer's full report and runs a fresh reviewer again, up to three review rounds. The entry is done when that reviewer reports no breaks.

Everything under `content/` is public. Do not write secrets, credentials, or private work material.

## App code

- Content rules live in `src/lib/content/`. Pages only render `loadHub()`.
- Wiki-links and Mermaid are Sätteri plugins in `src/lib/markdown/`. A broken or ambiguous `[[link]]` fails the build.
- Do not add a database, auth, or a browser editor.
