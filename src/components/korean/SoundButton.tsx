import type { ReactNode } from 'react';
import { LANGUAGE_INFO, type Language } from '../../lib/language';
import { speakKorean, useKoreanVoice, useVoice } from '../../lib/speech';
import { Icon } from '../Icon';

/** Plays Korean through the device voice. Renders nothing when the device has no Korean voice. */
export function SoundButton({ text, label = 'Play sound', className = 'btn btn-soft' }: { text: string; label?: ReactNode; className?: string }) {
  const voice = useKoreanVoice();
  if (!voice) return null;
  return (
    <button type="button" className={className} onClick={() => speakKorean(text)}>
      <Icon name="sound" />
      {label}
    </button>
  );
}

/** Explains why there are no play buttons, once per page. */
export function VoiceNote({ language = 'ko' }: { language?: Language }) {
  const voice = useVoice(language);
  const { name } = LANGUAGE_INFO[language];
  if (voice) return null;
  return (
    <p className="voice-note" role="note">
      This device has no {name} voice, so sounds and listening questions are hidden. Adding a {name} voice in your
      system’s speech settings turns them on.
    </p>
  );
}
