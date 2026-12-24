import { HangulChart } from '../../components/korean/HangulChart';
import { VocabBrowser } from '../../components/VocabBrowser';
import { KOREAN_VOCAB, TOPIK_LEVELS } from '../../lib/koreanVocab';
import { textOfId } from '../../lib/language';

export default function KoreanVocabularyPage() {
  return (
    <section className="page library">
      <header className="page-head">
        <h1>
          Vocabulary<span className="h-zh" lang="ko" aria-hidden="true">어휘</span>
        </h1>
        <p>The Hangul letters, then words from TOPIK 1 to 6, ten at a time.</p>
      </header>
      <VocabBrowser
        vocab={KOREAN_VOCAB}
        levels={TOPIK_LEVELS}
        param="level"
        label="TOPIK level"
        linkTo={(id) => `/ko/vocabulary/${textOfId(id)}`}
        first={{ key: 'hangul', label: 'Hangul', meta: '40 letters', content: <HangulChart /> }}
      />
      <p className="hint">
        TOPIK publishes no official word list per level. These levels are a guide, based on the learner grades in the National
        Institute of Korean Language’s dictionary.
      </p>
    </section>
  );
}
