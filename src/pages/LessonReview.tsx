import { useEffect, useState } from 'react';
import { REVIEW_SIZE, ReviewRound } from '../components/ReviewRound';
import { loadCards } from '../lib/chineseCourse';
import { buildCourseReview } from '../lib/courseQuiz';
import type { Question } from '../lib/hangulQuiz';
import { courseCards } from '../lib/language';
import { useVoice } from '../lib/speech';
import { buildQueue } from '../lib/srs';
import { useProgress } from '../state/ProgressContext';

/** Reviews the words and patterns of the Chinese lessons. Characters to write are reviewed in Practice. */
export default function LessonReviewPage() {
  const { state } = useProgress();
  const voice = useVoice('zh');
  const cards = courseCards(state.srs);
  const queue = (ahead: boolean) => buildQueue(cards, Date.now(), { size: REVIEW_SIZE, includeNotDue: ahead });

  const [ids, setIds] = useState<string[]>(() => queue(false));
  const [round, setRound] = useState(0);
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [failed, setFailed] = useState(false);

  // Built once per round: answering changes the cards, which must not reshuffle the quiz.
  useEffect(() => {
    let active = true;
    setQuestions(null);
    setFailed(false);
    loadCards(ids).then(
      (course) => active && setQuestions(buildCourseReview(course, ids, { listen: voice })),
      () => active && setFailed(true),
    );
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round]);

  if (!questions) {
    return (
      <section className="page quiz-page">
        {failed ? (
          <>
            <p role="alert">Your review couldn’t be loaded. Check your connection and try again.</p>
            <button className="btn btn-primary" onClick={() => setRound((r) => r + 1)}>
              Try again
            </button>
          </>
        ) : (
          <p className="muted" role="status">
            Loading…
          </p>
        )}
      </section>
    );
  }

  return (
    <ReviewRound
      language="zh"
      questions={questions}
      hasCards={Object.keys(cards).length > 0}
      emptyHint="Finish a lesson to add its words and pattern to your review deck."
      exitTo="/zh/lessons"
      round={round}
      onStart={(ahead) => {
        setIds(queue(ahead));
        setRound((r) => r + 1);
      }}
    />
  );
}
