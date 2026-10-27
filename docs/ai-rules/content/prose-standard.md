# Prose standard

Depth, heading, snippet, fence, voice, and emphasis rules live in `.cursor/skills/hub-author-entry/SKILL.md`. The em dash ban is also `prose-voice.md`. `.cursor/skills/hub-review-content/SKILL.md` reviews an entry, reports breaks, and does not edit it. The content rules are `.cursor/rules/content-authoring.mdc` and `.cursor/rules/content-blocks.mdc`; do not invent a second style guide in `docs/ai-rules`.

## Good

```md
Content is public Markdown. Before writing or editing files under `content/`, follow `.cursor/skills/hub-author-entry/SKILL.md`. Read `.cursor/rules/content-blocks.mdc` before adding a block.
```

## Bad

```md
<!-- docs/ai-rules/content/emphasis.md: do not add this file -->
# Emphasis

Bold every sentence. Write API and HTTP in plain capitals. Cap a note at three sentences.
```
