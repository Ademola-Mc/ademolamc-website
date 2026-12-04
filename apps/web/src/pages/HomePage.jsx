import React from 'react';
import { Helmet } from 'react-helmet';
import Hero from '@/components/sections/Hero';
import About from '@/components/sections/About';
import Skills from '@/components/sections/Skills';
import ProjectsPreview from '@/components/sections/Projects';
import Contact from '@/components/sections/Contact';
import Education from '@/components/sections/Education';

const HomePage = () => {
  return (
    <>
      <Helmet>
        <title>Ademola McOyett - Technology Professional | Audio Engineer | Cybersecurity Analyst</title>
        <meta name="description" content="Bridging the worlds of audio engineering and cybersecurity. Experienced in technical innovation, project management, network security, and threat analysis." />
        <meta property="og:title" content="Ademola McOyett - Technology Professional" />
        <meta property="og:description" content="Explore the portfolio of Ademola McOyett, a professional skilled in cybersecurity, audio engineering, and web development." />
      </Helmet>
      <Hero />
      <About />
      <Education />
      <Skills />
      <ProjectsPreview />
      <Contact />
    </>
  );
};

export default HomePage;