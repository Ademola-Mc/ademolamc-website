import React from 'react';
import { Link } from 'react-router-dom';
const skills = [['Network & system security', 'Linux, Windows administration, and network fundamentals', 'cybersecurity'], ['Threat analysis & risk', 'Security assessment, threat analysis, and ethical hacking', 'cybersecurity'], ['Web & digital experiences', 'Website projects and practical applications', 'web-design'], ['Creative practice', 'Graphic design, audio engineering, and production', 'graphic-design']];
export default function Skills() {
  return <section id="skills" className="site-container section-space"><div className="section-heading"><p className="eyebrow">Capabilities</p><h2>Skills in context.</h2><p className="muted">Explore the work and training behind the practice.</p></div><div className="capability-grid">{skills.map(([title, description, category]) => <article key={title} className="capability"><h3>{title}</h3><p>{description}</p><Link className="text-link" to={'/projects?category=' + category}>Explore related work →</Link></article>)}</div></section>;
}
