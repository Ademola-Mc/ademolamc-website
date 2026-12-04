import { initialAuthReturn } from './authReturn';
import { createClient } from '@supabase/supabase-js';
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Without these settings the static pages still render; anything that needs Supabase shows its
// own "couldn't load" state instead of the whole site failing to start.
if (!url || !key) console.error('Supabase is not configured: set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (see apps/web/.env.example) and rebuild.');
const supabase = url && key ? createClient(url, key) : null;
export default supabase;
export function requireSupabase() {
  if (!supabase) throw new Error('This content is temporarily unavailable. Please try again later.');
  return supabase;
}

// Preserve callback evidence before the SDK consumes and clears the URL tokens.
export const authReturnResult = initialAuthReturn?.isCallback ? (async () => {
  if (initialAuthReturn.error) throw new Error(initialAuthReturn.error);
  if (!initialAuthReturn.hasProof) throw new Error('This link is missing or has already been used. Request a fresh email link.');
  const client = requireSupabase();
  const {
    data: {
      session
    },
    error
  } = await client.auth.getSession();
  if (error || !session) throw error || new Error('This link has expired. Request a fresh email link.');
  const {
    data,
    error: userError
  } = await client.auth.getUser();
  if (userError || !data.user) throw userError || new Error('Unable to verify your session.');
  return {
    user: data.user,
    recovery: initialAuthReturn.recovery
  };
})() : null;
// The route consumes the result after lazy loading; avoid an early unhandled rejection.
authReturnResult?.catch(() => {});
