import { lazy, Suspense, useEffect } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { CloudDivider, SkyBackdrop } from './components/Celestial';
import { ErrorBoundary } from './components/ErrorBoundary';
import { isDue } from './lib/srs';
import { toggleTheme, useTheme } from './lib/theme';
import { AboutPage } from './pages/About';
import { AccountPage } from './pages/Account';
import { DeckEditorPage } from './pages/DeckEditor';
import { FlashcardsPage } from './pages/Flashcards';
import { HomePage } from './pages/Home';
import { LessonsPage } from './pages/Lessons';
import { PracticePage } from './pages/Practice';
import { SettingsPage } from './pages/Settings';
import { useProgress } from './state/ProgressContext';
import { useSync } from './sync/SyncProvider';

const AiRoadmapPage = lazy(() => import('./pages/AiRoadmap').then((module) => ({ default: module.AiRoadmapPage })));
const LessonPage = lazy(() => import('./pages/Lesson').then((module) => ({ default: module.LessonPage })));

function ScrollToTop() {
  const { pathname, search } = useLocation();
  const params = new URLSearchParams(search);
  const topic = pathname === '/roadmap/ai' ? params.get('topic') ?? params.get('view') : '';
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname, topic]);
  return null;
}

/** Sun/moon button that flips between light and dark. */
function ThemeToggle() {
  const dark = useTheme() === 'dark';
  const label = dark ? 'Switch to light mode' : 'Switch to dark mode';
  return (
    <button type="button" className="theme-toggle" onClick={toggleTheme} aria-label={label} title={label}>
      {/* Shows the mode you'd switch to: a sun at night, a crescent moon by day. */}
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
        {dark ? (
          <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="12" cy="12" r="4.2" />
            <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
          </g>
        ) : (
          <path
            d="M20 14.6A8.2 8.2 0 0 1 9.4 4a8.2 8.2 0 1 0 10.6 10.6Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        )}
      </svg>
    </button>
  );
}

export function App() {
  const { state } = useProgress();
  const sync = useSync();
  const now = Date.now();
  const due = Object.values(state.srs).filter((c) => isDue(c, now)).length;
  const { pathname } = useLocation();
  // While writing, the sky stops drifting and fades back so nothing competes with the canvas.
  const focus = /^\/(lessons\/[^/]+|practice|flashcards|roadmap\/ai)/.test(pathname);

  return (
    <div className={`app${focus ? ' is-focus' : ''}`}>
      <SkyBackdrop />
      <ScrollToTop />
      <header className="topbar">
        <NavLink to="/" className="brand" end>
          <span className="brand__seal" lang="zh-Hans" aria-hidden="true">
            字
          </span>
          <span className="brand__name">Hanzi Trainer</span>
        </NavLink>
        <nav className="nav" aria-label="Learning">
          <NavLink to="/lessons">Lessons</NavLink>
          <NavLink to="/practice">
            Practice{due > 0 && <span className="badge">{due}</span>}
          </NavLink>
          <NavLink to="/flashcards">Flashcards</NavLink>
        </nav>
        <div className="topbar__end">
          <nav className="topbar__tools" aria-label="Personal">
            <NavLink to="/settings" className="topbar__link topbar__link--icon" aria-label="Settings" title="Settings">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
                <path d="M10.3 3.4h3.4l.6 2.1 1.6.9 2.1-.5 1.7 2.9-1.5 1.6v1.9l1.5 1.6-1.7 2.9-2.1-.5-1.6.9-.6 2.1h-3.4l-.6-2.1-1.6-.9-2.1.5-1.7-2.9 1.5-1.6v-1.9L4.3 8.8 6 5.9l2.1.5 1.6-.9z" transform="translate(0 .6)" />
                <circle cx="12" cy="12" r="2.6" />
              </svg>
            </NavLink>
            {sync.enabled && (
              <NavLink to="/account" title={sync.displayName ?? sync.email ?? 'Log in'} className="topbar__link topbar__account">
                {/* On narrow screens only the icon shows; the label stays for screen readers. */}
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                  <circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" strokeWidth="2" />
                  <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
                <span className="topbar__account-label">{sync.email ? 'Account' : 'Log in'}</span>
              </NavLink>
            )}
          </nav>
          <ThemeToggle />
        </div>
      </header>
      <main>
        <ErrorBoundary>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/lessons" element={<LessonsPage />} />
            <Route path="/lessons/:lessonId" element={
              <Suspense fallback={<p className="page muted" role="status">Loading lesson…</p>}>
                <LessonPage />
              </Suspense>
            } />
            <Route path="/roadmap/ai" element={
              <Suspense fallback={<p className="page muted" role="status">Loading roadmap…</p>}>
                <AiRoadmapPage />
              </Suspense>
            } />
            <Route path="/practice" element={<PracticePage />} />
            <Route path="/flashcards" element={<FlashcardsPage />} />
            <Route path="/flashcards/decks/new" element={<DeckEditorPage />} />
            <Route path="/flashcards/decks/:deckId" element={<DeckEditorPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/account" element={<AccountPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="*" element={<HomePage />} />
          </Routes>
        </ErrorBoundary>
      </main>
      <footer className="footer">
        <CloudDivider />
        <Link to="/about">About &amp; credits</Link>
      </footer>
    </div>
  );
}
