// Castiel — Express app. Started by ../server.js (the Hostinger entry file).
import dotenv from 'dotenv';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import compression from 'compression';
import helmet from 'helmet';
import { query, ping } from './db.mjs';
import publicRoutes, { loadSettings } from './routes/public.mjs';
import adminRoutes from './routes/admin.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
dotenv.config({ path: path.join(ROOT, '.env') });
const DIST = path.join(ROOT, 'dist');
const INDEX = path.join(DIST, 'index.html');

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(
  helmet({
    contentSecurityPolicy: false, // images come from Unsplash/Pexels/uploads and fonts from Google
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(compression());
app.use(express.json({ limit: '2mb' }));

// ---------- API ----------
app.get('/api/health', async (req, res) => {
  const db = await ping();
  res.status(db.ok ? 200 : 503).json({
    ok: db.ok,
    database: db.ok ? 'connected' : `not connected (${db.code || 'error'})`,
    hint: db.ok ? undefined : 'Check DB_HOST (use 127.0.0.1 on Hostinger), DB_USER, DB_PASSWORD, DB_NAME, and that database.sql was imported.',
    build: fs.existsSync(INDEX) ? 'found' : 'missing — run "npm run build"',
    node: process.version,
  });
});
app.use('/api/admin', adminRoutes);
app.use('/api', publicRoutes);
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

// ---------- Uploaded media (stored in MySQL) ----------
app.get('/media/:id/:name?', async (req, res, next) => {
  try {
    const rows = await query('SELECT mime_type, data FROM media WHERE id = ? LIMIT 1', [parseInt(req.params.id, 10)]);
    if (!rows.length) return res.status(404).end();
    res.set('Content-Type', rows[0].mime_type);
    res.set('Cache-Control', 'public, max-age=31536000, immutable');
    if (rows[0].mime_type === 'image/svg+xml') res.set('Content-Security-Policy', "script-src 'none'");
    res.send(rows[0].data);
  } catch (err) {
    next(err);
  }
});

// ---------- React build ----------
app.use(
  express.static(DIST, {
    index: false,
    setHeaders(res, filePath) {
      if (filePath.includes(`${path.sep}assets${path.sep}`)) {
        res.set('Cache-Control', 'public, max-age=31536000, immutable');
      }
    },
  })
);

// Inject title/description/favicon from the database into index.html (better SEO + link previews).
let metaCache = { at: 0, settings: null };
async function getMetaSettings() {
  if (metaCache.settings && Date.now() - metaCache.at < 60_000) return metaCache.settings;
  try {
    metaCache = { at: Date.now(), settings: await loadSettings() };
  } catch {
    metaCache = { at: Date.now(), settings: metaCache.settings || {} };
  }
  return metaCache.settings;
}
const escapeHtml = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

app.get('*', async (req, res) => {
  if (!fs.existsSync(INDEX)) {
    return res
      .status(503)
      .type('html')
      .send('<h1 style="font-family:sans-serif">Build not found</h1><p style="font-family:sans-serif">Run <code>npm run build</code> before <code>npm start</code>.</p>');
  }
  let html = fs.readFileSync(INDEX, 'utf8');
  const s = await getMetaSettings();
  const title = s.meta_title || s.site_name || 'Castiel';
  html = html
    .replace(/<title>.*?<\/title>/s, `<title>${escapeHtml(title)}</title>`)
    .replace('__META_DESCRIPTION__', escapeHtml(s.meta_description || ''))
    .replace('__OG_TITLE__', escapeHtml(title))
    .replace('__OG_IMAGE__', escapeHtml(s.og_image || ''))
    .replace('/favicon.svg', escapeHtml(s.favicon_url || '/favicon.svg'));
  if (req.path.startsWith('/remote')) {
    html = html.replace('<head>', '<head><meta name="robots" content="noindex,nofollow">');
  }
  res.set('Cache-Control', 'no-cache');
  res.type('html').send(html);
});

// ---------- Errors: always JSON for the API, never an unexplained 500 ----------
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(`[error] ${req.method} ${req.originalUrl}:`, err.code || '', err.message);
  const dbDown = ['ECONNREFUSED', 'ER_ACCESS_DENIED_ERROR', 'ER_BAD_DB_ERROR', 'ENOTFOUND', 'ETIMEDOUT', 'PROTOCOL_CONNECTION_LOST'].includes(err.code);
  const missingTable = err.code === 'ER_NO_SUCH_TABLE';
  const status = dbDown || missingTable ? 503 : err.status || 500;
  res.status(status).json({
    error: dbDown
      ? 'The website cannot reach the database right now.'
      : missingTable
        ? 'The database is empty — import database.sql in phpMyAdmin.'
        : 'Something went wrong. Please try again.',
    code: err.code,
  });
});

process.on('unhandledRejection', (e) => console.error('[unhandledRejection]', e));

// Keep PORT as-is: Hostinger/LiteSpeed may pass a socket path instead of a number.
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Castiel running on ${PORT}`);
  ping().then((r) => console.log(r.ok ? 'MySQL connected' : `MySQL NOT connected: ${r.code} ${r.message}`));
});
