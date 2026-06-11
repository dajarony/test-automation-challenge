/**
 * @module    server
 * @purpose   Minimal HTTP server that hosts the login test application.
 * @responsibility
 *   Serves the login form, validates credentials, manages a session cookie,
 *   and protects the /secure route — providing a self-contained, deterministic
 *   target for the Playwright test suite without relying on any external service.
 * @inputs    PORT environment variable (defaults to 4173).
 * @outputs   HTTP responses on /health, /, /login, /secure, /logout.
 * @dependencies  node:http, node:url
 * @risk
 *   VALID_USERNAME and VALID_PASSWORD must stay in sync with src/test-data/users.ts.
 *   The server is intentionally single-threaded and not production-grade.
 * @testCoverage  All routes exercised by login.spec.ts and login.accessibility.spec.ts.
 */
const http = require('node:http');
const { URLSearchParams } = require('node:url');

const PORT = Number(process.env.PORT || 4173);
const VALID_USERNAME = 'test.user';
const VALID_PASSWORD = 'SecurePassword123!';

/**
 * Returns a complete HTML document string with a shared layout.
 *
 * @param {string} title - Value for the <title> element.
 * @param {string} body  - Inner HTML rendered inside <main>.
 * @returns {string} Full HTML page as a string.
 */
function htmlPage(title, body) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${title}</title>
  <style>
    :root { font-family: Arial, Helvetica, sans-serif; color: #111827; background: #f3f4f6; }
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; }
    main { width: min(92vw, 440px); background: #fff; padding: 2rem; border-radius: 1rem; box-shadow: 0 10px 25px rgba(0,0,0,.08); }
    label { display: block; margin: 1rem 0 .35rem; font-weight: 700; }
    input { width: 100%; box-sizing: border-box; padding: .75rem; border: 1px solid #9ca3af; border-radius: .5rem; font-size: 1rem; }
    button, a.button { display: inline-block; margin-top: 1.25rem; padding: .75rem 1rem; border: 0; border-radius: .5rem; background: #1f2937; color: #fff; font-weight: 700; text-decoration: none; cursor: pointer; }
    .error { color: #991b1b; background: #fee2e2; border: 1px solid #fecaca; padding: .75rem; border-radius: .5rem; margin-bottom: 1rem; }
    .success { color: #065f46; background: #d1fae5; border: 1px solid #a7f3d0; padding: .75rem; border-radius: .5rem; }
    .hint { color: #4b5563; font-size: .9rem; }
  </style>
</head>
<body>
  <main>
    ${body}
  </main>
</body>
</html>`;
}

/**
 * Returns the HTML for the login page, optionally showing an inline error.
 *
 * @param {string} [errorMessage=''] - When non-empty, renders an alert banner
 *   with `role="alert"` and `aria-live="assertive"` above the form.
 * @returns {string} Full HTML page string.
 */
function loginPage(errorMessage = '') {
  return htmlPage('Login - Test Application', `
    <h1>Sign in</h1>
    <p class="hint">Use the demo credentials to access the secure area.</p>
    ${errorMessage ? `<div class="error" role="alert" aria-live="assertive">${errorMessage}</div>` : ''}
    <form method="POST" action="/login" novalidate>
      <label for="username">Username</label>
      <input id="username" name="username" type="text" autocomplete="username" />

      <label for="password">Password</label>
      <input id="password" name="password" type="password" autocomplete="current-password" />

      <button type="submit">Sign in</button>
    </form>
  `);
}

/**
 * Returns the HTML for the protected area shown to authenticated users.
 *
 * @returns {string} Full HTML page string.
 */
function securePage() {
  return htmlPage('Secure Area - Test Application', `
    <h1>Secure area</h1>
    <p class="success" role="status">You are signed in successfully.</p>
    <a class="button" href="/logout">Sign out</a>
  `);
}

/**
 * Sends a 302 redirect response.
 *
 * @param {import('node:http').ServerResponse} response
 * @param {string} location - The URL to redirect to.
 */
function redirect(response, location) {
  response.writeHead(302, { Location: location });
  response.end();
}

/**
 * Reads and parses a URL-encoded POST body from an incoming request.
 * Rejects with an error if the body exceeds 1 MB to prevent memory exhaustion.
 *
 * @param {import('node:http').IncomingMessage} request
 * @returns {Promise<URLSearchParams>} Parsed form fields.
 */
function parseRequestBody(request) {
  return new Promise((resolve, reject) => {
    let body = '';
    request.on('data', chunk => {
      body += chunk.toString();
      if (body.length > 1_000_000) {
        reject(new Error('Request body too large'));
        request.destroy();
      }
    });
    request.on('end', () => resolve(new URLSearchParams(body)));
    request.on('error', reject);
  });
}

/**
 * Checks whether the incoming request carries a valid session cookie.
 *
 * @param {import('node:http').IncomingMessage} request
 * @returns {string | undefined} The matched cookie string, or `undefined` if absent.
 */
function getSessionCookie(request) {
  const cookieHeader = request.headers.cookie || '';
  return cookieHeader.split(';').map(value => value.trim()).find(value => value === 'session=valid');
}

const server = http.createServer(async (request, response) => {
  try {
    if (request.method === 'GET' && request.url === '/health') {
      response.writeHead(200, { 'Content-Type': 'application/json' });
      response.end(JSON.stringify({ status: 'ok' }));
      return;
    }

    if (request.method === 'GET' && request.url === '/') {
      redirect(response, '/login');
      return;
    }

    if (request.method === 'GET' && request.url === '/login') {
      response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      response.end(loginPage());
      return;
    }

    if (request.method === 'POST' && request.url === '/login') {
      const formData = await parseRequestBody(request);
      const username = String(formData.get('username') || '').trim();
      const password = String(formData.get('password') || '');

      if (!username || !password) {
        response.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
        response.end(loginPage('Username and password are required.'));
        return;
      }

      if (username !== VALID_USERNAME || password !== VALID_PASSWORD) {
        response.writeHead(401, { 'Content-Type': 'text/html; charset=utf-8' });
        response.end(loginPage('Invalid username or password.'));
        return;
      }

      response.writeHead(302, {
        Location: '/secure',
        'Set-Cookie': 'session=valid; HttpOnly; SameSite=Lax; Path=/',
      });
      response.end();
      return;
    }

    if (request.method === 'GET' && request.url === '/secure') {
      if (!getSessionCookie(request)) {
        redirect(response, '/login');
        return;
      }
      response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      response.end(securePage());
      return;
    }

    if (request.method === 'GET' && request.url === '/logout') {
      response.writeHead(302, {
        Location: '/login',
        'Set-Cookie': 'session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0',
      });
      response.end();
      return;
    }

    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Not found');
  } catch (error) {
    response.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Internal server error');
    console.error(error);
  }
});

server.listen(PORT, () => {
  console.log(`Test application running at http://127.0.0.1:${PORT}`);
});

process.on('SIGTERM', () => server.close(() => process.exit(0)));
process.on('SIGINT', () => server.close(() => process.exit(0)));
