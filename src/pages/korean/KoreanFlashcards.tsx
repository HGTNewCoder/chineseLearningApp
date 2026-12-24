import { useParams } from 'react-router-dom';
import { KOREAN_VOCAB } from '../../lib/koreanVocab';
import { DeckEditorPage } from '../DeckEditor';
import { FlashcardsPage } from '../Flashcards';

/** Flashcards for Korean: the same pages as Chinese, with the Korean word lists (loaded on demand). */
export default function KoreanFlashcardsPage() {
  const editing = useParams()['*']?.startsWith('decks/');
  return editing ? <DeckEditorPage vocab={KOREAN_VOCAB} /> : <FlashcardsPage vocab={KOREAN_VOCAB} />;
}
