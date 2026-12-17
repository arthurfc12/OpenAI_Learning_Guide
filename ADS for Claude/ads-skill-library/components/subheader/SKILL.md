---
name: subheader
description: "ADS Subheader (ads-subheader): the secondary navigation bar beneath the header — anatomy, states, tokens, and accessibility. Use when a page needs section-level navigation below the header."
---

# ADS Subheader

This skill covers the ADS Subheader component (`ads-subheader`). It depends on `foundation` and `navbar-link` — all token values, spacing, motion, and accessibility rules defined in those skills apply here.

> Always run the **Pre-build Checklist** from `foundation` before finalising any Subheader instance.

---

## 1. Subheader

### 1.1 Overview

The ADS Subheader is a secondary navigation bar that sits immediately below the application header. It provides:

- A **section title** (left side) identifying the current area of the application
- **Tab navigation** (right side) — up to 6 slotted `ads-navbar-link` elements shown inline; links 7+ collected into a "More" dropdown automatically
- **Responsive condensed nav** — at ≤ 1024px the full tab row is automatically hidden and replaced by a trigger button showing the active link's label; tapping it opens a full-width dropdown listing links 1–6
- **More overflow dropdown** — always visible at all breakpoints when total link count exceeds 6

Three sizes adapt the bar to different layout densities. Three surface variants adapt to light, dark, and transparent (inverse) surfaces.

ADS Hub page: `Components/subheader.html` (Hub only — not shipped with this plugin)
Web component: `ads-spec-subheader.js`

---

### 1.2 When to Use

| Situation | Rationale |
|---|---|
| Sub-sections with local navigation tabs | Provides a second tier of navigation beneath the header for content-heavy applications |
| App areas with a named section identity | Title on the left communicates the current area without additional breadcrumb |
| Pages on a brand-gradient surface | Use `inverse` variant — transparent background reads correctly on any dark surface |
| Responsive apps with tablet/mobile breakpoints | Condensed nav activates automatically at ≤ 1024px — no consumer breakpoint handling needed |

---

### 1.3 When Not to Use

- **Top-level navigation** — use `ads-header` for the primary nav bar.
- **Stand-alone page titles** — use a plain `<h1>` or the page header pattern if no tab navigation is needed.
- **Modal or panel sub-navigation** — use a plain flex row, not `ads-subheader`.

---

### 1.4 Anatomy

Desktop (> 1024px):

```
[ Leading ] [ Title ] ─── [ Tab 1 | Tab 2 | Tab 3 | Tab 4 | Tab 5 | Tab 6 | More ▾ ] [ Trailing ]
```

Tablet / mobile (≤ 1024px):

```
[ Leading ] [ Title ] ─────────────────────────────── [ Active link ▾ ] [ More ▾ ] [ Trailing ]
```

| Part | Required | Notes |
|---|---|---|
| Section title | No | Left side. Set via `title` attribute. Omit attribute to hide entirely |
| Leading slot | No | Accepts icon buttons, back arrows. `slot="leading"` |
| Tabs (desktop) | No | Slotted `ads-navbar-link` elements. `slot="tabs"`. Max 6 shown. Hidden at ≤ 1024px |
| Condensed nav (mobile/tablet) | Auto | Shown automatically at ≤ 1024px. Displays active link label; tap opens full-width dropdown |
| More dropdown | Auto | Shown automatically when links > 6. Floating dropdown with links 7+. Visible at all breakpoints |
| Trailing slot | No | Optional actions after the tabs/nav area. `slot="trailing"` |
| Bottom border | No | Enabled by `border` boolean attribute |

---

### 1.5 Sizes

| size | height | h-padding | Condensed nav |
|---|---|---|---|
| `md` (default) | 64px | 40px | Auto at ≤ 1024px |
| `sm` | 48px | 40px | Auto at ≤ 1024px |
| `mobile` | 48px | 24px | Auto at ≤ 1024px (forces 24px padding at any viewport — unless `layout` is set, which replaces it with the page margin) |

The inner row (`part="inner"`) is centred and capped by the `layout` attribute (`"fluid"` | `"fixed-wide"`) — same values and behaviour as `ads-header`'s (`header` §1.7, `foundation` §10). Always set it, to the same value as the header and footer, so all three line up with the page. With `layout` set, the side padding is `--container-fluid-margin` (16 / 24 / 40 / 80px by viewport) for every size, replacing the 40px / 24px above. Without `layout` it falls back to `max-width: 1920px` and the size's padding. On mobile layouts use `size="mobile"` — the bar never grows taller than 48px there.

---

### 1.6 Surface Variants

| `variant` | Background | Title color | Tab link color |
|---|---|---|---|
| `light` (default) | `--color-neutral-100` (#F1F1EF) | `--color-neutral-black` (#000000) | `ads-navbar-link` defaults (dark) |
| `dark` | `--color-neutral-500` (#202020) | `--color-neutral-white` (#FFFFFF) | `ads-navbar-link` with `inverse` (propagated automatically) |
| `inverse` | transparent | `--color-neutral-white` (#FFFFFF) | `ads-navbar-link` with `inverse` (propagated automatically) |

**Dark vs inverse**: `dark` provides its own dark background — no wrapper needed. `inverse` is transparent; the caller provides a wrapper with a dark or brand-gradient background. Both variants auto-propagate `inverse` to slotted `ads-navbar-link` elements.

**Scroll-fade (fixed position only):**
When external CSS applies `position: fixed` to `ads-subheader` AND the variant is `"inverse"`, the component automatically activates a scroll listener. Background fades in past 10px of scroll and fades out at the top. `variant="dark"` is already solid and is excluded. Fade-in color: `rgba(70, 0, 115, 0.95)`.

**Tab inverse propagation**: `_syncAll()` sets/removes `inverse` on all slotted `ads-navbar-link` elements on every render and on every `slotchange` event. Do **not** set `inverse` manually on tab links inside a subheader.

---

### 1.7 Props / API

**Attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `title` | string | `""` | Section title shown on the left. Empty string = no title element rendered |
| `variant` | `"light"\|"dark"\|"inverse"` | `"light"` | Surface variant. `dark` = own dark bg; `inverse` = transparent, caller supplies bg |
| `size` | `"md"\|"sm"\|"mobile"` | `"md"` | Height and padding variant. Condensed nav activates at ≤ 1024px regardless of this value |
| `border` | boolean | absent | 1px bottom border. Color adapts per variant |
| `layout` | `"fluid"\|"fixed-wide"` | absent | Lines the content row up with the page's grid type — same as `ads-header`'s `layout` (`header` §1.7). Always set it, matching the header and footer. Absent keeps the original 1920px row |
| `mobile-label` | string | `"Open"` | Fallback label for the condensed nav trigger when no link has the `active` attribute. Once a link is active, the trigger shows that link's label instead |

**Slots:**

| Slot | Content | Notes |
|---|---|---|
| `tabs` | `ads-navbar-link` elements | Max 6 shown inline; 7+ go to More dropdown. Inverse propagated automatically — do not set manually |
| `leading` | Any element | Before the title — icon button, back arrow, etc. |
| `trailing` | Any element | After the tabs/nav area — secondary actions, etc. |

**Events:**

| Event | Detail | Fires when |
|---|---|---|
| `ads-subheader-nav-change` | `{ index: number, label: string }` | A link is selected — via tab click, condensed mobile panel, or More dropdown. `bubbles: true, composed: true` |
| `ads-subheader-mobile-open` | `{ open: boolean }` | Condensed nav trigger is tapped (panel toggled). `bubbles: true, composed: true` |

**CSS Parts:** `inner`, `title`, `tabs`, `mobile-nav`, `mobile-btn`, `more-btn`, `trailing` — target with `ads-subheader::part(name) {}`.

---

### 1.8 Responsive / Condensed Nav Behavior

The condensed nav activates automatically via CSS `@media (max-width: 1024px)` — no JS breakpoint detection needed.

**Desktop (> 1024px):**
- Full tab row visible (`flex:1`)
- Condensed nav wrapper hidden (`display: none`)
- More button visible if link count > 6

**Tablet / Mobile (≤ 1024px):**
- Full tab row hidden
- Condensed nav wrapper shown (`flex:1`)
- Trigger button displays the active link's label + chevron
- Tapping trigger opens a full-width dropdown listing links 1–6
- The More button remains visible if link count > 6
- Tapping any link in either panel activates it and closes the panel

**Link activation (condensed panels):**
The component handles activation internally — `_activateLink(idx)` sets `active` on the correct slotted `ads-navbar-link` and fires `ads-subheader-nav-change`. The consumer responds to that event for routing or content switching. No consumer panel rendering needed.

**Title and trailing slot on narrow viewports:**
- A long `title` truncates with an ellipsis — it never wraps to a second line.
- Trailing-slot controls (search, filters, view toggles) collapse on mobile to a single icon trigger that opens a filter sheet. Never stack trailing controls vertically.

> **Known issue — the kit does neither of these (Hub component).** The kit title is `white-space: nowrap; flex-shrink: 0`, so a long title pushes the row wider instead of truncating. Add the ellipsis in page CSS through the `title` part:
>
> ```css
> ads-subheader::part(title) { flex-shrink: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; }
> ```
>
> The kit doesn't collapse the trailing slot either. The trailing content is your own light-DOM markup, so the page does the collapse: show the full controls above 1024px and a single icon button (opening the filter sheet) at 1024px and below, with its own media query.

**Panel close on outside click:**
Both the mobile condensed panel and More dropdown close automatically when the user clicks anywhere outside `ads-subheader`. Uses `composedPath()` to handle shadow DOM correctly.

---

### 1.9 More Overflow Behavior

When total slotted `ads-navbar-link` count exceeds 6:
- Links 7+ are hidden from the main slot area (`el.style.display = 'none'`)
- A "More ▾" button appears at the far right of the inner row
- Clicking it opens a compact floating dropdown listing links 7+
- If any overflow link is active, the More button gains a highlight class
- On mobile, the More dropdown expands to full width (matching the panel width)

---

### 1.10 Token Cheat-sheet

```css
/* Heights and padding */
height:  64px;            /* md */
height:  48px;            /* sm / mobile */
padding: 0 var(--container-fluid-margin);  /* any size, with layout set (always set it) */
padding: 0 40px;          /* md and sm, layout absent */
padding: 0 24px;          /* mobile, layout absent */
max-width: var(--container-fixed-wide-max-width);  /* layout="fixed-wide"; 1920px only when layout is absent */

/* Backgrounds */
background: var(--color-neutral-100, #F1F1EF);   /* light */
background: var(--color-neutral-500, #202020);   /* dark */
background: transparent;                          /* inverse */

/* Title text */
font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
font-size:   16px;
font-weight: 600;   /* Semibold — Hub Spec-Subheader specifies 16/600 */
letter-spacing: -0.01em;   /* approximate — tightens the 18px title slightly */
color: var(--color-neutral-black, #000000);   /* light */
color: var(--color-neutral-white, #FFFFFF);   /* dark / inverse */

/* Condensed nav trigger (mobile) */
color: var(--color-brand-300, #A100FF);       /* light surface */
color: var(--color-neutral-white, #FFFFFF);   /* dark / inverse surface */
font-size:   14px;
font-weight: 400; /* Regular — interactive nav text uses font-weight-regular per spec */

/* More overflow button */
color: var(--color-neutral-400, #555555);     /* light surface */
color: rgba(255,255,255,0.7);                 /* dark / inverse surface */
font-size: 14px;

/* Mobile panel (light variant) */
background:  var(--color-neutral-white, #FFFFFF);
box-shadow:  var(--shadow-md);

/* More dropdown panel */
background:  var(--color-neutral-white, #FFFFFF);
box-shadow:  var(--shadow-md);
border:      1px solid var(--color-neutral-200, #CFCFCF);

/* Motion */
chevron transition: var(--duration-moderate, 300ms) var(--easing-standard);
```

---

### 1.11 Script Load Order

```html
<script src="ads-spec-tooltip.js"></script>
<script src="ads-spec-dropdown.js"></script>
<script src="ads-spec-scrollbar.js"></script>
<script src="ads-spec-product-lockup.js"></script>
<script src="ads-spec-tab.js"></script>
<script src="ads-spec-select.js"></script>
<script src="ads-spec-navbar-link.js"></script>
<script src="ads-spec-subheader.js"></script>
```

---

### 1.12 Usage Examples

```html
<!-- Light (default) — condensed nav activates automatically at ≤ 1024px -->
<ads-subheader variant="light" layout="fixed-wide" title="Overview" size="md" border>
  <ads-navbar-link slot="tabs" label="Summary" active></ads-navbar-link>
  <ads-navbar-link slot="tabs" label="Details"></ads-navbar-link>
  <ads-navbar-link slot="tabs" label="History"></ads-navbar-link>
</ads-subheader>

<!-- Dark — own dark bg (neutral-500 #202020), white text, inverse tabs auto-propagated -->
<ads-subheader variant="dark" layout="fixed-wide" title="Overview" border>
  <ads-navbar-link slot="tabs" label="Summary" active></ads-navbar-link>
  <ads-navbar-link slot="tabs" label="Details"></ads-navbar-link>
</ads-subheader>

<!-- Inverse — transparent; caller provides dark/brand-gradient wrapper -->
<div style="background: radial-gradient(ellipse at 70% 25%, #A100FF 0%, #7500C0 40%, #460073 75%);">
  <ads-subheader variant="inverse" layout="fixed-wide" title="Overview" border>
    <ads-navbar-link slot="tabs" label="Summary" active></ads-navbar-link>
    <ads-navbar-link slot="tabs" label="Details"></ads-navbar-link>
  </ads-subheader>
</div>

<!-- More than 6 links — links 7+ go to More dropdown automatically -->
<ads-subheader variant="light" layout="fixed-wide" title="Products" border>
  <ads-navbar-link slot="tabs" label="Cloud" active></ads-navbar-link>
  <ads-navbar-link slot="tabs" label="Security"></ads-navbar-link>
  <ads-navbar-link slot="tabs" label="Data"></ads-navbar-link>
  <ads-navbar-link slot="tabs" label="AI"></ads-navbar-link>
  <ads-navbar-link slot="tabs" label="Consulting"></ads-navbar-link>
  <ads-navbar-link slot="tabs" label="Operations"></ads-navbar-link>
  <ads-navbar-link slot="tabs" label="Industry X"></ads-navbar-link>  <!-- → More dropdown -->
</ads-subheader>

<!-- Listen for link selection (tab, condensed panel, or More dropdown) -->
<ads-subheader id="sub" layout="fixed-wide" title="Section" border>
  <ads-navbar-link slot="tabs" label="Summary" active></ads-navbar-link>
  <ads-navbar-link slot="tabs" label="Details"></ads-navbar-link>
</ads-subheader>
<script>
  document.getElementById('sub').addEventListener('ads-subheader-nav-change', function(e) {
    console.log('selected:', e.detail.label, 'at index', e.detail.index);
    // Route, load content, etc.
  });
</script>

<!-- With leading and trailing slots -->
<ads-subheader variant="light" layout="fixed-wide" title="Overview" border>
  <button slot="leading" class="icon-btn" aria-label="Go back">←</button>
  <ads-navbar-link slot="tabs" label="Summary" active></ads-navbar-link>
  <ads-navbar-link slot="tabs" label="Details"></ads-navbar-link>
  <button slot="trailing" class="icon-btn" aria-label="Settings">⚙</button>
</ads-subheader>
```

---

### 1.13 Accessibility

| Rule | Detail |
|---|---|
| Landmark | The subheader should be a secondary nav landmark, not a page-level banner (`role="banner"` belongs to `ads-header` only; two banner landmarks on one page is an accessibility error). See the Known issue below — the kit gets this wrong |
| `aria-expanded` | Set on the condensed nav trigger and More button; toggled on open/close |
| `aria-haspopup="menu"` | Set on the condensed nav trigger and More button |
| Dropdown roles | Mobile panel and More panel both have `role="menu"` with `aria-label` |
| Tab links | Each `ads-navbar-link` carries its own `aria-current` and `role` — no extra markup needed |
| `aria-label="Section navigation"` | Label the subheader's link region so screen readers can tell it apart from the header's `Primary navigation` landmark — on the wrapping `<nav>` (Known issue below) |
| Focus ring | 2px brand-300 ring on non-inverse; 2px white ring on inverse |

> **Known issue — the subheader renders a second banner landmark (Hub component).** The kit renders `<header role="banner">` inside its shadow root and has no `<nav>` landmark, so a page with `ads-header` and `ads-subheader` has two banners and the section links have no named nav. The banner can't be removed from outside. Wrap the subheader in a named nav so its links get a landmark, and flag the extra banner in your summary:
>
> ```html
> <nav aria-label="Section navigation">
>   <ads-subheader layout="fixed-wide" title="Overview">…</ads-subheader>
> </nav>
> ```
>
> If you pin the subheader (§1.14), put `position: sticky` on this `<nav>`, not on `ads-subheader` — a sticky element only sticks inside its parent.

---

### 1.14 Constraints & Guardrails

| Do | Don't |
|---|---|
| Provide a dark/brand wrapper for `variant="inverse"` | Expect the subheader to set its own background in inverse mode |
| Use `variant="dark"` when you need a self-contained dark bar with no wrapper; use `inverse` when the page already provides a dark/gradient surface | Use `inverse` on a light surface with nothing dark behind it — its white text disappears |
| Let the subheader propagate `inverse` to tab links | Manually set `inverse` on slotted `ads-navbar-link` elements |
| Listen for `ads-subheader-nav-change` for routing | Handle condensed panel clicks separately — the component manages activation internally |
| Trust the built-in overflow: slot 7+ links and they go to More automatically | Try to hide/show overflow links manually |
| Note: `:host` has `position: relative` — account for this in stacking contexts | Assume the subheader has `position: static` |
| Use `border` on non-inverse when the page has a light background | Stack multiple subheaders — one per section max |
| Keep links scoped to the current section | Repeat the header's global navigation links in the subheader |
| Keep the bar visually distinct from the page — `light` (neutral-100) is the default for that reason | Give the subheader the same background as the page beneath it |
| Pin it with page CSS (`position: sticky` directly below the header) only when a long section needs it | Assume it is sticky by default — it is not |
| Use it for section context and navigation only | Put primary page content or large data blocks in the subheader |
