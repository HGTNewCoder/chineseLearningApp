import { useState } from 'react';
import glosses from '../data/context-glosses.json';
import contexts from '../data/word-contexts.json';
import { ContextRecording } from './ContextRecording';

const meanings: Record<string, string> = glosses;

/** The lesson mounts a fresh set of notes for each word being studied. */
export function WordContextNotes({ word }: { word: string }) {
  const examples = contexts.filter((example) => example.words.includes(word));
  const [selected, setSelected] = useState(0);
  const [open, setOpen] = useState(false);
  const example = examples[selected];
  if (!example) return null;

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
          <ContextRecording key={example.id} example={example} highlight={word} />
        </div>
      )}
    </details>
  );
}
