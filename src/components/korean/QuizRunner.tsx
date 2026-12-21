import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Question } from '../../lib/hangulQuiz';
import { playSfx } from '../../lib/sfx';
import { speakKorean } from '../../lib/speech';
import { Icon } from '../Icon';

export interface QuizResult {
  /** Questions answered right on the first try. */
  correct: number;
  total: number;
}

interface Props {
  questions: Question[];
  /** Shown above each question, for example the unit name. */
  label: string;
  exitTo: string;
  /** Called once per question, on its first answer only. */
  onAnswer?: (question: Question, correct: boolean) => void;
  onFinish: (result: QuizResult) => void;
}

const PROMPT = { read: 'How is this read?', listen: 'Which one did you hear?', spell: 'Build the word' } as const;

/**
 * Runs a list of questions. A missed question comes back once at the end, so the learner
 * always finishes on a right answer. Keys 1–9 pick an option or tile, Backspace takes a tile back,
 * Enter continues. Each answer plays a short sound (unless sounds are off in Settings).
 */
export function QuizRunner({ questions, label, exitTo, onAnswer, onFinish }: Props) {
  const [queue, setQueue] = useState(questions);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  /** Spell questions: indexes of the tiles placed so far, in order. */
  const [tiles, setTiles] = useState<number[]>([]);
  const [correct, setCorrect] = useState(0);
  const answered = useRef(new Set<Question>());
  const continueRef = useRef<HTMLButtonElement>(null);

  const question = queue[index];
  const isRight = picked !== null && picked === question?.answer;
  const slots = question?.kind === 'spell' ? [...question.answer].length : 0;

  // Listening questions play as soon as they appear.
  useEffect(() => {
    if (question?.kind === 'listen') speakKorean(question.item.say);
  }, [question]);

  useEffect(() => {
    if (picked !== null) continueRef.current?.focus();
  }, [picked]);

  const choose = (option: string) => {
    if (picked !== null || !question) return;
    setPicked(option);
    const right = option === question.answer;
    playSfx(right ? 'correct' : 'wrong');
    if (!answered.current.has(question)) {
      answered.current.add(question);
      onAnswer?.(question, right);
      if (right) setCorrect((n) => n + 1);
      if (!right) setQueue((q) => [...q, question]);
    }
  };

  const placeTile = (i: number) => {
    if (picked !== null || !question || tiles.includes(i)) return;
    const next = [...tiles, i];
    setTiles(next);
    if (next.length === slots) choose(next.map((t) => question.options[t]).join(''));
  };

  const removeTile = () => {
    if (picked === null) setTiles((t) => t.slice(0, -1));
  };

  const next = () => {
    setPicked(null);
    setTiles([]);
    if (index + 1 >= queue.length) onFinish({ correct, total: questions.length });
    else setIndex(index + 1);
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.metaKey || event.ctrlKey || event.altKey || !question) return;
      if (question.kind === 'spell' && event.key === 'Backspace') return removeTile();
      const n = Number(event.key);
      if (picked !== null || !(n >= 1 && n <= question.options.length)) return;
      if (question.kind === 'spell') placeTile(n - 1);
      else choose(question.options[n - 1]);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!question) return null;
  const { item } = question;
  const isWord = [...item.text].length > 1;
  const spoken = question.word ?? { word: item.text, roman: item.roman, meaning: item.meaning };

  return (
    <section className="page quiz-page">
      <div className="quiz-bar">
        <Link to={exitTo} className="icon-button" aria-label="Leave">
          <Icon name="x" />
        </Link>
        <span
          className="progress"
          role="progressbar"
          aria-label="Progress"
          aria-valuemin={0}
          aria-valuemax={queue.length}
          aria-valuenow={index}
        >
          <span className="progress__bar" style={{ width: `${(index / queue.length) * 100}%` }} />
        </span>
        <span className="quiz-bar__count">
          {index + 1} / {queue.length}
        </span>
      </div>

      <div className="card quiz">
        <p className="eyebrow">{label}</p>
        <h1>{PROMPT[question.kind]}</h1>
        {question.kind === 'read' && (
          <span className={`quiz__glyph${isWord ? ' quiz__glyph--word' : ''}`} lang="ko">
            {item.text}
          </span>
        )}
        {question.kind === 'listen' && (
          <button type="button" className="quiz__listen" onClick={() => speakKorean(item.say)} aria-label="Play the sound again">
            <Icon name="sound" />
          </button>
        )}

        {question.kind === 'spell' ? (
          <>
            <p className="spell__target">
              <b>{question.word?.roman}</b> · “{question.word?.meaning}”
            </p>
            <div
              className={`spell__slots${picked === null ? '' : isRight ? ' is-correct' : ' is-wrong'}`}
              lang="ko"
              aria-label={`Your word: ${tiles.map((t) => question.options[t]).join('') || 'empty'}`}
              aria-live="polite"
            >
              {Array.from({ length: slots }, (_, i) => (
                <span key={i} className={`spell__slot${tiles[i] === undefined ? '' : ' is-filled'}`}>
                  {tiles[i] === undefined ? '' : question.options[tiles[i]]}
                </span>
              ))}
            </div>
            <div className="choices choices--tiles" role="group" aria-label="Syllables">
              {question.options.map((syllable, i) => (
                <button
                  key={i}
                  type="button"
                  className="choice choice--tile"
                  lang="ko"
                  disabled={picked !== null || tiles.includes(i)}
                  onClick={() => placeTile(i)}
                >
                  <kbd aria-hidden="true">{i + 1}</kbd>
                  {syllable}
                </button>
              ))}
            </div>
            <button type="button" className="btn btn-ghost spell__undo" onClick={removeTile} disabled={picked !== null || tiles.length === 0}>
              <Icon name="back" />
              Take back
            </button>
          </>
        ) : (
          <div className="choices" role="group" aria-label="Answers">
            {question.options.map((option, i) => {
              const state =
                picked === null ? '' : option === question.answer ? ' is-correct' : option === picked ? ' is-wrong' : '';
              return (
                <button
                  key={option}
                  type="button"
                  className={`choice${state}`}
                  lang={question.kind === 'listen' ? 'ko' : undefined}
                  disabled={picked !== null}
                  aria-pressed={picked === option}
                  onClick={() => choose(option)}
                >
                  <kbd aria-hidden="true">{i + 1}</kbd>
                  {option}
                  {state === ' is-correct' && <Icon name="check" />}
                  {state === ' is-wrong' && <Icon name="x" />}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {picked !== null && (
        <div className={`feedback ${isRight ? 'is-correct' : 'is-wrong'}`} role="status">
          <div>
            <p className="feedback__title">
              <Icon name={isRight ? 'check' : 'x'} />
              {isRight ? 'Correct' : 'Not quite'}
            </p>
            <p>
              <span lang="ko">{spoken.word}</span> is read <b>{spoken.roman}</b>
              {spoken.meaning ? ` and means “${spoken.meaning}”.` : '. '}
              {!spoken.meaning && item.sound}
              {!isRight && ' It will come back at the end.'}
            </p>
          </div>
          <button ref={continueRef} type="button" className="btn btn-primary btn-large" onClick={next}>
            Continue
            <Icon name="arrow" />
          </button>
        </div>
      )}
    </section>
  );
}
