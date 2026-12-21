import { VoiceNote } from '../../components/korean/SoundButton';
import { getHangulUnit, type HangulItem } from '../../lib/hangul';
import { speakKorean, useKoreanVoice } from '../../lib/speech';
import { useProgress } from '../../state/ProgressContext';

/** The 40 letters in four groups, each gathered from the units that teach them. */
const SECTIONS = [
  { id: 'vowels', title: 'Basic vowels', units: ['basic-vowels', 'y-vowels'] },
  { id: 'consonants', title: 'Basic consonants', units: ['first-consonants', 'more-consonants', 'aspirated-consonants'] },
  { id: 'compound', title: 'Compound vowels', units: ['vowels-with-i', 'combined-vowels'] },
  { id: 'tense', title: 'Tense consonants', units: ['tense-consonants'] },
];

export default function HangulChartPage() {
  const { state } = useProgress();
  const voice = useKoreanVoice();

  const Letter = ({ item }: { item: HangulItem }) => {
    const learned = Boolean(state.srs[item.id]);
    const content = (
      <>
        <span className="jamo__char" lang="ko">
          {item.text}
        </span>
        <span className="jamo__roman">{item.roman}</span>
        {learned && <span className="visually-hidden">(learned)</span>}
      </>
    );
    const className = `jamo${learned ? ' is-learned' : ''}`;
    return voice ? (
      <button type="button" className={className} onClick={() => speakKorean(item.say)} aria-label={`${item.text}, ${item.roman}. Play sound`}>
        {content}
      </button>
    ) : (
      <span className={className}>{content}</span>
    );
  };

  return (
    <section className="page library">
      <header className="page-head">
        <h1>Hangul chart</h1>
        <p>All 40 letters with how they are read.{voice ? ' Tap a letter to hear it.' : ''} Letters you have learned are green.</p>
      </header>
      <VoiceNote />
      {SECTIONS.map((section) => {
        const items = section.units.flatMap((slug) => getHangulUnit(slug)!.items);
        return (
          <section key={section.id} className="chart-section" aria-labelledby={`chart-${section.id}`}>
            <h2 id={`chart-${section.id}`}>
              {section.title} <span className="muted small">· {items.length}</span>
            </h2>
            <ul className="jamo-grid">
              {items.map((item) => (
                <li key={item.id}>
                  <Letter item={item} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </section>
  );
}
