import React, { useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { CheckCircle, Home } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const EmailConfirmationPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate('/');
    }, 5000);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <>
      <Helmet>
        <title>Email Confirmed - Ademola McOyett</title>
        <meta name="description" content="Your email has been successfully confirmed." />
      </Helmet>
      <div className="min-h-screen bg-black flex items-center justify-center text-white">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="text-center p-8 max-w-md w-full bg-gray-900/50 rounded-2xl shadow-2xl border border-white/10"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 260, damping: 20 }}
          >
            <CheckCircle className="h-20 w-20 text-green-400 mx-auto mb-6" />
          </motion.div>
          <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-green-400 to-blue-500 bg-clip-text text-transparent">
            Success!
          </h1>
          <p className="text-lg text-gray-300 mb-8">
            Your email has been successfully confirmed. You will be redirected to the homepage shortly.
          </p>
          <Link to="/">
            <Button className="bg-gradient-to-r from-purple-500 to-blue-500 text-white font-bold py-3 px-6 rounded-lg hover:opacity-90 transition-opacity duration-300">
              <Home className="mr-2 h-5 w-5" />
              Go to Homepage
            </Button>
          </Link>
        </motion.div>
      </div>
    </>
  );
};

export default EmailConfirmationPage;