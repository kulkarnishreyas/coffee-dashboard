// AWS Lambda handler: serves the built React app + a tiny JSON API.
// Deployed zip layout:   index.mjs   dist/index.html   dist/assets/...
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DIST = process.env.DIST_DIR ?? path.join(HERE, 'dist');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

export const handler = async (event) => {
  // Function URLs send the path in event.rawPath (e.g. "/", "/api/stats")
  const urlPath = event.rawPath || '/';
  console.log('request', event.requestContext?.http?.method ?? 'GET', urlPath);

  if (urlPath === '/api/stats') return json(200, buildStats());
  if (urlPath === '/api/health') return json(200, { ok: true, time: new Date().toISOString() });

  let decoded;
  try {
    decoded = decodeURIComponent(urlPath);
  } catch {
    return text(400, 'Bad request');
  }

  // Resolve inside DIST only (blocks "../../etc/passwd" tricks)
  const requested = path.join(DIST, path.normalize(decoded));
  if (!requested.startsWith(DIST)) return text(403, 'Forbidden');

  // No file extension => it's an app route => serve index.html (SPA fallback)
  const file = path.extname(requested) ? requested : path.join(DIST, 'index.html');

  try {
    const body = await readFile(file);
    const isHashedAsset = decoded.startsWith('/assets/');
    return {
      statusCode: 200,
      headers: {
        'content-type': MIME[path.extname(file)] ?? 'application/octet-stream',
        // hashed filenames never change -> cache for a year; index.html must always be fresh
        'cache-control': isHashedAsset ? 'public, max-age=31536000, immutable' : 'no-cache',
      },
      body: body.toString('base64'), // base64 works for text AND binary files
      isBase64Encoded: true,
    };
  } catch {
    return text(404, 'Not found');
  }
};

function json(statusCode, data) {
  return { statusCode, headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) };
}

function text(statusCode, body) {
  return { statusCode, headers: { 'content-type': 'text/plain' }, body };
}

// Fake "business data" generated on every request, so you can SEE the backend working.
function buildStats() {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const items = ['Flat white', 'Cappuccino', 'Espresso', 'Iced latte', 'Mocha', 'Chai latte'];
  const rand = (min, max) => Math.floor(min + Math.random() * (max - min + 1));

  const daily = days.map((day) => ({ day, orders: rand(80, 190) }));
  const orders = daily.reduce((sum, d) => sum + d.orders, 0);
  const avgOrder = Math.round((4.5 + Math.random() * 1.5) * 100) / 100;

  const now = Date.now();
  const recent = Array.from({ length: 5 }, (_, i) => ({
    id: 2000 + 5 - i,
    item: items[rand(0, items.length - 1)],
    size: ['S', 'M', 'L'][rand(0, 2)],
    total: Math.round((2.5 + Math.random() * 3) * 100) / 100,
    time: new Date(now - i * rand(2, 6) * 60_000).toISOString().slice(11, 16),
  }));

  return {
    generatedAt: new Date().toISOString(),
    source: 'AWS Lambda (live)',
    kpis: { revenue: Math.round(orders * avgOrder), orders, avgOrder, topItem: items[rand(0, 2)] },
    daily,
    recent,
  };
}
