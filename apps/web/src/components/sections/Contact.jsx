import React from 'react';
import { ArrowUpRight } from 'lucide-react';
export default function Contact() {
  return <section id="contact" className="section-space contact-section"><div className="site-container contact-layout"><div><p className="eyebrow">Start a conversation</p><h2>Let’s put good<br />ideas to work.</h2><p className="muted reading-width">Exploring professional roles in content creation, video editing, and cybersecurity or creative collaboration. Get in touch about technology, security, or a creative collaboration.</p></div><div className="contact-details"><a className="contact-email" href="mailto:dev@ademolamc.com">dev@ademolamc.com <ArrowUpRight size={24} aria-hidden="true" /></a><a href="tel:+13522560548">+1 (352) 256-0548</a><p className="muted">Florida, USA</p></div></div></section>;
}
