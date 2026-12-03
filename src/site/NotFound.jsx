import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section className="page-head container center">
      <span className="eyebrow eyebrow--sm">404</span>
      <h1 className="h-section">This page doesn’t exist</h1>
      <p className="muted">The link may be broken or the page was moved.</p>
      <p><Link to="/" className="btn btn--dark">Back home</Link></p>
    </section>
  );
}
