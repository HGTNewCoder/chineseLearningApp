import { expect, test } from '@playwright/test';

test('tracks the spoken pinyin and Vietnamese meaning across speed changes and seeks', async ({ page }) => {
  await page.goto('/zh/practice');
  await page.getByRole('link', { name: 'Listening', exact: true }).click();
  const picker = page.getByLabel('Recording', { exact: true });
  await expect(picker.locator('optgroup option')).toHaveCount(22);
  await expect(page.locator('audio')).toHaveCount(0);
  await picker.selectOption('two-books');
  const player = page.getByLabel('Mandarin audio: Whose book is it?');
  await page.getByRole('button', { name: 'Slow 0.7×' }).click();
  await expect.poll(() => player.evaluate((el: HTMLAudioElement) => el.playbackRate)).toBe(0.7);
  await expect.poll(() => player.evaluate((el: HTMLAudioElement) => el.currentTime)).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Fast 1.25×' }).click();
  await expect.poll(() => player.evaluate((el: HTMLAudioElement) => el.playbackRate)).toBe(1.25);
  await player.evaluate((el: HTMLAudioElement) => { el.pause(); el.currentTime = el.duration - 0.12; });
  await expect(page.locator('.context-notes__pinyin .listening-active')).toHaveText('shū.');
  await expect(page.locator('.context-notes__translation .listening-active')).toHaveText('sách của bạn.');
  await page.getByRole('button', { name: 'Normal 1×' }).click();
  await expect.poll(() => player.evaluate((el: HTMLAudioElement) => el.ended)).toBe(true);
  await expect(page.locator('.listening-active')).toHaveCount(0);
});
