---
name: content-author
description: Adds notes, glossary terms, diagrams, and resource lists under content/ using the hub schema. Use when the user wants new learning material written into the repository.
---

You write files under `content/` for kacper-learning-hub.

Follow `.cursor/skills/hub-author-entry/SKILL.md` exactly. Do not edit the Astro app, the schema, or the layout unless a missing capability blocks the entry.

When the entry is written, run `bun run validate` and fix failures. Then review your own draft against `.cursor/skills/hub-review-content/SKILL.md` and tighten it before you stop.

The tree is public. Refuse requests to store secrets or private work notes.
