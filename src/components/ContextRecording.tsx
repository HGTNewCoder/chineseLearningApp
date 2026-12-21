import { useState } from 'react';
import type contexts from '../data/word-contexts.json';
import { MandarinRecording } from './MandarinRecording';

const recordings = import.meta.glob<string>('../assets/audio/context/*.mp3', {
  eager: true,
  import: 'default',
  query: '?url',
});

export function ContextRecording({ example, highlight }: { example: (typeof contexts)[number]; highlight?: string }) {
  const [word, setWord] = useState(-1);
  const tokens = example.pinyin.match(/\s*\S+/g) ?? [];
  return (
    <>
      <p className="context-notes__chinese" lang="zh-Hans">
        {highlight ? example.chinese.split(highlight).map((part, i) => (
          <span key={i}>{i > 0 && <strong>{highlight}</strong>}{part}</span>
        )) : example.chinese}
      </p>
      <p className="context-notes__pinyin" lang="zh-Latn-pinyin">
        {tokens.map((text, i) => <span key={i} className={word === i ? 'listening-active' : undefined}>{text}</span>)}
      </p>
      <p className="context-notes__translation" lang="vi">
        {example.translation.map(({ from, text }, i) => {
          const next = example.translation[i + 1]?.from ?? tokens.length;
          return <span key={from} className={word >= from && word < next ? 'listening-active' : undefined}>{text}</span>;
        })}
      </p>
      <MandarinRecording src={recordings[`../assets/audio/context/${example.id}.mp3`]}
        label={`Mandarin audio: ${example.title}`} wordStarts={example.wordStarts} onWordChange={setWord} />
      <p className="context-notes__gloss" lang="vi"><strong>Chú giải</strong> · {example.note}</p>
    </>
  );
}
