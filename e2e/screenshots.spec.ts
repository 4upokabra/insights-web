import { expect, test } from '@playwright/test';
import { login } from './helpers';

// Screenshots for the README, taken from the same production build the E2E tests use.
test.use({ viewport: { width: 1280, height: 860 } });

test('README screenshots', async ({ page }) => {
  await login(page);
  await expect(page.getByTestId('video-id').first()).toBeVisible();
  await page.screenshot({ path: 'screenshots/dashboard.png' });

  await page.goto('/videos/video_0042');
  await expect(page.getByTestId('views-chart')).toBeVisible();
  await page.waitForTimeout(500); // the chart draws after it is measured
  await page.screenshot({ path: 'screenshots/video.png' });

  await page.goto('/chat');
  await page.getByRole('tab', { name: 'По документам' }).click();
  await page.getByLabel('Сообщение').fill('Сколько дней отпуска в году?');
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('citation')).toHaveCount(2);
  await page.screenshot({ path: 'screenshots/chat.png' });

  await page.goto('/reports');
  await page.screenshot({ path: 'screenshots/reports.png' });
});
