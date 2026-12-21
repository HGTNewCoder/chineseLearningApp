import { speakKorean, useKoreanVoice } from '../../lib/speech';
import { Icon } from '../Icon';

/** Plays Korean through the device voice. Renders nothing when the device has no Korean voice. */
export function SoundButton({ text, label = 'Play sound', className = 'btn btn-soft' }: { text: string; label?: string; className?: string }) {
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
export function VoiceNote() {
  const voice = useKoreanVoice();
  if (voice) return null;
  return (
    <p className="voice-note" role="note">
      This device has no Korean voice, so sounds and listening questions are hidden. Adding a Korean voice in your
      system’s speech settings turns them on.
    </p>
  );
}
