import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { searchRadicals } from '../lib/radical-directory';
import '../styles/radicals.css';

const pageSize = 18;

export function RadicalsPage() {
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const strokes = Number(params.get('strokes')) || 0;
  const filtered = searchRadicals(query, strokes);
  const [visible, setVisible] = useState(pageSize);

  function filter(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setVisible(pageSize);
    setParams(next, { replace: true, preventScrollReset: true });
  }

  return (
    <section className="page radical-directory">
      <header className="radical-directory__header">
        <h1>Radicals <span className="h-zh" lang="zh-Hans">部首</span></h1>
        <p>Explore the 214 Kangxi radicals through Chinese words, pinyin and Vietnamese meanings.</p>
      </header>
      <div className="bank-filters">
        <label>Find a radical
          <input type="search" placeholder="木, mộc, 森林…" value={query} onChange={e => filter('q', e.target.value)} />
        </label>
        <label>Stroke count
          <select value={strokes || ''} onChange={e => filter('strokes', e.target.value)}>
            <option value="">All strokes</option>
            {Array.from({ length: 17 }, (_, i) => <option key={i} value={i + 1}>{i + 1} {i ? 'strokes' : 'stroke'}</option>)}
          </select>
        </label>
      </div>
      <p className="muted" role="status">{filtered.length} of 214 radicals</p>
      {!filtered.length && <p>Try a different character, Vietnamese meaning or stroke count.</p>}
      <ul className="radical-directory__cards">
        {filtered.slice(0, visible).map(radical => (
          <li key={radical.number} className="radical-directory__card">
            <div className="radical-directory__title">
              <span className="radical-directory__seal" lang="zh">{radical.glyph}</span>
              <div>
                <h2 lang="vi">{radical.gloss}</h2>
                <small>No. {radical.number} · {radical.strokes} {radical.strokes === 1 ? 'stroke' : 'strokes'}</small>
                {radical.forms && <p className="radical-directory__forms">Forms <span>{radical.forms}</span></p>}
              </div>
            </div>
            <h3>{radical.meaningRelated ? 'Related words' : 'Dictionary examples'}</h3>
            <ul className="radical-directory__words">
              {radical.words.map(([word, pinyin, meaning]) => (
                <li key={word}>
                  <span lang="zh">{word}</span> <span className="muted" lang="zh-Latn-pinyin">{pinyin}</span>
                  <span lang="vi">{meaning}</span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      {visible < filtered.length && <button className="btn" onClick={() => setVisible(visible + pageSize)}>Show more radicals</button>}
    </section>
  );
}
