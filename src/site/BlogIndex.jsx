import React, { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useSite } from './SiteContext.jsx';
import { PostCard, CTA } from './Home.jsx';

export default function BlogIndex() {
  const { s } = useSite();
  const [posts, setPosts] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = `${s.blog_title || 'Blog'} — ${s.site_name || ''}`;
    api('/api/posts').then((d) => setPosts(d.posts)).catch((e) => setError(e.message));
  }, [s.blog_title, s.site_name]);

  return (
    <>
      <section className="page-head container">
        {s.blog_eyebrow && <span className="eyebrow eyebrow--sm">{s.blog_eyebrow}</span>}
        <h1 className="h-section">{s.blog_title}</h1>
      </section>
      <section className="container blog blog--page">
        {error && <p className="muted center">{error}</p>}
        {!posts && !error && <p className="muted center">Loading…</p>}
        {posts && !posts.length && <p className="muted center">No posts yet.</p>}
        {posts && (
          <div className="post-grid">
            {posts.map((p) => <PostCard key={p.id} p={p} readLabel={s.blog_read_label} />)}
          </div>
        )}
      </section>
      <CTA />
    </>
  );
}
