import React, { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useAdmin } from './AdminApp.jsx';
import { Field } from './Fields.jsx';

export default function SettingsPage() {
  const { group } = useParams();
  const { call, notify, schema } = useAdmin();
  const [rows, setRows] = useState(null);
  const [values, setValues] = useState({});
  const [original, setOriginal] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setRows(null);
    call('/api/admin/settings')
      .then((d) => {
        const mine = d.settings.filter((r) => r.group_key === group);
        const v = Object.fromEntries(mine.map((r) => [r.setting_key, r.setting_value ?? '']));
        setRows(mine);
        setValues(v);
        setOriginal(v);
      })
      .catch((e) => notify(e.message, 'err'));
  }, [group, call, notify]);

  const groupLabel = schema.settingGroups.find((g) => g.key === group)?.label || group;
  const dirty = useMemo(() => Object.keys(values).filter((k) => values[k] !== original[k]), [values, original]);

  async function save() {
    setSaving(true);
    try {
      const payload = Object.fromEntries(dirty.map((k) => [k, values[k]]));
      await call('/api/admin/settings', { method: 'PUT', body: { values: payload } });
      setOriginal(values);
      notify('Saved — changes are live on the website');
    } catch (e) {
      notify(e.message, 'err');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="a-page">
      <div className="a-page__head">
        <div>
          <h1>{groupLabel}</h1>
          <p className="a-muted">Edit the text, images and links for this part of the page. Press Enter in multi-line fields for a line break.</p>
        </div>
        <a className="a-btn a-btn--outline" href="/" target="_blank" rel="noreferrer">Preview ↗</a>
      </div>
      {!rows ? (
        <p className="a-muted">Loading…</p>
      ) : !rows.length ? (
        <p className="a-muted">No settings in this group.</p>
      ) : (
        <div className="a-card a-form-grid">
          {rows.map((r) => (
            <Field
              key={r.setting_key}
              field={{ name: r.setting_key, label: r.label || r.setting_key, type: r.field_type, help: r.help_text }}
              value={values[r.setting_key]}
              onChange={(v) => setValues((s) => ({ ...s, [r.setting_key]: v }))}
            />
          ))}
        </div>
      )}
      <div className={`a-savebar ${dirty.length ? 'is-dirty' : ''}`}>
        <span>{dirty.length ? `${dirty.length} unsaved change${dirty.length > 1 ? 's' : ''}` : 'All changes saved'}</span>
        <div className="a-savebar__btns">
          {dirty.length > 0 && <button className="a-btn a-btn--ghost" onClick={() => setValues(original)}>Discard</button>}
          <button className="a-btn a-btn--dark" onClick={save} disabled={!dirty.length || saving}>{saving ? 'Saving…' : 'Save changes'}</button>
        </div>
      </div>
    </div>
  );
}
