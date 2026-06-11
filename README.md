# DTS Test Automation Challenge

Name-blind test automation framework for validating login functionality in a simple web application.

---

## Overview

This project delivers a maintainable, deterministic automated test suite for login functionality.
It uses Playwright with TypeScript and ships a small self-contained Node.js web application so the
tests never depend on an external service being available or in a particular state.

Every design decision prioritises clarity, traceability and ease of maintenance over brevity.

---

## Architecture

```
.
├── .github/workflows/playwright.yml   # CI pipeline — runs on push and pull request
├── scripts/
│   └── clean.js                       # Removes generated artefacts between runs
├── src/
│   ├── app/
│   │   └── server.js                  # Self-contained HTTP server (login app under test)
│   ├── pages/
│   │   ├── LoginPage.ts               # Page object — /login route
│   │   └── SecureAreaPage.ts          # Page object — /secure route
│   ├── test-data/
│   │   ├── messages.ts                # Expected UI copy (single source of truth for assertions)
│   │   └── users.ts                   # Credential fixtures (valid + invalid variants)
│   └── utils/
│       └── logger.ts                  # Structured JSONL logger for execution traceability
├── tests/
│   ├── login.spec.ts                  # Functional login scenarios
│   └── login.accessibility.spec.ts    # Accessibility smoke checks
├── playwright.config.ts               # Browser, timeouts, reporters, webServer config
├── package.json
└── README.md
```

### Layered design

| Layer | Responsibility |
|---|---|
| **Test application** (`src/app/`) | Deterministic target — controls state, credentials and responses |
| **Page objects** (`src/pages/`) | Isolate DOM selectors and interactions from test logic |
| **Test data** (`src/test-data/`) | Single source of truth for credentials and expected messages |
| **Utilities** (`src/utils/`) | Cross-cutting concerns — logging, traceability |
| **Tests** (`tests/`) | Express intent in plain English; delegate mechanics to page objects |

---

## Technology choices

| Tool | Reason |
|---|---|
| **Playwright** | Reliable auto-waiting, web-first assertions, built-in tracing and reporting |
| **TypeScript** | Explicit types catch mistakes at compile time; improves IDE support |
| **Page Object Model** | Separates selectors from test logic — one place to update when the UI changes |
| **Local Node.js application** | No dependency on external sites; deterministic credentials and state |
| **HTML + JUnit reporters** | HTML for local debugging; JUnit for CI integration |
| **JSONL execution log** | Machine-parseable audit trail of every test start and finish |
| **GitHub Actions** | Automated CI on every push and pull request against `main` |

---

## Prerequisites

- Node.js 18 or later
- npm

---

## Setup

Install dependencies:

```bash
npm install
```

Install the Playwright browser:

```bash
npx playwright install chromium
```

---

## Running the tests

| Command | Description |
|---|---|
| `npm test` | Run all tests headless |
| `npm run test:headed` | Run all tests with the browser visible |
| `npm run test:ui` | Open Playwright UI mode for interactive exploration |
| `npm run report` | Open the HTML report from the last run |
| `npm run clean` | Remove all generated artefacts |

---

## Test strategy

The suite is structured around three principles:

1. **Isolation** — cookies are cleared in `beforeEach` and `afterEach`; tests do not share state.
2. **Determinism** — the application under test is local and started by Playwright's `webServer` hook.
3. **Traceability** — every test is logged; failures retain traces, screenshots and videos.

### Setup and teardown

- **`webServer`** in `playwright.config.ts` starts the Node.js application before the suite runs and
  shuts it down afterwards. In local development, an already-running server is reused.
- **`beforeEach`** clears cookies and logs the test name.
- **`afterEach`** clears cookies and logs the result and final URL.

---

## Test scenarios and traceability

### Functional scenarios (`login.spec.ts`)

| # | Scenario | Type | Expected outcome |
|---|---|---|---|
| 1 | Valid credentials | Positive | Redirected to `/secure`, success message visible |
| 2 | Invalid username | Negative | Stays on `/login`, "Invalid username or password." |
| 3 | Invalid password | Negative | Stays on `/login`, "Invalid username or password." |
| 4 | Empty username | Negative | Stays on `/login`, "Username and password are required." |
| 5 | Empty password | Negative | Stays on `/login`, "Username and password are required." |
| 6 | Direct access to `/secure` without session | Negative | Redirected to `/login` |
| 7 | Sign out after successful login | Positive | Redirected to `/login`, form visible |

### Accessibility scenarios (`login.accessibility.spec.ts`)

| # | Scenario | Expected outcome |
|---|---|---|
| 8 | Keyboard tab order | `username → password → submit` in that order |
| 9 | Validation alert announced | Alert element has `aria-live="assertive"` |

---

## Reporting and logging

Playwright is configured to produce:

- **Terminal list** — immediate pass/fail output during the run.
- **HTML report** — `playwright-report/` — detailed view with steps, traces and screenshots.
- **JUnit XML** — `reports/junit-results.xml` — for CI systems that consume JUnit format.
- **Traces, screenshots, videos** — `test-results/` — retained on failure for diagnosis.

A lightweight JSONL logger appends a structured entry for each test start and finish to
`test-results/execution-log.jsonl`. Each entry contains a timestamp, severity level, message and
context object, making the log machine-parseable for external reporting tools.

---

## Design decisions

**Local test application.**
Login tests become unreliable when they depend on external demo sites whose availability,
credentials and behaviour are outside the team's control. A local application removes that
dependency entirely and allows the suite to run offline and in CI without network access to any
third party.

**Page Object Model.**
Selectors and page interactions live in `src/pages/`. Tests describe behaviour in plain English and
delegate mechanics to the page classes. When a UI change requires a selector update, only the
relevant page object needs editing — not every test that uses it.

**Centralised test data.**
`src/test-data/users.ts` and `messages.ts` are the single source of truth for credentials and
expected messages. No test file hardcodes a password or an error string. If the application copy
changes, one file changes; all assertions stay accurate.

**Auto-waiting over fixed sleeps.**
Playwright's locators and web-first assertions wait for elements to reach the expected state
before asserting. This avoids arbitrary `sleep()` calls that cause flakiness as page load times
vary.

**Cookie-based isolation.**
Each test starts with a clean cookie jar and restores it on teardown, ensuring that a passing
authentication in one test cannot leak session state into the next.

---

## Limitations and possible improvements

Given more time, the following additions would strengthen the framework:

- **API-level login tests** — validate server responses (status codes, Set-Cookie headers)
  independently from the browser UI to catch backend regressions faster.
- **Full accessibility audit** — integrate `@axe-core/playwright` for automated WCAG scanning
  beyond the manual keyboard and ARIA smoke checks already in place.
- **Cross-browser coverage** — extend `playwright.config.ts` projects to include Firefox and
  WebKit to surface browser-specific rendering or event-handling differences.
- **Security edge cases** — add scenarios for basic rate-limit behaviour, session expiry, and
  cookie tampering to verify the application's defensive posture.
- **Performance assertions** — assert that the login page loads and responds within defined
  thresholds using Playwright's performance timing APIs.
- **Requirements traceability matrix** — link each test case ID to a formal requirement or
  acceptance criterion in a separate document or via custom test tags.
- **Richer custom reporter** — produce a report that maps requirements → test cases → pass/fail
  status, suitable for stakeholder sign-off.
