import { CourseList } from '../../components/CourseList';
import { VoiceNote } from '../../components/korean/SoundButton';
import { UnitList } from '../../components/korean/UnitList';
import { HANGUL_UNITS } from '../../lib/hangul';
import { COURSE_LESSONS, COURSE_UNITS, KOREAN_COURSE } from '../../lib/koreanCourse';
import { useProgress } from '../../state/ProgressContext';

export default function KoreanLessonsPage() {
  const { state } = useProgress();
  return (
    <section className="page library">
      <header className="page-head">
        <h1>
          Korean lessons<span className="h-zh" lang="ko" aria-hidden="true">한국어</span>
        </h1>
        <p>Start with the alphabet, then learn to speak: one grammar pattern per lesson, with a dialogue, new words and a quiz.</p>
      </header>
      <VoiceNote />

      <div className="section-head">
        <h2>Hangul course</h2>
      </div>
      <p className="muted">
        {HANGUL_UNITS.length} short units, from the first vowel to reading real words. Each one teaches a few letters, shows how
        they connect to letters you know, then quizzes you on them.
      </p>
      <UnitList cards={state.srs} detailed />

      <div className="section-head">
        <h2>Beginner Korean · Part 1</h2>
      </div>
      <p className="muted">
        {COURSE_LESSONS.length} lessons in {COURSE_UNITS.length} units, from saying hello to making weekend plans. Every lesson
        is open, so start wherever you like.
      </p>
      <CourseList course={KOREAN_COURSE} cards={state.srs} />
    </section>
  );
}
