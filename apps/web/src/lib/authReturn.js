export function parseAuthReturn(url) {
  const parsed = new URL(url);
  const hash = new URLSearchParams(parsed.hash.slice(1));
  return {
    isCallback: ['/auth/callback', '/email-confirmed'].includes(parsed.pathname),
    hasProof: Boolean(parsed.searchParams.get('code') || hash.get('access_token') && hash.get('refresh_token')),
    recovery: hash.get('type') === 'recovery' || parsed.searchParams.get('mode') === 'recovery',
    error: hash.get('error_description') || parsed.searchParams.get('error_description') || hash.get('error') || parsed.searchParams.get('error')
  };
}
export const initialAuthReturn = typeof window === 'undefined' ? null : parseAuthReturn(window.location.href);
