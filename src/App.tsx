import { lazy, Suspense, useEffect, useLayoutEffect, type ReactNode } from 'react';
import { Link, Navigate, NavLink, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Icon, type IconName } from './components/Icon';
import { APP_NAME } from './lib/brand';
import { forLanguage, LANGUAGE_INFO, LANGUAGES, languageOfPath, setLastLanguage, useLastLanguage, type Language } from './lib/language';
import { isDue } from './lib/srs';
import { refreshThemeColor, toggleTheme, useTheme } from './lib/theme';
import { AboutPage } from './pages/About';
import { AccountPage } from './pages/Account';
import { DeckEditorPage } from './pages/DeckEditor';
import { FlashcardsPage } from './pages/Flashcards';
import { HomePage } from './pages/Home';
import { KoreanHomePage } from './pages/korean/KoreanHome';
import { LessonsPage } from './pages/Lessons';
import { PracticePage } from './pages/Practice';
import { SettingsPage } from './pages/Settings';
import { VocabularyPage } from './pages/Vocabulary';
import { WelcomePage } from './pages/Welcome';
import { useProgress } from './state/ProgressContext';
import { useSync } from './sync/SyncProvider';

const LessonPage = lazy(() => import('./pages/Lesson').then((module) => ({ default: module.LessonPage })));
const RadicalsPage = lazy(() => import('./pages/Radicals').then((module) => ({ default: module.RadicalsPage })));
const KoreanLessonsPage = lazy(() => import('./pages/korean/KoreanLessons'));
const KoreanUnitPage = lazy(() => import('./pages/korean/KoreanUnit'));
const KoreanReviewPage = lazy(() => import('./pages/korean/KoreanReview'));
const HangulChartPage = lazy(() => import('./pages/korean/HangulChart'));

interface Destination {
  path: string;
  label: string;
  icon: IconName;
  end?: boolean;
  /** Shows the number of reviews due. */
  due?: boolean;
  /** Other pages that belong to this destination, so it stays highlighted there. */
  also?: string[];
}

const NAV: Record<Language, Destination[]> = {
  zh: [
    { path: '/zh', label: 'Home', icon: 'home', end: true },
    { path: '/zh/lessons', label: 'Lessons', icon: 'book' },
    { path: '/zh/vocabulary', label: 'Vocabulary', icon: 'list', due: true, also: ['/zh/practice'] },
    { path: '/zh/flashcards', label: 'Flashcards', icon: 'cards' },
    { path: '/zh/radicals', label: 'Radicals', icon: 'radical' },
  ],
  ko: [
    { path: '/ko', label: 'Home', icon: 'home', end: true },
    { path: '/ko/lessons', label: 'Lessons', icon: 'book' },
    { path: '/ko/review', label: 'Review', icon: 'target', due: true },
    { path: '/ko/chart', label: 'Chart', icon: 'grid' },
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

function LessonMoved() {
  const { lessonId = '' } = useParams();
  return <Navigate to={`/zh/vocabulary/${lessonId}`} replace />;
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
  // Answering Korean questions is full screen; the page has its own close button.
  const immersive = /^\/ko\/(lessons\/[^/]+|review)$/.test(pathname);

  // Before children paint: the writing canvas reads its colors from the active skin.
  useLayoutEffect(() => {
    document.documentElement.dataset.lang = language;
    refreshThemeColor();
  }, [language]);
  useEffect(() => {
    if (pathLanguage) setLastLanguage(pathLanguage);
  }, [pathLanguage]);

  const now = Date.now();
  const due = Object.values(forLanguage(state.srs, language)).filter((c) => isDue(c, now)).length;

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
            {NAV[language].map(({ path, label, icon, end, due: showDue, also }) => {
              const content = (
                <>
                  <Icon name={icon} />
                  {label}
                  {showDue && due > 0 && <span className="badge">{due}</span>}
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
            <Route path="/zh/lessons" element={<LessonsPage />} />
            {/* HSK word lessons moved from Lessons to Vocabulary; old lesson links still open them. */}
            <Route path="/zh/lessons/:lessonId" element={<LessonMoved />} />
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
            <Route path="/ko/chart" element={<Lazy label="chart"><HangulChartPage /></Lazy>} />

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
