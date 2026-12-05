import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { captureStill } from '@/lib/backgroundStill';
const BinaryRays2 = lazy(() => import('@/components/shaders/BinaryRays2.tsx'));
class BackgroundBoundary extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFailure(); }
  render() { return this.state.failed ? null : this.props.children; }
}
// The shader runtime is about 390 KB compressed and keeps the GPU busy, so data-saver mode, slow
// connections and reduced-motion visitors keep the static background from glass.css. Phones run it
// too (the library caps them at 1.5x pixel density); without WebGPU it reports unavailable and the
// static background stays.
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
  const [still, setStill] = useState(null);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const layer = useRef(null);
  const capturing = useRef(false);
  useEffect(() => {
    const motion = window.matchMedia(REDUCED_MOTION);
    const preference = () => setAllowed(!motion.matches && !constrainedConnection());
    const visibility = () => setVisible(!document.hidden);
    preference(); visibility();
    motion.addEventListener('change', preference);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      motion.removeEventListener('change', preference);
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
  // Free the previous still whenever it is replaced or the background goes away.
  useEffect(() => () => { if (still) URL.revokeObjectURL(still); }, [still]);
  const fail = () => setFailed(true);
  // Pausing freezes the ASCII where it is: the current frame becomes a still and the shader stops.
  const toggle = async () => {
    if (paused) { setPaused(false); return; }
    if (capturing.current) return;
    capturing.current = true;
    setStill(await captureStill(layer.current?.querySelector('canvas')));
    capturing.current = false;
    setPaused(true);
  };
  // On resume the still stays underneath until the shader draws again, so there is no flash.
  const shaderReady = () => { setReady(true); if (!paused) setStill(null); };
  const active = allowed && started && !failed;
  return <>
    {active && still && <div className="shader-background shader-still" aria-hidden="true"><img src={still} alt="" /></div>}
    {active && visible && !paused && <div ref={layer} className="shader-background" aria-hidden="true">
      <BackgroundBoundary onFailure={fail}><Suspense fallback={null}>
        <BinaryRays2 onReady={shaderReady} onUnavailable={fail} />
      </Suspense></BackgroundBoundary>
    </div>}
    {active && ready && <button type="button" className="shader-motion-toggle" aria-pressed={paused} onClick={toggle}>
      {/* Phones show only the icon, so the fixed button covers less of the page; the label stays for screen readers. */}
      <svg className="shader-motion-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
        {paused ? <path d="M5 2.5v11l8.5-5.5z" /> : <path d="M4 3h3v10H4zm5 0h3v10H9z" />}
      </svg>
      <span className="shader-motion-label">{paused ? 'Resume background' : 'Pause background'}</span>
    </button>}
  </>;
}
