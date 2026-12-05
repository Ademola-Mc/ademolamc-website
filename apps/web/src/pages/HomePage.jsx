import React from 'react';
import PageMeta from '@/components/PageMeta';
import { HOME_DESCRIPTION, HOME_TITLE } from '@/lib/site';
import Hero from '@/components/sections/Hero';
import About from '@/components/sections/About';
import Skills from '@/components/sections/Skills';
import ProjectsPreview from '@/components/sections/Projects';
import Contact from '@/components/sections/Contact';
import Education from '@/components/sections/Education';
const HomePage = () => {
  return <>
      <PageMeta fullTitle={HOME_TITLE} description={HOME_DESCRIPTION} />
      <Hero />
      <ProjectsPreview />
      <About />
      <Education />
      <Skills />
      <Contact />
    </>;
};
export default HomePage;
