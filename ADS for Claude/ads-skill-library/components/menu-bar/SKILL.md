---
name: menu-bar
description: "ADS Menu Bar (<ads-menu-bar>): variants, API, tokens, behaviour, and accessibility. Use when building a menu bar — navigation inside a content area or panel (section navigation directly under the header is `subheader`)."
---

# ADS Menu Bar

This skill covers the ADS Menu Bar component (`&lt;ads-menu-bar&gt;`). It depends on the ADS Foundation — all token values, spacing, and accessibility rules defined there apply here.

---

## 1. Overview

The Menu Bar is a persistent horizontal navigation container, 48px tall, that holds text or icon-only menu items. It sits inside a content area or panel — never directly under the header — and provides quick access to sections via text labels, icons, or both. Two style variants are available: Brand and Inverse. Each variant has four item states: rested, hover, focus, and selected. The Hub has no Neutral variant — it was removed, and `variant="neutral"` (or any unknown value) renders as Brand.

ADS Hub page: `Components/menu-bar.html` (Hub only — not shipped with this plugin).

---

## 2. When to Use / When Not to Use

| Use | When |
|---|---|
| Navigation inside a content area or panel | Always-visible links for the parts of that area users visit most |
| 3–7 navigation items | Enough for a horizontal bar without overflow |
| Top of a content area or panel | Sets up the hierarchy within that area |
| Persistent context indicator | Selected state constantly shows current location |

| Do Not Use | Use Instead |
|---|---|
| Section navigation directly under the header | Subheader (`subheader`) |
| 8+ navigation items | Side nav, Dropdown, or nested nav |
| In-page tab switching (same URL) | Tab component |
| Contextual per-record actions | Dropdown or action bar |
| Secondary utility actions only | Toolbar or icon button row |

---

## 3. Anatomy

### Container parts

| Part | Required? | Notes |
|---|---|---|
| Container | Yes | 48px tall bar; variant bg and 1px border; square corners; `part="container"` |
| Leading slot | No | 24×32px; for logo/icon; auto-collapses when empty |
| Items slot (default) | Yes | Flex row of `[data-menu-bar-item]` elements; gap: 8px |
| Trailing slot | No | 32×32px; for utility icons; auto-collapses when empty |
| Accent bar | No | 2px bottom strip; enabled via `accent` attribute; colour by variant |

### Item parts

| Part | Required? | Notes |
|---|---|---|
| Label | Yes (or icon) | 14px Regular; `--header-navlink-label-font-size/weight` |
| Border | Yes (always rendered) | 1px solid; transparent at rest and on hover; variant colour on selected |
| Background | Yes (always rendered) | transparent at rest and on hover; filled on selected |
| Icon | No | 24×24px; use `.mb-item--icon-only` + `aria-label` for icon-only items |

---

## 4. Variants

Two variants × four states each:

| Variant | State | Background | Border | Text |
|---|---|---|---|---|
| Brand | Rested | transparent | transparent | black |
| Brand | Hover | transparent | transparent | black |
| Brand | Focus | transparent | transparent | black + ADS focus ring |
| Brand | Selected | #000000 (black) | #000000 | white |
| Inverse | Rested | transparent | transparent | white |
| Inverse | Hover | transparent | transparent | white |
| Inverse | Focus | transparent | transparent | white + ADS focus ring |
| Inverse | Selected | #FFFFFF (white) | #FFFFFF | black |

Light-mode values shown. In dark mode, Brand flips: rested text is white and the selected item is white fill + white border with black text. Inverse is the same in both modes.

Container backgrounds:

| Variant | Light | Dark |
|---|---|---|
| Brand | white | neutral-500 (#202020) |
| Inverse | black | black |

Accent bar colours: Brand = purple (#A100FF) · Inverse = purple (same as Brand). Both use `--menubar-accent-color-brand`.

---

## 5. Props / API

**Web component tag:** `&lt;ads-menu-bar&gt;`

**Attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `variant` | `"brand" \| "inverse"` | `"brand"` | Container bg, border, accent colour, and text colour context |
| `accent` | boolean (presence) | absent | Shows 2px bottom accent bar when present |
| `label` | string | `"Main navigation"` | `aria-label` for the nav landmark |

**Slots:**

| Slot | Required? | Description |
|---|---|---|
| `leading` | No | Logo/icon area, 24×32px |
| (default) | Yes | Menu items — `<a href>` or `<button>` elements with `[data-menu-bar-item]` (add `tabindex="0"` only to an element that isn't focusable on its own) |
| `trailing` | No | Utility actions, 32×32px |

**Shadow parts:**

| Part | Description |
|---|---|
| `container` | The `.mb-container` div — override via `::part(container)` |

**Public methods:**

| Method | Description |
|---|---|
| `selectItem(element)` | Sets `aria-current="page"` on element, clears all others. Pass `null` to clear all. |

**Events (bubble: true, composed: true):**

| Event | Detail | When |
|---|---|---|
| `ads-select` | `{ item: HTMLElement, value: string }` | Item activated by click or Enter/Space |

**Keyboard:**

| Key | Behaviour |
|---|---|
| → | Next item (wraps) |
| ← | Previous item (wraps) |
| Enter / Space | Activate focused item |
| Tab | Next item — every item is its own tab stop (the kit doesn't use roving tabindex); Tab after the last item leaves the bar |

---

## 6. Token Mapping

All tokens are defined in `spec-tokens.css`. Size tokens resolve to px lengths (e.g. `--spacing-8` = `8px`), so use them directly — no `calc(* 1px)` wrapper.

| Token | Light | Dark | Role |
|---|---|---|---|
| `--menubar-container-height` | `var(--spacing-48)` = 48 | same | Container height |
| `--menubar-container-padding-top/right/bottom/left` | `var(--global-gap-1xs)` = 8 | same | Container padding |
| `--menubar-container-border-width` | `var(--global-border-width-xs)` = 1 | same | Container border thickness |
| `--menubar-container-corners` | `var(--global-corners-square)` = 0 | same | Corner radius (square) |
| `--menubar-container-background-brand` | `var(--global-background-surface-primary)` = #FFFFFF | `var(--global-background-surface-secondary)` = #202020 | Brand container bg |
| `--menubar-container-background-inverse` | #000000 | #000000 | Inverse container bg |
| `--menubar-container-border-color-brand` | `var(--global-border-color-200)` = #CFCFCF | #555555 | Brand container border |
| `--menubar-container-border-color-inverse` | `var(--global-border-color-500)` = #202020 | #F1F1EF | Inverse container border |
| `--menubar-item-height` | `var(--spacing-32)` = 32 | same | Item height |
| `--menubar-item-padding-top/bottom` | `var(--global-gap-2xs)` = 4 | same | Item vertical padding |
| `--menubar-item-padding-right/left` | `var(--global-gap-1xs)` = 8 | same | Item horizontal padding |
| `--menubar-item-border-width` | `var(--global-border-width-xs)` = 1 | same | Item border thickness |
| `--menubar-item-corners` | `var(--global-corners-square)` = 0 | same | Item corner radius |
| `--menubar-gap` | `var(--global-gap-1xs)` = 8 | same | Gap between items |
| `--menubar-item-background-brand-rested` | transparent | same | Brand item bg at rest |
| `--menubar-item-background-brand-hover` | transparent | same | Brand item bg on hover |
| `--menubar-item-background-brand-selected` | #000000 | #FFFFFF | Brand item bg when selected |
| `--menubar-item-background-inverse-rested` | transparent | same | Inverse item bg at rest |
| `--menubar-item-background-inverse-hover` | transparent | same | Inverse item bg on hover |
| `--menubar-item-background-inverse-selected` | #FFFFFF | same | Inverse item bg when selected |
| `--menubar-item-border-color-brand-rested` | transparent | same | Brand item border at rest |
| `--menubar-item-border-color-brand-hover` | transparent | same | Brand item border on hover |
| `--menubar-item-border-color-brand-selected` | #000000 | #FFFFFF | Brand item border when selected |
| `--menubar-item-border-color-inverse-rested` | transparent | same | Inverse item border at rest |
| `--menubar-item-border-color-inverse-hover` | transparent | same | Inverse item border on hover |
| `--menubar-item-border-color-inverse-selected` | #FFFFFF | same | Inverse item border when selected |
| `--menubar-item-text-color-brand-selected` | #FFFFFF | #000000 | Brand item text when selected |
| `--menubar-item-text-color-inverse-selected` | #000000 | same | Inverse item text when selected |
| `--menubar-accent-width` | `var(--global-border-width-sm)` = 2px | same | Accent bar height |
| `--menubar-accent-color-brand` | `var(--global-actioncolor-primary-rested)` = #A100FF | same | Brand + Inverse accent colour |
| `--menubar-item-icon-width` | `var(--global-icon-width-md)` = 24 | same | Icon-only icon width |
| `--menubar-item-icon-height` | `var(--global-icon-height-md)` = 24 | same | Icon-only icon height |
| `--header-navlink-label-font-size` | 14 | same | Item label font size |
| `--header-navlink-label-font-weight` | 400 | same | Item label font weight |
| `--header-navlink-label-letter-spacing` | 0 | same | Item label letter spacing |
| `--header-navlink-label-color-brand-rested` | black (adapts to white in dark) | white | Brand item text |
| `--header-navlink-label-color-inverse-rested` | #ffffff | same | Inverse item text (always white) |

---

## 7. Behavior &amp; Interactions

- **Selection:** clicking or pressing Enter/Space on an item calls `selectItem()` and fires `ads-select`. The selected state persists until another item is activated or `selectItem(null)` is called. The kit draws the selected fill and border as one shape behind the items that slides to the new item (medium motion; instant with reduced motion).
- **Keyboard focus:** every item is in the tab order, so Tab and Shift+Tab step through the items one by one, then leave the bar. ←/→ also move between items (wrapping). The kit doesn't use roving tabindex.
- **Accent bar:** appears as a 2px horizontal strip flush with the bottom edge of the container, full width. Controlled by the `accent` boolean attribute.
- **Leading/trailing slots:** auto-collapse (display:none) when nothing is slotted, introducing no layout gap.
- **Variant switching:** changing the `variant` attribute re-renders the shadow DOM. Light DOM items are preserved — no re-slotting needed.
- **Dark mode:** the container bg/border switches automatically when `data-theme="dark"` is set on any ancestor. CSS custom properties cascade through shadow boundaries.
- **Event value:** `ads-select` detail.value = `item.dataset.value` if set, else `item.textContent.trim()`.

> **Known issue — Enter doesn't follow links (Hub component).** The kit cancels Enter
> and Space on a focused item (`preventDefault`) so it can select it. A mouse click on
> an `<a href>` item still navigates, but a keyboard user pressing Enter only selects
> it. If items navigate, do the navigation in the `ads-select` handler:
> `bar.addEventListener('ads-select', e => { const a = e.detail.item; if (a.href) location.href = a.href; });`
> Logged in `HUB-REVIEW.md`.

---

## 8. Accessibility

- The host element (`&lt;ads-menu-bar&gt;`) carries `role="navigation"` and `aria-label` — it is a proper ARIA nav landmark.
- When multiple menu bars appear on the same page, use distinct `label` attributes so screen-reader users can distinguish them.
- Use `aria-current="page"` on the active item. `selectItem()` manages this automatically. It is the standard ARIA attribute for indicating the current page within a set of navigation links.
- Each item must be focusable — use `<a href>` or `<button>`, or add `tabindex="0"`. Every item is a separate tab stop (no roving tabindex).
- Icon-only items must have an `aria-label` or equivalent text alternative. The icon SVG should be `aria-hidden="true"`.
- The ADS focus ring (inset 2px white + 4px purple) is applied via `box-shadow` in the page CSS on `:focus-visible`. Do not suppress focus rings.

### 8.1 Item styling — page CSS

The items are light-DOM elements, so the kit doesn't style them. It draws only the container, the accent bar and the sliding selected shape. Every page that uses the menu bar adds item CSS like this, built from the `--menubar-*` and `--header-navlink-*` tokens (§6):

```css
ads-menu-bar .mb-item {
  display: inline-flex;
  align-items: center;
  height: var(--menubar-item-height);
  padding: var(--menubar-item-padding-top) var(--menubar-item-padding-right)
           var(--menubar-item-padding-bottom) var(--menubar-item-padding-left);
  border: var(--menubar-item-border-width) solid transparent;
  font-family: var(--font-brand);
  font-size: var(--header-navlink-label-font-size);
  font-weight: var(--header-navlink-label-font-weight);
  letter-spacing: var(--header-navlink-label-letter-spacing);
  color: var(--header-navlink-label-color-brand-rested);
  text-decoration: none;
  background: none;
  transition: color var(--duration-fast) var(--easing-standard);
}
ads-menu-bar[variant="inverse"] .mb-item { color: var(--header-navlink-label-color-inverse-rested); }

/* Selected text colour — the kit's shape draws the fill and border behind it */
ads-menu-bar .mb-item[aria-current="page"] { color: var(--menubar-item-text-color-brand-selected); }
ads-menu-bar[variant="inverse"] .mb-item[aria-current="page"] { color: var(--menubar-item-text-color-inverse-selected); }

/* Icon-only items */
ads-menu-bar .mb-item--icon-only { width: var(--menubar-item-height); justify-content: center; padding: 0; }
ads-menu-bar .mb-item--icon-only svg { width: var(--menubar-item-icon-width); height: var(--menubar-item-icon-height); }
```

Hover has no visual change in either variant (§4). Add the focus ring above on `.mb-item:focus-visible`.
- The component fires `ads-select` with `composed: true` so it crosses shadow boundaries — parent components can listen without special configuration.

---

## 9. Content Rules

- Item labels: 1–2 words maximum; sentence case; no punctuation.
- Icon-only items: always pair the icon with an `aria-label` describing the destination or action.
- Avoid mixing text items and icon-only items in the same bar unless space is severely constrained; add tooltips on icon-only items.
- Do not use the menu bar for actions (Save, Delete, Submit) — it is for navigation only.
- The `label` attribute (nav aria-label) should describe the navigation purpose, not the page section: "Main navigation", "Product navigation", "Section navigation".

---

## 10. Guardrails

| DO | DON'T |
|---|---|
| Mark items with `[data-menu-bar-item]` | Expect keyboard nav to work without `[data-menu-bar-item]` |
| Make each item focusable (`<a href>`, `<button>` or `tabindex="0"`) | Leave items out of the tab order |
| Set `aria-current="page"` on the active item (via `selectItem` or directly) | Forget to update `aria-current` on route changes |
| Use `.mb-item--icon-only` with `aria-label` for icon-only items | Use icon-only items without a text alternative |
| Load `ads-spec-menu-bar.js` before any `&lt;ads-menu-bar&gt;` elements render | Defer the script after first paint — items may be momentarily unstyled |
| Use Brand as the default variant | Invent new colour combinations outside the two defined variants |
| Match the variant to the surface colour | Place Inverse on a light surface or Brand on a black surface |
| Keep item count to 3–7 | Add 8+ items — use side nav or nested dropdown instead |
| Use the `accent` attribute to reinforce the nav on brand surfaces | Add an accent bar in contexts where it visually conflicts with adjacent content |
