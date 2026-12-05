import React from 'react';
import { Link } from 'react-router-dom';
import Arrow from '@/components/Arrow';
export default function Footer() {
  return <footer className="site-footer"><div className="site-container footer-row"><p>© {new Date().getFullYear()} Ademola McOyett</p><div><Link to="/projects">Work</Link><a href="https://github.com/Ademola-Mc" target="_blank" rel="noopener noreferrer">GitHub&nbsp;<Arrow to="out" /></a><a href="mailto:dev@ademolamc.com">Email</a></div></div></footer>;
}
