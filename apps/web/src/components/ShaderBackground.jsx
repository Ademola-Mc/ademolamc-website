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
// connections and reduced-motion visitors keep the still of the ASCII from glass.css. Phones run it
// too (the library caps them at 1.5x pixel density); without WebGPU it reports unavailable and the
// still stays.
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';
function constrainedConnection() {
  const connection = navigator.connection;
  return Boolean(connection && (connection.saveData || /2g|3g/.test(connection.effectiveType || '')));
}
// One mount of the live shader. It is clear until its first frame is drawn, then fades in over the
// still underneath (glass.css); onShown runs once the fade has finished.
function LiveShader({ layer, onReady, onShown, onFailure }) {
  const [drawn, setDrawn] = useState(false);
  const ready = () => { setDrawn(true); onReady(); };
  const faded = event => { if (event.target === event.currentTarget && event.propertyName === 'opacity') onShown(); };
  return <div ref={layer} className="shader-background shader-live" data-drawn={drawn} aria-hidden="true" onTransitionEnd={faded}>
    <BackgroundBoundary onFailure={onFailure}><Suspense fallback={null}>
      <BinaryRays2 onReady={ready} onUnavailable={onFailure} />
    </Suspense></BackgroundBoundary>
  </div>;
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
  // On resume the paused frame stays underneath until the shader has faded back in over it.
  const shaderReady = () => setReady(true);
  const shaderShown = () => setStill(null);
  const active = allowed && started && !failed;
  return <>
    {active && still && <div className="shader-background shader-still" aria-hidden="true"><img src={still} alt="" /></div>}
    {active && visible && !paused && <LiveShader layer={layer} onReady={shaderReady} onShown={shaderShown} onFailure={fail} />}
    {active && ready && <button type="button" className="shader-motion-toggle" aria-pressed={paused} onClick={toggle}>
      {/* An icon button; the label shows as a tooltip on hover and focus (glass.css) and names it for screen readers. */}
      <svg className="shader-motion-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
        {paused ? <path d="M5 2.5v11l8.5-5.5z" /> : <path d="M4 3h3v10H4zm5 0h3v10H9z" />}
      </svg>
      <span className="shader-motion-label">{paused ? 'Resume background' : 'Pause background'}</span>
    </button>}
  </>;
}
