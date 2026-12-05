# Contact card: design

Date: 2026-12-05
Status: implemented on branch `hero-copy`; see "Outcome" at the end

## Goal

The contact card on the home page (`.contact-details` in
`apps/web/src/components/sections/Contact.jsx`) shows three plain lines: the email link, the phone
link and "Florida, USA". Make it invite visitors to get in touch: an icon for each way to connect,
clear actions, and a little interaction.

The user chose the items (email, phone and GitHub; "Florida, USA" is dropped, as the location was
dropped from the hero and the page description) and layout A of three mockups: **action rows**.
The others were rejected:

- B, one big email button: a second large green call to action so close to the hero's
  "Get in touch" reads as repetition.
- C, an icon dock that shows the details on hover: phones cannot hover, so the email and number
  would stay hidden there.

The section text on the left ("Start a conversation", the heading and the roles line) stays as it is.

## 1. Look and interaction

- **Card:** keeps the `.contact-details` glass surface, so the shared material (rim, sheen, pointer
  glint) and the glass surface list in `src/lib/glass.js` stay unchanged.
- **Status pill** at the top: a green dot with a slow pulsing ring (2s, CSS animation) and the text
  "Open to new roles".
- **Three rows**, separated by 1px hairlines. Each row has a round 44px glass icon badge
  (`lucide-react`: `Mail`, `Phone`, `Github`), a small label in the quiet text colour, and the
  value under it:

  | Row | Label | Value | Link |
  | --- | --- | --- | --- |
  | Email | Email | dev@ademolamc.com, in the brand green | `mailto:dev@ademolamc.com` |
  | Phone | Phone | +1 (352) 256-0548 | `tel:+13522560548` |
  | GitHub | GitHub | Ademola-Mc | `https://github.com/Ademola-Mc`, new tab, `rel="noopener noreferrer"` |

  Each row's link covers the row's full width (minimum height 64px). The phone row ends with an
  `ArrowRight` icon and the GitHub row with `ArrowUpRight`.
- **Copy button:** only in the email row, at its right end, as a separate `<button>` beside the link
  (a button cannot sit inside a link). Clicking it copies the address with
  `navigator.clipboard.writeText`; the button then shows a check icon and "Copied" for 2 seconds.
  If copying fails, it shows "Couldn't copy" for 2 seconds. When `navigator.clipboard` does not
  exist (old browsers, pages not served over HTTPS), the button is not rendered.
- **Hover** (mouse only, `@media (hover: hover)`): the row's background brightens slightly, the icon
  badge's ring and icon turn green with a soft green glow, and the arrow moves 3px in its direction.
- **Keyboard focus** (`:focus-visible`) on a row link gets the same highlight plus the site's usual
  focus outline. Touch screens get no hover effect; the rows are plain links there.

## 2. Phones, keyboard, screen readers, other settings

- **Phones (max-width 639px):** the card spans the full width, as now. Rows and the copy button keep
  44px touch targets. Copy shrinks to a 44px icon button (its accessible name stays "Copy email
  address") and the rows tighten, so the address fits on one line at 375px. Below 360px the card's
  padding, the icons (36px) and the values shrink a little more; the address then wraps after the
  "@" (a `<wbr>` in the JSX) rather than mid-word. `overflow-wrap: anywhere` stays as a last resort,
  so nothing scrolls sideways.
- **Keyboard:** tab order is email link, Copy, phone link, GitHub link.
- **Screen readers:** each link's name is its label and value ("Email dev@ademolamc.com"); the GitHub
  link adds a visually hidden "(opens in a new tab)". Icons have `aria-hidden="true"`. The copy
  result ("Copied" or "Couldn't copy") is announced through a visually hidden `role="status"` live
  region. The pill is plain text.
- **Reduced motion:** the dot does not pulse (the site-wide rule in `index.css` already cuts
  animations to one instant iteration).
- **Reduced transparency and forced colours:** the card keeps the existing glass fallbacks; in forced
  colours the icon badges use the system border colour (`ButtonText`).

## 3. Code layout

| File | Change | Responsibility |
| --- | --- | --- |
| `apps/web/src/lib/clipboard.js` | Create | Pure, no browser globals at import time: `copyText(text, clipboard)` resolves to `true` when `clipboard.writeText` succeeds and `false` when `clipboard` is missing or rejects; it never throws |
| `apps/web/src/components/CopyButton.jsx` | Create | Props `text` and `label`. Renders nothing without `navigator.clipboard`; otherwise the button, its idle / copied / failed states (2s), and the live region |
| `apps/web/src/components/sections/Contact.jsx` | Modify | The pill and the three rows replace the three plain lines |
| `apps/web/src/glass.css` | Modify | Pill, rows, icon badges, copy button, hover, phones, forced colours |
| `apps/web/src/index.css` | Modify | `.contact-details` becomes a full-width column (`align-items: stretch`, no gap; the hairlines space the rows). The `.contact-details>a` and `.contact-email` rules are removed, and so is the phone rule `.contact-details>a{max-width:100%;}` in `glass.css` |
| `tests/core.test.mjs` | Modify | Unit tests for `copyText` |

The work goes on branch `hero-copy`, after the four text changes already there, because it edits the
same `Contact.jsx`.

## 4. Testing

- **Unit tests** (`npm test`): `copyText` resolves to `true` and passes the text through when
  `writeText` resolves; `false` when `writeText` rejects; `false` when the clipboard is missing.
- **In the preview (production build):**
  - desktop: the row hover effect; Copy puts `dev@ademolamc.com` on the clipboard and shows "Copied",
    then returns to "Copy"; the live region gets the message; the tab order; the GitHub link opens a
    new tab;
  - phone view (375px): the layout, 44px targets, no horizontal scroll.
- **Contrast:** `node tools/glass-check.mjs` on `/`, desktop and `--phone`: 0 lines below the
  minimum, including the quiet labels with the glint behind them.

## Out of scope

- The section's heading and text, the footer, and other pages.
- Deploying (merge, push, here.now and Hostinger are asked separately).

## Outcome

- **Checked in the preview:** the pill and three rows; the hover highlight (row, green icon ring and
  glow, arrow shift); a real click on Copy put `dev@ademolamc.com` on the clipboard and showed
  "Copied" for 2s, announced by the live region; with the clipboard stubbed to refuse, it showed
  "Couldn't copy". Chrome's accessibility tree names the controls "Email dev@ademolamc.com", "Copy
  email address", "Phone +1 (352) 256-0548" and "GitHub Ademola-Mc (opens in a new tab)", in that
  tab order. Desktop at 1280px shows the two-column layout.
- **Changed during the checks:**
  - phones: at 375px the address broke mid-word beside the Copy button. Copy now shrinks to its
    icon on phones and the rows tighten (see section 2); at 320px the address wraps after the "@".
  - contrast: the small "Email" label measured 4.47 with the glint behind it (needs 4.5), so the
    contact labels use `#d2d9dc`, a little lighter than `--quiet`.
- **Contrast** (`tools/glass-check.mjs` on `/`): 0 lines below the minimum on desktop and phones.
  Lowest contact line: 5.31 on desktop ("Email" with the glint), 5.27 on phones ("Open to new
  roles"; measured before the labels were lightened, which only raises the label numbers).
