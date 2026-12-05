# Contact card Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the home page contact card into a status pill plus three action rows (email with a
copy button, phone, GitHub), each with an icon and a hover highlight.

**Architecture:** A pure helper, `copyText`, wraps the Clipboard API so it can be unit-tested in
Node. A small `CopyButton` component shows the copy state and announces it. `Contact.jsx` renders
the pill and the rows; all styling lives in a new block at the end of `glass.css`, and the card
keeps the `.contact-details` glass surface.

**Tech Stack:** React 18, lucide-react 0.285 (`Mail`, `Phone`, `Github`, `Copy`, `Check`,
`ArrowRight`, `ArrowUpRight`), Tailwind's `sr-only` utility, plain CSS, `node:test`.

**Spec:** `docs/superpowers/specs/2026-12-05-contact-card-design.md`

**Branch:** `hero-copy` (already checked out; it holds four text changes to keep).

---

## Background for the engineer

- Run commands from the repository root: `D:\2025 WEBSITE PROJECTS\ADEMOLAMC\ademolamc-website1`.
- Tests: `npm test` (18 pass today). Build: `npm run build` (outputs `dist/apps/web`). Preview: the
  `web-preview` server in `.claude/launch.json` serves the build on http://127.0.0.1:3001 and caches
  the file list, so **restart it after every build**.
- `glass.css` is loaded after `index.css`, sets `--brand` to green (`#39ff14`), `--ink` and
  `--quiet` (label grey). `.contact-details` is one of the glass surfaces and must stay in the
  `/* glass surfaces */` rule.
- Tailwind is set up (`@tailwind utilities` in `index.css`); `className="sr-only"` hides text
  visually but keeps it for screen readers.
- The site-wide reduced-motion rule (`index.css`) already cuts every animation to one instant
  iteration, so the pulse needs no rule of its own.
- `tools/glass-check.mjs` measures the contrast of text on glass surfaces, still and with the glint.

## File structure

| File | Change | Responsibility |
| --- | --- | --- |
| `apps/web/src/lib/clipboard.js` | Create | `copyText(text, clipboard)` resolves to `true` or `false`, never throws |
| `tests/core.test.mjs` | Modify | One test for `copyText` |
| `apps/web/src/components/CopyButton.jsx` | Create | Copy button, its states, the live region |
| `apps/web/src/components/sections/Contact.jsx` | Modify (whole file) | Pill and rows |
| `apps/web/src/glass.css` | Modify | `.contact-copy` joins the glass button rules; the phone rule loses `.contact-details>a`; new contact block at the end |
| `apps/web/src/index.css` | Modify | `.contact-details` becomes a stretching column; `.contact-details>a` and `.contact-email` rules removed |
| `docs/superpowers/specs/2026-12-05-contact-card-design.md` | Modify | Outcome at the end |

---

### Task 1: The copy helper

**Files:**
- Create: `apps/web/src/lib/clipboard.js`
- Test: `tests/core.test.mjs`

- [ ] **Step 1: Write the failing test**

In `tests/core.test.mjs`, after the line
`import {frontIndex,ringAngle,shortestTurn,swipeDirection} from '../apps/web/src/lib/carousel.js';`
add:

```js
import {copyText} from '../apps/web/src/lib/clipboard.js';
```

and append at the end of the file:

```js
test('copyText says whether the clipboard took the text',async()=>{
 let copied='';
 assert.equal(await copyText('dev@ademolamc.com',{writeText:async text=>{copied=text;}}),true);
 assert.equal(copied,'dev@ademolamc.com');
 assert.equal(await copyText('x',{writeText:async()=>{throw new Error('denied');}}),false);
 assert.equal(await copyText('x',{writeText:()=>{throw new Error('blocked');}}),false);
 assert.equal(await copyText('x',null),false);
});
```

- [ ] **Step 2: Run it to see it fail**

Run: `npm test`
Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `apps/web/src/lib/clipboard.js`.

- [ ] **Step 3: Write the helper**

Create `apps/web/src/lib/clipboard.js`:

```js
// Copies text with the async Clipboard API. Resolves to true when the text was copied, and to false
// when there is no clipboard (old browsers, pages not served over HTTPS) or it refused. Never throws.
// The default clipboard is read at call time, so importing this in Node is safe.
export async function copyText(text, clipboard = globalThis.navigator?.clipboard) {
  if (!clipboard?.writeText) return false;
  try {
    await clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
```

- [ ] **Step 4: Run the tests to see them pass**

Run: `npm test`
Expected: `ℹ tests 19`, `ℹ pass 19`, `ℹ fail 0`.

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/lib/clipboard.js tests/core.test.mjs
git commit -m "Add a copy helper for the contact card"
```
(End the message with the repository's `Co-Authored-By` line.)

---

### Task 2: The card

**Files:**
- Create: `apps/web/src/components/CopyButton.jsx`
- Modify: `apps/web/src/components/sections/Contact.jsx` (whole file)
- Modify: `apps/web/src/glass.css` (button rules at lines 93, 107, 122; phone rule at line 131; new block at the end)
- Modify: `apps/web/src/index.css:122-123`

- [ ] **Step 1: Create the copy button**

Create `apps/web/src/components/CopyButton.jsx`:

```jsx
import React, { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { copyText } from '@/lib/clipboard';

// Copies `text` and shows the result for 2s; a live region announces it. Not rendered where the
// browser has no Clipboard API (old browsers, pages not served over HTTPS).
// Design: docs/superpowers/specs/2026-12-05-contact-card-design.md
const RESET_MS = 2000;
const MESSAGES = { idle: '', copied: 'Copied', failed: 'Couldn’t copy' };

export default function CopyButton({ text, label }) {
  const [state, setState] = useState('idle');

  useEffect(() => {
    if (state === 'idle') return undefined;
    const timer = window.setTimeout(() => setState('idle'), RESET_MS);
    return () => window.clearTimeout(timer);
  }, [state]);

  if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) return null;
  const copy = async () => setState(await copyText(text) ? 'copied' : 'failed');
  const Icon = state === 'copied' ? Check : Copy;
  return <>
    <button type="button" className="contact-copy" aria-label={label} data-state={state} onClick={copy}>
      <Icon aria-hidden="true" /><span aria-hidden="true">{MESSAGES[state] || 'Copy'}</span>
    </button>
    <span className="sr-only" role="status">{MESSAGES[state]}</span>
  </>;
}
```

- [ ] **Step 2: Rewrite the contact section**

Replace the whole of `apps/web/src/components/sections/Contact.jsx` with:

```jsx
import React from 'react';
import { ArrowRight, ArrowUpRight, Github, Mail, Phone } from 'lucide-react';
import CopyButton from '@/components/CopyButton';

// The card: a status pill, then one action row per way to connect.
// Design: docs/superpowers/specs/2026-12-05-contact-card-design.md
const EMAIL = 'dev@ademolamc.com';

export default function Contact() {
  return <section id="contact" className="section-space contact-section"><div className="site-container contact-layout"><div><p className="eyebrow">Start a conversation</p><h2>Let’s put good<br />ideas to work.</h2><p className="muted reading-width">Exploring professional roles in content creation, video editing, and cybersecurity or creative collaboration. Get in touch about technology or security.</p></div>
    <div className="contact-details">
      <p className="contact-status"><span className="contact-status-dot" aria-hidden="true" />Open to new roles</p>
      <div className="contact-row">
        <a className="contact-link" href={'mailto:' + EMAIL}>
          <span className="contact-icon" aria-hidden="true"><Mail /></span>
          <span className="contact-text"><span className="contact-label">Email</span> <span className="contact-value contact-email">{EMAIL}</span></span>
        </a>
        <CopyButton text={EMAIL} label="Copy email address" />
      </div>
      <div className="contact-row">
        <a className="contact-link" href="tel:+13522560548">
          <span className="contact-icon" aria-hidden="true"><Phone /></span>
          <span className="contact-text"><span className="contact-label">Phone</span> <span className="contact-value">+1 (352) 256-0548</span></span>
          <ArrowRight className="contact-arrow" aria-hidden="true" />
        </a>
      </div>
      <div className="contact-row">
        <a className="contact-link" href="https://github.com/Ademola-Mc" target="_blank" rel="noopener noreferrer">
          <span className="contact-icon" aria-hidden="true"><Github /></span>
          <span className="contact-text"><span className="contact-label">GitHub</span> <span className="contact-value">Ademola-Mc</span><span className="sr-only"> (opens in a new tab)</span></span>
          <ArrowUpRight className="contact-arrow contact-arrow-out" aria-hidden="true" />
        </a>
      </div>
    </div>
  </div></section>;
}
```

- [ ] **Step 3: Let the copy button share the glass button style**

In `apps/web/src/glass.css`, add `.contact-copy` next to `.skill-step` in the three button rules:

- line 93: `.menu-toggle,.skill-step,.portrait-caption a,` becomes `.menu-toggle,.skill-step,.contact-copy,.portrait-caption a,`;
- line 107: `.menu-toggle:active,.skill-step:active {` becomes `.menu-toggle:active,.skill-step:active,.contact-copy:active {`;
- line 122: `.skill-step:hover,.portrait-caption a:hover` becomes `.skill-step:hover,.contact-copy:hover,.portrait-caption a:hover`.

- [ ] **Step 4: Update the old layout rules**

In `apps/web/src/index.css`, line 122, change `.contact-details {display:flex;flex-direction:column;align-items:start;gap:1rem;}`
to `.contact-details {display:flex;flex-direction:column;align-items:stretch;}`, and delete line 123
(`.contact-details>a {…}.contact-email {…}`). In `apps/web/src/glass.css`, line 131, change
`.contact-details {width:100%;min-width:0;}.contact-details>a{max-width:100%;}` to
`.contact-details {width:100%;min-width:0;}`.

- [ ] **Step 5: Add the contact styles**

Append to the end of `apps/web/src/glass.css`:

```css
/* Contact card (src/components/sections/Contact.jsx): a status pill and one action row per way to
   connect. Design: docs/superpowers/specs/2026-12-05-contact-card-design.md */
.contact-status {align-self:start;display:inline-flex;align-items:center;gap:.6rem;margin:0 0 .75rem .75rem;padding:.35rem .85rem;border-radius:999px;border:1px solid rgba(57,255,20,.35);background:rgba(57,255,20,.08);color:var(--brand);font-size:.82rem;font-weight:600;}
.contact-status-dot {position:relative;width:8px;height:8px;border-radius:50%;background:var(--brand);}
.contact-status-dot::after {content:"";position:absolute;inset:0;border-radius:50%;background:var(--brand);animation:contact-pulse 2s ease-out infinite;}
@keyframes contact-pulse {from {transform:scale(1);opacity:.7;} to {transform:scale(3);opacity:0;}}
.contact-row {display:flex;align-items:center;gap:.5rem;}
.contact-row+.contact-row {border-top:1px solid rgba(255,255,255,.1);}
.contact-link {flex:1;min-width:0;min-height:64px;display:flex;align-items:center;gap:1rem;margin:.3rem 0;padding:.6rem .75rem;border-radius:16px;color:var(--ink);text-decoration:none;transition:background-color .2s;}
.contact-icon {flex:none;width:44px;height:44px;display:grid;place-items:center;border-radius:50%;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);box-shadow:inset 0 1px 0 rgba(255,255,255,.35);transition:color .2s,border-color .2s,box-shadow .2s;}
.contact-icon svg {width:20px;height:20px;}
.contact-text {flex:1;min-width:0;display:flex;flex-direction:column;}
.contact-label {font-size:.78rem;color:var(--quiet);}
.contact-value {font-size:1.05rem;font-weight:600;overflow-wrap:anywhere;}
.contact-email {color:var(--brand);}
.contact-arrow {flex:none;width:20px;height:20px;color:var(--quiet);transition:transform .2s,color .2s;}
.contact-copy {flex:none;min-height:44px;display:inline-flex;align-items:center;gap:.4rem;padding:0 .9rem;font-size:.85rem;}
.contact-copy svg {width:16px;height:16px;}
.contact-link:focus-visible {background-color:rgba(255,255,255,.06);}
.contact-link:focus-visible .contact-icon {color:var(--brand);border-color:rgba(57,255,20,.6);}
@media(hover:hover) {
  .contact-link:hover {background-color:rgba(255,255,255,.06);}
  .contact-link:hover .contact-icon {color:var(--brand);border-color:rgba(57,255,20,.6);box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 0 18px rgba(57,255,20,.35);}
  .contact-link:hover .contact-arrow {color:var(--brand);transform:translateX(3px);}
  .contact-link:hover .contact-arrow-out {transform:translate(3px,-3px);}
}
@media(forced-colors:active) {.contact-icon,.contact-status {border-color:ButtonText;box-shadow:none;}}
```

- [ ] **Step 6: Test and build**

Run: `npm test` then `npm run build`
Expected: 19 tests pass; `✓ built in …`. Also run `grep -rn "contact-details>a" apps/web/src`:
expected no output.

- [ ] **Step 7: Commit**

```bash
git add apps/web/src/components/CopyButton.jsx apps/web/src/components/sections/Contact.jsx apps/web/src/glass.css apps/web/src/index.css
git commit -m "Turn the contact card into action rows with icons"
```

---

### Task 3: Check it in the preview

**Files:** none unless a check fails (then fix, rebuild, restart the preview, recheck, commit).

- [ ] **Step 1: Look at it**

Restart `web-preview`, open http://127.0.0.1:3001/, scroll `#contact` into view, screenshot.
Expected: green pill with "Open to new roles"; three rows with round icons, labels and values;
Copy at the right of the email row; thin lines between rows; no "Florida, USA".

- [ ] **Step 2: Hover**

Move the mouse over the phone row with the `hover` action and zoom in. Expected: the row brightens,
the icon ring and icon turn green with a glow, the arrow shifts right.

- [ ] **Step 3: Copy**

Click Copy with a real click and read the button and the live region:
`({button: document.querySelector('.contact-copy').textContent, status: document.querySelector('.contact-row [role=status]').textContent})`.
Expected: "Copied" / "Copied" (or "Couldn't copy" / "Couldn’t copy" if the pane blocks the
clipboard: that is the failure path working; then check the success path with the stub below).
After 2.5s both are back to "Copy" / "".

Check the text passed to the clipboard with a stub:

```js
let copied = '';
navigator.clipboard.writeText = async text => { copied = text; };
document.querySelector('.contact-copy').click();
await new Promise(r => setTimeout(r, 100));
({copied, button: document.querySelector('.contact-copy').textContent})
```

Expected: `copied` is `dev@ademolamc.com` and the button says "Copied". Reload afterwards.

- [ ] **Step 4: Links and tab order**

```js
[...document.querySelectorAll('.contact-details a, .contact-details button')].map(e => [e.tagName, e.getAttribute('href') || e.getAttribute('aria-label'), e.target || '', e.textContent.replace(/\s+/g, ' ').trim()])
```

Expected, in this order: the mailto link ("Email dev@ademolamc.com"), the button
("Copy email address"), the tel link, the GitHub link with target `_blank` and text ending
"(opens in a new tab)".

- [ ] **Step 5: Phone**

Set the pane to the mobile preset, reload, scroll to `#contact`, screenshot. Expected: full-width
card, rows readable, `document.documentElement.scrollWidth === innerWidth`, every row link and the
Copy button at least 44px tall. Reset the pane to the desktop preset.

---

### Task 4: Contrast, outcome and hand-over

**Files:**
- Modify: `docs/superpowers/specs/2026-12-05-contact-card-design.md`

- [ ] **Step 1: Contrast**

Run in the background, one after the other:
`node tools/glass-check.mjs http://127.0.0.1:3001/` and
`node tools/glass-check.mjs --phone http://127.0.0.1:3001/`.
Expected: `0 below the minimum` for both. If a contact line fails, raise the tint behind the card
(`.contact-details {--glass-tint:rgba(12,18,22,.55);}` in the contact block), rebuild and rerun.

- [ ] **Step 2: Record the outcome**

Change the spec's `Status:` line to `implemented on branch hero-copy; see "Outcome"` and append an
`## Outcome` section listing the preview checks that passed, the lowest contrast of a contact line on
desktop and on phones (from the reports, or from a `GLASS_DEBUG="Email"` run if contact lines are not
among the five lowest), and anything that changed during the checks.

- [ ] **Step 3: Final run and commit**

Run: `npm test` (19 pass), `npm run build`, `git status --short` (only `?? .claude/` plus the spec).

```bash
git add docs/superpowers/specs/2026-12-05-contact-card-design.md
git commit -m "Record the contact card results in the spec"
```

- [ ] **Step 4: Hand over**

Leave the preview on the contact section. Report the results and ask whether to merge `hero-copy`
into `main`, push, and update here.now. Do not merge, push or deploy without a yes.
