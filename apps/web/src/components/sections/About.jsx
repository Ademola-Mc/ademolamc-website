import React from 'react';
import { MapPin, Phone } from 'lucide-react';
export default function About() {
  return <section id="about" className="site-container section-space">
    <div className="section-heading"><p className="eyebrow">About me</p><h2>From sound to security.</h2></div>
    <div className="about-layout">
      <img className="about-image" src="/images/ademola-about.webp" width="1200" height="678" alt="Stylized portrait of Ademola surrounded by glowing digital circuitry" loading="lazy" decoding="async" />
      <div className="about-copy">
        <p>My career journey has bridged the worlds of audio engineering and cybersecurity. For over a decade, I made my mark in the Nigerian music industry, leading audio production projects and running my own company, Koncrete Entertainment, where I collaborated with top artists.</p>
        <p>Now, I’m leveraging that technical and leadership background to transition into cybersecurity. Through cybersecurity training at the University of Florida, I’ve gained hands-on experience in network security, ethical hacking, and risk management. My attention to detail, honed in audio engineering, is now my greatest asset in diagnosing system vulnerabilities.</p>
        <p>I am passionate about protecting data and systems, just as I have been about creating impeccable sound. I thrive at the intersection of creativity and technology, continually learning new tools and techniques.</p>
        <ul className="about-facts">
          <li><MapPin size={18} aria-hidden="true" />Florida, USA</li>
          <li><Phone size={18} aria-hidden="true" /><a href="tel:+13522560548">+1 (352) 256-0548</a></li>
        </ul>
      </div>
    </div>
  </section>;
}
