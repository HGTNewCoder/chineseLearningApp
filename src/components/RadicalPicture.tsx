import type { CSSProperties } from 'react';
import { PICTURES, type Shape } from '../lib/radicalPictures';

function Drawn({ shape }: { shape: Shape }) {
  const [color, at, a, b, c] = shape;
  const paint: CSSProperties = { ['--paint' as string]: `var(--pic-${color})` };
  if (typeof at === 'number') return <ellipse className="pic-fill" style={paint} cx={at} cy={a} rx={b} ry={c ?? b} />;
  return <path className={a ? 'pic-line' : 'pic-fill'} style={paint} d={at} strokeWidth={a} />;
}

/** `faded` puts it in the background, for a character drawn on top. */
export function RadicalPicture({ id, faded = false }: { id: string; faded?: boolean }) {
  return (
    <g className={faded ? 'pic is-faded' : 'pic'}>
      {PICTURES[id].map((shape, i) => (
        <Drawn key={i} shape={shape} />
      ))}
    </g>
  );
}
