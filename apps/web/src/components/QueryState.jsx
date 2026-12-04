import React from 'react';
export default function QueryState({
  query,
  label = 'content',
  children
}) {
  if (query.loading) return <div className="query-state" role="status" data-route-loading aria-live="polite">Loading {label}…</div>;
  if (query.error) return <div className="query-state" role="alert"><h2>We couldn’t load {label}.</h2><p>Your connection may be unavailable. Please try again.</p><button className="button-secondary" onClick={query.retry}>Try again</button></div>;
  return children;
}
