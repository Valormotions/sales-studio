import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../api.js';

const SiteCtx = createContext(null);

export function useSite() {
  return useContext(SiteCtx);
}

function applyTheme(s) {
  const root = document.documentElement;
  const map = {
    '--ink': s.color_text,
    '--bg': s.color_bg,
    '--surface': s.color_surface,
    '--muted': s.color_muted,
    '--line': s.color_border,
  };
  for (const [k, v] of Object.entries(map)) if (v) root.style.setProperty(k, v);

  const family = (s.font_family || 'Inter Tight').trim();
  root.style.setProperty('--font', `'${family}', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif`);
  const id = 'castiel-font';
  const href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family).replace(/%20/g, '+')}:wght@400;500;600;700&display=swap`;
  let link = document.getElementById(id);
  if (!link) {
    link = document.createElement('link');
    link.id = id;
    link.rel = 'stylesheet';
    document.head.appendChild(link);
  }
  if (link.href !== href) link.href = href;
}

export function SiteProvider({ children }) {
  const [state, setState] = useState({ loading: true, error: null, data: null });
  const [bookOpen, setBookOpen] = useState(false);
  const [bookSource, setBookSource] = useState('book_call');

  useEffect(() => {
    let alive = true;
    api('/api/site')
      .then((data) => {
        if (!alive) return;
        applyTheme(data.settings || {});
        setState({ loading: false, error: null, data });
      })
      .catch((err) => alive && setState({ loading: false, error: err, data: null }));
    return () => { alive = false; };
  }, []);

  const openBook = useCallback((source = 'book_call') => {
    setBookSource(source);
    setBookOpen(true);
  }, []);

  const value = {
    ...state,
    s: state.data?.settings || {},
    linksAt: (loc) => (state.data?.links || []).filter((l) => l.location === loc),
    bookOpen,
    bookSource,
    openBook,
    closeBook: () => setBookOpen(false),
  };
  return <SiteCtx.Provider value={value}>{children}</SiteCtx.Provider>;
}
