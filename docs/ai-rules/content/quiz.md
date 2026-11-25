# Quiz

A quiz is a `type: quiz` entry with its questions in a sibling JSON file: `reanimated-quiz.mdx` sits next to `reanimated-quiz.quiz.json`. The `.mdx` holds the frontmatter and one or two sentences that link the notes the quiz checks. The JSON holds `questions`, and `quizSchema` in `src/lib/content/quiz.ts` validates it in `bun run validate` and in the build. A quiz entry without its JSON fails both.

Each question has a kebab-case `id` (unique in the file), a `prompt`, 2 to 6 `options` (letters A to F in order), and `correct` (the right letters). One letter makes a single choice. Two or more make a multi-select, scored all or nothing. `code` is an optional snippet shown under the prompt, and `explanation` says why the right answer is right. Backticks in `prompt`, `options`, and `explanation` render as inline code. `code` and every backtick span are highlighted as TSX at build time by Shiki (`src/components/quiz-runner/highlight.ts`, the same themes as note code blocks), so the island ships HTML and not the highlighter. A short span (`null`, `get()`) stays inline in the sentence. A snippet of 33 or more characters, or one with `;`, takes its own line (`isSnippet` in `highlight.ts`), so long code never wraps into the words around it. Every fact comes from the notes the quiz links, and the answers are public in the JSON API and `llms-full.txt`.

`src/components/quiz-runner/quiz-runner.tsx` is the one engine for every quiz (a `client:only` island in `entry-view.astro`, because each round shuffles the question order): a progress bar and one question per step with instant feedback (a single choice locks on the first pick, a multi-select locks on Check, and there is no going back), then a summary that marks wrong picks and missed answers, with a retry for the wrong ones.

## Good

```json
{
  "questions": [
    {
      "id": "array-update",
      "prompt": "A box holds an array of points. Which writes will readers notice?",
      "options": ["`points.set([...points.get(), p])`", "`points.get().push(p)`"],
      "correct": ["A"],
      "explanation": "Reanimated notices a new value only when a new object goes into the box."
    }
  ]
}
```

## Bad

```json
{
  "questions": [{ "id": "Q1", "prompt": "Pick", "options": ["a", "b"], "correct": ["C", "C"] }]
}
```
