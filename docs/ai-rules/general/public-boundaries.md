# Keep the shelf public and static

Everything under `content/` is public learning material: notes, glossary terms, cheatsheets, diagrams, and links. Do not write secrets, credentials, or private work material. Do not add a database, authentication, or a browser editor.

## Good

```yaml
---
title: Content blocks
type: note
description: Which block fits a fact, with a note for Callout, Compare, Steps, Tabs, and Reveal.
tags: [kacper-hub]
status: learning
order: 1
created: 2026-10-24
updated: 2026-10-25
related: [callout, compare, steps, tabs, reveal]
---
```

## Bad

```md
---
title: Staging database password
type: note
description: Private client incident notes.
tags: [work]
status: draft
created: 2026-10-25
---

Postgres password: `hunter2`. Sign in to edit this note in the browser.
```
