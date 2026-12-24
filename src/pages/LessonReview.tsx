import { useMemo, useState } from 'react';
import { REVIEW_SIZE, ReviewRound } from '../components/ReviewRound';
import { CHINESE_COURSE } from '../lib/chineseCourse';
import { buildCourseReview } from '../lib/courseQuiz';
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
  // Built once per round: answering changes the cards, which must not reshuffle the quiz.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const questions = useMemo(() => buildCourseReview(CHINESE_COURSE, ids, { listen: voice }), [round]);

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
