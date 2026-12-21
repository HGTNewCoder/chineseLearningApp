import { VoiceNote } from '../../components/korean/SoundButton';
import { UnitList } from '../../components/korean/UnitList';
import { HANGUL_UNITS } from '../../lib/hangul';
import { useProgress } from '../../state/ProgressContext';

export default function KoreanLessonsPage() {
  const { state } = useProgress();
  return (
    <section className="page library">
      <header className="page-head">
        <h1>
          Hangul course<span className="h-zh" lang="ko" aria-hidden="true">한글</span>
        </h1>
        <p>
          {HANGUL_UNITS.length} short units, from the first vowel to reading real words. Each one teaches a few letters,
          shows how they connect to letters you know, then quizzes you on them.
        </p>
      </header>
      <VoiceNote />
      <UnitList cards={state.srs} detailed />
    </section>
  );
}
