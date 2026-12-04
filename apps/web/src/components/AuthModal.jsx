import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useAuth } from '@/contexts/AuthContext';
import { useAuthModal } from '@/contexts/AuthModalContext';
import { requireSupabase } from '@/lib/supabaseClient';
export default function AuthModal() {
  const {
    isOpen,
    onClose
  } = useAuthModal();
  const {
    login,
    signup
  } = useAuth();
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  function change(next) {
    setMode(next);
    setError('');
    setMessage('');
    setPassword('');
  }
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    try {
      if (mode === 'reset') {
        const {
          error
        } = await requireSupabase().auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin + '/auth/callback?mode=recovery'
        });
        if (error) throw error;
        setMessage('If an account exists for that email, you’ll receive a recovery link.');
      } else if (mode === 'signup') {
        const result = await signup(email, password, {
          name
        });
        if (result.session) onClose();else setMessage('Check your inbox to confirm your email, then return here to sign in.');
      } else {
        await login(email, password);
        onClose();
      }
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }
  return <Dialog open={isOpen} onOpenChange={open => {
    if (!open) onClose();
  }}><DialogContent className="auth-dialog"><DialogHeader><DialogTitle>{mode === 'reset' ? 'Reset your password' : 'Join the conversation'}</DialogTitle><DialogDescription>{mode === 'reset' ? 'We’ll email you a recovery link.' : 'Sign in to comment. Your place in the article stays unchanged.'}</DialogDescription></DialogHeader>
 {mode !== 'reset' && <div className="auth-modes"><button aria-pressed={mode === 'login'} onClick={() => change('login')}>Sign in</button><button aria-pressed={mode === 'signup'} onClick={() => change('signup')}>Create account</button></div>}
 <form className="auth-form" onSubmit={submit}>{mode === 'signup' && <><label htmlFor="auth-name">Full name</label><input id="auth-name" autoComplete="name" value={name} onChange={e => setName(e.target.value)} required /></>}<label htmlFor="auth-email">Email</label><input id="auth-email" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} required />{mode !== 'reset' && <><label htmlFor="auth-password">Password</label><div className="password-field"><input id="auth-password" type={show ? 'text' : 'password'} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} minLength={mode === 'signup' ? 8 : undefined} required value={password} onChange={e => setPassword(e.target.value)} aria-describedby={mode === 'signup' ? 'password-help' : undefined} /><button type="button" aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show} onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button></div>{mode === 'signup' && <p id="password-help" className="muted">At least 8 characters.</p>}</>}{error && <p role="alert" className="form-error">{error}</p>}{message && <p role="status">{message}</p>}<button disabled={busy} className="button-primary">{busy ? 'Please wait…' : mode === 'reset' ? 'Send recovery link' : mode === 'signup' ? 'Create account' : 'Sign in'}</button></form><button className="text-link" onClick={() => change(mode === 'reset' ? 'login' : 'reset')}>{mode === 'reset' ? 'Back to sign in' : 'Forgot your password?'}</button></DialogContent></Dialog>;
}
