import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useSite } from './SiteContext.jsx';

/** Renders "line one\nline two" with <br/> between lines. */
export function Lines({ text }) {
  const parts = String(text || '').split('\n');
  return parts.map((p, i) => (
    <React.Fragment key={i}>
      {p}
      {i < parts.length - 1 && <br />}
    </React.Fragment>
  ));
}

/** A link that understands "#book", "#section", "/route" and "https://…". */
export function SmartLink({ href = '#', newTab, className, children, source, onClick, ...rest }) {
  const site = useSite();
  const location = useLocation();
  const navigate = useNavigate();
  const url = String(href || '#').trim();

  if (url === '#book') {
    return (
      <a
        href="#book"
        className={className}
        onClick={(e) => {
          e.preventDefault();
          onClick?.(e);
          site?.openBook(source || 'book_call');
        }}
        {...rest}
      >
        {children}
      </a>
    );
  }
  if (url.startsWith('#') && url.length > 1) {
    return (
      <a
        href={url}
        className={className}
        onClick={(e) => {
          e.preventDefault();
          onClick?.(e);
          const id = url.slice(1);
          if (location.pathname !== '/') {
            navigate(`/${url}`);
            setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 350);
          } else {
            document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
          }
        }}
        {...rest}
      >
        {children}
      </a>
    );
  }
  if (url.startsWith('/') && !url.startsWith('//') && !newTab) {
    return (
      <Link to={url} className={className} onClick={onClick} {...rest}>
        {children}
      </Link>
    );
  }
  return (
    <a href={url} className={className} onClick={onClick} {...(newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...rest}>
      {children}
    </a>
  );
}

const paths = {
  plus: <path d="M12 5v14M5 12h14" />,
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
    </>
  ),
  wave: <path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 10v4" />,
  up: <path d="M12 19V5M6 11l6-6 6 6" />,
  right: <path d="M5 12h14M13 6l6 6-6 6" />,
  arrowUpRight: <path d="M7 17 17 7M8 7h9v9" />,
  chart: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="3" />
      <path d="M8 15l3-3 2 2 3-4" />
    </>
  ),
  play: <path d="M8 5.5v13l11-6.5z" />,
  trend: <path d="M3 17l6-6 4 4 8-8M15 7h6v6" />,
  users: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20c.8-3.5 3.3-5.5 6.5-5.5s5.7 2 6.5 5.5M16 4.8a3.5 3.5 0 010 6.4M18.5 14.8c1.6.8 2.6 2.6 3 5.2" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1.5" />
    </>
  ),
  bolt: <path d="M13 3 4 14h7l-1 7 9-11h-7z" />,
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="15" rx="3" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </>
  ),
  dollar: <path d="M12 3v18M16.5 7.5c-.7-1.3-2.4-2.2-4.5-2.2-2.6 0-4.5 1.4-4.5 3.3 0 4.6 9.5 2.3 9.5 6.9 0 1.9-2 3.3-4.8 3.3-2.3 0-4.1-1-4.8-2.5" />,
  spinner: <path d="M12 3a9 9 0 1 0 9 9" />,
  menu: <path d="M4 8h16M4 16h16" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  box: (
    <>
      <path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5z" />
      <path d="M3.5 7.5 12 12l8.5-4.5M12 12v9" />
    </>
  ),
  eye: (
    <>
      <path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  gift: (
    <>
      <rect x="3.5" y="8" width="17" height="4" rx="1" />
      <path d="M5 12v8h14v-8M12 8v12M12 8c-1.5-3.5-5.5-3.5-5.5-1S12 8 12 8zm0 0c1.5-3.5 5.5-3.5 5.5-1S12 8 12 8z" />
    </>
  ),
  check: <path d="M5 12.5 10 17 19 7" />,
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="m4 7 8 6 8-6" />
    </>
  ),
};

export function Icon({ name, size = 16, stroke = 1.8, className, fill = 'none' }) {
  const solid = name === 'play';
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={solid ? 'currentColor' : fill}
      stroke={solid ? 'none' : 'currentColor'}
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name] || paths.chart}
    </svg>
  );
}

export function formatDate(d) {
  if (!d) return '';
  const date = new Date(`${String(d).slice(0, 10)}T12:00:00`);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
}

export const splitLines = (v) =>
  String(v || '')
    .split('\n')
    .map((x) => x.trim())
    .filter(Boolean);
