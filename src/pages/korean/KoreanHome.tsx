import { Link } from 'react-router-dom';
import { GoalCard, greeting, Tiles } from '../../components/HomeParts';
import { Icon } from '../../components/Icon';
import { learnedIn, nextUnit, UnitList } from '../../components/korean/UnitList';
import { bestStreak } from '../../lib/dashboard';
import { HANGUL_UNITS } from '../../lib/hangul';
import { forLanguage } from '../../lib/language';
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
  const finished = HANGUL_UNITS.filter((u) => learnedIn(state.srs, u) >= u.items.length).length;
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
        ) : (
          <article className="card continue">
            <div className="continue__body">
              <h2>You can read Hangul</h2>
              <p className="muted">Every unit is done. Keep the letters fresh with short reviews.</p>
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
        <Link to="/ko/chart" className="card stat">
          <b>{cards.length}</b>
          Letters and words learned
        </Link>
        <Link to="/ko/lessons" className="card stat">
          <b>
            {finished}/{HANGUL_UNITS.length}
          </b>
          Units finished
        </Link>
      </div>

      <div className="section-head">
        <h2>Hangul course</h2>
        <Link to="/ko/lessons" className="text-link">
          See all units
        </Link>
      </div>
      <UnitList cards={state.srs} />
    </section>
  );
}
