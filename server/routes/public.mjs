import { Router } from 'express';
import { query } from '../db.mjs';

const router = Router();

export async function loadSettings() {
  const rows = await query('SELECT setting_key, setting_value FROM settings');
  const out = {};
  for (const r of rows) out[r.setting_key] = r.setting_value ?? '';
  return out;
}

const POST_LIST_COLUMNS =
  'id, title, slug, excerpt, image_url, category, author, published_at, read_time';

router.get('/site', async (req, res, next) => {
  try {
    const [settings, links, logos, features, stats] = await Promise.all([
      loadSettings(),
      query('SELECT id, label, url, location, open_new_tab FROM links WHERE is_active = 1 ORDER BY location, sort_order, id'),
      query('SELECT id, name, logo_url, website_url FROM client_logos WHERE is_active = 1 ORDER BY sort_order, id'),
      query('SELECT * FROM features WHERE is_active = 1 ORDER BY sort_order, id'),
      query('SELECT id, value, label, icon, tint_fill, tint_stroke FROM stats WHERE is_active = 1 ORDER BY sort_order, id'),
    ]);
    const limit = Math.max(1, Math.min(12, parseInt(settings.blog_count, 10) || 3));
    const posts = await query(
      `SELECT ${POST_LIST_COLUMNS} FROM blog_posts WHERE is_published = 1 ORDER BY published_at DESC, id DESC LIMIT ?`,
      [limit]
    );
    res.set('Cache-Control', 'no-store');
    res.json({ settings, links, logos, features, stats, posts });
  } catch (err) {
    next(err);
  }
});

router.get('/posts', async (req, res, next) => {
  try {
    const posts = await query(
      `SELECT ${POST_LIST_COLUMNS} FROM blog_posts WHERE is_published = 1 ORDER BY published_at DESC, id DESC`
    );
    res.json({ posts });
  } catch (err) {
    next(err);
  }
});

router.get('/posts/:slug', async (req, res, next) => {
  try {
    const rows = await query('SELECT * FROM blog_posts WHERE slug = ? AND is_published = 1 LIMIT 1', [req.params.slug]);
    if (!rows.length) return res.status(404).json({ error: 'Post not found' });
    const more = await query(
      `SELECT ${POST_LIST_COLUMNS} FROM blog_posts WHERE is_published = 1 AND id <> ? ORDER BY published_at DESC LIMIT 3`,
      [rows[0].id]
    );
    res.json({ post: rows[0], more });
  } catch (err) {
    next(err);
  }
});

// --- Lead capture (hero chat + book-a-call form) ---
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  list.push(now);
  hits.set(ip, list);
  return list.length > 8;
}

const clip = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');

router.post('/leads', async (req, res, next) => {
  try {
    const b = req.body || {};
    if (b.company_fax) return res.json({ ok: true }); // honeypot
    const email = clip(b.email, 190);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (rateLimited(req.ip)) {
      return res.status(429).json({ error: 'Too many requests. Please try again in a few minutes.' });
    }
    const source = ['hero_chat', 'book_call', 'cta'].includes(b.source) ? b.source : 'website';
    await query(
      `INSERT INTO leads (name, email, company, website, funding_stage, budget, message, source, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'new')`,
      [
        clip(b.name, 120), email, clip(b.company, 160), clip(b.website, 190),
        clip(b.funding_stage, 60), clip(b.budget, 60), clip(b.message, 4000), source,
      ]
    );
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
