import React from 'react';
import { Link } from 'react-router-dom';
import { getProjects, isCredential } from '@/lib/portfolio';
import useQuery from '@/hooks/useQuery';
import ProjectCard from '@/components/ProjectCard';
import Arrow from '@/components/Arrow';
function Featured({
  category
}) {
  const query = useQuery('projects:' + category, () => getProjects(category));
  if (query.loading) return <div className="query-state" role="status">Loading selected work…</div>;
  if (query.error) return <div className="query-state"><p>Couldn’t load this selection.</p><button className="button-secondary" onClick={query.retry}>Try again</button></div>;
  const project = query.data.find(p => !isCredential(p));
  return project ? <ProjectCard project={project} category={category} /> : null;
}
export default function ProjectsPreview() {
  return <section id="projects" className="site-container section-space"><div className="section-heading heading-row"><div><p className="eyebrow">Selected work</p><h2>Ideas into practice.</h2></div><Link to="/projects" className="text-link">Explore all work <Arrow /></Link></div><div className="project-grid"><Featured category="cybersecurity" /><Featured category="web-design" /><Featured category="graphic-design" /></div></section>;
}
