---
name: divider
description: "ADS Divider component: variants, tokens, and usage rules. Use when separating content with a horizontal or vertical rule."
---

# ADS Divider

This skill covers the ADS Divider component. It depends on `foundation` — all token values, radius rules, spacing, motion, and accessibility rules defined there apply here.

> Always run the **Pre-build Checklist** from `foundation` before finalising any Divider instance.

---

## 1. Divider

### 1.1 Overview

A Divider is a thin line placed either horizontally or vertically between elements, used to create visual separation. It carries no content and no interaction — it is a purely visual/structural element, styled entirely from semantic `--global-border-color-*` tokens and a dedicated `--divider-width-*` token family. There is no bespoke colour or width anywhere in this component; every value already exists elsewhere in the token system.

ADS Hub page: `Components/Divider.html` (Hub only — not shipped with this plugin).

**Known gap:** the source reference (an internal "Dividers" spec PDF) shows the weight scale (100–400) and the Default/Inverse/Dark mode swatches, but does not specify inset vs. full-bleed measurements, so this skill documents the concept (§1.3) without inventing specific inset values.

---

### 1.2 When to Use

| Situation | Recommended weight |
|---|---|
| Subtle separation between closely related items (e.g. list rows) | 100 or 200 |
| Clearer separation between distinct sections | 300 |
| Strong, deliberate separation (rare) | 400 |
| Placed on a brand or gradient surface | Inverse |

"Weight" here is the design scale (100–400). In the component it is two attributes: `color` (100–400) and `weight` (stroke width). See §1.4.

> Dividers should be noticeable in a layout, but not jarring — start at the lightest weight (100) that still reads clearly, rather than defaulting to the heaviest.

---

### 1.3 When Not to Use

- **Don't use a divider where white space (margin/gap) already separates elements cleanly** — a divider is for when spacing alone isn't enough, not a default separator between every pair of elements.
- **Don't use dividers to separate every individual item in a list** — use them sparingly, to create groupings rather than fence off each item. Reserve them for real section boundaries.
- **Don't invent a colour or width outside the documented scale** — see §1.4 Variants and §1.7 Token Mapping for the full, closed set.

---

### 1.4 Variants

**Orientation:**

| Variant | Structure | Use when |
|---|---|---|
| Horizontal (default) | Full-width line, fixed height | Separating stacked/vertically-flowing content |
| Vertical | Full-height line, fixed width | Separating side-by-side content in a row (e.g. toolbar items) |

Both orientations can be **full bleed** (spans the full width/height of its container, edge to edge) or **inset** (stops short of the edge, typically matching the surrounding content's own padding) — both are valid depending on context; neither is the default.

**Weight (100–400):** increasing visual weight, via both colour contrast and (from 300 up) width — not colour alone. In the component, set `color` and `weight` together:

| Design weight | Colour token | `color` | Width token | `weight` | Width (px) |
|---|---|---|---|---|---|
| 100 | `--global-border-color-100` | `"100"` | `--divider-width-xs` | `"xs"` | 1px |
| 200 | `--global-border-color-200` | `"200"` | `--divider-width-xs` | `"xs"` | 1px |
| 300 | `--global-border-color-300` | `"300"` | `--divider-width-sm` | `"sm"` | 2px |
| 400 | `--global-border-color-400` | `"400"` | `--divider-width-md` | `"md"` | 4px (light theme) / 2px (dark theme — see §1.7) |

The component's defaults are `color="200"` and `weight="sm"` (2px). That pair isn't on the design scale, so always set both. `weight="lg"` (`--divider-width-lg`, 8px) also exists but isn't on the scale either — and see the Known issue in §1.7.

**Colour mode:**

| Mode | Background | Divider colour |
|---|---|---|
| Default | Light or dark surface | The weight's own `--global-border-color-*` token — theme-responsive, resolves to a lighter step automatically under `[data-theme="dark"]` |
| Inverse | Brand / gradient | `--global-border-color-inverse` — always white, regardless of theme |

> Default mode needs no separate "on a dark surface" treatment the way some components do — the `--global-border-color-100/200/300/400` tokens are already theme-scoped (see §1.7), so a Default-mode divider is legible on both a light page and a plain dark surface without a mode switch. Inverse exists specifically for brand/gradient backgrounds, where a purple-scaled border colour would lack contrast.

---

### 1.5 Props / API

**Attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `orientation` | `"horizontal"\|"vertical"` | `"horizontal"` | Line direction. Also sets `aria-orientation` |
| `color` | `"100"\|"200"\|"300"\|"400"` | `"200"` | Line colour: `--global-border-color-100` (lightest) to `-400` (darkest). Independent of `weight` |
| `weight` | `"xs"\|"sm"\|"md"\|"lg"` | `"sm"` | Stroke width only: `--divider-width-xs` (1px), `-sm` (2px), `-md` (4px), `-lg` (8px) |
| `mode` | `"default"\|"inverse"` | `"default"` | `inverse` = fixed white (`--global-border-color-inverse`) for brand/gradient surfaces. Overrides `color`; `weight` still sets the width |

**Tokens:**

| Property | Value |
|---|---|
| `--divider-width-xs` | `1px` (`--global-border-width-xs`) — weights 100/200 |
| `--divider-width-sm` | `2px` (`--global-border-width-sm`) — weight 300 |
| `--divider-width-md` | `4px` light theme / `2px` dark theme (`--global-border-width-md` / `--global-border-width-sm`) — weight 400 |
| `--global-border-color-100` / `-200` / `-300` / `-400` | Theme-scoped neutral scale — see `foundation`'s Color reference for the full light/dark primitive mapping |
| `--global-border-color-inverse` | Fixed white — Inverse mode only |

---

### 1.6 Accessibility

```
□ role="separator" on every divider instance — it is a real, if purely
  visual, structural boundary, not decorative filler
□ aria-orientation="horizontal" or "vertical" matching the visual orientation
□ No text content, no interactive affordance, no focus state — a divider
  is never part of the tab order
□ Colour contrast is not held to WCAG's 4.5:1 text-contrast minimum (it's
  not text) but should still be visually perceptible against its
  background — this is why the weight scale exists, so an implementer can
  step up from 100 if a given surface needs more contrast
```

---

### 1.7 Token Mapping

| CSS custom property | Light value | Dark value | Role |
|---|---|---|---|
| `--global-border-color-100` | `var(--color-neutral-100)` | `var(--color-neutral-500)` | Weight 100 |
| `--global-border-color-200` | `var(--color-neutral-200)` | `var(--color-neutral-400)` | Weight 200 |
| `--global-border-color-300` | `var(--color-neutral-300)` | `var(--color-neutral-300)` | Weight 300 |
| `--global-border-color-400` | `var(--color-neutral-400)` | `var(--color-neutral-200)` | Weight 400 |
| `--global-border-color-inverse` | `var(--color-neutral-white)` | `var(--color-neutral-white)` | Inverse mode — fixed, not theme-scoped |
| `--divider-width-xs` | `var(--global-border-width-xs)` (1) | Same | Weights 100/200 |
| `--divider-width-sm` | `var(--global-border-width-sm)` (2) | Same | Weight 300 |
| `--divider-width-md` | `var(--global-border-width-md)` (4) | `var(--global-border-width-sm)` (2) | Weight 400 — **note:** dark theme caps this at 2px rather than 4px; a pre-existing asymmetry in the token file, documented as-implemented rather than "corrected," since no design rationale is available to second-guess it |
| `--divider-width-lg` | `var(--global-border-width-xl)` (8) | not defined | `weight="lg"` only — off the design scale |

> **Known issue — `weight="lg"` in dark mode.** `--divider-width-lg` has no dark value (the kit resets it to `initial` under `[data-theme="dark"]`), and the component reads it with no fallback. So a `weight="lg"` divider is 0px — invisible — on a dark page. Don't use `lg`; it isn't on the design scale anyway.

---

### 1.8 Implementation Notes

**Loading the component:** include the script once per page, after `spec-tokens.css`. The element self-registers as `<ads-divider>` via `customElements.define()`.

```html
<script src="ads-spec-divider.js"></script>
```

**Markup — Horizontal, design weight 200:**
```html
<ads-divider color="200" weight="xs"></ads-divider>
```

**Markup — Horizontal, design weight 300:**
```html
<ads-divider color="300" weight="sm"></ads-divider>
```

**Markup — Vertical, weight 200, inside a flex row of toolbar items:**
```html
<div class="toolbar" style="display: flex; align-items: stretch;">
  <button>Item A</button>
  <ads-divider orientation="vertical" color="200" weight="xs"></ads-divider>
  <button>Item B</button>
</div>
```

**Markup — Inverse, 1px:**
```html
<ads-divider mode="inverse" weight="xs"></ads-divider>
```

**Shadow DOM encapsulation:** all internal markup is encapsulated in a shadow root. `role="separator"` and `aria-orientation` are set automatically from the `orientation` attribute — no extra markup required. CSS custom properties from `spec-tokens.css` (`--divider-width-*`, `--global-border-color-*`) cascade through the boundary automatically. There are no slots, events or CSS parts.

**Vertical sizing:** `<ads-divider orientation="vertical">` sets `height: 100%` on its shadow host. For the divider to be visible, its parent must establish a height — either an explicit `height`, a flex row with `align-items: stretch`, or a grid cell.

---

### 1.9 Constraints & Guardrails

| ✅ DO | ❌ DON'T |
|---|---|
| Use a divider only when white space alone can't separate the content | Add a divider as the default separator between every pair of elements |
| Use dividers sparingly, to mark real section/group boundaries | Place a divider between every single item in a list |
| Choose the lightest weight (100–400) that's still clearly perceptible | Default to weight 400 everywhere regardless of context |
| Use Inverse (`--global-border-color-inverse`) on brand/gradient backgrounds | Use a Default-weight divider on a brand/gradient surface, where it may lack contrast |
| Use `<ads-divider>` — the web component sets `role="separator"` and `aria-orientation` automatically | Re-implement a divider using raw CSS classes or a bare, unlabelled `<div>` |
| Reuse the existing `--global-border-color-*` / `--divider-width-*` tokens exactly | Introduce a new colour or width value outside this documented scale |
