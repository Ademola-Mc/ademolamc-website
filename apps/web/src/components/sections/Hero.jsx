import React from 'react';
import { motion } from 'framer-motion';
import { Github, Linkedin, Mail, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
const Hero = () => {
  const {
    toast
  } = useToast();
  const handleContactClick = () => {
    const email = 'dev@ademolamc.com';
    window.location.href = `mailto:${email}`;
  };
  const handleDownloadCV = () => {
    toast({
      title: "Download CV",
      description: "🚧 This feature isn't implemented yet—but don't worry! You can request it in your next prompt! 🚀"
    });
  };
  return <section id="home" className="min-h-screen flex items-center justify-center relative overflow-hidden bg-cover bg-center bg-no-repeat" style={{
    backgroundImage: `url('https://storage.googleapis.com/hostinger-horizons-assets-prod/e772f97e-7f50-47f1-96fc-08d3f789affc/7097fbc6f205eb9ff3f13157db965443.jpg')`
  }}>
      <div className="absolute inset-0 bg-black/60"></div>
      
      <motion.div initial={{
      opacity: 0,
      y: 50
    }} animate={{
      opacity: 1,
      y: 0
    }} transition={{
      duration: 0.8
    }} className="container mx-auto px-6 text-center relative z-10">
        <motion.div initial={{
        scale: 0
      }} animate={{
        scale: 1
      }} transition={{
        delay: 0.2,
        type: "spring",
        stiffness: 200
      }} className="mb-8">
          <img alt="Professional headshot of Ademola McOyett" className="w-32 h-32 rounded-full mx-auto border-4 border-white/20 shadow-2xl object-cover" src="https://horizons-cdn.hostinger.com/e772f97e-7f50-47f1-96fc-08d3f789affc/e4cd7f3f785c3235104b605a1b3e1e79.png" />
        </motion.div>

        <motion.h1 initial={{
        opacity: 0,
        y: 20
      }} animate={{
        opacity: 1,
        y: 0
      }} transition={{
        delay: 0.4
      }} className="text-5xl md:text-7xl font-bold mb-6 text-white">
          Ademola Pagag McOyett
        </motion.h1>

        <motion.p initial={{
        opacity: 0,
        y: 20
      }} animate={{
        opacity: 1,
        y: 0
      }} transition={{
        delay: 0.6
      }} className="text-xl md:text-2xl text-white mb-8 max-w-3xl mx-auto">Cybersecurity Analyst | Digital Graphic Artist and Enthusiast  | Audio & Video Engineer </motion.p>

        <motion.p initial={{
        opacity: 0,
        y: 20
      }} animate={{
        opacity: 1,
        y: 0
      }} transition={{
        delay: 0.8
      }} className="text-lg text-white mb-12 max-w-3xl mx-auto leading-relaxed">
          From producing award-winning audio to protecting critical data. I bring a unique blend of creative problem-solving and technical expertise to the world of cybersecurity.
        </motion.p>

        <motion.div initial={{
        opacity: 0,
        y: 20
      }} animate={{
        opacity: 1,
        y: 0
      }} transition={{
        delay: 1
      }} className="flex flex-wrap gap-4 justify-center">
          <Button onClick={handleContactClick} className="bg-gradient-to-r from-green-400 to-blue-500 hover:from-green-500 hover:to-blue-600 text-white px-8 py-3 rounded-full text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-300">
            <Mail className="mr-2 h-5 w-5" />
            Get In Touch
          </Button>
          
          <Button onClick={handleDownloadCV} className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white px-8 py-3 rounded-full text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-300">
            <Download className="mr-2 h-5 w-5" />
            Download CV
          </Button>
        </motion.div>

        <motion.div initial={{
        opacity: 0,
        y: 20
      }} animate={{
        opacity: 1,
        y: 0
      }} transition={{
        delay: 1.2
      }} className="flex justify-center space-x-6 mt-12">
          <a href="#" onClick={() => toast({
          title: "Feature not implemented"
        })} className="text-gray-400 hover:text-white transition-colors duration-300 transform hover:scale-110">
            <Github className="h-8 w-8" />
          </a>
          <a href="#" onClick={() => toast({
          title: "Feature not implemented"
        })} className="text-gray-400 hover:text-white transition-colors duration-300 transform hover:scale-110">
            <Linkedin className="h-8 w-8" />
          </a>
          <a href={`mailto:dev@ademolamc.com`} className="text-gray-400 hover:text-white transition-colors duration-300 transform hover:scale-110">
            <Mail className="h-8 w-8" />
          </a>
        </motion.div>
      </motion.div>
    </section>;
};
export default Hero;