import { useSyncExternalStore } from 'react';

/**
 * Light or dark appearance. Until the user picks one it follows the device setting.
 * It's a per-device preference, so it lives in its own key and is never synced.
 *
 * The chosen theme is written to `<html data-theme>`, which the colour tokens in
 * global.css key off. A tiny inline script in index.html does the same before the
 * first paint, so a dark-mode user never sees a light flash.
 */
export type Theme = 'light' | 'dark';
export type ThemeChoice = Theme | 'system';

const KEY = 'hanzi-trainer:theme';
/** Matches --sky-top in each theme, for the browser and phone status bar. */
const BAR_COLOR: Record<Theme, string> = { light: '#e9eee6', dark: '#0c1322' };

function readChoice(): ThemeChoice {
  try {
    const raw = localStorage.getItem(KEY);
    return raw === 'light' || raw === 'dark' ? raw : 'system';
  } catch {
    return 'system';
  }
}

const media =
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-color-scheme: dark)')
    : null;

let choice: ThemeChoice = readChoice();
const listeners = new Set<() => void>();

const systemTheme = (): Theme => (media?.matches ? 'dark' : 'light');

export const getThemeChoice = (): ThemeChoice => choice;
export const getTheme = (): Theme => (choice === 'system' ? systemTheme() : choice);

function apply() {
  if (typeof document === 'undefined') return;
  const theme = getTheme();
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BAR_COLOR[theme]);
}

function notify() {
  apply();
  listeners.forEach((listener) => listener());
}

export function setThemeChoice(next: ThemeChoice): void {
  choice = next;
  try {
    if (next === 'system') localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, next);
  } catch {
    // Storage blocked: keep the choice for this visit only.
  }
  notify();
}

/** Flips between light and dark from whatever is showing now. */
export const toggleTheme = (): void => setThemeChoice(getTheme() === 'dark' ? 'light' : 'dark');

// Follow the device when it switches (e.g. at sunset), unless the user picked a theme.
media?.addEventListener?.('change', () => {
  if (choice === 'system') notify();
});
apply();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The theme on screen right now. */
export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, getTheme, () => 'light');
}

/** What the user picked: light, dark, or follow the device. */
export function useThemeChoice(): ThemeChoice {
  return useSyncExternalStore(subscribe, getThemeChoice, () => 'system');
}
