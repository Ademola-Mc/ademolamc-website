import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { getCategory, getProject, isCredential } from '@/lib/portfolio';
import { safeExternalUrl, summary, youtubeThumbnail } from '@/lib/content';
import useQuery from '@/hooks/useQuery';
import PageMeta from '@/components/PageMeta';
import Arrow from '@/components/Arrow';
import ArticleBody from '@/components/ArticleBody';
import QueryState from '@/components/QueryState';
import VideoPreview from '@/components/VideoPreview';
import NotFoundPage from '@/pages/NotFoundPage';
export default function ProjectDetailPage() {
  const {
    category,
    id
  } = useParams();
  const type = getCategory(category);
  const query = useQuery(`project:${category}:${id}`, () => getProject(category, id));
  const project = query.data;
  if (!type || !query.loading && !query.error && !project) return <NotFoundPage />;
  return <div className="site-container page-section"><Link to={'/projects?category=' + category} className="text-link"><Arrow to="left" /> All {type.plural}</Link><QueryState query={query} label="this project">{project && <><PageMeta title={project.title} description={summary(project.description || 'A project by Ademola McOyett.')} image={safeExternalUrl(project.image_url) || youtubeThumbnail(project.video_id, 'hqdefault')} /><header className="detail-heading"><p className="eyebrow">{isCredential(project) ? 'Training & credentials' : type.label}</p><h1>{project.title}</h1></header><div className="detail-layout"><div>{category === 'youtube' ? <VideoPreview id={project.video_id} title={project.title} thumbnail={project.thumbnail_url} /> : safeExternalUrl(project.image_url) && <img className="detail-image" src={project.image_url} width="960" height="640" alt={project.title} decoding="async" />}</div><aside className="project-overview"><h2>Overview</h2><ArticleBody text={project.description || 'Explore the project using the available links below.'} /><div className="action-row">{[['Source code', project.github_url], ['Visit website', project.live_demo_url], ['View certificate', project.certificate_url]].filter(([, url]) => safeExternalUrl(url)).map(([label, url]) => <a className="button-secondary" key={label} href={url} target="_blank" rel="noopener noreferrer">{label} <Arrow to="out" /></a>)}</div></aside></div>{project.case_study_content && <section className="case-study"><h2>Project notes</h2><ArticleBody text={project.case_study_content} /></section>}<section className="detail-contact"><h2>Interested in the work?</h2><Link className="button-primary" to="/#contact">Let’s talk <Arrow /></Link></section></>}</QueryState></div>;
}
