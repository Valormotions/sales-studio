import mysql from 'mysql2/promise';

let pool = null;

export function getPool() {
  if (pool) return pool;

  const common = {
    waitForConnections: true,
    connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 5),
    queueLimit: 0,
    charset: 'utf8mb4',
    dateStrings: true,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10000,
  };

  if (process.env.DATABASE_URL) {
    pool = mysql.createPool({ uri: process.env.DATABASE_URL, ...common });
  } else {
    pool = mysql.createPool({
      // Hostinger: Node.js apps must use 127.0.0.1 (not "localhost")
      host: process.env.DB_HOST || '127.0.0.1',
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      ...common,
    });
  }
  return pool;
}

export async function query(sql, params = []) {
  const [rows] = await getPool().query(sql, params);
  return rows;
}

export async function ping() {
  try {
    await getPool().query('SELECT 1');
    return { ok: true };
  } catch (err) {
    return { ok: false, code: err.code, message: err.message };
  }
}
