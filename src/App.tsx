import { lazy, Suspense, useEffect, useLayoutEffect, type ReactNode } from 'react';
import { Link, Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Icon, type IconName } from './components/Icon';
import { APP_NAME } from './lib/brand';
import { courseCards, forLanguage, LANGUAGE_INFO, LANGUAGES, languageOfPath, setLastLanguage, useLastLanguage, writingCards, type Language } from './lib/language';
import { isDue, type Card } from './lib/srs';
import { refreshThemeColor, toggleTheme, useTheme } from './lib/theme';
import { AboutPage } from './pages/About';
import { AccountPage } from './pages/Account';
import { DeckEditorPage } from './pages/DeckEditor';
import { FlashcardsPage } from './pages/Flashcards';
import { HomePage } from './pages/Home';
import { KoreanHomePage } from './pages/korean/KoreanHome';
import { PracticePage } from './pages/Practice';
import { SettingsPage } from './pages/Settings';
import { VocabularyPage } from './pages/Vocabulary';
import { WelcomePage } from './pages/Welcome';
import { useProgress } from './state/ProgressContext';
import { useSync } from './sync/SyncProvider';

const LessonsPage = lazy(() => import('./pages/Lessons'));
const ChineseLessonPage = lazy(() => import('./pages/ChineseLesson'));
const LessonReviewPage = lazy(() => import('./pages/LessonReview'));
const LessonPage = lazy(() => import('./pages/Lesson').then((module) => ({ default: module.LessonPage })));
const RadicalsPage = lazy(() => import('./pages/Radicals').then((module) => ({ default: module.RadicalsPage })));
const KoreanLessonsPage = lazy(() => import('./pages/korean/KoreanLessons'));
const KoreanUnitPage = lazy(() => import('./pages/korean/KoreanUnit'));
const KoreanReviewPage = lazy(() => import('./pages/korean/KoreanReview'));
const KoreanVocabularyPage = lazy(() => import('./pages/korean/KoreanVocabulary'));
const KoreanWordsPage = lazy(() => import('./pages/korean/KoreanWords'));
const KoreanFlashcardsPage = lazy(() => import('./pages/korean/KoreanFlashcards'));

interface Destination {
  path: string;
  label: string;
  icon: IconName;
  end?: boolean;
  /** Shows the number of these cards that are due for review. */
  due?: 'writing' | 'course' | 'ko';
  /** Other pages that belong to this destination, so it stays highlighted there. */
  also?: string[];
}

const NAV: Record<Language, Destination[]> = {
  zh: [
    { path: '/zh', label: 'Home', icon: 'home', end: true },
    { path: '/zh/lessons', label: 'Lessons', icon: 'book', due: 'course', also: ['/zh/review'] },
    { path: '/zh/vocabulary', label: 'Vocabulary', icon: 'list', due: 'writing', also: ['/zh/practice'] },
    { path: '/zh/flashcards', label: 'Flashcards', icon: 'cards' },
    { path: '/zh/radicals', label: 'Radicals', icon: 'radical' },
  ],
  ko: [
    { path: '/ko', label: 'Home', icon: 'home', end: true },
    { path: '/ko/lessons', label: 'Lessons', icon: 'book' },
    { path: '/ko/vocabulary', label: 'Vocabulary', icon: 'list' },
    { path: '/ko/flashcards', label: 'Flashcards', icon: 'cards' },
    { path: '/ko/review', label: 'Review', icon: 'target', due: 'ko' },
  ],
};

/** Chinese pages lived at the root before the app learned Korean; old links and bookmarks still work. */
const LEGACY_PATHS = ['/lessons', '/lessons/*', '/radicals', '/skills', '/practice', '/flashcards', '/flashcards/*'];

function LegacyRedirect() {
  const { pathname, search } = useLocation();
  // The HSK lessons that used to live at /lessons are now in Vocabulary.
  const path = pathname.replace(/^\/lessons/, '/vocabulary');
  return <Navigate to={`/zh${path}${search}`} replace />;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

/** Sun/moon button that flips between light and dark. */
function ThemeToggle() {
  const dark = useTheme() === 'dark';
  const label = dark ? 'Switch to light mode' : 'Switch to dark mode';
  return (
    <button type="button" className="theme-toggle" onClick={toggleTheme} aria-label={label} title={label}>
      {/* Shows the mode you'd switch to: a sun at night, a crescent moon by day. */}
      <Icon name={dark ? 'sun' : 'moon'} />
    </button>
  );
}

function LanguageSwitch({ current }: { current: Language }) {
  return (
    <nav className="lang-switch" aria-label="Choose a language">
      {LANGUAGES.map((lang) => {
        const info = LANGUAGE_INFO[lang];
        return (
          <Link key={lang} to={`/${lang}`} aria-current={lang === current ? 'true' : undefined} title={info.name}>
            <span className="lang-switch__glyph" lang={info.lang} aria-hidden="true">
              {info.glyph}
            </span>
            <span className="lang-switch__label">{info.name}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function Lazy({ children, label }: { children: ReactNode; label: string }) {
  return <Suspense fallback={<p className="page muted" role="status">Loading {label}…</p>}>{children}</Suspense>;
}

/** The first visit shows the language picker; after that the root opens the language used last. */
function RootRoute() {
  const last = useLastLanguage();
  return last ? <Navigate to={`/${last}`} replace /> : <WelcomePage />;
}

export function App() {
  const { state } = useProgress();
  const sync = useSync();
  const { pathname } = useLocation();
  const last = useLastLanguage();
  const pathLanguage = languageOfPath(pathname);
  // Shared pages (settings, account, about) keep the skin of the language used last.
  const language: Language = pathLanguage ?? last ?? 'zh';
  const showNav = pathLanguage !== null;
  // Course lessons and quizzes are full screen; the page has its own close button.
  const immersive = /^\/(?:ko|zh)\/(lessons\/[^/]+|review)$/.test(pathname);

  // Before children paint: the writing canvas reads its colors from the active skin.
  useLayoutEffect(() => {
    document.documentElement.dataset.lang = language;
    refreshThemeColor();
  }, [language]);
  useEffect(() => {
    if (pathLanguage) setLastLanguage(pathLanguage);
  }, [pathLanguage]);

  const now = Date.now();
  const countDue = (cards: Record<string, Card>) => Object.values(cards).filter((c) => isDue(c, now)).length;
  const dueCounts = {
    writing: countDue(writingCards(state.srs)),
    course: countDue(courseCards(state.srs)),
    ko: countDue(forLanguage(state.srs, 'ko')),
  };

  return (
    <div className={`app app--${language}${immersive ? ' is-immersive' : ''}`}>
      <ScrollToTop />
      <header className="topbar">
        <Link to={showNav ? `/${language}` : '/'} className="brand">
          <span className="brand__seal" lang="zh-Hans" aria-hidden="true">
            字
          </span>
          <span className="brand__name">{APP_NAME}</span>
        </Link>
        {showNav && (
          <nav className="nav" aria-label="Learning">
            {NAV[language].map(({ path, label, icon, end, due: deck, also }) => {
              const due = deck ? dueCounts[deck] : 0;
              const content = (
                <>
                  <Icon name={icon} />
                  {label}
                  {due > 0 && <span className="badge">{due}</span>}
                </>
              );
              // A page that belongs to this destination (Practice under Vocabulary) highlights it too.
              return also?.includes(pathname) ? (
                <Link key={path} to={path} className="active" aria-current="page">
                  {content}
                </Link>
              ) : (
                <NavLink key={path} to={path} end={end}>
                  {content}
                </NavLink>
              );
            })}
          </nav>
        )}
        <div className="topbar__end">
          {(showNav || last) && <LanguageSwitch current={language} />}
          <nav className="topbar__tools" aria-label="Personal">
            <ThemeToggle />
            <NavLink to="/settings" className="topbar__link topbar__link--icon" aria-label="Settings" title="Settings">
              <Icon name="gear" />
            </NavLink>
            {sync.enabled && (
              <NavLink
                to="/account"
                className="topbar__link topbar__account"
                aria-label={sync.email ? 'Account' : 'Log in'}
                title={sync.displayName ?? sync.email ?? 'Log in'}
              >
                <Icon name="user" />
              </NavLink>
            )}
          </nav>
        </div>
      </header>
      <main>
        <ErrorBoundary>
          <Routes>
            <Route path="/" element={<RootRoute />} />

            <Route path="/zh" element={<HomePage />} />
            <Route path="/zh/lessons" element={<Lazy label="lessons"><LessonsPage /></Lazy>} />
            <Route path="/zh/lessons/:slug" element={<Lazy label="lesson"><ChineseLessonPage /></Lazy>} />
            <Route path="/zh/review" element={<Lazy label="review"><LessonReviewPage /></Lazy>} />
            <Route path="/zh/vocabulary/:lessonId" element={<Lazy label="lesson"><LessonPage /></Lazy>} />
            <Route path="/zh/vocabulary" element={<VocabularyPage />} />
            {/* The Skills page was removed; send old links home. */}
            <Route path="/zh/skills" element={<Navigate to="/zh" replace />} />
            <Route path="/zh/radicals" element={<Lazy label="radicals"><RadicalsPage /></Lazy>} />
            <Route path="/zh/practice" element={<PracticePage />} />
            <Route path="/zh/flashcards" element={<FlashcardsPage />} />
            <Route path="/zh/flashcards/decks/new" element={<DeckEditorPage />} />
            <Route path="/zh/flashcards/decks/:deckId" element={<DeckEditorPage />} />

            <Route path="/ko" element={<KoreanHomePage />} />
            <Route path="/ko/lessons" element={<Lazy label="lessons"><KoreanLessonsPage /></Lazy>} />
            <Route path="/ko/lessons/:slug" element={<Lazy label="lesson"><KoreanUnitPage /></Lazy>} />
            <Route path="/ko/review" element={<Lazy label="review"><KoreanReviewPage /></Lazy>} />
            <Route path="/ko/vocabulary" element={<Lazy label="vocabulary"><KoreanVocabularyPage /></Lazy>} />
            <Route path="/ko/vocabulary/:lessonId" element={<Lazy label="words"><KoreanWordsPage /></Lazy>} />
            <Route path="/ko/flashcards/*" element={<Lazy label="flashcards"><KoreanFlashcardsPage /></Lazy>} />
            {/* The chart is now the first tab of Vocabulary. */}
            <Route path="/ko/chart" element={<Navigate to="/ko/vocabulary" replace />} />

            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/account" element={<AccountPage />} />
            <Route path="/about" element={<AboutPage />} />
            {LEGACY_PATHS.map((path) => (
              <Route key={path} path={path} element={<LegacyRedirect />} />
            ))}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ErrorBoundary>
      </main>
      <footer className="footer">
        <Link to="/about">About &amp; credits</Link>
      </footer>
    </div>
  );
}
