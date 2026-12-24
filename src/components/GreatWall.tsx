import type { CSSProperties, RefObject } from 'react';
import { Link } from 'react-router-dom';
import { laneX, type RoadmapStop, type RoadmapUnit } from '../lib/roadmap';
import { Icon } from './Icon';

interface Props {
  units: RoadmapUnit[];
  lang: string;
  nextRef?: RefObject<HTMLAnchorElement | null>;
}

/** The roadmap as the Great Wall seen from above: units are gates, lessons are beacon towers. */
export function GreatWall({ units, lang, nextRef }: Props) {
  return (
    <div className="wall">
      {units.map((unit, u) => {
        const done = unit.stops.filter((s) => s.state === 'done').length;
        return (
          <section key={unit.id} className="wall__unit" aria-labelledby={`road-${unit.id}`}>
            <header className={`gate${done === unit.stops.length ? ' is-done' : ''}`}>
              <GateTower />
              <div className="gate__front">
                <div className="gate__sign">
                  <div>
                    <p className="eyebrow">{unit.label}</p>
                    <h3 id={`road-${unit.id}`}>{unit.title}</h3>
                    <p className="muted small">{unit.summary}</p>
                  </div>
                  <p className="road__count">
                    <b>
                      {done}/{unit.stops.length}
                    </b>{' '}
                    done
                  </p>
                </div>
              </div>
            </header>
            <ol className="wall__stops">
              {unit.stops.map((stop, i) => (
                <Tower key={stop.id} stop={stop} x={laneX(i, u % 2 === 1)} lang={lang} nextRef={nextRef} />
              ))}
              <li className="wall__line" role="presentation">
                <WallLine stops={unit.stops} mirrored={u % 2 === 1} last={u === units.length - 1} />
              </li>
            </ol>
          </section>
        );
      })}
    </div>
  );
}

/** Layers of one stretch of wall, from the shadow on the ground up to the paving. */
const LAYERS = ['side', 'merlons', 'parapet', 'walk', 'paving'];

/** The wall between the towers. Rows are equally tall, so each one is 100 units of the drawing. */
function WallLine({ stops, mirrored, last }: { stops: RoadmapStop[]; mirrored: boolean; last: boolean }) {
  const x = stops.map((_, i) => laneX(i, mirrored) * 100);
  const end = stops.length * 100;
  // The last stretch runs on behind the next gate, which may stand to one side. The whole wall ends at its last tower.
  const curve = (i: number) => (i < stops.length - 1 ? `C${x[i]} ${i * 100 + 100} ${x[i + 1]} ${i * 100 + 100} ${x[i + 1]} ${i * 100 + 150}` : last ? '' : `V${end + 100}`);
  const all = `M${x[0]} 0V50${stops.map((_, i) => curve(i)).join('')}`;
  // A finished lesson restores the stretch that leads on from its tower.
  const restored = stops
    .map((s, i) => (s.state === 'done' ? `${i === 0 ? `M${x[0]} 0V50` : `M${x[i]} ${i * 100 + 50}`}${curve(i)}` : ''))
    .join('');
  return (
    <svg viewBox={`0 0 100 ${end}`} preserveAspectRatio="none" aria-hidden="true">
      <path className="wall__shadow" d={all} />
      {LAYERS.map((layer) => (
        <path key={layer} className={`wall__${layer}`} d={all} />
      ))}
      {restored && (
        <g className="is-restored">
          {LAYERS.map((layer) => (
            <path key={layer} className={`wall__${layer}`} d={restored} />
          ))}
        </g>
      )}
    </svg>
  );
}

function Tower({ stop, x, lang, nextRef }: { stop: RoadmapStop; x: number; lang: string; nextRef?: Props['nextRef'] }) {
  return (
    <li className={`wall__stop is-${stop.state}${x < 0.5 ? ' is-left' : ''}`} style={{ '--x': x } as CSSProperties}>
      <Link to={stop.to} className="wall__link" ref={stop.state === 'next' ? nextRef : undefined}>
        <span className="tower" aria-hidden="true">
          <svg viewBox="0 0 88 104">
            <rect className="tower__shadow" x="16" y="26" width="76" height="78" rx="10" />
            <path className="tower__side" d="M5 58H83V92a8 8 0 0 1-8 8H13a8 8 0 0 1-8-8Z" />
            <path className="tower__seams" d="M5 80H83M5 90H83M24 74V80M62 74V80M14 80V90M44 80V90M74 80V90M30 90V100M58 90V100" />
            <path className="tower__windows" d="M20 96V88a5 5 0 0 1 10 0V96ZM39 96V88a5 5 0 0 1 10 0V96ZM58 96V88a5 5 0 0 1 10 0V96Z" />
            <rect className="tower__merlons" x="6" y="8" width="76" height="66" rx="7" />
            <rect className="tower__parapet" x="8" y="10" width="72" height="62" rx="6" />
            <rect className="tower__floor" x="15" y="17" width="58" height="48" rx="4" />
          </svg>
          <span className="tower__mark" lang={lang}>
            {stop.state === 'done' ? <Icon name="check" /> : stop.mark}
          </span>
          {stop.state === 'next' && <Beacon />}
        </span>
        <span className="wall__label">
          <span className="road__title">{stop.title}</span>
          <span className="road__sub" lang={lang}>
            {stop.sub}
          </span>
          {stop.state === 'done' && <span className="visually-hidden">Done</span>}
          {stop.state === 'next' && <span className="road__start">{stop.action}</span>}
        </span>
      </Link>
    </li>
  );
}

/** The signal fire on the tower that is up next. */
const Beacon = () => (
  <svg className="beacon" viewBox="0 0 40 52">
    <circle className="beacon__glow" cx="20" cy="28" r="20" />
    <path className="beacon__flame" d="M20 2C23 12 33 17 33 30A13 13 0 0 1 7 30C7 23 12 21 13 14 17 16 20 11 20 2Z" />
    <path className="beacon__core" d="M20 20C22 25 27 27 27 33A7 7 0 0 1 13 33C13 28 18 27 20 20Z" />
    <path className="beacon__bowl" d="M5 38H35L31 48A4 4 0 0 1 27 50H13A4 4 0 0 1 9 48Z" />
  </svg>
);

/** The gatehouse over the wall, seen from high up in front. */
const GateTower = () => (
  <svg className="gate__tower" viewBox="0 0 240 96" aria-hidden="true">
    <path className="gate__wood" d="M52 62H188V96H52Z" />
    <path className="gate__posts" d="M62 62V96M85 62V96M108 62V96M132 62V96M155 62V96M178 62V96" />
    <path className="gate__roof" d="M14 66C32 62 44 50 54 36H186C196 50 208 62 226 66 224 73 216 74 208 73H32C24 74 16 73 14 66Z" />
    <path className="gate__tiles" d="M70 38 56 72M92 38 84 72M112 38 110 72M128 38 130 72M148 38 156 72M170 38 184 72" />
    <path className="gate__wood" d="M76 24H164V38H76Z" />
    <path className="gate__roof" d="M44 30C58 27 68 18 76 7H164C172 18 182 27 196 30 194 36 188 37 182 36H58C52 37 46 36 44 30Z" />
    <path className="gate__tiles" d="M88 9 78 35M108 9 104 35M132 9 136 35M152 9 162 35" />
    <path className="gate__ridge" d="M72 7H168M50 37H190" />
  </svg>
);
