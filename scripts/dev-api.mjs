/**
 * Local serverless-style API host for Vite development.
 * Mirrors Vercel /api/* routes without deploying.
 *
 * Usage: node scripts/dev-api.mjs
 * Pair with VITE_API_TARGET=http://localhost:3001 in .env.local
 */
import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const port = Number(process.env.EXPERIENCES_API_PORT || 3001);

loadEnvFile(path.join(root, '.env.local'));
loadEnvFile(path.join(root, '.env'));

const routeMap = [
  ['/api/experiences/ideas', 'api/experiences/ideas.js'],
  ['/api/experiences/past', 'api/experiences/past.js'],
  ['/api/experiences/confirmed', 'api/experiences/confirmed.js'],
  ['/api/experiences/register', 'api/experiences/register.js'],
  ['/api/experiences/confirm', 'api/experiences/confirm.js'],
  ['/api/experiences/manage', 'api/experiences/manage.js'],
  ['/api/experiences/suggest', 'api/experiences/suggest.js'],
  ['/api/partner', 'api/partner/index.js'],
  ['/api/admin/overview', 'api/admin/overview.js'],
  ['/api/admin/ideas', 'api/admin/ideas.js'],
  ['/api/admin/waitlist', 'api/admin/waitlist.js'],
  ['/api/admin/suggestions', 'api/admin/suggestions.js'],
  ['/api/admin/enquiries', 'api/admin/enquiries.js'],
  ['/api/admin/confirmed', 'api/admin/confirmed.js'],
  ['/api/admin/partners', 'api/admin/partners.js'],
  ['/api/admin/notify-launch', 'api/admin/notify-launch.js'],
  ['/api/admin/past', 'api/admin/past.js'],
];

function loadEnvFile(filePath) {
  if (!existsSync(filePath)) return;
  const text = readFileSync(filePath, 'utf8');
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

function matchRoute(pathname) {
  for (const [prefix, rel] of routeMap) {
    if (pathname === prefix || pathname.startsWith(`${prefix}?`)) {
      return rel;
    }
  }
  return null;
}

function parseQuery(url) {
  const query = {};
  for (const [key, value] of url.searchParams.entries()) {
    query[key] = value;
  }
  return query;
}

createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://localhost:${port}`);
    const rel = matchRoute(url.pathname);
    if (!rel) {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: 'Not found' }));
      return;
    }

    req.query = parseQuery(url);
    const moduleUrl = pathToFileURL(path.join(root, rel)).href;
    const mod = await import(`${moduleUrl}?t=${Date.now()}`);
    const handler = mod.default;
    if (typeof handler !== 'function') {
      throw new Error(`No default export in ${rel}`);
    }
    await handler(req, res);
  } catch (error) {
    console.error('dev_api_error', error?.message || error);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: 'Local API error' }));
    }
  }
}).listen(port, () => {
  console.log(`Experiences local API on http://localhost:${port}`);
});
