import { Link } from 'react-router-dom';
import { GoalCard, greeting, Tiles } from '../../components/HomeParts';
import { Icon } from '../../components/Icon';
import { learnedIn, nextUnit, UnitList } from '../../components/korean/UnitList';
import { Roadmap } from '../../components/Roadmap';
import { bestStreak } from '../../lib/dashboard';
import { HANGUL_UNITS } from '../../lib/hangul';
import { lessonDone, lessonLabel, nextLesson, unitOfLesson } from '../../lib/course';
import { COURSE_LESSONS, KOREAN_COURSE } from '../../lib/koreanCourse';
import { forLanguage } from '../../lib/language';
import { courseRoad } from '../../lib/roadmap';
import { isDue } from '../../lib/srs';
import { currentStreak, dayKey } from '../../lib/streak';
import { useProgress } from '../../state/ProgressContext';

/** Roughly how long a unit takes: a quick look at each item, then one or two questions on it. */
const minutesFor = (items: number) => Math.max(2, Math.round(items * 0.6));

export function KoreanHomePage() {
  const { state } = useProgress();
  const now = new Date();
  const cards = Object.values(forLanguage(state.srs, 'ko'));
  const due = cards.filter((c) => isDue(c, now.getTime())).length;
  const unit = nextUnit(state.srs);
  const unitNumber = unit ? HANGUL_UNITS.indexOf(unit) + 1 : 0;
  const learned = unit ? learnedIn(state.srs, unit) : 0;
  const finished =
    HANGUL_UNITS.filter((u) => learnedIn(state.srs, u) >= u.items.length).length +
    COURSE_LESSONS.filter((l) => lessonDone(state.srs, l)).length;
  const total = HANGUL_UNITS.length + COURSE_LESSONS.length;
  const lesson = unit ? undefined : nextLesson(KOREAN_COURSE, state.srs);
  // Home shows only the unit being studied; the whole road is on the Lessons page.
  const currentSlug = unitOfLesson(KOREAN_COURSE, lesson ?? COURSE_LESSONS[COURSE_LESSONS.length - 1]).slug;
  const currentRoad = courseRoad(KOREAN_COURSE, 'Part 1', state.srs).filter((u) => u.id === currentSlug);
  const isNew = cards.length === 0;

  return (
    <section className="page home">
      <header className="hello">
        <div>
          <p className="hello__eyebrow">{greeting(now)}</p>
          <h1>{isNew ? 'Learn to read Korean' : due > 0 ? 'Time for a quick review' : 'Keep your streak going'}</h1>
          {isNew && (
            <p className="hello__lead">
              Start with the alphabet. In {HANGUL_UNITS.length} short units you go from single letters to reading real words.
            </p>
          )}
        </div>
      </header>

      <div className="grid-top">
        {unit ? (
          <article className="card continue">
            <Tiles chars={unit.items.map((i) => i.text)} lang="ko" />
            <div className="continue__body">
              <p className="eyebrow">Hangul · Unit {unitNumber}</p>
              <h2>{unit.title}</h2>
              <span
                className="progress"
                role="progressbar"
                aria-label="Unit progress"
                aria-valuemin={0}
                aria-valuemax={unit.items.length}
                aria-valuenow={learned}
              >
                <span className="progress__bar" style={{ width: `${(learned / unit.items.length) * 100}%` }} />
              </span>
              <p className="muted small">
                {learned} of {unit.items.length} learned · about {minutesFor(unit.items.length - learned)} minutes
              </p>
              <Link to={`/ko/lessons/${unit.slug}`} className="btn btn-primary btn-large">
                {learned > 0 ? 'Continue unit' : unitNumber === 1 ? 'Start the first unit' : 'Start unit'}
                <Icon name="arrow" />
              </Link>
            </div>
          </article>
        ) : lesson ? (
          <article className="card continue">
            <Tiles chars={[...lesson.words.map((w) => w.text).filter((ko) => [...ko].length <= 2), '한', '국', '어'].slice(0, 3)} lang="ko" />
            <div className="continue__body">
              <p className="eyebrow">Beginner Korean · {lessonLabel(KOREAN_COURSE, lesson)}</p>
              <h2>{lesson.title}</h2>
              <p className="muted small" lang="ko">
                {lesson.pattern}
              </p>
              <Link to={`/ko/lessons/${lesson.slug}`} className="btn btn-primary btn-large">
                {COURSE_LESSONS.indexOf(lesson) === 0 ? 'Start speaking Korean' : 'Start lesson'}
                <Icon name="arrow" />
              </Link>
            </div>
          </article>
        ) : (
          <article className="card continue">
            <div className="continue__body">
              <h2>Part 1 is done</h2>
              <p className="muted">You have finished every lesson. Keep the words and patterns fresh with short reviews.</p>
              <Link to="/ko/review" className="btn btn-primary btn-large">
                Review now
              </Link>
            </div>
          </article>
        )}
        <GoalCard
          today={state.activity[dayKey(now)] ?? 0}
          goal={state.settings.dailyGoal}
          streak={currentStreak(state.activity, now)}
          best={bestStreak(state.activity)}
        />
      </div>

      <div className="stats">
        <Link to="/ko/review" className="card stat">
          <b>{due}</b>
          Due for review
        </Link>
        <Link to="/ko/vocabulary" className="card stat">
          <b>{cards.length}</b>
          Letters and words learned
        </Link>
        <Link to="/ko/lessons" className="card stat">
          <b>
            {finished}/{total}
          </b>
          Lessons finished
        </Link>
      </div>

      <div className="section-head">
        <h2>{unit ? 'Hangul course' : 'Beginner Korean'}</h2>
        <Link to="/ko/lessons" className="text-link">
          See all lessons
        </Link>
      </div>
      {unit ? <UnitList cards={state.srs} /> : <Roadmap units={currentRoad} lang="ko" />}
    </section>
  );
}
