import type { Playback } from '../lib/playback';
import { speak, useVoice } from '../lib/speech';
import { Icon } from './Icon';

/** One bar per scene; the ones already shown are filled. */
export function PlayerTrack({ at, total }: Pick<Playback, 'at' | 'total'>) {
  if (total < 2) return null;
  return (
    <ol className="player__track" aria-label={`Scene ${at + 1} of ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <li key={i} className={i <= at ? 'is-seen' : ''} />
      ))}
    </ol>
  );
}

export function PlayerControls({ playback, say }: { playback: Playback; say: string }) {
  const voice = useVoice('zh');
  const { at, last, playing, total, replay, stepTo, toggle } = playback;
  return (
    <div className="player__controls">
      {total > 1 && (
        <button type="button" className="icon-button" onClick={() => stepTo(at - 1)} disabled={at === 0} aria-label="Previous scene">
          <Icon name="back" />
        </button>
      )}
      {last ? (
        <button type="button" className="btn btn-small" onClick={replay}>
          <Icon name="replay" />
          Watch again
        </button>
      ) : (
        <button type="button" className="btn btn-small" onClick={toggle}>
          <Icon name={playing ? 'pause' : 'play'} />
          {playing ? 'Pause' : 'Play'}
        </button>
      )}
      {total > 1 && (
        <button type="button" className="icon-button" onClick={() => stepTo(at + 1)} disabled={last} aria-label="Next scene">
          <Icon name="arrow" />
        </button>
      )}
      {voice && (
        <button type="button" className="icon-button say" onClick={() => speak(say, 'zh')} aria-label={`Play: ${say}`}>
          <Icon name="sound" />
        </button>
      )}
    </div>
  );
}
