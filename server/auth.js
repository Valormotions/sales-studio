import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';

// Use JWT_SECRET when set. Otherwise derive a stable secret from the DB credentials,
// so admins stay logged in when Hostinger restarts an idle app.
function secret() {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  return crypto
    .createHash('sha256')
    .update(`castiel:${process.env.DB_PASSWORD || ''}:${process.env.DB_NAME || ''}:${process.env.DATABASE_URL || ''}`)
    .digest('hex');
}

export function signToken(admin) {
  return jwt.sign({ id: admin.id, email: admin.email }, secret(), { expiresIn: '7d' });
}

export function requireAdmin(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Please log in.' });
  try {
    req.admin = jwt.verify(token, secret());
    next();
  } catch {
    res.status(401).json({ error: 'Your session expired. Please log in again.' });
  }
}
