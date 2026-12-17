---
name: tooltip
description: "ADS Tooltip component: placement, timing, tokens, and accessibility. Use when building a tooltip or a hover/focus hint on any element."
---

# ADS Tooltip

This skill covers the ADS Tooltip component. It depends on `foundation` — all token values, radius rules, spacing, motion, and accessibility rules defined there apply here.

> Always run the **Pre-build Checklist** from `foundation` before finalising any Tooltip instance.

---

## 1. Tooltip

### 1.1 Overview

A Tooltip is a small, non-interactive overlay that appears on hover or keyboard focus to reveal supplemental, non-essential information about an interface element. It disappears when the pointer leaves or the trigger loses focus. Tooltips carry plain text only — no links, no buttons, no formatted content.

ADS Hub page: `Components/Tooltip.html` (Hub only — not shipped with this plugin).

**Tooltip vs Popover vs Toast:**

| | Tooltip | Popover | Toast |
|---|---|---|---|
| Trigger | Hover / focus | Click / tap | System-triggered |
| Content | Plain text only | Text, links, actions | Status message |
| Interactive | No | Yes | Optional (close) |
| Dismissal | Auto (leave/blur) | Explicit (click away / Escape) | Auto-dismiss |

**Known gap:** the source reference (an internal "Tooltip" spec PDF) shows anatomy, light/dark mode swatches, and four directional placements, but no explicit token names, colour values, font specs, or motion specs — those all come from this skill file and the real `--tooltip-*` token family, not the PDF.

---

### 1.2 When to Use

| Situation | Rationale |
|---|---|
| Clarify an icon whose purpose isn't universally understood | Hover reveals the label without cluttering the UI |
| Provide helpful but non-essential context about an element | Supports comprehension without requiring a full label |
| Reveal the full text of a truncated label | Consistent ADS treatment, not the native browser `title` tooltip |
| Support education for new or unfamiliar functionality | Brief explanation without interrupting flow |
| Define an ambiguous UI term in-context | Reduces cognitive load |

---

### 1.3 When Not to Use

- **Don't hide essential information in a tooltip** — users must be able to complete tasks without ever triggering it.
- **Don't use for complex content** — if the explanation needs structure, formatting, multiple lines, or links, use a Popover instead.
- **Don't use for critical errors or warnings** — use an inline status message (`inline-status`) or a Toast for feedback that requires immediate attention.
- **Don't use to explain core navigation or primary actions** — these must be self-evident from the UI itself.
- **Don't rely on hover-triggered tooltips on touch-only surfaces** — hover doesn't exist there. Ensure the same information is available another way (a visible label, a Popover, inline copy).

---

### 1.4 Anatomy

```
         ┌───────────────────────┐
         │  Description text      │  ← Container (part="bubble")
         └──────────┬─────────────┘
                    ◆  ← Caret (directional)
               ( i ) ← Trigger (slot="anchor")
```

| Part | Required | Notes |
|---|---|---|
| Trigger | Yes | The element the tooltip is anchored to — an icon, button, truncated label, etc. Slotted as `slot="anchor"` |
| Container | Yes | Houses the description; sized to content, `max-width: 320px`, `min-height: 32px`. Exposed as `part="bubble"` |
| Description | Yes | Plain text only — no formatting, no links, no icons |
| Caret | Conditional | A directional pointer showing which trigger the tooltip belongs to — omit only if space genuinely doesn't allow it |

---

### 1.5 Variants

**By mode** (theme-scoped via `[data-theme]`, not a separate attribute):

| Mode | Background | Border / Caret | Text |
|---|---|---|---|
| Light (default) | `--tooltip-background` → white | `--tooltip-border` → transparent (the `--shadow-md` shadow defines the edge) / `--tooltip-pointer` → white | `--tooltip-text-body` → `--color-neutral-500` (dark text) |
| Dark (`[data-theme="dark"]`) | `--tooltip-background` → `--color-neutral-500` (#202020, lifts off a black page) | `--tooltip-border` → `--color-neutral-400` / `--tooltip-pointer` → `--color-neutral-500` | `--tooltip-text-body` → white |

> **Corrected assumption:** an earlier draft of this guidance guessed the mode pairing backwards — light mode with a *dark* background/white text, dark mode with a *white* background/dark text. The real `--tooltip-*` tokens (and the source PDF's own light/dark swatches — a white box in light mode, a near-black box in dark mode) confirm the opposite: **light mode is a white surface with dark text; dark mode is a dark surface with white text** — the same pairing every other themed surface in this system uses. Documented here as currently implemented.

**By position** (the `placement` attribute on `<ads-tooltip>`):

| `placement` value | Bubble position | Caret position |
|---|---|---|
| `top` (default) | Above cursor, centered | Bottom edge, centered |
| `bottom` | Below cursor, centered | Top edge, centered |
| `bottom-start` | Below trigger, left-flush | Top edge, 16px from left |
| `left` | Left of cursor, centered | Right edge, centered |
| `right` | Right of cursor, centered | Left edge, centered |
| `bottom-left` | Below cursor | Top-left corner, 16px from left |
| `bottom-right` | Below cursor | Top-right corner, 16px from right |
| `top-left` | Above cursor | Bottom-left corner, 16px from left |
| `top-right` | Above cursor | Bottom-right corner, 16px from right |

The corner variants (`bottom-left`, `bottom-right`, `top-left`, `top-right`) shift the bubble horizontally so the caret center aligns with the cursor's X position — the cursor appears to point directly into the caret corner as the bubble follows the mouse.

Position is a per-instance preference — this implementation does not auto-flip on viewport collision; the bubble is clamped 8px from all viewport edges instead.

---

### 1.6 Props / API

**Web component attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `tooltip-text` | string | `''` | Plain text for the tooltip bubble. Required unless `slot="content"` is used. |
| `placement` | `top` \| `bottom` \| `bottom-start` \| `left` \| `right` \| `bottom-left` \| `bottom-right` \| `top-left` \| `top-right` | `top` | Directional placement. Corner variants position the caret at that corner so it aligns with the cursor. |
| `trigger` | `hover` \| `click` | `hover` | Interaction mode. `hover`: tooltip appears immediately on mouseenter and follows the cursor (repositioned on every `mousemove`, `position: fixed` relative to viewport). `click`: toggles on each click, static CSS placement relative to the host element. |
| `open` | boolean (presence) | absent | Forces the tooltip permanently visible — for anatomy diagrams and documentation demos |
| `no-caret` | boolean (presence) | absent | Hides the directional caret arrow. Use when the tooltip position is contextual rather than edge-anchored — e.g. cursor-following tooltips or the product lockup logo hover. The bubble is otherwise unchanged. |

**Slots:**

| Slot | Description |
|---|---|
| `anchor` | The trigger element. Receives `aria-describedby` and hover/focus listeners automatically. Button resets and trigger colour states are applied via `::slotted`. |
| `content` | Custom tooltip content (rich HTML). Overrides `tooltip-text` when slotted. Use sparingly — tooltip content should normally be plain text. |

**Shadow parts:**

| Part | Description |
|---|---|
| `bubble` | The tooltip bubble element. Use `::part(bubble)` from external CSS to override positioning for documentation illustrations (anatomy diagrams that need the bubble in-flow). |

**Public methods:**

| Method | Description |
|---|---|
| `show(immediate = true)` | Show programmatically. Tooltip appears immediately. |
| `hide()` | Hide programmatically. No-op when the `open` attribute is set. |

**Design tokens (via `--tooltip-*` CSS custom properties):**

| Property | Value |
|---|---|
| `--tooltip-background` | `var(--global-background-surface-primary)` (white) in light / `var(--global-background-surface-secondary)` (#202020) in dark |
| `--tooltip-border` | Transparent in light / `var(--global-border-color-200)` (`--color-neutral-400`) in dark |
| `--tooltip-pointer` | Matches the background in both modes |
| `--tooltip-corners` | `var(--global-corners-square)` — 0px, always square |
| `--tooltip-text-body` | Theme-scoped — `--color-neutral-500` (light) / white (dark) |
| `--tooltip-min-height` | `32px` |
| Max width | `320px` |
| Padding | `--global-gap-1xs` `--global-gap-xs` (8px vertical / 12px horizontal) |
| Font | UI Text SM — `--typeramp-uitext-sm-font-size` / `-line-height` (14px / 16px), `--font-brand` |
| Elevation | `--shadow-md` |
| Motion | None on the bubble. Only the trigger's colour change uses `--duration-fast` + `--easing-standard` |
| Show delay | None — appears immediately on both hover and focus |

---


> **Charts.** Tooltips on chart data points use this component's bubble too. Because `<ads-tooltip>` anchors to a DOM element and a canvas data point isn't one, the `datavis` chart kit renders the same bubble itself (`.dv-tooltip`, `datavis` §0.8) — same tokens, plain text, instant show and hide, 12px above the cursor with no caret, clamped 8px. Do not restyle it.

### 1.7 Content Rules

- **Plain text only** — no bold, no italic, no links, no icons inside the tooltip content.
- **Maximum 1–2 short sentences** — if more is needed, use a Popover.
- **Don't repeat the trigger's own visible label** — if the trigger already has visible text, the tooltip should add information, not restate it.
- **Sentence case** — no ALL CAPS, no Title Case.
- **No trailing punctuation** on a single-sentence tooltip, unless it's a question.
- **Never include action instructions** ("click here", "tap to expand") — tooltips are descriptive, not instructional.

---

### 1.8 Behavior & Interactions

**Show trigger**
- Pointer enters the trigger → tooltip shows immediately at the cursor's position.
- While hovered, the bubble follows the cursor on every `mousemove` (`position: fixed`, 12px offset from the cursor tip in the placement direction; clamped 8px from viewport edges). The `placement` attribute determines which side of the cursor the bubble appears on.
- Keyboard focus reaches the trigger → tooltip shows immediately at the CSS-class-driven position (no cursor coords — static placement relative to the host). Cursor following is hover-only.
- Click (when `trigger="click"`) → toggles the tooltip open/closed (static placement, no cursor following).

**Hide trigger**
- Pointer leaves the trigger → tooltip hides immediately, no exit delay.
- Trigger loses keyboard focus → tooltip hides immediately.
- `Escape` while the trigger is focused → tooltip hides (WCAG 1.4.13).
- Click outside the component (when `trigger="click"`) → tooltip hides.

**Motion**
- No animation — tooltip appears and disappears instantly via a `visibility` toggle. No `transition`, no slide-in offset transform.

**Trigger's own colour states**
- Rested: `--tooltip-trigger-rested`.
- Hover: `--tooltip-trigger-hover`.
- While its tooltip is open (hover or focus): `--tooltip-trigger-selected` — applied automatically by the component via `::slotted` when the tooltip is visible.

---

### 1.9 States

| State | Description |
|---|---|
| Closed | Bubble has `visibility: hidden; pointer-events: none`. |
| Open | Bubble has `visibility: visible` (class `.tooltip--visible` added by component). No animation — appears instantly. |
| Forced open | `open` attribute set — `.tooltip--visible` applied immediately at connection; cannot be dismissed while the attribute is present. |

---

### 1.10 Responsive Behavior

| Viewport | Behavior |
|---|---|
| Desktop (≥ 800px) | All nine placements available (`top`, `bottom`, `bottom-start`, `left`, `right`, `bottom-left`, `bottom-right`, `top-left`, `top-right`). `max-width: 320px`, text wraps within the container. |
| Mobile (< 800px) | Hover-triggered tooltips are unavailable — there's no hover on touch. Focus-triggered tooltips remain functional for keyboard/switch users. Never rely on tooltip content as the only source of information for touch users — provide a visible fallback (a label, inline copy, or a Popover). |

---

### 1.11 Accessibility

```
□ The component auto-injects a visually-hidden <span role="tooltip" data-ads-tt>
  node into its own light-DOM children (not the shadow root) — both the slotted
  anchor and this node share the same DOM tree, so aria-describedby references
  the node's ID without crossing a shadow boundary
□ aria-describedby is set automatically on the slotted anchor element
□ Each instance generates a unique ID (ads-tt-N) for the ARIA node
□ Tooltip content is plain text — no interactive elements inside it
  (no links, buttons, or inputs)
□ Tooltip bubble is aria-hidden="true" — the visible text is decorative;
  screen reader content comes from the light-DOM ARIA node
□ Tooltip bubble is not in the tab order — only the slotted anchor is focusable
□ Escape hides the tooltip while the trigger is focused (WCAG 1.4.13)
□ pointer-events: none on the tooltip bubble — the pointer can never
  "land" on it and interfere with the trigger's own hide logic
□ Never use the title attribute as a substitute — it's inaccessible on
  touch and to keyboard users
□ Touch users have the same information available another way
  (visible label, inline copy, or a Popover)
□ Text/background contrast meets WCAG 4.5:1 in both Light and Dark mode
```

---

### 1.12 Token Mapping

**Surface tokens (theme-scoped):**

| CSS custom property | Light value | Dark value | Role |
|---|---|---|---|
| `--tooltip-background` | `var(--global-background-surface-primary)` → white | `var(--global-background-surface-secondary)` → `--color-neutral-500` (#202020) | Container fill |
| `--tooltip-border` | `var(--color-transparent)` — no visible border; the shadow defines the edge | `var(--global-border-color-200)` → `--color-neutral-400` | Container border |
| `--tooltip-pointer` | `var(--global-background-surface-primary)` → white | `var(--global-background-surface-secondary)` → #202020 | Caret fill — matches the container fill |
| `--tooltip-corners` | `var(--global-corners-square)` | Same | Always square — no exceptions |
| `--tooltip-min-height` | `var(--spacing-32)` | Same | Bubble height floor (32px) |
| `--tooltip-text-body` | `var(--global-text-body-color-secondary)` → `--color-neutral-500` | `var(--color-neutral-white)` | Description text |

**Trigger colour tokens (theme-scoped):**

| CSS custom property | Light value | Dark value | Role |
|---|---|---|---|
| `--tooltip-trigger-rested` | `var(--color-neutral-400)` | `var(--color-neutral-100)` | Trigger icon, idle |
| `--tooltip-trigger-hover` | `var(--color-neutral-500)` | `var(--color-neutral-200)` | Trigger icon, hovered |
| `--tooltip-trigger-selected` | `var(--color-neutral-black)` | `var(--color-neutral-200)` | Trigger icon, while its tooltip is open |

> This skill's Token Mapping lists only the real, dedicated `--tooltip-*` token family. Layout/sizing, typography/motion/elevation tokens (`--global-gap-1xs`/`-xs`, `--shadow-md`, `--duration-fast`/`--easing-standard` for the trigger colour, `--z-tooltip`, `--typeramp-uitext-sm-*`) are all consumed by the component's shadow DOM CSS — just not restated here.

---

### 1.13 Implementation Notes

**Loading the component:** include the script once per page, before any component that depends on `<ads-tooltip>` (e.g. `<ads-product-lockup>`).

```html
<!-- Root-level pages: -->
<script src="ads-spec-tooltip.js"></script>
<!-- Components/ pages: -->
<script src="ads-spec-tooltip.js"></script>
```

**Basic usage — hover trigger, top placement (default):**
```html
<ads-tooltip tooltip-text="More information" placement="top">
  <button slot="anchor" type="button" aria-label="Information">
    <svg width="20" height="20" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true">
      <path d="M440-280h80v-240h-80v240Zm40-320q17 0 28.5-11.5T520-640q0-17-11.5-28.5T480-680q-17 0-28.5 11.5T440-640q0 17 11.5 28.5T480-600Zm0 520q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z"/>
    </svg>
  </button>
</ads-tooltip>
```

**Click trigger:**
```html
<ads-tooltip tooltip-text="Additional details" trigger="click" placement="bottom">
  <button slot="anchor" type="button" aria-label="Show details">
    <svg ...></svg>
  </button>
</ads-tooltip>
```

**Dark mode — wrap in any ancestor with `data-theme="dark"`:**
```html
<!-- CSS custom properties cascade through the shadow boundary automatically.
     No ads-tooltip-specific attribute needed for theming. -->
<div data-theme="dark" style="background: var(--color-neutral-black); padding: 32px;">
  <ads-tooltip tooltip-text="Dark surface tooltip" placement="top">
    <button slot="anchor" type="button" aria-label="Information">
      <svg ...></svg>
    </button>
  </ads-tooltip>
</div>
```

**Forced open (anatomy diagrams, docs demos):**
```html
<!-- The open attribute locks the tooltip visible; it cannot be dismissed.
     Use tabindex="-1" and aria-hidden="true" on the button for pure
     illustrations that should not be focusable or announced. -->
<ads-tooltip open tooltip-text="Tooltip text" placement="bottom">
  <button slot="anchor" type="button" tabindex="-1" aria-hidden="true">
    <svg ...></svg>
  </button>
</ads-tooltip>
```

**Override bubble positioning (anatomy/doc diagrams):**
```css
/* Makes the bubble appear in-flow below the trigger instead of
   absolutely positioned. Only needed for static illustration contexts. */
.my-anatomy-demo ads-tooltip::part(bubble) {
  position: static;
  display: block;
  visibility: visible;
  transform: none !important;
  transition: none;
}
```

**Shadow DOM encapsulation:** all internal CSS, layout, and interaction logic is encapsulated in the shadow root. CSS custom properties (`--tooltip-*` and the borrowed foundation tokens) cascade through the shadow boundary automatically — no extra wiring needed for theming.

**Trigger colour states** are applied automatically via `::slotted([slot="anchor"])` CSS inside the component:
- Rested: `color: var(--tooltip-trigger-rested)`
- Hover: `color: var(--tooltip-trigger-hover)` via `:hover`
- Open: `color: var(--tooltip-trigger-selected)` via `[data-tooltip-open]` attribute (set by the component when visible)

**ARIA wiring** is fully automatic:
- Component injects a visually-hidden `<span role="tooltip" data-ads-tt>` into its own light-DOM children (shares the same DOM tree as the slotted anchor).
- Sets `aria-describedby` on the slotted anchor pointing to that node's unique ID.
- Updates the node's text content whenever `tooltip-text` changes.

---

### 1.14 Constraints & Guardrails

| ✅ DO | ❌ DON'T |
|---|---|
| Use `<ads-tooltip>` — it handles ARIA, interactions, and theming automatically | Re-implement tooltip using raw `.tooltip` CSS classes (those have been removed from `spec-tokens.css`) |
| Set `tooltip-text` on the element for plain text content | Put interactive elements (links, buttons) inside the tooltip — use a Popover instead |
| Use `placement` attribute to control direction | Assume the tooltip auto-flips on viewport collision — it doesn't; pick the direction that fits the layout |
| Use `trigger="click"` for click-to-reveal patterns | Implement a separate click handler for tooltip toggle |
| Wrap a dark-surface context in `data-theme="dark"` | Add a separate dark-mode attribute to `<ads-tooltip>` — theming is automatic via token cascade |
| Use `open` attribute for anatomy diagrams and forced-visible demos | Use `open` for production UI — it's a documentation/illustration affordance |
| Provide a visible fallback for touch users | Rely solely on a hover tooltip to convey information on a touch surface |
| Use `::part(bubble)` to override bubble positioning in anatomy diagrams | Override the tooltip's internal CSS via any other mechanism |
| Light mode = white surface, dark text; Dark mode = dark surface, white text | Reverse the pairing — that was a corrected mistake in an earlier draft |
| Use `--shadow-md` for elevation | Use `--shadow-sm` — that was a corrected mistake in an earlier draft |
| All corners `--radius-square` (0px), no exceptions | Round the tooltip container's corners |
