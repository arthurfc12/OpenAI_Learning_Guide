---
name: close-button
description: "ADS Close Button: the dedicated dismiss control for modals, drawers, toasts, and similar surfaces — sizes, states, tokens, and accessibility. Use whenever UI needs a close or dismiss (×) control."
---

# ADS Close Button

This skill covers the ADS Close Button component. It depends on `foundation` — all token values, spacing, and accessibility rules defined there apply here.

---

## 1. Close Button

### 1.1 Overview

The Close Button is a single-purpose icon button dedicated to dismissing temporary overlay surfaces — modals, drawers, alert bars, and toasts. It renders a × icon in a 48 × 48 px hit area and handles its own hover, focus, and dark-mode states through `--button-close-*` tokens.

ADS Hub page: `Components/Close-button.html` (Hub only — not shipped with this plugin).
Web component (vanilla): `ads-spec-close-button.js`.
Web component (NPM/Lit): `ads-web-components/src/components/ads-close-button/ads-close-button.ts`.

---

### 1.2 When to Use

| Surface | Rationale |
|---|---|
| Modal | Always in the top-right corner of the header |
| Drawer | Always in the top-right corner of the header |
| Toast | Always — every toast has a close button (`toast` §1.4). A toast may also carry one `text` variant "Undo" (§1.5) |
| Alert bar | Rendered by `<ads-alert>` unless `dismissible="false"` (`alert` §1.6) |
| Popover | Use when the popover is explicitly dismissible |

---

### 1.3 When Not to Use

- **Inline destructive actions** — use a labelled Button with a critical variant instead.
- **Navigation** — use a Back link or Breadcrumb.
- **Page-level close** — full-page flows should use explicit Cancel or Done actions.

---

### 1.4 Anatomy

```
┌─────────────────────┐   ← ① Hit area (48 × 48 px, --button-close-width/height)
│                     │
│         ✕           │   ← ② Close icon (20 × 20 px, --button-close-icon-width/height)
│                     │
└─────────────────────┘
```

| Part | Required? | Notes |
|---|---|---|
| Hit area | Yes | 48 × 48 px square (--button-close-corners = 0, square) |
| Close icon | Yes | Material Symbols Sharp "close" glyph, drawn as inline SVG; icon-color-rested in default state |

---

### 1.5 Variants / Sizes

One size only — 48 px tall. No size variants.

| `variant` | Look | Accessible name |
|---|---|---|
| `icon` (default) | 48 × 48 px square with the 20 × 20 px × icon | `aria-label` (defaults to "Close") |
| `text` | A visible, always-underlined text label — UI Text SM (14px / 400), 8px side padding, 48px tall, min-width 48px. Same colours, states and focus ring as `icon`; text colours come from `--button-close-text-color-*` | The visible `label`; `aria-label` is only set when you give one |

**Toast "Undo".** The `text` variant's main use is a single "Undo" in a toast: `<ads-close-button variant="text" label="Undo">`, placed in the toast's default slot. A toast may carry one, as its only action, alongside its own × — see `toast` §1.9. The page wires up the undo and calls the toast's `hide()`.

---

### 1.6 Props / API

**Web component tag:** `<ads-close-button>`

| Attribute | Type | Default | Description |
|---|---|---|---|
| `variant` | `"icon"` \| `"text"` | `"icon"` | `icon` = × icon only. `text` = visible underlined label (§1.5) |
| `label` | `string` | `"Undo"` | `text` variant only — the visible label, and the accessible name. Always set it; don't ship the default |
| `aria-label` | `string` | `"Close"` | `icon` variant: the accessible name. Should describe the surface being closed, e.g. "Close modal", "Close drawer". `text` variant: only set when you give one — leave it out so the name matches the visible label |
| `data-theme` | `"dark"` | — | Applied on the element or an ancestor to activate dark-mode tokens. |

**Events (bubble: true, composed: true):**

| Event | Detail | When |
|---|---|---|
| `ads-click` | `{ originalEvent }` | Button clicked |
| `ads-focus` | `{ originalEvent }` | Button receives focus |
| `ads-blur` | `{ originalEvent }` | Button loses focus |

**Focus delegation:**
The shadow root is created with `delegatesFocus: true` — calling `.focus()` on the `<ads-close-button>` host automatically routes focus to the inner `<button>`.

---

### 1.7 Content Rules

- Icon variant: always set `aria-label` to describe the surface being closed ("Close modal", "Close drawer") — not just "Close". Text variant: set a short, specific `label` in sentence case.
- The × icon is `aria-hidden="true"` — the accessible name comes from `aria-label` only.
- Never suppress or hide the close button conditionally.

---

### 1.8 Behaviour

- Click: fires native click + `ads-click` event; the containing component handles the actual dismiss logic.
- Focus: fires `ads-focus`; on `:focus-visible` the button draws the standard ADS **Focus Block** (box-shadow: soft glow, 2px white inner ring, `--focusblock-outline-outer-color-brand` outer ring to 4px).
- Blur: fires `ads-blur`.
- Hover: background changes to `--button-close-background-hover`; icon color to `--button-close-icon-color-hover`.
- Escape key: handled by the parent overlay component — not by the close button itself.

---

### 1.9 States

| State | Background | Icon colour |
|---|---|---|
| Rested | `--button-close-background-rested` (transparent) | `--button-close-icon-color-rested` |
| Hover / Focus | `--button-close-background-hover` | `--button-close-icon-color-hover` |
| Focus-visible | Same as hover + Focus Block | Same as hover |

---

### 1.10 Dark mode

Token values automatically switch when `data-theme="dark"` is on the element or an ancestor. No code change needed.

Light hover: dark fill (`#202020`), white icon. Dark hover: neutral-action fill (`--global-actioncolor-neutral-hover`), black icon.

Both light and dark selected (pressed): Core Purple 400 (`#7500C0`) fill, white icon.

---

### 1.11 Accessibility

```
□ <button type="button"> — natively keyboard-focusable and activatable
□ aria-label describes the surface being dismissed — never just "Close"
□ × SVG icon has aria-hidden="true" — accessible name comes from aria-label only
□ :focus-visible ring: the standard Focus Block, drawn by the component (2px white inner + brand-300 outer to 4px)
□ delegatesFocus: true — host.focus() routes to inner button for programmatic focus moves
□ On dismiss, the parent component MUST return focus to the trigger element (WCAG 3.2.2)
□ Never disable the close button — if an overlay cannot be dismissed, that is a UX problem
```

---

### 1.12 Token Mapping

| Token | Light | Dark | Role |
|---|---|---|---|
| `--button-close-width` | `var(--spacing-48)` = 48px | same | Hit area width |
| `--button-close-height` | `var(--spacing-48)` = 48px | same | Hit area height |
| `--button-close-corners` | `var(--global-corners-square)` = 0 | same | Border radius |
| `--button-close-icon-color-rested` | `var(--global-icon-color-neutral)` | same | Icon colour rested |
| `--button-close-background-rested` | `var(--color-transparent)` | same | Background rested |
| `--button-close-icon-color-hover` | `var(--color-neutral-white)` | `var(--color-neutral-black)` | Icon colour on hover/focus |
| `--button-close-background-hover` | `#202020` | `var(--global-actioncolor-neutral-hover)` | Background on hover/focus |
| `--button-close-icon-color-selected` | `var(--color-neutral-white)` | `var(--color-neutral-white)` | Icon colour while pressed |
| `--button-close-background-selected` | `var(--color-brand-core-400)` = #7500C0 | `var(--color-brand-core-400)` = #7500C0 | Background while pressed |
| `--button-close-icon-height` | `var(--global-icon-height-sm)` = 20px | same | Icon height |
| `--button-close-icon-width` | `var(--global-icon-width-sm)` = 20px | same | Icon width |
| `--button-close-text-color-rested` | `var(--global-text-body-color-primary)` (black) | same token (white) | `text` variant label, rested |
| `--button-close-text-color-hover` | `var(--color-neutral-white)` | `var(--color-neutral-black)` | `text` variant label on hover/focus |
| `--button-close-text-color-selected` | `var(--color-neutral-white)` | `var(--color-neutral-white)` | `text` variant label while pressed |

**Focus ring tokens:**

| Token | Value | Role |
|---|---|---|
| `--focusblock-outline-inner-border` | `var(--global-border-width-sm)` = 2px | Inner ring width |
| `--focusblock-outline-inner-color` | `var(--color-neutral-white)` | Inner ring colour |
| `--focusblock-outline-outer-spread` | `var(--spacing-4)` = 4px | Outer ring spread |
| `--focusblock-outline-outer-color-brand` | `var(--color-brand-core-300)` | Outer ring colour |

---

### 1.13 Implementation Notes

**Loading:**

```html
<!-- Load before any component that uses ads-close-button internally (e.g. ads-modal) -->
<script src="ads-spec-close-button.js"></script>
<script src="ads-spec-modal.js"></script>
```

**Basic usage:**

```html
<ads-close-button aria-label="Close modal"></ads-close-button>
```

**In a modal (wired automatically by ads-modal):**

```html
<!-- ads-modal creates ads-close-button internally in its shadow DOM -->
<ads-modal heading="Example">Content</ads-modal>
```

**Programmatic focus:**

```javascript
// delegatesFocus:true routes this to the inner <button>
document.querySelector('ads-close-button').focus();
```

**Event handling:**

```javascript
document.querySelector('ads-close-button').addEventListener('ads-click', e => {
  console.log('Close button clicked', e.detail.originalEvent);
});
```

---

### 1.14 Constraints & Guardrails

| ✅ DO | ❌ DON'T |
|---|---|
| Set `aria-label` to describe the surface: "Close modal" | Leave `aria-label` as the default "Close" in production |
| Always render the close button in dismissible overlays | Hide or conditionally render the close button |
| Return focus to the trigger element when the overlay closes | Let focus fall to the page body or document root |
| Pair with Escape key handling in the parent component | Rely on the close button alone — always support Escape too |
| Pair with overlay/backdrop click handling for modals and drawers | Require users to find the close button as the only exit |
| Load `ads-spec-close-button.js` before components that create it internally | Load `ads-spec-modal.js` without `ads-spec-close-button.js` — the custom element won't be defined |

---

### 1.15 Distributions

Two distributions share the same element name, attribute API, slots, CSS parts, and token contract.

| | Vanilla HTML/JS | NPM Package (Lit/TS) |
|---|---|---|
| Source | `ads-spec-close-button.js` | `ads-web-components/src/components/ads-close-button/` |
| Load | `<script src="ads-spec-close-button.js">` | `npm install @accenture/ads-web-components lit` |
| Framework | None — plain script tag | Angular CLI, Vite, Webpack |
| `file://` | ✓ Works | ✗ Requires a bundler |
| Types | JSDoc comments | TypeScript (`@property`, `@customElement`) |
| delegatesFocus | ✓ In constructor | ✓ Via `shadowRootOptions` override |
| Storybook | — | `ads-web-components/src/components/ads-close-button/ads-close-button.stories.ts` |
