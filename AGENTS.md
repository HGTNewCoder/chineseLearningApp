# AGENTS.md — Glyphwise (repo: Hanzi Trainer)

Instructions for any coding agent (Codex, Claude Code, …) working in this repo. Read this first, then [docs/HANDOFF.md](docs/HANDOFF.md) for history, current status and the to-do list.

## Talking to the user

- The user writes in Vietnamese. Reply in Vietnamese; keep code, identifiers, UI copy and commit messages in English.
- Do not commit, push or deploy unless the user asks. Ask before anything hard to undo.
- Treat the user's email and other personal details as private: never put them in code, commits, docs or requests to outside services.

## What the app is

**Glyphwise** (formerly Hanzi Trainer) is a multi-language web app for learning scripts. The product name lives in `src/lib/brand.ts`, `index.html`, `public/manifest.webmanifest` and `README.md`; storage keys keep the old `hanzi-trainer:` prefix so saved progress survives.

- **Chinese (`/zh/...`):** two tracks. **Vocabulary** teaches **writing** characters: it shows meaning and pinyin, the learner draws each character, and Hanzi Writer checks the shape, direction and order of each stroke. It follows the HSK 3.0 lists: levels 1–6 and 7–9, 10,117 words in 1,014 word lessons. 189 words that left the list keep their review cards (level 0, "Earlier HSK", never shown as lessons). **Lessons** is a structured HSK 1–5 course for speaking and reading: 39 units, 299 lessons (HSK 1 is units 1–7, HSK 2 units 8–13, HSK 3 units 14–19, HSK 4 units 20–28, HSK 5 units 29–39), sounds and tones first, one pattern per lesson. Order of a lesson: words **one at a time** (never a list) as a short animation, grammar, quiz, then the dialogue with new words in red and their meanings under each line. The animation writes a character with its pinyin and meaning underneath, colors each part red with its role (meaning or sound), joins the parts and tells the story in Vietnamese; characters that can't be split are only written. Only words of two or more characters end with a scene for the whole word. Hán Việt readings were removed at the user's request. Parts are named in pinyin too ("Bộ xīn", "Chữ nǐ"): the notes keep short Vietnamese labels and `src/lib/partNames.ts` turns them into pinyin, so add a new part's reading there. Radicals are also taught with a picture (`RadicalPlayer`; drawings as shape lists in `src/lib/radicalPictures.ts`, the list and examples in `src/lib/radicalScenes.ts`): the drawing, the character written on top of it, its other form only when that looks clearly different (人 → 亻), then examples. The user asked for no picture captions, no morphing and no explanation of the strokes. Each radical comes on its own card right before the first word that has it, and is not counted as a word. 59 radicals cover HSK 1; abstract ones (一, 厶, 冖, 彡…) have no card. To add one: a line in `LIST`, a drawing, then `npm run chardata` if its glyph is not a vocabulary character. It teaches every word of its levels once; the lists were checked against the official syllabus. Plan and outline of the higher levels: `docs/research/chinese-curriculum.md`. Also writing and listening review, radicals, flashcards with custom decks, a progress dashboard and Apple Pencil support. The old Skills page (pinyin typing) was removed on purpose.
- **Korean (`/ko/...`):** learning to **read** Hangul (no writing yet). Thirteen units in Mirinae's order (basic vowels → y-vowels → consonants → aspirated → vowels with ㅣ → combined vowels → tense → syllable blocks → batchim → double batchim → linking → first words). Each has an intro, letter cards that draw each letter stroke by stroke and, only when the sounds are related, show it growing from a letter already known (ㅏ + one stroke = ㅑ adds a "y"; ㄱ + one stroke = ㅋ adds a puff of air; ㄱ twice = ㄲ). Look-alikes with unrelated sounds (ㅣ→ㅏ, ㄴ→ㄷ) are never linked, and a quiz: reading, building words from syllable tiles, and listening when the device has a Korean voice. After Hangul comes **Beginner Korean · Part 1** (A1): 6 units × 6 lessons, one grammar pattern per lesson (이에요/예요, 은/는, 이/가 있어요, 을/를, 에/에서, -아/어요, 안, time, -았/었-, -고 싶다, -(으)세요, -ㅂ/습니다, -(으)ㄹ까요, -(으)ㄹ 거예요, -(으)ㄹ 수 있다, -지만…), each with a goal, a dialogue, 8–14 words, a grammar card and a quiz (word meanings, fill in the blank, pick the right form, put words in order, pick the sentence, and listening). Plan: `docs/research/korean-curriculum.md`. **Vocabulary** has the letter chart as its first tab, then 11,064 words in TOPIK 1–6 (an estimated split: krdict's three levels, halved by frequency). **Flashcards** work as in Chinese, with custom decks. Romanization is always split by syllable (`an nyeong ha se yo`). Plus a review queue. Right and wrong answers play a short sound (Settings → Sound effects).
- Shared: Leitner spaced repetition, daily goal and streak (counted across languages), installable PWA, local-first, optional Supabase accounts and cloud sync.

### Routes and languages

- `/` shows the language picker on the first visit, then redirects to the language used last (`hanzi-trainer:language`, per device).
- Chinese: `/zh`, `/zh/lessons` (course roadmap, `?level=1` or `2`), `/zh/lessons/:slug`, `/zh/review` (course cards), `/zh/vocabulary` (HSK level tabs and lesson grid), `/zh/vocabulary/:lessonId`, `/zh/practice` (Vocabulary stays highlighted there), `/zh/radicals`, `/zh/flashcards`, `/zh/flashcards/decks/new`, `/zh/flashcards/decks/:deckId`. Old root paths redirect to `/zh/...` (`/lessons` goes to `/zh/vocabulary`); `/zh/lessons/hsk1-1` style ids redirect to `/zh/vocabulary/...`; `/zh/skills` redirects to `/zh`. Old Korean unit slugs (`vowels`, `consonants`…) still open the matching unit.
- Korean: `/ko`, `/ko/lessons` (roadmap, `?level=hangul` or `1`), `/ko/lessons/:slug` (a Hangul unit, or a course lesson when the slug is not a unit), `/ko/review`, `/ko/vocabulary` (`?level=1`…`6`), `/ko/vocabulary/topik1-1`, `/ko/flashcards/...`. `/ko/chart` redirects to `/ko/vocabulary`. Lesson and review routes in both languages are full screen (`.app.is-immersive`).
- Shared: `/settings`, `/account`, `/about`. They keep the skin of the language used last.
- **Progress ids:** Chinese writing cards and word lessons are plain (`你好`, `hsk1-1`); Chinese course cards start with `zh:` (`zh:学生`, `zh:lesson:to-be`) so they never fill the writing queue (use `writingCards()` / `courseCards()`); Korean ones start with `ko:` (`ko:ㅏ`, `ko:basic-vowels`). Korean unit progress is counted from review cards (`learnedIn` in `UnitList.tsx`), not from `lessons`, so units can be regrouped without a migration as long as item ids (`ko:` + text) never change. Everything lives in the same `AppState`, so storage, merge, sync and the Supabase schema are unchanged. Filter by language with `forLanguage()` from `src/lib/language.ts` wherever you count cards (home stats, due badge, practice queues).

## Stack and commands

React 19 + Vite 8 + react-router 7, TypeScript 7, plain CSS (no Tailwind, no UI library), Vitest + jsdom, Playwright. Node 24 in CI.

```sh
npm install
npm run dev        # http://localhost:5173 (runs scripts/build-char-data.mjs first)
npm run typecheck  # tsc
npm test           # Vitest unit tests
npm run build      # tsc && vite build -> dist/
npm run e2e        # build + Playwright (desktop + Pixel 7) against vite preview on :4173
```

- Locally, Playwright uses the installed Chrome (`channel: 'chrome'`). In CI it uses the bundled Chromium.
- One e2e test is skipped on the desktop project on purpose ("needs a touch screen").
- `.claude/launch.json` has two dev configs: `hanzi-trainer` on :5173, and `hanzi-trainer-auth-ui` on :5174. The second uses placeholder Supabase env vars so the login and sign-up UI renders without a real project. Network calls on it will fail, and that is expected.
- **Definition of done:** `npm run typecheck`, `npm test`, `npm run build` and `npm run e2e` all pass, and UI changes are checked in a browser in light mode, dark mode and at 375px mobile width.

## Code map

| Path | What it holds |
| --- | --- |
| `src/App.tsx` | Top bar, per-language nav, language switch, `ThemeToggle`, routes and legacy redirects; sets `<html data-lang>` |
| `src/pages/` | Welcome (language picker), Chinese pages (Home, Lessons, ChineseLesson, LessonReview, Lesson, Vocabulary, Practice, Flashcards, DeckEditor, Radicals), Settings, Account, About |
| `src/pages/korean/` | KoreanHome, KoreanLessons, KoreanUnit (intro → learn → quiz → done), KoreanReview, KoreanVocabulary, KoreanWords, KoreanFlashcards |
| `src/components/` (courses) | `CourseLesson` (Korean: intro → dialogue → words → grammar → quiz → done; Chinese, `wordByWord`: intro → words → grammar → quiz → dialogue → done), `WordPlayer` (the animated word), `Roadmap` (vertical path of lessons with level tabs; data from `src/lib/roadmap.ts`), `ReviewRound`, `VocabBrowser`, `QuizRunner` (keys 1–9, Backspace takes a tile back; missed questions return once). Shared by both languages |
| `src/components/GreatWall.tsx` | The Chinese roadmap drawn as the Great Wall from above (`scenery="wall"` on `RoadmapLevels`): units are gates, lessons are beacon towers, finished stretches turn gold. It sits on the plain page: a mountain background was tried and removed at the user's request |
| `src/components/korean/` | `HangulChart`, `LetterBuild` (SVG stroke drawing), `SoundButton`/`VoiceNote`, `UnitList` |
| `src/components/Icon.tsx`, `HomeParts.tsx` | Line icons; greeting, goal ring and tiles shared by both home pages |
| `src/lib/language.ts` | Language list, `ko:` id helpers, `forLanguage`, last-used language store |
| `src/lib/hangul.ts`, `hangulQuiz.ts`, `speech.ts` | Hangul course data (Revised Romanization), question model and review quiz, Web Speech `ko-KR` playback |
| `src/lib/koreanGrammar.ts` | Particles (은/는, 이/가, 을/를…) and conjugation (-아/어요, -았/었어요, -(으)세요, -(으)ㄹ…) with the ㅂ/ㄷ/르/으/ㅅ/ㅎ/ㄹ irregulars |
| `src/lib/koreanLesson.ts`, `src/data/korean/unit1–6.ts`, `koreanCourse.ts` | Beginner course types and helpers, the 36 lessons, and the course index. Lesson ids are `ko:lesson:<slug>`; a lesson counts as done once that card exists |
| `src/lib/course.ts`, `courseQuiz.ts` | Course types and `createCourse()` for both languages; lesson quiz and review questions (meaning, read, fill, conjugate, order, translate, choice, hear) |
| `src/data/chinese/source.ts`, `src/lib/chineseSource.ts`, `chineseLesson.ts` | The Chinese course as written. HSK 1–2 are TypeScript (`unit*.ts`, `characters.ts`, `words.ts`, sentences with spaces between words). HSK 3 and up are text files (`hsk3.txt` lessons, `hsk3-characters.txt`, `hsk3-words.txt`; formats are described above each parser). To add a level: write the three files, add it to `TEXT_LEVELS`, and add its grammar points to the test. Names used in sentences are in `names.json`. Only tests and the build script import these |
| `scripts/build-course.mjs` (`npm run course`), `src/lib/chineseCourse.ts` | The script writes one JSON file per unit to `public/course/` (git-ignored) and the outline to `src/data/chinese-outline.json` (committed). The app imports only the outline and loads units on demand with `loadUnits` / `loadCards`. It runs before `dev` and `build`; run it by hand after editing lessons while the dev server is up |
| `src/data/chinese/characters.ts`, `words.ts`, `src/lib/wordScenes.ts` | How the 371 HSK 1–2 characters are put together (parts, strokes, stories; writing rules are at the top of the file), the Vietnamese meaning of all 497 words and how longer words add up, and the scenes built from them. 249 characters have parts; the rest are written, with a picture story when there is one |
| `src/lib/vocabSource.ts`, `vocab.ts`, `koreanVocab.ts`, `koreanRoman.ts` | Word lists by level (HSK, TOPIK) behind one interface; romanization split by syllable |
| `src/lib/jamo.ts` | Hand-drawn stroke paths for the 40 letters on a 100×100 grid, in stroke order. `from`/`added` link a letter to a known one only when the sound is related |
| `src/lib/sfx.ts` | Right/wrong answer sounds synthesized with Web Audio, toggle key `hanzi-trainer:sfx` (per device, on by default) |
| `src/components/CharacterCanvas.tsx`, `WordWriter.tsx`, `StrokeStepper.tsx` | Hanzi Writer drawing surfaces |
| `src/components/Charts.tsx` | Dashboard charts (stage bars, heatmap) |
| `src/lib/srs.ts` | Leitner boxes, intervals 0/1/3/7/14 days |
| `src/lib/storage.ts` | Local progress in separate guest and account keys, with a fallback for legacy `hanzi-trainer:v1` saves |
| `src/lib/theme.ts` | Light/dark/system theme, key `hanzi-trainer:theme` (per device, not synced) |
| `src/lib/pen.ts` | Pen-only mode, key `hanzi-trainer:pen-only` |
| `src/state/ProgressContext.tsx` | App state provider |
| `src/sync/` | `client.ts` (lazy Supabase client), `SyncProvider.tsx` (auth + sync API), `merge.ts`, `remote.ts` |
| `src/styles/global.css` | **All** styling: four token blocks, Chinese light (`:root`), Chinese dark (`:root[data-theme='dark']`), Korean light (`:root[data-lang='ko']`), Korean dark (`:root[data-lang='ko'][data-theme='dark']`) |
| `supabase/migrations/` | SQL for tables + RLS (`profiles`, `cards`, `lesson_words`, `daily_activity`, `decks`) |
| `docs/supabase-setup.md` | Vietnamese end-to-end Supabase + Google OAuth setup guide, with the SQL inline |
| `scripts/` | `build-char-data.mjs` (stroke data), `build-vocab.mjs` (`npm run vocab`), `build-topik.mjs` (needs the krdict XML download), `build-icons.mjs` |

## Design rules (modern, simple, rounded)

- **One layout ("style B"), two color sets.** Both languages use a left icon rail on desktop, large rounded cards without borders in light mode (`--radius` 22px, buttons `--radius-btn` 16px), soft shadows, and Inter body with Outfit headings. Only colors differ: Chinese is warm (cream paper, burnt-orange accent `--accent` `#c2410c`), Korean is soft mint (teal accent `#0f766e`). Never gate layout on the language (`.app--ko`, `[data-lang='ko']`): put layout in shared rules and only colors in the token blocks. The old xianxia style (clouds, cranes, seals, brush font) was removed on purpose: don't bring it back.
- No gamified ranks or levels. Korean units are never locked; they show done, up next or in progress. Lessons in both languages sit on one vertical roadmap (`Roadmap.tsx`): units are milestones, lessons are stops, and nothing is locked.
- **Colors live only as CSS custom properties** in `global.css`. Never hard-code hex values in components. Add or adjust a token in all four blocks when it differs by skin or theme. `--brand-zh-*`/`--brand-ko-*` exist for places that show both languages side by side.
- **Fonts** (self-hosted with `@fontsource`, imported in `src/main.tsx`): `--font-sans` (Inter) and `--font-display` (Outfit) are the same in both skins; `--font-han` is LXGW WenKai for Chinese characters; `--font-ko` is Noto Sans KR for Hangul.
- **Layout breakpoints:** ≤860px uses a bottom tab bar (no `backdrop-filter` on the header there, or the fixed bar anchors to it); ≥861px shows the icon rail (main content is padded 6rem on the left); ≤1060px stacks the home cards (the rail takes 6rem); ≤480px shows the language switch as glyphs only. The bottom bar holds at most 5 items: Chinese has Home, Lessons, Vocabulary, Flashcards, Radicals; Korean has Home, Lessons, Vocabulary, Flashcards, Review.
- Respect `prefers-reduced-motion`. All animation must stop under `reduce`.
- **Accessibility targets:**
  - Text contrast of at least 4.5:1.
  - Touch targets of at least 44×44px.
  - Visible `:focus-visible` rings.
  - SVG icons, never emoji.
  - Icon-only buttons need an `aria-label`.
  - No horizontal scroll at 375px.

## Theme system

- `index.html` runs an inline script before first paint. It reads `hanzi-trainer:theme` (falling back to `prefers-color-scheme`) and the language from the path or `hanzi-trainer:language`, then sets `<html data-theme>`, `<html data-lang>` and `<meta name="theme-color">` (Chinese `#fbf7f1`/`#191612`, Korean `#f4f9f8`/`#0b1514`). Keep it in sync with `BAR_COLOR` in `src/lib/theme.ts` and the `useLayoutEffect` in `App.tsx`.
- `data-lang` must be set before the writing canvas mounts: `CharacterCanvas` reads its colors from the active skin.
- `theme.ts` uses the same `useSyncExternalStore` pattern as `pen.ts`. When the choice is `system`, the stored key is removed and the app follows the OS live.
- Users switch theme two ways: the sun/moon button in the top bar, and the "Appearance" radio group at the top of Settings.
- `CharacterCanvas` recolors the live Hanzi Writer instance with `writer.updateColor(...)` **only when the theme actually changes** (guarded by a `writerTheme` ref). The test mocks of hanzi-writer have no `updateColor`, so calling it on mount breaks `PenInput` and `WordWriter` tests.

## Accounts and sync (Supabase)

- **Cloud features are enabled only when both are set:** `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (in `.env.local`, git-ignored, or in the host's env). Without them the app is fully local and the Account nav item is hidden.
- **Use only the anon or publishable key in the app.** Never use a `service_role` or secret key. Row-level security policies `(select auth.uid()) = user_id` protect the data.
- **`useSync()` API:**
  - Auth: `logIn(email, password)`, `signUp(email, password, displayName)`, `signInWithGoogle()`, `signOut()`.
  - Passwords: `sendPasswordReset(email)`, `updatePassword(password)`. `recovering` is true after opening a reset link.
  - Profile: `updateDisplayName(name)`.
  - State: `enabled`, `email`, `displayName`, `status`, `lastSyncedAt`, `syncNow()`.
- **Display name:** stored in `user_metadata.display_name`. It is read as `display_name` → `full_name` → `name`, so Google accounts get their Google name. The maximum is 40 characters (`MAX_NAME`, `nameProblem()` in `Account.tsx`).
- **Google OAuth:** `signInWithOAuth` with `redirectTo` = `/account` and `prompt: 'select_account'`. Errors come back in the URL hash or query (`error_description`). `redirectError()` and `authMessage()` in `Account.tsx` turn them into friendly English sentences. If you change Supabase error handling, add the mapping there and a test in `src/__tests__/Account.test.tsx`.
- **Sync is local-first:**
  - Progress is merged on login, on tab focus and on reconnect, and uploaded about 1 second after each change.
  - Logging out returns to the guest copy. Account progress, including pending uploads, stays in that account’s local copy.
  - See "How sync works" in `README.md`.

## Working conventions

- **Environment:** Windows 11. Shell commands run in PowerShell 5.1 or Git Bash. Large Bash heredocs with quotes tend to break, so write scripts to a temp file and run them.
- **Files:** write LF line endings. Keep edits minimal and in the existing style: function components, named exports, no new dependencies without a reason.
- **Tests:** new logic in `src/lib` or `src/sync` gets a Vitest test in `src/__tests__/`. User-facing flows get Playwright coverage in `e2e/app.spec.ts` when practical.
- **Copy:** UI text is plain, friendly English in sentence case, for example "Continue with Google" or "Display name updated.".
- **Git remote:** `origin` is the upstream repo `FilPTNK/chineseLearningApp`. Confirm with the user where to push before pushing anything.
