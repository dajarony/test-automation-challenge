/**
 * @module    messages (test data)
 * @purpose   Centralised expected UI message strings for assertion reuse.
 * @responsibility
 *   Provides a single source of truth for all human-readable strings that the
 *   application renders, so that test assertions do not hardcode copy.
 * @inputs    None — static data module.
 * @outputs   Exported constants consumed by page objects and test files.
 * @dependencies  None.
 * @risk
 *   Any copy change in the application HTML must be reflected here to keep
 *   assertions accurate. SecureAreaPage also imports loginMessages.success directly.
 * @testCoverage  login.spec.ts (error message assertions), login.accessibility.spec.ts (alert text)
 */

/** Human-readable messages surfaced by the login flow. */
export interface LoginMessages {
  /** Shown after a successful authentication. */
  success: string;
  /** Shown when either the username or password field is left blank. */
  missingCredentials: string;
  /** Shown when credentials are provided but do not match a known account. */
  invalidCredentials: string;
}

export const loginMessages: LoginMessages = {
  success: 'You are signed in successfully.',
  missingCredentials: 'Username and password are required.',
  invalidCredentials: 'Invalid username or password.',
};
