import React from 'react';
// A text arrow after a link's words. It nudges 3px the way it points when the link is hovered or
// focused (glass.css, .arrow). The glyph sits in an inline-block inside its box, so a link's underline
// stays under the words and does not move with the arrow. Screen readers skip the glyph; an outward
// arrow marks a link that opens in a new tab, so it says so in words instead.
const GLYPHS = { right: '→', left: '←', out: '↗' };
export default function Arrow({ to = 'right' }) {
  return <><span className="arrow-box" aria-hidden="true"><span className="arrow" data-dir={to}>{GLYPHS[to]}</span></span>{to === 'out' && <span className="sr-only"> (opens in a new tab)</span>}</>;
}
