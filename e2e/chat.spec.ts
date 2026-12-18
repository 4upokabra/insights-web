import { expect, test } from '@playwright/test';
import { login } from './helpers';

test('chat streams an answer and keeps the history', async ({ page }) => {
  await login(page, '/chat');
  await page.getByLabel('Сообщение').fill('Сколько просмотров вчера?');
  await page.getByRole('button', { name: 'Отправить' }).click();

  const reply = page.getByTestId('message-assistant').last();
  await expect(reply).toContainText('Сколько просмотров вчера?');
  await expect(page.getByRole('button', { name: 'Отправить' })).toBeVisible(); // stream finished

  await page.reload();
  await expect(page.getByTestId('message-user')).toHaveText('Сколько просмотров вчера?');
});

test('questions over documents come with citations', async ({ page }) => {
  await login(page, '/chat');
  await page.getByRole('tab', { name: 'По документам' }).click();
  await page.getByLabel('Сообщение').fill('Сколько дней отпуска?');
  await page.keyboard.press('Enter');

  await expect(page.getByTestId('citation')).toHaveCount(2);
  await expect(page.getByTestId('message-assistant').last()).toContainText('28 календарных дней');
});
