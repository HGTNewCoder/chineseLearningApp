import { useEffect, useState } from 'react';

/** Fetch a complete clip so the offline cache can serve it on later visits. */
export function MandarinRecording({ src, label }: { src: string; label: string }) {
  const [clip, setClip] = useState('');
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let objectUrl = '';
    setClip('');
    setFailed(false);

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
    <audio
      className="context-notes__audio"
      aria-label={label}
      controls
      preload="metadata"
      src={clip}
      onError={() => setFailed(true)}
    />
  );
}
