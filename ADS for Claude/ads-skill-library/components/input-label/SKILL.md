---
name: input-label
description: "ADS Input Label: the visible, programmatically linked label for a form control — anatomy, sizes, required/optional markers, help tooltip, modes, tokens, and the <ads-input-label> API. Use when labelling any text field, text area, select, or other single form control; use fieldset + legend for checkbox and radio groups."
---

# ADS Input Label

This skill covers the ADS Input Label component. It depends on `foundation` — all token values, typography, spacing, and accessibility rules defined there apply here. Shared form rules (error/helper order, field spacing, motion, responsive layout, accessibility checklist) live in `form-rules` — load it alongside this skill.

> Always run the **Pre-build Checklist** from `foundation` before finalising any Input Label instance.

---

## 1. Input Label

### 1.1 Overview

The Input Label renders a `<label>` associated with a form control via the HTML `for` attribute. It provides the control's programmatic name, supports two sizes (MD, LG), an optional required asterisk or "(Optional)" marker, and an optional help tooltip. Placeholder text is never a substitute for it.

Because `for`/`id` association only works inside one DOM tree, the component renders into **light DOM** (no shadow root) — see §1.10.

ADS Hub page: `Components/Input-label.html` (Hub only — not shipped with this plugin).

---

### 1.2 When to Use / When Not to Use

| ✅ Use when… | ❌ Do not use when… |
|---|---|
| Labelling a text field, text area, select, or any single form control | Labelling a checkbox or radio **group** — use `<fieldset>` + `<legend>` |
| Marking a field as required (`*`) or optional | Wrapping the input inside the label — this component is explicit-label only (`for` + `id`) |
| A field needs supplemental help that does not fit in the label — use `tooltip-text` | There is no associated form control — use plain text with an ADS type style instead |

---

### 1.3 Anatomy

```
[ ① Label text ][ ② * | (Optional) ][ ③ ? ]
                                      └─ ④ tooltip content (revealed on click)
```

| # | Part | Required | Notes |
|---|---|---|---|
| 1 | Label text | Yes | `<label for="…">`. `--form-label-text-color-primary` at `--form-label-text-font-weight` (400 Regular). |
| 2 | Required **or** optional marker | Conditional | Required: `*` in `--form-label-requiredmark-color`, `aria-hidden="true"`. Optional: "(Optional)" in `--form-label-text-color-optional`, `aria-hidden="true"`. Never both — `required` wins. |
| 3 | Tooltip trigger | No | `<button type="button">` with a help icon; rendered only when `tooltip-text` is set. 24×24px hit area, square corners (`--radius-square`). |
| 4 | Tooltip content | Conditional | Help text; `hidden` until the trigger is activated. |

---

### 1.4 Sizes & Typography

| Size | Font-size / line-height | Tokens | Pairs with |
|---|---|---|---|
| **MD** (default) | 14px / 20px | `--form-label-text-sm-font-size` · `--form-label-text-sm-line-height` · `--form-label-text-sm-letter-spacing` | SM and MD inputs |
| **LG** | 16px / 28px | `--form-label-text-lg-font-size` · `--form-label-text-lg-line-height` · `--form-label-text-lg-letter-spacing` | LG inputs |

- **Weight:** `--form-label-text-font-weight` → `var(--font-weight-regular)` (400). Labels are never semibold (`foundation` typography rules; `accessibility` §3).
- **Minimum size:** 14px — never smaller (`accessibility` §3).

---

### 1.5 Tokens

#### Colour — label text

| Token | Light | Dark | Role |
|---|---|---|---|
| `--form-label-text-color-primary` | `--color-neutral-black` | `--color-neutral-white` | Label text |
| `--form-label-text-color-optional` | `--color-neutral-400` | `--color-neutral-100` | "(Optional)" marker |
| `--form-label-text-color-inverse` | `--color-neutral-white` | `--color-neutral-white` | Label text on brand-300 or dark brand surfaces |

> `--form-label-text-color-required` also exists but resolves to black in **both** modes — never apply it on a dark surface (black on dark fails `accessibility` §2). Use `--form-label-text-color-primary` for the label text of required fields.

#### Required mark

| Token | Value | Role |
|---|---|---|
| `--form-label-requiredmark-color` | `--color-status-critical-300` light · `--color-neutral-white` dark | Asterisk colour — the token flips to white in dark mode |
| `--form-label-requiredmark-color-inverse` | `--color-neutral-white` | Asterisk on brand-300 / dark brand surfaces — critical-300 fails contrast there |
| `--form-label-requiredmark-font-weight` | `var(--font-weight-semibold)` | 600 — the asterisk stays semibold although the label is Regular |
| `--form-label-requiredmark-font-size` | `16px` | 16px |

#### Spacing

| Context | Token | Value |
|---|---|---|
| Label → input gap | `--form-label-spacing` | 12px (resolves to `--global-gap-xs`) |

> This is the token `<ads-text-field>` / `<ads-text-area>` use internally — use the same token when hand-building a label + native input so every field matches.

---

### 1.6 Modes

Set `data-theme="dark"` on an ancestor; the label tokens cascade into the light DOM with no extra wiring. Never hard-code colours per mode.

| Mode | Surface | Label text | Optional marker | Required asterisk |
|---|---|---|---|---|
| Light | `--global-background-surface-primary` | `--form-label-text-color-primary` (black) | `--form-label-text-color-optional` (neutral-400) | `--form-label-requiredmark-color` (critical-300) |
| Dark | `--global-background-surface-secondary` | `--form-label-text-color-primary` (resolves to white) | `--form-label-text-color-optional` (resolves to neutral-100) | `--form-label-requiredmark-color` (resolves to white) |
| Inverse | `--color-brand-300` / dark brand | `--form-label-text-color-inverse` (explicit — the primary token does not auto-resolve for inverse) | `--form-label-text-color-inverse` — no dedicated inverse optional token exists | `--form-label-requiredmark-color-inverse` (white) |

---

### 1.7 Web Component API

`<ads-input-label>` — defined in `ads-spec-input-label.js`. Load once per page after `spec-tokens.css`. Place it immediately before its associated control; never wrap the control inside it.

```html
<!-- Load once, after spec-tokens.css -->
<script src="ads-spec-input-label.js"></script>

<!-- Required field: the asterisk is visual only, so the input also carries required + aria-required -->
<ads-input-label label="Email address" for="email-input" required></ads-input-label>
<input id="email-input" type="email" required aria-required="true" autocomplete="email" />

<!-- Optional field with a help tooltip -->
<ads-input-label
  label="Promo code"
  for="promo-input"
  optional
  tooltip-text="Enter the promotional code from your invitation email.">
</ads-input-label>
<input id="promo-input" type="text" />

<!-- LG label paired with an LG input -->
<ads-input-label label="Company name" for="company-input" size="lg"></ads-input-label>
```

#### Attributes

| Attribute | Type | Default | Description |
|---|---|---|---|
| `label` | string | `""` | Visible label text. Required — omitting it produces an empty label. |
| `for` | string | `""` | `id` of the associated control; maps to the inner `<label for="…">`. Required for screen-reader association. |
| `size` | `"md" \| "lg"` | `"md"` | MD = 14px / 20px (SM/MD inputs) · LG = 16px / 28px (LG inputs). |
| `required` | boolean | absent | Shows the `*` marker. Overrides `optional` if both are set. Visual only — see §1.9. |
| `optional` | boolean | absent | Shows "(Optional)". Silently ignored if `required` is also set. |
| `tooltip-text` | string | `""` | Help text revealed by the tooltip trigger. When empty, no trigger is rendered. |

**Events:** none. **Slots:** none. **Public methods:** none.

---

### 1.8 Behaviour

- **Required fields always get the `*`:** set `required` on the label of every required field, whatever the mix of fields in the form (`form-rules` §1.6).
- **Required vs optional:** `required` present → `*` only, even if `optional` is also set. `optional` present without `required` → "(Optional)". Neither → label text only.
- **Tooltip toggle:** activating the trigger toggles its `aria-expanded` (`"false"` ↔ `"true"`) and the content's `hidden` attribute. `Escape` closes it and returns focus to the trigger; a click outside closes it.
- **Re-render:** any observed attribute change re-renders the host's `innerHTML` in full.

---

### 1.9 Accessibility

- [ ] Inner `<label>` has `for` matching the control's `id`
- [ ] The `*` and "(Optional)" markers carry `aria-hidden="true"` — required state is conveyed by `required` + `aria-required="true"` **on the control**, never by the asterisk alone
- [ ] Tooltip trigger has `aria-expanded`, `aria-controls="[content-id]"`, and `aria-label="Help for [label text]"`
- [ ] Tooltip content has the matching `id` and `role="tooltip"` or `role="note"`
- [ ] `Escape` closes the tooltip and returns focus to the trigger — no keyboard trap
- [ ] Tooltip trigger hit area is at least 24×24px (`form-rules` §3.3 for touch viewports)
- [ ] Label text is at least 14px and meets 4.5:1 against its surface (`accessibility` §2–3)

---

### 1.10 Guidelines

| ✅ DO | ❌ DON'T |
|---|---|
| Always set `for` matching the control's `id` | Omit `for`, or use placeholder text as a substitute for a label |
| Keep label text short and specific — 2–4 words ("Email address", "Full name") | Write labels as full sentences or questions |
| Always set `required` (the `*`) on every required field; add `optional` to optional fields where it helps (`form-rules` §1.6) | Leave a required field unmarked because most of the form is required, or set both `required` and `optional` on the same label |
| Use `tooltip-text` for why a field is needed, expected format, or where to find a value | Put validation rules in the tooltip — use inline error messages (`form-rules` §1.1) |
| Pair the label size with the input size — MD with SM/MD inputs, LG with LG inputs | Use the label as body copy or decorative text |
| Use the inverse tokens on brand-300 or dark brand surfaces | Use critical-300 for the asterisk on a brand-300 surface (≈1.5:1 contrast) |

---

### 1.11 Implementation Notes

- **Light DOM instead of shadow DOM:** a `<label for="x">` inside a shadow root cannot associate with an `<input id="x">` outside it. Rendering via `this.innerHTML` keeps native label association with no JS workarounds.
- **`required` wins silently:** surfacing both markers would be contradictory, and ignoring `optional` (rather than throwing) keeps templates that set both conditionally resilient. Treat simultaneous presence as a logic error to fix.
- **Hand-built labels:** without the web component, use `<label class="form-label" for="…">` with the §1.4 tokens; add an LG modifier class that swaps to the `--form-label-text-lg-*` tokens.
