---
name: scrollbar
description: "ADS Scrollbar component: styling, tokens, and behaviour for custom scrollbars. Use when a scrollable panel, list, or dropdown needs an ADS-styled scrollbar."
---

# ADS Scrollbar

This skill covers the ADS Scrollbar component. It depends on `foundation` — all token values, radius rules, spacing, motion, and accessibility rules defined there apply here.

> Always run the **Pre-build Checklist** from `foundation` before finalising any Scrollbar instance.

---

## 1. Scrollbar

### 1.1 Overview

The ADS Scrollbar is a custom-styled scroll container for use across all Accenture products. It wraps any content block and provides an 8 px-wide, ADS-compliant scrollbar in place of the browser default — within the component's viewport only. It does **not** replace the standard browser scrollbar on the page itself.

Two variants (brand/neutral), three thumb sizes (sm/md/lg), and full dark-mode token support are built in.

ADS Hub page: `Components/Scrollbar.html` (Hub only — not shipped with this plugin).
Web component: `ads-spec-scrollbar.js` (canonical: `Web Components/scrollbar.component.js`).

---

### 1.2 When to Use

| Situation | Rationale |
|---|---|
| Inner scrollable panels | A side panel, card body, or dialog content area that overflows its bounds |
| Data tables with fixed viewport | Keep headers visible while body rows scroll |
| Code or log viewers | Fixed-height containers showing long output |
| Chat or feed lists | Scrollable message history within a bounded area |

---

### 1.3 When Not to Use

- **Page-level scroll** — do not wrap the entire page; the browser's native scrollbar handles page scroll.
- **Brief content** — only add a scroll container when content reliably overflows the viewport.
- **Replaced by a drawer or modal** — if content can be shown in a Drawer or Modal, prefer those over a tall scroll container.

---

### 1.4 Anatomy

```
[ ① Track ] [ ② Thumb ]
```

| Part | Notes |
|---|---|
| Track | The scrollbar rail. 8 px wide. Background: `--scrollbar-background` (neutral-200 light / neutral-400 dark). Corners always `border-radius: 0` (hardcoded — not token-driven). |
| Thumb | The draggable handle. Sits on the track. Three states: rested, hover, active/selected. Min-height controlled by `size` attribute. |

---

### 1.5 Variants

| Variant | Rested thumb (light) | Rested thumb (dark) | Use case |
|---|---|---|---|
| `brand` | `--color-brand-core-300` (ADS purple) | Same | Primary interaction, branded containers |
| `neutral` | `--color-neutral-400` (medium gray) | `--color-neutral-200` (light gray) | Secondary containers, data tables, neutral surfaces |

---

### 1.6 Sizes (thumb min-height)

| Size | Min-height | Use case |
|---|---|---|
| `sm` | 16 px | Very large content — thumb stays visible even at the extremes |
| `md` | 48 px | Default — balanced for most use cases |
| `lg` | 160 px | Small content areas where the thumb should dominate the track |

---

### 1.7 Props / API (web component)

**Attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `variant` | `"brand"\|"neutral"` | `"brand"` | Color family for the scrollbar thumb |
| `size` | `"sm"\|"md"\|"lg"` | `"md"` | Minimum height of the thumb |

**Slots:**

| Slot | Description |
|---|---|
| *(default)* | The scrollable content. May be any HTML element(s). |

**No events.** The component is a passive scroll container — it fires no custom events.

---

### 1.8 Behavior & Interactions

- `overflow: auto` — scrollbars appear only when content overflows the host element's dimensions.
- Both vertical and horizontal scroll are supported simultaneously.
- The host element's height must be set by the consumer (`style="height: 200px;"` or a CSS class). The internal container fills `100%` of that height.
- Thumb states: rested → hover (cursor enters the thumb) → active (mousedown on thumb).

**Dark mode** (`data-theme="dark"` on any ancestor):

| Token | Light | Dark |
|---|---|---|
| Track | `--color-neutral-200` | `--color-neutral-500` |
| Brand rested | `--color-brand-core-300` | Same |
| Brand hover/active | `--color-brand-core-400` | `--color-brand-core-200` |
| Neutral rested | `--color-neutral-400` | `--color-neutral-200` |
| Neutral hover/active | `--color-neutral-500` | `--color-neutral-100` |

**Keyboard and screen readers:** the kit's inner scroll container has no `tabindex`, role or name. If the content has no focusable element of its own (a link, button or field), keyboard users may have no way to scroll it (WCAG 2.1.1). Wrap the content in one focusable, named region — the arrow keys then scroll the panel:

```html
<ads-scrollbar variant="neutral" style="height: 200px;">
  <div tabindex="0" role="region" aria-label="Release notes">
    …long content…
  </div>
</ads-scrollbar>
```

Give the region a visible focus ring (`accessibility` §5). Skip the wrapper when the content already has focusable elements.

---

### 1.9 Token Cheat-sheet

All `--scrollbar-slider-*` sizing tokens are px lengths — use them directly with `var()`.

```css
/* Track */
background: var(--scrollbar-background);               /* neutral-200 light / neutral-500 dark */

/* Scrollbar rail dimensions */
width:  var(--scrollbar-slider-width, 8px);  /* = 8px */
height: var(--scrollbar-slider-width, 8px);  /* horizontal axis */
border-radius: 0;  /* always square — hardcoded, not token-driven */

/* Thumb — brand variant */
background: var(--scrollbar-slider-background-brand-rested);
background: var(--scrollbar-slider-background-brand-hover);    /* on :hover */
background: var(--scrollbar-slider-background-brand-selected); /* on :active */

/* Thumb — neutral variant */
background: var(--scrollbar-slider-background-neutral-rested);
background: var(--scrollbar-slider-background-neutral-hover);
background: var(--scrollbar-slider-background-neutral-selected);

/* Thumb min-height */
min-height: var(--scrollbar-slider-height-sm, 16px);   /* = 16px */
min-height: var(--scrollbar-slider-height-md, 48px);   /* = 48px */
min-height: var(--scrollbar-slider-height-lg, 160px);  /* = 160px */
```

---

### 1.10 Browser Support

| Browser | Scrollbar styling method | Hover/active states |
|---|---|---|
| Chrome / Edge | `::-webkit-scrollbar` pseudo-elements | Yes — full state support |
| Safari | `::-webkit-scrollbar` pseudo-elements | Yes — full state support |
| Firefox | `scrollbar-color` + `scrollbar-width` | No — rested color only |

---

### 1.11 Constraints & Guardrails

| Do | Don't |
|---|---|
| Set a fixed height on `<ads-scrollbar>` from outside | Leave height undefined — the component cannot infer a scrollable height |
| Use `overflow: auto` behaviour — scrollbars appear only when needed | Force permanent scrollbars with `overflow: scroll` |
| Use `brand` for primary/branded panels | Use `neutral` in brand-colored surfaces (low contrast) |
| Use `lg` size for small content-to-viewport ratios | Use `lg` on very tall containers — the thumb will fill most of the track |
