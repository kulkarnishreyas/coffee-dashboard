// Usage (after `npm run build`):   node lambda/test-local.mjs
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Locally, dist/ is at the project root, not next to index.mjs.
process.env.DIST_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const { handler } = await import('./index.mjs');

const expectations = {
  '/': 200,
  '/api/stats': 200,
  '/api/health': 200,
  '/some/react/route': 200,
  '/missing-file.png': 404,
};

let failed = false;
for (const [rawPath, expected] of Object.entries(expectations)) {
  const res = await handler({ rawPath });
  const ok = res.statusCode === expected;
  if (!ok) failed = true;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${rawPath.padEnd(20)} -> ${res.statusCode} (expected ${expected})`);
}

process.exit(failed ? 1 : 0);
