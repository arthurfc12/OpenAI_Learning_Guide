---
name: header
description: "ADS Header (ads-header) and its parts — Nav Top (ads-nav-top), Avatar (ads-avatar), header icons, profile trigger, and the light/dark Color Toggle (ads-color-toggle): anatomy, variants, heights, API, behaviour, and tokens. Use whenever a page or app needs a top header bar, a user avatar, or a light/dark mode toggle."
---

# ADS Header

This skill covers the ADS Header component (`ads-header`) and its companions: `ads-nav-top`, `ads-avatar`, `ads-header-icon`, `ads-header-profile` and `ads-color-toggle`. It depends on `foundation`, `navbar-link`, and `product-lockup` — all token values, spacing, motion, and accessibility rules defined in those skills apply here.

> Always run the **Pre-build Checklist** from `foundation` before finalising any Header instance.

---

## 1. Header

### 1.1 Overview

The ADS Header is the top-level application navigation bar. It is sticky, full-width, and sits at `var(--z-nav)` (100) above all page content. It composes three sub-components:

- **ads-product-lockup** — left cluster: Accenture mark + divider + app name
- **ads-nav-top** wrapping **ads-navbar-link** elements — center-right cluster: primary navigation links (§1.7b). Bare `ads-navbar-link` elements in the nav slot still work
- **ads-header-profile** — right cluster: profile action trigger (avatar + optional label). Wraps `ads-dropdown` in the `slot="avatar"` position

Three surface variants adapt the header to light, dark, and brand-gradient page layouts. The header automatically sets the correct lockup mode and propagates the `inverse` attribute to slotted nav links based on the active variant.

ADS Hub page: `Components/header.html` (Hub only — not shipped with this plugin).
Web components: `ads-spec-header.js`, `ads-spec-nav-top.js`, `ads-spec-avatar.js`, `ads-spec-header-icon.js`, `ads-spec-header-profile.js`, `ads-spec-color-toggle.js`.

---

### 1.2 When to Use

| Situation | Rationale |
|---|---|
| Every application page | Primary navigation must be persistent and reachable at all scroll positions |
| Brand-forward hero moments | Use the `inverse` variant on a gradient wrapper for marketing pages |
| Multi-section applications | Use nav links for top-level sections; group overflow into a dropdown |

---

### 1.3 When Not to Use

- **Section navigation** — use `subheader` for section links in a bar directly under the header, or `tabs` for switching views within one screen. Never repeat local links in the header.
- **Navigation inside a content area or panel** — use `menu-bar`. A menu bar never sits directly under the header; that spot is the subheader's.
- **Modal or panel headers** — use a plain flex row with a close button, not `ads-header`.
- **Multiple sticky bars** — one header per page; stacking multiple sticky bars creates competing navigation layers.

---

### 1.4 Anatomy

```
[ Left cluster                           ] [ Center-right cluster              ] [ Actions ]
[ Accenture mark | Divider | App title   ] [ Nav 1 | Nav 2 | Nav 3 | Nav 4    ] [ 🔍  👤 ]
```

On tablet/mobile (<1024px), the center-right cluster and actions are hidden; a hamburger "Menu" trigger is shown instead. Clicking it toggles a vertical nav drawer below the header bar.

| Part | Required | Notes |
|---|---|---|
| Accenture mark | Yes | Links to the Accenture portal. Purple (light, and dark on plain neutral dark) or white (inverse — photos, gradients, purple fills; §1.5) |
| Vertical divider | Yes | 1px, 32px tall. White on dark/inverse surfaces |
| Product title | Yes | 18px Semibold. Links to app home |
| Nav links | No | `ads-navbar-link` elements inside one slotted `ads-nav-top` (§1.7b). Max 6 on desktop at MD height |
| Icon buttons | Yes | Built in (search). Additional icons via `slot="icons"`. Max 6 total — of which at most 4 utility icons (search, notifications, app finder, accessibility) and at most 2 product-specific custom icons |
| Profile action | No | `ads-dropdown` (with `ads-header-profile` as its trigger) slotted into `slot="avatar"`. Omit entirely to hide |
| CTA button | Not supported | The kit header has no CTA slot — see the Known issue below |
| Mobile trigger | Yes | Rendered automatically; hidden on desktop |
| Nav drawer trigger | No | Hamburger + "Menu" button, shown at every width when `nav-drawer` is set. Sits before the lockup (`nav-drawer-position="start"`) or after the actions (`"end"`). It only fires `ads-header-nav-drawer` — the page opens its own `ads-drawer` |

> **Known issue — no CTA slot (Hub component).** `ads-header` has only the `nav`, `icons` and `avatar` slots. An element with `slot="cta"` matches no slot, so it is never shown. Put the page's CTA in the page content, not the header. If a design needs a header CTA, flag it in your summary. If the Hub adds one, the rule is: max 1; on `light`, Brand Primary only if it is the screen's single Brand Primary, otherwise a lower-hierarchy variant; on `dark` / `inverse`, **Inverse Secondary** (white fill, black text), never Brand Primary (see `buttons`).

**Layout:** the inner row (`part="inner"`) is centred and capped by the `layout` attribute (§1.7) — set it to the page's grid type so the header lines up with the content. Without `layout` it keeps the original row: `max-width: 1920px`, `40px` (`--space-10`) horizontal padding on desktop. Nav links sit `16px` (`--space-4`) apart. In standard (non-search) mode the left cluster takes `margin-right: auto`, so nav links and actions are right-aligned — never push the actions with `margin-left: auto` instead.

---

### 1.5 Variants

| Variant | Background | Text/icon color | Lockup mode |
|---|---|---|---|
| `light` | `--color-white` (#FFFFFF) | Dark (#202020) | `default` (purple mark, dark title) |
| `dark` | transparent | White (#FFFFFF) | `inverse-brand` (purple mark, white title) |
| `inverse` | transparent | White (#FFFFFF) | `inverse-contrast` (white mark, white title) |

**Dark and inverse**: the header contributes no background — the page provides it. Set the background on the `ads-header` element itself (inline `style` or page CSS). Don't wrap the header alone in a `<div>` with the background: a sticky element only sticks inside its parent, so a header-height wrapper scrolls away and takes the header with it.

**Lockup-mode override**: the variant → lockup-mode mapping above applies when `lockup-mode` is omitted. Set `lockup-mode` (§1.7) only when the surface needs a different mark colour than the variant implies. Rule:
- **Plain neutral dark** (black or `--color-neutral-500` #202020) → `variant="dark"`; its purple mark (`inverse-brand`) is fine there.
- **Photos, video, brand gradients and purple fills** → white mark: `variant="inverse"`, or set `lockup-mode="inverse-contrast"` on a `dark` header. A purple mark disappears on purple and can't be relied on over a photo.

> **Library exception — purple mark on plain dark.** The library's earlier rule was a white mark on every dark surface. It now matches the kit's `dark` variant: the purple mark is allowed on plain neutral dark surfaces, and the mark stays white on photos, gradients and purple fills (`brand-identity` holds the logo rule).

**Nav link and icon propagation**: the header sets `inverse` on all slotted `ads-navbar-link` AND `ads-header-icon` elements automatically for `dark` and `inverse` variants. Do not set `inverse` manually on these children inside a header.

---

### 1.6 Heights

| Height | Pixel value | Use case |
|---|---|---|
| `sm` | 56px | Compact apps, embedded headers, secondary toolbars |
| `md` | 72px | Default. Standard application and portal headers |
| `lg` | 88px | Brand-forward pages where presence matters |

---

### 1.7 Props / API — `ads-header`

**Attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `variant` | `"light"\|"dark"\|"inverse"` | `"light"` | Surface mode. Auto-configures lockup mode and nav link inverse state. **Match the page theme:** `data-theme="light"` → `"light"`, `data-theme="dark"` → `"dark"`. The header doesn't follow `data-theme` on its own — a light header on a dark page hides the product title |
| `height` | `"sm"\|"md"\|"lg"` | `"md"` | Bar height: 56px / 72px / 88px |
| `product-title` | string | `"Product title"` | App name in the product lockup |
| `portal-href` | string | `"#"` | Href on the Accenture mark |
| `product-href` | string | `"#"` | Href on the product title |
| `search-bar` | boolean | absent | Activates search bar mode. Position is controlled by `search-position`. Center (default): replaces the nav cluster with a fluid centered search field (bottom-border style); nav slot and hamburger omitted. Right: 280px field placed in the actions cluster; nav links remain; hamburger still rendered |
| `search-position` | `"center" \| "right"` | `"center"` | Where the search bar appears when `search-bar` is set. `center` = fluid field replaces nav cluster. `right` = fixed 280px container-border field in the right actions cluster; nav stays visible |
| `lockup-mode` | `"default"\|"inverse-brand"\|"inverse-contrast"` | absent | Optional override for the product-lockup mark colour. Omit to use the automatic variant → mode mapping (§1.5) |
| `lockup-logo` | `"gt"\|"wordmark"` | `"gt"` | Passed to the product lockup's `logo` attribute. `wordmark` shows the full "accenture" wordmark instead of the ">" mark; its colour follows the lockup mode. See the Known discrepancy in `product-lockup` §1.6 before using `wordmark` |
| `nav-drawer` | boolean | absent | Adds an always-visible hamburger "Menu" button (`aria-haspopup="dialog"`). Clicking it fires `ads-header-nav-drawer`; the page opens and closes its own `ads-drawer`. Separate from the mobile menu trigger, which opens the inline nav drop-down |
| `nav-drawer-position` | `"start"\|"end"` | `"start"` | Where the `nav-drawer` button sits: `start` = far left, before the lockup; `end` = far right, after the actions cluster. Focus order follows the visual order |
| `breakpoint` | `"desktop"\|"tablet"\|"mobile"` | absent | Forces a layout regardless of viewport width. In search-bar mode, `tablet` / `mobile` force the compact search icon; `desktop` forces the full search field |
| `layout` | `"fluid"\|"fixed-wide"` | absent | Lines the content row up with the page's grid type (`foundation` §10, Choosing a grid type): `fixed-wide` caps it at `--container-fixed-wide-max-width` (1280px), `fluid` at `--container-fluid-max-width`; side padding becomes `--container-fluid-margin`. Background stays full-bleed. **Always set it**, to the same value as the page, `ads-subheader` and `ads-footer` (Fixed-narrow pages use `fixed-wide`). Absent keeps the original 1920px row, which lines up with no grid type |

**Slots:**

| Slot | Content | Notes |
|---|---|---|
| `nav` | One `ads-nav-top` holding `ads-navbar-link` elements (recommended), or bare `ads-navbar-link` elements | `inverse` propagated automatically by the header — to the `ads-nav-top`, which passes it on to its links |
| `icons` | `ads-header-icon` elements | Max 6 total including the built-in search icon. `inverse` propagated automatically. Hidden on mobile (same breakpoint as the action cluster) |
| `avatar` | `ads-dropdown` (with `ads-header-profile` as `slot="trigger"`) or `ads-avatar` | Place the dropdown here. `inverse` must be set manually on `ads-header-profile` for dark/inverse variants — the header does not auto-propagate to this slot |

**Events:**

| Event | Detail | Fires when |
|---|---|---|
| `ads-header-search` | none | Built-in search icon clicked (standard mode only, not when `search-bar` is active). `bubbles: true, composed: true` |
| `ads-header-menu-toggle` | `{ open: boolean }` | Mobile Menu button clicked. `bubbles: true, composed: true` |
| `ads-header-nav-drawer` | none | `nav-drawer` button clicked. Call your `ads-drawer`'s `show()` here — the header doesn't track whether the drawer is open. `bubbles: true, composed: true` |
| `ads-header-icon-click` | `{ label: string }` | Fired by any `ads-header-icon` (including the built-in search icon). Bubbles through shadow DOM and page. `composed: true` |
| `ads-search-input` | `{ value }` | From the built-in `ads-search` (`search-bar` mode): every keystroke |
| `ads-search-submit` | `{ value }` | From the built-in `ads-search`: Enter key or search icon click |
| `ads-search-clear` | `{}` | From the built-in `ads-search`: clear (×) button clicked |
| `ads-search-voice` | `{}` | From the built-in `ads-search`: mic button clicked |

In `search-bar` mode the field is a real `ads-search` (see `search`). Its events bubble out of the header, so listen on `ads-header` or `document`. The header has no `voice` attribute: `ads-search` always shows its mic button.

**CSS Parts:** `inner`, `left`, `nav`, `actions`, `menu` — target with `ads-header::part(name) {}`. In center search-bar mode there is also `search-bar` (the wrapper around `ads-search`).

---

### 1.7b Props / API — `ads-nav-top`

A container that groups up to six `ads-navbar-link` elements. Place one in the header's `slot="nav"`; the links go inside it, with no `slot` attribute of their own. It can also be used on its own, outside a header. Load `ads-spec-navbar-link.js` before `ads-spec-nav-top.js`.

**Attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `variant` | `"default"\|"brand"\|"dark"` | `"default"` | Background when used on its own: `default` = transparent, `brand` = purple gradient with white links, `dark` = #202020 with white links. No visible effect inside `ads-header` — the header provides the surface |
| `inverse` | boolean | absent | Passes `inverse` (white text) to every slotted link. Set by `ads-header` automatically — don't set it by hand inside a header |
| `layout` | `"horizontal"\|"stacked"\|"auto"` | `"horizontal"` | `horizontal` = one row. `stacked` = one full-width link per row, accent bar on the left edge (sets `stacked` on each link). `auto` = horizontal above 767px, stacked at 767px and below. Inside `ads-header` the header switches it to `stacked` while the mobile menu is open, then restores it |
| `max` | number | `6` | Most links shown. Links past this number are hidden (`display: none`), with no warning. Keep to 6 — more overflow a 1280px screen at `md` height |

**Events:**

| Event | Detail | Fires when |
|---|---|---|
| `ads-nav-top-change` | `{ label: string, index: number }` | A slotted link is clicked: a plain link, or a dropdown link (relayed from its `ads-navlink-toggle`). `bubbles: true, composed: true`. Use it to navigate — links have no `href` (see `navbar-link` §1.9) |

**CSS Parts:** `nav` — the inner `<nav>`. **Token:** `--header-navigation-gap` (gap between links).

A dropdown link can sit in `ads-nav-top` wrapped in `ads-dropdown` (link in `slot="trigger"`). `ads-nav-top` then keeps the link's `open` state (chevron) in step with the panel, so Escape and click-outside close it correctly. Load `ads-spec-dropdown.js`.

---

### 1.8 Props / API — `ads-avatar`

A photo or initials avatar. Circle by default. On its own it is display-only; add `actionable` to make it a button.

**Attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `src` | string | absent | Photo URL. Without it, initials show |
| `initials` | string | `"?"` | 1–2 chars, e.g. `"TL"`. Uppercased automatically |
| `has-initials` | boolean | absent | Shows initials even when `src` is set. The kit's own examples set it on every initials avatar |
| `size` | `"xs"\|"sm"\|"md"\|"lg"\|"xl"\|"1xl"` | `"md"` | 16 / 24 / 32 / 48 / 64 / 80px. `"xxl"` still works as an old name for `"1xl"` |
| `alt-text` | string | initials value | Accessible label. Wins over `alt` |
| `alt` | string | initials value | Older name for `alt-text` |
| `square` | boolean | absent | Square shape instead of a circle. Corners come from `--avatar-corners` (`--global-corners-square`, 0px) |
| `actionable` | boolean | absent | Makes the avatar a control on its own: `tabindex="0"`, `role="button"`, Enter / Space fire a click, plus hover border and focus ring. Without it there is no hover or focus. Don't set it when the avatar is inside a `<button>` or `<a>` — that wrapper is the control |
| `selected` | boolean | absent | Selected border (`--avatar-border-color-selected`) and `aria-current="true"`. Only works with `actionable` |
| `random-portrait` | boolean | absent | Picks one of 20 portrait files at random on first connect. Wins over `src` |
| `portrait-base` | string | `""` | Folder for the portrait files, ending in `/`, relative to the page. The kit has no portraits — see §1.8c |

**No dark-surface variant.** `ads-avatar` has no `inverse` attribute and looks the same on every surface: deep purple fill (`--avatar-background-brand-rested`, #460073) with white initials, no ring. In a `dark` or `inverse` header, use `ads-header-profile` with `inverse` (white ring) as the profile trigger instead.

> **Known discrepancy — circle avatars.** `brand-identity` §1 says "Squares, not circles" with no circular image crops, but the kit's (and Figma's) avatar is a circle by default. `design` §6 allows `--radius-rounded` for avatars, so the circle is accepted. `square` gives a sharp-cornered avatar when a design wants one.

**CSS Parts:** `base` (outer shape), `image` (photo), `initials` (text span).

---

### 1.8b Props / API — `ads-header-icon`

48×48px icon button for the header action cluster. Implements the Rested / Hover / Focus / Selected state machine from ADS spec (Figma node 47201-23178). The built-in search icon inside `ads-header` is an `ads-header-icon`; it is hidden when `search-bar` is active.

**Attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `label` | string | `"Action"` | Accessible label for the button (`aria-label`). Required |
| `selected` | boolean | absent | Accent bar visible at rest; sets `aria-pressed="true"` |
| `badge` | boolean | absent | 8×8px red notification dot in the top-right corner |
| `inverse` | boolean | absent | White icon color for dark/inverse surfaces. Auto-propagated by `ads-header` — do not set manually on slotted icons |

**Slots:** Default slot — the icon SVG. Target 18×18 rendered size; the component constrains `::slotted(svg)` to 18×18. Use `stroke="currentColor"` or `fill="currentColor"` so the icon inherits the colour token.

**Events:**

| Event | Detail | Fires when |
|---|---|---|
| `ads-header-icon-click` | `{ label: string }` | Button is clicked. `bubbles: true, composed: true` |

**CSS Parts:** `btn` — the inner `<button>` element.

**States:**

| State | Visual | CSS trigger |
|---|---|---|
| Rested | Transparent, no accent bar | Default |
| Hover | 2px brand-300 accent bar (scaleX 0→1) | `:hover` |
| Focus | Accent bar + Focus Block | `:focus-visible` |
| Selected | Accent bar always visible | `[selected]` attribute |

**Focus ring detail** — the standard ADS **Focus Block**, drawn by the component (`outline: none` because the box-shadow replaces it; Figma Action/Focus Outline Brand effect): soft glow, 2px white inner ring, brand-300 outer ring to 4px:
```css
box-shadow:
  var(--focusblock-glow, 0 0 1px 2px rgba(161, 0, 255, 0.25)),       /* soft purple glow */
  0 0 0 2px var(--global-background-surface-primary, #FFFFFF),        /* white inner ring */
  0 0 0 4px var(--global-border-color-focus, #A100FF);                /* brand-300 outer ring */
```

**Accent bar token:** `var(--header-navlink-accent-color-hover, #A100FF)` (shared with the nav links; resolves to `--color-brand-core-300`) — 2px height, bottom edge of the 48px hit area, `--duration-fast` transition.

**Design constraint:** Maximum 6 `ads-header-icon` buttons total in the action cluster (including the built-in search icon). Beyond this, the cluster becomes visually dense.

---

### 1.8c Props / API — `ads-header-profile`

48px profile action trigger — a button with a 32px (sm) avatar and an optional text label. Place as `slot="trigger"` inside `ads-dropdown`, then slot the dropdown into `slot="avatar"` on `ads-header`. The dropdown automatically sets `aria-expanded` on the trigger when it opens; the component observes that attribute to activate the selected (deep purple) state — no extra JS required.

**Attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `initials` | string | `"?"` | 1–2 char initials for the avatar fallback. Uppercased automatically |
| `src` | string | absent | Photo URL. Shown instead of initials when provided |
| `random-portrait` | boolean | absent | Picks one of 20 portrait images at random on first connect; stable for the element's lifetime |
| `portrait-base` | string | `""` | Directory path prefix for portrait images, relative to the consuming page. E.g. `"portraits/"` (your own images — the kit has none). Required when `random-portrait` is set |
| `alt` | string | initials value | Accessible label for the button (`aria-label`) |
| `label` | string | absent | Optional name text displayed to the left of the avatar. When set the button becomes a pill shape |
| `inverse` | boolean | absent | White text and ring — for dark/inverse header variants. Set manually; the header does not auto-propagate to `slot="avatar"` |
| `selected` | boolean | absent | Forces the selected/open visual state (deep purple fill). Also driven automatically via `aria-expanded="true"` |

**Variants:**

| Variant | Shape | Size |
|---|---|---|
| Icon only | Square hit area | 48×48px; 32px avatar centered |
| Labeled | Pill | 48px tall; pl:12px, gap:8px, pr:8px; name text + 32px avatar |

**States:**

| State | Visual | Trigger |
|---|---|---|
| Rested | Transparent background | Default |
| Hover | 2px brand-300 ring on avatar | `:hover` |
| Focus | Focus Block on the button + avatar ring | `:focus-visible` |
| Selected / open | Deep purple fill (#7500C0), white text | `[selected]` or `aria-expanded="true"` |

**Focus ring detail** — the standard ADS **Focus Block** on the whole button, drawn by the component (`outline: none` because the box-shadow replaces it), with a 2px brand-300 ring on the avatar as well:
```css
box-shadow:
  var(--focusblock-glow, 0 0 1px 2px rgba(161, 0, 255, 0.25)),
  0 0 0 var(--focusblock-outline-inner-border, 2px) var(--focusblock-outline-inner-color, #FFFFFF),
  0 0 0 var(--focusblock-outline-outer-spread, 4px) var(--focusblock-outline-outer-color-brand, #A100FF);
```

**On a gradient, purple or photo header** (`variant="inverse"`) the kit keeps the purple outer ring on header icons and the profile trigger, which doesn't reach 3:1 there. Make it white from page CSS — the tokens reach the shadow DOM:

```css
ads-header[variant="inverse"] ads-header-icon    { --global-border-color-focus: var(--color-neutral-white); }
ads-header[variant="inverse"] ads-header-profile { --focusblock-outline-outer-color-brand: var(--color-neutral-white); }
```

**Token values:**
```css
/* Avatar circle */
width/height:   32px;
background:     var(--color-brand-300, #A100FF);
color:          var(--color-neutral-white, #FFFFFF);
font-size:      12px;   /* hardcoded in the kit — see Known issue below */
font-weight:    600;

/* Selected state */
background:     var(--color-brand-core-400, #7500C0);

/* Hover ring */
box-shadow:     0 0 0 2px var(--color-brand-300, #A100FF);

/* Label text */
font-size:      var(--typeramp-body-sm-font-size, 14px);
font-weight:    var(--font-weight-regular, 400);
color:          var(--color-neutral-500, #202020);   /* brand surface */
color:          var(--color-neutral-white, #FFFFFF);  /* inverse surface */
```

> **Known issue — profile initials are 12px (Hub component).** `ads-header-profile` hardcodes its initials at 12px, below the 14px minimum for UI text (`accessibility` §3). The initials are `aria-hidden` and the button's name comes from `alt`, so screen readers aren't affected, but the visible text is too small. The kit can't be changed: use a photo (`src`) where you can, keep initials to 2 letters, and flag it in your summary.

**Portrait images:** the ADS Hub has 20 sample portraits (`Assets/Portraits/Type=1.png` … `Type=20.png`), but they are **not in the kit**. Don't set `random-portrait` unless the project has its own portrait files; point `portrait-base` at that folder, relative to the page.

---

### 1.8d Props / API — `ads-color-toggle`

A 48×48 icon button that switches the page between light and dark mode. It shows the mode you will switch **to**: a moon in light mode, a sun in dark mode. Hovering shows a tooltip ("Select dark mode" / "Select light mode"). It is a standalone component — the kit doesn't tie it to the header — but the header's action cluster is the usual place for it: put it in `slot="icons"`. It counts toward the 6-icon maximum (§1.4).

**Attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `inverse` | boolean | absent | White icons, for an `inverse` header or another brand/gradient surface. Not needed on a `dark` header — the default purple icon (lighter brand-200 in dark mode) works there. **Set it by hand** — the header only propagates `inverse` to `ads-header-icon` |

**Events:**

| Event | Detail | Fires when |
|---|---|---|
| `theme-change` | `{ theme: "light" \| "dark" }` | The user switches mode. Dispatched on `document`. Every toggle on the page listens for it and stays in sync |

**What it does on its own:**
- On connect it reads the theme from `localStorage('ads-theme')`, then `data-theme` on `<html>`, then falls back to `light`, and writes it to `<html data-theme>`. A saved choice wins over the page's own `data-theme`.
- On click it sets `<html data-theme>` and saves the choice to `localStorage('ads-theme')`.
- It adds the Material Symbols Outlined font to the page `<head>` itself.

**Keep the header in step.** The header doesn't follow `data-theme` (§1.7), so update its `variant` when the theme changes. A `dark` header has no background of its own (§1.5), so the page must give it one too — without it the sticky header turns see-through in dark mode and the page scrolls visibly behind it:

```html
<style>
  /* Dark header: the page provides the surface (§1.5). Black on a dark page. */
  ads-header[variant="dark"] { background: var(--global-background-base-primary); }
</style>
<ads-header id="app-header" variant="light" layout="fixed-wide" product-title="My App">
  <ads-color-toggle slot="icons"></ads-color-toggle>
</ads-header>
<script>
  var header = document.getElementById('app-header');
  function syncHeader() {
    header.setAttribute('variant', document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
  }
  document.addEventListener('theme-change', syncHeader);
  customElements.whenDefined('ads-color-toggle').then(syncHeader);
</script>
```

On a `dark` header the purple icon is fine; add `inverse` only on a brand-gradient (`inverse`) header.

**Tokens:** the `--theme-toggle-*` family (size, icon size and colours, hover tint, focus ring, `--theme-toggle-duration`).

> **Don't load `ads-spec-light-dark-toggle.js`.** It is an empty stub left after the rename to `ads-color-toggle` and registers no element.

---

### 1.9 Behavior

**Nav link inverse propagation:**
The header calls `_syncNavLinks()` on every render and on every `slotchange` event for `slot[name="nav"]`. It reads the current variant and sets/removes the `inverse` attribute on a slotted `ads-nav-top` (which passes it to its links) or on bare slotted `ads-navbar-link` elements.

**Icon inverse propagation:**
Same pattern via `_syncIcons()` for `slot[name="icons"]`. The built-in search `ads-header-icon` (inside the shadow DOM) has `inverse` set directly in the HTML template via the `inverseAttr` variable computed from `_navInverse`. Slotted icons are updated via `_syncIcons()` on render and `slotchange`.

**Mobile menu:**
Below 1024px, the desktop nav and actions cluster are hidden via CSS. The mobile trigger toggles class `header__nav--mobile-open` on the nav element, repositioning it as `position: absolute; top: 100%` below the header bar. The drawer background matches the header variant. While it is open, a slotted `ads-nav-top` is switched to `layout="stacked"` (bare links get `stacked`), and its own layout comes back on close. Links in the open drawer are stacked full-width with `min-height: var(--spacing-48, 48px)` (48px touch target) and `padding-left/right: var(--spacing-16, 16px)` aligned to the mobile header inner edge. To save vertical space on mobile, the header may drop one `height` tier (`lg` → `md`, or `md` → `sm`); it stays sticky at every width.

> **Known issue — no actions on mobile (Hub component).** Below 1024px the whole actions cluster is hidden: the search icon, every `slot="icons"` element (including `ads-color-toggle`) and the `slot="avatar"` profile menu. The mobile menu shows only the nav links, so on a phone there is no way to switch theme or reach the profile. The page can't add them to the menu (it's in the shadow root). Until the Hub fixes it: if mobile users need the theme switch or the profile actions, offer them somewhere in the page content too, and flag it in your summary. Logged in `HUB-REVIEW.md`.

**Search bar layout — center (`search-bar`, default `search-position="center"`):**
Renders a fluid centered search field (bottom-border style) replacing the nav slot. Layout: left lockup (shrink:0) | search bar (flex:1) | actions (shrink:0). The standalone search icon and mobile hamburger are omitted. At ≤1023px the field hides; a compact search icon appears in the actions cluster and fires `ads-header-search` on click.

**Search bar layout — right (`search-bar search-position="right"`):**
Renders a 280px fixed-width search field (container border style) inside the right actions cluster. Nav links stay in the center column. Mobile hamburger is still rendered — the nav is still accessible on narrow viewports. At ≤1023px the 280px field hides; a compact search icon appears and fires `ads-header-search`. Use when navigation must always be visible alongside search.

**The search field is `ads-search`.** Center mode renders `<ads-search border="bottom" size="sm">`; right mode renders `<ads-search border="container" size="sm">`. The header passes its `variant` on, so the field matches dark and inverse surfaces. States, clear button, mic button, suggestions and tokens all come from `ads-search` — see `search`. Load `ads-spec-search.js` (and `ads-spec-tooltip.js`) before the header when using `search-bar`. Listen for the `ads-search-*` events (§1.7) on the header.

**Sticky behavior:**
`:host` has `position: sticky; top: 0; z-index: var(--z-nav)`. Requires no `overflow: hidden` on any ancestor of the scroll container. Sticky stays in the page flow, so content below needs no extra top padding. Add top padding equal to the header height only when you set `position: fixed` (see the scroll-fade below).

**Scroll-fade (fixed position only):**
When external CSS applies `position: fixed` to `ads-header` AND the variant is `"dark"` or `"inverse"` (both have transparent backgrounds), the component automatically activates a scroll listener. The background fades in once the user scrolls past 10px and fades back out when they return to the top. No attribute is required — the component reads `getComputedStyle(this).position` on connect. For sticky or relative positioning the behavior is completely inactive. The fade-in colors are: dark → `var(--color-neutral-500, #202020)`; inverse → `rgba(70, 0, 115, 0.95)` (brand-500 near-opaque).

---

### 1.10 Token Cheat-sheet

```css
/* Header — light, MD */
height:           72px;
padding:          0 var(--container-fluid-margin);   /* with layout set: 16 / 24 / 40 / 80px by viewport */
max-width:        var(--container-fixed-wide-max-width); /* layout="fixed-wide" (1280px); host stays full-bleed.
                                                           1920px / 40px only when layout is absent */
gap:              16px;      /* between nav links — var(--space-4) */
background:       var(--color-white, #FFFFFF);
box-shadow:       0 1px 0 0 var(--color-neutral-200, #CFCFCF);
position:         sticky;
top:              0;
z-index:          var(--z-nav, 100);

/* Icon button */
width:  48px;
height: 48px;
color:  var(--color-neutral-500, #202020);  /* light */
color:  var(--color-neutral-white, #FFFFFF); /* dark/inverse */

/* ads-avatar — initials (same on every surface) */
background: var(--avatar-background-brand-rested);  /* brand-core-500, #460073 */
color:      var(--avatar-text-color);               /* white */

/* Dark/inverse header background: transparent — caller provides surface */
```

---

### 1.11 Script Load Order

The header's mobile menu button draws its icon with the **Material Icons** font (not
Material Symbols). Link it in the `<head>`, or the button shows the word "menu":

```html
<link href="https://fonts.googleapis.com/icon?family=Material+Icons" rel="stylesheet" />
```

```html
<script src="ads-spec-tooltip.js"></script>        <!-- required by ads-product-lockup and ads-search -->
<script src="ads-spec-search.js"></script>         <!-- required when search-bar is set -->
<script src="ads-spec-scrollbar.js"></script>       <!-- required by ads-dropdown -->
<script src="ads-spec-dropdown.js"></script>        <!-- required for profile action wiring -->
<script src="ads-spec-logo.js"></script>            <!-- required by ads-product-lockup (renders <ads-logo>) -->
<script src="ads-spec-product-lockup.js"></script>
<script src="ads-spec-navbar-link.js"></script>
<script src="ads-spec-nav-top.js"></script>         <!-- after navbar-link -->
<script src="ads-spec-avatar.js"></script>
<script src="ads-spec-header-icon.js"></script>
<script src="ads-spec-header-profile.js"></script>
<script src="ads-spec-color-toggle.js"></script>    <!-- only if you use ads-color-toggle -->
<script src="ads-spec-header.js"></script>
```

---

### 1.12 Usage Examples

```html
<!-- Light (default) — profile action with label and random portrait -->
<ads-header variant="light" height="md" layout="fixed-wide" product-title="My App"
            portal-href="https://accenture.com" product-href="/home">
  <ads-nav-top slot="nav">
    <ads-navbar-link label="Overview" active></ads-navbar-link>
    <ads-navbar-link label="Services" dropdown></ads-navbar-link>
    <ads-navbar-link label="About"></ads-navbar-link>
  </ads-nav-top>
  <ads-dropdown slot="avatar" width="240" placement="bottom">
    <ads-header-profile slot="trigger" label="Taylor Lagalo"
                        random-portrait portrait-base="portraits/"
                        initials="TL" alt="User profile">
    </ads-header-profile>
    <div data-dropdown-item role="option" tabindex="-1">Account settings</div>
    <div data-dropdown-item role="option" tabindex="-1">Sign out</div>
  </ads-dropdown>
</ads-header>

<!-- Dark — background set on the header itself (a wrapper div would stop it sticking); inverse on profile trigger -->
<ads-header variant="dark" layout="fixed-wide" product-title="My App"
            style="background: var(--color-neutral-500, #202020);">
  <ads-navbar-link slot="nav" label="Overview" active></ads-navbar-link>
  <ads-dropdown slot="avatar" width="240" placement="bottom">
    <ads-header-profile slot="trigger" label="Taylor Lagalo"
                        initials="TL" alt="User profile" inverse>
    </ads-header-profile>
    <div data-dropdown-item role="option" tabindex="-1">Account settings</div>
    <div data-dropdown-item role="option" tabindex="-1">Sign out</div>
  </ads-dropdown>
</ads-header>

<!-- Inverse — brand gradient set on the header itself; inverse on profile trigger -->
<ads-header variant="inverse" layout="fixed-wide" product-title="My App"
            style="background: radial-gradient(ellipse at 70% 25%, #A100FF 0%, #7500C0 40%, #460073 75%);">
  <ads-navbar-link slot="nav" label="Overview" active></ads-navbar-link>
  <ads-dropdown slot="avatar" width="240" placement="bottom">
    <ads-header-profile slot="trigger" label="Taylor Lagalo"
                        initials="TL" alt="User profile" inverse>
    </ads-header-profile>
    <div data-dropdown-item role="option" tabindex="-1">Account settings</div>
    <div data-dropdown-item role="option" tabindex="-1">Sign out</div>
  </ads-dropdown>
</ads-header>

<!-- Search bar — center position (default): nav replaced by fluid centered field -->
<ads-header variant="light" layout="fixed-wide" product-title="My App" search-bar>
  <ads-avatar slot="avatar" has-initials initials="TL"></ads-avatar>
</ads-header>

<!-- Search bar — right position: nav stays; 280px field in actions cluster -->
<ads-header variant="light" layout="fixed-wide" product-title="My App" search-bar search-position="right">
  <ads-nav-top slot="nav">
    <ads-navbar-link label="Overview" active></ads-navbar-link>
    <ads-navbar-link label="Services"></ads-navbar-link>
  </ads-nav-top>
  <ads-avatar slot="avatar" has-initials initials="TL"></ads-avatar>
</ads-header>

<!-- Search bar — right, dark surface. ads-avatar has no inverse: use the profile trigger -->
<ads-header variant="dark" layout="fixed-wide" product-title="My App" search-bar search-position="right"
            style="background: var(--color-neutral-500, #202020);">
  <ads-nav-top slot="nav">
    <ads-navbar-link label="Overview" active></ads-navbar-link>
  </ads-nav-top>
  <ads-dropdown slot="avatar" width="240" placement="bottom">
    <ads-header-profile slot="trigger" initials="TL" alt="User profile" inverse>
    </ads-header-profile>
    <div data-dropdown-item role="option" tabindex="-1">Sign out</div>
  </ads-dropdown>
</ads-header>

<!-- Nav drawer — always-visible Menu button opens the page's own ads-drawer -->
<ads-header id="app-header" variant="light" layout="fluid" product-title="My App" nav-drawer>
  <ads-avatar slot="avatar" has-initials initials="TL"></ads-avatar>
</ads-header>
<script>
  document.getElementById('app-header').addEventListener('ads-header-nav-drawer', function () {
    document.getElementById('app-drawer').show();   // <ads-drawer id="app-drawer"> — see drawer
  });
</script>
```

---

### 1.13 Accessibility

| Rule | Detail |
|---|---|
| `role="banner"` | Applied to the `<header>` element inside the shadow root |
| `aria-label="Primary navigation"` | Applied to the `<nav>` containing nav links |
| `aria-expanded` | Set on the mobile menu trigger (`aria-label="Toggle navigation"`) and toggled on open/close. **Known issue (Hub component):** the kit doesn't set `aria-controls`, so the trigger isn't linked to the nav it opens. The page can't add it (both are in the shadow root) — flag it in your summary |
| `aria-current="page"` | On the active nav link — set via `active` on `ads-navbar-link` (see `navbar-link`) |
| Focus management | Mobile menu does not trap focus — it's an inline drawer, not a modal |
| Search button | `aria-label="Search"` on the icon button |
| Nav drawer button | `aria-label="Open navigation drawer"` + `aria-haspopup="dialog"`. The page's `ads-drawer` handles focus and Escape |
| Skip link | The page must render "Skip to main content" as its first focusable element, before `ads-header` — see `accessibility` §4.2 |
| Dropdown menus | Nav-link and profile dropdowns follow `dropdown` — item roles, states, and keyboard handling live there |

---

### 1.14 Constraints & Guardrails

| Do | Don't |
|---|---|
| One header per page | Stack multiple sticky `ads-header` bars |
| Set the dark/inverse background on the `ads-header` element itself | Wrap the header alone in a background `<div>` — it stops the header sticking. Don't expect the header to set its own background in dark/inverse when not fixed |
| Use `position: fixed` only when a persistent overlay header is needed | Use fixed positioning and leave variant="dark" or "inverse" without understanding the scroll-fade activates automatically |
| Let the header propagate `inverse` to nav links | Manually set `inverse` on nav links inside a header |
| On dark/inverse headers, use `ads-header-profile` with `inverse` (white ring) as the profile trigger | Put `inverse` on `ads-avatar` — it has no such attribute, and its deep purple fill gets lost on purple/dark backgrounds |
| Keep nav links ≤ 6 on desktop | Load more than 6 top-level links without a dropdown grouping |
| Show the active section with the nav link's bottom accent bar | Fill the nav link background to show the active state |
| Set `layout` to the page's grid type, matching `ads-subheader` and `ads-footer` | Leave `layout` off — the default 1920px row doesn't line up with the page content |
| Keep CTAs in the page content — the kit header has no CTA slot (§1.4) | Put a button in the header with `slot="cta"` — it isn't rendered |
| Ensure no `overflow: hidden` ancestor on the scroll container | Apply `overflow: hidden` to the `<body>` or a scroll parent if sticky is required |
