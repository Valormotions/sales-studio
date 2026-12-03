import { Router } from 'express';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import { query } from '../db.mjs';
import { signToken, requireAdmin } from '../auth.mjs';
import { collections, settingGroups, getCollection } from '../schema.mjs';

const router = Router();

// ---------- Auth ----------
const attempts = new Map();
router.post('/login', async (req, res, next) => {
  try {
    const key = req.ip;
    const now = Date.now();
    const recent = (attempts.get(key) || []).filter((t) => now - t < 15 * 60 * 1000);
    if (recent.length >= 10) {
      return res.status(429).json({ error: 'Too many attempts. Try again in 15 minutes.' });
    }
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const rows = await query('SELECT * FROM admins WHERE LOWER(email) = ? LIMIT 1', [email]);
    const admin = rows[0];
    if (!admin || !(await bcrypt.compare(password, admin.password_hash))) {
      recent.push(now);
      attempts.set(key, recent);
      return res.status(401).json({ error: 'Wrong email or password.' });
    }
    attempts.delete(key);
    await query('UPDATE admins SET last_login_at = NOW() WHERE id = ?', [admin.id]);
    res.json({ token: signToken(admin), admin: { id: admin.id, name: admin.name, email: admin.email } });
  } catch (err) {
    next(err);
  }
});

router.use(requireAdmin);

router.get('/me', async (req, res, next) => {
  try {
    const rows = await query('SELECT id, name, email, last_login_at FROM admins WHERE id = ?', [req.admin.id]);
    if (!rows.length) return res.status(401).json({ error: 'Account not found.' });
    res.json({ admin: rows[0] });
  } catch (err) {
    next(err);
  }
});

router.get('/schema', (req, res) => {
  res.json({ collections, settingGroups });
});

router.get('/dashboard', async (req, res, next) => {
  try {
    const [leads] = await query(
      "SELECT COUNT(*) AS total, SUM(status = 'new') AS fresh, SUM(created_at >= NOW() - INTERVAL 7 DAY) AS week FROM leads"
    );
    const [posts] = await query('SELECT COUNT(*) AS total FROM blog_posts');
    const [media] = await query('SELECT COUNT(*) AS total FROM media');
    const recent = await query('SELECT id, name, email, company, source, status, created_at FROM leads ORDER BY created_at DESC LIMIT 6');
    res.json({
      leads: { total: Number(leads.total || 0), fresh: Number(leads.fresh || 0), week: Number(leads.week || 0) },
      posts: Number(posts.total || 0),
      media: Number(media.total || 0),
      recent,
    });
  } catch (err) {
    next(err);
  }
});

// ---------- Settings ----------
router.get('/settings', async (req, res, next) => {
  try {
    const rows = await query(
      'SELECT setting_key, setting_value, label, field_type, group_key, help_text, sort_order FROM settings ORDER BY group_key, sort_order, setting_key'
    );
    res.json({ settings: rows, groups: settingGroups });
  } catch (err) {
    next(err);
  }
});

router.put('/settings', async (req, res, next) => {
  try {
    const values = req.body?.values || {};
    const keys = Object.keys(values);
    if (!keys.length) return res.json({ ok: true, updated: 0 });
    const existing = await query('SELECT setting_key FROM settings WHERE setting_key IN (?)', [keys]);
    const allowed = new Set(existing.map((r) => r.setting_key));
    let updated = 0;
    for (const k of keys) {
      if (!allowed.has(k)) continue;
      await query('UPDATE settings SET setting_value = ? WHERE setting_key = ?', [String(values[k] ?? ''), k]);
      updated++;
    }
    res.json({ ok: true, updated });
  } catch (err) {
    next(err);
  }
});

// ---------- Generic collections ----------
function slugify(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 180) || `post-${Date.now()}`;
}

function cleanPayload(col, body) {
  const data = {};
  for (const f of col.fields) {
    if (f.readOnly) continue;
    if (!(f.name in body)) continue;
    let v = body[f.name];
    if (f.type === 'boolean') v = v === true || v === 1 || v === '1' || v === 'true' ? 1 : 0;
    else if (f.type === 'number') v = Number.isFinite(Number(v)) ? parseInt(v, 10) || 0 : 0;
    else if (f.type === 'date') v = v ? String(v).slice(0, 10) : null;
    else if (f.type === 'select') {
      const ok = f.options.some((o) => o.value === v);
      v = ok ? v : f.default ?? f.options[0]?.value;
    } else v = v == null ? '' : String(v);
    data[f.name] = v;
  }
  return data;
}

function validate(col, data, isCreate) {
  for (const f of col.fields) {
    if (!f.required) continue;
    if (!isCreate && !(f.name in data)) continue;
    if (data[f.name] === undefined || String(data[f.name]).trim() === '') return `${f.label} is required.`;
  }
  return null;
}

async function uniqueSlug(base, id) {
  let slug = slugify(base);
  let n = 1;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const rows = await query('SELECT id FROM blog_posts WHERE slug = ? AND id <> ? LIMIT 1', [slug, id || 0]);
    if (!rows.length) return slug;
    n++;
    slug = `${slugify(base)}-${n}`;
  }
}

router.get('/c/:name', async (req, res, next) => {
  try {
    const col = getCollection(req.params.name);
    if (!col) return res.status(404).json({ error: 'Unknown section' });
    const rows = await query(`SELECT * FROM \`${col.table}\` ORDER BY ${col.orderBy}`);
    res.json({ items: rows });
  } catch (err) {
    next(err);
  }
});

router.post('/c/:name', async (req, res, next) => {
  try {
    const col = getCollection(req.params.name);
    if (!col) return res.status(404).json({ error: 'Unknown section' });
    const data = cleanPayload(col, req.body || {});
    for (const f of col.fields) {
      if (f.readOnly || f.name in data) continue;
      if (f.default !== undefined) data[f.name] = f.default;
    }
    const error = validate(col, data, true);
    if (error) return res.status(400).json({ error });
    if (col.table === 'blog_posts') {
      data.slug = await uniqueSlug(data.slug || data.title);
      if (!data.published_at) data.published_at = new Date().toISOString().slice(0, 10);
    }
    const result = await query(`INSERT INTO \`${col.table}\` SET ?`, [data]);
    const [item] = await query(`SELECT * FROM \`${col.table}\` WHERE id = ?`, [result.insertId]);
    res.json({ item });
  } catch (err) {
    next(err);
  }
});

router.put('/c/:name/:id', async (req, res, next) => {
  try {
    const col = getCollection(req.params.name);
    if (!col) return res.status(404).json({ error: 'Unknown section' });
    const id = parseInt(req.params.id, 10);
    const data = cleanPayload(col, req.body || {});
    const error = validate(col, data, false);
    if (error) return res.status(400).json({ error });
    if (col.table === 'blog_posts' && ('slug' in data || 'title' in data)) {
      data.slug = await uniqueSlug(data.slug || data.title, id);
    }
    if (Object.keys(data).length) {
      await query(`UPDATE \`${col.table}\` SET ? WHERE id = ?`, [data, id]);
    }
    const [item] = await query(`SELECT * FROM \`${col.table}\` WHERE id = ?`, [id]);
    res.json({ item });
  } catch (err) {
    next(err);
  }
});

router.delete('/c/:name/:id', async (req, res, next) => {
  try {
    const col = getCollection(req.params.name);
    if (!col) return res.status(404).json({ error: 'Unknown section' });
    await query(`DELETE FROM \`${col.table}\` WHERE id = ?`, [parseInt(req.params.id, 10)]);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.get('/leads.csv', async (req, res, next) => {
  try {
    const rows = await query('SELECT * FROM leads ORDER BY created_at DESC');
    const cols = ['id', 'created_at', 'name', 'email', 'company', 'website', 'funding_stage', 'budget', 'source', 'status', 'message', 'notes'];
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const csv = [cols.join(','), ...rows.map((r) => cols.map((c) => esc(r[c])).join(','))].join('\n');
    res.set('Content-Type', 'text/csv; charset=utf-8');
    res.set('Content-Disposition', 'attachment; filename="castiel-leads.csv"');
    res.send(csv);
  } catch (err) {
    next(err);
  }
});

// ---------- Media (stored in MySQL so uploads survive redeploys) ----------
const MAX_MB = Number(process.env.UPLOAD_MAX_MB || 5);
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_MB * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ok = /^image\/(png|jpe?g|gif|webp|svg\+xml|avif|x-icon|vnd\.microsoft\.icon)$/.test(file.mimetype);
    cb(ok ? null : new Error('Only image files (PNG, JPG, WEBP, GIF, SVG, AVIF, ICO) can be uploaded.'), ok);
  },
});

router.post('/media', (req, res, next) => {
  upload.single('file')(req, res, async (err) => {
    if (err) {
      const msg = err.code === 'LIMIT_FILE_SIZE' ? `File is too large (max ${MAX_MB} MB).` : err.message;
      return res.status(400).json({ error: msg });
    }
    try {
      if (!req.file) return res.status(400).json({ error: 'No file received.' });
      const safeName = req.file.originalname.replace(/[^a-zA-Z0-9._-]+/g, '-').slice(-120) || 'image';
      const result = await query('INSERT INTO media (filename, mime_type, size_bytes, data) VALUES (?, ?, ?, ?)', [
        safeName, req.file.mimetype, req.file.size, req.file.buffer,
      ]);
      res.json({ item: { id: result.insertId, filename: safeName, url: `/media/${result.insertId}/${safeName}` } });
    } catch (e) {
      if (e.code === 'ER_NET_PACKET_TOO_LARGE') {
        return res.status(400).json({ error: 'The database rejected this file because it is too large. Try a smaller image.' });
      }
      next(e);
    }
  });
});

router.get('/media', async (req, res, next) => {
  try {
    const rows = await query('SELECT id, filename, mime_type, size_bytes, created_at FROM media ORDER BY id DESC');
    res.json({ items: rows.map((r) => ({ ...r, url: `/media/${r.id}/${r.filename}` })) });
  } catch (err) {
    next(err);
  }
});

router.delete('/media/:id', async (req, res, next) => {
  try {
    await query('DELETE FROM media WHERE id = ?', [parseInt(req.params.id, 10)]);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// ---------- Admin accounts ----------
router.get('/admins', async (req, res, next) => {
  try {
    const rows = await query('SELECT id, name, email, created_at, last_login_at FROM admins ORDER BY id');
    res.json({ items: rows });
  } catch (err) {
    next(err);
  }
});

router.post('/admins', async (req, res, next) => {
  try {
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Name and a valid email are required.' });
    if (password.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters.' });
    const dup = await query('SELECT id FROM admins WHERE LOWER(email) = ?', [email]);
    if (dup.length) return res.status(400).json({ error: 'An admin with that email already exists.' });
    const hash = await bcrypt.hash(password, 10);
    await query('INSERT INTO admins (name, email, password_hash) VALUES (?, ?, ?)', [name, email, hash]);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.delete('/admins/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (id === req.admin.id) return res.status(400).json({ error: "You can't delete your own account." });
    const [{ n }] = await query('SELECT COUNT(*) AS n FROM admins');
    if (Number(n) <= 1) return res.status(400).json({ error: 'At least one admin must remain.' });
    await query('DELETE FROM admins WHERE id = ?', [id]);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.put('/account', async (req, res, next) => {
  try {
    const { name, email, currentPassword, newPassword } = req.body || {};
    const [admin] = await query('SELECT * FROM admins WHERE id = ?', [req.admin.id]);
    if (!admin) return res.status(404).json({ error: 'Account not found.' });
    if (!(await bcrypt.compare(String(currentPassword || ''), admin.password_hash))) {
      return res.status(400).json({ error: 'Your current password is incorrect.' });
    }
    const updates = {};
    if (name && name.trim()) updates.name = name.trim().slice(0, 120);
    if (email && email.trim()) {
      const e = email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return res.status(400).json({ error: 'Enter a valid email.' });
      const dup = await query('SELECT id FROM admins WHERE LOWER(email) = ? AND id <> ?', [e, admin.id]);
      if (dup.length) return res.status(400).json({ error: 'That email is already used by another admin.' });
      updates.email = e;
    }
    if (newPassword) {
      if (String(newPassword).length < 8) return res.status(400).json({ error: 'New password must be at least 8 characters.' });
      updates.password_hash = await bcrypt.hash(String(newPassword), 10);
    }
    if (Object.keys(updates).length) await query('UPDATE admins SET ? WHERE id = ?', [updates, admin.id]);
    const [fresh] = await query('SELECT id, name, email FROM admins WHERE id = ?', [admin.id]);
    res.json({ ok: true, admin: fresh });
  } catch (err) {
    next(err);
  }
});

export default router;
