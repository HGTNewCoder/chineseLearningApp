import type { ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { LANGUAGE_INFO, textOfId } from '../lib/language';
import { learnedWords, type VocabSource } from '../lib/vocabSource';
import { useProgress } from '../state/ProgressContext';
import { Icon } from './Icon';

interface Props {
  vocab: VocabSource;
  /** Levels to show as tabs. */
  levels: number[];
  /** Query parameter that holds the chosen tab. */
  param: string;
  /** Name of the tab list, e.g. "HSK level". */
  label: string;
  linkTo: (lessonId: string) => string;
  /** A tab before the levels, with its own content. */
  first?: { key: string; label: string; meta: string; content: ReactNode };
}

/** Level tabs and a grid of ten-word lessons, shared by HSK and TOPIK vocabulary. */
export function VocabBrowser({ vocab, levels, param, label, linkTo, first }: Props) {
  const { state } = useProgress();
  const [params, setParams] = useSearchParams();
  const requested = params.get(param);
  const level = levels.find((l) => String(l) === requested) ?? (first ? null : levels[0]);
  const select = (value: string) => setParams({ [param]: value }, { replace: true });

  const progress = (l: number) => {
    const lessons = vocab.lessonsForLevel(l);
    return {
      total: lessons.reduce((n, lesson) => n + lesson.wordIds.length, 0),
      done: lessons.reduce((n, lesson) => n + learnedWords(state.srs, lesson), 0),
    };
  };

  return (
    <>
      <div className="level-tabs" role="tablist" aria-label={label}>
        {first && (
          <button role="tab" aria-selected={level === null} className={`level-tab${level === null ? ' is-active' : ''}`} onClick={() => select(first.key)}>
            {first.label}
            <span className="level-tab__meta">{first.meta}</span>
          </button>
        )}
        {levels.map((l) => {
          const { total, done } = progress(l);
          return (
            <button key={l} role="tab" aria-selected={l === level} className={`level-tab${l === level ? ' is-active' : ''}`} onClick={() => select(String(l))}>
              {vocab.levelName(l)}
              <span className="level-tab__meta">
                {done ? `${done.toLocaleString('en')}/` : ''}
                {total.toLocaleString('en')} words
              </span>
            </button>
          );
        })}
      </div>

      {level === null ? (
        <div role="tabpanel">{first?.content}</div>
      ) : (
        <ul className="lesson-grid" role="tabpanel">
          {vocab.lessonsForLevel(level).map((lesson) => {
            const done = learnedWords(state.srs, lesson);
            const pct = Math.round((done / lesson.wordIds.length) * 100);
            return (
              <li key={lesson.id}>
                <Link to={linkTo(lesson.id)} className={`lesson-card${pct === 100 ? ' is-complete' : ''}`}>
                  <span className="lesson-card__title">Lesson {lesson.number}</span>
                  {pct === 100 && (
                    <span className="lesson-card__check">
                      <Icon name="check" />
                      <span className="visually-hidden">Complete</span>
                    </span>
                  )}
                  <span className="lesson-card__words" lang={LANGUAGE_INFO[vocab.language].lang}>
                    {lesson.wordIds.map(textOfId).join(' ')}
                  </span>
                  <span className="progress" aria-label={`${pct}% complete`}>
                    <span className="progress__bar" style={{ width: `${pct}%` }} />
                  </span>
                  <span className="lesson-card__meta">
                    {done} / {lesson.wordIds.length} words
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
