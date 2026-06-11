/**
 * @module    users (test data)
 * @purpose   Centralised credential fixtures for login test scenarios.
 * @responsibility
 *   Defines the single valid user and all invalid-credential variants used
 *   across the test suite, keeping credentials out of individual test files.
 * @inputs    None — static data module.
 * @outputs   Exported constants consumed by login.spec.ts and login.accessibility.spec.ts.
 * @dependencies  None.
 * @risk
 *   Credentials must match VALID_USERNAME / VALID_PASSWORD in src/app/server.js.
 *   Changing either without updating the other will cause all positive-path tests to fail.
 * @testCoverage  login.spec.ts (all 7 scenarios), login.accessibility.spec.ts (1 scenario)
 */

/** Represents a user credential pair used in login tests. */
export interface User {
  username: string;
  password: string;
}

/** Valid credentials accepted by the test application. */
export const validUser: User = {
  username: 'test.user',
  password: 'SecurePassword123!',
};

/** A collection of invalid credential scenarios for negative-path testing. */
export const invalidUsers: Record<string, User> = {
  wrongUsername: {
    username: 'unknown.user',
    password: validUser.password,
  },
  wrongPassword: {
    username: validUser.username,
    password: 'WrongPassword123!',
  },
  emptyUsername: {
    username: '',
    password: validUser.password,
  },
  emptyPassword: {
    username: validUser.username,
    password: '',
  },
};
