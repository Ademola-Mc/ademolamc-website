# Clear liquid glass: design

Date: 2026-12-04
Status: implemented on branch `glass-redesign`; see "Outcome" at the end for the values the
measurements settled on, which supersede the starting values below. Refraction (section 2) was
built, measured and then removed at the user's choice; the rest stands.

## Goal

The site's panels should look like real glass rather than grey plastic. Today they read as smoked
plastic for three reasons, all in `apps/web/src/glass.css`:

- the fill is about 80% opaque dark grey (`rgba(28,35,39,.8)` under a gradient ending at `.55`);
- the backdrop is desaturated (`saturate(.65)`), so the green shader turns grey behind it;
- the edge is a flat 1px border, so nothing catches the light.

The chosen direction is **clear liquid glass** (sample A from brainstorming): nearly clear, light
blur, a bright gradient rim, a top sheen, **a little refraction**, and a highlight that **follows
the pointer**.

## Approach

One shared glass material in CSS (approach 1 of 3). The other two were rejected:

- A React `<Glass>` component generating per-panel lens maps: truer lens edges, but it touches
  about 10 components, needs a ResizeObserver on every panel, and is more refraction than wanted.
- Rendering glass inside the WebGPU shader: most physical, but couples layout to the GPU and only
  works on desktop, where the shader runs.

## 1. The material

Applies to the glass surfaces, which this spec calls the **glass surface list**:

```
.site-header, .hero-portrait, .project-card, .capability, .query-state, .project-overview,
.case-study, .auth-dialog, .article-list article, .education-item, .contact-details
```

Each surface is built from five layers. The numbers are starting values; the final values are
whatever passes the contrast check in section 4.

| Layer | Start value |
| --- | --- |
| Backdrop | `blur(10px) saturate(1.6) brightness(1.05)` (was `blur(18px) saturate(.65)`) |
| Fill | `linear-gradient(135deg, rgba(255,255,255,.14), rgba(255,255,255,.03) 45%, rgba(255,255,255,.07))` over a tint of `rgba(12,18,22,.38)` |
| Rim (`::before`) | 1.2px ring drawn with `mask-composite: exclude`: `linear-gradient(135deg, rgba(255,255,255,.65), rgba(255,255,255,.08) 30%, rgba(255,255,255,.04) 65%, rgba(255,255,255,.4))`, plus the pointer layer from section 2 |
| Sheen (`::after`) | `linear-gradient(118deg, rgba(255,255,255,.2), transparent 32%)`, plus the pointer layer from section 2; sits under the content (`z-index:-1` with `isolation:isolate` on the surface) |
| Depth | `inset 0 1px 0 rgba(255,255,255,.55), 0 18px 40px rgba(0,0,0,.45)` |

The values live in custom properties at the top of `glass.css` (`--glass-tint`, `--glass-fill`,
`--glass-rim`, `--glass-sheen`, `--glass-depth`, `--glass-backdrop`) so they are tuned in one place.

Rules that keep the layers working:

- None of these surfaces uses `::before` or `::after` today (checked), so both are free.
- The rim and sheen are absolutely positioned, so each surface needs a containing block. Add
  `position: relative` only where the surface is static. `.site-header` (fixed) and `.auth-dialog`
  (fixed) are already containing blocks and must keep their own positioning.
- `.auth-dialog` scrolls (`overflow-y: auto`), and an absolute rim would scroll with its content.
  The dialog draws its rim with the gradient-border technique instead: a transparent 1px border,
  `background: <fill> padding-box, <rim gradient> border-box`. Its fill stays nearly opaque
  (it sits over the page and must be readable), so the technique works there.
- Rim and sheen have `pointer-events: none`.
- Card hover keeps the existing lift and also brightens the rim.
- `.site-header` spans the full width at the top of the window, where a rim on all four sides
  would draw a bright line along the window edge. It gets a 1px hairline along its bottom edge
  instead, plus a stronger tint for the text that scrolls under it.

**Buttons and pills** (`.button-primary`, `.button-secondary`, `.menu-toggle`,
`.portrait-caption a`, `.filter-row button`, `.auth-modes button`, `.ui-button` outside the link and
ghost variants) get the same material at a smaller scale: clear fill and sheen, with the rim made
of inset light (a bright top edge, a softer bottom edge) and a faint border. Some buttons are
absolutely positioned, so they cannot host a positioned pseudo-element. They get no
`backdrop-filter` of their own, because a backdrop filter inside another one cannot see the page. `.button-primary` keeps its green tint and green text.

**Background:** the overlay on the shader, `.shader-background::after`, lightens from
`rgba(9,15,18,.68) → .35` to about `.55 → .25`, so the glass has more light to catch. Text
readability comes from the panels' own tint.

## 2. Pointer light and refraction

### Pointer light

New module `apps/web/src/lib/glass.js`, started once from `main.jsx`. It does not depend on React,
and nothing in it touches browser globals at import time, so Node tests can import it.

Exports:

- `GLASS_SURFACES`: the glass surface list from section 1, as an array of selectors.
- `glintPosition(rect, x, y)`: pure function. Returns the pointer position as percentages of the
  rect, clamped to 0–100 and rounded to one decimal place.
- `startGlass()`: wires everything up and returns a cleanup function.

Behaviour of `startGlass()`:

- Pointer light runs only when `matchMedia('(hover: hover) and (pointer: fine)')` matches and
  `prefers-reduced-motion: reduce` does not.
- One passive `pointermove` listener on `document`, coalesced to one update per animation frame.
  It finds the surface under the pointer with `closest(GLASS_SURFACES.join(','))` and sets
  `--mx` and `--my` on that element from `glintPosition`.
- When the pointer moves to another surface or off all of them, the previous surface's
  properties are removed, so the CSS defaults (`--mx: 18%`, `--my: 0%`, the fixed top-left light)
  take over.
- A passive `scroll` listener re-runs the same update from the last pointer position, so the glint
  stays under the cursor while the page scrolls.
- `--mx` and `--my` are registered with `@property` (`syntax: '<percentage>'`, `inherits: true`,
  so the rim and sheen pseudo-elements see the surface's values) and given a short transition, so
  the glint glides back to rest instead of jumping.

CSS use: both the sheen and the rim add a layer
`radial-gradient(circle <size> at var(--mx) var(--my), …, transparent)` on top of their fixed
gradient. The sizes are fixed (sheen 170px, rim 130px) so the glint looks the same on small and large panels; a percentage stop would spread it across a large card until it disappears. The sheen's layer is `rgba(255,255,255,.2)`; the rim's is `rgba(255,255,255,.95)`.

### Refraction (removed; see Outcome)

- One SVG filter, `#glass-refract`, is added to `apps/web/index.html` as static markup, so the
  Content Security Policy is unaffected. It uses `feTurbulence` (`fractalNoise`,
  `baseFrequency="0.009 0.014"`, `numOctaves="1"`), then `feGaussianBlur` (`stdDeviation="3"`),
  then `feDisplacementMap` (`scale="18"`, channels R and G), matching the approved sample.
- `startGlass()` adds the class `glass-refract` to `<html>` only when `navigator.userAgentData`
  exists, which only Chromium-based browsers (Chrome, Edge, Opera) provide. Safari and Firefox
  would otherwise drop the whole `backdrop-filter`, losing the blur. They keep the same glass
  without the ripple.
- Under `.glass-refract`, the content surfaces (the glass surface list minus `.site-header` and
  `.auth-dialog`) use
  `backdrop-filter: url(#glass-refract) <the normal backdrop>`. This is independent of pointer
  light: it runs on Chromium touch devices too, at widths of 640px and up (phones have no blur at
  all, see section 3), and never when reduced transparency is requested.
- **No refraction on** `.site-header` (rippling the text that scrolls under it looks like a bug)
  or `.auth-dialog`.
- Performance gate: see section 4. If refraction makes the frame rate drop, limit it to the large
  panels: `.hero-portrait`, `.project-overview`, `.case-study`, `.capability`.

## 3. Phones and fallbacks

- **Phones (max-width 639px):** cards keep `backdrop-filter: none` for smooth scrolling. To make
  up for the missing blur, the tint darkens a little (`.55`). Rim and sheen stay. `.site-header`
  keeps its blur. Since 2026-12-05 the shader also runs on phones (the user's choice; the shader
  library caps phones at 1.5x pixel density). Phones without WebGPU keep the still background, and
  the pause button shrinks to a 44px icon so it covers less of the page.
- **No backdrop-filter support:** a mostly solid tinted fill, with the rim kept (extends the
  existing `@supports not` block).
- **`prefers-reduced-transparency: reduce`:** solid surfaces, no backdrop, no sheen.
- **`forced-colors: active`:** rim and sheen pseudo-elements hidden, system border
  (`ButtonText`), as today.
- **`prefers-reduced-motion: reduce`:** no pointer light (fixed light) and no shader, as today.

## 4. Testing and verification

Automated (`tests/core.test.mjs`):

- The glass material rule in `glass.css` is the one rule whose selector list is exactly the glass
  surface list; it is preceded by the comment `/* glass surfaces */` so the test can find it. Its
  selectors and `GLASS_SURFACES` must match as sets (order ignored), so the two lists cannot
  drift apart.
- `glintPosition` returns correct percentages, clamps points outside the rect to 0–100, and
  rounds to one decimal place.
- The existing 8 tests still pass, and the build succeeds.

In the local preview (built-in browser):

- Screenshots at desktop and phone widths of the home page, a project detail page, and the
  sign-in dialog.
- Move the pointer over a card: the glint follows and glides back when the pointer leaves.
- Remove the `glass-refract` class to see what Safari and Firefox show: blur without the ripple.
- **Contrast:** sample the background behind body text on the brightest shader frame. Body text
  must reach 4.5:1. If it does not, raise `--glass-tint` until it does.
- **Frame rate:** with the shader running and several cards in view, count frames over 5 seconds
  with refraction on and with it off. If refraction costs more than about 10%, or the frame rate
  falls below 50 fps, limit refraction to the large panels listed in section 2.

## Out of scope

- Page layouts and markup, apart from the SVG filter added to `index.html`.
- The shader itself, apart from the overlay opacity.
- Redeploying to here.now or Hostinger (to be asked after the user has seen the result).

## Outcome

Measured with `tools/glass-check.mjs` (a separate Chrome window, 1440×900 and a 390×844 phone
emulation) on the home page, `/projects` and a project detail page.

What changed from the starting values, and why:

- **Shine:** `linear-gradient(118deg, rgba(255,255,255,.2), transparent 100px)`. With a
  percentage stop it reached the first line of text on short, wide panels such as the capability
  cards and pulled that text below 4.5:1.
- **Pointer glint behind text:** `rgba(255,255,255,.12)` (was `.2`), 170px across. The rim
  glint stays at `.95`, 130px across. Both sizes are fixed so the glint looks the same on every panel.
- **Tint:** `.44` on desktop (start `.38`), `.68` in the header (start `.62`), `.55` on phones.
- **Refraction: removed.** On every card it cost 27% of the frame rate. Limited to the three
  large panels (`.hero-portrait`, `.project-overview`, `.case-study`) it still cost about 3 ms a
  frame where one was in view (61 against 76 frames per second with the project overview on
  screen). The user chose to remove it, so the SVG filter, the `glass-refract` class and its CSS
  are gone, and the glass looks the same in every browser.
- **Build:** `glass.css` must not contain hand-written `-webkit-backdrop-filter`. When the
  prefixed copy comes after `backdrop-filter`, the minifier (LightningCSS) merges the two and keeps
  only the prefixed one, which Chrome and Firefox ignore. The build adds the prefix itself; a test
  guards this.

Results:

- **Contrast:** every text line on a glass surface passes, including with the glint behind it.
  Lowest: 5.00 on desktop (needs 4.5), 5.14 on phones.
- **Frame rate:** what ships now is what the checker measured with refraction switched off: 73
  frames per second at the top of the home page, 76 with the project overview on screen, and 119
  at the top of `/projects`. Two runs after the removal came in at 20–41 on every page, including
  pages that never had refraction, because the machine was busy with other work; they were not used.
