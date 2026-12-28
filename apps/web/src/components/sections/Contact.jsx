import React from 'react';
import { ArrowRight, ArrowUpRight, Github, Mail, Phone } from 'lucide-react';
import CopyButton from '@/components/CopyButton';

// The card: a status pill, then one action row per way to connect.
// Design: docs/superpowers/specs/2026-12-05-contact-card-design.md
const EMAIL = 'dev@ademolamc.com';
const [EMAIL_USER, EMAIL_DOMAIN] = EMAIL.split('@');

export default function Contact() {
  return <section id="contact" className="section-space contact-section"><div className="site-container contact-layout"><div><p className="eyebrow">Start a conversation</p><h2>Let’s put good<br />ideas to work.</h2><p className="muted reading-width">Exploring professional roles in AI applications, automation, content creation, video editing, and cybersecurity. Get in touch about technology or security.</p></div>
    <div className="contact-details">
      <p className="contact-status"><span className="contact-status-dot" aria-hidden="true" />Open to new roles</p>
      <div className="contact-row">
        <a className="contact-link" href={'mailto:' + EMAIL}>
          <span className="contact-icon" aria-hidden="true"><Mail /></span>
          <span className="contact-text"><span className="contact-label">Email</span> <span className="contact-value contact-email">{EMAIL_USER}@<wbr />{EMAIL_DOMAIN}</span></span>
        </a>
        <CopyButton text={EMAIL} label="Copy email address" />
      </div>
      <div className="contact-row">
        <a className="contact-link" href="tel:+13522560548">
          <span className="contact-icon" aria-hidden="true"><Phone /></span>
          <span className="contact-text"><span className="contact-label">Phone</span> <span className="contact-value">+1 (352) 256-0548</span></span>
          <ArrowRight className="contact-arrow arrow" data-dir="right" aria-hidden="true" />
        </a>
      </div>
      <div className="contact-row">
        <a className="contact-link" href="https://github.com/Ademola-Mc" target="_blank" rel="noopener noreferrer">
          <span className="contact-icon" aria-hidden="true"><Github /></span>
          <span className="contact-text"><span className="contact-label">GitHub</span> <span className="contact-value">Ademola-Mc</span><span className="sr-only"> (opens in a new tab)</span></span>
          <ArrowUpRight className="contact-arrow arrow" data-dir="out" aria-hidden="true" />
        </a>
      </div>
    </div>
  </div></section>;
}
