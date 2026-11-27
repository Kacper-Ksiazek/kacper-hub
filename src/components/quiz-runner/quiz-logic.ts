import { QUIZ_LETTERS, type QuizLetter } from '../../lib/content/constants';
import type { QuizQuestion } from '../../lib/content/quiz';

/** Picked letters per question id. */
export type QuizAnswers = Record<string, QuizLetter[]>;

export type OptionMark = 'right' | 'wrong' | 'missed' | 'idle';

export interface QuizScore {
  total: number;
  right: number;
  percent: number;
  wrongIds: string[];
}

export function isMultiple(question: QuizQuestion): boolean {
  return question.correct.length > 1;
}

export function letterAt(index: number): QuizLetter {
  return QUIZ_LETTERS[index]!;
}

/** A single choice replaces the pick; a multi-select toggles the letter and keeps A..F order. */
export function toggleAnswer(
  picked: readonly QuizLetter[],
  letter: QuizLetter,
  multiple: boolean,
): QuizLetter[] {
  if (!multiple) return [letter];

  const next = picked.includes(letter) ? picked.filter((item) => item !== letter) : [...picked, letter];
  return QUIZ_LETTERS.filter((item) => next.includes(item));
}

/** All or nothing: the picked letters must be exactly the correct ones. */
export function isRight(question: QuizQuestion, picked: readonly QuizLetter[] = []): boolean {
  return (
    picked.length === question.correct.length && question.correct.every((letter) => picked.includes(letter))
  );
}

export function scoreQuiz(questions: readonly QuizQuestion[], answers: QuizAnswers): QuizScore {
  const wrongIds = questions
    .filter((question) => !isRight(question, answers[question.id]))
    .map((question) => question.id);
  const right = questions.length - wrongIds.length;
  const percent = questions.length === 0 ? 0 : Math.round((right / questions.length) * 100);
  return { total: questions.length, right, percent, wrongIds };
}

/** How the summary paints one option: picked and right, picked and wrong, or right but not picked. */
export function optionMark(
  question: QuizQuestion,
  picked: readonly QuizLetter[] = [],
  letter: QuizLetter,
): OptionMark {
  const isCorrect = question.correct.includes(letter);
  const isPicked = picked.includes(letter);
  if (isPicked && isCorrect) return 'right';
  if (isPicked) return 'wrong';
  if (isCorrect) return 'missed';
  return 'idle';
}

/** Splits `a \`b\` c` into text and inline-code parts so prose in JSON can carry code spans. */
export function inlineCodeParts(text: string): { code: boolean; text: string }[] {
  return text
    .split('`')
    .map((part, index) => ({ code: index % 2 === 1, text: part }))
    .filter((part) => part.text.length > 0);
}

/** Fisher-Yates on a copy; `random` is injectable so tests stay deterministic. */
export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [result[index], result[other]] = [result[other]!, result[index]!];
  }
  return result;
}
