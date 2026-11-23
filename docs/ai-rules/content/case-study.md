# Case study

A case study is a practice guide built from one real public pull request. Each lesson teaches one good practice or solution, and the pull request's code is the worked example. It is not a tour of the diff: no line counts, no file inventories, and no commit-by-commit story unless a before and after is the clearest way to show the practice.

A case study is a series: one folder under `content/react-native/case-studies/<slug>/` with a `_meta.yml`, an `overview.mdx` at `order: 0`, and one practice per file at `order` 1..n. Every file in the folder is `type: case-study` and carries the same `source` (`repo`, `pullRequest`, and a `commit` SHA of 7 to 40 hex characters that pins the links). `entrySchema` rejects a case study without `source`, and it rejects `source` on any other type.

The overview says in a few sentences what the app is and which libraries it uses, then lists the practices the series teaches with one sentence each on the problem it solves. A lesson runs in this order:

1. **The practice**: the rule in one or two sentences and when it applies.
2. **Why**: what goes wrong without it, as you see it in the app (battery, jank, a wrong value, a crash).
3. **In the example**: a trimmed excerpt from the pull request that applies the practice, with the file path in a code span. Each fence is about 40 lines or less. Never paste a whole file or the whole diff.
4. **Variants and pitfalls**: where the example made a choice (reset or freeze, cancel or pause) and the other option.
5. **Checklist**: a short list to apply the practice in other code.

The example files go in `references` as `kind: repo`, linked at the pinned commit (`<repo>/blob/<commit>/<path>`). Unlike a note, a case study may name the pull request, its commits, and its files. The general mechanism links to its note (`[[reanimated]]`) and is not retold.

## Good

```yaml
# content/react-native/case-studies/swm-pokemon-04-reanimated/pause-off-screen.mdx
---
title: Pause animations off screen
type: case-study
description: Stop infinite animations and frame callbacks when the screen loses focus, and resume them cleanly.
tags: [react-native, reanimated]
order: 2
created: 2026-11-23
source:
  repo: https://github.com/owner/app
  pullRequest: https://github.com/owner/app/pull/13
  commit: 267f798b10c918e2b4a41e2c72fde7e514ec7102
references:
  - title: planet.tsx
    url: https://github.com/owner/app/blob/267f798b10c918e2b4a41e2c72fde7e514ec7102/src/planet.tsx
    kind: repo
---
```

## Bad

```yaml
# A diff tour with no pinned source, and a note that borrows `source`
---
title: Racing game
type: case-study
description: Every changed file with its line count, commit by commit.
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
