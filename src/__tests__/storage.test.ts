import { createInitialState, DEFAULT_SETTINGS, loadState, saveState, STORAGE_KEY } from '../lib/storage';

function fakeStore(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
  };
}

describe('storage', () => {
  it('returns a fresh state when nothing is stored', () => {
    expect(loadState(fakeStore())).toEqual(createInitialState());
  });

  it('round-trips saved state', () => {
    const store = fakeStore();
    const state = { ...loadState(store), lessons: { 'hsk1-1': { completedWordIds: ['我'] } } };
    expect(saveState(state, store)).toBe(true);
    expect(loadState(store)).toEqual(state);
  });

  it('keeps guest and account progress in separate saves', () => {
    const store = fakeStore();
    const guest = { ...loadState(store), activity: { '2026-11-27': 1 } };
    const first = { ...loadState(store, 'first'), activity: { '2026-11-27': 2 } };
    const second = { ...loadState(store, 'second'), activity: { '2026-11-27': 3 } };

    for (const state of [guest, first, second]) expect(saveState(state, store)).toBe(true);

    expect(loadState(store)).toEqual(guest);
    expect(loadState(store, 'first')).toEqual(first);
    expect(loadState(store, 'second')).toEqual(second);
    expect(loadState(store, 'another').activity).toEqual({});
  });

  it('preserves a legacy account save through guest startup and migrates it only for its owner', () => {
    const legacy = { ...createInitialState(), syncedUserId: 'first', activity: { '2026-11-27': 4 } };
    const store = fakeStore({ [STORAGE_KEY]: JSON.stringify(legacy) });

    expect(loadState(store, 'second').activity).toEqual({});
    expect(loadState(store).activity).toEqual({});
    saveState(loadState(store), store);
    expect(loadState(store, 'first')).toEqual(legacy);

    const reset = { ...legacy, activity: {}, resetAt: 100 };
    saveState(reset, store);
    expect(loadState(store, 'first')).toEqual(reset);
  });

  it('keeps legacy guest progress available only to guests', () => {
    const legacy = { ...createInitialState(), activity: { '2026-11-27': 5 } };
    const store = fakeStore({ [STORAGE_KEY]: JSON.stringify(legacy) });
    expect(loadState(store, 'first').activity).toEqual({});
    expect(loadState(store)).toEqual(legacy);
  });

  it('fills in settings added after the data was saved', () => {
    const saved = { version: 1, srs: {}, lessons: {}, settings: { showGrid: false } };
    const store = fakeStore({ [STORAGE_KEY]: JSON.stringify(saved) });
    expect(loadState(store).settings).toEqual({ ...DEFAULT_SETTINGS, showGrid: false });
  });

  it('ignores corrupt or unknown-version data', () => {
    expect(loadState(fakeStore({ [STORAGE_KEY]: '{not json' })).srs).toEqual({});
    expect(loadState(fakeStore({ [STORAGE_KEY]: JSON.stringify({ version: 99, srs: { a: 1 } }) })).srs).toEqual({});
  });

  it('reports failure instead of throwing when storage is blocked', () => {
    const blocked = {
      getItem: (): string | null => {
        throw new Error('SecurityError');
      },
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };
    expect(loadState(blocked).version).toBe(1);
    expect(saveState(loadState(blocked), blocked)).toBe(false);
  });
});
