import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { getCategory, isCredential, projectPath } from '@/lib/portfolio';
import { isMissingYouTubeStill, pictureSizes, safeExternalUrl, youtubeThumbnail } from '@/lib/content';
import { pictureRatio } from '@/lib/masonry';
export default function ProjectCard({
  project,
  category,
  natural = false,
  eager = false
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const [measured, setMeasured] = useState(null);
  const image = !imageFailed && (safeExternalUrl(project.image_url || project.thumbnail_url) || youtubeThumbnail(project.video_id));
  const credential = isCredential(project);
  const [width, height] = project.image_width && project.image_height ? [project.image_width, project.image_height] : measured || [];
  // On the Work page the frame takes the picture's own shape; its stored size reserves the space before it loads.
  const shape = natural ? {
    aspectRatio: pictureRatio(width, height, category === 'youtube' ? 16 / 9 : 3 / 2)
  } : undefined;
  const loaded = img => {
    if (isMissingYouTubeStill(img)) setImageFailed(true);else if (natural && !project.image_width) setMeasured([img.naturalWidth, img.naturalHeight]);
  };
  return <article className="project-card"><Link to={projectPath(category, project.id)} className="project-card-link" aria-label={`${credential ? "View credential" : "Explore project"}: ${project.title}`}><div className={'project-image ' + (credential || category === 'cybersecurity' ? 'contain' : category === 'web-design' ? 'site' : category === 'youtube' ? 'video' : '')} style={shape}>{image ? <img src={image} {...pictureSizes(image, project.image_width, natural ? '(min-width:880px) 330px, (min-width:600px) 45vw, 90vw' : '(min-width:1024px) 400px, 90vw')} alt="" width={width || 720} height={height || 480} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setImageFailed(true)} onLoad={e => loaded(e.currentTarget)} /> : <span className="muted">{getCategory(category)?.label}</span>}</div><div className="project-card-content"><p className="eyebrow">{credential ? 'Credential' : getCategory(category)?.label}</p><h3>{project.title}</h3>{project.description && <p className="card-description">{project.description}</p>}<span className="card-action">{credential ? 'View credential' : 'Explore project'}<ArrowUpRight className="arrow" data-dir="out" size={18} aria-hidden="true" /></span></div></Link></article>;
}
