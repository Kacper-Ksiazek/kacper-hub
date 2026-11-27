import { describe, expect, test } from 'vitest';
import { escapeHtml, highlightQuiz, isSnippet } from './highlight';

describe('escapeHtml', () => {
  test('escapes markup characters', () => {
    expect(escapeHtml('<a href="x">&</a>')).toBe('&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;');
  });
});

describe('isSnippet', () => {
  test('keeps short spans inline and breaks out long or multi-statement code', () => {
    expect(isSnippet('null')).toBe(false);
    expect(isSnippet('offset.set(offset.get() + 10)')).toBe(false);
    expect(isSnippet("points.modify((list) => { 'worklet'; list.push(p); return list; })")).toBe(true);
    expect(isSnippet('a; b')).toBe(true);
  });
});

describe('highlightQuiz', () => {
  test('highlights code spans and the code block, keeps prose as escaped text', async () => {
    const [question] = await highlightQuiz([
      {
        id: 'q',
        prompt: 'Is `a < b` true?',
        code: 'const a = 1;',
        options: ['yes <b>', '`points.set([])`'],
        correct: ['A'],
      },
    ]);

    expect(question!.prompt.startsWith('Is <code class="quiz-inline"><span')).toBe(true);
    expect(question!.prompt).not.toContain('a < b');
    expect(question!.prompt.endsWith('</code> true?')).toBe(true);
    expect(question!.options[0]).toBe('yes &lt;b&gt;');
    expect(question!.options[1]).toContain('--shiki-dark');
    expect(question!.code).toMatch(/^<pre class="shiki/);
    expect(question!.correct).toEqual(['A']);
  });
});
