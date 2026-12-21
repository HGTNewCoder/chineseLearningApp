import { useSyncExternalStore } from 'react';

/**
 * Korean audio through the browser's speech synthesis (Web Speech API). Nothing is downloaded:
 * the voice comes from the device, so availability varies. When no Korean voice is installed
 * the app hides play buttons and listening questions instead of reading Korean with the wrong voice.
 */
const synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;

const findVoice = () => synth?.getVoices().find((v) => v.lang.toLowerCase().replace('_', '-').startsWith('ko')) ?? null;

let voice: SpeechSynthesisVoice | null = findVoice();
const listeners = new Set<() => void>();

// Voices load asynchronously in most browsers.
synth?.addEventListener?.('voiceschanged', () => {
  voice = findVoice();
  listeners.forEach((listener) => listener());
});

export const hasKoreanVoice = () => voice !== null;

export function speakKorean(text: string): boolean {
  if (!synth || !voice) return false;
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = voice.lang;
  utterance.voice = voice;
  utterance.rate = 0.8;
  synth.speak(utterance);
  return true;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Whether this device can read Korean aloud. */
export function useKoreanVoice(): boolean {
  return useSyncExternalStore(subscribe, hasKoreanVoice, () => false);
}
