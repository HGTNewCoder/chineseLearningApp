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
/** Matches --bg of each language skin and theme, for the browser and phone status bar. */
const BAR_COLOR: Record<'zh' | 'ko', Record<Theme, string>> = {
  zh: { light: '#fbf7f1', dark: '#191612' },
  ko: { light: '#f4f9f8', dark: '#0b1514' },
};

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
  const root = document.documentElement;
  root.dataset.theme = theme;
  const skin = root.dataset.lang === 'ko' ? 'ko' : 'zh';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BAR_COLOR[skin][theme]);
}

/** Re-colors the browser bar after the language skin changes. */
export const refreshThemeColor = (): void => apply();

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
