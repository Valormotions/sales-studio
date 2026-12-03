import React from 'react';
import { Icon, splitLines } from './ui.jsx';

function Avatars({ urls, more, size = 30 }) {
  if (!urls.length && !more) return null;
  return (
    <div className="avatars" style={{ '--av': `${size}px` }}>
      {urls.map((u, i) => <img key={i} src={u} alt="" />)}
      {more && <span className="avatars__more">{more}</span>}
    </div>
  );
}

function Pipeline({ f }) {
  const avatars = splitLines(f.avatar_urls);
  return (
    <div className="vcard" style={{ background: f.accent_fill, borderColor: f.accent_stroke, '--stroke': f.accent_stroke }}>
      <div className="lead-card">
        <div className="lead-card__img" style={{ backgroundImage: f.image_url ? `url("${f.image_url}")` : undefined }} />
        <div className="lead-card__info">
          {f.card_badge && <small>{f.card_badge}</small>}
          {f.card_title && <strong>{f.card_title}</strong>}
          {f.card_subtitle && <span>{f.card_subtitle}</span>}
          {f.card_meta && <em>{f.card_meta}</em>}
        </div>
      </div>
      <div className="vcard__row">
        <Avatars urls={avatars} more={f.avatar_more} />
        {f.button_text && (
          <span className="btn btn--dark btn--xs"><Icon name="plus" size={12} stroke={2.4} /> {f.button_text}</span>
        )}
      </div>
      {(f.stat1_value || f.stat2_value) && (
        <div className="vcard__stats">
          {f.stat1_value && (
            <div>
              <strong>{f.stat1_value}</strong>
              <span><Icon name="box" size={12} /> {f.stat1_label}</span>
            </div>
          )}
          {f.stat2_value && (
            <div>
              <strong>{f.stat2_value}</strong>
              <span><Icon name="eye" size={12} /> {f.stat2_label}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Outreach({ f }) {
  const avatars = splitLines(f.avatar_urls);
  return (
    <div className="vcard vcard--outreach" style={{ background: f.accent_fill, borderColor: f.accent_stroke }}>
      <div className="vcard__floating-avatars">
        {avatars.map((u, i) => <img key={i} src={u} alt="" />)}
      </div>
      <div className="mini-chat">
        <p>{f.chat_text}</p>
        <div className="chat__bar chat__bar--mini">
          <div className="chat__tools">
            <span className="icon-btn icon-btn--sm"><Icon name="plus" size={11} /></span>
            <span className="icon-btn icon-btn--sm"><Icon name="globe" size={11} /></span>
            {f.chip_text && <span className="tint-chip"><Icon name="mail" size={11} /> {f.chip_text}</span>}
          </div>
          <div className="chat__tools">
            {f.button_text && <span className="mini-talk"><Icon name="wave" size={11} /> {f.button_text}</span>}
            <span className="send-btn send-btn--sm"><Icon name="up" size={11} stroke={2.4} /></span>
          </div>
        </div>
      </div>
      {f.pill_text && (
        <span className="status-pill">
          <Icon name="spinner" size={11} className="spin" stroke={2.2} /> {f.pill_text}
        </span>
      )}
    </div>
  );
}

function Ads({ f }) {
  const avatars = splitLines(f.avatar_urls);
  const platforms = String(f.platforms || '').split(',').map((p) => p.trim()).filter(Boolean);
  return (
    <div className="ads">
      <div className="ads__photo" style={{ backgroundImage: f.image_url ? `url("${f.image_url}")` : undefined }}>
        {f.card_title && (
          <span className="ads__creator">
            {avatars[0] && <img src={avatars[0]} alt="" />}
            {f.card_title}
          </span>
        )}
        {f.button_text && <span className="ads__start">{f.button_text}</span>}
      </div>
      <div className="ads__card" style={{ background: f.accent_fill, borderColor: f.accent_stroke }}>
        <div className="ads__head">
          <span><Icon name="bolt" size={11} /> {f.chip_text}</span>
          {f.card_badge && <em>{f.card_badge}</em>}
        </div>
        <div className="ads__inner">
          <div className="ads__thumb" style={{ backgroundImage: f.image_url ? `url("${f.image_url}")` : undefined }} />
          <div>
            <strong>{f.card_subtitle}</strong>
            <small>{f.card_meta}</small>
          </div>
        </div>
        <div className="ads__foot">
          <span>• {f.pill_text}</span>
          <div className="ads__platforms">
            {platforms.map((p) => <span key={p}>{p}</span>)}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function FeatureVisual({ f }) {
  if (f.visual_type === 'outreach') return <Outreach f={f} />;
  if (f.visual_type === 'ads') return <Ads f={f} />;
  return <Pipeline f={f} />;
}
