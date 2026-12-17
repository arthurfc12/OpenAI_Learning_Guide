---
name: text-area
description: "ADS Text Area: multi-line, auto-resizing free-text input — anatomy, rows, states, tokens, and API. Use when building a multi-line text input or comment field."
---

# ADS Text Area

Multi-line free-text input that auto-resizes as the user types. Shares the same label, validation, and token structure as Text Field. This skill depends on `foundation` — all token values, spacing, motion, and accessibility rules defined there apply here. Shared form rules (error/helper order, field spacing, motion, responsive layout, accessibility checklist) live in `form-rules` — load it alongside this skill; the label itself is specified in `input-label`.

ADS Hub page: `Components/text-area.html` (Hub only — not shipped with this plugin).

---

## 1. Overview / When to Use / When Not to Use

The Text Area is the standard form control for multi-line free text — bios, notes, messages, comments, descriptions. It auto-resizes as the user types and optionally caps growth at `max-rows` lines. Unlike Text Field, there are no SM/MD/LG size variants; height is controlled by the `rows` attribute and auto-resize.

| ✅ Use when… | ❌ Do not use when… |
|---|---|
| Input requires multiple lines — a bio, notes, a message | Input is a single line — use Text Field |
| Length is variable and unpredictable | There are fewer than 4 predefined options — use Radio |
| Free-form prose is the expected content | The user toggles a binary on/off — use Toggle or Checkbox |
| The user benefits from seeing all their text at once | Expected input is short (under ~60 characters) — Text Field is sufficient |

---

## 2. Anatomy

```
[ ① Label ][ ② Optional/Required ]
┌───────────────────────────────────────┐
│ ③ Placeholder / value text            │
│                                       │
│                                       │
│                                 ⑤ ↘ │
└───────────────────────────────────────┘
[ ⑥ Error message ]  [ ⑦ Helper text ]
```

| # | Part | Required | Notes |
|---|---|---|---|
| 1 | Label | Yes | Always present; linked to the textarea via `for`/`id`. Never use placeholder as a substitute. |
| 2 | Optional / Required indicator | Conditional | "(Optional)" in `--form-label-text-color-optional`, or red `*` in `--form-label-requiredmark-color`. Never both on the same field. |
| 3 | Textarea container | Yes | The bordered wrapper; grows vertically as the user types. Square corners, 1px border. |
| 4 | Placeholder / value text | Yes | Placeholder at rest in neutral-400; typed value in neutral-black. |
| 5 | Resize handle | Yes | Bottom-right corner; vertical resize only. Hidden in disabled state. |
| 6 | Error message | Conditional | Above helper text in critical state. Always paired with error icon. Never shown in success state. |
| 7 | Helper text | No | 14px / 400 (Body / SM). Persistent below the textarea across all states. Never hidden by an error. For length-limited fields it carries the character count. |

---

## 3. Height / Rows

There are no SM/MD/LG size variants for Text Area. Height is driven by:

| Mechanism | Attribute | Notes |
|---|---|---|
| Starting height | `rows` (default: `3`) | Sets minimum visible row count at render; JS enforces it as a `min-height` |
| Auto-resize | JS on `input` event | Grows without limit unless `max-rows` is set |
| Growth cap | `max-rows` | Locks height at that many rows; internal scrollbar appears once exceeded |

**Do not set a large `rows` value "to be safe"** — it reserves visible space above the user's content. Let auto-resize handle it; only fix `rows` when a specific starting height is required by the layout.

**Resize:** vertical only (`resize: vertical`) — never horizontal, and never disabled except in the inactive state.  
**Width and layout:** max-width 848px (`--form-input-max-width`) at every viewport width; fields-per-row and breakpoint rules are in `form-rules` §3.

---

## 4. States

> **Bottom border variant (default):** In the rested and typed states the textarea uses a 4-sided border where top/left/right are subtle (`--global-border-color-200`) and the bottom is visually stronger (`--form-input-border-rested` / `--form-input-border-typed`). In hover and inactive states all 4 sides use the same colour. Focus keeps the rested borders. Critical and success keep the rested top/left/right and colour only the bottom border — all 4 sides take the status colour on hover. This asymmetric treatment is the default border style of the Text Area.

| State | Background | Border | Text |
|---|---|---|---|
| **Rested** | `--form-input-background-rested` (white) | top/left/right: `--global-border-color-200` (neutral-200 light / neutral-400 dark) · bottom: `--form-input-border-rested` (neutral-400) | `--form-input-text-color-rested` (neutral-400 — placeholder) |
| **Hover** | `--form-input-background-hover` (neutral-100) | `--form-input-border-hover` (brand-400) | neutral-400 |
| **Focus** | Rested background — no change | Rested borders — no change. The `--focusblock-*` box-shadow ring alone signals focus | `--form-input-text-color-typing` (black) |
| **Typed** | `--form-input-background-typed` (neutral-100) | top/left/right: `--global-border-color-200` (neutral-200 light / neutral-400 dark) · bottom: `--form-input-border-typed` (neutral-500) | black |
| **Critical** | `--form-input-background-rested` — no tint | top/left/right: `--global-border-color-200` · bottom: `--form-input-border-critical` (critical-300 light / critical-200 dark); all 4 sides on hover | black |
| **Success** | `--form-input-background-rested` — no tint | top/left/right: `--global-border-color-200` · bottom: `--form-input-border-success` (success-300); all 4 sides on hover | black |
| **Inactive** | `--form-input-background-inactive` (neutral-200) | `--form-input-border-inactive` (neutral-200) | `--form-input-text-color-inactive` (neutral-500) |

### Focus Ring

Focus keeps the rested background and borders. Only a `box-shadow` focus ring, scoped to `:focus-visible` (keyboard navigation only — not on mouse click), signals focus:

- Glow: `--focusblock-glow` (soft brand glow)
- Inner: 2px white (`--focusblock-outline-inner-border`, `--focusblock-outline-inner-color`)
- Outer: 4px brand (`--focusblock-outline-outer-spread`, `--focusblock-outline-outer-color-brand`)

---

## 5. Token Reference

### 5.1 Label

| Token | Resolves to | Role |
|---|---|---|
| `--form-label-spacing` | `var(--spacing-12)` | 12px gap from label to textarea |
| `--form-label-text-font-weight` | `var(--font-weight-regular)` | 400 Regular — aligned with `form-rules` and `accessibility` |
| `--form-label-text-color-primary` | `var(--color-neutral-black)` | Rested label colour |
| `--form-label-text-color-optional` | `var(--color-neutral-400)` | "(Optional)" suffix colour |
| `--form-label-requiredmark-font-weight` | `var(--font-weight-semibold)` | Required asterisk weight |
| `--form-label-requiredmark-color` | `var(--color-status-critical-300)` | Required asterisk — red |
| `--form-label-text-sm-font-size` | `var(--typeramp-uitext-sm-font-size)` (14px) | Label font size |
| `--form-label-text-sm-line-height` | `20px` | Label line height |
| `--form-label-text-sm-letter-spacing` | `-0.16px` | Label letter spacing |

### 5.2 Textarea — Structure

| Token | Resolves to | Role |
|---|---|---|
| `--form-input-border` | `1px` | 1px border, all states |
| `--form-input-corners` | `var(--global-corners-square)` | Square (0px radius) |
| `--form-input-max-width` | `848px` | 848px maximum width |
| `--form-input-padding-horizontal` | `var(--spacing-12)` | 12px horizontal padding |
| `--form-input-padding-vertical` | `var(--spacing-8)` | 8px vertical padding |
| `--typeramp-body-md-font-size` | `16px` | Textarea text font size |
| `--typeramp-body-md-line-height` | `24px` | Textarea text line height |

> No `--form-input-textfield-height-*` tokens are used. Textarea height = `rows × lineHeight + paddingTop + paddingBottom`, computed in JS via `getComputedStyle`.

### 5.3 Textarea — Background

| Token | Resolves to | State |
|---|---|---|
| `--form-input-background-rested` | `var(--color-neutral-white)` | Rested |
| `--form-input-background-hover` | `var(--color-neutral-100)` | Hover |
| `--form-input-background-focus` | `var(--color-neutral-100)` | Focus |
| `--form-input-background-typed` | `var(--color-neutral-100)` | Typed |
| `--form-input-background-critical` | `var(--color-status-critical-100)` | Critical |
| `--form-input-background-success` | `var(--color-status-success-100)` | Success |
| `--form-input-background-inactive` | `var(--color-neutral-200)` | Disabled |

### 5.4 Textarea — Border

| Token | Resolves to | State |
|---|---|---|
| `--global-border-color-200` | neutral-200 (light) · neutral-400 (dark) | Top / left / right border — rested and typed states |
| `--form-input-border-rested` | `var(--color-neutral-400)` | Bottom border — rested state |
| `--form-input-border-hover` | `var(--color-brand-core-400)` | Hover — all 4 sides (focus keeps the rested borders) |
| `--form-input-border-typed` | `var(--color-neutral-500)` | Bottom border — typed state |
| `--form-input-border-critical` | `var(--color-status-critical-300)` | Critical — bottom border; all 4 sides on hover |
| `--form-input-border-success` | `var(--color-status-success-300)` | Success — bottom border; all 4 sides on hover |
| `--form-input-border-inactive` | `var(--color-neutral-200)` | Disabled — all 4 sides |

### 5.5 Textarea — Text

| Token | Resolves to | Role |
|---|---|---|
| `--form-input-text-color-rested` | `var(--color-neutral-400)` | Placeholder text |
| `--form-input-text-color-typing` | `var(--color-neutral-black)` | Typed value |
| `--form-input-text-color-inactive` | `var(--color-neutral-500)` | Disabled text |

### 5.6 Focus Ring

| Token | Resolves to | Role |
|---|---|---|
| `--focusblock-outline-inner-border` | `var(--global-border-width-sm)` (2px) | Inner ring — 2px |
| `--focusblock-outline-inner-color` | `var(--color-neutral-white)` | Inner ring colour |
| `--focusblock-outline-outer-spread` | `var(--spacing-4)` (4px) | Outer ring — 4px |
| `--focusblock-outline-outer-color-brand` | `var(--color-brand-core-300)` | Outer ring brand colour |

---

## 6. Guidelines

| ✅ DO | ❌ DON'T |
|---|---|
| Use for multi-line text — bios, notes, messages | Use for single-line inputs — use Text Field instead |
| Let auto-resize handle height — only fix `rows` when starting height matters | Set a large `rows` value "to be safe" — wastes visible space |
| Pair `max-rows` with `maxlength` on the underlying textarea | Rely on `max-rows` alone to enforce character limits |
| Show a live character count in the helper text for length-limited fields (update it from `adsTextAreaInput`) | Let users exceed the limit and show an error only on submit |
| Allow vertical resize | Prevent resize entirely, or allow horizontal resize |
| Validate on blur and show the error inline, below the textarea | Validate on every keystroke, or show errors only in a toast or at the top of the page |
| Always include a visible label | Use placeholder text as a label substitute |
| Show validation with both an icon and a colour | Rely on border colour alone to signal an error |
| Show the error message above the helper text | Show the error below the helper text |
| Use `aria-describedby` to link error and hint to the textarea | Rely on DOM order alone for accessible helper text association |
| Always set `required` (the `*`) on required fields; add "(Optional)" via `label-appendix` to optional fields where it helps (`form-rules` §1.6) | Leave a required field without its `*`, or put both markers on one field |

---

## 7. Web Component API

### 7.1 Element

`<ads-text-area>` — defined in `ads-spec-text-area.js`. Load once per page after `spec-tokens.css`. No build step, no dependencies.

```html
<!-- Load once, after spec-tokens.css -->
<script src="ads-spec-text-area.js"></script>

<!-- Default: 3 rows, no validation state -->
<ads-text-area
  label="Notes"
  placeholder="Enter your notes…"
  name="notes">
</ads-text-area>

<!-- Required field -->
<ads-text-area
  label="Cover letter"
  required
  placeholder="Tell us why you're a good fit…"
  name="cover">
</ads-text-area>

<!-- Critical state with error and hint text -->
<ads-text-area
  label="Description"
  critical
  value="Too short."
  error-text="Please enter at least 20 characters."
  hint-text="Describe the project scope and goals."
  name="desc">
</ads-text-area>

<!-- Success state -->
<ads-text-area
  label="Description"
  success
  value="A redesign of the onboarding flow for new employees."
  hint-text="Looks good."
  name="desc">
</ads-text-area>

<!-- Cap growth at 6 rows -->
<ads-text-area
  label="Notes"
  rows="3"
  max-rows="6"
  name="notes-capped">
</ads-text-area>

<!-- Listen for live changes -->
<script>
  document.querySelector('ads-text-area').addEventListener('adsTextAreaInput', (e) => {
    console.log('Current value:', e.detail.value);
  });
</script>
```

### 7.2 Attributes

| Attribute | Type | Default | Description |
|---|---|---|---|
| `label` | string | `""` | Label text above the textarea. Always present — never omit. |
| `rows` | number | `3` | Starting visible row count — sets initial height. Auto-resize may grow beyond this. |
| `max-rows` | number | — | Optional cap on auto-resize. Once reached, the textarea scrolls internally. |
| `label-appendix` | string | `""` | Supplementary label text — e.g. "(Optional)". Rendered in `--form-label-text-color-optional`. |
| `hint-text` | string | `""` | Helper text below the textarea. Persists alongside error text. |
| `error-text` | string | `""` | Error message shown above hint-text when `critical` is set. Includes error icon automatically. |
| `critical` | boolean | absent | Error/critical state — rested background, critical bottom border. |
| `success` | boolean | absent | Success state — rested background, success bottom border. Mutually exclusive with `critical`. |
| `required` | boolean | absent | Adds a red `*` and sets `aria-required="true"`. Always set it on required fields (`form-rules` §1.6). |
| `disabled` | boolean | absent | Inactive state — neutral-200 background, no resize handle, `cursor: not-allowed`. |
| `placeholder` | string | `""` | Placeholder text. Never use as a label substitute. |
| `value` | string | `""` | Default textarea content. HTML-escaped before injection to prevent XSS. |
| `name` | string | `""` | Form field name — required for form submission. |
| `textarea-id` | string | auto | id on the internal `<textarea>`. Auto-generated (`ads-ta-XXXXXXX`) if omitted. |

### 7.3 Events

| Event | Detail | Fired when |
|---|---|---|
| `adsTextAreaInput` | `{ value: string }` | Every keystroke — mirrors native `input`. Use for live char-count feedback or reactive UIs. |
| `adsTextAreaChange` | `{ value: string }` | On blur after a change — mirrors native `change`. Use for validation on blur. |

### 7.4 Implementation Notes

- **Auto-resize:** Sets `height = 'auto'` first so `scrollHeight` can shrink when content is deleted, then sets `height = scrollHeight + 'px'`. Without the reset, the textarea only ever grows.
- **min-height from rows:** Computed via `requestAnimationFrame` after render, using `lineHeight + paddingTop + paddingBottom` from `getComputedStyle`. The HTML `rows` attribute provides a native browser fallback while JS resolves.
- **max-rows cap:** Calculated in JS from `getComputedStyle` (`lineHeight × maxRows + padding`) — not CSS — because a CSS `max-height` would need the same resolved value, and JS already has it at render time.
- **Value injection:** Textarea content is text between tags (not a `value` attribute), so the component HTML-escapes `&`, `<`, and `>` before injection to prevent XSS.
- **resize: none on disabled:** The resize handle is removed in the disabled state — a non-interactive handle is visually confusing.
- **Token cascade:** All `--form-input-*`, `--form-label-*`, `--typeramp-*`, and `--focusblock-*` tokens cascade through the shadow boundary from `spec-tokens.css` automatically — no extra wiring needed.
- **Focus ring:** Uses `:focus-visible` so the two-layer ring only appears on keyboard navigation, not mouse click.
- **Re-render on attribute change:** The component re-renders full shadow DOM on each attribute change. Focus will be lost if an attribute is set externally while the user is typing — acceptable for prototypes.
- **Reduced motion:** Transitions are set to `0.01ms` (not `0`) when `prefers-reduced-motion: reduce` is active — instant but still fires transition events for any JS that listens.
