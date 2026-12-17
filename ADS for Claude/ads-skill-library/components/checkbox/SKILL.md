---
name: checkbox
description: "ADS Checkbox component (ads-checkbox): states, sizes, tokens, group layout, indeterminate behaviour, and accessibility. Use when building or reviewing checkboxes, checkbox groups, select-all parent rows, or table row selection."
---

# ADS Checkbox

This skill covers the ADS Checkbox component. It depends on `foundation` — all token
values, spacing, and accessibility rules defined there apply here.

> Always run the **Pre-build Checklist** from `foundation` before finalising any
> Checkbox instance.

Shared form rules (error/helper text order, field spacing, motion, dark mode, accessibility
checklist, breakpoint, touch targets) live in `form-rules`.

---

## 1. Checkbox

### 1.1 Overview

The Checkbox is a binary selection control. Use it when users can independently toggle
an option on or off, or when multiple options may be selected simultaneously from a list.

ADS Hub page: `Components/Checkbox.html` (Hub only — not shipped with this plugin).

---

### 1.2 When to Use

| Situation | Rationale |
|---|---|
| Multi-select lists | Users can choose zero or more items from a set |
| Binary settings | "Remember me", "I agree to terms", "Enable feature" |
| "Select all" with child rows | Use indeterminate on the parent to signal partial selection |
| Table row selection | Compact SM size suits dense data grids |

---

### 1.3 When Not to Use

- **Mutually exclusive choices** — use a Radio Button group instead.
- **Immediate on/off actions** (no Save needed) — use a Toggle Switch instead.
- **Single affirmative action** — prefer a primary Button.
- **More than ~8 items** — consider a multi-select dropdown instead.

---

### 1.4 Anatomy

```
[▣] Label text
    Helper text (optional)

① Selector  — visual checkbox box; border transitions to fill on selection
② Icon      — checkmark SVG (checked) or dash SVG (indeterminate); white stroke
③ Label     — required; UI Text SM 14px / MD 16px / LG 18px (follows `size`), 400 Regular,
               --form-selector-text; visually hidden via hide-label attribute if needed
④ Helper text — optional; --form-selector-helper-text (neutral-400 light / neutral-200 dark).
               The kit draws it at 12px — see the Known issue below
```

The selector aligns to the **top** of the row (`align-items: flex-start`). The text column is
at least as tall as the selector, so a one-line label sits centred on the box; with helper
text or a wrapped label, the first line sits beside the box and the rest flows below.

> **Known issue — 12px helper text (Hub component).** `<ads-checkbox>` draws `helper-text` in
> UI Text XS (12px), below the 14px minimum in `accessibility` §3. Put longer guidance in the
> group's helper text below the `<fieldset>` instead. If a per-item helper line is essential,
> raise its size from the page — the component reads the size from tokens, which inherit into
> its shadow DOM:
> ```css
> ads-checkbox {
>   --typeramp-uitext-xs-font-size: var(--typeramp-body-sm-font-size);     /* 14px — Body / SM */
>   --typeramp-uitext-xs-line-height: var(--typeramp-body-sm-line-height);
> }
> ```
> Flag the override in your build summary.

---

### 1.5 Sizes & Group Layout

| Size attribute | Dimensions | Token pair |
|---|---|---|
| `sm` | 24 × 24 px | `--form-selector-width-sm` / `--form-selector-height-sm` |
| `md` (default) | 32 × 32 px | `--form-selector-width-md` / `--form-selector-height-md` |
| `lg` | 40 × 40 px | `--form-selector-width-lg` / `--form-selector-height-lg` |

Keep size consistent across all items in the same group.

**Group layout** — there is no `ads-checkbox-group` element; build groups with a
`<fieldset>` + `<legend>` around the `<ads-checkbox>` items:

| Orientation | Layout | Use when |
|---|---|---|
| Vertical (default) | One checkbox per row, `--space-2` (8px) gap between items | Most forms; always on mobile |
| Wrapped | Items flow into columns and wrap at the container width | Desktop only, short labels, space-constrained layouts |

- **Group header** (the `<legend>`): label styling — `--form-label-text-color-primary` at
  `--form-label-text-font-weight` (14px / 400) — with the usual Optional / Required indicator.
- **Group error** sits below the group, in the order defined in `form-rules`.

---

### 1.6 Props / API

**Web component attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | — | Visible label text. Required for accessibility. |
| `size` | `"sm"` \| `"md"` \| `"lg"` | `"md"` | Selector dimensions. |
| `checked` | boolean | absent | Presence = checked on initial render. |
| `indeterminate` | boolean | absent | Presence = indeterminate state. Dash icon; overrides checked visually. |
| `disabled` | boolean | absent | Presence = non-interactive; dims selector and label. |
| `critical` | boolean | absent | Presence = critical/error border (unchecked only). |
| `helper-text` | `string` | — | Short hint displayed below the label. |
| `hide-label` | boolean | absent | Presence = visually hides the label; screen-reader text is preserved. |
| `name` | `string` | — | Forwarded to the inner `<input>` `name` attribute. |
| `value` | `string` | — | Forwarded to the inner `<input>` `value` attribute. |
| `checkbox-id` | `string` | auto-generated | Sets the `id` on the inner input. |
| `data-theme` | `"dark"` | — | Activates dark-mode tokens. Works on the element or any ancestor — prefer the ancestor (§1.10). |

**Methods:**

| Method | Description |
|---|---|
| `check()` | Marks the checkbox as checked. Clears indeterminate. No-op if disabled. |
| `uncheck()` | Marks the checkbox as unchecked. Clears indeterminate. No-op if disabled. |
| `toggle()` | Toggles between checked and unchecked. Clears indeterminate. No-op if disabled. |

**Events (bubble: true, composed: true):**

| Event | Detail | When |
|---|---|---|
| `ads-checkbox-change` | `{ checked: boolean, indeterminate: boolean }` | Fired on every user-triggered state change |

---

### 1.7 Content Rules

- **Labels:** positive, specific statements — "Enable notifications", not "Don't notify me".
- **Helper text:** one short sentence that adds context not already in the label.
- **Never icon-only:** always provide a label; use `hide-label` if visual label isn't required.
- **Group legend:** when using a checkbox group, always wrap in `<fieldset>` + `<legend>`.

---

### 1.8 Behaviour

- Clicking the label or selector toggles the checkbox.
- **Indeterminate** is a one-way state from the UI's perspective: clicking once moves to
  either checked or unchecked (not back to indeterminate). Only programmatic code re-enters
  indeterminate by setting the `indeterminate` attribute again.
- `check()`, `uncheck()`, and `toggle()` all clear indeterminate.
- Disabled checkboxes reject all method calls and native clicks.

---

### 1.9 States

| State | Selector | Icon |
|---|---|---|
| Unchecked rested | Border: `--form-selector-color-unselected-rested` | — |
| Unchecked hover / focus | Border: `--form-selector-color-unselected-hover` | — |
| Checked rested | Fill: `--form-selector-color-selected-rested` | Checkmark (white stroke) |
| Checked hover / focus | Fill: `--form-selector-color-selected-hover` | Checkmark (white stroke) |
| Indeterminate rested | Fill: `--form-selector-color-selected-rested` | Dash (white stroke) |
| Indeterminate hover / focus | Fill: `--form-selector-color-selected-hover` | Dash (white stroke) |
| Critical (unchecked) | Border: `--form-selector-color-unselected-critical` | — |
| Critical hover | Border: `--form-selector-color-unselected-critical-hover` | — |
| Disabled unchecked | Border: `--form-selector-color-unselected-inactive` | — |
| Disabled checked | Fill: `--form-selector-color-selected-inactive` | Checkmark (white, dimmed) |

**Keyboard focus** (`:focus-visible`) adds the standard ADS **Focus Block** around the box, drawn by the component: a `box-shadow` with a soft glow (`--focusblock-glow`), a 2px inner ring in `--focusblock-outline-inner-color` (white) and an outer ring to 4px in `--focusblock-outline-outer-color-brand` (`--color-brand-300`). The box also takes its hover colour.
| Disabled indeterminate | Fill: `--form-selector-color-selected-inactive` | Dash (white, dimmed) |

Use indeterminate for a parent row whose children are partly selected — the parent reads
"some, not all". All children selected → parent checked; none → parent unchecked.

Label colour stays `--form-selector-text` in every state, including disabled — the grey
selector carries the disabled state.

---

### 1.10 Dark mode

Set `data-theme="dark"` on an ancestor, as for every other form field. The
`--form-selector-*` tokens re-resolve there and inherit into the component's shadow DOM —
no per-element attribute is needed.

In dark mode:
- The unselected border (`--form-selector-color-unselected-rested`) turns `color-neutral-white`;
  hover turns `color-neutral-100`.
- The selected fill (`--form-selector-color-selected-rested`) stays `color-brand-core-400`, so the
  tick and dash stay white (`--form-selector-color-check`) in both modes.
- Label text changes to `color-neutral-white` via `--form-selector-text`.

```html
<div data-theme="dark">
  <ads-checkbox label="Dark option"></ads-checkbox>
</div>
```

---

### 1.11 Accessibility

```
□ Inner <input type="checkbox"> is the accessible control element
□ label attribute populates aria-label on the inner input
□ :focus-visible ring: the standard Focus Block around the box, drawn by the component (2px white inner + brand-300 outer to 4px)
□ hide-label visually clips the label span but preserves it in the accessibility tree
□ Checkbox groups must be wrapped in <fieldset> + <legend> in real form contexts
□ indeterminate is set as a DOM property (not via ARIA) — browsers handle it natively
□ Disabled checkboxes are non-focusable (native browser behaviour)
□ Touch target: follow `form-rules` §3.3 on touch viewports; prefer MD for primary form use
```

---

### 1.12 Token Mapping

| Token | Light | Dark | Role |
|---|---|---|---|
| `--form-selector-text` | `color-neutral-black` | `color-neutral-white` | Label colour |
| `--form-selector-width-sm` | `spacing-24` (24px) | same | SM width & height |
| `--form-selector-width-md` | `spacing-32` (32px) | same | MD width & height |
| `--form-selector-width-lg` | `spacing-40` (40px) | same | LG width & height |
| `--form-selector-color-unselected-rested` | `color-neutral-400` | `color-neutral-white` | Border rested |
| `--form-selector-color-unselected-hover` | `color-brand-core-400` | `color-neutral-100` | Border hover/focus |
| `--form-selector-color-unselected-inactive` | `color-neutral-200` | `color-neutral-200` | Border disabled |
| `--form-selector-color-unselected-critical` | `color-status-critical-300` | same | Border critical |
| `--form-selector-color-unselected-critical-hover` | `color-status-critical-200` | same | Border critical hover |
| `--form-selector-color-selected-rested` | `color-brand-core-400` | same | Fill checked/indet |
| `--form-selector-color-selected-hover` | `color-brand-core-300` | same | Fill checked hover |
| `--form-selector-color-check` | `color-neutral-white` | same | Tick / dash colour |
| `--form-selector-helper-text` | `color-neutral-400` | `color-neutral-200` | Helper text |
| `--form-selector-color-selected-inactive` | `color-neutral-200` | `color-neutral-200` | Fill disabled checked |
| `--form-selector-color-selected-critical` | `color-status-critical-300` | same | Fill critical checked |
| `--form-selector-color-selected-critical-hover` | `color-status-critical-200` | same | Fill critical checked hover |

---

### 1.13 Implementation Notes

**Loading:**

```html
<!-- In Components/ pages, after spec-tokens.css -->
<script src="ads-spec-checkbox.js"></script>
```

**Basic pattern:**

```html
<ads-checkbox label="Accept terms" name="terms" value="yes" checkbox-id="terms"></ads-checkbox>
```

**Pre-checked:**

```html
<ads-checkbox label="Confirmed" checked checkbox-id="confirmed"></ads-checkbox>
```

**Indeterminate "select all":**

```html
<ads-checkbox label="Select all" indeterminate checkbox-id="select-all"></ads-checkbox>
```

**Critical with helper text:**

```html
<ads-checkbox
  label="I agree to the terms"
  critical
  helper-text="You must accept before continuing."
  checkbox-id="terms"
></ads-checkbox>
```

**Event handling:**

```javascript
document.querySelector('ads-checkbox').addEventListener('ads-checkbox-change', e => {
  console.log('checked:', e.detail.checked);
});
```

---

### 1.14 Constraints & Guardrails

| ✅ DO | ❌ DON'T |
|---|---|
| Use for multi-select or binary toggle scenarios | Use for mutually exclusive choices — use Radio instead |
| Write positive, specific label text | Use vague labels like "N/A" or "Other" |
| Pair critical state with an error message below the group | Rely on the critical border alone as the only feedback |
| Use indeterminate only for partial "select all" patterns | Use indeterminate to represent a loading or unknown value |
| Set `data-theme="dark"` on an ancestor so the tokens re-resolve | Hard-code dark colours on individual checkboxes |
| Wrap checkbox groups in `<fieldset>` + `<legend>` | Float individual checkboxes in a list without group context |
| Match size consistently across all items in a group | Mix SM and MD checkboxes in the same form section |
| Keep helper text to one short, additive sentence | Repeat the label text in helper text |
| Set the parent to indeterminate whenever only some children are checked | Leave a parent checked or unchecked when its children disagree |
| Use the `--form-selector-*` tokens for every state colour | Introduce a custom fill or border colour outside the token set |
| Keep labels short so they rarely wrap — the selector stays top-aligned with the first line | Write long labels that wrap onto several lines |
