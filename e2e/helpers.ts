import { expect, type Page } from '@playwright/test';

/** Logs in with the test credentials provider (AUTH_TEST_LOGIN=1) via the login form. */
export async function login(page: Page, target = '/dashboard') {
  await page.goto(target);
  await expect(page).toHaveURL(/\/login/);
  await page.getByLabel('Имя').fill('Playwright');
  await page.getByRole('button', { name: 'Войти без GitHub' }).click();
  await expect(page).toHaveURL(new RegExp(target));
}
