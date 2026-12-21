import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../../components/Icon';
import { QuizRunner, type QuizResult } from '../../components/korean/QuizRunner';
import { buildReviewQuiz, type Question } from '../../lib/hangulQuiz';
import { forLanguage } from '../../lib/language';
import { useKoreanVoice } from '../../lib/speech';
import { buildQueue } from '../../lib/srs';
import { useProgress } from '../../state/ProgressContext';

export const REVIEW_SIZE = 15;

export default function KoreanReviewPage() {
  const { state, recordReview } = useProgress();
  const voice = useKoreanVoice();
  const cards = forLanguage(state.srs, 'ko');
  const build = (ahead: boolean) =>
    buildReviewQuiz(buildQueue(cards, Date.now(), { size: REVIEW_SIZE, includeNotDue: ahead }), { listen: voice });

  const [questions, setQuestions] = useState<Question[]>(() => build(false));
  const [round, setRound] = useState(0);
  const [result, setResult] = useState<QuizResult | null>(null);

  const start = (ahead: boolean) => {
    setQuestions(build(ahead));
    setRound((r) => r + 1);
    setResult(null);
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
          <Link to="/ko" className="btn btn-primary btn-large">
            Done
          </Link>
          <button className="btn" onClick={() => start(true)}>
            Keep practicing
          </button>
        </div>
      </section>
    );
  }

  if (questions.length === 0) {
    const hasCards = Object.keys(cards).length > 0;
    return (
      <section className="page quiz-page empty-state">
        <h1>{hasCards ? 'You’re all caught up' : 'Nothing to review yet'}</h1>
        <p className="muted">
          {hasCards
            ? 'No letters are due right now. Come back later, or practice ahead of schedule.'
            : 'Finish a unit to add its letters to your review deck.'}
        </p>
        <div className="button-row">
          {hasCards ? (
            <button className="btn btn-primary btn-large" onClick={() => start(true)}>
              Practice ahead
            </button>
          ) : (
            <Link to="/ko/lessons" className="btn btn-primary btn-large">
              Go to lessons
            </Link>
          )}
          <Link to="/ko" className="btn">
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
      exitTo="/ko"
      onAnswer={(question, correct) => recordReview(question.item.id, correct)}
      onFinish={setResult}
    />
  );
}
