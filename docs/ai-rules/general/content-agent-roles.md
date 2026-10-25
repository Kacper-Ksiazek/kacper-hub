# Split content writing from review

Follow `AGENTS.md` for content roles. `content-author` writes the entry, runs `bun run validate`, reads every fence, and stops without reviewing or spawning anyone; `content-reviewer` reports breaks and does not edit. Any other agent spawns the author with the full source, then a fresh reviewer with the written paths and that source, and on breaks resumes the author with the reviewer's full report, up to three rounds, until that reviewer reports no breaks.

## Good

```md
1. Spawn `content-author` with the full source. It writes, runs `bun run validate`, reads every fence, and stops.
2. Spawn a fresh `content-reviewer` with the written paths and that same source. It reports breaks and does not edit.
3. On breaks, resume the author with the reviewer's full report, then run a fresh reviewer. The entry is done when that reviewer reports no breaks. Stop after three rounds.
```

## Bad

```md
`content-author` writes `content/kacper-hub/example.mdx`, applies the review skill, edits the breaks it finds, and marks the entry done.
```
