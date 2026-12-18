import { expect, test } from '@playwright/test';
import { login } from './helpers';

test('private pages redirect to login, public ones do not', async ({ page }) => {
  await page.goto('/chat');
  await expect(page).toHaveURL(/\/login\?callbackUrl=/);

  await page.goto('/reports');
  await expect(page.getByRole('heading', { name: 'Отчёт за сутки' })).toBeVisible();
});

test('API routes answer 401 without a session', async ({ request }) => {
  const response = await request.get('/api/videos');
  expect(response.status()).toBe(401);
});

test('dashboard: filter, sort and paginate on the server', async ({ page }) => {
  await login(page);
  await expect(page.getByTestId('user-name')).toHaveText('Playwright');
  await expect(page.getByTestId('total')).toHaveText(/5\s000/);

  await page.getByPlaceholder('Префикс video_id').fill('video_00');
  await expect(page.getByTestId('total')).toHaveText('100');
  await expect(page).toHaveURL(/q=video_00/);
  const ids = await page.getByTestId('video-id').allTextContents();
  expect(ids.length).toBeGreaterThan(0);
  expect(ids.every((id) => id.startsWith('video_00'))).toBe(true);

  await page.getByRole('button', { name: 'Клики' }).click();
  await expect(page).toHaveURL(/sort=clicks/);

  await page.getByRole('button', { name: 'Вперёд' }).click();
  await expect(page.getByTestId('page-info')).toHaveText('Страница 2 из 2');

  // The state is in the URL: a reload shows the same view.
  await page.reload();
  await expect(page.getByTestId('total')).toHaveText('100');
});

test('video page shows stats and a lazily loaded chart', async ({ page }) => {
  await login(page, '/videos/video_0001');
  await expect(page.getByRole('heading', { name: 'video_0001' })).toBeVisible();
  await expect(page.getByTestId('views-chart')).toBeVisible();
});
