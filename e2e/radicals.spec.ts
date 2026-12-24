import { expect, test } from '@playwright/test';

test('opens the radical directory and finds wood and grass examples', async ({ page }) => {
  await page.goto('/zh/vocabulary/hsk1-10');
  await page.getByRole('button', { name: '三', exact: true }).click();
  await expect(page.getByText('Character radicals', { exact: true })).toHaveCount(0);
  await page.getByRole('link', { name: 'Radicals', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('214 of 214 radicals');
  await expect(page.getByRole('button', { name: /picture practice/i })).toHaveCount(0);
  const person = page.locator('.radical-directory__card').filter({ has: page.getByRole('heading', { name: 'Nhân (người)', exact: true }) });
  await expect(person.getByText('人', { exact: true })).toBeVisible();
  await expect(person.getByText('No. 9 · 2 strokes')).toBeVisible();
  await expect(person.getByText('亻', { exact: true })).toBeVisible();
  await expect(person.getByRole('img')).toHaveCount(0);
  const search = page.getByRole('searchbox', { name: 'Find a radical' });
  await search.fill('氵');
  await expect(page.getByText('水', { exact: true })).toBeVisible();
  await search.fill('moc');
  await page.getByLabel('Stroke count').selectOption('4');
  await expect(page.getByText('树枝', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Mộc (cây, gỗ)', exact: true })).toBeVisible();
  await page.getByLabel('Stroke count').selectOption('6');
  await search.fill('花朵');
  await expect(page.getByText('艸', { exact: true })).toBeVisible();
  await expect(page.getByText('bông hoa', { exact: true })).toBeVisible();
});
