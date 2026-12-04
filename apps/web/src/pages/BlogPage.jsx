import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Rss, Calendar, User, Loader2 } from 'lucide-react';
import supabase from '@/lib/supabaseClient';
import { Link } from 'react-router-dom';

const BlogPage = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPosts = async () => {
      setLoading(true);
      try {
        const { data: records } = await supabase.from('blog_posts').select('*').order('published_at', { ascending: false }).throwOnError();
        setPosts(records);
      } catch (err) {
        if (!err?.isAbort) console.error('Error fetching blog posts:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(String(dateString).replace(' ', 'T')).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <>
      <Helmet>
        <title>Blog - Ademola McOyett</title>
        <meta name="description" content="Weekly insights on cybersecurity, technology, and career development from Ademola McOyett." />
      </Helmet>
      <div className="pt-24 pb-20 bg-black">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h1 className="text-5xl md:text-7xl font-bold mb-4 bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
              Weekly Insights
            </h1>
            <p className="text-xl text-gray-400">
              Exploring the latest in cybersecurity, technology, and professional growth.
            </p>
            <div className="w-24 h-1 bg-gradient-to-r from-purple-500 to-blue-500 mx-auto rounded-full mt-6"></div>
          </motion.div>

          {loading ? (
            <div className="flex justify-center items-center h-64">
              <Loader2 className="h-12 w-12 text-purple-500 animate-spin" />
            </div>
          ) : (
            <div className="space-y-16">
              {posts.map((post, index) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.2 }}
                  className="bg-gray-900/50 rounded-2xl overflow-hidden shadow-2xl border border-white/10 p-8"
                >
                  <p className="text-sm text-purple-400 mb-2 font-semibold">{post.category}</p>
                  <h2 className="text-3xl font-bold text-white mb-4">{post.title}</h2>
                  <div className="flex items-center space-x-4 text-sm text-gray-500 mb-6">
                      <div className="flex items-center space-x-2">
                          <User className="h-4 w-4" />
                          <span>{post.author}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                          <Calendar className="h-4 w-4" />
                          <span>{formatDate(post.published_at)}</span>
                      </div>
                  </div>
                  <p className="text-gray-300 leading-relaxed mb-6">{post.excerpt}</p>
                  <Link to={`/blog/${post.id}`} className="text-purple-400 hover:underline mt-4 inline-block">
                    Read More &rarr;
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
          
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="text-center mt-20"
          >
            <Rss className="h-12 w-12 mx-auto text-gray-600 mb-4" />
            <h3 className="text-2xl font-bold text-white">More Posts Coming Soon!</h3>
            <p className="text-gray-500 mt-2">Stay tuned for more articles and deep dives.</p>
          </motion.div>

        </div>
      </div>
    </>
  );
};

export default BlogPage;