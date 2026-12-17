---
name: navbar-link
description: "ADS Navbar Link (ads-navbar-link): the link item used in headers and subheaders — states, tokens, motion, and accessibility. Use when building navigation links in a header, subheader, or nav bar."
---

# ADS Navbar Link

This skill covers the ADS Navbar Link component. It depends on `foundation` and `header` (the host bar — §1.4 Anatomy, §1.7 Props / API) — all token values, accessibility rules, and motion principles defined there apply here.

> Always run the **Pre-build Checklist** from `foundation` before finalising any Navbar Link instance.

---

## 1. Navbar Link

### 1.1 Overview

The Navbar Link is a single navigation item used inside the application header (in an `ads-nav-top`) and the subheader (`slot="tabs"`). It renders a transparent button with a 2px brand-purple accent bar at the bottom that animates in from left to right on hover using ADS medium motion. The active (current page) link shows the accent bar permanently without animation. A dropdown variant adds a rotating chevron and acts as a toggle trigger for a dropdown panel.

ADS Hub page: `Components/navbar-link.html` (Hub only — not shipped with this plugin).
Web component: `ads-spec-navbar-link.js`.

---

### 1.2 When to Use

| Situation | Rationale |
|---|---|
| Top-level header navigation in a multi-page application | The main context for navbar links — inside an `ads-nav-top` in the header (`header` §1.7b) |
| Section links in a subheader | Slot them into `ads-subheader` (`slot="tabs"`) — the only other correct context (`subheader` §1.7) |
| Grouping secondary links under a primary label | Use the `dropdown` variant to reduce visual clutter at the top level |
| Marking the current page or section | Set `active` so `aria-current="page"` is communicated to assistive technology |

---

### 1.3 When Not to Use

- **Tab switching within a page** — use `<ads-tab>` instead.
- **Breadcrumb navigation** — use `<ads-breadcrumb>` instead.
- **Footer links** — use `<ads-text-link>` inside `<ads-footer>` instead.
- **More than 6 top-level links** — always use dropdown variants for overflow.

---

### 1.4 Anatomy

```
[ ① Container (button) ]
  [ ⑤ Icon SVG ]   ← only with icon / type="icon"
  [ ② Label span ]
  [ ③ Chevron SVG ] ← dropdown only
  [ ④ Accent bar (position: absolute, bottom: 0) ]
```

| # | Part | Description |
|---|---|---|
| 1 | Container | The `<button>` — 48px tall, min 80px wide, padding 16px top/bottom and 8px left/right, transparent in all states. `overflow: hidden` clips the accent bar animation. |
| 2 | Label | 16px / Regular, 4px extra inner padding l/r. Color is near-black on light, white on inverse. Does not change on hover. |
| 3 | Chevron | 16px down-pointing SVG — only when `dropdown` is set. Rotates 180° when open (medium motion). |
| 4 | Accent bar | 2px brand-purple bar at the bottom (left edge when `stacked`). Animated via `transform: scaleX(0 → 1)`, `transform-origin: left center`, medium motion (300ms + `--easing-moderate`). Permanently visible (no transition) when `active`. |
| 5 | Icon | Optional 20px Material Sharp icon before the label — only when `icon` is set or `type="icon"`. |

---

### 1.5 Modes

| Mode | When to use | Text color | Accent bar |
|---|---|---|---|
| Default (light) | Light or white header backgrounds | `--color-neutral-500` (#202020) | `--color-brand-300` (#A100FF) |
| Inverse | Dark, brand, or gradient header backgrounds | `--color-white` (#FFFFFF) | `--color-brand-300` (#A100FF) |

The `inverse` attribute explicitly sets white text. The component also responds to a `data-theme="dark"` ancestor automatically.

---

### 1.6 States

| State | Accent bar | Label color | Background |
|---|---|---|---|
| Rested | Hidden (`scaleX(0)`) | Token value for mode | Transparent |
| Hover | Animates in left-to-right (`scaleX(1)`) — 300ms | Unchanged | Transparent |
| Focus (keyboard) | Fully visible | Unchanged | Transparent + focus ring |
| Active (selected) | Permanently visible, no transition | Unchanged | Transparent |
| Dropdown open | Accent bar shows (hover behavior) | Unchanged | Transparent |

---

### 1.7 Animation Spec

| Property | Value |
|---|---|
| Animated element | `.nav-link__accent` — the 2px bottom bar |
| Transform | `scaleX(0)` → `scaleX(1)` |
| Transform origin | `left center` — produces the left-to-right direction |
| Duration | `var(--duration-moderate, 300ms)` — "component state transitions" per ADS |
| Easing | `var(--easing-moderate)` |
| Active state | `transition: none` — bar is always fully visible, no animation on page load |

---

### 1.8 Dropdown Variant

When `dropdown` is set:
- A 16px chevron SVG appears after the label (gap: 8px)
- Clicking toggles the `open` boolean attribute on the host element
- `aria-expanded="true|false"` reflects the state on the inner button
- `aria-haspopup="menu"` is always set when `dropdown` is present
- The `ads-navlink-toggle` event fires on each click with `{ open: boolean, label: string }`

**Always wrap a dropdown nav link in `<ads-dropdown>`** using `slot="trigger"`. `ads-dropdown` handles the panel show/hide, Escape-to-close, and click-outside internally — no manual event wiring needed for those behaviors. Sync the navlink's `open` attribute via the `ads-open`/`ads-close` events so the chevron rotates correctly when the panel is dismissed externally (Escape, click-outside).

---

### 1.9 Props / API

| Attribute | Type | Default | Description |
|---|---|---|---|
| `type` | `"text"\|"icon"` | `"text"` | `icon` = icon-only 48×48 link. The label isn't drawn; it becomes the `aria-label` and a hover tooltip. An icon dropdown shows no chevron. In the stacked layout the label shows next to the icon |
| `label` | `string` | `"Nav link"` | Visible text (or tooltip and `aria-label` for `type="icon"`) |
| `icon` | `"home"\|"search"\|"notifications"\|"settings"\|"apps"` | absent | Adds a 20px Material Sharp icon before the label. An empty or unknown value shows `home`. `type="icon"` without `icon` also shows `home` |
| `dropdown` | `boolean` | absent | Adds chevron; makes the link a dropdown trigger |
| `inverse` | `boolean` | absent | White text variant for dark surfaces |
| `active` | `boolean` | absent | Current page indicator. Sets `aria-current="page"`. |
| `open` | `boolean` | absent | Reflects dropdown open state. Settable externally. |
| `stacked` | `boolean` | absent | Mobile layout: fills the row, label left-aligned, chevron at the right edge, accent bar down the left edge. `ads-nav-top layout="stacked"` or `"auto"` sets it for you (and `ads-header` while its mobile menu is open) — set it by hand only on a standalone link |

**No `href`.** `<ads-navbar-link>` renders a `<button>`, not a link — clicking a plain link goes nowhere on its own. Handle the click in JS:

```html
<ads-nav-top id="main-nav" slot="nav">
  <ads-navbar-link label="Overview" data-href="/overview" active></ads-navbar-link>
  <ads-navbar-link label="Reports"  data-href="/reports"></ads-navbar-link>
</ads-nav-top>
<script>
  document.querySelectorAll('ads-navbar-link[data-href]').forEach(function (link) {
    link.addEventListener('click', function () {
      window.location.href = link.dataset.href;
    });
  });
</script>
```

`data-href` is a page convention, not a component attribute. Inside `ads-nav-top` you can listen for `ads-nav-top-change` (`{ label, index }`) instead (see `header` §1.7b). Because these are buttons, users can't open a nav link in a new tab or copy its URL — keep that in mind for content-heavy sites.

#### Events

| Event | Detail | Bubbles | Description |
|---|---|---|---|
| `ads-navlink-toggle` | `{ open: boolean, label: string }` | Yes | Fired on dropdown trigger click |

#### CSS Parts

| Part | Description |
|---|---|
| `base` | The inner `<button>` — use `::part(base)` for layout overrides |

---

### 1.10 Usage Snippet

```html
<link rel="stylesheet" href="spec-tokens.css" />
<!-- ads-dropdown must be loaded before ads-navbar-link -->
<script src="ads-spec-dropdown.js"></script>
<script src="ads-spec-navbar-link.js"></script>

<!-- Plain nav links -->
<header>
  <nav aria-label="Primary navigation">
    <ads-navbar-link label="Overview"></ads-navbar-link>
    <ads-navbar-link label="Services" active></ads-navbar-link>
    <ads-navbar-link label="About"></ads-navbar-link>
  </nav>
</header>

<!-- Leading icon, and icon-only (label becomes tooltip + aria-label) -->
<ads-navbar-link label="Home" icon="home"></ads-navbar-link>
<ads-navbar-link type="icon" icon="apps" label="All apps"></ads-navbar-link>

<!-- Dropdown nav link — wrap with ads-dropdown.
     ads-dropdown handles Escape-to-close and click-outside internally.
     Sync the navlink open attribute via ads-open / ads-close events. -->
<ads-dropdown id="more-dropdown" placement="bottom-start">
  <ads-navbar-link slot="trigger" label="More" dropdown id="more-link"></ads-navbar-link>
  <a href="/case-studies" data-dropdown-item>Case studies</a>
  <a href="/insights"     data-dropdown-item>Insights</a>
  <a href="/careers"      data-dropdown-item>Careers</a>
</ads-dropdown>
<script>
  var dd      = document.getElementById('more-dropdown');
  var navlink = document.getElementById('more-link');
  dd.addEventListener('ads-open',  function () { navlink.open = true;  });
  dd.addEventListener('ads-close', function () { navlink.open = false; });
</script>
```

---

### 1.11 Accessibility

| Feature | Implementation |
|---|---|
| Current page | `aria-current="page"` on the active link's inner `<button>` |
| Icon-only link | `type="icon"` puts the `label` on the button as `aria-label`; the tooltip is `aria-hidden` |
| Dropdown trigger | `aria-haspopup="menu"` + `aria-expanded="true/false"` |
| Focus ring | 2px solid `--color-brand-300` (light); 2px solid `--color-white` (inverse) |
| Escape to close | Handled automatically by `ads-dropdown`. No manual keydown listener needed. |
| Min touch target | 48px height + 80px+ width — satisfies WCAG 44×44px minimum |
| Label text | Always descriptive — never "link 1", "link 2" |

---

### 1.12 Constraints & Guardrails

| ✅ DO | ❌ DON'T |
|---|---|
| Max 6 top-level links — use dropdown for overflow | Add 7+ links to the top-level bar |
| Set `active` on the current page link | Rely on URL matching alone — assistive tech won't know |
| Use `inverse` on dark/brand/gradient headers | Use default mode on a dark surface |
| Wrap dropdown nav links in `ads-dropdown` — Escape and click-outside are handled internally | Implement manual click-outside/Escape wiring — it's already in `ads-dropdown` |
| Keep labels 1–3 words | Write long descriptive labels that overflow on compact screens |
