import { VocabBrowser } from '../components/VocabBrowser';
import { CHINESE_VOCAB } from '../lib/vocab';

export function VocabularyPage() {
  return (
    <section className="page library">
      <header className="page-head">
        <h1>Vocabulary<span className="h-zh" lang="zh-Hans" aria-hidden="true">词汇</span></h1>
        <p>Choose an HSK level and learn to write each word, stroke by stroke.</p>
      </header>
      <VocabBrowser vocab={CHINESE_VOCAB} levels={CHINESE_VOCAB.levels} param="hsk" label="HSK level" linkTo={(id) => `/zh/vocabulary/${id}`} />
    </section>
  );
}
