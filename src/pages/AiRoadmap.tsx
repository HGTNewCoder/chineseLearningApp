import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { HeroScene } from '../components/Celestial';
import { StudyLink } from '../components/StudyLink';
import { AiVocabulary } from './AiVocabulary';
import { MandarinRecording } from '../components/MandarinRecording';
import { WordWriter } from '../components/WordWriter';
import topics from '../data/ai-roadmap.json';
import { answer, currentCard, shuffle, startSession } from '../lib/flashcards';
import { useProgress } from '../state/ProgressContext';

type Topic = (typeof topics)[number];
type Term = Topic['terms'][number];
const roadmapPath = '/roadmap/ai';
const topicPath = (topic: Topic) => roadmapPath + '?topic=' + topic.id;
const recordings = import.meta.glob<string>('../assets/audio/roadmap/*.mp3', {
  eager: true,
  import: 'default',
  query: '?url',
});

export function AiRoadmapPage() {
  const [params] = useSearchParams();
  const { state } = useProgress();
  const active = topics.find((topic) => topic.id === params.get('topic'));
  const requested = params.get('term');
  if (active) return <TopicPage key={active.id + requested} topic={active} requested={requested} />;
  if (params.get('view') === 'vocabulary') return <AiVocabulary />;

  return (
    <section className="page ai-roadmap">
      <header className="hero hero--compact research-header">
        <HeroScene />
        <h1>Roadmap to AI Researcher</h1>
        <p className="muted">Learn the Mandarin vocabulary of machine learning, from a dataset to a research paper.</p>
      </header>
      <div className="roadmap-heading">
        <h2>Study topics</h2>
        <StudyLink to="?view=vocabulary">AI vocabulary bank</StudyLink>
      </div>
      <ol className="lesson-grid roadmap-topics">
        {topics.map((topic) => {
          const learned = state.lessons[topic.id]?.completedWordIds ?? [];
          const count = topic.terms.filter((term) => learned.includes(term.hanzi)).length;
          return (
            <li key={topic.id}>
              <Link to={topicPath(topic)} className="lesson-card roadmap-topic">
                <span className="lesson-card__title">{topic.title}</span>
                <span className="lesson-card__words" lang="zh-Hans">{topic.zh}</span>
                <span>{topic.description}</span>
                <span className="progress" aria-hidden="true"><span className="progress__bar" style={{ width: (100 * count / topic.terms.length) + '%' }} /></span>
                <span className="lesson-card__meta">{count} / {topic.terms.length} terms recalled</span>
              </Link>
            </li>
          );
        })}
      </ol>
      <StudyLink to="/lessons" back>Back to HSK lessons</StudyLink>
    </section>
  );
}

function TopicPage({ topic, requested }: { topic: Topic; requested: string | null }) {
  const { state } = useProgress();
  const completed = state.lessons[topic.id]?.completedWordIds ?? [];
  const [termIndex, setTermIndex] = useState(() => {
    const chosen = topic.terms.findIndex(t => t.hanzi === requested);
    return chosen >= 0 ? chosen : Math.max(0, topic.terms.findIndex(t => !completed.includes(t.hanzi)));
  });
  const [practicing, setPracticing] = useState(false);
  const term = topic.terms[termIndex];
  return (
    <section className="page ai-roadmap roadmap-study">
      <StudyLink to={roadmapPath} back>All topics</StudyLink>
      <h1>{topic.title}<span className="h-zh" lang="zh-Hans">{topic.zh}</span></h1>
      {practicing ? (
        <RecallPractice topic={topic} onReview={() => setPracticing(false)} />
      ) : (
        <>
          <label className="roadmap-picker">
            Study term{' '}
            <select value={termIndex} onChange={(e) => setTermIndex(Number(e.target.value))}>
              {topic.terms.map((item, index) => <option key={item.hanzi} value={index}>{item.english}</option>)}
            </select>
          </label>
          <TermCard key={term.hanzi} term={term} audio={recordings[`../assets/audio/roadmap/${topic.id}-${termIndex + 1}.mp3`]} />
          <div className="button-row roadmap-actions">
            <button className="btn" disabled={termIndex === 0} onClick={() => setTermIndex(termIndex - 1)}>Previous term</button>
            {termIndex + 1 < topic.terms.length && (
              <button className="btn" onClick={() => setTermIndex(termIndex + 1)}>Next term</button>
            )}
            <button className="btn btn-primary" onClick={() => setPracticing(true)}>Practice recall</button>
          </div>
        </>
      )}
    </section>
  );
}

function TermCard({ term, audio }: { term: Term; audio: string }) {
  const { state: { settings } } = useProgress();
  const [tracing, setTracing] = useState(false);
  const [finished, setFinished] = useState(false);
  const characters = (term.hanzi.match(/\p{Script=Han}/gu) ?? []).join('');
  return (
    <article className="prompt-card roadmap-term">
      <h2 className="prompt-card__hanzi" lang="zh-Hans">{term.hanzi}</h2>
      <p className="prompt-card__pinyin" lang="zh-Latn-pinyin">{term.pinyin}</p>
      <MandarinRecording src={audio} label={`Mandarin pronunciation of ${term.english}`} />
      <p className="prompt-card__english">{term.english}</p>
      <p lang="vi">{term.vietnamese}</p>
      <blockquote className="roadmap-example">
        <p lang="zh-Hans">{term.example}</p>
        <p className="muted" lang="vi">{term.translation}</p>
      </blockquote>
      <button
        className="btn"
        aria-expanded={tracing}
        onClick={() => { setTracing(!tracing); setFinished(false); }}
      >
        {tracing ? 'Close tracing' : 'Trace characters'}
      </button>
      {tracing && (
        <div className="roadmap-writing">
          <WordWriter hanzi={characters} mode="trace" showGrid={settings.showGrid} leniency={settings.leniency}
            onComplete={() => setFinished(true)} />
          {finished && <p role="status">Tracing complete.</p>}
        </div>
      )}
    </article>
  );
}

function RecallPractice({ topic, onReview }: { topic: Topic; onReview: () => void }) {
  const { completeLessonWord } = useProgress();
  const [session, setSession] = useState(() => startSession(topic.terms.map((t) => t.hanzi), { shuffle: true }));
  const term = topic.terms.find((t) => t.hanzi === currentCard(session));
  if (!term) {
    const next = topics[topics.indexOf(topic) + 1];
    return (
      <div className="prompt-card roadmap-summary">
        <h2>Topic complete</h2>
        <p>You recalled all {topic.terms.length} terms in this topic.</p>
        <div className="button-row roadmap-actions">
          <button className="btn" onClick={onReview}>Review terms</button>
          <Link className="btn btn-primary" to={next ? topicPath(next) : roadmapPath}>{next ? 'Next topic' : 'All topics'}</Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <RecallQuestion
        key={session.index}
        term={term}
        terms={topic.terms}
        onCorrect={() => completeLessonWord(topic.id, term.hanzi, 'roadmap')}
        onNext={(correct) => setSession(answer(session, correct))}
      />
      <button className="btn btn-ghost" onClick={onReview}>Back to study</button>
    </>
  );
}

function RecallQuestion({ term, terms, onCorrect, onNext }: {
  term: Term;
  terms: Term[];
  onCorrect: () => void;
  onNext: (correct: boolean) => void;
}) {
  const [choices] = useState(() => shuffle(terms));
  const [choice, setChoice] = useState<Term | null>(null);
  const correct = choice === term;
  return (
    <article className="prompt-card roadmap-question">
      <p className="muted">Choose the matching Chinese term.</p>
      <h2>{term.english}</h2>
      <div className="roadmap-choices">
        {choices.map((item) => (
          <button className="btn" key={item.hanzi} lang="zh-Hans" disabled={choice !== null}
            onClick={() => {
              setChoice(item);
              if (item === term) onCorrect();
            }}>
            {item.hanzi}
          </button>
        ))}
      </div>
      {choice && (
        <>
          <p role="status">
            {correct ? 'Correct.' : 'This term will come back for another try.'}{' '}
            <span lang="zh-Hans">{term.hanzi}</span> · <span lang="zh-Latn-pinyin">{term.pinyin}</span>
          </p>
          <p lang="vi">{term.vietnamese}</p>
          <button className="btn btn-primary" onClick={() => onNext(correct)}>Continue</button>
        </>
      )}
    </article>
  );
}
