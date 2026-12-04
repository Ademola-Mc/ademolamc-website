import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { authReturnResult, requireSupabase } from '@/lib/supabaseClient';
import PageMeta from '@/components/PageMeta';
export default function AuthCallback() {
  const [state, setState] = useState({
    status: 'loading'
  });
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    (authReturnResult || Promise.reject(new Error('Open the latest confirmation or recovery link from your email.'))).then(result => {
      if (active) setState({
        status: result.recovery ? 'recovery' : 'success'
      });
    }).catch(err => {
      if (active) setState({
        status: 'error',
        message: err.message
      });
    });
    return () => {
      active = false;
    };
  }, []);
  async function update(e) {
    e.preventDefault();
    setError('');
    if (password !== confirm) {
      setError('The passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      const {
        error
      } = await requireSupabase().auth.updateUser({
        password
      });
      if (error) throw error;
      setState({
        status: 'updated'
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return <section className="site-container page-section auth-page"><PageMeta title="Account verification" description="Complete your account action." noindex />{state.status === 'loading' ? <p role="status">Verifying your link…</p> : state.status === 'error' ? <><h1>We couldn’t verify this link.</h1><p role="alert">{state.message}</p><Link className="button-primary" to="/blog">Return to insights</Link><p className="muted">Open an article’s sign-in dialog to request a new password recovery link.</p></> : state.status === 'recovery' ? <><h1>Choose a new password.</h1><form onSubmit={update} className="auth-form"><label htmlFor="new-password">New password</label><input id="new-password" type={show ? 'text' : 'password'} autoComplete="new-password" required minLength={8} value={password} onChange={e => setPassword(e.target.value)} /><label htmlFor="confirm-password">Confirm new password</label><input id="confirm-password" type={show ? 'text' : 'password'} autoComplete="new-password" required minLength={8} value={confirm} onChange={e => setConfirm(e.target.value)} /><button className="text-link" type="button" aria-pressed={show} onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'} passwords</button>{error && <p role="alert">{error}</p>}<button className="button-primary" disabled={busy}>{busy ? 'Updating…' : 'Update password'}</button></form></> : <><h1>{state.status === 'updated' ? 'Password updated.' : 'You’re signed in.'}</h1><p>Your account action is complete.</p><Link className="button-primary" to="/blog">Explore insights →</Link></>}</section>;
}
