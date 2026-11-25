import { describe, expect, test } from 'vitest';
import { parseQuiz, quizFileFor, quizToText } from './quiz';

const question = { id: 'one', prompt: 'Pick B', options: ['a', 'b'], correct: ['B'] };

describe('quizFileFor', () => {
  test('puts the questions next to the entry', () => {
    expect(quizFileFor('react-native/reanimated-quiz.mdx')).toBe('react-native/reanimated-quiz.quiz.json');
  });
});

describe('parseQuiz', () => {
  test('accepts a valid quiz', () => {
    const { quiz, errors } = parseQuiz('q.json', JSON.stringify({ questions: [question] }));
    expect(errors).toEqual([]);
    expect(quiz?.questions).toHaveLength(1);
  });

  test('rejects a letter without an option, repeated letters, and duplicate ids', () => {
    const { errors } = parseQuiz(
      'q.json',
      JSON.stringify({ questions: [{ ...question, correct: ['C', 'C'] }, question] }),
    );
    expect(errors).toEqual([
      'q.json: questions.0.correct C has no option',
      'q.json: questions.0.correct correct letters must be unique',
      'q.json: questions.1.id duplicate id one',
    ]);
  });

  test('reports broken JSON', () => {
    expect(parseQuiz('q.json', '{').errors[0]).toMatch(/^q\.json: invalid JSON/);
  });
});

describe('quizToText', () => {
  test('lists options and the answer', () => {
    const { quiz } = parseQuiz('q.json', JSON.stringify({ questions: [question] }));
    expect(quizToText(quiz!)).toBe('## 1. Pick B\n\n- A. a\n- B. b\n\nAnswer: B');
  });
});
