import { Link } from 'react-router-dom';
import { CourseList } from '../components/CourseList';
import { Icon } from '../components/Icon';
import { VoiceNote } from '../components/korean/SoundButton';
import { CHINESE_COURSE } from '../lib/chineseCourse';
import { courseCards } from '../lib/language';
import { isDue } from '../lib/srs';
import { useProgress } from '../state/ProgressContext';

/** The structured HSK 1 course. Writing characters is taught in Vocabulary. */
export default function LessonsPage() {
  const { state } = useProgress();
  const now = Date.now();
  const due = Object.values(courseCards(state.srs)).filter((c) => isDue(c, now)).length;
  return (
    <section className="page library">
      <header className="page-head">
        <h1>
          Chinese lessons<span className="h-zh" lang="zh-Hans" aria-hidden="true">课程</span>
        </h1>
        <p>Learn to speak and read: one grammar pattern per lesson, with a dialogue, new words and a quiz.</p>
      </header>
      <VoiceNote language="zh" />
      {due > 0 && (
        <p>
          <Link to={CHINESE_COURSE.reviewPath} className="btn btn-primary">
            Review {due} {due === 1 ? 'card' : 'cards'}
            <Icon name="arrow" />
          </Link>
        </p>
      )}

      <div className="section-head">
        <h2>HSK 1</h2>
      </div>
      <p className="muted">
        {CHINESE_COURSE.lessons.length} lessons in {CHINESE_COURSE.units.length} units, following the HSK 3.0 syllabus: sounds and
        tones first, then all {CHINESE_COURSE.items.length} HSK 1 words in our list. Every lesson is open, so start wherever you
        like. To write the characters, go to <Link to="/zh/vocabulary">Vocabulary</Link>.
      </p>
      <CourseList course={CHINESE_COURSE} cards={state.srs} />
    </section>
  );
}
