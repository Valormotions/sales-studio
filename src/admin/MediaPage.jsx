import React, { useEffect, useRef, useState } from 'react';
import { useAdmin } from './AdminApp.jsx';
import { AIcon, uploadFile } from './Fields.jsx';

export default function MediaPage() {
  const { call, notify } = useAdmin();
  const [items, setItems] = useState(null);
  const [busy, setBusy] = useState(false);
  const ref = useRef();

  const load = () => call('/api/admin/media').then((d) => setItems(d.items)).catch((e) => notify(e.message, 'err'));
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function onFiles(e) {
    const files = [...(e.target.files || [])];
    e.target.value = '';
    if (!files.length) return;
    setBusy(true);
    try {
      for (const f of files) await uploadFile(call, f);
      notify(`${files.length} file${files.length > 1 ? 's' : ''} uploaded`);
      load();
    } catch (err) {
      notify(err.message, 'err');
    } finally {
      setBusy(false);
    }
  }

  async function remove(m) {
    if (!window.confirm('Delete this image? Anything using it will show a broken image.')) return;
    try {
      await call(`/api/admin/media/${m.id}`, { method: 'DELETE' });
      load();
    } catch (e) {
      notify(e.message, 'err');
    }
  }

  function copy(url) {
    const full = `${window.location.origin}${url}`;
    navigator.clipboard?.writeText(full).then(() => notify('Link copied'), () => notify(full));
  }

  return (
    <div className="a-page">
      <div className="a-page__head">
        <div>
          <h1>Media library</h1>
          <p className="a-muted">Uploads are stored in the database, so they survive redeploys. Max 5 MB per image.</p>
        </div>
        <button className="a-btn a-btn--dark" onClick={() => ref.current.click()} disabled={busy}>
          <AIcon name="upload" size={14} /> {busy ? 'Uploading…' : 'Upload images'}
        </button>
        <input ref={ref} type="file" accept="image/*" multiple hidden onChange={onFiles} />
      </div>
      <div className="a-card">
        {!items && <p className="a-muted">Loading…</p>}
        {items && !items.length && <p className="a-muted">No uploads yet.</p>}
        <div className="a-media-grid">
          {items?.map((m) => (
            <div key={m.id} className="a-media-tile">
              <img src={m.url} alt={m.filename} />
              <span>{m.filename}</span>
              <small>{Math.round(m.size_bytes / 1024)} KB</small>
              <div className="a-media-tile__btns">
                <button className="a-icon-btn" title="Copy link" onClick={() => copy(m.url)}><AIcon name="copy" size={14} /></button>
                <button className="a-icon-btn" title="Delete" onClick={() => remove(m)}><AIcon name="trash" size={14} /></button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
