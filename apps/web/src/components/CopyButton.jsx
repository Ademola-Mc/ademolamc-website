import React, { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { copyText } from '@/lib/clipboard';

// Copies `text` and shows the result for 2s; a live region announces it. Not rendered where the
// browser has no Clipboard API (old browsers, pages not served over HTTPS).
// Design: docs/superpowers/specs/2026-12-05-contact-card-design.md
const RESET_MS = 2000;
const MESSAGES = { idle: '', copied: 'Copied', failed: 'Couldn’t copy' };

export default function CopyButton({ text, label }) {
  const [state, setState] = useState('idle');

  useEffect(() => {
    if (state === 'idle') return undefined;
    const timer = window.setTimeout(() => setState('idle'), RESET_MS);
    return () => window.clearTimeout(timer);
  }, [state]);

  if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) return null;
  const copy = async () => setState(await copyText(text) ? 'copied' : 'failed');
  const Icon = state === 'copied' ? Check : Copy;
  return <>
    <button type="button" className="contact-copy" aria-label={label} data-state={state} onClick={copy}>
      <Icon aria-hidden="true" /><span aria-hidden="true">{MESSAGES[state] || 'Copy'}</span>
    </button>
    <span className="sr-only" role="status">{MESSAGES[state]}</span>
  </>;
}
