import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import type { QuizLetter } from '../../lib/content/constants';
import type { QuizQuestionHtml as QuizQuestion } from './highlight';
import {
  isMultiple,
  isRight,
  letterAt,
  optionMark,
  scoreQuiz,
  shuffle,
  toggleAnswer,
  type OptionMark,
  type QuizAnswers,
} from './quiz-logic';
import './quiz-runner.css';

interface Props {
  questions: QuizQuestion[];
}

const MARK_LABEL: Record<Exclude<OptionMark, 'idle'>, string> = {
  right: 'Your pick, correct',
  wrong: 'Your pick',
  missed: 'Correct',
};

// Question text arrives as HTML highlighted at build time by highlight.ts, from the repo's own JSON.
function Rich({ text }: { text: string }) {
  return <span dangerouslySetInnerHTML={{ __html: text }} />;
}

function Code({ code }: { code: string }) {
  return <div className="quiz-code" dangerouslySetInnerHTML={{ __html: code }} />;
}

/** A question after its answer is locked: every option marked, then the explanation. */
function Revealed({ question, picked }: { question: QuizQuestion; picked: readonly QuizLetter[] }) {
  return (
    <>
      <ul className="quiz-review-options">
        {question.options.map((option, optionIndex) => {
          const letter = letterAt(optionIndex);
          const mark = optionMark(question, picked, letter);
          return (
            <li key={letter} className={`quiz-option is-${mark}`}>
              <span className="quiz-letter">{letter}</span>
              <span className="quiz-option-text">
                <Rich text={option} />
              </span>
              {mark !== 'idle' && <span className="quiz-mark">{MARK_LABEL[mark]}</span>}
            </li>
          );
        })}
      </ul>
      {question.explanation && (
        <p className="quiz-explanation">
          <Rich text={question.explanation} />
        </p>
      )}
    </>
  );
}

export default function QuizRunner({ questions }: Props) {
  // Every round asks in a fresh random order; the island is client-only, so no server order to match.
  const [round, setRound] = useState<string[]>(() => shuffle(questions.map((question) => question.id)));
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswers>({});
  const [revealed, setRevealed] = useState(false);
  const [finished, setFinished] = useState(false);
  const root = useRef<HTMLElement>(null);
  const nextButton = useRef<HTMLButtonElement>(null);

  const byId = new Map(questions.map((question) => [question.id, question]));
  const current = round.map((id) => byId.get(id)!);
  const question = current[index]!;
  const picked = answers[question.id] ?? [];
  const multiple = isMultiple(question);
  const isLast = index === current.length - 1;
  const progress = finished ? 100 : Math.round(((index + (revealed ? 1 : 0)) / current.length) * 100);
  const right = revealed && isRight(question, picked);

  // A single choice locks on the first pick; a multi-select locks on Check.
  function pick(letter: QuizLetter) {
    if (revealed) return;
    setAnswers((prev) => ({
      ...prev,
      [question.id]: toggleAnswer(prev[question.id] ?? [], letter, multiple),
    }));
    if (!multiple) setRevealed(true);
  }

  function check() {
    if (picked.length > 0) setRevealed(true);
  }

  function next() {
    if (!revealed) return;
    setRevealed(false);
    if (isLast) setFinished(true);
    else setIndex(index + 1);
  }

  function restart(ids: string[]) {
    setAnswers((prev) => Object.fromEntries(Object.entries(prev).filter(([id]) => !ids.includes(id))));
    setRound(shuffle(ids));
    setIndex(0);
    setRevealed(false);
    setFinished(false);
  }

  const mounted = useRef(false);
  useEffect(() => {
    // Keep the quiz in view as questions change, but do not jump there on page load.
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    root.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [finished, index, round]);

  // Move focus to Next once the answer shows, so Enter keeps the pace.
  useEffect(() => {
    if (revealed) nextButton.current?.focus({ preventScroll: true });
  }, [revealed]);

  // Shortcuts work only while focus is inside the quiz: A..F picks, Enter checks or moves on.
  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (finished || event.metaKey || event.ctrlKey || event.altKey) return;
    const letterIndex = 'abcdef'.indexOf(event.key.toLowerCase());
    if (letterIndex >= 0 && letterIndex < question.options.length) {
      event.preventDefault();
      pick(letterAt(letterIndex));
    }
    if (event.key === 'Enter' && !(event.target as HTMLElement).closest('button')) {
      event.preventDefault();
      if (revealed) next();
      else check();
    }
  }

  const score = scoreQuiz(current, answers);

  return (
    <section className="quiz" ref={root} aria-label="Quiz" onKeyDown={onKeyDown}>
      <div className="quiz-progress">
        <span className="quiz-progress-label">
          {finished ? 'Summary' : `Question ${index + 1} of ${current.length}`}
        </span>
        <div
          className="quiz-progress-track"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
        >
          <div className="quiz-progress-fill" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {!finished && (
        <div className={`quiz-card${revealed ? (right ? ' is-right' : ' is-wrong') : ''}`}>
          {revealed && (
            <p className="quiz-review-status" aria-live="polite">
              {right ? 'Right' : 'Wrong'}
            </p>
          )}
          <p className="quiz-prompt">
            <Rich text={question.prompt} />
          </p>
          {question.code && <Code code={question.code} />}
          {revealed ? (
            <Revealed question={question} picked={picked} />
          ) : (
            <>
              <p className="quiz-hint">{multiple ? 'Select all that apply, then check.' : 'Select one answer.'}</p>
              <div className="quiz-options" role={multiple ? 'group' : 'radiogroup'}>
                {question.options.map((option, optionIndex) => {
                  const letter = letterAt(optionIndex);
                  const selected = picked.includes(letter);
                  return (
                    <label key={letter} className={`quiz-option${selected ? ' is-selected' : ''}`}>
                      <input
                        type={multiple ? 'checkbox' : 'radio'}
                        name={`quiz-${question.id}`}
                        checked={selected}
                        onChange={() => pick(letter)}
                      />
                      <span className="quiz-letter">{letter}</span>
                      <span className="quiz-option-text">
                        <Rich text={option} />
                      </span>
                    </label>
                  );
                })}
              </div>
            </>
          )}
          <div className="quiz-actions">
            {revealed ? (
              <button type="button" className="quiz-button is-primary" ref={nextButton} onClick={next}>
                {isLast ? 'See summary' : 'Next'}
              </button>
            ) : (
              multiple && (
                <button
                  type="button"
                  className="quiz-button is-primary"
                  disabled={picked.length === 0}
                  onClick={check}
                >
                  Check
                </button>
              )
            )}
          </div>
        </div>
      )}

      {finished && (
        <div className="quiz-summary">
          <div className="quiz-score">
            <strong>
              {score.right} / {score.total}
            </strong>
            <span>{score.percent}% right</span>
          </div>
          <div className="quiz-actions">
            {score.wrongIds.length > 0 && (
              <button
                type="button"
                className="quiz-button is-primary"
                onClick={() => restart(score.wrongIds)}
              >
                Retry {score.wrongIds.length} wrong
              </button>
            )}
            <button
              type="button"
              className="quiz-button"
              onClick={() => restart(questions.map((item) => item.id))}
            >
              Start over
            </button>
          </div>
          <ol className="quiz-review">
            {current.map((item) => {
              const mine = answers[item.id] ?? [];
              const itemRight = isRight(item, mine);
              return (
                <li key={item.id} className={`quiz-review-item ${itemRight ? 'is-right' : 'is-wrong'}`}>
                  <p className="quiz-review-status">{itemRight ? 'Right' : 'Wrong'}</p>
                  <p className="quiz-prompt">
                    <Rich text={item.prompt} />
                  </p>
                  {item.code && <Code code={item.code} />}
                  <Revealed question={item} picked={mine} />
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </section>
  );
}
