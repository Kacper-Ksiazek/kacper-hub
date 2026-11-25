import { createHighlighter, type Highlighter } from 'shiki';
import type { QuizQuestion } from '../../lib/content/quiz';
import { inlineCodeParts } from './quiz-logic';

/** Same themes as the markdown code blocks in astro.config.mjs. */
const THEMES = { light: 'github-light', dark: 'github-dark' } as const;
const LANG = 'tsx';

/** A question whose prompt, options, code, and explanation are HTML strings, ready for the island. */
export type QuizQuestionHtml = QuizQuestion;

let highlighter: Promise<Highlighter> | undefined;

function getHighlighter(): Promise<Highlighter> {
  highlighter ??= createHighlighter({ themes: Object.values(THEMES), langs: [LANG] });
  return highlighter;
}

export function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/** Short spans like `null` or `get()` read fine in a sentence; longer ones get a line of their own. */
const SNIPPET_MIN_LENGTH = 33;

export function isSnippet(code: string): boolean {
  return code.length >= SNIPPET_MIN_LENGTH || code.includes(';') || code.includes('\n');
}

/** Plain text stays escaped text; every `backtick` span becomes a highlighted code element. */
export function richToHtml(shiki: Highlighter, text: string): string {
  return inlineCodeParts(text)
    .map((part) =>
      part.code
        ? `<code class="quiz-inline${isSnippet(part.text) ? ' is-snippet' : ''}">${shiki.codeToHtml(part.text, {
            lang: LANG,
            themes: THEMES,
            defaultColor: false,
            structure: 'inline',
          })}</code>`
        : escapeHtml(part.text),
    )
    .join('');
}

/** Runs at build time so the island ships HTML, not the highlighter. */
export async function highlightQuiz(questions: readonly QuizQuestion[]): Promise<QuizQuestionHtml[]> {
  const shiki = await getHighlighter();
  return questions.map((question) => ({
    ...question,
    prompt: richToHtml(shiki, question.prompt),
    options: question.options.map((option) => richToHtml(shiki, option)),
    ...(question.code
      ? {
          code: shiki.codeToHtml(question.code, { lang: LANG, themes: THEMES, defaultColor: false }),
        }
      : {}),
    ...(question.explanation ? { explanation: richToHtml(shiki, question.explanation) } : {}),
  }));
}
