import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ArrowUpRight } from 'lucide-react';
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
  const item = ({
    label,
    to
  }) => <Link key={to} to={to} onClick={() => setOpen(false)} aria-current={location.pathname + location.hash === to ? 'page' : undefined} className="nav-link">{label}</Link>;
  return <><header className="site-header"><nav aria-label="Main navigation" className="site-container">
    <div className="nav-row"><Link className="wordmark" to="/">Ademola <span>McOyett</span><span className="brand-dot" aria-hidden="true">.</span></Link>
      <div className="desktop-nav">{links.map(item)}<a className="button-primary" href="mailto:dev@ademolamc.com">Let’s talk <ArrowUpRight size={17} aria-hidden="true" /></a></div>
      <button ref={toggle} className="menu-toggle" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(!open)}>{open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}</button>
    </div><div id="mobile-navigation" className="mobile-nav" hidden={!open}>{links.map(item)}<a className="nav-link" href="https://github.com/Ademola-Mc" target="_blank" rel="noopener noreferrer">GitHub ↗</a></div>
  </nav></header>{open && <div className="nav-backdrop" aria-hidden="true" onClick={() => setOpen(false)} />}</>;
}
