import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Question } from '../lib/hangulQuiz';
import type { Language } from '../lib/language';
import { useProgress } from '../state/ProgressContext';
import { Icon } from './Icon';
import { QuizRunner, type QuizResult } from './QuizRunner';

/** How many cards one review round holds. */
export const REVIEW_SIZE = 15;

interface Props {
  language: Language;
  /** Null while the words are loading. */
  questions: Question[] | null;
  error?: boolean;
  hasCards: boolean;
  /** Shown when there is nothing in the review deck yet. */
  emptyHint: string;
  /** Page the close button goes to. */
  exitTo: string;
  /** Changes with every new round. */
  round: number;
  /** Starts another round; `ahead` also takes cards that are not due. */
  onStart: (ahead: boolean) => void;
}

/** A review round as a quiz, with its loading, empty and finished screens. Shared by both languages. */
export function ReviewRound({ language, questions, error, hasCards, emptyHint, exitTo, round, onStart }: Props) {
  const { recordReview } = useProgress();
  const [result, setResult] = useState<QuizResult | null>(null);
  const start = () => {
    setResult(null);
    onStart(true);
  };

  if (result) {
    return (
      <section className="page quiz-page lesson-done">
        <p className="done-mark" aria-hidden="true">
          <Icon name="check" />
        </p>
        <h1>Review complete</h1>
        <p className="muted">
          {result.correct} of {result.total} right on the first try. Missed ones come back sooner.
        </p>
        <div className="button-row">
          <Link to={exitTo} className="btn btn-primary btn-large">
            Done
          </Link>
          <button className="btn" onClick={start}>
            Keep practicing
          </button>
        </div>
      </section>
    );
  }

  if (!questions) {
    return (
      <section className="page quiz-page empty-state">
        {error ? <h1>Couldn’t load your words. Check your connection and try again.</h1> : <p className="muted" role="status">Loading words…</p>}
      </section>
    );
  }

  if (questions.length === 0) {
    return (
      <section className="page quiz-page empty-state">
        <h1>{hasCards ? 'You’re all caught up' : 'Nothing to review yet'}</h1>
        <p className="muted">{hasCards ? 'Nothing is due right now. Come back later, or practice ahead of schedule.' : emptyHint}</p>
        <div className="button-row">
          {hasCards ? (
            <button className="btn btn-primary btn-large" onClick={start}>
              Practice ahead
            </button>
          ) : (
            <Link to={`/${language}/lessons`} className="btn btn-primary btn-large">
              Go to lessons
            </Link>
          )}
          <Link to={`/${language}`} className="btn">
            Home
          </Link>
        </div>
      </section>
    );
  }

  return (
    <QuizRunner
      key={round}
      questions={questions}
      label="Review"
      language={language}
      exitTo={exitTo}
      onAnswer={(question, correct) => recordReview(question.item.id, correct)}
      onFinish={setResult}
    />
  );
}
