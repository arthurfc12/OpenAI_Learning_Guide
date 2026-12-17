---
name: dropdown
description: "ADS Dropdown (<ads-dropdown>) web component: the floating options panel — placement, width, scrollbar, keyboard behaviour, and tokens. Use when building a dropdown panel or menu list, or any control that opens one."
---

# ADS Dropdown

This skill covers the ADS Dropdown component (`&lt;ads-dropdown&gt;`). It depends on `foundation` — all token values, spacing, and accessibility rules defined there apply here.

---

## 1. Dropdown

### 1.1 Overview

The Dropdown is a compact control that reveals a vertical list of related options when a trigger element is selected. It conserves space by grouping secondary or less-frequent actions into a single, off-canvas panel — keeping the interface clean and focused.

ADS Hub page: `Components/Dropdown.html` (Hub only — not shipped with this plugin).

---

### 1.2 When to Use

| Scenario | Rationale |
|---|---|
| Four or more related secondary actions | Avoids cluttering the primary UI with rarely-used options |
| Mutually exclusive filter options | "Sort by", "Filter by" — one selection replaces another |
| Compact toolbars, headers, table rows | Limited real estate requires collapsible controls |
| Contextual actions per row or item | "⋯" or gear-icon menus scoped to a specific data object |

---

### 1.3 When Not to Use

- **Primary navigation** — use a header or menu bar instead; critical links must always be visible.
- **Single action** — a single option doesn't need a dropdown; use a Button.
- **Sequential steps** — a wizard or stepper is more appropriate than a flat list.
- **Detailed content** — if each choice requires a paragraph or image, use a Modal, Popover, or dedicated settings page.

---

### 1.4 Anatomy: Dropdown (panel)

```
┌──────────────────────────────┐  ← ① Search bar (optional)
│  🔍  Search                  │
├──────────────────────────────┤  ← ② Item list (slotted content)
│  Selection 1                 │
│  Selection 2                 │
│  Selection 3                 │
├──────────────────────────────┤
│  [ Button ]                  │  ← ③ Footer button (optional)
└──────────────────────────────┘
     ↑ shadow-md elevation
```

| Part | Required? | Notes |
|---|---|---|
| Search bar | No | 64px container at top of panel; contains a search-style text input |
| Item list | Yes | One or more `[data-dropdown-item]` elements in the default slot |
| Footer button | No | 16px padded area at the bottom; typically a secondary or ghost button |

---

### 1.5 Anatomy: Dropdown item

```
┌────────────────────────────────────────────────┐
│  ☐   🔷   Label text                    ›      │
│  ①   ②    ③                             ④      │
└────────────────────────────────────────────────┘
   48px min-height (32px at size="sm"), 16px H padding, 8px gap, left-aligned
```

| Part | Required? | Notes |
|---|---|---|
| Checkbox | No | `data-dropdown-item` child; 24×24px |
| Leading icon | No | 20×20px icon before the label |
| Label | Yes | Body/MD/Regular; 16px; full available width |
| Trailing icon | No | 20×20px icon after the label (e.g. chevron for sub-menus) |

---

### 1.6 Props / API

**Web component tag:** `&lt;ads-dropdown&gt;`

| Attribute | Type | Default | Description |
|---|---|---|---|
| `open` | boolean | — | Forces the panel permanently visible. Used for anatomy diagrams; `hide()` is a no-op while set. |
| `width` | number | `240` | Panel width in px. Overridden at ≤ 768px — panel expands to fill its containing block on mobile regardless of this value (see the Known discrepancy in §1.15). |
| `size` | `"md"` \| `"sm"` | `"md"` | Item size. MD: 48px min-height rows, UI Text MD (16px). SM: 32px rows, UI Text SM (14px) — for dense UI such as toolbars and editors. |
| `placement` | `"bottom"` \| `"bottom-end"` \| `"top"` \| `"top-end"` | `"bottom"` | Which side of the trigger the panel opens on, and horizontal alignment. `"bottom"` / `"top"` left-align the panel's left edge to the trigger's left edge. `"bottom-end"` / `"top-end"` right-align the panel's right edge to the trigger's right edge — required when the trigger sits at the far right of a container (e.g. header avatar) to prevent viewport overflow. |

**Slots:**

| Slot | Required? | Description |
|---|---|---|
| `trigger` | Yes | Any focusable element — button, icon button, etc. Receives `aria-haspopup`, `aria-expanded`, `aria-controls` automatically. |
| (default) | Yes | Panel content. Mark navigable items with `data-dropdown-item` for ↑/↓ keyboard navigation. |

**Shadow parts:**

| Part | Description |
|---|---|
| `panel` | The panel container. Override with `::part(panel)` to adjust position, width, or z-index in demo page CSS. |

**Public methods:**

| Method | Description |
|---|---|
| `show()` | Open the panel programmatically. |
| `hide()` | Close the panel. No-op when `open` attribute is set. |
| `toggle()` | Toggle open/close. |

**Events (bubble: true, composed: true):**

| Event | Detail | When |
|---|---|---|
| `ads-open` | `{}` | Panel opens |
| `ads-close` | `{}` | Panel closes |
| `ads-select` | `{ item: HTMLElement, value: string \| null }` | A `[data-dropdown-item]` is activated via click or Enter |

---

### 1.7 Keyboard Interactions

| Key | Behaviour |
|---|---|
| `Enter` / `Space` | Open the panel (on trigger) |
| `↓` | First press: move focus to item 1. Subsequent: move down one item. Wraps to first. |
| `↑` | Move focus up one item. Wraps to last. |
| `Enter` | Activate the focused item (fires `ads-select`) |
| `Escape` | Close the panel; return focus to trigger |
| `Tab` | Close the panel; move focus to next focusable element in page |

**Open state:** Items open in rested state — focus stays on the trigger when the panel appears. The first `↓` keypress moves focus to item 1. No item is pre-focused or pre-selected on open.

---

### 1.8 Item Markup Pattern

Items must carry `data-dropdown-item` for keyboard navigation and `role="option"` for ARIA semantics. `tabindex="-1"` keeps them out of the page tab order but reachable via JS `.focus()`.

**Default item behaviour (applied by `::slotted` in the component):**
- `min-height: var(--utilitydropdown-item-height)` (48px; 32px at `size="sm"`) — grows for multi-line content; no fixed height
- `align-items: flex-start` — left-aligned by default; content starts at top-left
- `text-align` is not set — inherits from the page (left by default)

**Scrollbar:** `ads-scrollbar` is rendered inside the component's shadow DOM panel. `ads-spec-scrollbar.js` must be loaded before `ads-spec-dropdown.js`. The `_setScrollbarHeight()` method measures real `offsetHeight` on open, so it adapts automatically when items are taller than 48px (e.g. described items). The panel caps at 320px (~7 items) before scrolling activates.

```html
&lt;ads-dropdown&gt;
  &lt;button slot="trigger" type="button"&gt;Options&lt;/button&gt;

  &lt;!-- Basic item --&gt;
  &lt;div data-dropdown-item role="option" tabindex="-1"&gt;Selection 1&lt;/div&gt;

  &lt;!-- Item with leading icon --&gt;
  &lt;div data-dropdown-item role="option" tabindex="-1" class="dd-item"&gt;
    &lt;svg class="dd-item__icon" aria-hidden="true"&gt;&lt;!-- icon --&gt;&lt;/svg&gt;
    Selection 2
  &lt;/div&gt;

  &lt;!-- Inactive/disabled item --&gt;
  &lt;div data-dropdown-item role="option" aria-disabled="true"
       class="dd-item dd-item--inactive" tabindex="-1"&gt;
    Unavailable option
  &lt;/div&gt;
&lt;/ads-dropdown&gt;
```

---

### 1.9 Described Item Variation

Use the `.dd-item--described` modifier when an item needs a secondary description line below the label — for example, navigation items with a brief explanatory subtitle.

**CSS required in the consuming page:**

```css
/* Base .dd-item already sets min-height: 48px, align-items: flex-start, and
   left-aligned text. .dd-item--described only needs to switch the flex axis.   */
.dd-item--described {
  flex-direction:  column;
  justify-content: center;
  gap:             2px;
}

/* Label — regular weight, wrapping (overrides base .dd-item__label truncation) */
.dd-item--described .dd-item__label {
  font-weight:   var(--font-weight-regular);
  white-space:   normal;
  overflow:      visible;
  text-overflow: unset;
}

/* Description line — SM UI Text, tertiary body color */
.dd-item__desc {
  font-size:      var(--typeramp-uitext-sm-font-size);
  line-height:    var(--typeramp-uitext-sm-line-height);
  letter-spacing: var(--typeramp-uitext-sm-letter-spacing);
  color:          var(--global-text-body-color-tertiary);
}

/* Panels containing described items auto-expand to 400px minimum */
ads-dropdown:has(.dd-item--described)::part(panel) {
  min-width: 400px;
}
```

**Token values for the description text:**

| Token | Resolved value | Role |
|---|---|---|
| `--typeramp-uitext-sm-font-size` | 14px | Font size |
| `--typeramp-uitext-sm-line-height` | 16px | Line height |
| `--typeramp-uitext-sm-letter-spacing` | 0px | Letter spacing |
| `--global-text-body-color-tertiary` | `var(--color-neutral-400)` = #555555 | Tertiary body color |

**HTML pattern:**

```html
&lt;ads-dropdown width="280"&gt;
  &lt;ads-button slot="trigger" palette="neutral" variant="secondary" label="Navigate"&gt;&lt;/ads-button&gt;

  &lt;div class="dd-item dd-item--described" data-dropdown-item role="option" tabindex="-1"&gt;
    &lt;span class="dd-item__label"&gt;Financial Scorecard&lt;/span&gt;
    &lt;span class="dd-item__desc"&gt;Enterprise-wide KPI overview&lt;/span&gt;
  &lt;/div&gt;

  &lt;div class="dd-item dd-item--described" data-dropdown-item role="option" tabindex="-1"&gt;
    &lt;span class="dd-item__label"&gt;Executive Summary&lt;/span&gt;
    &lt;span class="dd-item__desc"&gt;Q2 FY25 AI-powered snapshot&lt;/span&gt;
  &lt;/div&gt;

  &lt;!-- Inactive described item --&gt;
  &lt;div class="dd-item dd-item--described dd-item--inactive" data-dropdown-item role="option" aria-disabled="true" tabindex="-1"&gt;
    &lt;span class="dd-item__label"&gt;Board Package&lt;/span&gt;
    &lt;span class="dd-item__desc"&gt;Quarterly board reporting materials&lt;/span&gt;
  &lt;/div&gt;
&lt;/ads-dropdown&gt;
```

**Notes:**
- The `ads-dropdown:has(.dd-item--described)::part(panel)` rule automatically expands panels to 400px whenever described items are present — no `width` attribute needed.
- The `.dd-item--inactive` modifier is composable: add it alongside `.dd-item--described` to produce a muted, non-interactive described item.
- The `ads-button` shown above as the trigger is the preferred pattern. The `slot="trigger"` accepts any focusable element.

---

### 1.10 Group Headings

Group headings are not navigable items — they don't carry `data-dropdown-item`. Style them with `.dd-group-heading` in the consuming page's CSS.

```html
&lt;div class="dd-group-heading"&gt;Category A&lt;/div&gt;
&lt;div data-dropdown-item role="option" tabindex="-1"&gt;Item 1&lt;/div&gt;
&lt;div data-dropdown-item role="option" tabindex="-1"&gt;Item 2&lt;/div&gt;
```

---

### 1.11 Dark Mode

Token values automatically switch when `data-theme="dark"` is on the element or any ancestor. No code change needed.

```html
&lt;div data-theme="dark"&gt;
  &lt;ads-dropdown&gt;...&lt;/ads-dropdown&gt;
&lt;/div&gt;
```

Light panel background: `var(--color-neutral-white)` (#ffffff).
Dark panel background: `var(--color-neutral-500)` (#202020).

---

### 1.12 Accessibility

```
□ <ads-dropdown> trigger slot receives aria-haspopup="listbox" automatically
□ aria-expanded="true/false" on trigger reflects open/close state
□ aria-controls links trigger to panel ID
□ panel has role="listbox"
□ items carry role="option" (consumer responsibility)
□ items carry tabindex="-1" so JS .focus() works without adding to page tab order
□ ↑ / ↓ arrow key navigation within the panel
□ Escape closes panel and returns focus to trigger
□ Click-outside closes panel (capture-phase listener, using composedPath() for shadow DOM correctness)
□ Inactive items use aria-disabled="true" instead of disabled attribute
```

---

### 1.13 Token Mapping

| Token | Light | Dark | Role |
|---|---|---|---|
| `--utilitydropdown-container-background-rested` | `var(--color-neutral-white)` | `var(--color-neutral-500)` | Panel and item background |
| `--utilitydropdown-container-background-hover` | `var(--color-neutral-100)` | `var(--color-neutral-500)` | Item background on hover/focus |
| `--utilitydropdown-container-border-rested` | `var(--color-transparent)` | `var(--color-neutral-500)` | Panel border (transparent in light) |
| `--utilitydropdown-item-height` | `var(--spacing-48)` = 48px | same | Item `min-height` (MD) — a minimum, so items can grow beyond one row |
| `--utilitydropdown-item-height-sm` | `var(--spacing-32)` = 32px | same | Item `min-height` at `size="sm"` |
| `--utilitydropdown-item-padding-left` | `var(--spacing-16)` = 16 | same | Item left padding |
| `--utilitydropdown-item-padding-right` | `var(--spacing-16)` = 16 | same | Item right padding |
| `--utilitydropdown-item-padding-top` | `var(--spacing-8)` = 8 | same | Item top padding |
| `--utilitydropdown-item-padding-bottom` | `var(--spacing-8)` = 8 | same | Item bottom padding |
| `--utilitydropdown-item-gap` | `var(--global-gap-1xs)` = 8px | same | Gap between icon and label |
| `--utilitydropdown-item-text-rested` | `var(--color-neutral-500)` | `var(--color-neutral-white)` | Item text at rest |
| `--utilitydropdown-item-text-hover` | `var(--color-neutral-400)` | `var(--color-neutral-100)` | Item text on hover/focus |
| `--utilitydropdown-secondarytext` | `var(--color-neutral-400)` | `var(--color-neutral-200)` | Inactive/secondary item text |
| `--utilitydropdown-item-border-width` | `var(--spacing-0)` = 0 | same | Item left accent border width |
| `--utilitydropdown-corners` | `var(--global-corners-square)` = 0 | same | Panel border radius |
| `--utilitydropdown-item-corners` | `var(--global-corners-rounded)` | same | Item border radius (if needed) |

**Focus and selected state (not tokens — rendered via `box-shadow`):**

Any focused item (mouse-opened or keyboard) takes the hover colours. Keyboard focus (`:focus-visible`) adds an **inset** Focus Block: `--focusblock-glow-inset` + a 2px white inner ring (`--focusblock-outline-inner-*`) + a brand outer ring (`--focusblock-outline-outer-*`), all drawn inside the item so the panel never clips them. A selected item (`aria-selected="true"`) gets a separate 1px inset ring: `box-shadow: inset 0 0 0 var(--border-xs, 1px) var(--color-brand-400, #7500C0)`. Add `aria-selected="true"` to the active item when building single-select dropdowns.

**Shadow-md elevation tokens (panel):**

| Token | Value | Role |
|---|---|---|
| `--global-shadows-md-a-x` | `0` | Shadow A horizontal offset |
| `--global-shadows-md-a-y` | `4` | Shadow A vertical offset |
| `--global-shadows-md-a-blur` | `8` | Shadow A blur radius |
| `--global-shadows-md-a-spread` | `3` | Shadow A spread |
| `--global-shadows-md-a-color` | `rgba(0,0,0,0.15)` | Shadow A color |
| `--global-shadows-md-b-x` | `0` | Shadow B horizontal offset |
| `--global-shadows-md-b-y` | `1` | Shadow B vertical offset |
| `--global-shadows-md-b-blur` | `3` | Shadow B blur radius |
| `--global-shadows-md-b-spread` | `0` | Shadow B spread |
| `--global-shadows-md-b-color` | `rgba(0,0,0,0.30)` | Shadow B color |

---

### 1.14 Implementation Notes

**Loading:**

```html
&lt;script src="ads-spec-dropdown.js"&gt;&lt;/script&gt;
```

**Basic usage:**

```html
&lt;ads-dropdown&gt;
  &lt;button slot="trigger" type="button"&gt;Open dropdown&lt;/button&gt;
  &lt;div data-dropdown-item role="option" tabindex="-1"&gt;Selection 1&lt;/div&gt;
  &lt;div data-dropdown-item role="option" tabindex="-1"&gt;Selection 2&lt;/div&gt;
  &lt;div data-dropdown-item role="option" tabindex="-1"&gt;Selection 3&lt;/div&gt;
&lt;/ads-dropdown&gt;
```

**Listen for selection:**

```javascript
document.querySelector('ads-dropdown').addEventListener('ads-select', (e) => {
  console.log('Selected:', e.detail.value, e.detail.item);
});
```

**Forced open (anatomy / docs):**

```html
&lt;!-- Panel permanently visible — used in documentation anatomy diagrams --&gt;
&lt;ads-dropdown open&gt;
  &lt;button slot="trigger" tabindex="-1" aria-hidden="true"&gt;Trigger&lt;/button&gt;
  &lt;div data-dropdown-item role="option" tabindex="-1"&gt;Selection 1&lt;/div&gt;
  &lt;div data-dropdown-item role="option" tabindex="-1"&gt;Selection 2&lt;/div&gt;
&lt;/ads-dropdown&gt;
```

---

### 1.15 Constraints and Guardrails

| ✅ DO | ❌ DON'T |
|---|---|
| Mark navigable items with `data-dropdown-item` | Use items without `data-dropdown-item` and expect ↑/↓ to work |
| Add `role="option"` and `tabindex="-1"` on each item | Leave items in the natural tab order (clutters keyboard nav) |
| Set `aria-label` on icon-only triggers | Use an icon trigger with no accessible name |
| Use for 4+ secondary actions | Use for a single action — just use a Button |
| Pair with `ads-button` for the trigger slot | Hard-code a bare `&lt;div&gt;` as the trigger (not keyboard accessible) |
| Use group headings (`.dd-group-heading`) for logical grouping | Mix unrelated actions in a single flat list |
| Load `ads-spec-dropdown.js` before the page renders | Defer it after DOM interaction is possible |
| Set `placement="bottom-end"` when the trigger is on the right side of the viewport | Use the default `placement="bottom"` for right-edge triggers — the panel will extend past the viewport edge and cause a horizontal scrollbar |

**Mobile full-width (≤ 768px):** The shadow CSS overrides the inline `width` style at this breakpoint — the host becomes `display: block`, the inner wrapper fills 100% of its container, and the panel gets `width: 100%` with `left: 0; right: 0`. No attribute or JS change is required. Works automatically for every `ads-dropdown` on the page.

> **Known discrepancy — 768px breakpoint.** The kit switches to full width at `max-width: 768px`, not at the `foundation` §10 Small tier (below 720px). Between 720 and 768px the panel goes full width while the rest of the page is already in its Medium layout. Accept this for kit builds; don't copy 768px into page CSS — use the foundation breakpoints there.

**Shadow DOM hosting (e.g. inside `ads-prompt-bar`):** When `ads-dropdown` is rendered inside another web component's shadow DOM, browser event retargeting causes `e.target` on the document-level click listener to resolve to the host element — not the actual clicked element. This makes `contains(e.target)` falsely report trigger-button clicks as outside clicks, causing the capture-phase handler to close the panel before the trigger's own `toggle()` fires, then `toggle()` sees `_visible = false` and re-opens it. Fix: use `e.composedPath().includes(this)` which correctly traverses shadow boundaries.
