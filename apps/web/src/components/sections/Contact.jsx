import React from 'react';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
const Contact = () => {
  const email = 'dev@ademolamc.com';
  const handleContactClick = () => {
    window.location.href = `mailto:${email}`;
  };
  return <section id="contact" className="py-20 bg-black/20 backdrop-blur-sm">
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
            Let's Work Together
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-purple-500 to-blue-500 mx-auto rounded-full"></div>
          <p className="text-xl text-gray-400 mt-6 max-w-2xl mx-auto">
            I’m actively seeking opportunities as a Cybersecurity Analyst or related roles. Feel free to reach out if you’d like to discuss technology, music, security, or potential collaborations.
          </p>
        </motion.div>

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
      }} className="max-w-2xl mx-auto text-center">
          <div className="grid md:grid-cols-3 gap-8 mb-12">
            <div className="flex flex-col items-center">
              <div className="p-4 bg-gradient-to-r from-purple-500/20 to-blue-500/20 rounded-full mb-4">
                <Mail className="h-8 w-8 text-purple-400" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Email</h3>
              <a href={`mailto:${email}`} className="text-gray-400 hover:text-purple-400 transition-colors">
                {email}
              </a>
            </div>
            
            <div className="flex flex-col items-center">
              <div className="p-4 bg-gradient-to-r from-purple-500/20 to-blue-500/20 rounded-full mb-4">
                <Phone className="h-8 w-8 text-purple-400" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Phone</h3>
              <p className="text-gray-400">352-256-0548</p>
            </div>
            
            <div className="flex flex-col items-center">
              <div className="p-4 bg-gradient-to-r from-purple-500/20 to-blue-500/20 rounded-full mb-4">
                <MapPin className="h-8 w-8 text-purple-400" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Location</h3>
              <p className="text-gray-400">Florida, USA</p>
            </div>
          </div>

          <Button onClick={handleContactClick} className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-12 py-4 rounded-full text-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300">
            <Mail className="mr-3 h-6 w-6" />
            Start a Conversation
          </Button>
        </motion.div>
      </div>
    </section>;
};
export default Contact;