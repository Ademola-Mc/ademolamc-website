# Skills carousel: design

Date: 2026-12-05
Status: implemented on branch `skills-carousel`; see "Outcome" at the end

## Goal

The home page section "Skills in context" (`apps/web/src/components/sections/Skills.jsx`) shows four
glass cards in a 2×2 grid. Replace the grid with a **3D carousel of tall glass panels** that keeps
turning while the mouse is over it (option B of three live mockups shown in brainstorming).

The section heading ("Capabilities", "Skills in context.", the intro line) and the four skills,
with their descriptions and "Explore related work →" links, stay the same.

## Approach

CSS 3D transforms in a small React component, with no new dependency (approach 1 of 3). The others
were rejected:

- `embla-carousel-react` (already installed) slides panels flat; forcing a 3D ring onto it means
  overriding its layout on every frame.
- Drawing the carousel in the WebGPU background: not readable by screen readers, links could not be
  clicked normally, and phones without WebGPU would show nothing.

## 1. Look and motion

- **Stage:** the four panels stand on a ring built with `transform-style: preserve-3d`. Panel `i`
  sits at `rotateY(i × 90deg) translateZ(R)`, and the ring turns with `rotateY(-turn × 90deg)`. The
  front panel faces the viewer, the two neighbours show as angled slivers at the sides, and the back
  panel is hidden (`opacity: 0`). With perspective, the viewer sees the neighbours' back faces, so
  `backface-visibility: hidden` would hide the slivers too: panels stay two-sided, and every panel
  except the front one fades its content out, so no mirrored text shows. `R` and the stage
  perspective are tuned in the preview so the neighbours stay visible without overlapping the front
  panel.
- **Panel size:** about 300×400px on desktop, about 260×360px on a 375px phone.
- **Panel content (front face):** a `lucide-react` line icon in the brand green (`ShieldCheck`,
  `Radar`, `Globe`, `Palette`), the skill name (`h3`), the description, and the
  "Explore related work →" link to `/projects?category=…`.
- **Turning:** while the pointer is over the stage (fine pointer only), the ring turns to the next
  panel 1s after the pointer arrives (so a quick pass over the section does not turn it), then every
  2.5s: a 0.9s eased turn (`cubic-bezier(.2,.7,.2,1)`), then a 1.6s rest, long enough to
  read the panel and click its link. When the pointer leaves, the current turn finishes and the ring
  stops on that panel. The ring always takes the short way round: the next and previous controls
  move it one panel (including from the last panel back to the first), and a dot moves it at most
  two panels in whichever direction is shorter.
- **Controls under the ring:** previous and next buttons (round, small `.glass-button`-style pills,
  44px) and four dots that show which skill is in front.
- **Glass:** panels keep the `.capability` class, so the shared material in `glass.css` applies:
  rim, sheen, pointer glint, and the glass surface list in `src/lib/glass.js` stays unchanged.
  **Risk:** Chrome may drop `backdrop-filter` on elements inside a `preserve-3d` context. The first
  build step checks the computed style and a screenshot; if the blur is lost, panels in the
  carousel use the no-blur tint already used on phones (`rgba(12,18,22,.55)`), so text stays
  readable.

## 2. Phones, keyboard, screen readers, reduced motion

- **Touch and phones:** no automatic turning (there is no hover). A horizontal swipe of at least
  40px that is more horizontal than vertical turns the ring one panel; anything else is left to the
  page (vertical scrolling must keep working: `touch-action: pan-y` on the stage). Buttons and dots
  work as on desktop.
- **Keyboard:** the buttons and dots are `<button>` elements. Left and Right arrow keys turn the
  ring while focus is inside the carousel; from a panel's link they move focus to the next panel's
  link instead of turning the ring under it. When a panel's link receives focus, that panel turns to
  the front, so focus never sits on a hidden panel. Automatic turning stops while focus is inside
  the carousel.
- **Screen readers:** the stage is a region labelled "Skills" (`aria-roledescription` is not used).
  The panels are a list (`ul`/`li`) read in order; panels that are not in front are not hidden from
  assistive technology. Each dot is labelled "Show <skill name>" and marks the front panel with
  `aria-current="true"`. Nothing is announced while it turns (no live region).
- **Reduced motion** (`prefers-reduced-motion: reduce`): no automatic turning and no side slivers;
  buttons, dots and swipes switch panels at once, without the spin. (A 0.2s cross-fade was planned,
  but the site-wide rule in `index.css` makes every transition instant under reduced motion, and the
  carousel follows it.)
- **Forced colours:** panels keep the system border from the existing `forced-colors` rule.

## 3. Code layout

| File | Change | Responsibility |
| --- | --- | --- |
| `apps/web/src/lib/carousel.js` | Create | Pure helpers, no browser globals: `frontIndex(turn, count)` (which panel faces the viewer, wrapping negative turns), `ringAngle(turn, count)` (degrees), `shortestTurn(turn, target, count)` (the new turn count that brings panel `target` to the front the short way), `swipeDirection(dx, dy, threshold = 40)` (`1`, `-1` or `0`) |
| `apps/web/src/components/SkillCarousel.jsx` | Create | The ring, panels, controls, hover timer, swipe, keys and focus handling. Receives `skills` (`[{icon, title, description, category}]`) as props |
| `apps/web/src/components/sections/Skills.jsx` | Modify | Keeps the heading and the skills data; renders `<SkillCarousel skills={…} />` instead of the grid |
| `apps/web/src/glass.css` | Modify | Carousel styles (stage, ring, panels, controls, reduced motion, phones, blur fallback if needed) |
| `tests/core.test.mjs` | Modify | Unit tests for `lib/carousel.js` |

The old `.capability-grid` rule in `index.css` stays (harmless) unless nothing else uses it, in
which case it is removed.

## 4. Testing

- **Unit tests** (`npm test`): `frontIndex` wraps both ways (turn −1 → panel 3 of 4, turn 5 → 1);
  `ringAngle` is `-turn × 90` for four panels; `shortestTurn` from turn 0 reaches panel 3 by
  turning back one (−1) and panel 2 by turning two; `swipeDirection` returns `0` below the threshold or
  for mostly vertical moves, `1` for a left swipe (next) and `-1` for a right swipe (previous).
- **In the preview (production build):**
  - desktop: hovering turns the ring every 2.5s; leaving stops it; buttons, dots, arrow keys, and
    tabbing to a hidden panel's link brings it to the front;
  - phone view (375px): swipe turns it, vertical scroll still works, no automatic turning;
  - reduced motion: no automatic turning, instant change;
  - the blur check from section 1.
- **Contrast:** `node tools/glass-check.mjs` on `/`, desktop and `--phone`: 0 lines below the
  minimum. The checker skips text that is covered or turned away, because it only measures text
  whose centre point hits its own surface.

## Out of scope

- Other sections, the skills' wording, and the project pages.
- Deploying (merge, push, here.now and Hostinger are asked separately).

## Outcome

- **Ring:** radius 225px, perspective 1100px, panels 300×400 (radius 195px, panels 260×360 on
  phones). The side slivers are about 43px wide and sit 18px clear of the front panel; no tuning
  was needed.
- **Blur in 3D:** kept. Chrome keeps `backdrop-filter` on panels inside the `preserve-3d` ring
  (checked by turning it off on the front panel: the background digits turned sharp), so the
  no-blur fallback was not needed.
- **Contrast** (`tools/glass-check.mjs` on `/`): 0 lines below the minimum on desktop and phones.
  Lowest carousel line: 8.91 on desktop ("Explore related work →" with the glint behind it), 7.98
  on phones (a description). Text on the hidden panels is skipped, as planned.
- **Checked in the preview:** the first turn 1.0s after the pointer arrives and the next at 3.5s,
  stopping when it leaves; buttons; dots taking the short way round; arrow keys on the dots and on
  the links; tabbing to a hidden panel's link; on a 375px phone, swipes both ways, a vertical move
  ignored, no turning on touch, and no horizontal scroll. Reduced motion was checked in Chrome with
  the media feature emulated: no turning on hover, an instant switch, no slivers.
- **Fixed during the checks:** the arrow keys used to turn the ring away from a focused link; from a
  link they now move focus to the next panel's link.
