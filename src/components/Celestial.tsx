/** One auspicious cloud (祥云): puffy lobes with spiral curls and a trailing tail. */
function CloudShape() {
  return (
    <g className="cloud">
      <path
        className="cloud__body"
        d="M20 62a14 14 0 0 1 4-27a20 20 0 0 1 36-14a22 22 0 0 1 40 2a18 18 0 0 1 34 16a13 13 0 0 1-2 23Z"
      />
      <path
        className="cloud__line"
        d="M60 21a12 12 0 0 1 12 14a7 7 0 0 1-12-2a4 4 0 0 1 7-3M100 23a10 10 0 0 0-6 14a6 6 0 0 0 10-4M24 35a9 9 0 0 1 10 9a5 5 0 0 1-9 0M132 62c10 0 18 6 24 13M20 62c-8 0-14 4-18 9"
      />
    </g>
  );
}

function Cloud({ x, y, scale = 1, flip = false }: { x: number; y: number; scale?: number; flip?: boolean }) {
  const sx = flip ? -scale : scale;
  return (
    <g transform={`translate(${x} ${y}) scale(${sx} ${scale})${flip ? ' translate(-160 0)' : ''}`}>
      <CloudShape />
    </g>
  );
}

/** Fixed page backdrop: a soft sky with slowly drifting cloud bands and low mist. */
export function SkyBackdrop() {
  return (
    <div className="sky" aria-hidden="true">
      <div className="sky__glow" />
      <svg className="sky__band sky__band--high" viewBox="0 0 1200 200" preserveAspectRatio="xMidYMid slice">
        <Cloud x={40} y={30} scale={0.9} />
        <Cloud x={420} y={70} scale={0.6} flip />
        <Cloud x={760} y={20} scale={1.1} />
        <Cloud x={1080} y={90} scale={0.55} flip />
      </svg>
      <svg className="sky__band sky__band--low" viewBox="0 0 1200 200" preserveAspectRatio="xMidYMid slice">
        <Cloud x={-20} y={90} scale={1.2} flip />
        <Cloud x={300} y={40} scale={0.7} />
        <Cloud x={640} y={100} scale={1} flip />
        <Cloud x={980} y={50} scale={0.85} />
      </svg>
      <div className="sky__mist" />
    </div>
  );
}

/** The current theme selects a day or night landscape from the illustrated scrolls. */
export function HeroScene() {
  return <div className="hero-scene" aria-hidden="true" />;
}

/** Small cloud ornament used as a section divider. */
export function CloudDivider() {
  return (
    <svg className="cloud-divider" viewBox="0 0 320 40" aria-hidden="true" focusable="false">
      <path className="cloud-divider__line" d="M0 20H112M208 20H320" />
      <g transform="translate(120 2) scale(0.5)">
        <CloudShape />
      </g>
    </svg>
  );
}
