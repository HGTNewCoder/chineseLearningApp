import { Link } from 'react-router-dom';
import { ChartCard, ColumnChart, DonutChart, Heatmap, ProgressBars, useContainerWidth } from '../components/Charts';
import { GoalCard, greeting, Tiles } from '../components/HomeParts';
import { Icon } from '../components/Icon';
import { CHINESE_OUTLINE } from '../lib/chineseCourse';
import { lessonLabel, nextLesson as nextCourseLesson, unitOfLesson } from '../lib/course';
import { bestStreak, heatmapWeeks, lastDays, levelProgress, STAGES, stageCounts } from '../lib/dashboard';
import { courseCards, writingCards } from '../lib/language';
import { isDue } from '../lib/srs';
import { currentStreak, dayKey } from '../lib/streak';
import { LESSONS, levelName } from '../lib/vocab';
import { learnedWords } from '../lib/vocabSource';
import type { Lesson } from '../lib/types';
import { useProgress } from '../state/ProgressContext';
import { useSync } from '../sync/SyncProvider';

const STAGE_COLORS = STAGES.map((_, i) => `var(--chart-stage-${i + 1})`);
const STAGE_NOTES = ['Just learned or missed', 'Next review in 1 day', 'In 3 days', 'In 7 days', 'In 14 days'];

const shortDate = (d: Date) => d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
const longDate = (d: Date) => d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });

/** Chinese home: the next lesson, today's goal, a few numbers and the progress charts. */
export function HomePage() {
  const { state } = useProgress();
  const sync = useSync();
  const now = new Date();
  const srs = writingCards(state.srs);
  const cards = Object.values(srs);
  const due = cards.filter((c) => isDue(c, now.getTime())).length;
  const doneCount = (lesson: Lesson) => learnedWords(srs, lesson);
  const nextLesson = LESSONS.find((l) => doneCount(l) < l.wordIds.length);
  const course = courseCards(state.srs);
  const courseDue = Object.values(course).filter((c) => isDue(c, now.getTime())).length;
  const courseNext = nextCourseLesson(CHINESE_OUTLINE, course);
  const today = state.activity[dayKey(now)] ?? 0;
  const goal = state.settings.dailyGoal;
  const streak = currentStreak(state.activity, now);
  const isNew = cards.length === 0;

  return (
    <section className="page home">
      <header className="hello">
        <div>
          <p className="hello__eyebrow">{greeting(now)}</p>
          <h1>{isNew ? 'Learn to write Chinese, stroke by stroke' : due > 0 ? 'Time for a quick review' : 'Keep your streak going'}</h1>
          {isNew && (
            <p className="hello__lead">
              Follow the HSK lessons from your first character to HSK 9. Watch each stroke, then write it yourself.
            </p>
          )}
        </div>
      </header>

      <div className="grid-top">
        {nextLesson ? (
          <article className="card continue">
            <Tiles chars={[...nextLesson.wordIds.join('')]} lang="zh-Hans" />
            <div className="continue__body">
              <p className="eyebrow">
                {levelName(nextLesson.hsk)} · Lesson {nextLesson.number}
              </p>
              <h2>{doneCount(nextLesson) > 0 ? 'Continue your lesson' : isNew ? 'Your first lesson' : 'Next lesson'}</h2>
              <p className="muted" lang="zh-Hans">
                {nextLesson.wordIds.slice(0, 5).join(' ')}
              </p>
              <span
                className="progress"
                role="progressbar"
                aria-label="Lesson progress"
                aria-valuemin={0}
                aria-valuemax={nextLesson.wordIds.length}
                aria-valuenow={doneCount(nextLesson)}
              >
                <span className="progress__bar" style={{ width: `${(doneCount(nextLesson) / nextLesson.wordIds.length) * 100}%` }} />
              </span>
              <p className="muted small">
                {doneCount(nextLesson)} of {nextLesson.wordIds.length} words
              </p>
              <Link to={`/zh/vocabulary/${nextLesson.id}`} className="btn btn-primary btn-large">
                {isNew ? `Start lesson ${nextLesson.number}` : 'Continue lesson'}
                <Icon name="arrow" />
              </Link>
            </div>
          </article>
        ) : (
          <article className="card continue">
            <div className="continue__body">
              <h2>Every lesson done</h2>
              <p className="muted">You have learned every HSK word. Keep them fresh with reviews.</p>
            </div>
          </article>
        )}
        <GoalCard today={today} goal={goal} streak={streak} best={bestStreak(state.activity)} />
      </div>

      <div className="stats">
        <Link to="/zh/practice" className="card stat">
          <b>{due}</b>
          Due for review
        </Link>
        <Link to="/zh/flashcards" className="card stat">
          <b>{cards.length}</b>
          Words learned
        </Link>
        <Link to="/zh/vocabulary" className="card stat">
          <b>{LESSONS.filter((l) => doneCount(l) >= l.wordIds.length).length}</b>
          Lessons finished
        </Link>
      </div>

      <div className="section-head">
        <h2>Speak and read</h2>
        <Link to="/zh/lessons">All lessons</Link>
      </div>
      <ul className="units units--wide">
        {courseNext && (
          <li>
            <Link to={`/zh/lessons/${courseNext.slug}`} className="card unit is-current">
              <span className="unit__glyph unit__glyph--long" aria-hidden="true">
                {CHINESE_OUTLINE.lessons.indexOf(courseNext) + 1}
              </span>
              <div className="unit__body">
                <h3>{courseNext.title}</h3>
                <p>{unitOfLesson(CHINESE_OUTLINE, courseNext).level} · {lessonLabel(CHINESE_OUTLINE, courseNext)}</p>
              </div>
              <span className="pill">Up next</span>
            </Link>
          </li>
        )}
        {courseDue > 0 && (
          <li>
            <Link to="/zh/review" className="card unit">
              <span className="unit__glyph unit__glyph--long" aria-hidden="true">
                {courseDue}
              </span>
              <div className="unit__body">
                <h3>Review your lessons</h3>
                <p>Words and patterns that are due</p>
              </div>
            </Link>
          </li>
        )}
      </ul>

      {sync.enabled && sync.status === 'signed-out' && Object.keys(state.srs).length > 0 && (
        <p className="hint">
          Your progress is saved in this browser only. <Link to="/account">Log in or create an account</Link> to keep it
          safe and use it on other devices.
        </p>
      )}

      <div className="section-head">
        <h2>Your progress</h2>
      </div>
      {isNew ? <p className="dash-empty">Finish your first lesson to see your progress charts here.</p> : <Dashboard />}
    </section>
  );
}

function Dashboard() {
  const { state } = useProgress();
  const now = new Date();
  const goal = state.settings.dailyGoal;

  const days = lastDays(state.activity, 30, now);
  const total30 = days.reduce((n, d) => n + d.count, 0);
  const activeDays = days.filter((d) => d.count > 0).length;
  const activity = days.map((d, i) => ({
    key: d.day,
    label: longDate(d.date),
    value: d.count,
    axisLabel: i === days.length - 1 ? 'Today' : (days.length - 1 - i) % 7 === 0 ? shortDate(d.date) : undefined,
  }));

  const srs = writingCards(state.srs);
  const stages = stageCounts(srs);
  const segments = STAGES.map((label, i) => ({
    label,
    value: stages[i],
    color: STAGE_COLORS[i],
    note: STAGE_NOTES[i],
  }));

  const levels = levelProgress(srs);
  const levelRows = levels.map((l) => ({
    label: levelName(l.hsk),
    total: l.total,
    parts: [
      { label: 'Mastered', value: l.mastered, color: 'var(--chart-stage-5)' },
      { label: 'Learning', value: l.learned - l.mastered, color: 'var(--chart-stage-2)' },
    ],
  }));

  return (
    <div className="dash-grid">
      <ChartCard
        className="span-2"
        title="Daily activity"
        subtitle={`${total30.toLocaleString()} words practiced on ${activeDays} of the last 30 days`}
        table={{ columns: ['Day', 'Words'], rows: days.map((d) => [longDate(d.date), d.count]) }}
      >
        <ColumnChart
          data={activity}
          unit="words"
          goal={{ value: goal, label: `Goal ${goal}` }}
          ariaLabel="Words practiced per day, last 30 days"
        />
      </ChartCard>

      <ChartCard
        className="span-2"
        title="Memory strength"
        subtitle="Your words by review stage"
        table={{ columns: ['Stage', 'Words'], rows: segments.map((s) => [s.label, s.value]) }}
      >
        <DonutChart segments={segments} centerLabel="words learned" />
      </ChartCard>

      <ChartCard
        className="span-2"
        title="HSK levels"
        subtitle="Words learned in each level"
        table={{
          columns: ['Level', 'Mastered', 'Learning', 'Total words'],
          rows: levels.map((l) => [levelName(l.hsk), l.mastered, l.learned - l.mastered, l.total]),
        }}
      >
        <ProgressBars rows={levelRows} />
      </ChartCard>

      <StudyCalendar activity={state.activity} goal={goal} now={now} />
    </div>
  );
}

const LEVEL_NAMES = ['No practice', 'Under half your goal', 'Under your goal', 'Goal reached', 'Twice your goal'];

function heatLevel(count: number, goal: number): number {
  if (count <= 0) return 0;
  if (count < goal / 2) return 1;
  if (count < goal) return 2;
  if (count < goal * 2) return 3;
  return 4;
}

function StudyCalendar({ activity, goal, now }: { activity: Record<string, number>; goal: number; now: Date }) {
  const [ref, width] = useContainerWidth<HTMLDivElement>();
  // As many ~12px weeks as fit, up to a year; cells then grow to fill the row.
  const count = Math.min(52, Math.max(8, Math.floor((width - 28) / 15)));
  const cell = Math.min(18, Math.floor((width - 28) / count) - 3);
  const grid = heatmapWeeks(activity, count, now);
  const weeks = grid.map((week) =>
    week.map((d) =>
      d ? { key: d.day, label: longDate(d.date), value: d.count, level: heatLevel(d.count, goal) } : null,
    ),
  );
  const monthLabel = (w: number) => {
    const first = grid[w][0]!;
    const prev = grid[w - 1]?.[0];
    return !prev || prev.date.getMonth() !== first.date.getMonth()
      ? first.date.toLocaleDateString(undefined, { month: 'short' })
      : undefined;
  };
  const days = grid.flat().filter((d) => d !== null);
  const goalDays = days.filter((d) => d.count >= goal).length;

  return (
    <ChartCard
      className="span-2"
      title="Study calendar"
      subtitle={`Daily goal reached on ${goalDays} of the last ${days.length} days`}
      table={{
        columns: ['Day', 'Words'],
        rows: days.filter((d) => d.count > 0).map((d) => [longDate(d.date), d.count]),
      }}
    >
      <div ref={ref}>
        <Heatmap weeks={weeks} monthLabel={monthLabel} unit="words" cell={cell} />
      </div>
      <div className="heat-legend" aria-hidden="true">
        <span>Less</span>
        {LEVEL_NAMES.map((name, i) => (
          <span key={name} className={`heat-legend__cell heat-${i}`} title={name} />
        ))}
        <span>More</span>
        <span className="heat-legend__note">Last shade = twice your daily goal</span>
      </div>
    </ChartCard>
  );
}
