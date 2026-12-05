// Pointer light and refraction for the glass surfaces styled in src/glass.css.
// Design: docs/superpowers/specs/2026-12-04-glass-design.md

// Must match the "/* glass surfaces */" rule in src/glass.css (tests/core.test.mjs checks this).
export const GLASS_SURFACES = ['.site-header', '.hero-portrait', '.project-card', '.capability', '.query-state', '.project-overview', '.case-study', '.auth-dialog', '.article-list article', '.education-item', '.contact-details'];

const percent = (value, start, size) => size > 0 ? Math.round(Math.min(100, Math.max(0, (value - start) / size * 100)) * 10) / 10 : 0;

// Where the pointer sits on a surface, as percentages of its box (0–100, one decimal place).
export function glintPosition(rect, x, y) {
  return {mx: percent(x, rect.left, rect.width), my: percent(y, rect.top, rect.height)};
}

// Turns on refraction (Chromium only) and the pointer glint (mouse or trackpad, motion allowed).
// Returns a function that removes the listeners again.
export function startGlass(win = window) {
  const doc = win.document;
  // Only Chromium exposes userAgentData, and only Chromium renders SVG filters in backdrop-filter;
  // elsewhere that declaration would drop the blur entirely.
  if (win.navigator.userAgentData) doc.documentElement.classList.add('glass-refract');
  const finePointer = win.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reducedMotion = win.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!finePointer || reducedMotion) return () => {};

  const selector = GLASS_SURFACES.join(',');
  let pointer = null;
  let active = null;
  let frame = 0;
  const rest = el => {
    el.style.removeProperty('--mx');
    el.style.removeProperty('--my');
  };
  const update = () => {
    frame = 0;
    const surface = pointer ? doc.elementFromPoint(pointer.x, pointer.y)?.closest(selector) ?? null : null;
    if (active && active !== surface) rest(active);
    active = surface;
    if (!surface) return;
    const {mx, my} = glintPosition(surface.getBoundingClientRect(), pointer.x, pointer.y);
    surface.style.setProperty('--mx', `${mx}%`);
    surface.style.setProperty('--my', `${my}%`);
  };
  const schedule = () => {
    if (!frame) frame = win.requestAnimationFrame(update);
  };
  const onMove = event => {
    pointer = {x: event.clientX, y: event.clientY};
    schedule();
  };
  const onLeave = () => {
    pointer = null;
    schedule();
  };
  doc.addEventListener('pointermove', onMove, {passive: true});
  doc.documentElement.addEventListener('pointerleave', onLeave);
  win.addEventListener('scroll', schedule, {passive: true});
  return () => {
    doc.removeEventListener('pointermove', onMove);
    doc.documentElement.removeEventListener('pointerleave', onLeave);
    win.removeEventListener('scroll', schedule);
    if (frame) win.cancelAnimationFrame(frame);
    if (active) rest(active);
    active = null;
  };
}
