/**
 * @module    SecureAreaPage
 * @purpose   Page object for the /secure route.
 * @responsibility
 *   Encapsulates selectors and assertions for the authenticated area so that
 *   test cases remain decoupled from the underlying HTML structure.
 * @inputs    Playwright Page instance.
 * @outputs   Resolved promises confirming UI state or throwing on assertion failure.
 * @dependencies  @playwright/test, src/test-data/messages
 * @risk      If the success message text changes in the application, update messages.ts only.
 * @testCoverage  login.spec.ts — valid sign-in and sign-out scenarios.
 */
import { expect, type Locator, type Page } from '@playwright/test';
import { loginMessages } from '../test-data/messages';

export class SecureAreaPage {
  readonly page: Page;

  /**
   * The `role="status"` element that confirms a successful sign-in.
   * Screen readers announce its content as a polite live region.
   */
  readonly successMessage: Locator;

  /** The "Sign out" link that ends the current session. */
  readonly signOutLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.successMessage = page.getByRole('status');
    this.signOutLink = page.getByRole('link', { name: 'Sign out' });
  }

  /**
   * Asserts that the user has landed on the secure area with a valid session.
   * Checks URL, page heading, success banner, and sign-out link visibility.
   */
  async expectSignedIn(): Promise<void> {
    await expect(this.page).toHaveURL(/\/secure$/);
    await expect(this.page.getByRole('heading', { name: 'Secure area' })).toBeVisible();
    await expect(this.successMessage).toHaveText(loginMessages.success);
    await expect(this.signOutLink).toBeVisible();
  }

  /**
   * Clicks the "Sign out" link and waits for the redirect back to `/login`.
   */
  async signOut(): Promise<void> {
    await this.signOutLink.click();
    await expect(this.page).toHaveURL(/\/login$/);
  }
}
