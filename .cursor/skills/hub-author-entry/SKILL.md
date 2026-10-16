---
name: hub-author-entry
description: Creates or edits a learning-hub entry under content/ (note, term, diagram, or resource) with the hub frontmatter and wiki-links. Use when adding a note, glossary term, Mermaid diagram, resource list, or a new topic folder.
---

# Author a hub entry

## Decide the file

- Path is kebab-case: `content/<topic>/<folder>/<name>.md`.
- The entry id is that path without `content/` and without `.md`.
- Put the file inside a topic folder. Never at `content/` root.
- One idea per file. A term defines one word. A note argues one point. A diagram explains one picture. A resource file is a curated list, not a second note.

## Frontmatter

```yaml
---
title: Short title
type: note # note | term | diagram | resource
description: One sentence, 10 to 200 characters, no period-stuffed paragraph.
tags: [web] # kebab-case
status: learning # draft | learning | mastered
created: 2026-10-16
updated: 2026-10-16
aliases: [] # terms only
related: [other-entry-id-or-unique-name]
references:
  - title: Source name
    url: https://example.com/page
    kind: docs # docs | article | video | repo | paper | course | book | tool
---
```

Optional `_meta.yml` beside the files: `title`, `description`, `order`.

## Body

- Link with `[[id]]`, `[[unique-file-name]]`, or `[[id|visible text]]`.
- A name that matches two files is an error. Use the full id.
- Do not put wiki-links inside code spans.
- Diagrams use one `mermaid` fence. Add one sentence that says how to read it.
- Images sit next to the Markdown file and use a relative path.
- Keep the body short enough to reread. Cut the second example if the first one made the point.
- Put source URLs in `references`. Do not repeat that list in the body.

## Finish

Run `bun run validate`. Fix every line it prints. Then apply `hub-review-content`.
