import { Link } from 'react-router-dom';
import { HANGUL_UNITS, type HangulUnit } from '../../lib/hangul';
import { Icon } from '../Icon';

/** Review cards by id. An item counts as learned once it has a card. */
type Cards = Record<string, unknown>;

/**
 * Items of a unit the learner has met. Counted from review cards rather than per-unit lesson
 * records, so progress survives units being regrouped (item ids never change).
 */
export const learnedIn = (cards: Cards, unit: HangulUnit) => unit.items.filter((item) => item.id in cards).length;

/** The first unit with letters still to learn, or undefined when the course is done. */
export const nextUnit = (cards: Cards) => HANGUL_UNITS.find((u) => learnedIn(cards, u) < u.items.length);

export function UnitList({ cards, detailed = false }: { cards: Cards; detailed?: boolean }) {
  const current = nextUnit(cards);
  return (
    <ol className="units">
      {HANGUL_UNITS.map((unit, i) => {
        const learned = learnedIn(cards, unit);
        const done = learned >= unit.items.length;
        const state = done ? ' is-done' : unit === current ? ' is-current' : '';
        return (
          <li key={unit.id}>
            <Link to={`/ko/lessons/${unit.slug}`} className={`card unit${state}`}>
              <span className={`unit__glyph${[...unit.glyph].length > 1 ? ' unit__glyph--long' : ''}`} lang="ko" aria-hidden="true">
                {unit.glyph}
              </span>
              <div className="unit__body">
                <h3>
                  <span className="visually-hidden">Unit {i + 1}: </span>
                  {unit.title}
                </h3>
                <p>
                  {detailed && learned > 0 && !done ? `${learned} of ${unit.items.length} learned` : unit.summary}
                </p>
                {detailed && (
                  <p lang="ko">{unit.items.slice(0, 6).map((item) => item.text).join(' ')}</p>
                )}
              </div>
              {done ? (
                <span className="unit__state">
                  <Icon name="check" />
                  <span className="visually-hidden">Done</span>
                </span>
              ) : unit === current && learned > 0 ? (
                <span className="pill">In progress</span>
              ) : unit === current ? (
                <span className="pill">Up next</span>
              ) : null}
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
