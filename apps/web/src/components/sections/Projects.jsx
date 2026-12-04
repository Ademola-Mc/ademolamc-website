import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const ProjectsPreview = () => {
  return (
    <section id="projects" className="py-20 bg-black overflow-hidden">
      <div className="container mx-auto px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-green-400 via-pink-500 to-blue-500 bg-clip-text text-transparent">
            Featured Projects
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-green-400 to-blue-500 mx-auto rounded-full"></div>
          <p className="text-xl text-gray-400 mt-6 max-w-2xl mx-auto">
            A glimpse into my work across cybersecurity, web development, and creative design. Explore my full portfolio to see more.
          </p>
        </motion.div>
        
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            viewport={{ once: true }}
            className="mt-12"
        >
            <Link to="/projects">
                <Button className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white px-8 py-6 text-lg font-semibold rounded-full shadow-lg hover:shadow-cyan-500/50 transition-all duration-300">
                    Explore My Portfolio <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
            </Link>
        </motion.div>
      </div>
    </section>
  );
};

export default ProjectsPreview;