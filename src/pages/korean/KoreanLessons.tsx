import { VoiceNote } from '../../components/korean/SoundButton';
import { learnedIn, nextUnit } from '../../components/korean/UnitList';
import { RoadmapLevels } from '../../components/Roadmap';
import { HANGUL_UNITS } from '../../lib/hangul';
import { COURSE_LESSONS, COURSE_UNITS, KOREAN_COURSE } from '../../lib/koreanCourse';
import { courseRoad, type RoadmapUnit } from '../../lib/roadmap';
import { useProgress } from '../../state/ProgressContext';

/** The Hangul units as one stretch of road. Progress is counted from the letters learned. */
function hangulRoad(cards: Record<string, unknown>): RoadmapUnit[] {
  const next = nextUnit(cards);
  return [
    {
      id: 'hangul',
      label: 'Hangul',
      title: 'Learn to read',
      summary: 'From the first vowel to reading real words',
      stops: HANGUL_UNITS.map((unit) => {
        const learned = learnedIn(cards, unit);
        const started = learned > 0 && learned < unit.items.length;
        const letters = unit.items.slice(0, 6).map((item) => item.text).join(' ');
        return {
          id: unit.id,
          to: `/ko/lessons/${unit.slug}`,
          mark: unit.glyph,
          title: unit.title,
          sub: started ? `${letters} · ${learned}/${unit.items.length}` : letters,
          state: learned >= unit.items.length ? 'done' : unit === next ? 'next' : 'open',
          action: started ? 'Continue' : 'Start',
        };
      }),
    },
  ];
}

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
      <RoadmapLevels
        label="Course level"
        lang="ko"
        later="Part 2"
        levels={[
          {
            key: 'hangul',
            tab: 'Hangul',
            heading: 'Hangul course',
            intro: `${HANGUL_UNITS.length} short units. Each one teaches a few letters, shows how they connect to letters you know, then quizzes you on them.`,
            units: hangulRoad(state.srs),
          },
          {
            key: '1',
            tab: 'Part 1',
            heading: 'Beginner Korean · Part 1',
            intro: `${COURSE_LESSONS.length} lessons in ${COURSE_UNITS.length} units, from saying hello to making weekend plans. Every lesson is open, so start wherever you like.`,
            units: courseRoad(KOREAN_COURSE, 'Part 1', state.srs),
          },
        ]}
      />
    </section>
  );
}
