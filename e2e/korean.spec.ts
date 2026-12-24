import { expect, test, type Page } from '@playwright/test';

/** The first unit: each vowel's reading, and the example words its quiz asks to build. */
const VOWELS: Record<string, string> = { ㅣ: 'i', ㅡ: 'eu', ㅏ: 'a', ㅓ: 'eo', ㅗ: 'o', ㅜ: 'u' };
const WORDS: Record<string, string> = { 'a i': '아이', 'eo i': '어이', 'o i': '오이', 'u a': '우아' };

// Voices differ between machines; without one there are no listening questions.
// Web Audio is replaced by a counter, so tests can check that answers make a sound.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'speechSynthesis', { value: undefined });
    const w = window as unknown as { __notes: number; AudioContext: unknown };
    w.__notes = 0;
    const param = { setValueAtTime() {}, exponentialRampToValueAtTime() {} };
    const node = { connect: (n: unknown) => n };
    w.AudioContext = class {
      state = 'running';
      currentTime = 0;
      destination = {};
      createOscillator() {
        w.__notes++;
        return { ...node, type: '', frequency: param, start() {}, stop() {} };
      }
      createGain() {
        return { ...node, gain: param };
      }
      resume() {}
    };
  });
});

const notes = (page: Page) => page.evaluate(() => (window as unknown as { __notes: number }).__notes);

/** Answers the current question, right or wrong. Handles reading and word-building questions. */
async function answer(page: Page, right: boolean) {
  const target = page.locator('.spell__target b');
  if (await target.isVisible()) {
    const word = [...WORDS[(await target.textContent())!.trim()]];
    const tiles = page.getByRole('group', { name: 'Syllables' }).getByRole('button');
    const names = await tiles.evaluateAll((buttons) => buttons.map((b) => b.lastChild?.textContent ?? ''));
    const picks = right ? word : names.filter((n) => !word.includes(n)).slice(0, word.length);
    for (const syllable of picks) await tiles.nth(names.indexOf(syllable)).click();
    return;
  }
  const glyph = (await page.locator('.quiz__glyph').textContent())!.trim();
  const options = page.getByRole('group', { name: 'Answers' }).getByRole('button');
  const names = await options.evaluateAll((buttons) => buttons.map((b) => b.lastChild?.textContent ?? ''));
  await options.nth(names.findIndex((name) => (name === VOWELS[glyph]) === right)).click();
}

/** Answers every question correctly until the finish screen shows. */
async function answerAll(page: Page) {
  const done = page.getByRole('heading', { name: /complete$/ });
  const question = page.locator('.quiz__glyph, .spell__target');
  for (let i = 0; i < 30; i++) {
    // Wait for the next question or the finish screen, whichever comes.
    await expect(question.or(done).first()).toBeVisible();
    if (await done.isVisible()) break;
    await answer(page, true);
    await expect(page.getByRole('status').filter({ hasText: 'Correct' })).toBeVisible();
    await page.getByRole('button', { name: 'Continue' }).click();
  }
  await expect(done).toBeVisible();
}

test('picks a language on the first visit and remembers it', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'What would you like to learn?' })).toBeVisible();
  await page.getByRole('link', { name: /Korean/ }).first().click();
  await expect(page).toHaveURL(/\/ko$/);
  await expect(page.getByRole('heading', { name: 'Learn to read Korean' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-lang', 'ko');

  await page.goto('/');
  await expect(page).toHaveURL(/\/ko$/);

  // The switch in the header goes to Chinese, with its own skin.
  await page.getByRole('navigation', { name: 'Choose a language' }).getByRole('link', { name: /Chinese/ }).click();
  await expect(page).toHaveURL(/\/zh$/);
  await expect(page.locator('html')).toHaveAttribute('data-lang', 'zh');
});

test('learns the vowels, then reviews them', async ({ page }) => {
  test.slow(); // a whole unit and a review: about 20 questions
  await page.goto('/ko');
  await page.getByRole('link', { name: 'Start the first unit' }).click();
  await expect(page.getByRole('heading', { name: 'Basic vowels' })).toBeVisible();
  await expect(page.getByRole('note')).toContainText('no Korean voice');
  await page.getByRole('button', { name: 'Learn them' }).click();

  // Each letter card draws the letter stroke by stroke. ㅏ is not presented as "ㅣ plus a stroke":
  // the two sound nothing alike, so only letters with a related sound are linked.
  await expect(page.locator('.letter-card__roman')).toContainText('i');
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByRole('img', { name: 'How to write ㅏ, stroke by stroke.' })).toBeVisible();
  await expect(page.locator('.letter-build__from')).toHaveCount(0);
  await expect(page.getByText('The short stroke points right.')).toBeVisible();
  await page.getByRole('button', { name: 'Watch again' }).click();
  await expect(page.getByRole('img', { name: 'How to write ㅏ, stroke by stroke.' })).toBeVisible();
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'Start the quiz' }).click();

  // A wrong answer plays a sound and comes back at the end. Six letters plus three words to build.
  await answer(page, false);
  await expect(page.getByRole('status').filter({ hasText: 'come back at the end' })).toBeVisible();
  expect(await notes(page)).toBe(2);
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByText('2 / 10')).toBeVisible();

  await answerAll(page);
  await expect(page.getByText('8 of 9 right on the first try.')).toBeVisible();

  // The home page counts the letters, and they are due for review.
  await page.getByRole('link', { name: 'Home' }).last().click();
  await expect(page.getByRole('link', { name: /6\s*Letters and words learned/ })).toBeVisible();
  await page.getByRole('navigation', { name: 'Learning', exact: true }).getByRole('link', { name: /Review/ }).click();
  await answerAll(page);
  await expect(page.getByRole('heading', { name: 'Review complete' })).toBeVisible();

  // Korean progress stays out of the Chinese pages.
  await page.goto('/zh');
  await expect(page.getByRole('heading', { name: 'Learn to write Chinese, stroke by stroke' })).toBeVisible();

  // The chart, now the first tab of Vocabulary, marks what was learned.
  await page.goto('/ko/chart');
  await expect(page).toHaveURL(/\/ko\/vocabulary$/);
  await expect(page.locator('.jamo')).toHaveCount(40);
  await expect(page.locator('.jamo.is-learned')).toHaveCount(6);
});

test('turns answer sounds off in Settings', async ({ page }) => {
  await page.goto('/settings');
  const toggle = page.getByRole('checkbox', { name: 'Play a sound for right and wrong answers' });
  await expect(toggle).toBeChecked();
  await toggle.uncheck();
  await page.reload();
  await expect(toggle).not.toBeChecked();

  await page.goto('/ko/lessons/basic-vowels');
  await page.getByRole('button', { name: 'Learn them' }).click();
  for (let i = 0; i < 5; i++) await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'Start the quiz' }).click();
  await answer(page, true);
  await expect(page.getByRole('status').filter({ hasText: 'Correct' })).toBeVisible();
  expect(await notes(page)).toBe(0);
});

test('builds ㅑ from ㅏ by adding one stroke', async ({ page }) => {
  await page.goto('/ko/lessons/y-vowels');
  await page.getByRole('button', { name: 'Learn them' }).click();
  await expect(page.getByRole('img', { name: 'ㅑ is ㅏ with one more stroke.' })).toBeVisible();
  await expect(page.locator('.letter-build__from')).toBeVisible();
  await expect(page.locator('.letter-svg__stroke.is-new')).toHaveCount(1);
  await expect(page.getByText('a → ya')).toBeVisible();
});

test('shows how a letter is built, without motion when asked', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/ko/lessons/aspirated-consonants');
  await page.getByRole('button', { name: 'Learn them' }).click();
  await expect(page.getByRole('img', { name: 'ㅋ is ㄱ with one more stroke.' })).toBeVisible();
  await expect(page.getByText('ㄱ with one more stroke: g → k')).toBeVisible();
  // Under reduced motion the new stroke is already drawn.
  const offset = await page.locator('.letter-svg__stroke.is-new').evaluate((el) => getComputedStyle(el).strokeDashoffset);
  expect(parseFloat(offset)).toBe(0);
});

test('sends old Chinese links to their new home', async ({ page }) => {
  await page.goto('/lessons?hsk=2');
  await expect(page).toHaveURL(/\/zh\/vocabulary\?hsk=2$/);
  await page.goto('/practice');
  await expect(page).toHaveURL(/\/zh\/practice$/);
});

test('works through a beginner lesson, then reviews its pattern', async ({ page }) => {
  await page.goto('/ko/lessons');
  await expect(page.getByRole('heading', { name: 'Hangul course' })).toBeVisible();
  await page.getByRole('tab', { name: /Part 1/ }).click();
  await expect(page.getByRole('heading', { name: 'Beginner Korean · Part 1' })).toBeVisible();
  await page.getByRole('link', { name: /I am a student/ }).click();
  await expect(page).toHaveURL(/\/ko\/lessons\/i-am$/);
  await expect(page.getByRole('heading', { name: 'I am a student' })).toBeVisible();
  await page.getByRole('button', { name: 'Start the lesson' }).click();

  // Dialogue, with the English that can be hidden for self-testing.
  await expect(page.getByRole('heading', { name: 'Dialogue' })).toBeVisible();
  await expect(page.getByText('Hello. I am Minsu.')).toBeVisible();
  await page.getByRole('button', { name: 'Hide English' }).click();
  await expect(page.getByText('Hello. I am Minsu.')).toBeHidden();
  await page.getByRole('button', { name: 'Next' }).click();

  await expect(page.getByRole('heading', { name: 'New words' })).toBeVisible();
  await expect(page.getByText('office worker')).toBeVisible();
  await page.getByRole('button', { name: 'Next' }).click();

  await expect(page.getByRole('heading', { name: 'N이에요/예요' })).toBeVisible();
  await expect(page.getByRole('row', { name: /After a vowel/ })).toContainText('의사예요');
  await page.getByRole('button', { name: 'Start the quiz' }).click();

  // Answer everything with the first option (or every tile in turn); missed questions come back once.
  const done = page.getByRole('heading', { name: 'Lesson complete' });
  const kinds = new Set<string>();
  for (let i = 0; i < 40 && !(await done.isVisible()); i++) {
    const heading = (await page.locator('h1').first().textContent()) ?? '';
    kinds.add(heading);
    const words = page.getByRole('group', { name: 'Words' });
    if (await words.isVisible()) {
      const count = await words.getByRole('button').count();
      for (let t = 0; t < count; t++) await words.getByRole('button').nth(t).click();
    } else {
      await page.getByRole('group', { name: 'Answers' }).getByRole('button').first().click();
    }
    await page.getByRole('button', { name: 'Continue' }).click();
  }
  await expect(done).toBeVisible();
  expect([...kinds]).toEqual(expect.arrayContaining(['What does this mean?', 'Fill in the blank', 'Put the words in order']));
  await expect(page.getByRole('link', { name: /Next: My name is Linh/ })).toBeVisible();

  await page.goto('/ko/lessons');
  await expect(page.getByRole('link', { name: /I am a student/ })).toContainText('Done');

  // The new words and the pattern are due right away.
  await page.goto('/ko/review');
  await expect(page.locator('h1')).toHaveText(
    /What does this mean\?|Fill in the blank|Which sentence means this\?|Put the words in order|Pick the right form/,
  );
});

test('learns TOPIK words, then builds a flashcard deck from them', async ({ page }) => {
  await page.goto('/ko/vocabulary');
  const learning = page.getByRole('navigation', { name: 'Learning', exact: true });
  await expect(learning.getByRole('link')).toHaveText(['Home', 'Lessons', 'Vocabulary', 'Flashcards', 'Review']);
  await page.getByRole('tab', { name: /TOPIK 1/ }).click();
  await page.getByRole('link', { name: /Lesson 1\b/ }).first().click();
  await expect(page).toHaveURL(/\/ko\/vocabulary\/topik1-1$/);
  await expect(page.locator('.vocab__row')).toHaveCount(10);

  await page.goto('/ko/flashcards/decks/new');
  await page.getByLabel('Deck name').fill('My words');
  await page.getByRole('combobox', { name: 'TOPIK level' }).selectOption('1');
  await page.getByRole('combobox', { name: 'Lesson' }).selectOption('ko:topik1-1');
  await page.getByRole('button', { name: 'Select all 10' }).click();
  await page.getByRole('button', { name: 'Save deck' }).click();
  await expect(page).toHaveURL(/\/ko\/flashcards\?deck=/);
  await expect(page.getByRole('radio', { name: /My words/ })).toBeChecked();
  await page.getByRole('button', { name: 'Start · 10 cards' }).click();
  await expect(page.locator('.flashcard')).toBeVisible();

  // Korean decks stay out of the Chinese page.
  await page.goto('/zh/flashcards');
  await expect(page.getByText('No decks yet.')).toBeVisible();
});

test('keeps the Korean pages within a phone screen', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  for (const path of ['/ko', '/ko/lessons', '/ko/lessons/first-consonants', '/ko/lessons/vowels', '/ko/lessons/i-am', '/ko/vocabulary', '/ko/vocabulary?level=1', '/ko/vocabulary/topik1-1', '/ko/flashcards', '/ko/flashcards/decks/new']) {
    await page.goto(path);
    await expect(page.locator('h1')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(375);
  }
});
