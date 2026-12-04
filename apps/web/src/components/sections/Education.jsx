import React from 'react';
import { GraduationCap } from 'lucide-react';
const education = [{
  school: 'University of Florida',
  award: 'Cybersecurity Professional Bootcamp Certificate · 2024',
  description: 'Completed a comprehensive cybersecurity training program covering network security, cybersecurity law, digital forensics, and cloud security.'
}, {
  school: 'Kingdom Audio College',
  award: 'B.Sc. in Analog & Digital Audio Engineering',
  description: 'Completed a bachelor’s-equivalent degree in audio engineering and music production, providing a strong foundation in technical problem-solving and creative innovation.'
}];
export default function Education() {
  return <section id="education" className="site-container section-space">
    <div className="section-heading"><p className="eyebrow">Education</p><h2>Formal training.</h2></div>
    <ul className="education-grid">{education.map(item => <li key={item.school} className="education-item">
      <span className="education-icon"><GraduationCap size={22} aria-hidden="true" /></span>
      <h3>{item.school}</h3>
      <p className="education-award">{item.award}</p>
      <p className="muted">{item.description}</p>
    </li>)}</ul>
  </section>;
}
