# Timeless content

A note teaches the subject, so it must still be true when the code that inspired it is gone. Do not anchor body text, `description`, or code comments to a pull request, issue, commit, branch, ticket, chat, or "the module in this repo". Restate the code or behavior with neutral names. Stable sources (specs, official docs, headers, books) go in `references`. The author skill states the rule and the reviewer fails the entry on it: `.cursor/skills/hub-author-entry/SKILL.md`, `.cursor/skills/hub-review-content/SKILL.md`. A `type: case-study` entry is the one exception: it is built on a pinned pull request, and `case-study.md` sets its rules.

## Good

```md
`jsi::Function::createFromHostFunction` wraps a callable as a JavaScript function. The sketch below installs a `counter` global and an `increment` function.
```

## Bad

```md
This is a reduced version of `task5` from the pull request. In swm-pokemony pull request 12 the Android side has four pieces.
```
