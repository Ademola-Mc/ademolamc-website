import React, { useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Router } from 'react-router-dom';
import { createBrowserHistory } from '@remix-run/router';
import { fadesBetween } from '@/lib/pageFade';

// The new page may still be loading its code or its data. Keep showing the old page for up to 250 ms,
// so the fade usually lands on the page rather than on "Loading…". Timers rather than animation
// frames, as the browser renders nothing while it waits.
const pageReady = () => new Promise(resolve => {
  const start = performance.now();
  const check = () => !document.querySelector('#main-content [data-route-loading]') || performance.now() - start > 250 ? resolve() : setTimeout(check, 16);
  check();
});

// BrowserRouter with a cross-fade between pages. The View Transitions API keeps a picture of the old
// page and fades it into the new one (timed in glass.css). A plain opacity fade can't be used: any
// ancestor below full opacity cuts the glass cards off from the background they blur, so they would
// snap into focus as it ended. Links within a page, a new query, reduced motion and browsers without
// the API keep the instant swap.
export default function TransitionRouter({ children }) {
  const historyRef = useRef(null);
  if (!historyRef.current) historyRef.current = createBrowserHistory({ window, v5Compat: true });
  const history = historyRef.current;
  const [state, setState] = useState({ action: history.action, location: history.location });
  const shown = useRef(history.location);
  useLayoutEffect(() => history.listen(update => {
    const fade = fadesBetween(shown.current, update.location) && typeof document.startViewTransition === 'function' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    shown.current = update.location;
    if (!fade) {
      setState(update);
      return;
    }
    document.startViewTransition(() => {
      flushSync(() => setState(update));
      return pageReady();
    });
  }), [history]);
  return <Router location={state.location} navigationType={state.action} navigator={history}>{children}</Router>;
}
