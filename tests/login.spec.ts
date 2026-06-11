import { test, expect } from '@playwright/test';
import { LoginPage } from '../src/pages/LoginPage';
import { SecureAreaPage } from '../src/pages/SecureAreaPage';
import { invalidUsers, validUser } from '../src/test-data/users';
import { loginMessages } from '../src/test-data/messages';
import { logger } from '../src/utils/logger';

test.describe('Login functionality', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    logger.info('Starting login test', { test: testInfo.title });
    await page.context().clearCookies();
  });

  test.afterEach(async ({ page }, testInfo) => {
    logger.info('Finished login test', {
      test: testInfo.title,
      status: testInfo.status,
      url: page.url(),
    });
    await page.context().clearCookies();
  });

  test('allows a user to sign in with valid credentials', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const secureAreaPage = new SecureAreaPage(page);

    await loginPage.open();
    await loginPage.login(validUser.username, validUser.password);

    await secureAreaPage.expectSignedIn();
  });

  test('shows an error when the username is incorrect', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.open();
    await loginPage.login(invalidUsers.wrongUsername.username, invalidUsers.wrongUsername.password);

    await expect(page).toHaveURL(/\/login$/);
    await loginPage.expectErrorMessage(loginMessages.invalidCredentials);
  });

  test('shows an error when the password is incorrect', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.open();
    await loginPage.login(invalidUsers.wrongPassword.username, invalidUsers.wrongPassword.password);

    await expect(page).toHaveURL(/\/login$/);
    await loginPage.expectErrorMessage(loginMessages.invalidCredentials);
  });

  test('shows an error when the username is missing', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.open();
    await loginPage.login(invalidUsers.emptyUsername.username, invalidUsers.emptyUsername.password);

    await expect(page).toHaveURL(/\/login$/);
    await loginPage.expectErrorMessage(loginMessages.missingCredentials);
  });

  test('shows an error when the password is missing', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.open();
    await loginPage.login(invalidUsers.emptyPassword.username, invalidUsers.emptyPassword.password);

    await expect(page).toHaveURL(/\/login$/);
    await loginPage.expectErrorMessage(loginMessages.missingCredentials);
  });

  test('redirects unauthenticated users away from the secure area', async ({ page }) => {
    await page.context().clearCookies();

    await page.goto('/secure');

    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
  });

  test('allows a signed-in user to sign out', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const secureAreaPage = new SecureAreaPage(page);

    await loginPage.open();
    await loginPage.login(validUser.username, validUser.password);
    await secureAreaPage.expectSignedIn();

    await secureAreaPage.signOut();
    await loginPage.expectLoginFormVisible();
  });
});
