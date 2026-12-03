import React, { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useAdmin } from './AdminApp.jsx';
import { Field, AIcon } from './Fields.jsx';

function Cell({ field, value }) {
  if (!field) return <>{String(value ?? '')}</>;
  if (field.type === 'image') return value ? <img className="a-thumb" src={value} alt="" /> : <span className="a-muted">—</span>;
  if (field.type === 'boolean') return <span className={`a-dot ${Number(value) ? 'is-on' : ''}`}>{Number(value) ? 'Yes' : 'No'}</span>;
  if (field.name === 'status') return <span className={`a-status a-status--${value}`}>{value}</span>;
  if (field.type === 'select') return <>{field.options.find((o) => o.value === value)?.label || value}</>;
  if (field.type === 'date' || field.type === 'datetime') return <>{value ? String(value).slice(0, field.type === 'date' ? 10 : 16) : '—'}</>;
  const s = String(value ?? '').replace(/\n/g, ' ');
  return <>{s.length > 60 ? `${s.slice(0, 60)}…` : s || <span className="a-muted">—</span>}</>;
}

function Editor({ col, item, onClose, onSaved }) {
  const { call, notify } = useAdmin();
  const isNew = !item.id;
  const [values, setValues] = useState(() => {
    const v = { ...item };
    if (isNew) for (const f of col.fields) if (v[f.name] === undefined && f.default !== undefined) v[f.name] = f.default;
    return v;
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const body = {};
      for (const f of col.fields) if (!f.readOnly && f.name in values) body[f.name] = values[f.name];
      const d = isNew
        ? await call(`/api/admin/c/${col.key}`, { method: 'POST', body })
        : await call(`/api/admin/c/${col.key}/${item.id}`, { method: 'PUT', body });
      notify(isNew ? `${col.singular} added` : 'Saved — changes are live');
      onSaved(d.item);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="a-modal" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="a-modal__card a-modal__card--drawer" onSubmit={save}>
        <div className="a-modal__head">
          <h2>{isNew ? `New ${col.singular.toLowerCase()}` : `Edit ${col.singular.toLowerCase()}`}</h2>
          <button type="button" className="a-icon-btn" onClick={onClose}><AIcon name="close" /></button>
        </div>
        <div className="a-form-grid a-form-grid--drawer">
          {col.fields.map((f) => (
            <Field key={f.name} field={f} value={values[f.name]} onChange={(v) => setValues((s) => ({ ...s, [f.name]: v }))} />
          ))}
        </div>
        {error && <p className="a-error">{error}</p>}
        <div className="a-modal__foot">
          <button type="button" className="a-btn a-btn--ghost" onClick={onClose}>Cancel</button>
          <button className="a-btn a-btn--dark" disabled={saving}>{saving ? 'Saving…' : isNew ? 'Add' : 'Save'}</button>
        </div>
      </form>
    </div>
  );
}

export default function CollectionPage() {
  const { name } = useParams();
  const { schema, call, notify } = useAdmin();
  const col = useMemo(() => (schema.collections[name] ? { key: name, ...schema.collections[name] } : null), [schema, name]);
  const [items, setItems] = useState(null);
  const [editing, setEditing] = useState(null);
  const [filter, setFilter] = useState('');

  const load = () =>
    call(`/api/admin/c/${name}`).then((d) => setItems(d.items)).catch((e) => notify(e.message, 'err'));

  useEffect(() => {
    setItems(null);
    setFilter('');
    if (col) load();
  }, [name]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!col) return <div className="a-page"><p>Unknown section.</p></div>;

  const fieldsByName = Object.fromEntries(col.fields.map((f) => [f.name, f]));
  const columns = col.listColumns.map((c) => fieldsByName[c] || { name: c, label: c === 'created_at' ? 'Received' : c, type: c === 'created_at' ? 'datetime' : 'text' });

  async function remove(item) {
    if (!window.confirm(`Delete this ${col.singular.toLowerCase()}? This cannot be undone.`)) return;
    try {
      await call(`/api/admin/c/${name}/${item.id}`, { method: 'DELETE' });
      notify('Deleted');
      load();
    } catch (e) {
      notify(e.message, 'err');
    }
  }

  async function downloadCsv() {
    try {
      const res = await call('/api/admin/leads.csv', { raw: true });
      const blob = await res.blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'castiel-leads.csv';
      a.click();
      URL.revokeObjectURL(a.href);
    } catch (e) {
      notify(e.message, 'err');
    }
  }

  const q = filter.trim().toLowerCase();
  const shown = (items || []).filter((it) => !q || col.listColumns.some((c) => String(it[c] ?? '').toLowerCase().includes(q)));

  return (
    <div className="a-page">
      <div className="a-page__head">
        <div>
          <h1>{col.label}</h1>
          {col.description && <p className="a-muted">{col.description}</p>}
        </div>
        <div className="a-page__actions">
          {name === 'leads' && <button className="a-btn a-btn--outline" onClick={downloadCsv}>Export CSV</button>}
          {col.allowCreate !== false && (
            <button className="a-btn a-btn--dark" onClick={() => setEditing({})}>+ Add {col.singular.toLowerCase()}</button>
          )}
        </div>
      </div>
      <div className="a-card">
        <input className="a-search" placeholder="Search…" value={filter} onChange={(e) => setFilter(e.target.value)} />
        {!items ? (
          <p className="a-muted">Loading…</p>
        ) : !shown.length ? (
          <p className="a-muted">Nothing here yet.</p>
        ) : (
          <div className="a-table-wrap">
            <table className="a-table a-table--click">
              <thead>
                <tr>
                  {columns.map((c) => <th key={c.name}>{c.label}</th>)}
                  <th />
                </tr>
              </thead>
              <tbody>
                {shown.map((it) => (
                  <tr key={it.id} onClick={() => setEditing(it)}>
                    {columns.map((c) => <td key={c.name}><Cell field={c} value={it[c.name]} /></td>)}
                    <td className="a-table__actions" onClick={(e) => e.stopPropagation()}>
                      <button className="a-icon-btn" title="Delete" onClick={() => remove(it)}><AIcon name="trash" size={15} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {editing && (
        <Editor
          col={col}
          item={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}
    </div>
  );
}
