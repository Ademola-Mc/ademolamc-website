import React from 'react';
import { Globe, Palette, Radar, ShieldCheck } from 'lucide-react';
import SkillCarousel from '@/components/SkillCarousel';
const skills = [
  { icon: ShieldCheck, title: 'Network & system security', description: 'Linux, Windows administration, and network fundamentals', category: 'cybersecurity' },
  { icon: Radar, title: 'Threat analysis & risk', description: 'Security assessment, threat analysis, and ethical hacking', category: 'cybersecurity' },
  { icon: Globe, title: 'Web & digital experiences', description: 'Website projects and practical applications', category: 'web-design' },
  { icon: Palette, title: 'Creative practice', description: 'Graphic design, audio engineering, and production', category: 'graphic-design' },
];
export default function Skills() {
  return <section id="skills" className="site-container section-space"><SkillCarousel skills={skills}><div className="section-heading"><p className="eyebrow">Capabilities</p><h2>Skills in context.</h2><p className="muted">Explore the work and training behind the practice.</p></div></SkillCarousel></section>;
}
