import React from 'react';
import { Helmet } from 'react-helmet';
import { useLocation } from 'react-router-dom';
import { SHARE_IMAGE, SITE_NAME, SITE_URL } from '@/lib/site';
// Each page's title and link-preview tags. fullTitle replaces the usual "<title> — Ademola McOyett"
// (the home page leads with the name); pages without an image of their own share SHARE_IMAGE.
export default function PageMeta({
  title,
  fullTitle,
  description,
  image,
  noindex = false
}) {
  const {
    pathname,
    search
  } = useLocation();
  const url = SITE_URL + pathname + search;
  const pageTitle = fullTitle || `${title} — ${SITE_NAME}`;
  return <Helmet><title>{pageTitle}</title><meta name="description" content={description} /><link rel="canonical" href={url} /><meta property="og:site_name" content={SITE_NAME} /><meta property="og:title" content={pageTitle} /><meta property="og:description" content={description} /><meta property="og:url" content={url} /><meta property="og:type" content="website" /><meta property="og:image" content={image || SHARE_IMAGE.url} />{!image && <meta property="og:image:width" content={String(SHARE_IMAGE.width)} />}{!image && <meta property="og:image:height" content={String(SHARE_IMAGE.height)} />}{!image && <meta property="og:image:alt" content={SHARE_IMAGE.alt} />}<meta name="twitter:card" content="summary_large_image" /><meta name="robots" content={noindex ? 'noindex,follow' : 'index,follow'} /></Helmet>;
}
