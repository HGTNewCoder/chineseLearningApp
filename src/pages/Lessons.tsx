import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { VoiceNote } from '../components/korean/SoundButton';
import { RoadmapLevels, type RoadmapLevel } from '../components/Roadmap';
import { CHINESE_COURSE } from '../lib/chineseCourse';
import { courseCards } from '../lib/language';
import { courseRoad } from '../lib/roadmap';
import { isDue } from '../lib/srs';
import { useProgress } from '../state/ProgressContext';

const INTRO: Record<string, string> = {
  'HSK 1': 'Sounds and tones first, then your first dialogues.',
  'HSK 2': 'Compare, explain and tell stories: the next step after HSK 1.',
};

/** The structured course, level by level. Writing characters is taught in Vocabulary. */
export default function LessonsPage() {
  const { state } = useProgress();
  const now = Date.now();
  const due = Object.values(courseCards(state.srs)).filter((c) => isDue(c, now)).length;
  const levels = Object.keys(INTRO).map((name): RoadmapLevel => {
    const units = CHINESE_COURSE.units.filter((u) => u.level === name);
    const lessons = units.flatMap((u) => u.lessons);
    return {
      key: name.replace('HSK ', ''),
      tab: name,
      heading: name,
      intro: (
        <>
          {INTRO[name]} {lessons.length} lessons teach all {lessons.flatMap((l) => l.words).length} {name} words in our list,
          which follows the HSK 3.0 syllabus. Every lesson is open, so start wherever you like. To write the characters, go
          to <Link to="/zh/vocabulary">Vocabulary</Link>.
        </>
      ),
      units: courseRoad(CHINESE_COURSE, name, state.srs),
    };
  });
  return (
    <section className="page library">
      <header className="page-head">
        <h1>
          Chinese lessons<span className="h-zh" lang="zh-Hans" aria-hidden="true">课程</span>
        </h1>
        <p>Learn to speak and read: one grammar pattern per lesson, with new words, a quiz and a dialogue.</p>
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
      <RoadmapLevels levels={levels} label="Course level" lang="zh-Hans" later="HSK 3–6" scenery="wall" />
    </section>
  );
}
