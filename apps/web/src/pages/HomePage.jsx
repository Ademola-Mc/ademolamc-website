import React from 'react';
import PageMeta from '@/components/PageMeta';
import Hero from '@/components/sections/Hero';
import About from '@/components/sections/About';
import Skills from '@/components/sections/Skills';
import ProjectsPreview from '@/components/sections/Projects';
import Contact from '@/components/sections/Contact';
import Education from '@/components/sections/Education';
const HomePage = () => {
  return <>
      <PageMeta title="Cybersecurity & creative technology" description="Explore the cybersecurity, web and creative work of Ademola McOyett. Based in Florida." />
      <Hero />
      <ProjectsPreview />
      <About />
      <Education />
      <Skills />
      <Contact />
    </>;
};
export default HomePage;
