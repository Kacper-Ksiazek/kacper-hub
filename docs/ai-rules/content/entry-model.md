# Entry model

Put each subject in one public file inside a topic folder under `content/` (kebab-case segments; the entry id is that path relative to `content/` without `.md` or `.mdx`), keep diagrams and examples that teach it in that file, and keep secrets, credentials, and private work material out of this tree. Frontmatter must pass `entrySchema`: `title` is the name of the subject and is at most 40 characters (the parts of the subject stay in the body, not in a parenthetical on the title), `type` is `note`, `term`, `diagram`, `resource`, or `cheatsheet` (a `cheatsheet` is a command or function list for one tool), `status` is `draft`, `learning`, or `mastered`, tags match `KEBAB_CASE`, and `aliases` are only allowed on `type: term`. Optional `_meta.yml` must pass `folderMetaSchema` (`icon` only on a top-level topic, one of `Shield`, `Smartphone`, or `BookOpen`), a top-level folder must not use a `RESERVED_TOP_LEVEL` name (`api`, `glossary`, `tags`, `pagefind`, `_astro`, `llms.txt`, `llms-full.txt`), and an entry and a folder cannot share a URL.

## Good

```yaml
# content/kacper-hub/callout.mdx — id kacper-hub/callout
---
title: Callout
type: note
description: One consequence, marked advice, warning, or fact, with an optional title.
tags: [kacper-hub]
status: learning
order: 2
created: 2026-10-24
updated: 2026-10-25
related: [content-blocks, compare]
---

# content/kacper-hub/_meta.yml
title: KacperHub
description: How a note in this hub uses content blocks.
order: 3
icon: BookOpen
```

## Bad

```yaml
# content/loose.md — content root, title over 40 characters, invented type, aliases on a note, private material
---
title: React Native New Architecture (JSI, Fabric, TurboModules)
type: essay
description: Private credentials for an internal service.
tags: [Web Security]
status: published
aliases: [XSS]
---
```
