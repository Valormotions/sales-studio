import React, { useEffect, useState } from 'react';
import { useSite } from './SiteContext.jsx';
import { Icon, splitLines } from './ui.jsx';
import { api } from '../api.js';

const empty = { name: '', email: '', company: '', website: '', funding_stage: '', budget: '', message: '', company_fax: '' };

export default function BookModal() {
  const { s, bookOpen, closeBook, bookSource } = useSite();
  const [form, setForm] = useState(empty);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!bookOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && closeBook();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [bookOpen, closeBook]);

  useEffect(() => {
    if (bookOpen) {
      setStatus('idle');
      setError('');
    }
  }, [bookOpen]);

  if (!bookOpen) return null;
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setStatus('sending');
    setError('');
    try {
      await api('/api/leads', { method: 'POST', body: { ...form, source: bookSource } });
      setStatus('done');
      setForm(empty);
    } catch (err) {
      setError(err.message);
      setStatus('idle');
    }
  }

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label={s.book_title} onMouseDown={(e) => e.target === e.currentTarget && closeBook()}>
      <div className="modal__card">
        <button className="modal__close" onClick={closeBook} aria-label="Close">
          <Icon name="close" size={18} />
        </button>
        {status === 'done' ? (
          <div className="modal__done">
            <span className="modal__check"><Icon name="check" size={26} stroke={2.4} /></span>
            <h3>{s.book_title}</h3>
            <p>{s.book_success}</p>
            <button className="btn btn--dark" onClick={closeBook}>Close</button>
          </div>
        ) : (
          <form onSubmit={submit} className="form">
            <h3>{s.book_title}</h3>
            {s.book_subtitle && <p className="form__intro">{s.book_subtitle}</p>}
            <div className="form__row">
              <label>
                <span>Full name</span>
                <input value={form.name} onChange={set('name')} required autoComplete="name" />
              </label>
              <label>
                <span>Work email</span>
                <input type="email" value={form.email} onChange={set('email')} required autoComplete="email" />
              </label>
            </div>
            <div className="form__row">
              <label>
                <span>Company</span>
                <input value={form.company} onChange={set('company')} autoComplete="organization" />
              </label>
              <label>
                <span>Website</span>
                <input value={form.website} onChange={set('website')} placeholder="https://" />
              </label>
            </div>
            <div className="form__row">
              <label>
                <span>Funding stage</span>
                <select value={form.funding_stage} onChange={set('funding_stage')}>
                  <option value="">Select…</option>
                  {splitLines(s.book_stage_options).map((o) => <option key={o}>{o}</option>)}
                </select>
              </label>
              <label>
                <span>Monthly budget</span>
                <select value={form.budget} onChange={set('budget')}>
                  <option value="">Select…</option>
                  {splitLines(s.book_budget_options).map((o) => <option key={o}>{o}</option>)}
                </select>
              </label>
            </div>
            <label>
              <span>What do you want to sell, and to whom?</span>
              <textarea rows={3} value={form.message} onChange={set('message')} />
            </label>
            <input className="hp" tabIndex={-1} autoComplete="off" value={form.company_fax} onChange={set('company_fax')} aria-hidden="true" />
            {error && <p className="form__error">{error}</p>}
            <button className="btn btn--dark btn--block" disabled={status === 'sending'}>
              {status === 'sending' ? 'Sending…' : s.book_button_label || 'Send'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
