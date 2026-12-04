import React, { useState, useEffect, useCallback } from 'react';
import { requireSupabase } from '@/lib/supabaseClient';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useAuthModal } from '@/contexts/AuthModalContext';
import { Loader2, MessageSquare } from 'lucide-react';
const displayName = comment => {
  return comment.profile?.full_name || 'Anonymous';
};
const Comments = ({
  postId
}) => {
  const {
    user,
    logout
  } = useAuth();
  const {
    onOpen
  } = useAuthModal();
  const {
    toast
  } = useToast();
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const fetchComments = useCallback(async () => {
    setLoading(true);
    try {
      const {
        data: records
      } = await requireSupabase().from('comments').select('*, profile:profiles(full_name)').eq('post_id', postId).order('created_at', {
        ascending: false
      }).throwOnError();
      setComments(records);
      setError(null);
    } catch (err) {
      if (!err?.isAbort) setError('Could not load comments.');
    } finally {
      setLoading(false);
    }
  }, [postId]);
  useEffect(() => {
    fetchComments();
  }, [fetchComments]);
  const handleSubmitComment = async e => {
    e.preventDefault();
    if (!newComment.trim()) return;
    if (!user) {
      toast({
        variant: 'destructive',
        title: 'Authentication required',
        description: 'You must be logged in to post a comment.'
      });
      onOpen();
      return;
    }
    setSubmitting(true);
    try {
      const {
        data: record
      } = await requireSupabase().from('comments').insert({
        post_id: postId,
        user_id: user.id,
        content: newComment.trim()
      }).select('*, profile:profiles(full_name)').single().throwOnError();
      setComments(current => [record, ...current]);
      setNewComment('');
      toast({
        title: 'Success!',
        description: 'Your comment has been posted.'
      });
    } catch (err) {
      toast({
        variant: 'destructive',
        title: 'Failed to post comment',
        description: err?.message || 'Please try again.'
      });
    } finally {
      setSubmitting(false);
    }
  };
  const formatDate = dateString => {
    if (!dateString) return '';
    return new Date(dateString.replace(' ', 'T')).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };
  return <div className="mt-8 pt-8 border-t border-white/10">
      <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
        <MessageSquare className="mr-3 h-6 w-6 text-purple-400" />
        Comments ({comments.length})
      </h2>
      {user ? <><button className="text-link mb-4" onClick={async () => {
        try {
          await logout();
        } catch (err) {
          toast({
            variant: "destructive",
            title: "Could not sign out",
            description: err.message
          });
        }
      }}>Sign out</button><form onSubmit={handleSubmitComment} className="mb-8">
          <label htmlFor="comment-body" className="block mb-2">Your comment</label>
          <Textarea id="comment-body" maxLength={5000} value={newComment} onChange={e => setNewComment(e.target.value)} placeholder="Write a comment..." className="bg-gray-800 border-gray-700 text-white" />
          <Button type="submit" disabled={submitting || !newComment.trim()} className="mt-4 bg-purple-600 hover:bg-purple-700">
            {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Post Comment
          </Button>
        </form></> : <div className="text-center p-6 bg-gray-900/50 rounded-lg mb-8">
          <p className="text-gray-400">Want to join the conversation?</p>
          <Button onClick={onOpen} variant="link" className="text-purple-400 text-lg">
            Log in to post a comment
          </Button>
        </div>}
      {loading ? <div className="flex justify-center items-center h-24" role="status" aria-label="Loading comments">
          <Loader2 className="h-8 w-8 text-purple-500 animate-spin" />
        </div> : error ? <div role="alert"><p>{error}</p><button className="button-secondary" onClick={fetchComments}>Try again</button></div> : comments.length === 0 ? <p className="text-center text-gray-400">No comments yet. Be the first to share your thoughts.</p> : <div className="space-y-6">
          {comments.map(comment => <div key={comment.id} className="flex items-start space-x-4">
              <div className="flex-shrink-0">
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center font-bold text-white">
                  {displayName(comment)[0].toUpperCase()}
                </div>
              </div>
              <div className="flex-grow">
                <div className="flex items-center space-x-3">
                  <p className="font-semibold text-white">{displayName(comment)}</p>
                  <p className="text-xs text-gray-400">{formatDate(comment.created_at)}</p>
                </div>
                <p className="text-gray-300 mt-1">{comment.content}</p>
              </div>
            </div>)}
        </div>}
    </div>;
};
export default Comments;
