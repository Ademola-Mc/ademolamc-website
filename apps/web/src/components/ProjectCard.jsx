import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { getCategory, isCredential, projectPath } from '@/lib/portfolio';
import { isMissingYouTubeStill, safeExternalUrl, youtubeThumbnail } from '@/lib/content';
export default function ProjectCard({
  project,
  category
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const image = !imageFailed && (safeExternalUrl(project.image_url || project.thumbnail_url) || youtubeThumbnail(project.video_id));
  const credential = isCredential(project);
  return <article className="project-card"><Link to={projectPath(category, project.id)} className="project-card-link" aria-label={`${credential ? "View credential" : "Explore project"}: ${project.title}`}><div className={'project-image ' + (credential || category === 'cybersecurity' ? 'contain' : category === 'web-design' ? 'site' : category === 'youtube' ? 'video' : '')}>{image ? <img src={image} alt="" width="720" height="480" loading="lazy" decoding="async" onError={() => setImageFailed(true)} onLoad={e => isMissingYouTubeStill(e.currentTarget) && setImageFailed(true)} /> : <span className="muted">{getCategory(category)?.label}</span>}</div><div className="project-card-content"><p className="eyebrow">{credential ? 'Credential' : getCategory(category)?.label}</p><h3>{project.title}</h3>{project.description && <p className="card-description">{project.description}</p>}<span className="card-action">{credential ? 'View credential' : 'Explore project'}<ArrowUpRight className="arrow" data-dir="out" size={18} aria-hidden="true" /></span></div></Link></article>;
}
