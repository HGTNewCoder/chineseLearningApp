// Decorative "celestial court above a sea of clouds" artwork, drawn as inline SVG so it
// costs no image requests, follows the colour tokens in light and dark mode, and stays sharp.
// Everything here is aria-hidden: it carries no information.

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

/** A red-crowned crane (丹顶鹤) in flight: long neck forward, legs trailing, one wing raised. Faces left. */
function Crane({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g className="crane" transform={`translate(${x} ${y}) scale(${scale})`}>
      <path className="crane__body" d="M2 8Q8 7 13 8.5Q18 10 23 9.5Q19 11.5 13 11Q7 10 2 8Z" />
      <path className="crane__line" d="M23 9.6L37 11.2M23 9.4L36 9.4M12 9Q15 2 24 -2M14 9.5Q19 4 27 3" />
      <circle className="crane__crown" cx="2.2" cy="7.6" r="1.3" />
    </g>
  );
}

/** A two-tier hall with upturned eaves, standing on a platform. Drawn around (0,0) = platform centre. */
function Hall({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} className="hall">
      <path d="M-46 0h92v6h-92zM-40 -2h80v2h-80z" />
      <path d="M-30 -14h60v12h-60z" />
      <path className="hall__light" d="M-22 -11h6v8h-6zM-8 -11h16v8h-16zM16 -11h6v8h-6z" />
      <path d="M-52 -14q30-4 52-20q22 16 52 20l-8 4q-24-4-44-16q-20 12-44 16z" />
      <path d="M-16 -34h32v9h-32z" />
      <path d="M-28 -33q16-4 28-16q12 12 28 16l-6 3q-12-3-22-11q-10 8-22 11z" />
      <path d="M-1 -49h2v-10h-2z" />
      <circle cx="0" cy="-61" r="2.5" />
    </g>
  );
}

/** Hero artwork: distant peaks, a floating island with a celestial hall, cranes and a cloud sea. */
export function HeroScene({ className = '' }: { className?: string }) {
  return (
    <svg
      className={`hero-scene ${className}`}
      viewBox="0 0 800 240"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id="hs-orb" cx="50%" cy="50%" r="50%">
          <stop offset="0%" className="hs-orb-core" />
          <stop offset="55%" className="hs-orb-core" />
          <stop offset="100%" className="hs-orb-halo" />
        </radialGradient>
        <linearGradient id="hs-far" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" className="hs-far-top" />
          <stop offset="100%" className="hs-far-bottom" />
        </linearGradient>
      </defs>

      <circle className="hs-orb" cx="690" cy="96" r="44" fill="url(#hs-orb)" />

      {/* Distant ink-wash peaks */}
      <path
        fill="url(#hs-far)"
        d="M0 176Q40 150 70 158Q100 118 128 104Q150 122 168 150Q196 132 214 140Q246 96 270 86Q296 114 318 150Q350 138 380 160L380 240H0Z"
      />
      <path
        fill="url(#hs-far)"
        d="M430 170Q470 146 500 152Q520 130 540 126Q560 140 580 160Q620 144 660 150Q700 120 730 112Q760 130 800 150L800 240H430Z"
      />

      {/* Cranes */}
      <g className="hs-crane">
        <Crane x={394} y={106} scale={1.1} />
        <Crane x={432} y={94} scale={0.85} />
        <Crane x={366} y={126} scale={0.7} />
      </g>

      {/* Small far pavilion on the left peak */}
      <g className="hs-far-hall">
        <Hall x={270} y={92} scale={0.3} />
      </g>

      {/* Floating island with the main hall */}
      <path className="hs-island" d="M470 128Q520 116 556 115Q604 116 642 128Q622 150 596 164Q574 196 556 214Q540 190 520 166Q492 150 470 128Z" />
      <path className="hs-island-edge" d="M470 128Q520 116 556 115Q604 116 642 128" />
      <Hall x={556} y={116} scale={0.9} />

      {/* Cloud sea */}
      <path
        className="hs-sea hs-sea--back"
        d="M0 206Q40 188 80 200T160 200T240 200T320 200T400 200T480 200T560 200T640 200T720 200T800 200V240H0Z"
      />
      <Cloud x={20} y={150} scale={0.7} />
      <Cloud x={600} y={156} scale={0.8} flip />
      <Cloud x={330} y={168} scale={0.55} />
      <path
        className="hs-sea"
        d="M0 222Q50 206 100 218T200 218T300 218T400 218T500 218T600 218T700 218T800 218V240H0Z"
      />
    </svg>
  );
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
