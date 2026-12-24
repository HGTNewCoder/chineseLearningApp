# Glyphwise

A web app for learning new scripts, formerly Hanzi Trainer. Pick a language on the first visit and switch at any time from the header; each language keeps its own progress.

## Korean: read Hangul

- **Hangul course:** thirteen short units in the order Mirinae uses, from the basic vowels and consonants to syllable blocks, batchim, linking sounds and first words. Each unit has a short intro, letter cards with romanization (Revised Romanization) and an example word, then a quiz. Letter cards draw each letter stroke by stroke, and show a new letter growing from one you know when the sound is related too: ㅏ plus one stroke is ㅑ (a → ya), ㄱ plus one stroke is ㅋ (g → k with a puff of air), ㄱ written twice is ㄲ.
- **Beginner Korean · Part 1:** 36 lessons in 6 units (A1, toward TOPIK I), from saying hello to making weekend plans. Each lesson teaches one grammar pattern with a short dialogue, new words, a grammar card with a rule table and examples, then a quiz: word meanings, fill in the blank, pick the right verb form, put the words in order, pick the sentence that matches, and listening. The words and the pattern join the review deck.
- **Quiz and review:** reading questions ("How is this read?"), building words from syllable tiles, and, when the device has a Korean voice, listening questions. Right and wrong answers play a short sound (turn it off in Settings). A missed question comes back at the end. Learned letters join a spaced-repetition review.
- **Chart:** all 40 letters, with the ones you have learned marked. Sounds use the device's own text-to-speech, so nothing is downloaded.

## Chinese: write characters

It shows you the English meaning and pinyin, you draw the characters with your mouse (or finger), and it checks every stroke's shape, direction and order.

- **Lessons:** a structured course for HSK 1 to 5 (HSK 3.0): 299 lessons on one vertical roadmap, with sounds and tones, dialogues, words, grammar and quizzes.
- **Vocabulary:** 1,014 word lessons covering the HSK 3.0 lists, levels 1–6 and 7–9 (10,117 words, 10 per lesson). Each word goes through four steps: watch the animation, step through it stroke by stroke, trace it, then write it from memory.
- During Watch, open **Words in context** on selected words to follow the recording with synchronized pinyin and Vietnamese translations. **Character radicals** appears below the writing exercise for more complex characters and returns after recall. The **Radical** tab indexes the 214 Kangxi radicals with examples.
- In **Practice → Listening**, choose from all 22 recordings. Playback follows the pinyin word by word and highlights the corresponding Vietnamese phrase at slow, normal or fast speed.
- **Practice** (from Home or the end of a lesson): spaced-repetition review (Leitner boxes, 0/1/3/7/14 days). A word passes with at most one mistake per character, and missed words come back at the end of the session.
- **Daily goal and streaks:** track words per day and consecutive days practiced.
- **Accounts and sync (optional):** sign up with a display name, email and password to back up progress and use it on any device. Progress is local-first, so the app works fully without an account and offline.
- **Installable and offline:** a Progressive Web App that works offline after the first visit.

## Develop

```sh
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests (Vitest)
npm run e2e        # production build + browser tests (Playwright, uses your installed Chrome)
npm run build      # production build in dist/
```

`npm run dev` and `npm run build` first run `scripts/build-char-data.mjs`, which copies stroke data for the vocabulary into `public/char-data/`.

## Deploy

The app is a static site, so any static host works and it scales with the host's CDN.

1. Push this repository to GitHub.
2. Import it in **Vercel** (recommended; `vercel.json` is included) or **Netlify** (`public/_redirects` and `public/_headers` are included). Use build command `npm run build` and output directory `dist`. **Cloudflare Pages** also works with the same settings.
3. Optional: add the environment variables below in the host's dashboard, then redeploy.

CI (`.github/workflows/ci.yml`) runs type-checking, unit tests, the build and the browser tests on every push and pull request.

### Environment variables

All are optional; see `.env.example`. Without them the app runs local-only with no tracking.

| Variable | Enables |
| --- | --- |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | Accounts and cloud sync |
| `VITE_SENTRY_DSN` | Error reporting |
| `VITE_PLAUSIBLE_DOMAIN` | Cookie-free page analytics |

### Setting up accounts and sync (Supabase)

A full step-by-step guide in Vietnamese, with the complete SQL inline, is in [docs/supabase-setup.md](docs/supabase-setup.md).

1. Create a free project at [supabase.com](https://supabase.com).
2. In **SQL Editor**, run the files in `supabase/migrations/` in order. They create the tables, row-level security policies and Data API permissions for authenticated users. For an existing database, run the migrations you have yet to apply.
3. In **Authentication → URL Configuration**, set **Site URL** to your deployed URL and add `https://<your-domain>/account` (and `http://localhost:5173/account` for local testing) to **Redirect URLs**. Confirmation and password-reset emails send people back there.
4. People log in with email and password (**Authentication → Sign In / Providers → Email**, on by default). Leave **Confirm email** on so new accounts must click a link before logging in; the password-reset emails also use it. Supabase's built-in email sender only allows a few emails an hour, so for real traffic connect your own SMTP provider under **Authentication → Emails**.
5. **Google sign-in (deferred):** The button is hidden in the current app. These steps are for a future release that enables it.
   1. In [Google Cloud Console](https://console.cloud.google.com/), open **APIs & Services → OAuth consent screen** and set up the app name, support email and authorized domain.
   2. In **APIs & Services → Credentials**, create an **OAuth client ID** of type **Web application**. Under **Authorized redirect URIs** add the callback URL shown in Supabase under **Authentication → Sign In / Providers → Google** (it looks like `https://<project-ref>.supabase.co/auth/v1/callback`).
   3. Back in that Supabase Google provider, turn it on and paste the **Client ID** and **Client secret**.
   Google sends people back to `/account`, so it must be in **Redirect URLs** from step 3.
6. The display name chosen at sign-up is stored as `display_name` in the user's metadata. For Google accounts the app falls back to the Google profile name.
7. Copy **Project URL** and the **anon public key** (Project Settings → API) into `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.

The anon key is designed to be public; row-level security is what protects the data. Never put the `service_role` key in the app.

## How sync works

Progress always saves to the browser first. When logged in, the app merges with the cloud copy on login, when the tab regains focus and when the connection returns, and uploads changes about a second after they happen (`src/sync/`):

- each word keeps its most recent review, and a word learned fresh never overwrites review history from another device
- lesson progress is combined from all devices
- the latest settings win, and each custom flashcard deck keeps its most recent edit (deleting a deck removes it everywhere)
- resetting progress erases it on every device

Each account has its own local copy, including changes waiting to sync. Logging out returns to guest progress. Signing back in restores that account’s local copy and syncs any pending changes. Guest progress stays separate.

## Data and licenses

- Stroke checking and animation: [Hanzi Writer](https://hanziwriter.org) (MIT).
- Stroke data: [`hanzi-writer-data`](https://github.com/chanind/hanzi-writer-data), from Make Me a Hanzi, under the Arphic Public License (its text is shipped at `/char-data/ARPHICPL.TXT`).
- Korean vocabulary: [Korean-English Learners’ Dictionary](https://krdict.korean.go.kr/eng), National Institute of Korean Language (CC BY-SA 2.0 KR). The split into TOPIK 1–6 is our own estimate. `scripts/build-topik.mjs` builds it from the XML download.
- Chinese vocabulary: HSK 3.0 levels 1–6 and 7–9 from [complete-hsk-vocabulary](https://github.com/drkameleon/complete-hsk-vocabulary) (MIT), with English definitions from CC-CEDICT (CC BY-SA 4.0). `npm run vocab` regenerates `src/data/lessons.json` and `public/vocab/`. Hand-written prompts for ambiguous words are in `OVERRIDES` in `scripts/build-vocab.mjs`.
- App icons are drawn from the stroke data of 字 (`npm run icons`).

Credits are shown in the app on the About page.
