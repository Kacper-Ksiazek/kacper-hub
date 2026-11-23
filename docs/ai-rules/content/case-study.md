# Case study

A case study teaches from one real public pull request, which notes cannot do. It is a series: one folder under `content/react-native/case-studies/<slug>/` with a `_meta.yml`, an `overview.mdx` at `order: 0`, and one lesson per file at `order` 1..n. Every file in the folder is `type: case-study` and carries the same `source` (`repo`, `pullRequest`, and a `commit` SHA of 7 to 40 hex characters that pins the links). `entrySchema` rejects a case study without `source`, and it rejects `source` on any other type. The overview says what the pull request builds, maps its areas with line counts, and lists the planned lessons. A lesson teaches one lesson or tip in this order: the problem in the code, the code before and after, why the fix works, and the tip to carry to other code. Unlike a note, a case study may name the pull request, its commits, and its files, and it may quote trimmed diff excerpts. Keep each fence to about 40 lines, and never paste a whole file or the whole diff. The general mechanism links to its note (`[[reanimated]]`) and is not retold.

## Good

```yaml
# content/react-native/case-studies/sensors-racing/worklet-helpers.mdx
---
title: Helpers called from a worklet
type: case-study
description: Why an extracted helper needs its own worklet directive, and how a seed stays in sync across frames.
tags: [react-native, reanimated, worklets]
order: 1
created: 2026-11-23
source:
  repo: https://github.com/owner/app
  pullRequest: https://github.com/owner/app/pull/13
  commit: 267f798b10c918e2b4a41e2c72fde7e514ec7102
---
```

## Bad

```yaml
# A case study with no pinned source, and a note that borrows `source`
---
title: Racing game
type: case-study
description: Everything in the pull request, with every changed file pasted below.
---
---
title: Worklets
type: note
source:
  repo: https://github.com/owner/app
  pullRequest: https://github.com/owner/app/pull/13
  commit: main
---
```
