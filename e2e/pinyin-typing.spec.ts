import { expect, test } from '@playwright/test';
import lessons from '../src/data/lessons.json' with {type:'json'};

test('shows component notes throughout a lesson and conceals them during recall', async ({page}) => {
  const lesson = lessons.find(l => l.wordIds.includes('客厅'))!;
  await page.goto('/zh/vocabulary/'+lesson.id);
  await page.getByRole('button',{name:'客厅',exact:true}).click();
  const notes = page.getByRole('region', { name: 'Character radicals' });
  await expect(notes.getByText(/Trong 各 có 夂/)).toBeVisible();
  await expect(notes.getByText(/Chữ 丁 .*ở trong/)).toBeVisible();
  await expect(notes.getByText(/dùng để tiếp khách/)).toBeVisible();
  await page.getByRole('button', { name: /Stroke by stroke/ }).first().click();
  await expect(notes).toBeVisible();
  await page.getByRole('button', { name: /From memory/ }).click();
  await expect(notes).toHaveCount(0);
});
