import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { newDeckId } from '../lib/decks';
import { newCard, review } from '../lib/srs';
import { createInitialState, loadState, saveState, type AppState, type Settings } from '../lib/storage';
import { addActivity } from '../lib/streak';

interface ProgressApi {
  state: AppState;
  /** Records a practice result for a word already in (or new to) the deck. */
  recordReview: (wordId: string, passed: boolean) => void;
  /** Both tracks keep lesson progress. Only HSK words enter the review deck and daily counts. */
  completeLessonWord: (lessonId: string, wordId: string, track?: 'hsk' | 'roadmap') => void;
  updateSettings: (patch: Partial<Settings>) => void;
  /** Creates a deck (no id) or replaces an existing one's name and words; returns its id. */
  saveDeck: (deck: { name: string; wordIds: string[] }, id?: string) => string;
  deleteDeck: (id: string) => void;
  resetProgress: () => void;
  /** Replaces state wholesale (used by cloud sync). */
  replaceState: (update: (current: AppState) => AppState) => void;
}

const ProgressContext = createContext<ProgressApi | null>(null);

export function ProgressProvider({ children, userId = null }: { children: ReactNode; userId?: string | null }) {
  const [state, setState] = useState<AppState>(() => loadState(undefined, userId));

  useEffect(() => {
    saveState(state);
  }, [state]);

  const recordReview = useCallback((wordId: string, passed: boolean) => {
    setState((s) => {
      const now = Date.now();
      const card = s.srs[wordId] ?? newCard(now);
      return {
        ...s,
        srs: { ...s.srs, [wordId]: review(card, passed, now) },
        activity: addActivity(s.activity, new Date(now)),
      };
    });
  }, []);

  const completeLessonWord = useCallback((lessonId: string, wordId: string, track: 'hsk' | 'roadmap' = 'hsk') => {
    setState((s) => {
      const done = s.lessons[lessonId]?.completedWordIds ?? [];
      if (done.includes(wordId)) return s;
      const lessons = { ...s.lessons, [lessonId]: { completedWordIds: [...done, wordId] } };
      if (track === 'roadmap') return { ...s, lessons };
      const now = Date.now();
      return {
        ...s,
        srs: s.srs[wordId] ? s.srs : { ...s.srs, [wordId]: newCard(now) },
        lessons,
        activity: addActivity(s.activity, new Date(now)),
      };
    });
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setState((s) => ({ ...s, settings: { ...s.settings, ...patch }, settingsUpdatedAt: Date.now() }));
  }, []);

  const saveDeck = useCallback((deck: { name: string; wordIds: string[] }, id?: string) => {
    const deckId = id ?? newDeckId();
    const now = Date.now();
    setState((s) => ({
      ...s,
      decks: {
        ...s.decks,
        [deckId]: { name: deck.name, wordIds: deck.wordIds, createdAt: s.decks[deckId]?.createdAt ?? now, updatedAt: now },
      },
    }));
    return deckId;
  }, []);

  const deleteDeck = useCallback((id: string) => {
    setState((s) =>
      s.decks[id] ? { ...s, decks: { ...s.decks, [id]: { ...s.decks[id], wordIds: [], deleted: true, updatedAt: Date.now() } } } : s,
    );
  }, []);

  const resetProgress = useCallback(() => {
    setState((s) => ({
      ...createInitialState(),
      settings: s.settings,
      decks: s.decks,
      settingsUpdatedAt: s.settingsUpdatedAt,
      syncedUserId: s.syncedUserId,
      resetAt: Date.now(),
    }));
  }, []);

  const replaceState = useCallback((update: (current: AppState) => AppState) => setState(update), []);

  const api = useMemo(
    () => ({ state, recordReview, completeLessonWord, updateSettings, saveDeck, deleteDeck, resetProgress, replaceState }),
    [state, recordReview, completeLessonWord, updateSettings, saveDeck, deleteDeck, resetProgress, replaceState],
  );

  return <ProgressContext.Provider value={api}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressApi {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used inside <ProgressProvider>');
  return ctx;
}
