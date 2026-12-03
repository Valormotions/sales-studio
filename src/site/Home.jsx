import React, { useState } from 'react';
import { useSite } from './SiteContext.jsx';
import { Lines, SmartLink, Icon, formatDate } from './ui.jsx';
import FeatureVisual from './FeatureVisual.jsx';
import { api } from '../api.js';

function HeroChat() {
  const { s } = useSite();
  const [step, setStep] = useState('message');
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function send(e) {
    e.preventDefault();
    setError('');
    if (step === 'message') {
      if (!message.trim()) return setError('Tell us a little about what you sell.');
      return setStep('email');
    }
    setBusy(true);
    try {
      await api('/api/leads', { method: 'POST', body: { email, message, source: 'hero_chat' } });
      setStep('done');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="chat" onSubmit={send}>
      <div className="chat__avatars">
        {[s.hero_avatar_1, s.hero_avatar_2].filter(Boolean).map((src, i) => (
          <img key={i} src={src} alt="" />
        ))}
      </div>
      {step === 'done' ? (
        <p className="chat__done">
          <span className="chat__done-icon"><Icon name="check" size={14} stroke={2.6} /></span>
          {s.hero_chat_success}
        </p>
      ) : step === 'email' ? (
        <div className="chat__body">
          <p className="chat__echo">“{message}”</p>
          <label className="chat__label">{s.hero_chat_email_prompt}</label>
          <input
            className="chat__input chat__input--line"
            type="email"
            required
            autoFocus
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
      ) : (
        <textarea
          className="chat__input"
          rows={2}
          placeholder={s.hero_chat_placeholder}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              send(e);
            }
          }}
        />
      )}
      {error && <p className="chat__error">{error}</p>}
      {step !== 'done' && (
        <div className="chat__bar">
          <div className="chat__tools">
            <span className="icon-btn" aria-hidden="true"><Icon name="plus" size={14} /></span>
            <span className="icon-btn" aria-hidden="true"><Icon name="globe" size={14} /></span>
          </div>
          <div className="chat__tools">
            <span className="pill-outline"><Icon name="wave" size={13} /> {s.hero_chat_button}</span>
            <button className="send-btn" aria-label="Send" disabled={busy}>
              <Icon name="up" size={15} stroke={2.2} />
            </button>
          </div>
        </div>
      )}
    </form>
  );
}

function Hero() {
  const { s } = useSite();
  return (
    <section className="hero">
      <div className="container">
        <div className="hero__copy">
          {s.hero_badge_text && (
            <p className="hero__badge">
              <span className="hero__badge-icon">{s.hero_badge_icon || '★'}</span>
              {s.hero_badge_text}
            </p>
          )}
          <h1 className="h-display">
            <Lines text={s.hero_title} />
          </h1>
          {s.hero_subtitle && <p className="hero__sub">{s.hero_subtitle}</p>}
          <div className="hero__ctas">
            {s.hero_primary_label && (
              <SmartLink href={s.hero_primary_url} className="btn btn--dark">
                {s.hero_primary_label}
              </SmartLink>
            )}
            {s.hero_secondary_label && (
              <SmartLink href={s.hero_secondary_url} className="btn btn--outline">
                {s.hero_secondary_label}
              </SmartLink>
            )}
          </div>
        </div>

        <div className="hero__canvas" style={{ backgroundImage: s.hero_image_url ? `url("${s.hero_image_url}")` : undefined }}>
          {s.hero_panel_label && (
            <div className="hero__panel-label">
              <span className="hero__panel-icon"><Icon name="bolt" size={14} /></span>
              {s.hero_panel_label}
            </div>
          )}
          <div className="hero__chat-wrap">
            <HeroChat />
            {(s.hero_caption_text || s.hero_caption_link_label) && (
              <p className="hero__caption">
                {s.hero_caption_text}{' '}
                {s.hero_caption_link_label && (
                  <SmartLink href={s.hero_caption_link_url} source="hero_chat">
                    {s.hero_caption_link_label}
                  </SmartLink>
                )}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function Logos() {
  const { data } = useSite();
  if (!data.logos.length) return null;
  return (
    <section className="logos container" aria-label="Clients">
      {data.logos.map((l) => {
        const img = <img src={l.logo_url} alt={l.name} loading="lazy" />;
        return l.website_url ? (
          <a key={l.id} href={l.website_url} target="_blank" rel="noopener noreferrer">{img}</a>
        ) : (
          <span key={l.id}>{img}</span>
        );
      })}
    </section>
  );
}

function Features() {
  const { s, data } = useSite();
  return (
    <section className="features" id="how-it-works">
      <div className="container">
        <div className="section-head">
          {s.features_eyebrow && <span className="eyebrow">{s.features_eyebrow}</span>}
          <h2 className="h-section"><Lines text={s.features_title} /></h2>
        </div>
        <div className="panels">
          {data.features.map((f) => (
            <article
              key={f.id}
              id={f.anchor_id || undefined}
              className={`panel ${f.layout === 'visual_right' ? 'panel--flip' : ''}`}
            >
              <div className="panel__visual">
                <FeatureVisual f={f} />
              </div>
              <div className="panel__text">
                {f.step_label && <span className="step-tag">{f.step_label}</span>}
                <h3 className="h-panel"><Lines text={f.title} /></h3>
                {f.body && <p>{f.body}</p>}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Results() {
  const { s, data } = useSite();
  return (
    <section className="results" id="results">
      <div className="container results__grid">
        <div>
          <h2 className="h-sub"><Lines text={s.results_title} /></h2>
          {s.results_badge_text && (
            <p className="dark-badge">
              <span className="dark-badge__icon"><Icon name="check" size={11} stroke={3} /></span>
              {s.results_badge_text}
            </p>
          )}
          <ul className="stat-list">
            {data.stats.map((st) => (
              <li key={st.id}>
                <span className="stat-icon" style={{ background: st.tint_fill, color: st.tint_stroke, borderColor: st.tint_stroke }}>
                  <Icon name={st.icon} size={15} />
                </span>
                <div>
                  <strong>{st.value}</strong>
                  <span>{st.label}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="results__photo" style={{ backgroundImage: s.results_image_url ? `url("${s.results_image_url}")` : undefined }}>
          {s.results_card_value && (
            <div className="float-card">
              <small>{s.results_card_label}</small>
              <strong>{s.results_card_value}</strong>
              <span>{s.results_card_text}</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function PostCard({ p, readLabel }) {
  return (
    <SmartLink href={`/blog/${p.slug}`} className="post-card">
      <div className="post-card__img" style={{ backgroundImage: p.image_url ? `url("${p.image_url}")` : undefined }} />
      <p className="post-card__meta">
        {formatDate(p.published_at)} {p.read_time && <>· {p.read_time}</>}
      </p>
      <h3>{p.title}</h3>
      <span className="post-card__more">
        {readLabel || 'Read Story'} <Icon name="right" size={14} />
      </span>
    </SmartLink>
  );
}

function Blog() {
  const { s, data } = useSite();
  if (!data.posts.length) return null;
  return (
    <section className="blog" id="blog">
      <div className="container">
        <div className="section-head section-head--sm">
          {s.blog_eyebrow && <span className="eyebrow eyebrow--sm">{s.blog_eyebrow}</span>}
          <h2 className="h-sub">{s.blog_title}</h2>
        </div>
        <div className="post-grid">
          {data.posts.map((p) => <PostCard key={p.id} p={p} readLabel={s.blog_read_label} />)}
        </div>
        {s.blog_button_label && (
          <div className="center">
            <SmartLink href="/blog" className="btn btn--dark btn--sm">{s.blog_button_label}</SmartLink>
          </div>
        )}
      </div>
    </section>
  );
}

export function CTA() {
  const { s } = useSite();
  if (!s.cta_title) return null;
  return (
    <section className="container">
      <div className="cta">
        {s.cta_image_url && <div className="cta__texture" style={{ backgroundImage: `url("${s.cta_image_url}")` }} />}
        <h2><Lines text={s.cta_title} /></h2>
        <div className="cta__buttons">
          {s.cta_primary_label && <SmartLink href={s.cta_primary_url} source="cta" className="btn btn--light btn--sm">{s.cta_primary_label}</SmartLink>}
          {s.cta_secondary_label && <SmartLink href={s.cta_secondary_url} source="cta" className="btn btn--ghost-dark btn--sm">{s.cta_secondary_label}</SmartLink>}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Hero />
      <Logos />
      <Features />
      <Results />
      <Blog />
      <CTA />
    </>
  );
}
