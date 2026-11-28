import { Link, useSearchParams } from 'react-router-dom';
import { StudyLink } from '../components/StudyLink';
import topics from '../data/ai-roadmap.json';
import glossary from '../data/ai-glossary.json';

function searchable(text: string) {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd');
}

const entries = topics.flatMap(topic => [
  ...topic.terms.map(term => ({ ...term, topic, path: '?topic=' + topic.id + '&term=' + encodeURIComponent(term.hanzi) })),
  ...glossary[topic.id as keyof typeof glossary].map(([hanzi, pinyin, english, vietnamese]) =>
    ({ hanzi, pinyin, english, vietnamese, topic, path: '' })),
]);

export function AiVocabulary() {
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const topicId = params.get('group') ?? '';
  const needle = searchable(query.trim());
  const matches = entries.filter(term => (!topicId || term.topic.id === topicId) &&
    searchable([term.hanzi, term.english, term.vietnamese, term.pinyin].join(' ')).includes(needle));
  function update(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true, preventScrollReset: true });
  }
  return (
    <section className="page ai-roadmap">
      <StudyLink to="/roadmap/ai" back>All topics</StudyLink>
      <h1>AI vocabulary bank</h1>
      <div className="bank-filters">
        <label>Search terms<input type="search" value={query} placeholder="Chinese, pinyin, English or Vietnamese" onChange={e => update('q', e.target.value)} /></label>
        <label>Topic<select value={topicId} onChange={e => update('group', e.target.value)}>
          <option value="">All topics</option>
          {topics.map(topic => <option key={topic.id} value={topic.id}>{topic.title}</option>)}
        </select></label>
      </div>
      <p className="muted" role="status">{matches.length} of {entries.length} terms</p>
      {!matches.length && <p>Try another word or choose a different topic.</p>}
      <ul className="bank-entries">
        {matches.map(term => <li key={term.hanzi}>
          <h2 lang="zh-Hans">{term.hanzi}</h2>
          <span className="muted" lang="zh-Latn-pinyin">{term.pinyin}</span>
          <h3>{term.english}</h3>
          <p lang="vi">{term.vietnamese}</p>
          {term.path && <Link className="bank-study" to={term.path} aria-label={'Study ' + term.english}>Study term →</Link>}
        </li>)}
      </ul>
    </section>
  );
}
