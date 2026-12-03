import React, { useEffect, useState } from 'react';
import { useAdmin } from './AdminApp.jsx';
import { AIcon } from './Fields.jsx';

export default function AccountPage() {
  const { admin, setAdmin, call, notify } = useAdmin();
  const [form, setForm] = useState({ name: admin.name, email: admin.email, currentPassword: '', newPassword: '' });
  const [admins, setAdmins] = useState([]);
  const [nw, setNw] = useState({ name: '', email: '', password: '' });

  const loadAdmins = () => call('/api/admin/admins').then((d) => setAdmins(d.items)).catch((e) => notify(e.message, 'err'));
  useEffect(() => { loadAdmins(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function saveAccount(e) {
    e.preventDefault();
    try {
      const d = await call('/api/admin/account', { method: 'PUT', body: form });
      setAdmin(d.admin);
      setForm((f) => ({ ...f, currentPassword: '', newPassword: '' }));
      notify('Account updated');
      loadAdmins();
    } catch (err) {
      notify(err.message, 'err');
    }
  }

  async function addAdmin(e) {
    e.preventDefault();
    try {
      await call('/api/admin/admins', { method: 'POST', body: nw });
      setNw({ name: '', email: '', password: '' });
      notify('Admin added');
      loadAdmins();
    } catch (err) {
      notify(err.message, 'err');
    }
  }

  async function removeAdmin(a) {
    if (!window.confirm(`Remove ${a.email}?`)) return;
    try {
      await call(`/api/admin/admins/${a.id}`, { method: 'DELETE' });
      loadAdmins();
    } catch (err) {
      notify(err.message, 'err');
    }
  }

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const setN = (k) => (e) => setNw((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className="a-page">
      <div className="a-page__head">
        <div>
          <h1>Account & admins</h1>
          <p className="a-muted">Change your login details and manage who can edit the website.</p>
        </div>
      </div>

      <form className="a-card a-form-grid" onSubmit={saveAccount}>
        <h2 className="a-form-grid__title">Your account</h2>
        <label className="a-field"><span>Name</span><input value={form.name} onChange={set('name')} /></label>
        <label className="a-field"><span>Email</span><input type="email" value={form.email} onChange={set('email')} /></label>
        <label className="a-field"><span>New password (optional)</span><input type="password" value={form.newPassword} onChange={set('newPassword')} autoComplete="new-password" placeholder="At least 8 characters" /></label>
        <label className="a-field"><span>Current password <b>*</b></span><input type="password" value={form.currentPassword} onChange={set('currentPassword')} required autoComplete="current-password" /><small>Required to save any change.</small></label>
        <div className="a-form-grid__foot"><button className="a-btn a-btn--dark">Update account</button></div>
      </form>

      <div className="a-card">
        <h2 className="a-form-grid__title">Admins</h2>
        <table className="a-table">
          <thead><tr><th>Name</th><th>Email</th><th>Last login</th><th /></tr></thead>
          <tbody>
            {admins.map((a) => (
              <tr key={a.id}>
                <td>{a.name}</td>
                <td>{a.email}</td>
                <td>{a.last_login_at ? String(a.last_login_at).slice(0, 16) : '—'}</td>
                <td className="a-table__actions">
                  {a.id !== admin.id && (
                    <button className="a-icon-btn" title="Remove" onClick={() => removeAdmin(a)}><AIcon name="trash" size={15} /></button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <form className="a-form-grid a-form-grid--inline" onSubmit={addAdmin}>
          <label className="a-field"><span>Name</span><input value={nw.name} onChange={setN('name')} required /></label>
          <label className="a-field"><span>Email</span><input type="email" value={nw.email} onChange={setN('email')} required /></label>
          <label className="a-field"><span>Password</span><input type="password" value={nw.password} onChange={setN('password')} required minLength={8} autoComplete="new-password" /></label>
          <div className="a-form-grid__foot"><button className="a-btn a-btn--outline">+ Add admin</button></div>
        </form>
      </div>
    </div>
  );
}
