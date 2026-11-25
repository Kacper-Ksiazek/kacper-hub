import { describe, expect, test } from 'vitest';
import type { QuizQuestion } from '../../lib/content/quiz';
import { inlineCodeParts, isRight, optionMark, scoreQuiz, shuffle, toggleAnswer } from './quiz-logic';

const single: QuizQuestion = { id: 'single', prompt: 'One?', options: ['a', 'b', 'c', 'd'], correct: ['B'] };
const multi: QuizQuestion = {
  id: 'multi',
  prompt: 'Many?',
  options: ['a', 'b', 'c', 'd'],
  correct: ['A', 'C'],
};

describe('toggleAnswer', () => {
  test('a single choice replaces the pick', () => {
    expect(toggleAnswer(['A'], 'C', false)).toEqual(['C']);
  });

  test('a multi-select toggles and keeps letter order', () => {
    expect(toggleAnswer(['C'], 'A', true)).toEqual(['A', 'C']);
    expect(toggleAnswer(['A', 'C'], 'A', true)).toEqual(['C']);
  });
});

describe('isRight', () => {
  test('needs exactly the correct letters', () => {
    expect(isRight(single, ['B'])).toBe(true);
    expect(isRight(multi, ['A', 'C'])).toBe(true);
    expect(isRight(multi, ['A'])).toBe(false);
    expect(isRight(multi, ['A', 'B', 'C'])).toBe(false);
    expect(isRight(single, undefined)).toBe(false);
  });
});

describe('scoreQuiz', () => {
  test('counts right answers and lists wrong ids', () => {
    expect(scoreQuiz([single, multi], { single: ['B'], multi: ['A'] })).toEqual({
      total: 2,
      right: 1,
      percent: 50,
      wrongIds: ['multi'],
    });
  });
});

describe('optionMark', () => {
  test('marks picked, wrong, and missed options', () => {
    expect(optionMark(multi, ['A', 'B'], 'A')).toBe('right');
    expect(optionMark(multi, ['A', 'B'], 'B')).toBe('wrong');
    expect(optionMark(multi, ['A', 'B'], 'C')).toBe('missed');
    expect(optionMark(multi, ['A', 'B'], 'D')).toBe('idle');
  });
});

describe('inlineCodeParts', () => {
  test('splits backtick spans into code parts', () => {
    expect(inlineCodeParts('call `set` here')).toEqual([
      { code: false, text: 'call ' },
      { code: true, text: 'set' },
      { code: false, text: ' here' },
    ]);
  });
});

describe('shuffle', () => {
  test('keeps every item, leaves the input alone, and follows the random source', () => {
    const input = ['a', 'b', 'c', 'd'];
    expect(shuffle(input, () => 0)).toEqual(['b', 'c', 'd', 'a']);
    expect(shuffle(input, () => 0.999)).toEqual(input);
    expect(input).toEqual(['a', 'b', 'c', 'd']);
    expect(shuffle(input).toSorted()).toEqual(input);
  });
});
