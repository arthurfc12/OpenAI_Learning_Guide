---
name: accordion
description: "ADS Accordion component: anatomy, states, tokens, and accessibility for expandable and collapsible sections. Use when building or reviewing an accordion, expandable panel, or FAQ list."
---

# ADS Accordion

This skill covers the ADS Accordion component. It depends on `foundation` — all token values, radius rules, spacing, motion, and accessibility rules defined there apply here.

> Always run the **Pre-build Checklist** from `foundation` before finalising any Accordion instance.

---

## 1. Accordion

### 1.1 Overview

The ADS Accordion is a vertically stacked list of disclosure widgets. Each item has a header button — showing a title and an animated +/− icon — and a collapsible body panel. Only one item may be open at a time; opening one automatically closes all siblings.

Use an Accordion to progressively disclose content that would otherwise produce a long, hard-to-scan page. The collapsed state gives users an overview; expanding reveals detail on demand.

ADS Hub page: `Components/Accordion.html` (Hub only — not shipped with this plugin).
Web component: `ads-spec-accordion.js` (canonical: `Web Components/accordion.component.js`).

---

### 1.2 When to Use

| Situation | Rationale |
|---|---|
| FAQs or help content | Users scan questions and open only what is relevant to them |
| Product or feature details | Long descriptions that only some users need to read fully |
| Structured reference content | Dense documentation that benefits from progressive disclosure |

---

### 1.3 When Not to Use

- **All content is equally important** — if users need to see everything at once, use plain sections or a Tab component instead.
- **Two or fewer items** — at very low item counts, an accordion adds interaction overhead for little benefit. Consider a simple toggle or inline expansion.
- **Primary navigation** — accordions are content containers, not nav elements. Use the Navigation component for site/app nav.
- **Hiding critical information** — never put error messages, required fields, or blocking content inside a collapsed panel.

---

### 1.4 Anatomy

```
[ ① Container — <ads-accordion> ]
  [ ② Item host — <ads-accordion-item> ]
    [ ③ Header button (aria-expanded, aria-controls) ]
      [ ④ Title text ]   [ ⑤ +/− icon (+ closed, − open) ]
    [ ⑥ Body / content panel (role="region", aria-labelledby) ]
      [ slot content ]
  [ ② Item host ]
    ...
```

| # | Part | Role / Description |
|---|---|---|
| 1 | Container (`<ads-accordion>`) | Sets `size` for all children. Listens for `accordion-item-toggle` events to enforce one-at-a-time behavior. Has `border-bottom` that closes the visual stack. |
| 2 | Item host (`<ads-accordion-item>`) | Shadow DOM root for one disclosure pair. Has `border-top` that acts as a divider between items. |
| 3 | Header button | Native `<button>` element. Receives keyboard focus. Carries `aria-expanded` and `aria-controls` linking it to the body panel. |
| 4 | Title text | `<span class="accordion-header__title">`. Semibold body-md type. Grows to fill available width via `flex: 1`. |
| 5 | Expand/collapse icon | 24×24 SVG with two bars — `+` when collapsed; the vertical bar scales to `scaleY(0)` so it becomes `−` when expanded. Transition: `--motion-medium-duration` (300ms) + `--easing-moderate`. Not a chevron. |
| 6 | Body / content panel | `<div role="region" aria-labelledby>`. Collapses and expands via CSS grid-template-rows animation (0fr ↔ 1fr). Inner wrapper carries body padding. |

---

### 1.5 Size Variants

The `size` attribute controls the `min-height` of each item's header button and the title type style. Title weight is `600` at every size.

| Size | Header min-height | Token | Title type (size / line-height) | Use case |
|---|---|---|---|---|
| `sm` | 48 px | `--accordion-header-height-sm` | `--typeramp-uitext-sm-*` (14 / 16px) | Dense data panels, compact sidebars |
| `md` | 64 px | `--accordion-header-height-md` | `--typeramp-body-md-*` (16 / 24px) | **Default.** Standard content pages |
| `lg` | 96 px | `--accordion-header-height-lg` | `--typeramp-uitext-lg-*` (18 / 20px) | High-emphasis sections, feature reveals |

Header and body padding do **not** change with size — only height and title type do (see §1.12).

Set `size` on the `<ads-accordion>` container — it propagates automatically to all `<ads-accordion-item>` children via `querySelectorAll` on `connectedCallback` and `attributeChangedCallback`.

---

### 1.6 Props / API (web component)

#### `<ads-accordion>` Attributes

| Attribute | Type | Default | Description |
|---|---|---|---|
| `size` | `"sm"\|"md"\|"lg"` | `"md"` | Header height for all child items. Propagated to every `<ads-accordion-item>` automatically. |

#### `<ads-accordion-item>` Attributes

| Attribute | Type | Default | Description |
|---|---|---|---|
| `title` | `string` | — | **Required.** Header label text. HTML-escaped before insertion to prevent XSS. |
| `size` | `"sm"\|"md"\|"lg"` | `"md"` | Header height. Normally set by the parent container; can be overridden per item. |
| `open` | boolean attribute | absent | Present = panel expanded. Absent = collapsed. Add `open` in HTML to pre-expand an item on load. |

#### Slots

| Slot | Component | Description |
|---|---|---|
| *(default)* | `<ads-accordion-item>` | Body content — static text and lists only, no focusable elements (see §1.11). Rendered inside the collapsible panel. |
| *(default)* | `<ads-accordion>` | One or more `<ads-accordion-item>` elements. |

#### Events

| Event | Fires on | Bubbles | Detail | Description |
|---|---|---|---|---|
| `accordion-item-toggle` | `<ads-accordion-item>` | `true` (composed) | `{ open: boolean }` | Dispatched whenever the item's open state changes. The parent accordion listens to this to close siblings. |

---

### 1.7 Behavior & Interactions

**One-at-a-time (exclusive expand):**
When a user opens any item, the parent `<ads-accordion>` listens for the `accordion-item-toggle` event and removes the `open` attribute from all other sibling items. The sibling items' `attributeChangedCallback` fires → `_buildShadow()` re-renders `aria-expanded="false"` → the panel collapses via CSS.

**CSS grid animation:**
The body panel uses `grid-template-rows: 0fr → 1fr` to animate from 0 height to intrinsic content height without JavaScript measurement. The inner wrapper (`accordion-body__inner`) must have `overflow: hidden` to participate in the collapse — it acts as the single grid child that compresses to zero.

**Hover:**
`:host(:hover)` on the item elevates `border-top-color` from `--accordion-border-color-rested` (neutral-300 light / neutral-200 dark) to `--accordion-border-color-hover` (brand purple, `#A100FF`). Transition: `--motion-medium-duration` + `--easing-moderate`.

**Keyboard:**
The header is a native `<button>`, so Enter and Space activate it by default. Tab moves focus between headers. The body panel has `role="region"` and is linked via `aria-controls` / `aria-labelledby` so screen readers announce it correctly.

**Focus:**
`:focus-visible` shows a 2px brand-purple outline, inset via `outline-offset: -2px` so neighbouring items don't clip it (the inset ring for rows and cells — `foundation` §12). Mouse clicks do not trigger the outline; keyboard focus does.

**Reduced motion:**
The component has no built-in `prefers-reduced-motion` handling, and a page-level `* { transition-duration: … }` rule does not reach inside its shadow DOM. Zero the motion tokens instead — they cascade through the shadow boundary, so the +/− icon and panel switch instantly (`accessibility` §7, `foundation` §7):

```css
/* Reduced motion — the accordion reads these tokens inside its shadow DOM */
@media (prefers-reduced-motion: reduce) {
  :root {
    --motion-medium-duration: 0;   /* +/− icon, panel grid animation, border colour */
    --duration-fast: 0.01ms;       /* header background transition */
  }
}
```

---

### 1.8 States

The header background stays transparent in every state — state is carried by the item's top border, the +/− icon, and the focus ring only.

| State | Item `border-top` | Icon | Panel |
|---|---|---|---|
| Rested (closed) | `--accordion-border-color-rested` | `+` | `grid-template-rows: 0fr` |
| Hover | `--accordion-border-color-hover` | unchanged | unchanged |
| Focus (`:focus-visible`) | unchanged + 2px `--accordion-border-color-hover` outline, `outline-offset: -2px` | unchanged | unchanged |
| Open (`aria-expanded="true"`) | `--accordion-border-color-rested` | `−` | `grid-template-rows: 1fr` |
| Open + hover / focus | as Hover / Focus | `−` | `1fr` |

Text colours: title and icon `--global-text-body-color-primary`; body content `--global-text-body-color-secondary`.

---

### 1.9 Dark Mode

Add `data-theme="dark"` to any ancestor. Every `--accordion-*` and `--global-*` colour token re-resolves through the cascade — no `:host-context()`, no JavaScript, no per-instance attribute.

| Element | Dark value |
|---|---|
| Rested border | `--accordion-border-color-rested` (neutral-200 per this skill — see §1.12) |
| Hover border / focus ring | `--accordion-border-color-hover` (`#A100FF`, unchanged) |
| Title, icon | `--global-text-body-color-primary` → white |
| Body text | `--global-text-body-color-secondary` → neutral-100 |
| Header / body background | transparent (unchanged) |

---

### 1.10 Responsive Behavior

- All three sizes work at every viewport width; prefer `sm` or `md` on mobile to reduce the vertical cost of each item.
- The body slot reflows as a normal block — the component has no internal breakpoints.
- `min-width` (160px) applies at all widths; the consumer controls the width.
- Side-by-side accordions drop to a single column at ≤ 768px (§1.14).

---

### 1.11 Accessibility

- The header is a native `<button>` with `aria-expanded` and `aria-controls`; the panel is `role="region"` + `aria-labelledby`. The component wires this — never rebuild the trigger as a `<div>`.
- `Enter` / `Space` toggle; `Tab` moves to the next header (`accessibility` §5).
- The +/− icon is `aria-hidden="true"` — open/closed state is communicated by `aria-expanded` only.
- Every item needs a meaningful `title` — it is the button's accessible name.
- The collapsed panel is clipped by the grid animation, **not** hidden: its content stays in the accessibility tree and tab order. `accessibility` §5 requires removed-from-view content to be unfocusable — **never put links, buttons, or form fields in a collapsed body.** The kit doesn't set `inert` on the closed panel, so keep accordion body content static text only — no settings panels or forms. Use plain sections or tabs for interactive content.
- Reduced motion: apply the token override in §1.7.

---

### 1.12 Token Cheat-sheet

The component applies these tokens itself. Length tokens are px values — use them directly, with no `calc()`.

```css
/* ── Container ────────────────────────────────────────── */
min-width:    var(--accordion-min-width, 160px);
border-width: var(--accordion-border-width, 1px);

/* ── Border colors (used directly — CSS color values) ──── */
border-color: var(--accordion-border-color-rested);  /* neutral-300 light / neutral-200 dark */
border-color: var(--accordion-border-color-hover);   /* --color-brand-core-300 = #A100FF */

/* ── Header heights (size variants) ─────────────────────── */
min-height: var(--accordion-header-height-sm, 48px);
min-height: var(--accordion-header-height-md, 64px);  /* default */
min-height: var(--accordion-header-height-lg, 96px);

/* ── Header padding ──────────────────────────────────────── */
padding-block:  var(--accordion-header-padding-vertical, 8px);
padding-inline: var(--accordion-header-padding-horizontal, 16px);

/* ── Body padding ────────────────────────────────────────── */
padding-block:  var(--accordion-body-padding-vertical, 24px);
padding-inline: var(--accordion-body-padding-horizontal, 24px);

/* ── Body gap (spacing between items) ────────────────────── */
/* Provided by the border-top on each item — no gap token applied in CSS. */
/* --accordion-body-spacing (16px) is available for custom layouts.        */

/* ── Backgrounds (CSS color values — no calc needed) ─────── */
background: var(--accordion-body-background,         transparent);
background: var(--accordion-header-background-rested, transparent);
```

---

### 1.13 Browser Support

| Browser | Grid animation | Hover/active states | Notes |
|---|---|---|---|
| Chrome 107+ | Yes | Yes | Full feature support |
| Edge 107+ | Yes | Yes | Full feature support |
| Safari 16+ | Yes | Yes | Full feature support |
| Firefox | No | Yes | `grid-template-rows` animation not supported — panel appears/disappears without transition |

The `grid-template-rows: 0fr → 1fr` animation technique requires Chrome 107 / Edge 107 / Safari 16 or later. In Firefox the panel still opens and closes correctly — only the height animation is absent. All other accordion behavior (toggle, ARIA, focus) works in all modern browsers.

---

### 1.14 Constraints & Guardrails

| Do | Don't |
|---|---|
| Set `size` on `<ads-accordion>` — it propagates to all children | Set conflicting `size` values on individual items without intent |
| Use `open` on one item in HTML to pre-expand it on load | Pre-open multiple items — only the last sibling to fire will stay open (one-at-a-time rule) |
| Place static text and lists in the body slot | Put links, buttons, form fields or nested accordions in the body — collapsed content stays focusable |
| Set a meaningful `title` on every item | Leave `title` empty — the header button will be inaccessible |
| Let the consumer size the accordion with CSS from outside | Set a fixed width inside the component — consumers control the container width |
| Use a maximum of 2 accordions side-by-side in a single row | Place 3 or more accordions in the same horizontal row — use a list or content layout instead |
| Drop to a single column on mobile (≤ 768px) | Show two accordions side-by-side on narrow/mobile screens |
| Explicitly call out any exception to the 2-per-row rule in the design spec | Assume multi-column accordion layouts are acceptable without a documented reason |
| Use tokens for every colour and size — override `--accordion-*` tokens to theme | Hard-code hex values or restyle the shadow internals |

> **Accordion inside a card:** see `card` §1.12 for the composition rules (padding mode, surface, divider carve-out).
