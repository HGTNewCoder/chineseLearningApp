import type { CharacterJson } from 'hanzi-writer';
import { useEffect, useId, useMemo, useState, type CSSProperties } from 'react';
import type { CharPart } from '../data/chinese/characters';
import type { CourseWord } from '../lib/course';
import { loadCharData, loadedCharData, medianLength, medianToPath } from '../lib/hanzi';
import { speak, useVoice } from '../lib/speech';
import { sceneDuration, STROKE_MS, wordNote, wordScenes, type Scene } from '../lib/wordScenes';
import { Icon } from './Icon';

const lessMotion = () => typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
  const clip = `write-${useId().replace(/[^\w-]/g, '')}`;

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
          {data.strokes.map((d, i) => {
            const length = medianLength(data.medians[i]) + 200;
            return (
              <g key={i}>
                <path d={d} className="player__ghost" />
                <clipPath id={`${clip}-${i}`}>
                  <path d={d} />
                </clipPath>
                <path
                  d={medianToPath(data.medians[i])}
                  clipPath={`url(#${clip}-${i})`}
                  className="player__pen"
                  style={{ strokeDasharray: length, strokeDashoffset: length, animationDelay: `${i * STROKE_MS}ms`, animationDuration: `${STROKE_MS}ms` }}
                />
              </g>
            );
          })}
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
  const [at, setAt] = useState(0);
  const [run, setRun] = useState(0);
  const [playing, setPlaying] = useState(() => !lessMotion());
  // Only Pause freezes the drawing. Stepping by hand still plays the scene you land on.
  const [frozen, setFrozen] = useState(false);
  const scene = scenes[at];
  const last = at === scenes.length - 1;
  const single = [...word.text].length === 1;
  const recalled = scenes.some((s) => s.kind === 'recall');

  // Pausing stops the clock; playing again gives the current scene its full time.
  useEffect(() => {
    if (!playing || last) return;
    let timer = 0;
    let active = true;
    const wait = (strokes: number) => {
      if (active) timer = window.setTimeout(() => setAt((i) => i + 1), sceneDuration(scene, strokes));
    };
    if (scene.kind === 'write') loadCharData(scene.char).then((d) => wait(d.strokes.length), () => wait(0));
    else wait(0);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [playing, last, scene, run]);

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

  const replay = () => {
    setAt(0);
    setRun((r) => r + 1);
    setPlaying(!lessMotion());
    setFrozen(false);
  };
  const stepTo = (scene: number) => {
    setPlaying(false);
    setFrozen(false);
    setAt(scene);
  };
  const toggle = () => {
    setPlaying(!playing);
    setFrozen(playing);
  };

  return (
    <div className={`player${frozen ? ' is-paused' : ''}`}>
      {scenes.length > 1 && (
        <ol className="player__track" aria-label={`Scene ${at + 1} of ${scenes.length}`}>
          {scenes.map((_, i) => (
            <li key={i} className={i <= at ? 'is-seen' : ''} />
          ))}
        </ol>
      )}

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

      <div className="player__controls">
        {scenes.length > 1 && (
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
        {scenes.length > 1 && (
          <button type="button" className="icon-button" onClick={() => stepTo(at + 1)} disabled={last} aria-label="Next scene">
            <Icon name="arrow" />
          </button>
        )}
        {voice && (
          <button type="button" className="icon-button say" onClick={() => speak(word.text, 'zh')} aria-label={`Play: ${word.text}`}>
            <Icon name="sound" />
          </button>
        )}
      </div>
      {recalled && (
        <button type="button" className="btn btn-ghost btn-small player__full" onClick={() => { setFull(true); replay(); }}>
          Show the full breakdown
        </button>
      )}
    </div>
  );
}
