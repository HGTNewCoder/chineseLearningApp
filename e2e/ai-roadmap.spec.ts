import { expect, test } from '@playwright/test';
import topics from '../src/data/ai-roadmap.json' with { type: 'json' };

test('searches the vocabulary bank and opens the matched study term', async ({ page }) => {
  await page.goto('/lessons');
  await page.getByRole('link', { name: 'Roadmap to AI Researcher' }).click();
  await page.getByRole('link', { name: 'AI vocabulary bank' }).click();
  await expect(page.getByRole('status')).toHaveText('32 of 32 terms');
  const search = page.getByRole('searchbox');
  await search.fill('guonihe');
  await expect(page.getByRole('heading', { name: 'Overfitting' })).toBeVisible();
  await search.fill('backpropagation');
  await page.getByRole('link', { name: 'Study Backpropagation' }).click();
  await expect(page.getByRole('heading', { name: '反向传播' })).toBeVisible();
  await page.goBack();
  await expect(search).toHaveValue('backpropagation');
});

test('studies technical Chinese, traces a new character and saves recall progress', async ({ page }) => {
  const topic = topics.find((item) => item.id === 'ai-training')!;
  await page.goto('/roadmap/ai');
  await page.getByRole('link', { name: /Training a network/ }).click();
  await page.getByLabel('Study term').selectOption({ label: 'Loss function' });
  await page.getByRole('button', { name: 'Trace characters' }).click();
  // 函 is specific to the roadmap and must ship with the production stroke data.
  await expect(page.getByLabel('Character 函').locator('.char-canvas__target svg path').first()).toBeAttached();
  await page.getByLabel('Study term').selectOption({ label: 'Backpropagation' });
  await expect(page.getByRole('heading', { name: '反向传播' })).toBeVisible();
  await expect(page.getByText(/Lan truyền ngược dùng quy tắc dây chuyền/)).toBeVisible();
  await expect.poll(() => page.getByLabel('Mandarin pronunciation of Backpropagation')
    .evaluate((audio: HTMLAudioElement) => audio.duration)).toBeGreaterThan(0);

  await page.getByRole('button', { name: 'Practice recall' }).click();
  const english = await page.getByRole('heading', { level: 2 }).innerText();
  const correct = topic.terms.find((item) => item.english === english)!;
  await page.getByRole('button', { name: correct.hanzi, exact: true }).click();
  await expect(page.getByRole('status')).toContainText('Correct.');
  await page.getByRole('link', { name: /All topics/ }).click();
  await page.reload();
  await expect(page.getByRole('link', { name: /Training a network/ })).toContainText('1 / 4 terms recalled');
  await page.getByRole('link', { name: 'Back to HSK lessons' }).click();
  await expect(page.getByRole('heading', { name: /Lessons/ })).toBeVisible();
});
