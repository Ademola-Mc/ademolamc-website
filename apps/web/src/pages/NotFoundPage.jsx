import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import PageMeta from '@/components/PageMeta';
export default function NotFoundPage() {
  return <section className="site-container page-section"><PageMeta title="Page not found" description="This page could not be found." noindex />
    <div className="page-heading"><p className="eyebrow">404</p><h1>This page isn’t here.</h1><p className="muted">The link may be outdated. You can still explore the portfolio.</p>
      <div className="action-row"><Link className="button-primary" to="/projects">Explore my work <ArrowRight className="arrow" data-dir="right" size={18} aria-hidden="true" /></Link><Link className="button-secondary" to="/blog">Read insights <ArrowRight className="arrow" data-dir="right" size={18} aria-hidden="true" /></Link></div>
    </div>
  </section>;
}
