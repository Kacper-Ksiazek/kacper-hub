import { existsSync, readFileSync } from 'node:fs';
import { z } from 'astro/zod';
import { KEBAB_CASE, QUIZ_LETTERS } from './constants';

/**
 * One question. `correct` lists the letters of the right options. One letter is a single
 * choice; two or more make it a multi-select, scored all or nothing.
 */
export const quizQuestionSchema = z
  .object({
    id: z.string().regex(KEBAB_CASE, 'question id must be kebab-case'),
    prompt: z.string().min(1),
    code: z.string().min(1).optional(),
    options: z.array(z.string().min(1)).min(2).max(QUIZ_LETTERS.length),
    correct: z.array(z.enum(QUIZ_LETTERS)).min(1),
    explanation: z.string().min(1).optional(),
  })
  .superRefine((question, ctx) => {
    const letters = QUIZ_LETTERS.slice(0, question.options.length) as readonly string[];
    for (const letter of new Set(question.correct)) {
      if (!letters.includes(letter)) {
        ctx.addIssue({ code: 'custom', path: ['correct'], message: `${letter} has no option` });
      }
    }

    if (new Set(question.correct).size !== question.correct.length) {
      ctx.addIssue({ code: 'custom', path: ['correct'], message: 'correct letters must be unique' });
    }
  });

export const quizSchema = z
  .object({
    questions: z.array(quizQuestionSchema).min(1),
  })
  .superRefine((quiz, ctx) => {
    const seen = new Set<string>();
    quiz.questions.forEach((question, index) => {
      if (seen.has(question.id)) {
        ctx.addIssue({
          code: 'custom',
          path: ['questions', index, 'id'],
          message: `duplicate id ${question.id}`,
        });
      }
      seen.add(question.id);
    });
  });

export type QuizQuestion = z.output<typeof quizQuestionSchema>;
export type Quiz = z.output<typeof quizSchema>;

/** `content/a/b.mdx` → `content/a/b.quiz.json`: the questions sit next to the quiz entry. */
export function quizFileFor(entryFile: string): string {
  return entryFile.replace(/\.mdx?$/, '.quiz.json');
}

/** Parses a quiz file, returning readable errors prefixed with `label` instead of throwing. */
export function parseQuiz(label: string, raw: string): { quiz?: Quiz; errors: string[] } {
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch (error) {
    return { errors: [`${label}: invalid JSON (${(error as Error).message})`] };
  }

  const parsed = quizSchema.safeParse(json);
  if (parsed.success) return { quiz: parsed.data, errors: [] };

  return {
    errors: parsed.error.issues.map(
      (issue) => `${label}: ${issue.path.join('.') || 'quiz'} ${issue.message}`,
    ),
  };
}

/** Reads the quiz next to an entry file. A quiz entry without its file is an error. */
export function readQuizFor(
  entryFile: string,
  label = quizFileFor(entryFile),
): { quiz?: Quiz; errors: string[] } {
  const file = quizFileFor(entryFile);
  if (!existsSync(file)) return { errors: [`${label}: a quiz entry needs this file`] };

  return parseQuiz(label, readFileSync(file, 'utf8'));
}

/** Plain-text form for `llms-full.txt`: every question with its options and the answer. */
export function quizToText(quiz: Quiz): string {
  return quiz.questions
    .map((question, index) => {
      const lines = [`## ${index + 1}. ${question.prompt}`];
      if (question.code) lines.push('', '```tsx', question.code, '```');
      lines.push('', ...question.options.map((option, i) => `- ${QUIZ_LETTERS[i]}. ${option}`));
      lines.push('', `Answer: ${question.correct.join(', ')}`);
      if (question.explanation) lines.push('', question.explanation);
      return lines.join('\n');
    })
    .join('\n\n');
}
