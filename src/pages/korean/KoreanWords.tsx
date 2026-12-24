import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Icon } from '../../components/Icon';
import { SoundButton, VoiceNote } from '../../components/korean/SoundButton';
import { QuizRunner, type QuizResult } from '../../components/QuizRunner';
import { buildWordsQuiz, type Question } from '../../lib/hangulQuiz';
import { KOREAN_VOCAB, topikLesson, vocabItem } from '../../lib/koreanVocab';
import { textOfId } from '../../lib/language';
import type { Lesson } from '../../lib/types';
import { useProgress } from '../../state/ProgressContext';
import { useWords } from '../../state/useWords';

export default function KoreanWordsPage() {
  const { lessonId = '' } = useParams();
  const lesson = topikLesson(lessonId);
  if (!lesson) {
    return (
      <section className="page">
        <h1>Lesson not found</h1>
        <Link to="/ko/vocabulary" className="btn">
          Back to Vocabulary
        </Link>
      </section>
    );
  }
  return <WordsFlow key={lesson.id} lesson={lesson} />;
}

/** Ten TOPIK words: read through the list, then a quiz. Finishing it adds them to the review deck. */
function WordsFlow({ lesson }: { lesson: Lesson }) {
  const { state, completeLessonWord } = useProgress();
  const { words, error } = useWords(lesson.wordIds, KOREAN_VOCAB);
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [result, setResult] = useState<QuizResult | null>(null);
  const listPath = `/ko/vocabulary?level=${lesson.hsk}`;
  const next = KOREAN_VOCAB.getNextLesson(lesson.id);

  if (error || !words) {
    return (
      <section className="page empty-state">
        {error ? (
          <>
            <h1>Couldn’t load words</h1>
            <p className="muted">Check your connection and try again.</p>
            <button className="btn btn-primary" onClick={() => window.location.reload()}>
              Retry
            </button>
          </>
        ) : (
          <p className="muted" role="status">
            Loading words…
          </p>
        )}
      </section>
    );
  }

  const items = lesson.wordIds.map((id) => vocabItem(words[id]));

  if (result) {
    return (
      <section className="page quiz-page lesson-done">
        <p className="done-mark" aria-hidden="true">
          <Icon name="check" />
        </p>
        <h1>{items.length} words learned</h1>
        <p className="muted">
          {result.correct} of {result.total} right on the first try. The words are now in your review deck.
        </p>
        <div className="button-row">
          {next && (
            <Link to={`/ko/vocabulary/${textOfId(next.id)}`} className="btn btn-primary btn-large">
              Next lesson
              <Icon name="arrow" />
            </Link>
          )}
          <Link to={listPath} className="btn">
            All lessons
          </Link>
        </div>
      </section>
    );
  }

  if (questions) {
    return (
      <QuizRunner
        questions={questions}
        label={lesson.title}
        exitTo={listPath}
        onFinish={(r) => {
          lesson.wordIds.forEach((id) => completeLessonWord(lesson.id, id));
          setResult(r);
        }}
      />
    );
  }

  return (
    <section className="page library">
      <Link to={listPath} className="back-link">
        ← Vocabulary
      </Link>
      <header className="page-head">
        <h1>{lesson.title}</h1>
        <p>Read each word aloud, then take the quiz to add them to your review deck.</p>
      </header>
      <VoiceNote />
      <ul className="vocab">
        {items.map((item) => (
          <li key={item.id} className="vocab__row">
            <span className="vocab__ko" lang="ko">
              {item.text}
            </span>
            <span className="vocab__body">
              <b>{item.meaning}</b>
              <span className="muted small">{item.roman}</span>
            </span>
            {state.srs[item.id] && <span className="pill">Learned</span>}
            <SoundButton text={item.say} label={<span className="visually-hidden">Play {item.text}</span>} className="icon-button" />
          </li>
        ))}
      </ul>
      <div className="button-row">
        <button type="button" className="btn btn-primary btn-large" onClick={() => setQuestions(buildWordsQuiz(items))}>
          Start the quiz
          <Icon name="arrow" />
        </button>
      </div>
    </section>
  );
}
