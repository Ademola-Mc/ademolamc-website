import React, { lazy, Suspense } from 'react';
import { Link, useParams } from 'react-router-dom';
import useQuery from '@/hooks/useQuery';
import { getPost } from '@/lib/portfolio';
import { formatDate } from '@/lib/content';
import QueryState from '@/components/QueryState';
import ArticleBody from '@/components/ArticleBody';
import PageMeta from '@/components/PageMeta';
import Arrow from '@/components/Arrow';
import NotFoundPage from '@/pages/NotFoundPage';
const Comments = lazy(() => import('@/components/Comments'));
export default function BlogPostPage() {
  const {
    id
  } = useParams();
  const query = useQuery('post:' + id, () => getPost(id));
  const post = query.data;
  if (!query.loading && !query.error && !post) return <NotFoundPage />;
  return <div className="site-container page-section reading-page"><Link className="text-link" to="/blog"><Arrow to="left" /> All insights</Link><QueryState query={query} label="this article">{post && <><PageMeta title={post.title} description={(post.excerpt || '').slice(0, 170)} /><article><header className="detail-heading"><p className="eyebrow">{post.category}</p><h1>{post.title}</h1><p className="article-meta">{post.author} · <time dateTime={post.published_at}>{formatDate(post.published_at)}</time></p></header><ArticleBody text={post.content} /></article><Suspense fallback={<p role="status">Loading comments…</p>}><Comments postId={post.id} /></Suspense></>}</QueryState></div>;
}
