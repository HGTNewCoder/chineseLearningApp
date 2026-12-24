import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Icon } from '../../components/Icon';
import { LetterBuild } from '../../components/korean/LetterBuild';
import { QuizRunner, type QuizResult } from '../../components/QuizRunner';
import { SoundButton, VoiceNote } from '../../components/korean/SoundButton';
import { getHangulUnit, HANGUL_UNITS, type HangulUnit } from '../../lib/hangul';
import { getCourseLesson, KOREAN_COURSE } from '../../lib/koreanCourse';
import { CourseLessonFlow } from '../../components/CourseLesson';
import { buildUnitQuiz, type Question } from '../../lib/hangulQuiz';
import { JAMO } from '../../lib/jamo';
import { useKoreanVoice } from '../../lib/speech';
import { useProgress } from '../../state/ProgressContext';

type Step = 'intro' | 'learn' | 'quiz' | 'done';

export default function KoreanUnitPage() {
  const { slug = '' } = useParams();
  const unit = getHangulUnit(slug);
  const lesson = unit ? undefined : getCourseLesson(slug);
  if (lesson) return <CourseLessonFlow key={lesson.id} course={KOREAN_COURSE} lesson={lesson} />;
  if (!unit) {
    return (
      <section className="page empty-state">
        <h1>Lesson not found</h1>
        <Link to="/ko/lessons" className="btn btn-primary">
          See all lessons
        </Link>
      </section>
    );
  }
  // Remount when moving to another unit so every step starts fresh.
  return <UnitFlow key={unit.id} unit={unit} />;
}

function UnitFlow({ unit }: { unit: HangulUnit }) {
  const { completeLessonWord } = useProgress();
  const voice = useKoreanVoice();
  const [step, setStep] = useState<Step>('intro');
  const [index, setIndex] = useState(0);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [round, setRound] = useState(0);
  const [questions, setQuestions] = useState<Question[]>([]);

  // Questions are built once per round, so options don't reshuffle while answering.
  const startQuiz = () => {
    setQuestions(buildUnitQuiz(unit, { listen: voice }));
    setRound((r) => r + 1);
    setStep('quiz');
  };

  const number = HANGUL_UNITS.indexOf(unit) + 1;
  const next = HANGUL_UNITS[number];
  const label = `Unit ${number} · ${unit.title}`;

  if (step === 'intro') {
    return (
      <section className="page quiz-page">
        <Link to="/ko/lessons" className="back-link">
          ← All units
        </Link>
        <p className="eyebrow">Unit {number} of {HANGUL_UNITS.length}</p>
        <h1>{unit.title}</h1>
        <div className="card intro-card">
          {unit.intro.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <p className="word-chips" lang="ko" aria-label="In this unit">
            {unit.items.map((item) => (
              <span key={item.id} className="chip">
                {item.text}
              </span>
            ))}
          </p>
          <VoiceNote />
          <div className="button-row">
            <button className="btn btn-primary btn-large" onClick={() => setStep('learn')}>
              Learn them
              <Icon name="arrow" />
            </button>
            <button className="btn btn-ghost" onClick={startQuiz}>
              Skip to the quiz
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (step === 'learn') {
    const item = unit.items[index];
    const last = index === unit.items.length - 1;
    const isWord = [...item.text].length > 1;
    return (
      <section className="page quiz-page">
        <div className="quiz-bar">
          <Link to="/ko/lessons" className="icon-button" aria-label="Leave">
            <Icon name="x" />
          </Link>
          <span
            className="progress"
            role="progressbar"
            aria-label="Letters seen"
            aria-valuemin={0}
            aria-valuemax={unit.items.length}
            aria-valuenow={index + 1}
          >
            <span className="progress__bar" style={{ width: `${((index + 1) / unit.items.length) * 100}%` }} />
          </span>
          <span className="quiz-bar__count">
            {index + 1} / {unit.items.length}
          </span>
        </div>
        <article className="card letter-card" aria-live="polite">
          <p className="eyebrow">{label}</p>
          {JAMO[item.text] ? (
            <>
              <LetterBuild key={item.id} text={item.text} />
              <p className="letter-card__roman">
                <span className="letter-card__char" lang="ko">
                  {item.text}
                </span>
                {item.roman}
              </p>
            </>
          ) : (
            <>
              <span className={`quiz__glyph${isWord ? ' quiz__glyph--word' : ''}`} lang="ko">
                {item.text}
              </span>
              <p className="letter-card__roman">{item.roman}</p>
            </>
          )}
          {item.meaning && <p className="letter-card__sound">“{item.meaning}”</p>}
          <p className="letter-card__sound muted">{item.sound}</p>
          <SoundButton text={item.say} label="Hear it" />
          {item.example && (
            <p className="letter-card__example">
              Example: <span lang="ko">{item.example.word}</span> · {item.example.roman} · {item.example.meaning}
            </p>
          )}
        </article>
        <div className="quiz-nav">
          <button className="btn" onClick={() => setIndex(index - 1)} disabled={index === 0}>
            <Icon name="back" />
            Back
          </button>
          <button
            className="btn btn-primary btn-large"
            onClick={() => (last ? startQuiz() : setIndex(index + 1))}
            autoFocus
          >
            {last ? 'Start the quiz' : 'Next'}
            <Icon name="arrow" />
          </button>
        </div>
      </section>
    );
  }

  if (step === 'quiz') {
    return (
      <QuizRunner
        key={round}
        questions={questions}
        label={label}
        exitTo="/ko/lessons"
        onAnswer={(question) => completeLessonWord(unit.id, question.item.id)}
        onFinish={(r) => {
          setResult(r);
          setStep('done');
        }}
      />
    );
  }

  return (
    <section className="page quiz-page lesson-done">
      <p className="done-mark" aria-hidden="true">
        <Icon name="check" />
      </p>
      <h1>Unit complete</h1>
      <p className="muted">
        {result ? `${result.correct} of ${result.total} right on the first try. ` : ''}
        These are now in your review deck, so they come back over the next few days.
      </p>
      <div className="word-chips" lang="ko">
        {unit.items.map((item) => (
          <span key={item.id} className="chip">
            {item.text}
          </span>
        ))}
      </div>
      <div className="button-row">
        {next ? (
          <Link to={`/ko/lessons/${next.slug}`} className="btn btn-primary btn-large">
            Next: {next.title}
            <Icon name="arrow" />
          </Link>
        ) : (
          <Link to="/ko/review" className="btn btn-primary btn-large">
            Review now
          </Link>
        )}
        <button className="btn" onClick={startQuiz}>
          Quiz me again
        </button>
        <Link to="/ko" className="btn btn-ghost">
          Home
        </Link>
      </div>
    </section>
  );
}
