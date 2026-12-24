import { Link } from 'react-router-dom';
import { APP_NAME } from '../lib/brand';

export function WelcomePage() {
  return (
    <section className="page welcome">
      <h1>What would you like to learn?</h1>
      <p className="muted">
        {APP_NAME} teaches you to read and write new scripts, a little every day. You can switch languages at any time,
        and each keeps its own progress.
      </p>
      <div className="welcome__choices">
        <Link to="/zh" className="welcome__choice welcome__choice--zh">
          <span className="welcome__glyph" lang="zh-Hans" aria-hidden="true">
            中
          </span>
          <h2>Chinese</h2>
          <p>Write characters stroke by stroke, with every stroke checked. Every HSK 3.0 word, plus HSK 1 lessons.</p>
          <span>Start Chinese →</span>
        </Link>
        <Link to="/ko" className="welcome__choice welcome__choice--ko">
          <span className="welcome__glyph" lang="ko" aria-hidden="true">
            한
          </span>
          <h2>Korean</h2>
          <p>Learn Hangul from the first letter, then beginner grammar and TOPIK words, with quick quizzes.</p>
          <span>Start Korean →</span>
        </Link>
      </div>
    </section>
  );
}
