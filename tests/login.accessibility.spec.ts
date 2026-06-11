import { test, expect } from '@playwright/test';
import { LoginPage } from '../src/pages/LoginPage';
import { invalidUsers } from '../src/test-data/users';
import { loginMessages } from '../src/test-data/messages';
import { logger } from '../src/utils/logger';

test.describe('Login accessibility smoke checks', () => {
  test('login form has accessible labels and keyboard navigation', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.open();

    await expect(loginPage.usernameInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.signInButton).toBeVisible();

    await page.keyboard.press('Tab');
    await expect(loginPage.usernameInput).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(loginPage.passwordInput).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(loginPage.signInButton).toBeFocused();
  });

  test('validation error is announced with an alert role', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.open();
    await loginPage.login(invalidUsers.emptyUsername.username, invalidUsers.emptyUsername.password);

    await loginPage.expectErrorMessage(loginMessages.missingCredentials);
    await expect(loginPage.alertMessage).toHaveAttribute('aria-live', 'assertive');
    logger.info('Verified accessible validation message', { role: 'alert', ariaLive: 'assertive' });
  });
});
