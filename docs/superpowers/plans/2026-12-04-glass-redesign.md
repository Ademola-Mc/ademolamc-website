# Clear Liquid Glass Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the site's smoked-plastic panels with clear liquid glass: a nearly clear fill, a
light colour-rich blur, a bright gradient rim, a top sheen, slight refraction in Chromium, and a
glint that follows the pointer.

**Architecture:** All surfaces share one material defined in `apps/web/src/glass.css`, tuned through
custom properties. A small module, `apps/web/src/lib/glass.js`, started once from `main.jsx`, sets
`--mx`/`--my` on the surface under the pointer and adds a `glass-refract` class in Chromium, which
switches on an SVG displacement filter declared in `index.html`. A checker script measures text
contrast and the frame-rate cost of refraction in a real Chrome window.

**Tech Stack:** Vite 8 + React 18, plain CSS (`@property`, `backdrop-filter`, `mask-composite`),
SVG filters, `node:test` (Node 24), Chrome DevTools Protocol over Node's built-in `WebSocket`.

**Spec:** `docs/superpowers/specs/2026-12-04-glass-design.md`

**Branch:** `glass-redesign` (already created; the spec is committed there). Never commit `.claude/`.

---

## File map

| File | Change | Responsibility |
| --- | --- | --- |
| `apps/web/src/lib/glass.js` | Create | Surface list, glint maths, pointer light and refraction switch |
| `apps/web/src/main.jsx` | Modify | Call `startGlass()` once |
| `apps/web/index.html` | Modify | Static `#glass-refract` SVG filter |
| `apps/web/src/glass.css` | Rewrite | The glass material, buttons, fallbacks |
| `tests/core.test.mjs` | Modify | Tests for the module, the filter and the CSS/JS surface parity |
| `tools/glass-check.mjs` | Create | Contrast and frame-rate measurement in a real Chrome window |

Commands run from the repository root, `D:\2025 WEBSITE PROJECTS\ADEMOLAMC\ademolamc-website1`.
`npm test` runs `node --test tests/*.test.mjs`. `npm run build` builds into `dist/apps/web`.
Commit messages end with the line `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

---

### Task 1: Glint position and surface list

**Files:**
- Create: `apps/web/src/lib/glass.js`
- Test: `tests/core.test.mjs`

- [ ] **Step 1: Write the failing test**

Add this import after the existing imports at the top of `tests/core.test.mjs`:

```js
import {glintPosition} from '../apps/web/src/lib/glass.js';
```

Append this test to the end of the file:

```js
test('the glint position is a clamped percentage of the surface',()=>{
 const rect={left:100,top:50,width:200,height:100};
 assert.deepEqual(glintPosition(rect,200,100),{mx:50,my:50});
 assert.deepEqual(glintPosition(rect,0,500),{mx:0,my:100});
 assert.deepEqual(glintPosition(rect,133.4,50),{mx:16.7,my:0});
 assert.deepEqual(glintPosition({left:0,top:0,width:0,height:0},10,10),{mx:0,my:0});
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test`
Expected: FAIL. Node reports `Cannot find module` for `apps/web/src/lib/glass.js`.

- [ ] **Step 3: Write the minimal implementation**

Create `apps/web/src/lib/glass.js`:

```js
// Pointer light and refraction for the glass surfaces styled in src/glass.css.
// Design: docs/superpowers/specs/2026-12-04-glass-design.md

// Must match the "/* glass surfaces */" rule in src/glass.css (tests/core.test.mjs checks this).
export const GLASS_SURFACES = ['.site-header', '.hero-portrait', '.project-card', '.capability', '.query-state', '.project-overview', '.case-study', '.auth-dialog', '.article-list article', '.education-item', '.contact-details'];

const percent = (value, start, size) => size > 0 ? Math.round(Math.min(100, Math.max(0, (value - start) / size * 100)) * 10) / 10 : 0;

// Where the pointer sits on a surface, as percentages of its box (0–100, one decimal place).
export function glintPosition(rect, x, y) {
  return {mx: percent(x, rect.left, rect.width), my: percent(y, rect.top, rect.height)};
}
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test`
Expected: PASS, `# pass 9`, `# fail 0`.

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/lib/glass.js tests/core.test.mjs
git commit -m "Add glint position maths for the glass surfaces

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: Pointer light and refraction switch

**Files:**
- Modify: `apps/web/src/lib/glass.js`
- Modify: `apps/web/src/main.jsx`
- Test: `tests/core.test.mjs`

- [ ] **Step 1: Write the failing tests**

In `tests/core.test.mjs`, change the glass import to:

```js
import {glintPosition,startGlass} from '../apps/web/src/lib/glass.js';
```

Append this fake browser and these tests to the end of the file. The fake records listeners,
queues animation frames until `flush()` and has one card under the pointer (`hit.surface`):

```js
function fakeWindow({fine=true,reduced=false,chromium=true}={}){
 const listeners=new Map(),frames=[],classes=new Set();
 const target=name=>({
  addEventListener:(type,fn)=>listeners.set(name+':'+type,[...(listeners.get(name+':'+type)||[]),fn]),
  removeEventListener:(type,fn)=>listeners.set(name+':'+type,(listeners.get(name+':'+type)||[]).filter(f=>f!==fn)),
 });
 const card={props:{},style:{setProperty(k,v){card.props[k]=v;},removeProperty(k){delete card.props[k];}},getBoundingClientRect:()=>({left:0,top:0,width:200,height:100})};
 const hit={surface:card,closest(){return this.surface;}};
 const documentElement={...target('root'),classList:{add:name=>classes.add(name)}};
 const win={...target('win'),navigator:chromium?{userAgentData:{}}:{},
  matchMedia:query=>({matches:query.includes('reduced-motion')?reduced:fine}),
  requestAnimationFrame:fn=>frames.push(fn),cancelAnimationFrame(){},
  document:{...target('doc'),documentElement,elementFromPoint:()=>hit}};
 const fire=(key,event={})=>(listeners.get(key)||[]).forEach(fn=>fn(event));
 const flush=()=>frames.splice(0).forEach(fn=>fn());
 return {win,card,hit,classes,listeners,fire,flush};
}
test('glass refraction is switched on only where Chromium can render it',()=>{
 const chromium=fakeWindow();startGlass(chromium.win);assert.ok(chromium.classes.has('glass-refract'));
 const other=fakeWindow({chromium:false});startGlass(other.win);assert.ok(!other.classes.has('glass-refract'));
});
test('the glint follows a mouse over a glass surface and rests when it leaves',()=>{
 const page=fakeWindow();startGlass(page.win);
 page.fire('doc:pointermove',{clientX:50,clientY:25});page.flush();
 assert.deepEqual(page.card.props,{'--mx':'25%','--my':'25%'});
 page.hit.surface=null;page.fire('doc:pointermove',{clientX:500,clientY:500});page.flush();
 assert.deepEqual(page.card.props,{});
});
test('scrolling keeps the glint under a still pointer',()=>{
 const page=fakeWindow();startGlass(page.win);
 page.fire('doc:pointermove',{clientX:100,clientY:50});page.flush();
 page.card.getBoundingClientRect=()=>({left:0,top:-50,width:200,height:100});
 page.fire('win:scroll');page.flush();
 assert.deepEqual(page.card.props,{'--mx':'50%','--my':'100%'});
});
test('touch screens and reduced motion keep the fixed light',()=>{
 for(const options of [{fine:false},{reduced:true}]){
  const page=fakeWindow(options);const stop=startGlass(page.win);
  assert.equal((page.listeners.get('doc:pointermove')||[]).length,0);
  assert.ok(page.classes.has('glass-refract'));stop();
 }
});
test('stopping the glass light removes its listeners and resets the surface',()=>{
 const page=fakeWindow();const stop=startGlass(page.win);
 page.fire('doc:pointermove',{clientX:50,clientY:25});page.flush();
 stop();
 for(const key of ['doc:pointermove','root:pointerleave','win:scroll'])assert.equal(page.listeners.get(key).length,0);
 assert.deepEqual(page.card.props,{});
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test`
Expected: FAIL. Node reports a `SyntaxError`: `glass.js` does not provide an export named
`startGlass`.

- [ ] **Step 3: Write the implementation**

Append to `apps/web/src/lib/glass.js`:

```js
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
```

- [ ] **Step 4: Start it from the app entry**

In `apps/web/src/main.jsx`, add after `import '@/glass.css';`:

```js
import { startGlass } from '@/lib/glass';
```

and add this line directly before `ReactDOM.createRoot(...)`:

```js
startGlass();
```

- [ ] **Step 5: Run the tests to verify they pass**

Run: `npm test`
Expected: PASS, `# pass 14`, `# fail 0`.

- [ ] **Step 6: Commit**

```bash
git add apps/web/src/lib/glass.js apps/web/src/main.jsx tests/core.test.mjs
git commit -m "Move the glass glint with the pointer and detect refraction support

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 3: Refraction filter in the page shell

**Files:**
- Modify: `apps/web/index.html`
- Test: `tests/core.test.mjs`

- [ ] **Step 1: Write the failing test**

Append to `tests/core.test.mjs`:

```js
test('the refraction filter ships in the page shell',()=>{
 const html=readFileSync(new URL('../apps/web/index.html',import.meta.url),'utf8');
 assert.match(html,/<filter id="glass-refract"/);
 assert.match(html,/<feDisplacementMap [^>]*scale="18"/);
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test`
Expected: FAIL on `the refraction filter ships in the page shell` (no match for `<filter id="glass-refract"`).

- [ ] **Step 3: Add the filter**

In `apps/web/index.html`, replace the line `<div id="root"></div>` with:

```html
		<!-- Refraction for the glass panels; used through backdrop-filter in Chromium (src/glass.css). -->
		<svg width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute">
			<filter id="glass-refract" x="0" y="0" width="100%" height="100%">
				<feTurbulence type="fractalNoise" baseFrequency="0.009 0.014" numOctaves="1" seed="7" result="noise" />
				<feGaussianBlur in="noise" stdDeviation="3" result="soft" />
				<feDisplacementMap in="SourceGraphic" in2="soft" scale="18" xChannelSelector="R" yChannelSelector="G" />
			</filter>
		</svg>
		<div id="root"></div>
```

The inline `style` attribute is allowed by the CSP (`style-src 'self' 'unsafe-inline'`); there is no
script.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test`
Expected: PASS, `# pass 15`, `# fail 0`.

- [ ] **Step 5: Commit**

```bash
git add apps/web/index.html tests/core.test.mjs
git commit -m "Add the glass refraction filter to the page shell

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 4: The glass material

**Files:**
- Rewrite: `apps/web/src/glass.css`
- Test: `tests/core.test.mjs`

Facts the CSS relies on (checked in the code):
- None of the surfaces uses `::before`/`::after` yet.
- `.site-header` is `position:fixed` (index.css:52); the dialog content is `fixed` (ui/dialog.jsx).
  Both are already containing blocks, so they must not get `position:relative`.
- `.auth-dialog` has `overflow-y:auto`, so its rim is a gradient border, not a pseudo-element.
- `--mx`/`--my` inherit (`inherits:true`) so the pseudo-elements see the surface's values.
  Values that use `var(--mx)` must be written in the rule that paints them, not in `:root`:
  a custom property defined on `:root` would resolve `--mx` once at the root.
- Buttons can be absolutely positioned (for example in the dialog), so their rim is made of inset
  shadows plus a faint border, not a pseudo-element.

- [ ] **Step 1: Write the failing test**

In `tests/core.test.mjs`, change the glass import to:

```js
import {GLASS_SURFACES,glintPosition,startGlass} from '../apps/web/src/lib/glass.js';
```

Append:

```js
test('the glass surfaces in the stylesheet and the pointer script match',()=>{
 const css=readFileSync(new URL('../apps/web/src/glass.css',import.meta.url),'utf8');
 const rule=css.match(/\/\* glass surfaces \*\/\s*([^{]+)\{/);
 assert.ok(rule,'glass.css needs one rule after a /* glass surfaces */ comment');
 const selectors=rule[1].split(',').map(s=>s.trim().replace(/\s+/g,' '));
 assert.deepEqual([...selectors].sort(),[...GLASS_SURFACES].sort());
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test`
Expected: FAIL with `glass.css needs one rule after a /* glass surfaces */ comment`.

- [ ] **Step 3: Replace `apps/web/src/glass.css` with the new material**

Write the whole file:

```css
/* Clear liquid glass: one shared material for every glass surface.
   Design: docs/superpowers/specs/2026-12-04-glass-design.md
   src/lib/glass.js moves the glint with the pointer and switches refraction on in Chromium. */
@property --mx {syntax:'<percentage>';inherits:true;initial-value:18%;}
@property --my {syntax:'<percentage>';inherits:true;initial-value:0%;}
:root,.dark {
  --background:210 10% 6%; --foreground:200 12% 96%;
  --card:210 9% 15%; --popover:210 9% 13%;
  --primary:112 100% 54%; --primary-foreground:210 15% 8%;
  --secondary:210 8% 22%; --muted:210 8% 20%;
  --muted-foreground:205 10% 78%; --accent:210 8% 26%;
  --border:210 8% 32%; --input:210 8% 40%; --ring:112 100% 54%;
  --ink:#f1f5f6; --quiet:#c0c8cc; --brand:#39ff14;
  --surface:#282e32; --line:rgba(218,231,237,.22);
  /* Material layers, tuned in one place. The tint keeps text readable (checked by tools/glass-check.mjs). */
  --glass-tint:rgba(12,18,22,.38);
  --glass-fill:linear-gradient(135deg,rgba(255,255,255,.14),rgba(255,255,255,.03) 45%,rgba(255,255,255,.07));
  --glass-backdrop:blur(10px) saturate(1.6) brightness(1.05);
  --glass-rim:linear-gradient(135deg,rgba(255,255,255,.65),rgba(255,255,255,.08) 30%,rgba(255,255,255,.04) 65%,rgba(255,255,255,.4));
  --glass-sheen:linear-gradient(118deg,rgba(255,255,255,.2),transparent 32%);
  --glass-depth:inset 0 1px 0 rgba(255,255,255,.55),0 18px 40px rgba(0,0,0,.45);
}
body {
  background:#111619;
  background-image:radial-gradient(ellipse at 85% 4%,rgba(159,179,189,.2),transparent 46%),linear-gradient(125deg,#101315,#20292e 48%,#0d1012);
}
/* Stationary facets provide depth behind the translucent surfaces, without motion. */
body::before {
  content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;
  background:linear-gradient(148deg,transparent 0 28%,rgba(180,199,209,.13) 28.05%,rgba(57,68,75,.22) 28.2%,transparent 49%),linear-gradient(32deg,transparent 48%,rgba(0,0,0,.45) 48.2% 65%,rgba(208,224,232,.15) 65.1%,transparent 65.3%),linear-gradient(116deg,transparent 66%,rgba(0,0,0,.4) 66.2% 80%,rgba(205,219,227,.18) 80.1%,transparent 80.3%);
}
body {isolation:isolate;}
::selection {background:#39ff14;color:#161b1d;}
.hero {gap:4rem;}
.hero h1 span {color:#39ff14;}

/* glass surfaces */
.site-header,.hero-portrait,.project-card,.capability,.query-state,.project-overview,.case-study,.auth-dialog,.article-list article,.education-item,.contact-details {
  isolation:isolate;border:0;border-radius:24px;
  background:var(--glass-fill),var(--glass-tint);
  box-shadow:var(--glass-depth);
  backdrop-filter:var(--glass-backdrop);-webkit-backdrop-filter:var(--glass-backdrop);
  transition:--mx .25s ease-out,--my .25s ease-out;
}
/* Content surfaces carry the rim (::before) and the sheen (::after). The header and the dialog are
   fixed, so they are positioned already, and each draws its edge its own way below. */
:is(.hero-portrait,.project-card,.capability,.query-state,.project-overview,.case-study,.article-list article,.education-item,.contact-details) {position:relative;}
:is(.hero-portrait,.project-card,.capability,.query-state,.project-overview,.case-study,.article-list article,.education-item,.contact-details)::before {
  content:"";position:absolute;inset:0;border-radius:inherit;padding:1.2px;pointer-events:none;opacity:.85;transition:opacity .2s;
  background:radial-gradient(circle at var(--mx) var(--my),rgba(255,255,255,.95),transparent 42%),var(--glass-rim);
  -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;
}
:is(.site-header,.hero-portrait,.project-card,.capability,.query-state,.project-overview,.case-study,.article-list article,.education-item,.contact-details)::after {
  content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:-1;
  background:radial-gradient(circle at var(--mx) var(--my),rgba(255,255,255,.2),transparent 45%),var(--glass-sheen);
}
/* The header spans the page: a hairline below it instead of a rim, and more tint for the text under it. */
.site-header {
  --glass-tint:rgba(12,18,22,.62);--glass-backdrop:blur(18px) saturate(1.6) brightness(1.05);
  border-radius:0;border-bottom:1px solid rgba(255,255,255,.22);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 8px 30px rgba(0,0,0,.3);
}
/* The dialog scrolls, so a positioned rim would scroll with it: the rim is a gradient border instead. */
.auth-dialog {
  --glass-tint:rgba(20,27,31,.94);
  border:1px solid transparent;
  background:
    radial-gradient(circle at var(--mx) var(--my),rgba(255,255,255,.12),transparent 45%) padding-box,
    var(--glass-sheen) padding-box,
    var(--glass-fill) padding-box,
    linear-gradient(var(--glass-tint),var(--glass-tint)) padding-box,
    radial-gradient(circle at var(--mx) var(--my),rgba(255,255,255,.95),transparent 42%) border-box,
    var(--glass-rim) border-box;
}
.hero-portrait {border-radius:32px 32px 64px 32px;padding:10px;transform:rotate(1.5deg);}
.hero-portrait>img {border-radius:23px 23px 44px 23px;object-fit:contain;object-position:center bottom;}
.portrait-caption {padding:1.3rem .8rem 1rem;}
.project-card {transition:transform .2s,box-shadow .2s,--mx .25s ease-out,--my .25s ease-out;}
.project-image {margin:10px 10px 0;border-radius:16px;background:rgba(8,13,16,.3);border:1px solid #ffffff14;}
.project-image.contain img {padding:1rem;}
.project-card-content {padding:1.6rem;}
.card-action {border-top:1px solid #ffffff17;padding-top:1rem;}
.capability {padding:2rem;}
.project-overview,.case-study {padding:2rem;}
.detail-image {border-radius:24px;background:rgba(32,39,43,.8);box-shadow:var(--glass-depth);}
.article-list article {padding:2rem;margin-bottom:1.5rem;}
.contact-section {background:linear-gradient(115deg,rgba(129,148,158,.22),rgba(36,44,49,.7));border-color:#ffffff30;box-shadow:inset 0 1px 0 #ffffff30;}
.contact-details {padding:2rem;border-radius:28px;}
.site-footer {background:rgba(10,15,18,.5);border-color:#ffffff26;}
/* Buttons and pills: the same glass at small scale. No backdrop of their own (a backdrop inside a
   glass surface cannot see the page), and the rim is made of inset light because some buttons are
   absolutely positioned and cannot host a positioned pseudo-element. */
.button-primary,.button-secondary,.menu-toggle,.portrait-caption a,.filter-row button,.auth-modes button,.ui-button:not([data-variant="link"]):not([data-variant="ghost"]) {
  border-radius:999px;border:1px solid rgba(255,255,255,.14);
  background:linear-gradient(118deg,rgba(255,255,255,.2),transparent 42%),linear-gradient(135deg,rgba(255,255,255,.12),rgba(255,255,255,.03) 50%,rgba(255,255,255,.08)),rgba(12,18,22,.3);
  color:var(--ink);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.6),inset 0 -1px 0 rgba(255,255,255,.18),0 4px 14px rgba(0,0,0,.35);
  text-shadow:0 1px 2px #0007;transition:background-color .2s,box-shadow .2s,transform .2s;
}
.button-primary {
  border-color:rgba(57,255,20,.45);color:#39ff14;
  background:linear-gradient(118deg,rgba(255,255,255,.18),transparent 42%),linear-gradient(145deg,rgba(57,255,20,.24),rgba(28,128,10,.14) 55%,rgba(57,255,20,.2)),rgba(12,18,22,.3);
  box-shadow:inset 0 1px 0 rgba(200,255,190,.65),inset 0 -1px 0 rgba(57,255,20,.3),0 4px 14px rgba(0,0,0,.35);
}
.button-primary,.button-secondary {padding:.85rem 1.4rem;min-height:50px;}
.menu-toggle,.portrait-caption a {text-shadow:none;}
.button-primary:active,.button-secondary:active,.menu-toggle:active {transform:translateY(1px);}
.category-nav {border-bottom-color:#ffffff22;gap:.7rem;}
.category-nav a {border-radius:999px;border-color:#ffffff26;background:#ffffff07;color:#d3dade;}
.category-nav a[aria-current],.filter-row button[aria-pressed="true"],.auth-modes button[aria-pressed="true"] {background:linear-gradient(145deg,#39ff142e,#1c800a1c);border-color:#39ff1499;color:#39ff14;box-shadow:inset 0 1px 1px #39ff1466,0 4px 12px #0003;}
.auth-form input,.category-mobile select,textarea {background:rgba(12,19,23,.75)!important;border:1px solid #a1b1bb80!important;border-radius:14px!important;color:var(--ink);box-shadow:inset 0 2px 5px #0005,0 1px 0 #ffffff25;}
.category-mobile select option {background:#20292e;color:#f1f5f6;}
.article-body {color:#dbe1e4;}
.text-link:hover,.article-list h2 a:hover {color:#8aff74;}
.text-purple-300,.text-purple-400,.text-purple-500 {color:var(--brand);}
.education-icon {background:linear-gradient(145deg,#39ff1422,#c7d8e914);border:1px solid #ffffff20;}
.about-image {border:1px solid #ffffff40;box-shadow:var(--glass-depth);border-radius:28px;}
:focus-visible {outline:3px solid #39ff14;outline-offset:5px;}
@media(hover:hover) {
  .project-card:hover {transform:translateY(-4px);box-shadow:var(--glass-depth),0 24px 48px rgba(0,0,0,.35);}
  .project-card:hover::before {opacity:1;}
  .button-primary:hover,.button-secondary:hover,.menu-toggle:hover,.portrait-caption a:hover {background-color:rgba(60,74,82,.45);box-shadow:inset 0 1px 0 #fff,inset 0 -1px 0 rgba(255,255,255,.3),0 6px 20px rgba(0,0,0,.4);}
}
@media(max-width:1023px) {.hero{gap:2.5rem;}.hero-portrait{transform:none;}}
/* Phones: no shader behind, so no blur (smooth scrolling); a little more tint makes up for it. */
@media(max-width:639px) {
  .hero-portrait,.project-card,.capability,.query-state,.project-overview,.case-study,.article-list article,.education-item,.contact-details {backdrop-filter:none;-webkit-backdrop-filter:none;--glass-tint:rgba(12,18,22,.55);}
  .capability,.project-overview,.case-study,.article-list article,.contact-details,.education-item {padding:1.4rem;}
  .hero-portrait {border-radius:28px 28px 48px 28px;}
  .contact-details {width:100%;min-width:0;}.contact-details>a{max-width:100%;}
}
/* Refraction: Chromium only (src/lib/glass.js adds the class), content surfaces only, never on
   phones or when transparency is reduced. */
@media(min-width:640px) and (prefers-reduced-transparency:no-preference) {
  .glass-refract :is(.hero-portrait,.project-card,.capability,.query-state,.project-overview,.case-study,.article-list article,.education-item,.contact-details) {backdrop-filter:url(#glass-refract) var(--glass-backdrop);}
}
@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))) {
  .site-header,.hero-portrait,.project-card,.capability,.query-state,.project-overview,.case-study,.auth-dialog,.article-list article,.education-item,.contact-details {--glass-tint:rgba(30,38,43,.96);}
}
@media(prefers-reduced-transparency:reduce) {
  .site-header,.hero-portrait,.project-card,.capability,.query-state,.project-overview,.case-study,.auth-dialog,.article-list article,.education-item,.contact-details {backdrop-filter:none;-webkit-backdrop-filter:none;--glass-tint:#252e33;}
  :is(.site-header,.hero-portrait,.project-card,.capability,.query-state,.project-overview,.case-study,.article-list article,.education-item,.contact-details)::after {display:none;}
  .contact-section {background:#252e33;}
}
@media(forced-colors:active) {
  body::before {display:none;}
  :is(.hero-portrait,.project-card,.capability,.query-state,.project-overview,.case-study,.article-list article,.education-item,.contact-details)::before,
  :is(.site-header,.hero-portrait,.project-card,.capability,.query-state,.project-overview,.case-study,.article-list article,.education-item,.contact-details)::after {display:none;}
  .button-primary,.button-secondary,.site-header,.hero-portrait,.project-card,.capability,.query-state,.project-overview,.case-study,.auth-dialog,.article-list article,.education-item,.contact-details {border:1px solid ButtonText;box-shadow:none;}
}

/* Shader 4754735: static body facets remain underneath as a GPU fallback. */
.shader-background {position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden;}
/* Light enough for the glass to catch colour; the panels' own tint keeps text readable. */
.shader-background::after {content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(9,15,18,.55),rgba(9,15,18,.25));}
/* Leave room so the fixed toggle never covers the footer text. */
body:has(.shader-motion-toggle) .site-footer {padding-bottom:5rem;}
.shader-motion-toggle {position:fixed;bottom:1rem;left:1rem;z-index:30;min-height:44px;padding:.55rem .9rem;border:1px solid #ffffff55;border-radius:999px;background:#172025ed;color:#e4ecef;font-size:.75rem;box-shadow:0 3px 14px #0005;}
@media(prefers-reduced-motion:reduce){.shader-background,.shader-motion-toggle{display:none;}}
```

- [ ] **Step 4: Run the tests and the build**

Run: `npm test`
Expected: PASS, `# pass 16`, `# fail 0`.

Run: `npm run build`
Expected: the build finishes with `✓ built in …` and prints no CSS warnings. If Lightning CSS
warns about `@property`, `mask-composite` or `backdrop-filter:url(...)`, read the warning. If it
says a declaration was dropped, fix that declaration before you go on; warnings about vendor
prefixes alone can be ignored.

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/glass.css tests/core.test.mjs
git commit -m "Replace the smoked glass with clear liquid glass

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 5: Look at it in the preview

**Files:** none (changes only if a check fails; fixes go in `apps/web/src/glass.css`)

The preview server is `web-preview` in `.claude/launch.json` (`npm run preview`, port 3001). It
serves `dist/apps/web` and caches the file list at start-up, so restart it after every build.

- [ ] **Step 1: Restart the preview on the new build**

Use `preview_list`; if `web-preview` is running, `preview_stop` it. Then `preview_start` with
name `web-preview`.
Expected: `http://127.0.0.1:3001/` opens in the browser pane.

- [ ] **Step 2: Desktop screenshots**

At the pane's desktop size, for each of `http://127.0.0.1:3001/`,
`http://127.0.0.1:3001/projects` and `http://127.0.0.1:3001/projects/cybersecurity/2`: navigate,
wait 6 seconds (the shader starts after the page is idle), take a screenshot, scroll down one
screen at a time and screenshot again until the footer.

Expected on every glass surface:
- the shader's green shows through, softly blurred, with no grey haze;
- a thin bright rim, brightest at the top-left and bottom-right corners;
- a soft diagonal shine at the top-left;
- straight lines behind a card (for example the binary rows) bend slightly (refraction);
- all text is easy to read.

- [ ] **Step 3: Pointer glint**

Hover the middle of a project card (`computer` action `hover`), then `zoom` into the card.
Expected: a soft bright spot under the pointer, and the nearest part of the rim brighter.
Hover an empty area outside any card, wait 1 second, zoom into the same card.
Expected: the spot is back at the top-left resting position.

- [ ] **Step 4: What Safari and Firefox see**

Run in the page (`javascript_tool`):
`document.documentElement.classList.remove('glass-refract')`, then take a screenshot.
Expected: same glass, still blurred, no bending of the lines behind. Then run
`document.documentElement.classList.add('glass-refract')`.

- [ ] **Step 5: Sign-in dialog**

On `http://127.0.0.1:3001/blog`, open the first article, use `find` with the query
`Log in to post a comment` (the button in the comments section) and click the result to open the
dialog. Take a screenshot.
Expected: a nearly opaque dark dialog with a bright gradient edge (brightest near the top-left
and bottom-right), readable form, green primary button. Press `Escape` to close it.

- [ ] **Step 6: Phone width**

`resize_window` with preset `mobile`, reload `http://127.0.0.1:3001/` and
`http://127.0.0.1:3001/projects`, screenshot each screen down to the footer.
Expected: no shader; cards show rim and shine over a slightly darker tint; text is readable;
nothing overflows sideways. Then `resize_window` with preset `desktop`.

- [ ] **Step 7: Fix what failed**

For each failed expectation, change `apps/web/src/glass.css`, run `npm test` and `npm run build`,
restart the preview (Step 1), and repeat the failed check. Likely causes:
- no rim at all: the `mask` declarations were dropped by the build (see Task 4 Step 4);
- glint does not move: `startGlass()` is not called in `main.jsx`, or the surface is not in
  `GLASS_SURFACES`;
- sheen covers text or images: `::after` lost `z-index:-1`, or the surface lost `isolation:isolate`.

If you changed anything, commit:

```bash
git add apps/web/src/glass.css
git commit -m "Tune the glass after checking it in the preview

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 6: Measure contrast and the cost of refraction

**Files:**
- Create: `tools/glass-check.mjs`
- Possibly modify: `apps/web/src/glass.css` (tint, refraction list)

The checker opens its own Chrome window with a throwaway profile (it never touches your own
Chrome profile), loads each page, and scrolls through it. At each scroll position it makes the
text on glass surfaces transparent, captures four frames of the moving shader, and compares each
text colour with the brightest 5% of the pixels behind that text. A second pass puts the pointer on
each text line, so the glint sits behind it. Then it counts frames for 5 seconds with refraction
on and off. It exits with code 1 if any text is below 4.5:1 (3:1 for large text).

- [ ] **Step 1: Write the checker**

Create `tools/glass-check.mjs`:

```js
// Measures text contrast on the glass surfaces and the frame-rate cost of refraction.
// Usage: node tools/glass-check.mjs [--phone] <url> [<url> ...]
// Opens its own Chrome window with a throwaway profile. Set CHROME_PATH to use another Chromium.
import {spawn} from 'node:child_process';
import {mkdtempSync, rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {GLASS_SURFACES} from '../apps/web/src/lib/glass.js';

const args = process.argv.slice(2);
const phone = args.includes('--phone');
const urls = args.filter(a => a !== '--phone');
if (!urls.length) throw new Error('Pass at least one page URL.');
const chromePath = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const port = 9333;
const profile = mkdtempSync(join(tmpdir(), 'glass-check-'));
const chrome = spawn(chromePath, [`--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--window-size=1440,900', '--no-first-run', '--no-default-browser-check', 'about:blank'], {stdio: 'ignore'});
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function pageSocket() {
  for (let i = 0; i < 50; i++) {
    try {
      const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const page = targets.find(t => t.type === 'page');
      if (page) return page.webSocketDebuggerUrl;
    } catch { /* Chrome is still starting */ }
    await sleep(200);
  }
  throw new Error('Chrome did not open its debugging port.');
}

const ws = new WebSocket(await pageSocket());
await new Promise(resolve => ws.addEventListener('open', resolve, {once: true}));
let nextId = 0;
const pending = new Map();
ws.addEventListener('message', event => {
  const message = JSON.parse(event.data);
  const done = pending.get(message.id);
  if (!done) return;
  pending.delete(message.id);
  done(message);
});
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++nextId;
  pending.set(id, m => (m.error ? reject(new Error(`${method}: ${m.error.message}`)) : resolve(m.result)));
  ws.send(JSON.stringify({id, method, params}));
});
const evaluate = async expression => {
  const {result, exceptionDetails} = await send('Runtime.evaluate', {expression, awaitPromise: true, returnByValue: true});
  if (exceptionDetails) throw new Error(exceptionDetails.exception?.description || exceptionDetails.text);
  return result.value;
};
const loaded = () => new Promise(resolve => {
  const onMessage = event => {
    if (JSON.parse(event.data).method !== 'Page.loadEventFired') return;
    ws.removeEventListener('message', onMessage);
    resolve();
  };
  ws.addEventListener('message', onMessage);
});

// Installed in the page after each load.
const helpers = `window.__glass = {
  selector: ${JSON.stringify(GLASS_SURFACES.join(','))},
  luminance([r, g, b]) {
    const c = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * c(r) + 0.7152 * c(g) + 0.0722 * c(b);
  },
  texts() {
    const out = [];
    for (const surface of document.querySelectorAll(this.selector)) {
      const walker = document.createTreeWalker(surface, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (!node.textContent.trim()) continue;
        const el = node.parentElement, style = getComputedStyle(el);
        if (style.visibility === 'hidden' || style.display === 'none') continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        for (const r of range.getClientRects()) {
          const x = Math.max(0, r.left), y = Math.max(0, r.top);
          const w = Math.min(r.right, innerWidth) - x, h = Math.min(r.bottom, innerHeight) - y;
          if (w < 4 || h < 4) continue;
          const size = parseFloat(style.fontSize), weight = Number(style.fontWeight);
          out.push({x, y, w, h, rgb: style.color.match(/[\\d.]+/g).slice(0, 3).map(Number),
            large: size >= 24 || (size >= 18.66 && weight >= 700),
            label: String(surface.className || surface.tagName).split(' ')[0] + ': ' + node.textContent.trim().slice(0, 40)});
        }
      }
    }
    return out;
  },
  hide(on) {
    let tag = document.getElementById('glass-check-hide');
    if (on && !tag) {
      tag = document.createElement('style');
      tag.id = 'glass-check-hide';
      tag.textContent = ':is(' + this.selector + '), :is(' + this.selector + ') * {color: transparent !important; text-shadow: none !important;}';
      document.head.append(tag);
    }
    if (!on && tag) tag.remove();
  },
  async ratios(png, boxes) {
    const img = new Image();
    img.src = 'data:image/png;base64,' + png;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = img.width; canvas.height = img.height;
    const ctx = canvas.getContext('2d', {willReadFrequently: true});
    ctx.drawImage(img, 0, 0);
    const scale = img.width / innerWidth;
    return boxes.map(b => {
      const data = ctx.getImageData(Math.floor(b.x * scale), Math.floor(b.y * scale), Math.max(1, Math.floor(b.w * scale)), Math.max(1, Math.floor(b.h * scale))).data;
      const lums = [];
      for (let i = 0; i < data.length; i += 4) lums.push(this.luminance([data[i], data[i + 1], data[i + 2]]));
      lums.sort((a, z) => a - z);
      const text = this.luminance(b.rgb);
      const median = lums[Math.floor(lums.length / 2)];
      const behind = text >= median ? lums[Math.floor(lums.length * 0.95)] : lums[Math.floor(lums.length * 0.05)];
      return Math.round((Math.max(text, behind) + 0.05) / (Math.min(text, behind) + 0.05) * 100) / 100;
    });
  },
  fps(ms = 5000) {
    return new Promise(resolve => {
      let frames = 0;
      const start = performance.now();
      const tick = now => { frames++; if (now - start < ms) requestAnimationFrame(tick); else resolve(Math.round(frames / ((now - start) / 1000))); };
      requestAnimationFrame(tick);
    });
  },
};`;

const capture = async () => (await send('Page.captureScreenshot', {format: 'png'})).data;
const measure = async (boxes, shots) => {
  const worst = boxes.map(() => Infinity);
  for (let shot = 0; shot < shots; shot++) {
    if (shot) await sleep(700);
    const ratios = await evaluate(`__glass.ratios(${JSON.stringify(await capture())}, ${JSON.stringify(boxes)})`);
    ratios.forEach((r, i) => { worst[i] = Math.min(worst[i], r); });
  }
  return worst;
};

await send('Page.enable');
await send('Runtime.enable');
if (phone) await send('Emulation.setDeviceMetricsOverride', {width: 390, height: 844, deviceScaleFactor: 2, mobile: true});
let failed = false;
try {
  for (const url of urls) {
    const ready = loaded();
    await send('Page.navigate', {url});
    await ready;
    await sleep(6000); // the shader starts after load and an idle callback
    await evaluate(helpers);
    const shader = await evaluate(`Boolean(document.querySelector('.shader-background canvas'))`);
    const height = await evaluate('document.documentElement.scrollHeight');
    const viewport = await evaluate('innerHeight');
    const results = new Map();
    let busiest = {y: 0, count: 0};
    const record = (box, ratio) => {
      const need = box.large ? 3 : 4.5;
      const seen = results.get(box.label);
      if (!seen || ratio < seen.ratio) results.set(box.label, {ratio, need});
    };
    for (let y = 0; y < height; y += Math.round(viewport * 0.75)) {
      await evaluate(`scrollTo(0, ${y})`);
      await sleep(500);
      const boxes = await evaluate('__glass.texts()');
      if (!boxes.length) continue;
      if (boxes.length > busiest.count) busiest = {y, count: boxes.length};
      await evaluate('__glass.hide(true)');
      (await measure(boxes, 4)).forEach((ratio, i) => record(boxes[i], ratio));
      if (!phone) {
        for (const box of boxes) {
          await send('Input.dispatchMouseEvent', {type: 'mouseMoved', x: box.x + box.w / 2, y: box.y + box.h / 2});
          await sleep(350); // the glint transition is 0.25s
          record(box, (await measure([box], 1))[0]);
        }
        await send('Input.dispatchMouseEvent', {type: 'mouseMoved', x: 1, y: 1});
      }
      await evaluate('__glass.hide(false)');
    }
    const rows = [...results].map(([label, r]) => ({label, ...r})).sort((a, b) => a.ratio / a.need - b.ratio / b.need);
    const below = rows.filter(r => r.ratio < r.need);
    if (below.length) failed = true;
    console.log(`\n${url}${phone ? ' (phone)' : ''}: ${rows.length} text lines, ${below.length} below the minimum`);
    for (const r of below.length ? below : rows.slice(0, 5)) console.log(`  ${r.ratio.toFixed(2)} (needs ${r.need})  ${r.label}`);
    if (shader && !phone) {
      await evaluate(`scrollTo(0, ${busiest.y})`);
      await sleep(500);
      const withRefraction = await evaluate('__glass.fps()');
      await evaluate(`document.documentElement.classList.remove('glass-refract')`);
      const without = await evaluate('__glass.fps()');
      await evaluate(`document.documentElement.classList.add('glass-refract')`);
      console.log(`  frames per second: ${withRefraction} with refraction, ${without} without`);
    } else if (!phone) {
      console.log('  shader did not start, so the frame rate was not measured');
    }
  }
} finally {
  ws.close();
  chrome.kill();
  await sleep(1000);
  try { rmSync(profile, {recursive: true, force: true}); } catch { /* Chrome may still hold a lock */ }
}
process.exit(failed ? 1 : 0);
```

- [ ] **Step 2: Run it on the desktop pages**

Make sure the preview is running on the current build (Task 5 Step 1). Then run:

```bash
node tools/glass-check.mjs http://127.0.0.1:3001/ http://127.0.0.1:3001/projects http://127.0.0.1:3001/projects/cybersecurity/2
```

Expected: for each URL, a line `N text lines, 0 below the minimum`, the five lowest ratios, and a
line `frames per second: A with refraction, B without`. Exit code 0.
A Chrome window opens and closes by itself; leave it alone while it runs (2–4 minutes).

- [ ] **Step 3: Run it at phone size**

```bash
node tools/glass-check.mjs --phone http://127.0.0.1:3001/ http://127.0.0.1:3001/projects
```

Expected: `0 below the minimum` for both URLs. Exit code 0.

- [ ] **Step 4: Tune until both pass**

- **Contrast fails on desktop:** in `apps/web/src/glass.css`, raise the alpha of `--glass-tint` in
  `:root` by `.04` (`.38` → `.42`). For a header line, raise the `.site-header` tint instead.
  Build, restart the preview, rerun Step 2. Repeat until it passes. Stop and ask the user if it needs
  more than `.58`, because at that point the panels stop looking clear.
- **Contrast fails on phones:** raise the `--glass-tint` alpha in the `max-width:639px` block by
  `.04`, rebuild, restart, rerun Step 3.
- **Frame rate:** if `with refraction` is more than 10% below `without`, or below 50, limit
  refraction to the large panels by replacing the selector inside the refraction media query with:
  `.glass-refract :is(.hero-portrait,.project-overview,.case-study,.capability)`. Rebuild,
  restart, rerun Step 2, and record both numbers.

- [ ] **Step 5: Commit**

```bash
git add tools/glass-check.mjs apps/web/src/glass.css
git commit -m "Add a contrast and frame-rate check for the glass, and tune it

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 7: Final checks and hand-over

**Files:** none

- [ ] **Step 1: Full test run and build**

Run: `npm test`
Expected: `# pass 16`, `# fail 0`.

Run: `npm run build`
Expected: `✓ built in …`, no warnings.

- [ ] **Step 2: Confirm the working tree is clean**

Run: `git status --short`
Expected: only `?? .claude/` (never commit it).

- [ ] **Step 3: Show the user**

Restart the preview on the final build (Task 5 Step 1) and leave it open on
`http://127.0.0.1:3001/`. Report to the user:
- the contrast results (lowest ratio on desktop and on phones);
- the frame rates with and without refraction, and whether refraction was limited;
- any tint values changed from the spec's starting values.

Do not merge, push or deploy. Ask the user whether to merge `glass-redesign` into `main`, push it,
and update the here.now site.
