import type { CharacterJson } from 'hanzi-writer';
import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import type { CharPart } from '../data/chinese/characters';
import type { CourseWord } from '../lib/course';
import { loadCharData, loadedCharData } from '../lib/hanzi';
import { usePlayback } from '../lib/playback';
import { speak, useVoice } from '../lib/speech';
import { sceneDuration, wordNote, wordScenes, type Scene } from '../lib/wordScenes';
import { PlayerControls, PlayerTrack } from './PlayerControls';
import { WrittenStrokes } from './WrittenStrokes';

/** Stroke data has its origin at the bottom left; SVG's is at the top left. */
const FLIP = 'translate(0 900) scale(1 -1)';

/** How far a part starts from its place, so the parts can slide together. */
function offset(data: CharacterJson, part: CharPart): CSSProperties {
  const points = part.strokes.flatMap((i) => data.medians[i]);
  const middle = (axis: 0 | 1) => points.reduce((sum, p) => sum + p[axis], 0) / points.length;
  const dx = middle(0) - 512;
  const dy = 388 - middle(1);
  const length = Math.hypot(dx, dy) || 1;
  return { ['--dx' as string]: `${(dx / length) * 150}px`, ['--dy' as string]: `${(dy / length) * 150}px` };
}

function CharStage({ char, scene }: { char: string; scene: Exclude<Scene, { kind: 'word' }> }) {
  const [data, setData] = useState(() => loadedCharData(char));
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    loadCharData(char)
      .then((d) => active && setData(d))
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, [char]);

  // Until the strokes arrive, or without them (first visit while offline), the character still shows in type.
  if (!data) return <p className={`player__glyph${failed ? '' : ' is-loading'}`} lang="zh-Hans">{char}</p>;

  const lit = scene.kind === 'part' ? new Set(scene.part.strokes) : null;
  return (
    <svg className="player__svg" viewBox="-60 -60 1144 1144" role="img" aria-label={char}>
      {scene.kind === 'write' ? (
        <g transform={FLIP}>
          <WrittenStrokes data={data} />
        </g>
      ) : scene.kind === 'merge' ? (
        scene.note.parts!.map((part) => (
          <g key={part.glyph + part.strokes[0]} className="player__piece" style={offset(data, part)}>
            <g transform={FLIP}>
              {part.strokes.map((i) => (
                <path key={i} d={data.strokes[i]} />
              ))}
            </g>
          </g>
        ))
      ) : (
        <g transform={FLIP}>
          {data.strokes.map((d, i) => (
            <path key={i} d={d} className={!lit ? 'player__stroke' : lit.has(i) ? 'player__stroke is-lit' : 'player__stroke is-dim'} />
          ))}
        </g>
      )}
    </svg>
  );
}

const ROLE_LABEL = { meaning: 'gợi nghĩa', sound: 'gợi âm', form: 'phần hình' };

function PartCards({ scene }: { scene: Extract<Scene, { kind: 'part' | 'merge' | 'recall' }> }) {
  return (
    <ul className="player__parts" lang="vi">
      {scene.note.parts!.map((part) => (
        <li key={part.glyph + part.strokes[0]} className={scene.kind === 'part' && scene.part === part ? 'is-lit' : ''}>
          <span className="player__part-glyph" lang="zh-Hans">
            {part.glyph}
          </span>
          <span>
            <b>{part.name}</b>
            <span className="muted small">{ROLE_LABEL[part.role]}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Pinyin, then the meaning in Vietnamese and, for a whole word, in English. */
function Meaning({ roman, vi, en }: { roman: string; vi?: string; en?: string }) {
  return (
    <div className="player__info">
      <p className="player__pinyin">{roman}</p>
      {vi && (
        <p className="player__meaning" lang="vi">
          {vi}
        </p>
      )}
      {en && <p className={vi ? 'muted' : 'player__meaning'}>{en}</p>}
    </div>
  );
}

function WordCard({ word }: { word: CourseWord }) {
  const note = wordNote(word.text);
  return (
    <div className="player__word">
      <p className="player__hanzi" lang="zh-Hans">
        {word.text}
      </p>
      <Meaning roman={word.roman} vi={note?.vi} en={word.en} />
      {note?.sum && (
        <p className="player__sum" lang="vi">
          {note.sum}
        </p>
      )}
    </div>
  );
}

/**
 * One word taught like a short video: it plays by itself, and can be paused, replayed or stepped through.
 * With reduced motion it starts paused and every scene is a still picture.
 */
export function WordPlayer({ word, known }: { word: CourseWord; known: ReadonlySet<string> }) {
  const voice = useVoice('zh');
  const [full, setFull] = useState(false);
  const scenes = useMemo(() => wordScenes(word.text, known, full), [word.text, known, full]);
  const playback = usePlayback(scenes.length, (i) => {
    const next = scenes[i];
    if (next.kind !== 'write') return sceneDuration(next);
    return loadCharData(next.char).then((d) => sceneDuration(next, d.strokes.length), () => sceneDuration(next));
  });
  const { at, run, frozen, replay } = playback;
  const scene = scenes[at];
  const single = [...word.text].length === 1;
  const recalled = scenes.some((s) => s.kind === 'recall');

  // Fetch every character up front, so scenes change without waiting.
  useEffect(() => {
    for (const char of word.text) loadCharData(char).catch(() => {});
  }, [word.text]);

  useEffect(() => {
    if (!voice) return;
    if ((scene.kind === 'write' && scene.note) || (scene.kind === 'recall' && single)) speak(scene.char, 'zh');
    else if (scene.kind === 'part' && scene.part.role === 'sound') speak(scene.part.glyph, 'zh');
    else if (scene.kind === 'word') speak(word.text, 'zh');
  }, [scene, run, voice, word.text, single]);

  return (
    <div className={`player${frozen ? ' is-paused' : ''}`}>
      <PlayerTrack {...playback} />
      <div className="player__stage" key={`${at}-${run}`}>
        {scene.kind === 'word' ? <WordCard word={word} /> : <CharStage char={scene.char} scene={scene} />}
      </div>
      <div className="player__notes">
        {single && (scene.kind === 'write' || scene.kind === 'recall') ? (
          <Meaning roman={word.roman} vi={wordNote(word.text)?.vi} en={word.en} />
        ) : (
          scene.kind === 'write' && scene.note && <Meaning roman={scene.note.pinyin} vi={scene.note.meaning} />
        )}
        {(scene.kind === 'part' || scene.kind === 'merge' || scene.kind === 'recall') && <PartCards scene={scene} />}
        <p className="player__caption" lang="vi" aria-live="polite">
          {scene.caption}
        </p>
      </div>

      <PlayerControls playback={playback} say={word.text} />
      {recalled && (
        <button type="button" className="btn btn-ghost btn-small player__full" onClick={() => { setFull(true); replay(); }}>
          Show the full breakdown
        </button>
      )}
    </div>
  );
}
