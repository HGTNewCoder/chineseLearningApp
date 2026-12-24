import { useMemo, useState } from 'react';
import { REVIEW_SIZE, ReviewRound } from '../../components/ReviewRound';
import { buildReviewQuiz } from '../../lib/hangulQuiz';
import { KOREAN_VOCAB, vocabItem } from '../../lib/koreanVocab';
import { forLanguage } from '../../lib/language';
import { useKoreanVoice } from '../../lib/speech';
import { buildQueue } from '../../lib/srs';
import { useProgress } from '../../state/ProgressContext';
import { useWords } from '../../state/useWords';

export default function KoreanReviewPage() {
  const { state } = useProgress();
  const voice = useKoreanVoice();
  const cards = forLanguage(state.srs, 'ko');
  const queue = (ahead: boolean) => buildQueue(cards, Date.now(), { size: REVIEW_SIZE, includeNotDue: ahead });

  const [ids, setIds] = useState<string[]>(() => queue(false));
  const [round, setRound] = useState(0);

  const { words, error } = useWords(ids, KOREAN_VOCAB);
  // Built once per round: answering changes the cards, which must not reshuffle the quiz.
  const questions = useMemo(() => {
    if (!words) return null;
    const vocab = Object.fromEntries(ids.filter((id) => words[id]).map((id) => [id, vocabItem(words[id])]));
    return buildReviewQuiz(ids, { listen: voice, vocab });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round, words !== null]);

  return (
    <ReviewRound
      language="ko"
      questions={questions}
      error={Boolean(error)}
      hasCards={Object.keys(cards).length > 0}
      emptyHint="Finish a unit to add its letters and words to your review deck."
      exitTo="/ko"
      round={round}
      onStart={(ahead) => {
        setIds(queue(ahead));
        setRound((r) => r + 1);
      }}
    />
  );
}
