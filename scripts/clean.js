const fs = require('node:fs');

for (const path of ['test-results', 'playwright-report', 'reports']) {
  fs.rmSync(path, { recursive: true, force: true });
}

console.log('Removed generated test artifacts.');
