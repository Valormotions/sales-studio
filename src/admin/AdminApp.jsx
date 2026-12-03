import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { NavLink, Navigate, Route, Routes, useNavigate, Link } from 'react-router-dom';
import { api, tokenStore } from '../api.js';
import SettingsPage from './SettingsPage.jsx';
import CollectionPage from './CollectionPage.jsx';
import MediaPage from './MediaPage.jsx';
import AccountPage from './AccountPage.jsx';
import { AIcon } from './Fields.jsx';
import './admin.css';

const AdminCtx = createContext(null);
export const useAdmin = () => useContext(AdminCtx);

function useFont() {
  useEffect(() => {
    if (document.getElementById('admin-font')) return;
    const l = document.createElement('link');
    l.id = 'admin-font';
    l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&display=swap';
    document.head.appendChild(l);
    document.title = 'Admin — Castiel';
  }, []);
}

function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const d = await api('/api/admin/login', { method: 'POST', body: { email, password } });
      tokenStore.set(d.token);
      onLogin(d.admin);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="a-login">
      <form className="a-login__card" onSubmit={submit}>
        <img src="/brand/castiel-logo.svg" alt="Castiel" className="a-login__logo" />
        <h1>Admin sign in</h1>
        <p className="a-muted">Manage everything on the website from here.</p>
        <label className="a-field">
          <span>Email</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus autoComplete="username" />
        </label>
        <label className="a-field">
          <span>Password</span>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
        </label>
        {error && <p className="a-error">{error}</p>}
        <button className="a-btn a-btn--dark a-btn--block" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </div>
  );
}

function Dashboard() {
  const { schema } = useAdmin();
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    api('/api/admin/dashboard', { auth: true }).then(setD).catch((e) => setErr(e.message));
  }, []);
  return (
    <div className="a-page">
      <div className="a-page__head">
        <div>
          <h1>Dashboard</h1>
          <p className="a-muted">Everything on the public website is edited from the menu on the left.</p>
        </div>
        <a className="a-btn a-btn--outline" href="/" target="_blank" rel="noreferrer">View website ↗</a>
      </div>
      {err && <p className="a-error">{err}</p>}
      {d && (
        <>
          <div className="a-stats">
            <div className="a-stat a-stat--mint"><span>New leads</span><strong>{d.leads.fresh}</strong></div>
            <div className="a-stat a-stat--yellow"><span>Leads this week</span><strong>{d.leads.week}</strong></div>
            <div className="a-stat a-stat--orange"><span>Total leads</span><strong>{d.leads.total}</strong></div>
            <div className="a-stat"><span>Blog posts</span><strong>{d.posts}</strong></div>
          </div>
          <div className="a-card">
            <div className="a-card__head">
              <h2>Latest leads</h2>
              <Link to="/remote/c/leads" className="a-link">See all →</Link>
            </div>
            {d.recent.length === 0 ? (
              <p className="a-muted">No leads yet.</p>
            ) : (
              <table className="a-table">
                <thead><tr><th>Name</th><th>Email</th><th>Company</th><th>Source</th><th>Status</th><th>Received</th></tr></thead>
                <tbody>
                  {d.recent.map((l) => (
                    <tr key={l.id}>
                      <td>{l.name || '—'}</td><td>{l.email}</td><td>{l.company || '—'}</td>
                      <td>{l.source}</td><td><span className={`a-status a-status--${l.status}`}>{l.status}</span></td>
                      <td>{String(l.created_at).slice(0, 16)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          <div className="a-quick">
            {schema?.settingGroups.slice(0, 4).map((g) => (
              <Link key={g.key} to={`/remote/content/${g.key}`} className="a-quick__item">Edit {g.label} →</Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function Shell() {
  const { admin, schema, logout } = useAdmin();
  const [menu, setMenu] = useState(false);
  const close = () => setMenu(false);
  const cols = schema ? Object.entries(schema.collections) : [];
  return (
    <div className="a-shell">
      <aside className={`a-side ${menu ? 'is-open' : ''}`}>
        <Link to="/remote" className="a-side__logo" onClick={close}>
          <img src="/brand/castiel-logo.svg" alt="Castiel" />
          <span>Admin</span>
        </Link>
        <nav>
          <NavLink end to="/remote" onClick={close}><AIcon name="home" /> Dashboard</NavLink>
          <p className="a-side__label">Page content</p>
          {schema?.settingGroups.map((g) => (
            <NavLink key={g.key} to={`/remote/content/${g.key}`} onClick={close}><AIcon name="doc" /> {g.label}</NavLink>
          ))}
          <p className="a-side__label">Lists</p>
          {cols.map(([key, c]) => (
            <NavLink key={key} to={`/remote/c/${key}`} onClick={close}>
              <AIcon name={key === 'leads' ? 'inbox' : 'list'} /> {c.label}
            </NavLink>
          ))}
          <p className="a-side__label">System</p>
          <NavLink to="/remote/media" onClick={close}><AIcon name="image" /> Media library</NavLink>
          <NavLink to="/remote/account" onClick={close}><AIcon name="user" /> Account & admins</NavLink>
        </nav>
        <div className="a-side__foot">
          <span title={admin?.email}>{admin?.name}</span>
          <button className="a-link" onClick={logout}>Log out</button>
        </div>
      </aside>
      <div className="a-main">
        <div className="a-topbar">
          <button className="a-burger" onClick={() => setMenu((m) => !m)} aria-label="Menu"><AIcon name="menu" /></button>
          <img src="/brand/castiel-logo.svg" alt="Castiel" height="24" />
        </div>
        {!schema ? (
          <p className="a-page a-muted">Loading…</p>
        ) : (
          <Routes>
            <Route index element={<Dashboard />} />
            <Route path="content/:group" element={<SettingsPage />} />
            <Route path="c/:name" element={<CollectionPage />} />
            <Route path="media" element={<MediaPage />} />
            <Route path="account" element={<AccountPage />} />
            <Route path="*" element={<Navigate to="/remote" replace />} />
          </Routes>
        )}
      </div>
    </div>
  );
}

export default function AdminApp() {
  useFont();
  const navigate = useNavigate();
  const [admin, setAdmin] = useState(null);
  const [schema, setSchema] = useState(null);
  const [checking, setChecking] = useState(!!tokenStore.get());
  const [toast, setToast] = useState(null);

  const logout = useCallback(() => {
    tokenStore.clear();
    setAdmin(null);
    setSchema(null);
    navigate('/remote');
  }, [navigate]);

  const notify = useCallback((msg, type = 'ok') => {
    setToast({ msg, type, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (!tokenStore.get()) return;
    api('/api/admin/me', { auth: true })
      .then((d) => setAdmin(d.admin))
      .catch(() => tokenStore.clear())
      .finally(() => setChecking(false));
  }, []);

  useEffect(() => {
    if (!admin) return;
    api('/api/admin/schema', { auth: true })
      .then(setSchema)
      .catch((e) => (e.status === 401 ? logout() : notify(e.message, 'err')));
  }, [admin, logout, notify]);

  // Wrap api so an expired session sends you back to login.
  const call = useCallback(
    async (path, opts = {}) => {
      try {
        return await api(path, { ...opts, auth: true });
      } catch (e) {
        if (e.status === 401) logout();
        throw e;
      }
    },
    [logout]
  );

  if (checking) return <div className="admin-loading">Loading…</div>;

  return (
    <AdminCtx.Provider value={{ admin, setAdmin, schema, logout, notify, call }}>
      <div className="admin">
        {admin ? <Shell /> : <Login onLogin={setAdmin} />}
        {toast && <div key={toast.id} className={`a-toast a-toast--${toast.type}`}>{toast.msg}</div>}
      </div>
    </AdminCtx.Provider>
  );
}
