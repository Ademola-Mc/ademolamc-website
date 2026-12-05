import React from 'react';
import { Link } from 'react-router-dom';
import useQuery from '@/hooks/useQuery';
import { getPosts } from '@/lib/portfolio';
import { formatDate } from '@/lib/content';
import QueryState from '@/components/QueryState';
import PageMeta from '@/components/PageMeta';
import Arrow from '@/components/Arrow';
export default function BlogPage() {
  const query = useQuery('posts', getPosts);
  return <div className="site-container page-section"><PageMeta title="Insights" description="Notes on cybersecurity, creative thinking, and professional growth by Ademola McOyett." /><header className="page-heading"><p className="eyebrow">Notes & perspectives</p><h1>Always learning.</h1><p className="muted">Thoughts on security, technology, and a creative approach to both.</p></header><QueryState query={query} label="articles"><div className="article-list">{query.data?.map(post => <article key={post.id}><p className="eyebrow">{post.category}</p><h2><Link to={'/blog/' + post.id}>{post.title}</Link></h2><p className="article-meta">{post.author} <span aria-hidden="true">·</span> <time dateTime={post.published_at}>{formatDate(post.published_at)}</time></p><p className="muted article-excerpt">{post.excerpt}</p><Link className="text-link" to={'/blog/' + post.id} aria-label={'Read ' + post.title}>Read article <Arrow /></Link></article>)}</div>{query.data?.length === 0 && <p>No articles published yet. Explore the portfolio in the meantime.</p>}</QueryState></div>;
}
