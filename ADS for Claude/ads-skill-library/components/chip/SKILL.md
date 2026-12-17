---
name: chip
description: "ADS Chip component (ads-chip): variants, sizes, selectable and dismissible modes, group layout, tokens, and accessibility. Use when building or reviewing chips, filter chips, selection chips, removable tags, or read-only status chips."
---

# ADS Chip

This skill covers the ADS Chip component. It depends on `foundation` — all token values, radius rules, spacing, motion, and accessibility rules defined there apply here.

> Always run the **Pre-build Checklist** from `foundation` before finalising any Chip instance.

---

## 1. Chip

### 1.1 Overview

A Chip is a compact, self-contained element used to represent categories, statuses, filter states, or tags. Chips appear dynamically in groups — they are not replacements for standalone buttons or links.

ADS Hub page: `Components/Chip.html` (Hub only — not shipped with this plugin).
Web component: `ads-spec-chip.js` (canonical: `Web Components/chip.component.js`).

---

### 1.2 When to Use

| Situation | Rationale |
|---|---|
| Filter content | Let users narrow visible content by selecting/deselecting chips |
| Enter input | Represent compact structured entries the user has typed or selected |
| Show selections | Display which options are active in a multi-select scenario |
| Offer suggestions | Present curated quick-action choices relevant to current content |

---

### 1.3 When Not to Use

- **Primary or standalone actions** — use Button instead.
- **Navigation** — use Tab or Text Link instead.
- **Long labels** — chips are `white-space: nowrap`; keep labels to 1–3 words.
- **Single chip in isolation** — a lone chip lacks context; consider a button.

---

### 1.4 Anatomy

```
[ ① Avatar? ][ ② Icon? ][ ③ Label ][ ④ Dismiss? ]
                         ↑
                    ⑤ Border (1px, transparent or colored)
```

| Part | Required | Notes |
|---|---|---|
| Avatar slot | No | Leading avatar — use one of avatar or icon, not both |
| Icon slot | No | 16×16 px SVG — use one of avatar or icon, not both |
| Label | Yes | Chip's visible text — sentence case, 1–3 words |
| Border | Yes | 1px (`--chips-border-width`); transparent at rest on most variants, visible on Neutral |
| Dismiss button | No | Actionable chips only — fires `ads-close` on click |

---

### 1.5 Variants

| Variant | Use case |
|---|---|
| `brand` | Default — general-purpose, primary categories |
| `neutral` | Secondary or inactive state |
| `success` | Positive status or confirmed category |
| `warning` | Attention or cautionary status |
| `critical` | Error, failure, or high-urgency category |
| `info` | Informational or neutral status |

Color should carry meaning — don't use `critical` for decoration.

**Choosing a variant:**
- **Brand** for primary or interactive filters; **Neutral** for secondary metadata tags.
- **Status** variants (`success` / `warning` / `critical` / `info`) are for read-only status labels — never for interactive filters.
- Neutral-state labels (e.g. "Ahead", "Default") use **Neutral**, not Brand — reserve Brand for items that are explicitly brand-highlighted.

---

### 1.6 Sizes

| Size | Height | H padding | V padding | Font |
|---|---|---|---|---|
| `sm` | 32px (`--chips-height-sm`) | 8px | 4px | UI Text/SM — 14px |
| `md` | 40px (`--chips-height-md`) | 12px | 4px | UI Text/MD — 16px |
| `lg` | 52px (`--chips-height-lg`) | 16px | 4px | UI Text/LG — 18px |

Heights are fixed and match the button heights (`--button-general-height-*`).

All sizes share 16×16 px icon sizing.

---

### 1.7 Props / API (web component)

**Attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `variant` | `"brand"\|"neutral"\|"success"\|"warning"\|"critical"\|"info"` | `"brand"` | Color family |
| `size` | `"sm"\|"md"\|"lg"` | `"md"` | Size tier |
| `label` | `string` | `""` | Visible text — required |
| `actionable` | boolean (presence) | absent | Renders dismiss button |
| `selected` | boolean (presence) | absent | Selected visual state — see §1.8. The component is stateless: the consumer toggles this attribute |

**Slots:**

| Slot | Description |
|---|---|
| `avatar` | Optional leading avatar. Use one of avatar/icon, not both. |
| `icon` | Optional leading 16×16 SVG icon. Use one of avatar/icon, not both. |

**Events (`bubbles: true, composed: true`):**

| Event | When |
|---|---|
| `ads-close` | Dismiss button clicked |
| `ads-focus` | Dismiss button focused |
| `ads-blur` | Dismiss button blurred |

---

### 1.8 Behavior & Interactions

**Static chips (non-actionable):**
- `role="status"` — communicates the chip's text to assistive technology.
- Not keyboard-reachable (no interactive element inside).
- No hover or focus treatment — a static chip must never look clickable.

**Actionable chips (dismiss):**
- The dismiss button (×) is keyboard-focusable.
- Hover and `:focus-within` on the chip apply the variant's hover border color.
- Focus ring: double-ring ADS pattern — `0 0 0 2px white, 0 0 0 4px var(--color-brand-300)`.
- On dismiss click: `ads-close` fires. The consumer removes the chip from the DOM.

**Selectable chips (toggle / filter):**
- Clicking the chip body toggles the `selected` attribute via consumer JS — the toggle takes effect immediately, with no submit step.
- Selected state: 1px solid `--color-brand-core-400` border + matching 1px inner `box-shadow` (status variants use `--chips-border-{variant}-selectable`). Background uses `--chips-background-{variant}-selected`.
- Add `cursor: pointer` on the host when selectable.
- The chip body has no built-in interactive role — the consumer supplies keyboard and ARIA semantics (see §1.11).
- **Both (selectable + dismiss):** clicking the dismiss button fires `ads-close` and must NOT toggle `selected`. `ads-close` fires synchronously inside the dismiss click, so set a guard flag there before the outer click handler runs.

**Group layout:**
- Chips sit in a group: `display: flex; flex-wrap: wrap; gap: var(--global-gap-1xs)` (8px).
- Groups respond to container width — chips wrap to the next line, never overflow a fixed single row.

---

### 1.9 Typography

- Sentence case always — never uppercase (ADS rule: `text-transform: uppercase` is forbidden on chips).
- Font weight: Regular (400) — `var(--chips-text-font-weight)`.
- Font family: `var(--font-family-brand)` — Graphik / Arial fallback.

---

### 1.10 Token Cheat-sheet

Sizing tokens already carry `px` — use them directly.

```css
/* Structure */
border-radius: var(--chips-corners);       /* 0 — square */
border-width:  var(--chips-border-width);  /* 1px */

/* Size — md example */
height:          var(--chips-height-md);              /* 40px */
padding:         var(--chips-padding-top-md)        /* 4px  (--global-gap-2xs) */
                 var(--chips-padding-left-md);      /* 12px (--global-gap-xs) */
font-size:       var(--typeramp-uitext-md-font-size);
line-height:     var(--typeramp-uitext-md-line-height);
letter-spacing:  var(--typeramp-uitext-md-letter-spacing);

/* Variant — brand example */
background-color: var(--chips-background-brand-rested);
border-color:     var(--chips-border-brand-rested);
color:            var(--chips-text-brand);

/* Actionable hover */
border-color:     var(--chips-border-brand-hover);

/* Selected (any variant — status variants swap in --chips-border-{variant}-selectable) */
background-color: var(--chips-background-brand-selected);
border-color:     var(--color-brand-core-400);
box-shadow:       inset 0 0 0 1px var(--color-brand-core-400);
```

**Variant token map (light mode)** — always reference the `--chips-*` token, never a raw hex:

| Variant | Background (`--chips-background-{v}-rested`) | Border rested | Border hover (`--chips-border-{v}-hover`) |
|---|---|---|---|
| `neutral` | `--color-neutral-100` | `--color-neutral-200` | `--color-neutral-300` |
| `brand` | `--color-brand-core-100` | transparent | `--color-brand-core-300` |
| `success` / `warning` / `critical` / `info` | `--color-{status}-100` | transparent | `--color-{status}-200` |

Text resolves to black on every variant (`--chips-text-{v}`) — never change label colour per variant.

---

### 1.11 Accessibility

| Rule | Detail |
|---|---|
| `role="status"` | Applied to the chip `<span>` — announces chip content as status text to AT |
| Dismiss `aria-label` | Always `"Dismiss"` — icon-only button requires a text label |
| Focus ring | ADS double-ring: `0 0 0 2px white, 0 0 0 4px var(--color-brand-300)` on `:focus-within` |
| Touch target | Dismiss button is 16×16 px icon — wrap in a larger hit area if needed (min 44×44 px) |
| Toggle chips | Single on/off chip: `role="button"` + `tabindex="0"` + `aria-pressed="true\|false"` on the host, toggled on click, Enter and Space |
| Filter chips (multi-select) | `role="checkbox"` + `tabindex="0"` + `aria-checked="true\|false"` on each host, inside a `role="group"` container |
| Chip groups | Wrap in `<div role="group" aria-label="Filter by region">` (or equivalent) describing the category |
| Static chips | No `tabindex`, no interactive ARIA — they must not receive focus |
| `text-transform: uppercase` | Forbidden on chips — never add it |

---

### 1.12 Dark Mode

Add `data-theme="dark"` to any ancestor. Key dark-mode changes:
- Backgrounds: all variants → `var(--color-neutral-500)` (#202020)
- Borders at rest: all variants gain colored borders (brand/status family)
- No code changes needed — token values cascade through the shadow boundary.

---

### 1.13 Responsive

| Viewport | Rule |
|---|---|
| All widths | Groups use `flex-wrap: wrap` — chips always wrap, never overflow |
| Mobile (< 720px) | Every interactive chip (selectable or dismissible) needs a 44px minimum touch target — extend the hit area with padding on `sm` chips |

---

### 1.14 Constraints & Guardrails

| ✅ Do | ❌ Don't |
|---|---|
| Use **Brand** chips for interactive filters, **Neutral** for secondary metadata | Use status variant chips (Success/Warning/Critical/Info) as interactive filters |
| Keep chip text short — 1–3 words | Write long sentences inside a chip |
| Use the `actionable` attribute for removable chips — it renders the labelled dismiss button | Hand-roll a plain `×` character without an accessible label |
| Wrap chip groups with `display: flex; flex-wrap: wrap; gap: var(--global-gap-1xs)` | Force chips into a fixed single row that overflows |
| Use square corners (`--chips-corners` = 0) | Round chips into pills |
| Keep label colour on the `--chips-text-*` tokens (black on all variants) | Change text colour per variant |
| Write chip/badge labels in **sentence case** (e.g. "On track", "At risk") | Use ALL CAPS — `text-transform: uppercase` is forbidden on chips and status badges |
| Use **Neutral** for neutral-state labels (e.g. "Ahead", "Default") | Use Brand/purple for non-active neutral states |
| Toggle `selected` from consumer JS and mirror it in `aria-pressed` / `aria-checked` | Show a selected visual with no matching ARIA state |
| Use Text Link or Tabs for navigation | Use chips as navigation links |
