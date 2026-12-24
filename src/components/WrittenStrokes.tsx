import type { CharacterJson } from 'hanzi-writer';
import { useId } from 'react';
import { medianLength, medianToPath } from '../lib/hanzi';
import { STROKE_MS } from '../lib/wordScenes';

/** Draws a character stroke by stroke, in an SVG group that already has the stroke data's coordinates. */
export function WrittenStrokes({ data, ghost = true }: { data: CharacterJson; ghost?: boolean }) {
  const clip = `write-${useId().replace(/[^\w-]/g, '')}`;
  return data.strokes.map((d, i) => {
    const length = medianLength(data.medians[i]) + 200;
    return (
      <g key={i}>
        {ghost && <path d={d} className="player__ghost" />}
        <clipPath id={`${clip}-${i}`}>
          <path d={d} />
        </clipPath>
        <path
          d={medianToPath(data.medians[i])}
          clipPath={`url(#${clip}-${i})`}
          className="player__pen"
          style={{ strokeDasharray: length, strokeDashoffset: length, animationDelay: `${i * STROKE_MS}ms`, animationDuration: `${STROKE_MS}ms` }}
        />
      </g>
    );
  });
}
