import { useSyncExternalStore } from 'react';

/**
 * Short feedback sounds for right and wrong answers, synthesized with the Web Audio API:
 * no files to download or cache, and nothing to license. A per-device preference
 * (on unless the learner turns it off), never synced.
 *
 * Sounds play on their own AudioContext, so they never cut off speech synthesis.
 */
const KEY = 'hanzi-trainer:sfx';

function read(): boolean {
  try {
    return localStorage.getItem(KEY) !== '0';
  } catch {
    return true;
  }
}

let enabled = read();
const listeners = new Set<() => void>();

export const isSfxEnabled = (): boolean => enabled;

export function setSfxEnabled(next: boolean): void {
  enabled = next;
  try {
    if (next) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, '0');
  } catch {
    // Storage blocked: keep the choice for this visit only.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useSfxEnabled(): boolean {
  return useSyncExternalStore(subscribe, isSfxEnabled, () => true);
}

type Ctx = typeof AudioContext;
let context: AudioContext | null = null;

function audio(): AudioContext | null {
  if (context) return context;
  const Ctor: Ctx | undefined =
    typeof window === 'undefined' ? undefined : (window.AudioContext ?? (window as unknown as { webkitAudioContext?: Ctx }).webkitAudioContext);
  if (!Ctor) return null;
  try {
    context = new Ctor();
  } catch {
    return null;
  }
  return context;
}

/** One soft note: a quick attack and an exponential fade, so it never clicks. */
function note(ctx: AudioContext, { freq, start, length, type, volume }: { freq: number; start: number; length: number; type: OscillatorType; volume: number }) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + length + 0.02);
}

export type Sfx = 'correct' | 'wrong';

/** Plays a feedback sound, unless sounds are off or the browser has no Web Audio. Returns whether it played. */
export function playSfx(kind: Sfx): boolean {
  if (!enabled) return false;
  const ctx = audio();
  if (!ctx) return false;
  if (ctx.state === 'suspended') void ctx.resume();
  const t = ctx.currentTime + 0.01;
  if (kind === 'correct') {
    // A bright rising pair, about 0.25 s.
    note(ctx, { freq: 659.25, start: t, length: 0.12, type: 'sine', volume: 0.16 });
    note(ctx, { freq: 987.77, start: t + 0.09, length: 0.17, type: 'sine', volume: 0.14 });
  } else {
    // A low, soft falling pair, under 0.3 s. Gentle, not a buzzer.
    note(ctx, { freq: 311.13, start: t, length: 0.14, type: 'triangle', volume: 0.18 });
    note(ctx, { freq: 233.08, start: t + 0.1, length: 0.17, type: 'triangle', volume: 0.16 });
  }
  return true;
}
