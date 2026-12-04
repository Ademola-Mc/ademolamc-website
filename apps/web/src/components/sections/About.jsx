import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, Phone } from 'lucide-react';
const About = () => {
  return <section id="about" className="py-20 relative">
      <div className="container mx-auto px-6">
        <motion.div initial={{
        opacity: 0,
        y: 50
      }} whileInView={{
        opacity: 1,
        y: 0
      }} transition={{
        duration: 0.8
      }} viewport={{
        once: true
      }} className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
            About Me
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-purple-500 to-blue-500 mx-auto rounded-full"></div>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-12 items-center">
          <motion.div initial={{
          opacity: 0,
          x: -50
        }} whileInView={{
          opacity: 1,
          x: 0
        }} transition={{
          duration: 0.8
        }} viewport={{
          once: true
        }}>
            <img alt="A creative professional working at a desk with audio and computer equipment" className="rounded-2xl shadow-2xl w-full" src="https://horizons-cdn.hostinger.com/e772f97e-7f50-47f1-96fc-08d3f789affc/4d49fab154337f68b771a67d5ac04195.jpg" />
          </motion.div>

          <motion.div initial={{
          opacity: 0,
          x: 50
        }} whileInView={{
          opacity: 1,
          x: 0
        }} transition={{
          duration: 0.8
        }} viewport={{
          once: true
        }} className="space-y-6">
            <p className="text-lg text-gray-300 leading-relaxed">
              My career journey has bridged the worlds of audio engineering and cybersecurity. For over a decade, I made my mark in the Nigerian music industry, leading audio production projects and running my own company, Koncrete Entertainment, where I collaborated with top artists.
            </p>
            
            <p className="text-lg text-gray-300 leading-relaxed">
              Now, I'm leveraging that technical and leadership background to transition into cybersecurity. Enrolled in an intensive program at the University of Florida, I've gained hands-on experience in network security, ethical hacking, and risk management. My attention to detail, honed in audio engineering, is now my greatest asset in diagnosing system vulnerabilities.
            </p>

            <p className="text-lg text-gray-300 leading-relaxed">
              I am passionate about protecting data and systems, just as I have been about creating impeccable sound. I thrive at the intersection of creativity and technology, continually learning new tools and techniques.
            </p>

            <div className="grid grid-cols-2 gap-4 mt-8">
              <div className="flex items-center space-x-3">
                <MapPin className="h-5 w-5 text-purple-400" />
                <span className="text-gray-300">Florida, USA</span>
              </div>
              <div className="flex items-center space-x-3">
                <Phone className="h-5 w-5 text-purple-400" />
                <span className="text-gray-300">Contact for number</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>;
};
export default About;