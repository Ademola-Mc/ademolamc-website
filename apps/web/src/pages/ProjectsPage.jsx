import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { categories, getCategory, getProjects, isCredential, workMeta } from '@/lib/portfolio';
import useQuery from '@/hooks/useQuery';
import ProjectCard from '@/components/ProjectCard';
import QueryState from '@/components/QueryState';
import PageMeta from '@/components/PageMeta';
import Arrow from '@/components/Arrow';
export default function ProjectsPage() {
  const [params, setParams] = useSearchParams();
  const category = getCategory(params.get('category'))?.id || 'cybersecurity';
  const filter = params.get('filter') || 'all';
  const query = useQuery('projects:' + category, () => getProjects(category));
  const records = query.data || [];
  const filters = [...new Set(records.map(p => p.category).filter(Boolean))];
  const visible = category === 'graphic-design' && filter !== 'all' ? records.filter(p => p.category === filter) : records;
  const work = visible.filter(p => !isCredential(p));
  const credentials = visible.filter(isCredential);
  const meta = workMeta(getCategory(category));
  return <div className="site-container page-section"><PageMeta title={meta.title} description={meta.description} /><header className="page-heading"><p className="eyebrow">Portfolio</p><h1>Curiosity, put to work.</h1><p className="muted reading-width">A collection of technical projects, creative work, and the training behind them.</p><a className="text-link" href="https://github.com/Ademola-Mc" target="_blank" rel="noopener noreferrer">Find me on GitHub <Arrow to="out" /></a></header>
 <div className="category-mobile"><label htmlFor="work-category">Explore a discipline</label><select id="work-category" value={category} onChange={e => setParams({
        category: e.target.value
      })}>{categories.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}</select></div>
 <nav className="category-nav" aria-label="Project categories">{categories.map(c => <Link key={c.id} to={'?category=' + c.id} aria-current={c.id === category ? 'page' : undefined}>{c.label}</Link>)}</nav>
 <QueryState query={query} label={getCategory(category).label.toLowerCase() + ' projects'}><section aria-label={getCategory(category).label}>
 {category === 'graphic-design' && filters.length > 0 && <div className="filter-row" aria-label="Graphic design filters">{['all', ...filters].map(f => <button key={f} aria-pressed={filter === f} onClick={() => setParams({
            category,
            filter: f
          })}>{f}</button>)}</div>}
 {work.length > 0 && <><h2 className="collection-title">{category === 'cybersecurity' ? 'Applied work' : getCategory(category).label}</h2><div className="project-grid">{work.map(p => <ProjectCard key={p.id} project={p} category={category} />)}</div></>}
 {credentials.length > 0 && <section className="credentials"><h2>Training & credentials</h2><p className="muted">Supporting knowledge behind the practical work.</p><div className="project-grid">{credentials.map(p => <ProjectCard key={p.id} project={p} category={category} />)}</div></section>}
 {!visible.length && <div className="query-state"><h2>No projects in this selection yet.</h2><p>Explore another discipline or return to all work in this category.</p>{filter !== 'all' && <button className="button-secondary" onClick={() => setParams({
            category
          })}>Clear filter</button>}</div>}
 </section></QueryState></div>;
}
