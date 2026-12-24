import { useEffect, useState } from 'react';

export const lessMotion = () => typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Plays scenes one after another like a short video. `duration` says how long a scene stays, in ms; it may
 * wait for data first. With reduced motion it starts paused and waits for the learner to step through.
 */
export function usePlayback(total: number, duration: (scene: number) => number | Promise<number>) {
  const [at, setAt] = useState(0);
  const [run, setRun] = useState(0);
  const [playing, setPlaying] = useState(() => !lessMotion());
  // Only Pause freezes the drawing. Stepping by hand still plays the scene you land on.
  const [frozen, setFrozen] = useState(false);
  const last = at === total - 1;

  // Pausing stops the clock; playing again gives the current scene its full time.
  useEffect(() => {
    if (!playing || last) return;
    let timer = 0;
    let active = true;
    Promise.resolve(duration(at)).then((ms) => {
      if (active) timer = window.setTimeout(() => setAt((i) => i + 1), ms);
    });
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
    // `duration` only depends on the scene, and callers pass a new function each time.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, last, at, run, total]);

  return {
    at,
    run,
    playing,
    frozen,
    last,
    total,
    replay: () => {
      setAt(0);
      setRun((r) => r + 1);
      setPlaying(!lessMotion());
      setFrozen(false);
    },
    stepTo: (scene: number) => {
      setPlaying(false);
      setFrozen(false);
      setAt(scene);
    },
    toggle: () => {
      setPlaying(!playing);
      setFrozen(playing);
    },
  };
}
export type Playback = ReturnType<typeof usePlayback>;
