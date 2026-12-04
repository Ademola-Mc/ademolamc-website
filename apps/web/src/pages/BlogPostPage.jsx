import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Calendar, User, Loader2 } from 'lucide-react';
import supabase from '@/lib/supabaseClient';
import Comments from '@/components/Comments';

const BlogPostPage = () => {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPost = async () => {
      setLoading(true);
      try {
        const { data: record } = await supabase.from('blog_posts').select('*').eq('id', id).single().throwOnError();
        setPost(record);
      } catch (err) {
        if (!err?.isAbort) {
          console.error('Error fetching blog post:', err);
          setPost(null);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [id]);

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(String(dateString).replace(' ', 'T')).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-black">
        <Loader2 className="h-12 w-12 text-purple-500 animate-spin" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-black text-white">
        <h1 className="text-4xl font-bold mb-4">Post Not Found</h1>
        <p className="text-lg text-gray-400">The blog post you are looking for does not exist.</p>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>{post.title} - Ademola McOyett Blog</title>
        <meta name="description" content={post.excerpt} />
      </Helmet>
      <div className="pt-24 pb-20 bg-black text-white">
        <div className="container mx-auto px-6 max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <p className="text-sm text-purple-400 mb-2 font-semibold">{post.category}</p>
            <h1 className="text-4xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
              {post.title}
            </h1>
            <div className="flex items-center justify-center space-x-4 text-sm text-gray-500 mb-6">
              <div className="flex items-center space-x-2">
                <User className="h-4 w-4" />
                <span>{post.author}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Calendar className="h-4 w-4" />
                <span>{formatDate(post.published_at)}</span>
              </div>
            </div>
            <div className="w-24 h-1 bg-gradient-to-r from-purple-500 to-blue-500 mx-auto rounded-full mt-6"></div>
          </motion.div>

          <motion.article
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="prose prose-invert lg:prose-xl max-w-none mx-auto bg-gray-900/50 rounded-2xl p-8 border border-white/10"
          >
            <p className="whitespace-pre-wrap">{post.content}</p>
          </motion.article>

          <Comments postId={post.id} />
        </div>
      </div>
    </>
  );
};

export default BlogPostPage;