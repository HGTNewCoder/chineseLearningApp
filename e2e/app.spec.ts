import { expect, test, type Locator, type Page } from '@playwright/test';

/** The active drawing canvas, once its stroke data has loaded. */
async function drawingCanvas(page: Page) {
  const canvas = page.locator('.char-canvas.is-interactive');
  await expect(canvas.locator('.char-canvas__target svg path').first()).toBeAttached();
  return canvas;
}

/** Drags across the canvas like a mouse stroke; fractions are of the canvas size. */
async function stroke(page: Page, from: [number, number], to: [number, number]) {
  const box = (await (await drawingCanvas(page)).boundingBox())!;
  const at = ([fx, fy]: [number, number]) => [box.x + box.width * fx, box.y + box.height * fy] as const;
  await page.mouse.move(...at(from));
  await page.mouse.down();
  await page.mouse.move(...at(to), { steps: 20 });
  await page.mouse.up();
}

/** 一 is a single left-to-right horizontal stroke through the middle. */
const writeYi = (page: Page) => stroke(page, [0.12, 0.5], [0.88, 0.49]);

async function openYiFromMemory(page: Page) {
  await page.goto('/zh/vocabulary/hsk1-2');
  await page.getByRole('button', { name: '一', exact: true }).click();
  await page.getByRole('button', { name: /From memory/ }).click();
  await expect(page.getByText('one; single')).toBeVisible();
}

test('learns a word in a lesson, then reviews it', async ({ page }) => {
  test.slow(); // writes the same character twice
  await openYiFromMemory(page);
  await writeYi(page);
  await expect(page.getByRole('status')).toContainText('Perfect!');

  // The learned word is now due for review; Home links to it.
  await page.getByRole('navigation', { name: 'Learning', exact: true }).getByRole('link', { name: 'Home' }).click();
  await page.getByRole('link', { name: /1\s*Due for review/ }).click();
  await expect(page).toHaveURL(/\/zh\/practice$/);
  await expect(page.getByRole('navigation', { name: 'Learning', exact: true }).getByRole('link', { name: /Vocabulary/ })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByText('one; single')).toBeVisible();
  await writeYi(page);
  await expect(page.getByRole('status')).toContainText('Perfect!');

  // Progress survives a reload: one word learned, two activities today (learn + review).
  await page.goto('/');
  await expect(page).toHaveURL(/\/zh$/);
  await expect(page.locator('.donut__center')).toHaveText(/^1\s*words learned$/);
  await expect(page.getByRole('progressbar', { name: 'Daily goal' })).toHaveAttribute('aria-valuenow', '2');
  await expect(page.getByText('1-day streak')).toBeVisible();
});

test('counts a wrong stroke as a mistake', async ({ page }) => {
  await openYiFromMemory(page);
  await stroke(page, [0.5, 0.12], [0.5, 0.88]); // vertical: wrong
  await writeYi(page);
  await expect(page.getByRole('status')).toContainText('Correct!');
  await expect(page.getByRole('status')).toContainText('1 mistake');
});

test('writes with Apple Pencil while a palm rests on the screen', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'needs a touch screen');
  const cdp = await page.context().newCDPSession(page);
  const pen = (type: 'mousePressed' | 'mouseMoved' | 'mouseReleased', x: number, y: number) =>
    cdp.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1, pointerType: 'pen' });
  const palm = (type: 'touchStart' | 'touchEnd', x = 0, y = 0) =>
    cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 9 }] });

  /** A Pencil stroke across 一; `during` runs between samples (e.g. to put a palm down). */
  const penStroke = async (during?: (i: number, box: { x: number; y: number; width: number; height: number }) => unknown) => {
    const box = (await (await drawingCanvas(page)).boundingBox())!;
    const y = box.y + box.height * 0.5;
    const x0 = box.x + box.width * 0.12;
    const x1 = box.x + box.width * 0.88;
    await pen('mousePressed', x0, y);
    for (let i = 1; i <= 20; i++) {
      await during?.(i, box);
      await pen('mouseMoved', x0 + ((x1 - x0) * i) / 20, y);
    }
    await pen('mouseReleased', x1, y);
  };

  await openYiFromMemory(page);

  // The palm lands below the box mid-stroke and lifts again before the Pencil does.
  await penStroke(async (i, box) => {
    if (i === 2) await palm('touchStart', box.x + box.width * 0.5, box.y + box.height + 40);
    if (i === 12) await palm('touchEnd');
  });
  await expect(page.getByRole('status')).toContainText('Perfect!');

  // Having used a Pencil, the box now ignores touches: a palm resting on it first changes nothing.
  await page.getByRole('button', { name: 'Try again' }).click();
  const box = (await (await drawingCanvas(page)).boundingBox())!;
  await palm('touchStart', box.x + box.width * 0.8, box.y + box.height * 0.85);
  await penStroke();
  await palm('touchEnd');
  await expect(page.getByRole('status')).toContainText('Perfect!');

  await page.goto('/settings');
  await expect(page.getByRole('checkbox', { name: 'Write with Apple Pencil only' })).toBeChecked();
});

test('walks through a word stroke by stroke', async ({ page }) => {
  await page.goto('/zh/vocabulary/hsk1-2');
  await page.getByRole('button', { name: '我们', exact: true }).click();
  await page.getByRole('button', { name: /^2\s*Stroke by stroke$/ }).click();
  await expect(page.getByText('Character 1 of 2 · Stroke 1 of 7')).toBeVisible();
  await page.getByRole('button', { name: 'Next stroke →' }).click();
  await expect(page.getByText('Character 1 of 2 · Stroke 2 of 7')).toBeVisible();
  await page.getByRole('tab', { name: '们' }).click();
  await expect(page.getByText('Character 2 of 2 · Stroke 1 of 5')).toBeVisible();
});

/** The player is replaced while a clip loads, so press play again until the current one is running. */
const expectPlays = (player: Locator) =>
  expect
    .poll(() => player.evaluate(async (audio: HTMLAudioElement) => {
      if (audio.paused) await audio.play().catch(() => {});
      return audio.currentTime;
    }))
    .toBeGreaterThan(0);

test('listens to a contextual example during a lesson', async ({ page }) => {
  await page.goto('/zh/vocabulary/hsk1-1');
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
  await page.getByRole('button', { name: '的', exact: true }).click();
  await page.getByText('Words in context', { exact: true }).click();
  const examples = page.locator('.context-notes');
  await expect(examples.getByText('Đây là sách của tôi, kia là sách của bạn.')).toBeVisible();
  await examples.getByLabel('Example').selectOption({ label: 'Dialogue · At the tea counter' });
  await expect(examples.getByText(/Bạn có trà không/)).toBeVisible();
  const player = examples.locator('audio');
  await expectPlays(player);
  await page.context().setOffline(true);
  await examples.locator('summary').click();
  await expect(player).toHaveCount(0);
  await examples.locator('summary').click();
  await expectPlays(player);
  await page.context().setOffline(false);
  await page.getByRole('button', { name: /From memory/ }).click();
  await expect(examples).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'Character radicals' })).toHaveCount(0);
});

test('browses higher HSK levels in Vocabulary', async ({ page }) => {
  await page.goto('/zh/vocabulary');
  await page.getByRole('tab', { name: /HSK 6/ }).click();
  await expect(page).toHaveURL(/hsk=6/);
  await page.getByRole('link', { name: /Lesson 1\b/ }).first().click();
  // HSK 6 words load as their own chunk, which can be slow while other tests run in parallel.
  await expect(page.getByRole('heading', { name: 'HSK 6 · Lesson 1' })).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('.prompt-card__pinyin')).not.toBeEmpty();
});

test('works offline after the first visit', async ({ page, context }) => {
  await page.goto('/zh');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload(); // now controlled by the service worker, which caches the app
  await expect(page.getByRole('heading', { name: /Learn to write Chinese/ })).toBeVisible();

  await context.setOffline(true);
  await page.goto('/zh/vocabulary');
  await expect(page.getByRole('heading', { name: /^Vocabulary/ })).toBeVisible();
});

test('explains that sync is off when no backend is configured', async ({ page }) => {
  await page.goto('/account');
  await expect(page.getByText(/Accounts aren’t set up/)).toBeVisible();
  await page.getByRole('link', { name: 'About & credits' }).click();
  await expect(page.getByRole('link', { name: 'Arphic Public License' })).toHaveAttribute('href', '/char-data/ARPHICPL.TXT');
});

test('shows the Chinese links and opens settings from the gear', async ({ page, isMobile }) => {
  if (isMobile) await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/zh/lessons');

  const header = page.getByRole('banner');
  const learning = header.getByRole('navigation', { name: 'Learning', exact: true });
  await expect(learning.getByRole('link')).toHaveText(['Home', 'Lessons', 'Vocabulary', 'Flashcards', 'Radicals']);
  await expect(learning.getByRole('link', { name: 'Lessons' })).toHaveAttribute('aria-current', 'page');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);

  const settings = header.getByRole('link', { name: 'Settings' });
  await expect(settings.locator('svg')).toBeVisible();
  await settings.click();
  await expect(page).toHaveURL(/\/settings$/);
  await expect(settings).toHaveAttribute('aria-current', 'page');
});

test('keeps the HSK word lessons in Vocabulary', async ({ page }) => {
  await page.goto('/zh/lessons');
  await expect(page.locator('.lesson-card')).toHaveCount(0);
  await page.getByRole('main').getByRole('link', { name: 'Vocabulary' }).click();
  await expect(page.getByRole('heading', { name: /^Vocabulary/ })).toBeVisible();
  await page.getByRole('link', { name: /Lesson 1\b/ }).first().click();
  await expect(page).toHaveURL(/\/zh\/vocabulary\/hsk1-1$/);
  await expect(page.getByRole('navigation', { name: 'Learning', exact: true }).getByRole('link', { name: /Vocabulary/ })).toHaveAttribute('aria-current', 'page');
  // Old lesson links open the same lesson in its new place.
  await page.goto('/zh/lessons/hsk1-3');
  await expect(page).toHaveURL(/\/zh\/vocabulary\/hsk1-3$/);
  // The old Skills page is gone; its links go home.
  await page.goto('/zh/skills');
  await expect(page).toHaveURL(/\/zh$/);
});

test('shows the lessons as a road, level by level', async ({ page }) => {
  await page.goto('/zh/lessons');
  // A new learner starts at HSK 1, with one lesson up next and none locked.
  await expect(page.getByRole('tab', { name: /^HSK 1/ })).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('.road__stop, .wall__stop')).toHaveCount(40);
  await expect(page.locator('.is-next')).toHaveCount(1);
  await expect(page.getByRole('tab', { name: /HSK 6–9/ })).toBeDisabled();

  await page.getByRole('tab', { name: /^HSK 2/ }).click();
  await expect(page).toHaveURL(/level=2$/);
  await expect(page.locator('.road__stop, .wall__stop')).toHaveCount(30);
  await expect(page.getByText('Unit 13')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
  await page.getByRole('link', { name: /Taller than me/ }).click();
  await expect(page.getByText('Unit 9 · Lesson 3')).toBeVisible();
  await page.getByRole('button', { name: 'Start the lesson' }).click();
  await expect(page.getByText('Word 1 of 8')).toBeVisible();

  // Higher levels load one unit at a time.
  await page.goto('/zh/lessons?level=3');
  await expect(page.locator('.wall__stop')).toHaveCount(48);
  await page.getByRole('link', { name: /Put it here/ }).click();
  await expect(page.getByText('Unit 15 · Lesson 2')).toBeVisible();
  await page.getByRole('button', { name: 'Start the lesson' }).click();
  await expect(page.getByText('Word 1 of 11')).toBeVisible();

  await page.goto('/zh/lessons?level=4');
  await expect(page.locator('.wall__stop')).toHaveCount(73);
  await expect(page.getByRole('tab', { name: /^HSK 4/ })).toBeInViewport({ ratio: 1 });
  await page.getByRole('link', { name: /Finding a flat/ }).click();
  await expect(page.getByText('Unit 23 · Lesson 5')).toBeVisible();

  await page.goto('/zh/lessons?level=5');
  await expect(page.locator('.wall__stop')).toHaveCount(108);
  await expect(page.getByRole('tab', { name: /^HSK 5/ })).toBeInViewport({ ratio: 1 });
  await page.getByRole('link', { name: /A broken heart/ }).click();
  await expect(page.getByText('Unit 29 · Lesson 2')).toBeVisible();
});

test('works through an HSK 1 lesson, then reviews it apart from writing', async ({ page }) => {
  test.slow(); // about 20 questions
  // Without a voice there are no listening questions, whichever machine runs this.
  await page.addInitScript(() => Object.defineProperty(window, 'speechSynthesis', { value: undefined }));
  await page.goto('/zh/lessons');
  await expect(page.getByRole('heading', { name: 'HSK 1', exact: true })).toBeVisible();
  await page.getByRole('link', { name: /I am a student/ }).click();
  await expect(page).toHaveURL(/\/zh\/lessons\/to-be$/);
  await page.getByRole('button', { name: 'Start the lesson' }).click();

  // Words come one at a time, never as a list, with new radicals in between.
  await expect(page.getByText('New radical', { exact: true })).toBeVisible();
  while (!(await page.getByText('Word 11 of 11').isVisible())) await page.getByRole('button', { name: /^Next (word|radical)$/ }).click();
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page.getByRole('row', { name: /Nationality/ })).toContainText('你是哪国人？');
  await page.getByRole('button', { name: 'Start the quiz' }).click();

  // Answer with whatever comes first; missed questions come back once.
  const dialogue = page.getByRole('heading', { name: 'Dialogue' });
  for (let i = 0; i < 40 && !(await dialogue.isVisible()); i++) {
    const words = page.getByRole('group', { name: 'Words' });
    if (await words.isVisible()) {
      const count = await words.getByRole('button').count();
      for (let t = 0; t < count; t++) await words.getByRole('button').nth(t).click();
    } else {
      await page.getByRole('group', { name: 'Answers' }).getByRole('button').first().click();
    }
    await page.getByRole('button', { name: 'Continue' }).click();
  }
  // The dialogue closes the lesson. New words are marked, and pinyin and meaning can be hidden.
  await expect(dialogue).toBeVisible();
  await expect(page.locator('mark.new-word', { hasText: '中国' }).first()).toBeVisible();
  const pinyin = page.getByText('Nǐ shì nǎ guó rén?');
  await expect(pinyin).toBeVisible();
  await page.getByRole('button', { name: 'Hide pinyin' }).click();
  await expect(pinyin).toBeHidden();
  await page.getByRole('button', { name: 'Hide meaning' }).click();
  await expect(page.getByText('What country are you from?')).toBeHidden();
  await page.getByRole('button', { name: 'Finish' }).click();
  await expect(page.getByRole('heading', { name: 'Lesson complete' })).toBeVisible();

  // 11 words and the pattern are due under Lessons; the writing deck stays empty.
  await page.goto('/zh');
  await expect(page.getByRole('link', { name: /Review your lessons/ })).toContainText('12');
  await expect(page.getByRole('link', { name: /0\s*Due for review/ })).toBeVisible();
  await page.goto('/zh/review');
  await expect(page.getByRole('group', { name: /Answers|Words/ })).toBeVisible();
  await page.goto('/zh/practice');
  await expect(page.getByRole('heading', { name: 'Nothing to review right now' })).toBeVisible();
});

test('teaches a radical with a picture before the first word that has it', async ({ page }) => {
  await page.goto('/zh/lessons/tones');
  await expect(page.getByText('3 new words and 4 new radicals')).toBeVisible();
  await page.getByRole('button', { name: 'Start the lesson' }).click();
  // 好 is 女 and 子, so both come first.
  await expect(page.getByText('Bộ nǚ (女) · phụ nữ')).toBeVisible();
  await page.getByRole('button', { name: 'Next radical' }).click();
  await expect(page.getByText('Bộ zǐ (子) · đứa trẻ')).toBeVisible();
  await page.getByRole('button', { name: 'Next word' }).click();
  await expect(page.getByText('Word 1 of 3')).toBeVisible();
  while (!(await page.getByText('New radical', { exact: true }).isVisible())) await page.getByRole('button', { name: /^Next (word|radical)$/ }).click();

  await expect(page.getByText('Bộ rén (人) · người')).toBeVisible();
  // 人 is written on top of the picture, then becomes the left side of 你.
  const next = page.getByRole('button', { name: 'Next scene' });
  await next.click();
  await expect(page.locator('.pic.is-faded')).toBeVisible();
  await expect(page.locator('.player__pen')).toHaveCount(2);
  await next.click();
  await expect(page.getByRole('img', { name: '亻' }).locator('.player__stroke.is-mark')).toHaveCount(2);
  await next.click();
  await expect(page.locator('.radical__examples li')).toHaveCount(3);
  await expect(next).toBeDisabled();
  await page.getByRole('button', { name: 'Next word' }).click();
  await expect(page.getByText(/^Word \d of 3$/)).toBeVisible();
});

test('takes a character apart like a short video', async ({ page }) => {
  await page.goto('/zh/lessons/to-be');
  await page.getByRole('button', { name: 'Start the lesson' }).click();
  while (!(await page.getByText('Word 3 of 11').isVisible())) await page.getByRole('button', { name: /^Next (word|radical)$/ }).click();

  // 他 plays by itself: writing with its meaning, then each part in red.
  await expect(page.locator('.player__meaning')).toHaveText('anh ấy, ông ấy');
  await expect(page.getByText(/Bộ rén \(亻\): phần gợi nghĩa/)).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('.player__stroke.is-lit')).toHaveCount(2);
  await page.getByRole('button', { name: 'Pause' }).click();
  await page.getByRole('button', { name: 'Next scene' }).click();
  await expect(page.locator('.player__stroke.is-lit')).toHaveCount(3);
  await page.getByRole('button', { name: 'Next scene' }).click();
  await expect(page.locator('.player__piece')).toHaveCount(2);
  await expect(page.getByRole('button', { name: 'Next scene' })).toBeDisabled();
  await page.getByRole('button', { name: 'Watch again' }).click();
  await expect(page.locator('.player__meaning')).toHaveText('anh ấy, ông ấy');
});

test('keeps the Chinese pages within a phone screen', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  for (const path of ['/zh', '/zh/lessons', '/zh/lessons/numbers', '/zh/review', '/zh/vocabulary', '/zh/vocabulary?hsk=7']) {
    await page.goto(path);
    await expect(page.locator('h1').first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(375);
  }
});

test('flips through a deck with flashcards', async ({ page }) => {
  await page.goto('/zh/flashcards');
  await expect(page.getByText('No decks yet.')).toBeVisible();
  await page.getByRole('link', { name: '+ New deck' }).click();
  await page.getByLabel('Deck name').fill('Lesson 2');
  await page.getByRole('combobox', { name: 'HSK level' }).selectOption('1');
  await page.getByRole('combobox', { name: 'Lesson' }).selectOption('hsk1-2');
  await page.getByRole('button', { name: 'Select all 10' }).click();
  await page.getByRole('button', { name: 'Save deck' }).click();

  await page.getByRole('checkbox', { name: 'Shuffle cards' }).uncheck();
  await page.getByRole('radio', { name: 'Meaning → characters' }).click();
  await page.getByRole('button', { name: 'Start · 10 cards' }).click();

  const card = page.locator('.flashcard');
  const back = card.locator('.flashcard__face--back');
  await expect(back).toBeEmpty(); // the answer isn't in the page until flipped
  await page.keyboard.press('Space');
  await expect(card).toHaveClass(/is-flipped/);
  await expect(back.locator('.flashcard__hanzi')).not.toBeEmpty();

  // Miss the first card once, then know every card.
  await page.getByRole('button', { name: '✗ Again' }).click();
  await expect(page.getByText('0 / 10 known')).toBeVisible();
  for (let i = 0; i < 10; i++) {
    await card.click();
    await page.keyboard.press('ArrowRight');
  }
  await expect(page.getByRole('heading', { name: 'Deck complete' })).toBeVisible();
  await expect(page.getByText('9 of 10 known on the first try')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Review 1 missed' })).toBeVisible();
});

test('builds a custom deck from picked words and studies it', async ({ page }) => {
  await page.goto('/zh/flashcards');
  await page.getByRole('link', { name: '+ New deck' }).click();
  await page.getByLabel('Deck name').fill('Food');

  await page.getByRole('searchbox', { name: 'Search words' }).fill('chi');
  await page.getByRole('checkbox', { name: /^吃\s*chī/ }).check();
  await page.getByRole('searchbox', { name: 'Search words' }).fill('mi fan');
  await page.getByRole('checkbox', { name: /^米饭/ }).check();
  await expect(page.getByText('2 words selected')).toBeVisible();

  await page.getByRole('button', { name: 'Save deck' }).click();
  await expect(page).toHaveURL(/\/zh\/flashcards\?deck=/);
  await expect(page.getByRole('radio', { name: /Food/ })).toBeChecked();
  await page.getByRole('button', { name: 'Start · 2 cards' }).click();
  await expect(page.getByRole('heading', { name: 'Food' })).toBeVisible();

  // The deck survives a reload and can be edited.
  await page.goto('/zh/flashcards');
  await page.getByRole('link', { name: 'Edit Food' }).click();
  await page.getByRole('button', { name: 'Remove 米饭' }).click();
  await page.getByRole('button', { name: 'Save deck' }).click();
  await expect(page.getByText('(1 word)')).toBeVisible();
});
