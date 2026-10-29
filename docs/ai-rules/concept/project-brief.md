# Project brief

Kacper Learning Hub is a personal learning shelf and a hobby project. It is not a commercial product. `package.json` sets `"private": true`. The site is static: notes, glossary terms, cheatsheets, diagrams, and resource lists. One file is one subject. Diagrams and examples that teach that subject stay in the note. Folders in `content/` become the sidebar. The site, the JSON API, and `llms.txt` are generated from that tree. A push to `main` publishes the site on Vercel (`https://kacper-learning-hub.vercel.app`, from `src/lib/site.ts`).

The owner reads the site. Agents read the repo, the JSON API, and `llms.txt` / `llms-full.txt`. Everything under `content/` is public. The app has no database, no authentication, and no in-browser editor. New work does not add them.

## Why it exists

Notes live in one place the owner can open in a browser and an agent can load without a login. Topics are added by hand as they come up. The README's current topic is KacperHub. Pages render `loadHub()`. Content rules live in `src/lib/content/`. Wiki-links and Mermaid are Sätteri plugins in `src/lib/markdown/`. A broken or ambiguous `[[link]]` fails the build.

## What stays stable

- Bun 1.4.1 is the package manager. Node 24 is the runtime this repo runs (`nvm use`, `.nvmrc`, CI). `engines.node` is `>=22.22.0`. This ruleset does not change `engines`.
- `trailingSlash` is `always`. An entry page is `/<id>/`. The raw note is `/<id>.md`.
- `/api/index.json`, `/api/glossary.json`, and `/api/tags.json` carry `schemaVersion: 1`. `/api/entries/<id>.json` is the entry detail and does not include `schemaVersion`. `jsonResponse` and `textResponse` send `Access-Control-Allow-Origin: *`, which covers `/api`, `/<id>.md`, `/llms.txt`, and `/llms-full.txt`.
- Top-level content names in `RESERVED_TOP_LEVEL` belong to the app: `api`, `glossary`, `tags`, `pagefind`, `_astro`, `llms.txt`, `llms-full.txt`.
- Content edits follow `AGENTS.md`. `content-author` writes, runs `bun run validate`, reads every fence, and stops. It does not review the entry and does not spawn another agent. `content-reviewer` reports breaks and does not edit. Any other agent spawns the author with the full source, then a fresh reviewer, and on breaks resumes the author with that report for at most three rounds.

## What the ruleset is for

`docs/ai-rules/` gives agents a stable picture of this repo so app code stays predictable: a component in its own folder, domain logic in tested `.ts`, and a local Bun check before the change is done. One rule is one file. This brief is the intent behind those files. `AGENTS.md` stays the source for who writes a note and who reviews it.

Local commands from `AGENTS.md` are `bun run dev`, `bun run validate`, `bun test`, and `bun run build`. CI also runs `bun run check`.

## Still out of scope

Do not install ESLint or migrate `content/` as part of a component edit. Large views live in kebab-case folders; `Icon.astro`, `FolderTree.astro`, `EntryCard.astro`, and the MDX shells stay single files.
