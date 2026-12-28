import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
export default function Hero() {
  return <section id="home" className="hero site-container">
  <div className="hero-copy"><p className="eyebrow">Cybersecurity · Technology · Creative practice</p><h1>Creative thinking.<br /><span>Security minded.</span></h1><p className="hero-name">Ademola McOyett</p><p className="hero-role">AI application builder and automation specialist</p><p className="hero-description">From video and audio engineering to cybersecurity, I bring a detail-driven approach to understanding systems, automating the work around them, and building applications with AI.</p>
  <div className="action-row"><Link to="/projects" className="button-primary">Explore my work <ArrowRight className="arrow" data-dir="right" size={18} aria-hidden="true" /></Link><Link to="/#contact" className="button-secondary">Get in touch <ArrowRight className="arrow" data-dir="right" size={18} aria-hidden="true" /></Link></div><p className="hero-location">Exploring professional roles in AI applications, automation, content creation, video editing, and cybersecurity.</p></div>
  <div className="hero-portrait"><img width="720" height="960" src="/images/ademola-portrait.webp" alt="Ademola McOyett" fetchPriority="high" /><div className="portrait-caption"><span>Technical curiosity.<br />A creative perspective.</span><a href="https://github.com/Ademola-Mc" aria-label="Ademola McOyett on GitHub" target="_blank" rel="noopener noreferrer"><ArrowUpRight className="arrow" data-dir="out" aria-hidden="true" /></a></div></div>
</section>;
}
