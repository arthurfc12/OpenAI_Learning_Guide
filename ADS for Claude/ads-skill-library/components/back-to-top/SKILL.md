---
name: back-to-top
description: "ADS Back to Top component: placement, scroll behaviour, motion, and accessibility. Use when a long page needs a back-to-top or scroll-to-top control."
---

# ADS Back to Top

This skill covers the ADS Back to Top component. It depends on `foundation` — all token values, motion, elevation, and accessibility rules defined there apply here.

> Always run the **Pre-build Checklist** from `foundation` before finalising any Back to Top instance.

---

## 1. Back to Top

### 1.1 Overview

The Back to Top button is a fixed-position floating action that appears after the user scrolls past a configurable threshold, then smoothly scrolls the page back to the top when clicked. It anchors to the bottom-right corner of the viewport at 24px margin and uses ADS elevation shadow to separate it from page content.

ADS Hub page: `Components/back-to-top.html` (Hub only — not shipped with this plugin).
Web component (vanilla): `ads-spec-back-to-top.js`.

---

### 1.2 When to Use

| Context | Guidance |
|---|---|
| Pages longer than 4 viewport heights | Provides a shortcut back to navigation without full manual scrolling |
| Documentation and article pages | Long-form content where users frequently need to return to the top |
| Search results with many items | Long result lists benefit from quick return to the search bar |

---

### 1.3 When Not to Use

- **Short pages (< 4 viewport heights)** — the button appears after most content is already visible, and the top is only a short scroll away.
- **Multiple instances per page** — never render more than one Back to Top per page. Duplicates create visual clutter and can interfere with each other's fixed positioning.
- **Non-scrollable contexts** — modals, drawers, and scroll containers manage their own scroll; a page-level Back to Top is irrelevant inside these surfaces.

---

### 1.4 Anatomy

```
Position: fixed; bottom: 24px; right: 24px   ← ① :host — hidden until the threshold is passed
┌────────────────────────────┐
│  ↑  Back to top            │   ← ② button.btt (part="base") — Brand Secondary button style
│  [icon][   label   ]       │   ← ③ .btt__icon (SVG, 20×20, fill=currentColor)
└────────────────────────────┘   ← ④ .btt__label — "Back to top" (default variant only)
```

| # | Part | Required? | Notes |
|---|---|---|---|
| 1 | `:host` | Yes | Fixed position. Hidden by default (`opacity: 0`, `transform: translateY(8px)`, `pointer-events: none`). The `.btt--visible` class on the host shows it when `scrollY > threshold`. |
| 2 | `button.btt` | Yes | The inner `<button>` (`part="base"`). Styled as the ADS Brand Secondary button: black fill, white text in light mode; 0px radius; elevation shadow (`--shadow-md`). Heights match `ads-button` / `ads-icon-button`. |
| 3 | Icon | Yes | Material Sharp `arrow_upward`, 20×20px (24px at `lg`), `fill="currentColor"`. `aria-hidden="true"`. |
| 4 | Label | Default variant | `<span class="btt__label">Back to top</span>`. The `icon` variant drops it and shows a tooltip instead. |

---

### 1.5 Props / API

**Attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `variant` | `"default"\|"icon"` | `"default"` | `default` = icon + "Back to top" label. `icon` = icon-only square with a "Back to top" tooltip on hover (needs `ads-spec-tooltip.js`) |
| `size` | `"md"\|"lg"` | `"md"` | `md` = 40px tall (icon variant 40×40), 16px label, 20px icon. `lg` = 52px tall (icon variant 52×52), 18px label, 24px icon. Any other value falls back to `md` |
| `threshold` | number | `300` | Scroll distance in pixels before the button appears. Parsed as integer; non-numeric values fall back to 300. |
| `tooltip-placement` | `"top"\|"bottom"\|"left"\|"right"\|"top-left"\|"top-right"\|"bottom-left"\|"bottom-right"\|"bottom-start"` | `"top"` | `icon` variant only. Where the tooltip sits. Use `left` when the button shares the corner with other floating actions. Other values fall back to `top` |

**Events:** None — the component emits no custom events. Click scrolls the page; consumers can listen for `window.scroll` if they need to react to the scroll position.

**Public methods:** None.

---

### 1.6 Content Rules

- The label text is always "Back to top" — do not customise it. It is hardcoded in the component (label, `aria-label` and tooltip).
- The icon is always the upward arrow — not configurable.
- Prefer the `default` variant — the visible label is clearer than an icon alone. Use `icon` only where space is tight.

---

### 1.7 Behavior

**Scroll detection:** A passive `window.scroll` listener is attached on `connectedCallback`. On each scroll event, if `window.scrollY > threshold`, `.btt--visible` is added to `:host`; otherwise it is removed. The check also runs once immediately on connection so the button has the correct visibility state if the page loads mid-scroll.

**Entrance / exit transition:** `:host` defaults to `opacity: 0; transform: translateY(8px)`. `.btt--visible` sets `opacity: 1; transform: none`. Both animate over `--duration-fast` with `--easing-standard`. `pointer-events: none` when hidden prevents phantom click areas.

> The opacity + transform entrance is allowed — see the overlay exception in `foundation` §7.

**Click:** `window.scrollTo({ top: 0, behavior: 'smooth' })`. The browser handles the scroll animation.

**Threshold updates:** The `threshold` getter reads the attribute on every scroll event — changing the attribute at runtime takes effect immediately.

**Cleanup:** `disconnectedCallback` removes the scroll listener via the bound `_handleScroll` reference.

---

### 1.8 States

All states read the Brand Secondary button tokens (`--button-secondary-*-brand-*`), so dark mode comes from the token values — there is no separate dark-mode CSS.

| State | Light | Dark |
|---|---|---|
| Hidden (scrollY ≤ threshold) | `opacity: 0`, `translateY(8px)`, `pointer-events: none` | Same |
| Rested | Black fill, white text + icon, `--shadow-md` | `--color-neutral-100` fill, black text + icon, `--shadow-md` |
| Hover | Same fill as rested; label underline slides in. Icon variant adds a brand-core-400 border | Brand-core-300 fill, white text; label underline |
| Focus (keyboard) | Rested colours + Focus Block ring (2px white inner, brand outer, soft glow) over the shadow | Same pattern |
| Pressed | Brand-core-400 fill, white text, underline. Icon variant drops the shadow | Same |

---

### 1.9 Accessibility

```
□ Inner button has aria-label="Back to top" — no visible text is needed for AT;
  the hardcoded label is also visible for sighted users
□ SVG icon has aria-hidden="true" — the button aria-label is the complete accessible name
□ :host has pointer-events:none when hidden — no phantom click target when invisible
□ Focus ring: Focus Block (2px white inner + brand outer band), :focus-visible only (not on mouse click)
□ Icon variant: the tooltip is aria-hidden — the button's aria-label is the accessible name
□ Only one instance per page — duplicate Back to Top buttons create redundant shortcuts
□ z-index: var(--z-toast, 600) — above page content, and also above modals (--z-modal 500),
  scrims (--z-scrim 400) and drawers (300/301); only tooltips (--z-tooltip 700) sit higher.
  Hide it while a modal or drawer is open (Known issue below)
```

> **Known issue — floats above modals and drawers (Hub component).** The kit puts the button at `--z-toast` (600), above `--z-modal` (500), so it stays visible and clickable over an open modal's or drawer's scrim. Hide it with page CSS while one is open — both components reflect an `open` attribute:
>
> ```css
> body:has(ads-modal[open], ads-drawer[open]) ads-back-to-top { display: none; }
> ```

---

### 1.10 Token Mapping

| Token | Role |
|---|---|
| `--button-secondary-background-brand-rested` / `-hover` / `-selected` | Fill — rested, hover, pressed |
| `--button-secondary-text-brand-rested` / `-hover` / `-selected` | Text + icon colour |
| `--button-secondary-border-brand-rested` / `-hover` / `-selected` | Border (transparent) |
| `--button-icon-secondary-border-brand-hover` | Icon variant hover border |
| `--button-general-height-md` / `-lg`, `--button-general-min-width-md` / `-lg` | Default variant size |
| `--button-icon-width-md` / `-lg`, `--button-icon-height-md` / `-lg` | Icon variant size |
| `--button-general-text-md-size` / `--button-general-text-lg-size` | Label size |
| `--button-general-padding-horizontal`, `--button-general-border-width` | Padding and border width |
| `--focusblock-*` | Focus ring |
| `--shadow-md` | Elevation |
| `--duration-fast` / `--easing-standard` | Entrance / exit and state transitions |
| `--font-brand` | Label font family |
| `--z-toast` (600) | z-index for fixed positioning |

Dark mode follows `data-theme="dark"` through the token values.

---

### 1.11 Implementation Notes

**Loading:**

```html
<link rel="stylesheet" href="spec-tokens.css" />
<script src="ads-spec-tooltip.js"></script>   <!-- needed for variant="icon" -->
<script src="ads-spec-back-to-top.js"></script>
```

**Basic usage:**

```html
<!-- Default — MD size, appears after 300px of scroll -->
<ads-back-to-top></ads-back-to-top>

<!-- LG, earlier appearance threshold -->
<ads-back-to-top size="lg" threshold="150"></ads-back-to-top>

<!-- Icon only, tooltip opens to the left (load ads-spec-tooltip.js first) -->
<ads-back-to-top variant="icon" tooltip-placement="left"></ads-back-to-top>

<!-- Dark mode — wrap in a data-theme="dark" ancestor -->
<div data-theme="dark">
  <ads-back-to-top></ads-back-to-top>
</div>
```

**Place once at the bottom of `<body>`.** The component uses `position: fixed` anchored to the viewport, so its DOM position does not affect visual placement. Placing it near the end of the body keeps it out of the main content flow.

**`_handleScroll` bound once at connection** — `this._handleScroll = this._onScroll.bind(this)` is stored on the instance so the same reference can be passed to both `addEventListener` and `removeEventListener`. Arrow functions assigned in the constructor create a new reference each time, which breaks `removeEventListener` matching.

**`.btt--visible` on `:host`, not on the inner button** — the visibility transition (`opacity` + `translateY`) is applied to `:host` rather than `.btt`. The visible state uses `transform: none`, not `translateY(0)`, so the icon variant's fixed-position tooltip isn't offset. This keeps the inner button's layout unchanged and avoids stacking issues where a transitioning inner element interacts with the fixed-positioned host's clipping context.

---

### 1.12 Constraints & Guardrails

| ✅ DO | ❌ DON'T |
|---|---|
| Use one Back to Top per page | Render multiple instances — only the first will be visually clean; duplicates stack |
| Set `threshold` proportional to page height | Leave `threshold` at 300px for a very long page — the button appears too early |
| Place on pages taller than 4 viewports | Use on short pages — the button appears and disappears within a single scroll gesture |
| Let the component handle scroll listening | Attach your own scroll listener to show/hide the same button — the component manages its own visibility |
