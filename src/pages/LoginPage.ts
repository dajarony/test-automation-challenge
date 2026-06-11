/**
 * @module    LoginPage
 * @purpose   Page object for the /login route.
 * @responsibility
 *   Encapsulates all selectors and interactions for the login form so that
 *   individual test cases remain free of low-level DOM knowledge.
 * @inputs    Playwright Page instance.
 * @outputs   Resolved promises confirming UI state or throwing on assertion failure.
 * @dependencies  @playwright/test
 * @risk      Selector changes in the application HTML will need to be updated here only.
 * @testCoverage  login.spec.ts (all scenarios), login.accessibility.spec.ts (keyboard + alert checks)
 */
import { expect, type Locator, type Page } from '@playwright/test';

export class LoginPage {
  readonly page: Page;

  /** Text input bound to the "Username" label. */
  readonly usernameInput: Locator;

  /** Password input bound to the "Password" label. */
  readonly passwordInput: Locator;

  /** The primary form-submit button labelled "Sign in". */
  readonly signInButton: Locator;

  /**
   * The `role="alert"` element that surfaces inline validation and auth errors.
   * Carries `aria-live="assertive"` so screen readers announce it immediately.
   */
  readonly alertMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.usernameInput = page.getByLabel('Username');
    this.passwordInput = page.getByLabel('Password');
    this.signInButton = page.getByRole('button', { name: 'Sign in' });
    this.alertMessage = page.getByRole('alert');
  }

  /**
   * Navigates to `/login` and waits for the page heading to be visible.
   */
  async open(): Promise<void> {
    await this.page.goto('/login');
    await expect(this.page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
  }

  /**
   * Fills in the login form and submits it.
   *
   * @param username - Value to enter into the username field (may be empty to test validation).
   * @param password - Value to enter into the password field (may be empty to test validation).
   */
  async login(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.signInButton.click();
  }

  /**
   * Asserts that the alert element is visible and contains the expected message.
   *
   * @param expectedMessage - The exact text the alert must display.
   */
  async expectErrorMessage(expectedMessage: string): Promise<void> {
    await expect(this.alertMessage).toBeVisible();
    await expect(this.alertMessage).toHaveText(expectedMessage);
  }

  /**
   * Asserts that the login form is fully rendered and ready for user input.
   * Used to confirm the form is shown after a sign-out.
   */
  async expectLoginFormVisible(): Promise<void> {
    await expect(this.usernameInput).toBeVisible();
    await expect(this.passwordInput).toBeVisible();
    await expect(this.signInButton).toBeEnabled();
  }
}
