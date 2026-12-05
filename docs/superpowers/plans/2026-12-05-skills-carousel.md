# Skills carousel Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the 2×2 "Skills in context" grid on the home page with a 3D ring of four tall glass
panels that turns while the mouse is over it.

**Architecture:** Pure turn maths in `src/lib/carousel.js` (unit-tested in Node). A React component,
`src/components/SkillCarousel.jsx`, keeps a single integer `turn` in state; the ring's CSS transform
is derived from it and a CSS transition animates every change. The panels keep the `.capability`
class, so the shared liquid glass material and the pointer glint apply unchanged.

**Tech Stack:** React 18, react-router-dom `Link`, lucide-react icons, CSS 3D transforms, Vite 8
build, `node:test`.

**Spec:** `docs/superpowers/specs/2026-12-05-skills-carousel-design.md`

**Branch:** `skills-carousel` (already created from `main`).

---

## Background for the engineer

- Run commands from the repository root: `D:\2025 WEBSITE PROJECTS\ADEMOLAMC\ademolamc-website1`.
- Tests: `npm test` (runs `node --test tests/*.test.mjs`). Currently 16 tests pass.
- Build: `npm run build` (outputs `dist/apps/web`). Preview: the `web-preview` server from
  `.claude/launch.json` serves the build on http://127.0.0.1:3001. It caches the file list, so
  **restart it after every build**.
- `apps/web/src/glass.css` holds the glass material; `.capability` is one of the glass surfaces
  (`/* glass surfaces */` rule) and must stay in that list. It is loaded after `index.css`.
- **3D rendering rules that matter here:**
  - The ring element has `transform-style: preserve-3d`. It must not get `opacity`, `filter`,
    `overflow`, `isolation` or `backdrop-filter`: any of those flattens the ring into a plane.
    The panels inside it may have them, since each panel is flat anyway.
  - On a ring, the side panels face away from the viewer. So panels keep
    `backface-visibility: visible` (their glass shape shows as a sliver), and the content of every
    panel except the front one fades to `opacity: 0`, so no mirrored text shows.
- `tools/glass-check.mjs` measures contrast of text on glass surfaces. It skips text whose centre
  point is not on its own surface, so text in hidden panels (`pointer-events: none`) is skipped.

## File structure

| File | Change | Responsibility |
| --- | --- | --- |
| `apps/web/src/lib/carousel.js` | Create | Pure helpers: `frontIndex`, `ringAngle`, `shortestTurn`, `swipeDirection` |
| `tests/core.test.mjs` | Modify | Two tests for the helpers |
| `apps/web/src/components/SkillCarousel.jsx` | Create | Ring, panels, controls; hover timer, swipe, arrow keys, focus |
| `apps/web/src/components/sections/Skills.jsx` | Modify | Skills data with icons; renders `<SkillCarousel>` |
| `apps/web/src/glass.css` | Modify | Carousel styles; `.skill-step` joins the glass button rules |
| `apps/web/src/index.css` | Modify | Remove the unused `.capability-grid` rules |
| `docs/superpowers/specs/2026-12-05-skills-carousel-design.md` | Modify | Record the outcome at the end |

---

### Task 1: Turn maths

**Files:**
- Create: `apps/web/src/lib/carousel.js`
- Test: `tests/core.test.mjs`

- [ ] **Step 1: Write the failing tests**

In `tests/core.test.mjs`, after the line
`import {captureStill} from '../apps/web/src/lib/backgroundStill.js';`, add:

```js
import {frontIndex,ringAngle,shortestTurn,swipeDirection} from '../apps/web/src/lib/carousel.js';
test('the skills carousel finds the front panel and turns the short way round',()=>{
 assert.equal(frontIndex(0,4),0);assert.equal(frontIndex(-1,4),3);assert.equal(frontIndex(5,4),1);
 assert.equal(ringAngle(1,4),-90);assert.equal(ringAngle(-1,4),90);assert.equal(ringAngle(5,4),-450);
 assert.equal(shortestTurn(0,3,4),-1);assert.equal(shortestTurn(0,2,4),2);
 assert.equal(shortestTurn(5,0,4),4);assert.equal(shortestTurn(2,2,4),2);
});
test('a swipe turns the skills carousel only when it is long and mostly sideways',()=>{
 assert.equal(swipeDirection(-60,10),1);assert.equal(swipeDirection(60,-10),-1);
 assert.equal(swipeDirection(-30,0),0);assert.equal(swipeDirection(-60,80),0);
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test`
Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `apps/web/src/lib/carousel.js`.

- [ ] **Step 3: Write the helpers**

Create `apps/web/src/lib/carousel.js`:

```js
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
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test`
Expected: `ℹ tests 18`, `ℹ pass 18`, `ℹ fail 0`.

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/lib/carousel.js tests/core.test.mjs
git commit -m "Add the turn maths for the skills carousel"
```
(End the message with the `Co-Authored-By` line used in this repository.)

---

### Task 2: The carousel component, section and styles

**Files:**
- Create: `apps/web/src/components/SkillCarousel.jsx`
- Modify: `apps/web/src/components/sections/Skills.jsx` (whole file)
- Modify: `apps/web/src/glass.css` (button rules near line 93, 107 and 122; new block at the end)
- Modify: `apps/web/src/index.css:119` and the phone rule at line 139

- [ ] **Step 1: Create the component**

Create `apps/web/src/components/SkillCarousel.jsx`:

```jsx
import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { frontIndex, ringAngle, shortestTurn, swipeDirection } from '@/lib/carousel';

// Tall glass panels on a 3D ring that keeps turning while the mouse is over it.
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

export default function SkillCarousel({ skills }) {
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
    if (event.key === 'ArrowRight') { event.preventDefault(); step(1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); step(-1); }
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
    <div className="skill-stage" onPointerEnter={onPointerEnter} onPointerLeave={onPointerLeave}
      onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => { swipe.current = null; }}>
      <ul className="skill-ring" style={{ transform: `translateZ(calc(var(--skill-radius) * -1)) rotateY(${ringAngle(turn, count)}deg)` }}>
        {skills.map(({ icon: Icon, title, description, category }, index) =>
          <li key={title} className="capability skill-panel" data-place={place(index, front, count)} style={{ '--skill-angle': `${index * 360 / count}deg` }}>
            <Icon className="skill-icon" aria-hidden="true" />
            <h3>{title}</h3>
            <p>{description}</p>
            {/* Tabbing to a hidden panel's link turns that panel to the front first. */}
            <Link className="text-link" to={'/projects?category=' + category} onFocus={() => goTo(index)}>Explore related work →</Link>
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
```

- [ ] **Step 2: Render it from the section**

Replace the whole of `apps/web/src/components/sections/Skills.jsx` with:

```jsx
import React from 'react';
import { Globe, Palette, Radar, ShieldCheck } from 'lucide-react';
import SkillCarousel from '@/components/SkillCarousel';
const skills = [
  { icon: ShieldCheck, title: 'Network & system security', description: 'Linux, Windows administration, and network fundamentals', category: 'cybersecurity' },
  { icon: Radar, title: 'Threat analysis & risk', description: 'Security assessment, threat analysis, and ethical hacking', category: 'cybersecurity' },
  { icon: Globe, title: 'Web & digital experiences', description: 'Website projects and practical applications', category: 'web-design' },
  { icon: Palette, title: 'Creative practice', description: 'Graphic design, audio engineering, and production', category: 'graphic-design' },
];
export default function Skills() {
  return <section id="skills" className="site-container section-space"><div className="section-heading"><p className="eyebrow">Capabilities</p><h2>Skills in context.</h2><p className="muted">Explore the work and training behind the practice.</p></div><SkillCarousel skills={skills} /></section>;
}
```

- [ ] **Step 3: Let the previous and next buttons share the glass button style**

In `apps/web/src/glass.css`, add `.skill-step` to the three existing button rules:

- the material rule that starts
  `.button-primary,.button-secondary,.menu-toggle,.portrait-caption a,.filter-row button,.auth-modes button,.ui-button:not(...)`:
  insert `.skill-step,` right after `.menu-toggle,`;
- the press rule `.button-primary:active,.button-secondary:active,.menu-toggle:active {transform:translateY(1px);}`:
  becomes `.button-primary:active,.button-secondary:active,.menu-toggle:active,.skill-step:active {transform:translateY(1px);}`;
- inside `@media(hover:hover)`, the rule starting
  `.button-primary:hover,.button-secondary:hover,.menu-toggle:hover,.portrait-caption a:hover`:
  insert `.skill-step:hover,` after `.menu-toggle:hover,`.

- [ ] **Step 4: Add the carousel styles**

Append to the end of `apps/web/src/glass.css`:

```css
/* Skills carousel (src/components/SkillCarousel.jsx): tall glass panels on a 3D ring.
   Design: docs/superpowers/specs/2026-12-05-skills-carousel-design.md
   The ring keeps preserve-3d, so it must never get opacity, filter, overflow or isolation. */
.skill-carousel {--skill-w:300px;--skill-h:400px;--skill-radius:225px;display:flex;flex-direction:column;align-items:center;gap:1.25rem;}
.skill-stage {width:100%;height:calc(var(--skill-h) + 3rem);display:grid;place-items:center;perspective:1100px;overflow-x:clip;touch-action:pan-y;}
.skill-ring {position:relative;width:var(--skill-w);height:var(--skill-h);margin:0;padding:0;list-style:none;transform-style:preserve-3d;transition:transform .9s cubic-bezier(.2,.7,.2,1);}
.skill-ring>.skill-panel {position:absolute;inset:0;display:flex;flex-direction:column;transform:rotateY(var(--skill-angle)) translateZ(var(--skill-radius));transition:opacity .4s,--mx .25s ease-out,--my .25s ease-out;}
.skill-panel>* {transition:opacity .3s;}
/* Only the front panel shows its content and takes clicks; the sides are glass slivers. */
.skill-panel:not([data-place="front"]) {pointer-events:none;}
.skill-panel:not([data-place="front"])>* {opacity:0;}
.skill-panel[data-place="back"] {opacity:0;}
.skill-icon {width:36px;height:36px;color:var(--brand);margin-bottom:1.5rem;}
.skill-panel h3 {font-size:1.45rem;line-height:1.25;}
.skill-panel .text-link {margin-top:auto;}
.skill-controls {display:flex;align-items:center;gap:1rem;}
.skill-step {width:44px;height:44px;display:grid;place-items:center;padding:0;}
.skill-step svg {width:20px;height:20px;}
.skill-dots {display:flex;gap:.25rem;}
.skill-dot {width:24px;height:24px;display:grid;place-items:center;padding:0;background:none;border:0;}
.skill-dot::before {content:"";width:10px;height:10px;border-radius:50%;background:rgba(255,255,255,.3);transition:background .2s,transform .2s;}
.skill-dot[aria-current="true"]::before {background:var(--brand);transform:scale(1.2);}
@media(max-width:639px) {.skill-carousel {--skill-w:260px;--skill-h:360px;--skill-radius:195px;}}
/* Reduced motion: the ring jumps and the new front panel fades in, with no spin and no slivers. */
@media(prefers-reduced-motion:reduce) {
  .skill-ring {transition:none;}
  .skill-ring>.skill-panel {transition:opacity .2s;}
  .skill-panel[data-place="side"] {opacity:0;}
}
```

- [ ] **Step 5: Remove the unused grid rules**

In `apps/web/src/index.css`:
- delete the line `.capability-grid {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:2rem;}`
  (line 119; keep the `.capability {…}` rule on the next line);
- in the phone rule on line 139, change `.project-grid,.capability-grid,.education-grid{grid-template-columns:1fr;}`
  to `.project-grid,.education-grid{grid-template-columns:1fr;}`.

Then confirm nothing else uses it: `grep -rn "capability-grid" apps/web/src` prints nothing.

- [ ] **Step 6: Build**

Run: `npm test` then `npm run build`
Expected: 18 tests pass; `✓ built in …` with no errors.

- [ ] **Step 7: Commit**

```bash
git add apps/web/src/components/SkillCarousel.jsx apps/web/src/components/sections/Skills.jsx apps/web/src/glass.css apps/web/src/index.css
git commit -m "Turn the skills section into a 3D carousel of glass panels"
```

---

### Task 3: Check the glass in 3D and tune the ring

**Files:**
- Possibly modify: `apps/web/src/glass.css` (carousel block)

- [ ] **Step 1: Restart the preview and open the section**

Restart `web-preview`, open http://127.0.0.1:3001/ in the browser pane, scroll `#skills` into view,
and take a screenshot.

Expected: one tall panel in front with icon, title, description and link; two empty glass slivers
at its sides; no mirrored text; dots and buttons below.

- [ ] **Step 2: Check the blur behind the front panel**

Zoom into the front panel in the screenshot. The background's 0/1 characters behind it must look
smeared (blurred), not sharp. Also run in the page:
`getComputedStyle(document.querySelector('.skill-panel[data-place="front"]')).backdropFilter`
(expected: `blur(10px) saturate(1.6) brightness(1.05)`).

If the characters are sharp (Chrome dropped the blur inside the 3D context), add to the carousel
block in `glass.css`:

```css
/* Chrome drops backdrop-filter inside a preserve-3d ring: use the no-blur tint from phones. */
.skill-ring>.skill-panel {backdrop-filter:none;--glass-tint:rgba(12,18,22,.55);}
```

- [ ] **Step 3: Tune the ring if needed**

If the slivers overlap the front panel or are invisible, adjust `--skill-radius` (larger pushes the
sides out) or the stage `perspective` (smaller exaggerates depth) in `.skill-carousel` and
`.skill-stage`. Rebuild, restart the preview, and screenshot again. Record the final values.

- [ ] **Step 4: Commit (only if Step 2 or 3 changed anything)**

```bash
git add apps/web/src/glass.css
git commit -m "Tune the skills carousel ring and its glass"
```

---

### Task 4: Check the behaviour

**Files:** none unless a check fails (then fix in `SkillCarousel.jsx` or `glass.css`, rebuild, recheck).

- [ ] **Step 1: Desktop hover turning**

The browser pane's `hover` action does not fire pointer events, so dispatch them in the page:

```js
const stage = document.querySelector('.skill-stage');
const front = () => document.querySelector('.skill-panel[data-place="front"] h3').textContent;
const before = front();
stage.dispatchEvent(new PointerEvent('pointerenter', {pointerType: 'mouse'}));
await new Promise(r => setTimeout(r, 3700)); // first turn after 1s, second after 3.5s
const during = front();
stage.dispatchEvent(new PointerEvent('pointerleave', {pointerType: 'mouse'}));
await new Promise(r => setTimeout(r, 3000));
({before, during, after: front()});
```

Expected: `during` is the third skill ("Web & digital experiences"); `after` equals `during`
(the ring stopped).

- [ ] **Step 2: Buttons, dots and arrow keys**

Click "Show next skill": the front panel changes to the next skill and the second dot has
`aria-current="true"`. Click the dot "Show Creative practice" from the first panel: the ring turns
back one panel (short way). Focus a dot with the keyboard (Tab) and press the Right arrow: it turns.

- [ ] **Step 3: Tab to a hidden panel's link**

From the first panel, press Tab until focus reaches the link of "Threat analysis & risk".
Expected: that panel turns to the front and its focus ring is visible once the turn ends.

- [ ] **Step 4: Phone view**

Set the pane to the mobile preset (375×812), reload, scroll to the section. Expected: panel about
260×360, no automatic turning when tapping, no horizontal page scroll
(`document.documentElement.scrollWidth === innerWidth`). Dispatch a swipe:

```js
const stage = document.querySelector('.skill-stage');
stage.dispatchEvent(new PointerEvent('pointerdown', {pointerType: 'touch', clientX: 250, clientY: 300}));
stage.dispatchEvent(new PointerEvent('pointerup', {pointerType: 'touch', clientX: 150, clientY: 310}));
```

Expected: the next skill is in front. Reset the pane to the desktop preset afterwards.

- [ ] **Step 5: Reduced motion**

In the page, check the rule exists in the built CSS:
`[...document.styleSheets].flatMap(s => [...s.cssRules]).some(r => r.conditionText?.includes('prefers-reduced-motion') && r.cssText.includes('skill-ring'))`
(expected `true`). Then emulate reduced motion if the tools allow it (otherwise rely on this check
and the code review of the `canAutoTurn` effect, which requires `!motion.matches`).

---

### Task 5: Contrast, final checks and hand-over

**Files:**
- Modify: `docs/superpowers/specs/2026-12-05-skills-carousel-design.md` (outcome section)

- [ ] **Step 1: Contrast**

Run in the background (each takes a few minutes):
`node tools/glass-check.mjs http://127.0.0.1:3001/` and
`node tools/glass-check.mjs --phone http://127.0.0.1:3001/`
Expected: `0 below the minimum` for both. If a carousel line fails, raise the panel tint in the
carousel block (`.skill-ring>.skill-panel {--glass-tint:rgba(12,18,22,.5);}`), rebuild and rerun.

- [ ] **Step 2: Record the outcome in the spec**

Change the spec's `Status:` line to `implemented on branch skills-carousel; see "Outcome"`, and append:

```markdown
## Outcome

- Ring: radius <final --skill-radius>, perspective <final>px; panels 300×400 (260×360 on phones).
- Blur in 3D: <kept | dropped by Chrome, so panels use the .55 no-blur tint>.
- Contrast (tools/glass-check.mjs on /): lowest <n> on desktop, <n> on phones.
- Checked in the preview: hover turning and stopping, buttons, dots, arrow keys, tab to a hidden
  panel's link, phone swipe, no horizontal scroll on phones.
```

(Fill the angle-bracket values with the measured results from Tasks 3 and 5.)

- [ ] **Step 3: Final run and commit**

Run: `npm test` (18 pass), `npm run build` (no errors), `git status --short` (only `?? .claude/`
plus the spec).

```bash
git add docs/superpowers/specs/2026-12-05-skills-carousel-design.md
git commit -m "Record the skills carousel results in the spec"
```

- [ ] **Step 4: Hand over**

Leave the preview open on the home page. Report the results, and ask the user whether to merge
`skills-carousel` into `main`, push, and update here.now. Do not merge, push or deploy without a yes.
