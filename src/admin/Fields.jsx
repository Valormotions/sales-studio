import React, { useEffect, useRef, useState } from 'react';
import { useAdmin } from './AdminApp.jsx';

const icons = {
  home: <path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z" />,
  doc: <><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4M9 12h6M9 16h6" /></>,
  list: <path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" />,
  inbox: <><path d="M3 13h5l1.5 3h5L16 13h5" /><path d="M5 5h14l2 8v6H3v-6z" /></>,
  image: <><rect x="3" y="4" width="18" height="16" rx="3" /><circle cx="9" cy="10" r="2" /><path d="m21 16-5-5-9 9" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4.5 4.2-7 8-7s7 2.5 8 7" /></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  upload: <path d="M12 16V4M6 10l6-6 6 6M4 20h16" />,
  trash: <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />,
  copy: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" /></>,
  close: <path d="M6 6l12 12M18 6 6 18" />,
};

export function AIcon({ name, size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {icons[name]}
    </svg>
  );
}

export function MediaPicker({ onPick, onClose }) {
  const { call, notify } = useAdmin();
  const [items, setItems] = useState(null);
  useEffect(() => {
    call('/api/admin/media').then((d) => setItems(d.items)).catch((e) => notify(e.message, 'err'));
  }, [call, notify]);
  return (
    <div className="a-modal" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="a-modal__card a-modal__card--wide">
        <div className="a-modal__head">
          <h2>Media library</h2>
          <button className="a-icon-btn" onClick={onClose}><AIcon name="close" /></button>
        </div>
        {!items && <p className="a-muted">Loading…</p>}
        {items && !items.length && <p className="a-muted">No uploads yet. Use the Upload button to add one.</p>}
        <div className="a-media-grid">
          {items?.map((m) => (
            <button key={m.id} className="a-media-tile" onClick={() => onPick(m.url)} type="button">
              <img src={m.url} alt={m.filename} />
              <span>{m.filename}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export async function uploadFile(call, file) {
  const fd = new FormData();
  fd.append('file', file);
  const d = await call('/api/admin/media', { method: 'POST', body: fd });
  return d.item.url;
}

function ImageInput({ value, onChange }) {
  const { call, notify } = useAdmin();
  const [busy, setBusy] = useState(false);
  const [picker, setPicker] = useState(false);
  const ref = useRef();

  async function onFile(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    try {
      onChange(await uploadFile(call, file));
      notify('Image uploaded');
    } catch (err) {
      notify(err.message, 'err');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="a-image">
      <div className="a-image__preview">{value ? <img src={value} alt="" /> : <span>No image</span>}</div>
      <div className="a-image__controls">
        <input value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder="https://… or upload" />
        <div className="a-image__btns">
          <button type="button" className="a-btn a-btn--sm a-btn--dark" onClick={() => ref.current.click()} disabled={busy}>
            <AIcon name="upload" size={14} /> {busy ? 'Uploading…' : 'Upload'}
          </button>
          <button type="button" className="a-btn a-btn--sm a-btn--outline" onClick={() => setPicker(true)}>Library</button>
          {value && <button type="button" className="a-btn a-btn--sm a-btn--ghost" onClick={() => onChange('')}>Remove</button>}
        </div>
        <input ref={ref} type="file" accept="image/*" hidden onChange={onFile} />
      </div>
      {picker && <MediaPicker onClose={() => setPicker(false)} onPick={(url) => { onChange(url); setPicker(false); }} />}
    </div>
  );
}

function ImageListInput({ value, onChange }) {
  const { call, notify } = useAdmin();
  const [busy, setBusy] = useState(false);
  const ref = useRef();
  const list = String(value || '').split('\n').map((s) => s.trim()).filter(Boolean);
  const setList = (l) => onChange(l.join('\n'));

  async function onFile(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    try {
      setList([...list, await uploadFile(call, file)]);
    } catch (err) {
      notify(err.message, 'err');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="a-imagelist">
      <div className="a-imagelist__thumbs">
        {list.map((u, i) => (
          <div key={i} className="a-imagelist__thumb">
            <img src={u} alt="" />
            <button type="button" onClick={() => setList(list.filter((_, j) => j !== i))} aria-label="Remove"><AIcon name="close" size={12} /></button>
          </div>
        ))}
        <button type="button" className="a-imagelist__add" onClick={() => ref.current.click()} disabled={busy}>
          {busy ? '…' : '+'}
        </button>
      </div>
      <textarea rows={3} value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder="One image URL per line" />
      <input ref={ref} type="file" accept="image/*" hidden onChange={onFile} />
    </div>
  );
}

export function Field({ field, value, onChange }) {
  const { type } = field;
  let input;
  if (field.readOnly) {
    input = <div className="a-readonly">{value ? String(value) : '—'}</div>;
  } else if (type === 'textarea') {
    input = <textarea rows={field.rows || 3} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />;
  } else if (type === 'image') {
    input = <ImageInput value={value} onChange={onChange} />;
  } else if (type === 'imagelist') {
    input = <ImageListInput value={value} onChange={onChange} />;
  } else if (type === 'color') {
    const safe = /^#[0-9a-f]{6}$/i.test(value || '') ? value : '#000000';
    input = (
      <div className="a-color">
        <input type="color" value={safe} onChange={(e) => onChange(e.target.value.toUpperCase())} />
        <input value={value ?? ''} onChange={(e) => onChange(e.target.value)} placeholder="#000000" />
      </div>
    );
  } else if (type === 'boolean') {
    input = (
      <label className="a-switch">
        <input type="checkbox" checked={!!Number(value)} onChange={(e) => onChange(e.target.checked ? 1 : 0)} />
        <span />
        <em>{Number(value) ? 'Yes' : 'No'}</em>
      </label>
    );
  } else if (type === 'select') {
    input = (
      <select value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
        {field.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    );
  } else if (type === 'number') {
    input = <input type="number" value={value ?? ''} onChange={(e) => onChange(e.target.value)} />;
  } else if (type === 'date') {
    input = <input type="date" value={value ? String(value).slice(0, 10) : ''} onChange={(e) => onChange(e.target.value)} />;
  } else {
    input = <input value={value ?? ''} onChange={(e) => onChange(e.target.value)} />;
  }
  return (
    <div className={`a-field ${['textarea', 'image', 'imagelist'].includes(type) ? 'a-field--wide' : ''}`}>
      <span>
        {field.label}
        {field.required && <b> *</b>}
      </span>
      {input}
      {field.help && <small>{field.help}</small>}
    </div>
  );
}
