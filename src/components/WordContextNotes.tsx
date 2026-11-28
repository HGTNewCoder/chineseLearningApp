import { useState } from 'react';
import glosses from '../data/context-glosses.json';
import contexts from '../data/word-contexts.json';
import { MandarinRecording } from './MandarinRecording';

const recordings = import.meta.glob<string>('../assets/audio/context/*.mp3', {
  eager: true,
  import: 'default',
  query: '?url',
});

const meanings: Record<string, string> = glosses;

/** The lesson mounts a fresh set of notes for each word being studied. */
export function WordContextNotes({ word }: { word: string }) {
  const examples = contexts.filter((example) => example.words.includes(word));
  const [selected, setSelected] = useState(0);
  const [open, setOpen] = useState(false);
  const example = examples[selected];
  if (!example) return null;
  const audioSrc = recordings[`../assets/audio/context/${example.id}.mp3`];

  return (
    <details className="study-disclosure context-notes" onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary>Words in context</summary>
      {open && (
        <div className="context-notes__body">
          <p className="context-notes__meaning">
            <strong lang="zh-Hans">{word}</strong> · <span lang="vi">{meanings[word]}</span>
          </p>
          {examples.length > 1 ? (
            <label className="context-notes__choose">
              Example
              <select value={selected} onChange={(event) => setSelected(Number(event.target.value))}>
                {examples.map((entry, index) => (
                  <option key={entry.id} value={index}>{entry.kind} · {entry.title}</option>
                ))}
              </select>
            </label>
          ) : (
            <h3 className="context-notes__title">{example.kind} · {example.title}</h3>
          )}
          <p className="context-notes__chinese" lang="zh-Hans">
            {example.chinese.split(word).map((part, index) => (
              <span key={index}>{index > 0 && <strong>{word}</strong>}{part}</span>
            ))}
          </p>
          <p className="context-notes__pinyin" lang="zh-Latn">{example.pinyin}</p>
          <MandarinRecording key={example.id} src={audioSrc} label={`Mandarin audio: ${example.title}`} />
          <p className="context-notes__translation" lang="vi">{example.vietnamese}</p>
          <p className="context-notes__gloss" lang="vi"><strong>Chú giải</strong> · {example.note}</p>
        </div>
      )}
    </details>
  );
}
