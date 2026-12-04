import React from 'react';
import { Link } from 'react-router-dom';
import PageMeta from '@/components/PageMeta';
export default function NotFoundPage() {
  return <section className="site-container page-section"><PageMeta title="Page not found" description="This page could not be found." noindex /><p className="eyebrow">404</p><h1>This page isn’t here.</h1><p className="muted">The link may be outdated. You can still explore the portfolio.</p><Link className="button-primary" to="/projects">Explore my work →</Link></section>;
}
