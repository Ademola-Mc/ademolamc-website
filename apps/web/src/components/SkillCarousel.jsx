import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { frontIndex, ringAngle, shortestTurn, swipeDirection } from '@/lib/carousel';
import Arrow from '@/components/Arrow';

// Tall glass panels on a 3D ring that keeps turning while the mouse is over it. children is the
// section's heading: on wide screens it sits in a left column with the arrows and dots, beside the ring.
// Design: docs/superpowers/specs/2026-12-05-skills-carousel-design.md
const FIRST_STEP_MS = 1000; // a quick pass over the ring does not turn it
const STEP_MS = 2500; // 0.9s turn (glass.css) + 1.6s rest to read and click
const HOVER = '(hover: hover) and (pointer: fine)';
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

// Where a panel sits relative to the front one: front, side (a sliver) or back (hidden).
function place(index, front, count) {
  const offset = frontIndex(index - front, count);
  if (offset === 0) return 'front';
  return offset === 1 || offset === count - 1 ? 'side' : 'back';
}

export default function SkillCarousel({ skills, children }) {
  const count = skills.length;
  const [turn, setTurn] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const [canAutoTurn, setCanAutoTurn] = useState(false);
  const swipe = useRef(null);
  const front = frontIndex(turn, count);

  useEffect(() => {
    const hover = window.matchMedia(HOVER);
    const motion = window.matchMedia(REDUCED_MOTION);
    const update = () => setCanAutoTurn(hover.matches && !motion.matches);
    update();
    hover.addEventListener('change', update);
    motion.addEventListener('change', update);
    return () => {
      hover.removeEventListener('change', update);
      motion.removeEventListener('change', update);
    };
  }, []);

  // Turn while the mouse is over the ring; hold still while a keyboard user is inside it.
  useEffect(() => {
    if (!canAutoTurn || !hovered || keyboardFocus) return undefined;
    let timer = window.setTimeout(function next() {
      setTurn(value => value + 1);
      timer = window.setTimeout(next, STEP_MS);
    }, FIRST_STEP_MS);
    return () => window.clearTimeout(timer);
  }, [canAutoTurn, hovered, keyboardFocus]);

  const step = delta => setTurn(value => value + delta);
  const goTo = target => setTurn(value => shortestTurn(value, target, count));
  const onKeyDown = event => {
    const delta = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!delta) return;
    event.preventDefault();
    // From a panel's link, move focus to the next panel's link (its onFocus turns the ring), so
    // focus never stays on a panel that has turned away.
    const links = event.target.closest('.skill-panel') && event.currentTarget.querySelectorAll('.skill-panel .text-link');
    if (links) links[frontIndex(front + delta, count)].focus();
    else step(delta);
  };
  // Mouse clicks also focus buttons; only keyboard focus (:focus-visible) stops the turning.
  const onFocus = event => setKeyboardFocus(event.target.matches(':focus-visible'));
  const onBlur = event => {
    if (!event.currentTarget.contains(event.relatedTarget)) setKeyboardFocus(false);
  };
  const onPointerEnter = event => { if (event.pointerType === 'mouse') setHovered(true); };
  const onPointerLeave = event => { if (event.pointerType === 'mouse') setHovered(false); };
  const onPointerDown = event => {
    swipe.current = event.pointerType === 'mouse' ? null : { x: event.clientX, y: event.clientY };
  };
  const onPointerUp = event => {
    const start = swipe.current;
    swipe.current = null;
    if (!start) return;
    const direction = swipeDirection(event.clientX - start.x, event.clientY - start.y);
    if (direction) step(direction);
  };

  return <div className="skill-carousel" role="region" aria-label="Skills" onKeyDown={onKeyDown} onFocus={onFocus} onBlur={onBlur}>
    <div className="skill-intro">{children}</div>
    <div className="skill-stage" onPointerEnter={onPointerEnter} onPointerLeave={onPointerLeave}
      onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => { swipe.current = null; }}>
      <ul className="skill-ring" style={{ transform: `translateZ(calc(var(--skill-radius) * -1)) rotateY(${ringAngle(turn, count)}deg)` }}>
        {skills.map(({ icon: Icon, title, description, category }, index) =>
          <li key={title} className="capability skill-panel" data-place={place(index, front, count)} style={{ '--skill-angle': `${index * 360 / count}deg` }}>
            <Icon className="skill-icon" aria-hidden="true" />
            <h3>{title}</h3>
            <p>{description}</p>
            {/* Tabbing to a hidden panel's link turns that panel to the front first. */}
            <Link className="text-link" to={'/projects?category=' + category} onFocus={() => goTo(index)}>Explore related work <Arrow /></Link>
          </li>)}
      </ul>
    </div>
    <div className="skill-controls">
      <button type="button" className="skill-step" aria-label="Show previous skill" onClick={() => step(-1)}><ChevronLeft aria-hidden="true" /></button>
      <div className="skill-dots">
        {skills.map(({ title }, index) =>
          <button key={title} type="button" className="skill-dot" aria-label={'Show ' + title} aria-current={index === front ? 'true' : undefined} onClick={() => goTo(index)} />)}
      </div>
      <button type="button" className="skill-step" aria-label="Show next skill" onClick={() => step(1)}><ChevronRight aria-hidden="true" /></button>
    </div>
  </div>;
}
