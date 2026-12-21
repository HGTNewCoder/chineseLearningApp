import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const KEY = 'hanzi-trainer:sfx';

class FakeAudioContext {
  static created = 0;
  state = 'running';
  currentTime = 0;
  destination = {};
  oscillators: { type: string; start: ReturnType<typeof vi.fn>; stop: ReturnType<typeof vi.fn> }[] = [];
  constructor() {
    FakeAudioContext.created++;
    contexts.push(this);
  }
  createOscillator() {
    const osc = { type: '', frequency: { setValueAtTime: vi.fn() }, connect: (n: unknown) => n, start: vi.fn(), stop: vi.fn() };
    this.oscillators.push(osc);
    return osc;
  }
  createGain() {
    return { gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() }, connect: (n: unknown) => n };
  }
  resume = vi.fn();
}
let contexts: FakeAudioContext[] = [];

async function load() {
  vi.resetModules();
  return import('../lib/sfx');
}

beforeEach(() => {
  contexts = [];
  localStorage.clear();
});
afterEach(() => {
  delete (window as { AudioContext?: unknown }).AudioContext;
});

it('is on by default and remembers being turned off', async () => {
  let sfx = await load();
  expect(sfx.isSfxEnabled()).toBe(true);
  sfx.setSfxEnabled(false);
  expect(localStorage.getItem(KEY)).toBe('0');
  sfx = await load();
  expect(sfx.isSfxEnabled()).toBe(false);
  sfx.setSfxEnabled(true);
  expect(localStorage.getItem(KEY)).toBeNull();
});

it('does nothing when the browser has no Web Audio', async () => {
  const sfx = await load();
  expect(sfx.playSfx('correct')).toBe(false);
});

it('plays two short notes on one shared context, and stays quiet when off', async () => {
  (window as { AudioContext?: unknown }).AudioContext = FakeAudioContext;
  const sfx = await load();
  expect(sfx.playSfx('correct')).toBe(true);
  expect(sfx.playSfx('wrong')).toBe(true);
  expect(contexts).toHaveLength(1);
  const [ctx] = contexts;
  expect(ctx.oscillators).toHaveLength(4);
  // Every note has stopped within 0.3 s of the sound starting.
  for (const osc of ctx.oscillators) expect(osc.stop.mock.calls[0][0]).toBeLessThanOrEqual(0.3 + 1e-9);

  sfx.setSfxEnabled(false);
  expect(sfx.playSfx('correct')).toBe(false);
  expect(ctx.oscillators).toHaveLength(4);
});
