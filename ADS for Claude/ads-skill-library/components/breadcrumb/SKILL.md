---
name: breadcrumb
description: "ADS Breadcrumb component: anatomy, states, tokens, and accessibility. Use when building or reviewing breadcrumb navigation or a page-hierarchy trail."
---

# ADS Breadcrumb

This skill covers the ADS Breadcrumb component. It depends on `foundation` — all token values, radius rules, spacing, motion, and accessibility rules defined there apply here.

> Always run the **Pre-build Checklist** from `foundation` before finalising any Breadcrumb instance.

---

## 1. Breadcrumb

### 1.1 Overview

The ADS Breadcrumb is a horizontal navigation aid showing the user's current location within the site hierarchy. It links every level above the current page, ending with the current page label as non-interactive text.

Use a Breadcrumb whenever the site or app has two or more levels of page-based navigation. The breadcrumb helps users orient themselves and step back to parent pages without using the browser's back button.

ADS Hub page: `Components/Breadcrumb.html` (Hub only — not shipped with this plugin).
Web component: `ads-spec-breadcrumb.js` (canonical: `Web Components/breadcrumb.component.js`).

---

### 1.2 When to Use

| Situation | Rationale |
|---|---|
| Two or more levels of hierarchy | Breadcrumbs require at least a parent and a current page to be meaningful |
| Page-based navigation | Helps users step back through a clear parent–child URL structure |
| Large or deep information architectures | Reduces navigation effort when the user is several levels deep |
| After search or direct linking | Orients users who arrive at a deep page from search results or external links |

---

### 1.3 When Not to Use

- **Single-level sites** — if there is no parent page, there is no hierarchy to communicate. Omit the breadcrumb.
- **Tab-based navigation** — tabs already communicate location within a section; adding a breadcrumb is redundant.
- **Modal or overlay flows** — breadcrumbs imply page-level location; they are not appropriate inside dialogs or drawers.
- **Primary navigation** — breadcrumbs are a secondary, supplemental aid. Never replace the main nav with a breadcrumb.

---

### 1.4 Anatomy

```
[ ① Container — <ads-breadcrumb> ]
  [ ② Link item — <ads-breadcrumb-item href="…"> ]
  [ ③ Separator (chevron SVG, aria-hidden) ]
  [ ② Link item ]
  [ ③ Separator ]
  [ ④ Current item — <ads-breadcrumb-item> (no href) ]
```

Overflow state (4+ items, collapsed):
```
[ ① Container ]
  [ ② First link item ]
  [ ③ Separator ]
  [ ⑤ Overflow button (•••) ]
  [ ③ Separator ]
  [ ④ Current item ]
```

| # | Part | Role / Description |
|---|---|---|
| 1 | Container (`<ads-breadcrumb>`) | Shadow DOM host. Reads `<ads-breadcrumb-item>` children and renders the full breadcrumb list. Observes `size` attribute and child list mutations. |
| 2 | Link item (`<ads-breadcrumb-item href="…">`) | A navigable ancestor page. Rendered as `<a class="breadcrumb__link">` inside the shadow DOM. Has rested / hover color states from text-color tokens. |
| 3 | Separator | A right-pointing chevron SVG (16×16 px). `aria-hidden="true"` on both the `<li>` and `<svg>` — decorative; not read aloud. Color from `--breadcrumb-seperator-color`. |
| 4 | Current item (`<ads-breadcrumb-item>` without href) | The current page. Rendered as `<span class="breadcrumb__item--current" aria-current="page">`. Non-interactive. Always the last item in the list. |
| 5 | Overflow button | A `<button>` with the Material `more_horiz` icon (three horizontal dots). Appears when item count ≥ 4. Click opens a positioned dropdown panel containing the hidden middle items as navigable `<a>` links. `aria-haspopup="listbox"` and `aria-expanded` communicate state to screen readers. |

> **Item icon (optional, design spec only):** an item may show a 16×16px icon before its label. `<ads-breadcrumb-item>` has no icon attribute yet — flag for design review before building one.

---

### 1.5 Sizes

The `size` attribute controls the container's `min-height`. Item height (48 px) is constant across both variants.

| Size | Container min-height | Token | Use case |
|---|---|---|---|
| `md` | 56 px | `--breadcrumb-container-height-md` | **Default.** Standard page headers |
| `lg` | 64 px | `--breadcrumb-container-height-lg` | High-density or prominent header areas |

---

### 1.6 Inverse Variant

Add `variant="inverse"` to force all text, separators, and the overflow button to white. Use this on dark (`--color-neutral-500`) or brand-color (`--color-brand-500`) surfaces where the default neutral/brand link colors would not provide sufficient contrast.

```html
<div style="background: var(--color-neutral-500); padding: 16px;">
  <ads-breadcrumb variant="inverse">
    <ads-breadcrumb-item label="Home" href="/"></ads-breadcrumb-item>
    <ads-breadcrumb-item label="Components" href="/components.html"></ads-breadcrumb-item>
    <ads-breadcrumb-item label="Breadcrumb"></ads-breadcrumb-item>
  </ads-breadcrumb>
</div>
```

- The separator renders at 50% white opacity to visually recede behind the link text.
- The overflow button hover and active states use `rgba(255,255,255,0.1/0.15)` backgrounds.
- The focus ring changes to `rgba(255,255,255,0.8)` so it remains visible on dark surfaces.
- `variant="inverse"` overrides both light and dark mode token values — it always produces white text regardless of `data-theme`.

---

### 1.7 Props / API (web component)

#### `<ads-breadcrumb>` Attributes

| Attribute | Type | Default | Description |
|---|---|---|---|
| `size` | `"md"\|"lg"` | `"md"` | Container `min-height`. `md` = 56 px, `lg` = 64 px. |
| `variant` | `"inverse"` | absent | Forces all text, separator, and overflow icon to white. Use on dark or brand-color surfaces. |

#### `<ads-breadcrumb-item>` Attributes

| Attribute | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | — | **Required.** Visible text for this breadcrumb item. HTML-escaped before insertion to prevent XSS. |
| `href` | `string` | absent | Navigation target. Absent = this item is the current page (rendered as non-interactive text with `aria-current="page"`). |

No custom events.

---

### 1.8 Overflow Behavior

When `<ads-breadcrumb>` has **4 or more items**, the middle items are hidden and an overflow button (•••) is displayed between the first item and the last (current) item.

Clicking the overflow button:
1. Creates an `<ads-dropdown>` element and appends it to `document.body` with `position: fixed`.
2. Positions the `ads-dropdown` at the overflow button's bounding rect (bottom-left corner), with `width: 0; height: 0` so its panel opens 4px below the button.
3. Populates the dropdown with the hidden middle items (items[1] through items[n-2]) as `<a data-dropdown-item>` links.
4. Calls `dd.show()` — `ads-dropdown` handles keyboard nav (up/down, Escape), outside-click-to-close, and focus management internally.
5. On `ads-close`, removes the element from `document.body`.

**Shadow DOM toggle handling:** `ads-dropdown`'s outside-click listener runs in document capture phase and fires before the breadcrumb button's `click` listener. The breadcrumb uses `mousedown` to detect "was open" state before the dropdown self-closes, setting `_suppressNextOpen = true` so the subsequent `click` does not reopen it.

The dropdown is cleaned up via `_removeOverflowDropdown()` when:
- The panel closes (via `ads-close` event)
- The element is disconnected from the DOM
- The `size` attribute changes
- Child items are added or removed (MutationObserver)

---

### 1.8a Responsive Behavior

| Rule | Detail |
|---|---|
| Collapse on mobile | On mobile, show only first item / overflow (•••) / current page — middle items always collapse |
| Never wrap | The trail never breaks onto a second line at any width — collapse to the overflow button instead |
| Separators stay | Chevron separators remain visible at every width |
| Touch target | Each item keeps a minimum 44×48px hit area (item height is already 48px) |

---

### 1.9 Token Cheat-sheet

All `--breadcrumb-*` tokens resolve to complete CSS values (sizes are px lengths, colours are colours) — use them directly with `var()`.

**Note on intentional typo:** The separator color token is spelled `--breadcrumb-seperator-color`
(not "separator") — this exactly matches the variable name in Figma. Do not correct the spelling.

```css
/* ── Container ────────────────────────────────────────────────────── */
background:     var(--breadcrumb-container-background, transparent);
min-height:     var(--breadcrumb-container-height-md, 56px);  /* MD = 56px */
min-height:     var(--breadcrumb-container-height-lg, 64px);  /* LG = 64px */
padding-top:    var(--breadcrumb-container-padding-top,    8px);  /* = 8px */
padding-bottom: var(--breadcrumb-container-padding-bottom, 8px);  /* = 8px */

/* ── Item ─────────────────────────────────────────────────────────── */
height: var(--breadcrumb-item-height,  48px);  /* = 48px (both sizes) */
gap:    var(--breadcrumb-item-spacing,  4px);  /* = 4px between list items */

/* ── Overflow button ──────────────────────────────────────────────── */
width:      var(--breadcrumb-overflow-width,  48px);   /* = 48px */
height:     var(--breadcrumb-overflow-height, 48px);   /* = 48px */
background: var(--breadcrumb-overflow-background-rested,   transparent);
background: var(--breadcrumb-overflow-background-hover,    transparent);
background: var(--breadcrumb-overflow-background-selected);      /* #E8E8E8 light */

/* ── Separator (intentional typo: seperator, not separator) ───────── */
color: var(--breadcrumb-seperator-color);  /* #202020 light / #CFCFCF dark */

/* ── Text colors ──────────────────────────────────────────────────── */
color: var(--breadcrumb-text-color-rested);    /* #555555 light / aqua in dark */
color: var(--breadcrumb-text-color-hover);     /* #202020 light / white in dark */
color: var(--breadcrumb-text-color-selected);  /* #000000 light / #FFFFFF dark */
color: var(--breadcrumb-text-color-current);   /* #000000 light / #FFFFFF dark */
```

---

### 1.10 Accessibility

| Feature | Implementation |
|---|---|
| Landmark | `<nav aria-label="Breadcrumb">` wraps the list — announced as a navigation landmark by screen readers |
| Ordered list | `<ol>` conveys sequence to assistive technology |
| Current page | `aria-current="page"` on the last item's `<span>` |
| Separators | `aria-hidden="true"` on each `<li class="breadcrumb__separator">` — decorative; not read aloud |
| Overflow button | `<button aria-label="Show more breadcrumbs" aria-haspopup="listbox" aria-expanded="false|true">` — the icon-only button needs the `aria-label` as its accessible name; keyboard focusable; announces dropdown via `aria-haspopup`; `aria-expanded` updates on open/close; Escape closes the panel |
| Focus ring | `:focus-visible` shows a 2 px brand-purple outline with `outline-offset: 2px` on the overflow button |
| Link text | Each `label` names its page — never "click here" or a generic "Back" |

---

### 1.11 Browser Support

No special browser requirements. The breadcrumb uses standard HTML, CSS flexbox, and inline SVG — all universally supported in modern browsers. CSS custom properties (used for theming) are supported in all evergreen browsers.

---

### 1.12 Constraints & Guardrails

| ✅ DO | ❌ DON'T |
|---|---|
| Use a breadcrumb when the hierarchy has two or more levels | Add one to a single-level site |
| Leave the current page as an `<ads-breadcrumb-item>` without `href` | Make the current page a clickable link |
| Keep separators decorative (`aria-hidden="true"`) — the component does this | Put separator characters in item labels or screen reader output |
| Let the overflow button collapse long trails | Let the breadcrumb wrap to multiple lines |
| Pair it with a subheader or page title for full wayfinding | Use the breadcrumb as the only navigation aid — it complements the header |
