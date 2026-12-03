import React, { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { useSite } from './SiteContext.jsx';
import { SmartLink, Icon } from './ui.jsx';
import BookModal from './BookModal.jsx';

function Nav() {
  const { s, linksAt } = useSite();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  useEffect(() => setOpen(false), [location.pathname]);

  return (
    <header className="nav">
      <div className="container nav__inner">
        <Link to="/" className="nav__logo" aria-label={s.site_name}>
          {s.logo_url ? <img src={s.logo_url} alt={s.site_name} /> : <span>{s.site_name}</span>}
        </Link>
        <nav className={`nav__links ${open ? 'is-open' : ''}`}>
          {linksAt('header').map((l) => (
            <SmartLink key={l.id} href={l.url} newTab={!!l.open_new_tab} onClick={() => setOpen(false)}>
              {l.label}
            </SmartLink>
          ))}
          {s.nav_secondary_label && (
            <SmartLink href={s.nav_secondary_url} className="nav__mobile-only" onClick={() => setOpen(false)}>
              {s.nav_secondary_label}
            </SmartLink>
          )}
        </nav>
        <div className="nav__actions">
          {s.nav_secondary_label && (
            <SmartLink href={s.nav_secondary_url} className="nav__text-link">
              {s.nav_secondary_label}
            </SmartLink>
          )}
          {s.nav_cta_label && (
            <SmartLink href={s.nav_cta_url} className="btn btn--dark btn--sm">
              {s.nav_cta_label}
            </SmartLink>
          )}
          <button className="nav__burger" aria-label="Menu" onClick={() => setOpen((v) => !v)}>
            <Icon name={open ? 'close' : 'menu'} size={20} />
          </button>
        </div>
      </div>
    </header>
  );
}

function Footer() {
  const { s, linksAt } = useSite();
  const cols = [
    ['footer_services', s.footer_heading_services],
    ['footer_company', s.footer_heading_company],
    ['footer_resources', s.footer_heading_resources],
  ].filter(([loc]) => linksAt(loc).length);

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div className="footer__brand">
            {s.logo_url ? <img src={s.logo_url} alt={s.site_name} className="footer__logo" /> : <strong>{s.site_name}</strong>}
            {s.footer_text && <p>{s.footer_text}</p>}
            <div className="footer__contact">
              {s.footer_email && <a href={`mailto:${s.footer_email}`}>{s.footer_email}</a>}
              {s.footer_phone && <a href={`tel:${s.footer_phone.replace(/[^+\d]/g, '')}`}>{s.footer_phone}</a>}
            </div>
          </div>
          {cols.map(([loc, heading]) => (
            <div key={loc} className="footer__col">
              {heading && <h4>{heading}</h4>}
              {linksAt(loc).map((l) => (
                <SmartLink key={l.id} href={l.url} newTab={!!l.open_new_tab}>
                  {l.label}
                </SmartLink>
              ))}
            </div>
          ))}
        </div>
        <div className="footer__bottom">
          <span>{s.footer_copyright}</span>
          <div className="footer__bottom-links">
            {linksAt('social').map((l) => (
              <SmartLink key={l.id} href={l.url} newTab={!!l.open_new_tab}>
                {l.label}
              </SmartLink>
            ))}
            {linksAt('legal').map((l) => (
              <SmartLink key={l.id} href={l.url} newTab={!!l.open_new_tab}>
                {l.label}
              </SmartLink>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

export default function SiteLayout() {
  const { loading, error } = useSite();
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.slice(1);
      setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 300);
    } else {
      window.scrollTo(0, 0);
    }
  }, [location.pathname, loading]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) {
    return (
      <div className="boot">
        <div className="boot__dot" />
      </div>
    );
  }
  if (error) {
    return (
      <div className="boot boot--error">
        <h1>We’ll be right back.</h1>
        <p>The website is being updated. Please refresh in a minute.</p>
      </div>
    );
  }
  return (
    <>
      <Nav />
      <main>
        <Outlet />
      </main>
      <Footer />
      <BookModal />
    </>
  );
}
