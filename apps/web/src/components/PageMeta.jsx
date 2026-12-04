import React from 'react';
import { Helmet } from 'react-helmet';
import { useLocation } from 'react-router-dom';
export default function PageMeta({
  title,
  description,
  image,
  noindex = false
}) {
  const {
    pathname,
    search
  } = useLocation();
  const url = 'https://ademolamc.com' + pathname + search;
  return <Helmet><title>{title} — Ademola McOyett</title><meta name="description" content={description} /><link rel="canonical" href={url} /><meta property="og:title" content={title + ' — Ademola McOyett'} /><meta property="og:description" content={description} /><meta property="og:url" content={url} /><meta property="og:type" content="website" /><meta property="og:image" content={image || 'https://horizons-cdn.hostinger.com/e772f97e-7f50-47f1-96fc-08d3f789affc/e4cd7f3f785c3235104b605a1b3e1e79.png'} /><meta name="robots" content={noindex ? 'noindex,follow' : 'index,follow'} /></Helmet>;
}
