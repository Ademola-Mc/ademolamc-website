import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Arrow from '@/components/Arrow';
import { navCurrent } from '@/lib/nav';
const links = [{
  label: 'Work',
  to: '/projects'
}, {
  label: 'About',
  to: '/#about'
}, {
  label: 'Insights',
  to: '/blog'
}, {
  label: 'Contact',
  to: '/#contact'
}];
export default function Navbar() {
  const [open, setOpen] = useState(false);
  const toggle = useRef(null);
  const location = useLocation();
  useEffect(() => {
    setOpen(false);
  }, [location]);
  // While the phone menu is open: Escape closes it and returns focus to the toggle, the page behind it
  // stays still (html.nav-open), a tap on the dimmed page closes it (the backdrop below), and so does
  // widening the window to the desktop navigation.
  useEffect(() => {
    if (!open) return undefined;
    const dismiss = e => {
      if (e.key === 'Escape') {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    const desktop = window.matchMedia('(min-width: 1024px)');
    const widened = () => {
      if (desktop.matches) setOpen(false);
    };
    document.addEventListener('keydown', dismiss);
    desktop.addEventListener('change', widened);
    document.documentElement.classList.add('nav-open');
    return () => {
      document.removeEventListener('keydown', dismiss);
      desktop.removeEventListener('change', widened);
      document.documentElement.classList.remove('nav-open');
    };
  }, [open]);
  // --i orders the phone menu's links as they slide in.
  const item = ({
    label,
    to
  }, index) => <Link key={to} to={to} onClick={() => setOpen(false)} aria-current={navCurrent(to, location)} className="nav-link" style={{ '--i': index }}><span className="nav-label">{label}</span></Link>;
  // The phone menu stays rendered so it can slide open and shut; while closed it is inert, so its links
  // are out of reach of the keyboard and screen readers, as they were with `hidden`. React 18 only
  // writes the inert attribute as a string.
  return <><header className="site-header"><nav aria-label="Main navigation" className="site-container">
    <div className="nav-row"><Link className="wordmark" to="/">Ademola <span>McOyett</span><span className="brand-dot" aria-hidden="true">.</span></Link>
      <div className="desktop-nav">{links.map(item)}<Link className="button-primary" to="/#contact">Let’s talk <ArrowRight className="arrow" data-dir="right" size={17} aria-hidden="true" /></Link></div>
      <button ref={toggle} className="menu-toggle" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(!open)}><span className="menu-bars" aria-hidden="true"><span /><span /><span /></span></button>
    </div>
    <div id="mobile-navigation" className="mobile-nav" data-open={open} inert={open ? undefined : ''}><div className="mobile-nav-inner">
      {links.map(item)}
      <a className="nav-link" href="https://github.com/Ademola-Mc" target="_blank" rel="noopener noreferrer" style={{ '--i': links.length }}><span className="nav-label">GitHub</span>&nbsp;<Arrow to="out" /></a>
      <Link className="button-primary mobile-nav-cta" to="/#contact" onClick={() => setOpen(false)} style={{ '--i': links.length + 1 }}>Let’s talk <ArrowRight className="arrow" data-dir="right" size={17} aria-hidden="true" /></Link>
    </div></div>
  </nav></header><div className="nav-backdrop" data-open={open} aria-hidden="true" onClick={() => setOpen(false)} /></>;
}
