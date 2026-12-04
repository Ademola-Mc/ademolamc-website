import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useAuthModal } from '@/contexts/AuthModalContext';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const { user, logout } = useAuth();
  const { onOpen } = useAuthModal();

  const handleScroll = () => {
    const offset = window.scrollY;
    if (offset > 50) {
      setScrolled(true);
    } else {
      setScrolled(false);
    }
  };

  useEffect(() => {
    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const scrollToSection = (id) => {
    // If not on the homepage, navigate there first
    if (location.pathname !== '/') {
        window.location.href = `/#${id}`;
    } else {
        const element = document.getElementById(id);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
        }
    }
    setIsOpen(false);
  };

  const navLinks = [
    { name: 'Home', path: '/', sectionId: 'home' },
    { name: 'About', path: '/', sectionId: 'about' },
    { name: 'Skills', path: '/', sectionId: 'skills' },
    { name: 'Projects', path: '/projects' },
    { name: 'Contact', path: '/', sectionId: 'contact' },
    { name: 'Blog', path: '/blog' },
  ];

  const NavLink = ({ item }) => {
    if (item.sectionId && location.pathname === '/') {
      return (
        <button
          onClick={() => scrollToSection(item.sectionId)}
          className="text-gray-300 hover:text-white transition-colors duration-300 text-lg"
        >
          {item.name}
        </button>
      );
    }
     if (item.sectionId && location.pathname !== '/') {
      return (
        <Link
          to={`/#${item.sectionId}`}
          onClick={() => setIsOpen(false)}
          className="text-gray-300 hover:text-white transition-colors duration-300 text-lg"
        >
          {item.name}
        </Link>
      );
    }
    return (
      <Link
        to={item.path}
        onClick={() => setIsOpen(false)}
        className={`text-gray-300 hover:text-white transition-colors duration-300 text-lg ${location.pathname === item.path ? 'text-cyan-400' : ''}`}
      >
        {item.name}
      </Link>
    );
  };

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled || isOpen || location.pathname !== '/' ? 'bg-black/80 backdrop-blur-lg shadow-lg' : 'bg-transparent'
      }`}
    >
      <div className="container mx-auto px-6 py-4 flex justify-between items-center">
        <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent">
          Ademola McOyett
        </Link>

        <div className="hidden md:flex items-center space-x-8">
          {navLinks.map((item) => (
            <NavLink key={item.name} item={item} />
          ))}
          {user ? (
            <Button onClick={logout} variant="outline" className="border-purple-500 text-purple-500 hover:bg-purple-500 hover:text-white">Logout</Button>
          ) : (
            <Button onClick={onOpen} className="bg-gradient-to-r from-purple-500 to-blue-500 text-white">Login / Sign Up</Button>
          )}
        </div>

        <div className="md:hidden">
          <Button onClick={() => setIsOpen(!isOpen)} variant="ghost" size="icon">
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </Button>
        </div>
      </div>

      {isOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="md:hidden bg-black/90"
        >
          <div className="flex flex-col items-center space-y-6 py-8">
            {navLinks.map((item) => (
              <NavLink key={item.name} item={item} />
            ))}
            {user ? (
              <Button onClick={() => { logout(); setIsOpen(false); }} variant="outline" className="border-purple-500 text-purple-500 hover:bg-purple-500 hover:text-white">Logout</Button>
            ) : (
              <Button onClick={() => { onOpen(); setIsOpen(false); }} className="bg-gradient-to-r from-purple-500 to-blue-500 text-white">Login / Sign Up</Button>
            )}
          </div>
        </motion.div>
      )}
    </motion.nav>
  );
};

export default Navbar;