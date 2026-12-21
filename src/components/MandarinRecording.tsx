import { useEffect, useRef, useState } from 'react';
import '../styles/listening.css';

const speeds = [{ rate: 0.7, name: 'Slow' }, { rate: 1, name: 'Normal' }, { rate: 1.25, name: 'Fast' }];
interface RecordingProps {
  src: string;
  label: string;
  wordStarts?: readonly number[];
  onWordChange?: (word: number) => void;
}

/** Fetch a complete clip so the offline cache can serve it on later visits. */
export function MandarinRecording({ src, label, wordStarts, onWordChange }: RecordingProps) {
  const [clip, setClip] = useState('');
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [rate, setRate] = useState(1);
  const [playError, setPlayError] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    let objectUrl = '';
    setClip('');
    setFailed(false);
    setPlayError(false);

    async function load() {
      try {
        const response = await fetch(src, { signal: controller.signal });
        if (!response.ok) throw new Error('Audio unavailable');
        const blob = await response.blob();
        if (controller.signal.aborted) return;
        objectUrl = URL.createObjectURL(blob);
        setClip(objectUrl);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }
    void load();
    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [src, attempt]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !wordStarts || !onWordChange) return;
    let frame = 0;
    let previous = -1;
    const update = () => {
      let index = -1;
      if (!audio.ended && (audio.currentTime > 0 || !audio.paused)) {
        for (const start of wordStarts) {
          if (start > audio.currentTime) break;
          index++;
        }
      }
      if (index !== previous) {
        previous = index;
        onWordChange(index);
      }
    };
    // Native timeupdate can skip short words. Sample the media clock while playing,
    // then also update immediately on seeks and when playback finishes.
    const tick = () => {
      update();
      if (!audio.paused && !audio.ended) frame = requestAnimationFrame(tick);
    };
    const start = () => {
      cancelAnimationFrame(frame);
      tick();
    };
    const events = ['timeupdate', 'seeked', 'pause', 'ended'];
    audio.addEventListener('playing', start);
    events.forEach(event => audio.addEventListener(event, update));
    return () => {
      cancelAnimationFrame(frame);
      audio.removeEventListener('playing', start);
      events.forEach(event => audio.removeEventListener(event, update));
    };
  }, [clip, wordStarts, onWordChange]);

  if (failed) {
    return (
      <div>
        <p role="status">Couldn’t load the recording. Check your connection and try again.</p>
        <button type="button" className="btn" onClick={() => setAttempt((n) => n + 1)}>Retry audio</button>
      </div>
    );
  }
  if (!clip) return <p className="muted" role="status">Loading audio…</p>;
  return (
    <div className="listening-player">
      <audio
        ref={audioRef}
        className="context-notes__audio"
        aria-label={label}
        controls
        preload="metadata"
        src={clip}
        onPlay={() => setPlayError(false)}
        onRateChange={event => setRate(event.currentTarget.playbackRate)}
        onError={() => setFailed(true)}
      />
      <div className="listening-speeds" role="group" aria-label="Playback speed">
        {speeds.map(speed => <button key={speed.rate} type="button" aria-pressed={rate === speed.rate}
          onClick={() => {
            const audio = audioRef.current;
            if (!audio) return;
            audio.playbackRate = speed.rate;
            audio.preservesPitch = true;
            if (audio.ended) audio.currentTime = 0;
            if (audio.paused) void audio.play().catch(() => setPlayError(true));
          }}>
          {speed.name} <small>{speed.rate}×</small>
        </button>)}
      </div>
      {playError && <p role="status">Press play on the audio player to start listening.</p>}
    </div>
  );
}
