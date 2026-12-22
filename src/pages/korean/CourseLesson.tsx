import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../../components/Icon';
import { QuizRunner, type QuizResult } from '../../components/korean/QuizRunner';
import { VoiceNote } from '../../components/korean/SoundButton';
import type { Question } from '../../lib/hangulQuiz';
import { COURSE_LESSONS, unitOfLesson, COURSE_UNITS } from '../../lib/koreanCourse';
import { wordId, type CourseLesson } from '../../lib/koreanLesson';
import { buildLessonQuiz } from '../../lib/koreanLessonQuiz';
import { speakKorean, useKoreanVoice } from '../../lib/speech';
import { useProgress } from '../../state/ProgressContext';

type Step = 'intro' | 'dialogue' | 'words' | 'grammar' | 'quiz' | 'done';
const STUDY: Step[] = ['dialogue', 'words', 'grammar'];
const STUDY_LABEL: Record<string, string> = { dialogue: 'Dialogue', words: 'New words', grammar: 'Grammar' };

/** A round play button for one line of Korean. Hidden when the device has no Korean voice. */
function Say({ ko }: { ko: string }) {
  const voice = useKoreanVoice();
  if (!voice) return null;
  return (
    <button type="button" className="icon-button say" onClick={() => speakKorean(ko)} aria-label={`Play: ${ko}`}>
      <Icon name="sound" />
    </button>
  );
}

/** Where a lesson sits in the course, for headings: "Unit 2 · Lesson 3". */
export function lessonLabel(lesson: CourseLesson) {
  const unit = unitOfLesson(lesson);
  return `Unit ${COURSE_UNITS.indexOf(unit) + 1} · Lesson ${unit.lessons.indexOf(lesson) + 1}`;
}

/**
 * One lesson of the beginner course: intro → dialogue → new words → grammar → quiz → done.
 * Finishing the quiz adds the lesson's words and its grammar pattern to the review deck.
 */
export function CourseLessonFlow({ lesson }: { lesson: CourseLesson }) {
  const { completeLessonWord } = useProgress();
  const voice = useKoreanVoice();
  const [step, setStep] = useState<Step>('intro');
  const [showEnglish, setShowEnglish] = useState(true);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [round, setRound] = useState(0);
  const [questions, setQuestions] = useState<Question[]>([]);

  const index = COURSE_LESSONS.indexOf(lesson);
  const next = COURSE_LESSONS[index + 1];
  const label = `${lessonLabel(lesson)} · ${lesson.title}`;

  const startQuiz = () => {
    setQuestions(buildLessonQuiz(lesson, { listen: voice }));
    setRound((r) => r + 1);
    setStep('quiz');
  };

  const finish = (r: QuizResult) => {
    for (const word of lesson.words) completeLessonWord(lesson.id, wordId(word.ko));
    completeLessonWord(lesson.id, lesson.id);
    setResult(r);
    setStep('done');
  };

  if (step === 'intro') {
    return (
      <section className="page quiz-page">
        <Link to="/ko/lessons" className="back-link">
          ← All lessons
        </Link>
        <p className="eyebrow">{lessonLabel(lesson)}</p>
        <h1>{lesson.title}</h1>
        <div className="card intro-card">
          <p className="pattern" lang="ko">
            {lesson.pattern}
          </p>
          <p>{lesson.goal}</p>
          {lesson.words.length > 0 && (
            <p className="word-chips" lang="ko" aria-label="New words">
              {lesson.words.map((word) => (
                <span key={word.ko} className="chip">
                  {word.ko}
                </span>
              ))}
            </p>
          )}
          <VoiceNote />
          <div className="button-row">
            <button className="btn btn-primary btn-large" onClick={() => setStep('dialogue')}>
              Start the lesson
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

  if (step === 'quiz') {
    return <QuizRunner key={round} questions={questions} label={label} exitTo="/ko/lessons" onFinish={finish} />;
  }

  if (step === 'done') {
    return (
      <section className="page quiz-page lesson-done">
        <p className="done-mark" aria-hidden="true">
          <Icon name="check" />
        </p>
        <h1>Lesson complete</h1>
        <p className="muted">
          {result ? `${result.correct} of ${result.total} right on the first try. ` : ''}
          The words and the <span lang="ko">{lesson.pattern}</span> pattern are now in your review deck.
        </p>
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

  const at = STUDY.indexOf(step);
  const go = (to: number) => (to < STUDY.length ? setStep(STUDY[to]) : startQuiz());

  return (
    <section className="page quiz-page">
      <div className="quiz-bar">
        <Link to="/ko/lessons" className="icon-button" aria-label="Leave">
          <Icon name="x" />
        </Link>
        <span className="progress" role="progressbar" aria-label="Lesson progress" aria-valuemin={0} aria-valuemax={STUDY.length} aria-valuenow={at + 1}>
          <span className="progress__bar" style={{ width: `${((at + 1) / (STUDY.length + 1)) * 100}%` }} />
        </span>
        <span className="quiz-bar__count">{STUDY_LABEL[step]}</span>
      </div>

      <article className="card study" aria-live="polite">
        <p className="eyebrow">{label}</p>

        {step === 'dialogue' && (
          <>
            <div className="study__head">
              <h2>Dialogue</h2>
              <button type="button" className="btn btn-ghost btn-small" onClick={() => setShowEnglish((v) => !v)} aria-pressed={!showEnglish}>
                {showEnglish ? 'Hide English' : 'Show English'}
              </button>
            </div>
            <ol className="dialogue">
              {lesson.dialogue.map((l, i) => (
                <li key={i} className={`dialogue__line${l.who === lesson.dialogue[0].who ? '' : ' is-other'}`}>
                  <span className="dialogue__who" lang="ko">
                    {l.who}
                  </span>
                  <div className="dialogue__bubble">
                    <p lang="ko">{l.ko}</p>
                    {showEnglish && <p className="muted">{l.en}</p>}
                  </div>
                  <Say ko={l.ko} />
                </li>
              ))}
            </ol>
          </>
        )}

        {step === 'words' && (
          <>
            <h2>New words</h2>
            {lesson.words.length === 0 ? (
              <p className="muted">No new words in this lesson: it brings the unit together.</p>
            ) : (
              <ul className="vocab">
                {lesson.words.map((word) => (
                  <li key={word.ko} className="vocab__row">
                    <span className="vocab__ko" lang="ko">
                      {word.ko}
                    </span>
                    <span className="vocab__body">
                      <b>{word.en}</b>
                      <span className="muted small">
                        {word.roman}
                        {word.note && ` · ${word.note}`}
                      </span>
                    </span>
                    <Say ko={word.ko} />
                  </li>
                ))}
              </ul>
            )}
          </>
        )}

        {step === 'grammar' && (
          <>
            <h2 className="pattern" lang="ko">
              {lesson.pattern}
            </h2>
            {lesson.explain.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <table className="rule-table">
              <tbody>
                {lesson.table.map(([when, example]) => (
                  <tr key={when}>
                    <th scope="row">{when}</th>
                    <td lang="ko">{example}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <h3>Examples</h3>
            <ul className="examples">
              {lesson.examples.map((ex) => (
                <li key={ex.ko}>
                  <span>
                    <span lang="ko">{ex.ko}</span>
                    <span className="muted">{ex.en}</span>
                  </span>
                  <Say ko={ex.ko} />
                </li>
              ))}
            </ul>
          </>
        )}
      </article>

      <div className="quiz-nav">
        <button className="btn" onClick={() => (at === 0 ? setStep('intro') : go(at - 1))}>
          <Icon name="back" />
          Back
        </button>
        <button className="btn btn-primary btn-large" onClick={() => go(at + 1)} autoFocus>
          {at === STUDY.length - 1 ? 'Start the quiz' : 'Next'}
          <Icon name="arrow" />
        </button>
      </div>
    </section>
  );
}
