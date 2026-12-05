// Turn maths for the 3D skills carousel (src/components/SkillCarousel.jsx). No browser globals.
// Design: docs/superpowers/specs/2026-12-05-skills-carousel-design.md

// Which panel faces the viewer after `turn` steps; turn may be negative or past the last panel.
export function frontIndex(turn, count) {
  return ((turn % count) + count) % count;
}

// The ring's rotation in degrees: each step turns it by one panel's share of the circle.
export function ringAngle(turn, count) {
  return -turn * (360 / count);
}

// The turn that brings panel `target` to the front, going whichever way round is shorter.
export function shortestTurn(turn, target, count) {
  let delta = frontIndex(target - frontIndex(turn, count), count);
  if (delta > count / 2) delta -= count;
  return turn + delta;
}

// A finished swipe as a step: 1 (finger moved left: next), -1 (right: previous), or 0 when the
// move was too short or mostly vertical (that is the page scrolling).
export function swipeDirection(dx, dy, threshold = 40) {
  if (Math.abs(dx) < threshold || Math.abs(dx) <= Math.abs(dy)) return 0;
  return dx < 0 ? 1 : -1;
}
