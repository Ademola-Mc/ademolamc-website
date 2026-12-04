import React from 'react';
import { motion } from 'framer-motion';
import { GraduationCap } from 'lucide-react';

const education = [
  {
    icon: GraduationCap,
    title: 'University of Florida (2024)',
    subtitle: 'Cybersecurity Professional Bootcamp Certificate',
    description: 'Completed a comprehensive cybersecurity training program covering network security, cybersecurity law, digital forensics, and cloud security.',
  },
  {
    icon: GraduationCap,
    title: 'Kingdom Audio College',
    subtitle: 'B.Sc. in Analog & Digital Audio Engineering',
    description: 'Completed a bachelor’s-equivalent degree in audio engineering and music production, providing a strong foundation in technical problem-solving and creative innovation.',
  },
];

const Education = () => {
  return (
    <section id="education" className="py-20 relative">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
            Education
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-purple-500 to-blue-500 mx-auto rounded-full"></div>
        </motion.div>

        <div className="relative max-w-4xl mx-auto">
          <div className="absolute left-4 md:left-1/2 w-0.5 h-full bg-white/20 transform md:-translate-x-1/2"></div>
          {education.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.2 }}
              viewport={{ once: true }}
              className={`mb-12 flex justify-center items-center w-full md:w-full md:flex-row ${
                index % 2 === 0 ? 'md:flex-row-reverse' : ''
              }`}
            >
              <div className="hidden md:block md:w-1/2"></div>
              <div className="w-full md:w-1/2 px-4 md:px-4 ml-6 md:ml-0">
                <div className="bg-white/5 backdrop-blur-sm p-6 rounded-2xl border border-white/10 shadow-lg">
                  <div className="flex items-center mb-3">
                    <div className="p-3 bg-gradient-to-r from-purple-500/20 to-blue-500/20 rounded-xl mr-4">
                      <item.icon className="h-6 w-6 text-purple-400" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white">{item.title}</h3>
                      <p className="text-purple-300 text-sm">{item.subtitle}</p>
                    </div>
                  </div>
                  <p className="text-gray-300 leading-relaxed">{item.description}</p>
                </div>
              </div>
              <div className="absolute left-4 md:left-1/2 -translate-x-1/2 bg-slate-900 p-2 rounded-full border-2 border-purple-500">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Education;