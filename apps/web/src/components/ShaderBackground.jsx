import React, { lazy, Suspense, useEffect, useState } from 'react';
const BinaryRays2 = lazy(() => import('@/components/shaders/BinaryRays2.tsx'));
class BackgroundBoundary extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFailure(); }
  render() { return this.state.failed ? null : this.props.children; }
}
// The shader runtime is about 390 KB compressed and keeps the GPU busy, so phones, data-saver
// mode, slow connections and reduced-motion visitors keep the static background from glass.css.
const WIDE_SCREEN = '(min-width: 768px)';
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';
function constrainedConnection() {
  const connection = navigator.connection;
  return Boolean(connection && (connection.saveData || /2g|3g/.test(connection.effectiveType || '')));
}
export default function ShaderBackground() {
  const [allowed, setAllowed] = useState(false);
  const [started, setStarted] = useState(false);
  const [visible, setVisible] = useState(true);
  const [paused, setPaused] = useState(false);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const motion = window.matchMedia(REDUCED_MOTION);
    const wide = window.matchMedia(WIDE_SCREEN);
    const preference = () => setAllowed(!motion.matches && wide.matches && !constrainedConnection());
    const visibility = () => setVisible(!document.hidden);
    preference(); visibility();
    motion.addEventListener('change', preference);
    wide.addEventListener('change', preference);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      motion.removeEventListener('change', preference);
      wide.removeEventListener('change', preference);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, []);
  // Start only once the page has loaded and the browser is idle, so the shader never delays the content.
  useEffect(() => {
    if (!allowed || started) return undefined;
    let idle;
    let timer;
    const begin = () => {
      if ('requestIdleCallback' in window) idle = window.requestIdleCallback(() => setStarted(true), { timeout: 3000 });
      else timer = window.setTimeout(() => setStarted(true), 1000);
    };
    if (document.readyState === 'complete') begin();
    else window.addEventListener('load', begin, { once: true });
    return () => {
      window.removeEventListener('load', begin);
      if (idle !== undefined) window.cancelIdleCallback(idle);
      window.clearTimeout(timer);
    };
  }, [allowed, started]);
  const fail = () => setFailed(true);
  const active = allowed && started && !failed;
  return <>
    {active && visible && !paused && <div className="shader-background" aria-hidden="true">
      <BackgroundBoundary onFailure={fail}><Suspense fallback={null}>
        <BinaryRays2 onReady={() => setReady(true)} onUnavailable={fail} />
      </Suspense></BackgroundBoundary>
    </div>}
    {active && ready && <button type="button" className="shader-motion-toggle" aria-pressed={paused} onClick={() => setPaused(value => !value)}>{paused ? 'Resume background' : 'Pause background'}</button>}
  </>;
}
