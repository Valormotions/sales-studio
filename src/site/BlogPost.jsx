import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useSite } from './SiteContext.jsx';
import { PostCard, CTA } from './Home.jsx';
import { formatDate } from './ui.jsx';

// Tiny, safe formatter: "## heading", "- bullet", "**bold**", blank line = new paragraph.
function inline(text) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? <strong key={i}>{part.slice(2, -2)}</strong> : part
  );
}

export function RichText({ text }) {
  const blocks = [];
  let list = null;
  String(text || '').split('\n').forEach((raw) => {
    const line = raw.trim();
    if (line.startsWith('- ')) {
      if (!list) {
        list = [];
        blocks.push({ type: 'ul', items: list });
      }
      list.push(line.slice(2));
      return;
    }
    list = null;
    if (!line) return;
    if (line.startsWith('### ')) blocks.push({ type: 'h3', text: line.slice(4) });
    else if (line.startsWith('## ')) blocks.push({ type: 'h2', text: line.slice(3) });
    else blocks.push({ type: 'p', text: line });
  });
  return blocks.map((b, i) => {
    if (b.type === 'ul') return <ul key={i}>{b.items.map((it, j) => <li key={j}>{inline(it)}</li>)}</ul>;
    const Tag = b.type;
    return <Tag key={i}>{inline(b.text)}</Tag>;
  });
}

export default function BlogPost() {
  const { slug } = useParams();
  const { s } = useSite();
  const [state, setState] = useState({ loading: true });

  useEffect(() => {
    setState({ loading: true });
    api(`/api/posts/${encodeURIComponent(slug)}`)
      .then((d) => {
        setState({ loading: false, ...d });
        document.title = `${d.post.title} — ${s.site_name || ''}`;
        window.scrollTo(0, 0);
      })
      .catch((e) => setState({ loading: false, error: e }));
  }, [slug, s.site_name]);

  if (state.loading) return <div className="article container"><p className="muted">Loading…</p></div>;
  if (state.error) {
    return (
      <div className="article container center">
        <h1 className="h-sub">Post not found</h1>
        <p><Link to="/blog" className="btn btn--dark btn--sm">Back to blog</Link></p>
      </div>
    );
  }
  const { post, more } = state;
  return (
    <>
      <article className="article container">
        <Link to="/blog" className="article__back">← All posts</Link>
        <p className="post-card__meta">
          {post.category && <>{post.category} · </>}
          {formatDate(post.published_at)} {post.read_time && <>· {post.read_time}</>}
        </p>
        <h1 className="h-panel">{post.title}</h1>
        {post.excerpt && <p className="article__lead">{post.excerpt}</p>}
        {post.image_url && <div className="article__img" style={{ backgroundImage: `url("${post.image_url}")` }} />}
        <div className="article__body">
          <RichText text={post.content} />
        </div>
        {post.author && <p className="article__author">— {post.author}</p>}
      </article>
      {more?.length > 0 && (
        <section className="container blog blog--more">
          <h2 className="h-sub center">Keep reading</h2>
          <div className="post-grid">
            {more.map((p) => <PostCard key={p.id} p={p} readLabel={s.blog_read_label} />)}
          </div>
        </section>
      )}
      <CTA />
    </>
  );
}
