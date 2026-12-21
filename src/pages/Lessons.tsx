import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon';

/** Structured Chinese lessons are being rewritten; the HSK word lessons live in Vocabulary for now. */
export function LessonsPage() {
  return (
    <section className="page library">
      <header className="page-head">
        <h1>
          Lessons<span className="h-zh" lang="zh-Hans" aria-hidden="true">课程</span>
        </h1>
      </header>
      <div className="card empty-state">
        <h2>New lessons are on the way</h2>
        <p className="muted">Meanwhile, learn to write HSK words in Vocabulary.</p>
        <Link to="/zh/vocabulary" className="btn btn-primary">
          Go to Vocabulary
          <Icon name="arrow" />
        </Link>
      </div>
    </section>
  );
}
