// Pointer light and refraction for the glass surfaces styled in src/glass.css.
// Design: docs/superpowers/specs/2026-12-04-glass-design.md

// Must match the "/* glass surfaces */" rule in src/glass.css (tests/core.test.mjs checks this).
export const GLASS_SURFACES = ['.site-header', '.hero-portrait', '.project-card', '.capability', '.query-state', '.project-overview', '.case-study', '.auth-dialog', '.article-list article', '.education-item', '.contact-details'];

const percent = (value, start, size) => size > 0 ? Math.round(Math.min(100, Math.max(0, (value - start) / size * 100)) * 10) / 10 : 0;

// Where the pointer sits on a surface, as percentages of its box (0–100, one decimal place).
export function glintPosition(rect, x, y) {
  return {mx: percent(x, rect.left, rect.width), my: percent(y, rect.top, rect.height)};
}
