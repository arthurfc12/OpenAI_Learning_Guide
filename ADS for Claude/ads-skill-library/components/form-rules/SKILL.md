---
name: form-rules
description: "ADS shared form rules: error and helper text order, field spacing, state motion, dark mode, the form accessibility checklist, general form patterns, and responsive form layout (breakpoint, touch targets, fields per row). Applies to any form or form-field build — load alongside the field's own skill (input-label, text-field, text-area, select, checkbox, radio, and so on)."
---

# ADS Form Rules

This skill covers the rules shared by **every** ADS form field: error and helper text, spacing, motion, dark mode, accessibility, general form patterns, and responsive layout. It depends on `foundation` and `accessibility` — all token values, spacing, motion, and WCAG rules defined there apply here and win on any conflict. Component-specific values (sizes, state tokens, API) live in each field's own skill; load this one alongside it, never instead of it.

> Always run the **Pre-build Checklist** from `foundation` before finalising any form.

---

## 1. Shared Form Rules

### 1.1 Error and Helper Text

```
[ Label ]
┌──────────────────────────────────────────┐
│ Input in critical state                   │
└──────────────────────────────────────────┘
[ ⚠ Error message ]
[ Helper text ]
```

| Part | Typography | Colour | Notes |
|---|---|---|---|
| Error message | Body / SM — 14px / 400 | `--global-text-body-color-primary` (neutral — flips in dark mode) | Below the input, **above** the helper text. Shown only in the critical state; always paired with the error icon. The icon carries the status colour, not the text — as the kit fields do. |
| Error icon | 16×16px — what the kit fields draw | `--global-icon-color-critical` | Leads the error message; `aria-hidden="true"` — the message text carries the meaning. The `--form-erroricon-width` / `-height` tokens say 24px, but no kit field uses them — hand-built fields use 16px to match. |
| Helper text | Body / SM — 14px / 400 | `--global-text-body-color-tertiary` (neutral-400 light / neutral-200 dark) | Persists in every state — never hidden when an error appears. |

- Order is always **input → error → helper**.
- Helper and error text are never smaller than 14px (`accessibility` §3).
- Error state is signalled by colour **and** icon **and** text — never colour alone (`accessibility` §2.2).

### 1.2 Motion

Form state transitions (border colour, background, focus ring) use:
- Duration: `--duration-fast` (150ms)
- Easing: `--easing-standard`

Transition only `border-color`, `background-color`, `outline-color`, and `box-shadow` — never `transition: all`. Do **not** animate layout properties (height, width) on state change. Respect `prefers-reduced-motion` (`accessibility` §7).

### 1.3 Spacing

| Context | Token | Value |
|---|---|---|
| Between form fields (vertical) | `--space-6` | 24px |
| Label → input | `--form-label-spacing` | 12px — the token the `<ads-*>` field components use internally |
| Input → error / helper text | `--space-1` | 4px — the gap the `<ads-*>` field components use |

Between-field gaps follow the `foundation` §3 context map. Label → input uses the component token, and input → error / helper uses 4px, so hand-built fields match the `<ads-*>` components.

### 1.4 Dark Mode

Set `data-theme="dark"` on an ancestor. All `--form-input-*` and `--form-label-*` tokens re-resolve automatically — never write separate dark-mode colour values. Key resolved differences:

- Input background (rested): `--color-neutral-500` instead of white
- Input bottom border (rested): `--color-neutral-200` instead of neutral-400
- Label and typed text: `--color-neutral-white`
- Checkbox / radio unselected border (rested): `--color-neutral-white` (the selected fill stays `--color-brand-core-400` in both modes)

### 1.5 Accessibility Checklist

- [ ] Every input has a visible, programmatically linked `<label>` (`input-label`)
- [ ] Fields that collect personal data (name, email, phone, address) set the matching `autocomplete` value (WCAG 1.3.5)
- [ ] Error and helper text are linked to the input via `aria-describedby`
- [ ] Required fields **always** show a visible `*` after the label, plus `required` + `aria-required="true"` (§1.6)
- [ ] Failed fields set `aria-invalid="true"`, reset to `"false"` on correction
- [ ] Disabled fields use the `disabled` attribute — not visual styling alone
- [ ] Focus ring is visible and meets 3:1 contrast
- [ ] Checkbox and radio groups use `<fieldset>` + `<legend>`
- [ ] Select follows the ARIA pattern defined in `select`
- [ ] No validation fires before the user has interacted with the field — validate on blur
- [ ] A form-level validation summary, if used, has `role="alert"`

### 1.6 Required and Optional Fields

- **Always mark a required field with `*`** after its label text — on every form, even when most fields are required. Pair it with `required` and `aria-required="true"` on the input so screen readers announce it too.
- The `*` is decorative for screen readers (`aria-hidden="true"`); `aria-required` carries the meaning.
- Add "(Optional)" after the label of an optional field where it helps — for example in a long form where most fields are required.
- When a form has more than a couple of fields, explain the `*` once above it: "Fields marked * are required".

---

## 2. General Form Patterns

| ✅ Do | ❌ Don't |
|---|---|
| Group related fields together with clear section headings | Mix unrelated fields in a single unsectioned form |
| Use `--space-6` (24px) vertical gap between form fields | Use inconsistent gaps between fields |
| Use `--form-label-spacing` (12px) between label and input | Collapse the label directly against the input border |
| Apply `--duration-fast` transitions with `--easing-standard` on state changes | Animate border/background with slow or no easing |
| Use colour **and** icon together to communicate error state | Rely on colour alone to communicate errors |
| Disable the input with the `disabled` HTML attribute | Fake a disabled state with only CSS opacity |
| Show a character count for length-limited fields (e.g. Text Area) | Let users exceed limits and show an error only on submit |
| Make the form's submit the single Brand Primary button on the screen — other actions use Brand Tertiary or Ghost | Use multiple Primary buttons in one form, or add a Primary when one already exists elsewhere on the page |

---

## 3. Responsive Behaviour

### 3.1 Breakpoint

Mobile is the `foundation` §10 **Small** tier (below `720px`); desktop rules apply from **Medium** (`720px`) up. Use the foundation breakpoints — never a form-specific one.

### 3.2 Form Layout

| Viewport | Rule |
|---|---|
| Desktop (≥ 720px) | Max **2 fields per row** |
| Mobile (< 720px) | **1 field per row**; fields fill the full container width |
| All widths | `max-width: 848px` per field (`--form-input-max-width`) — never let fields stretch full-page-width on large monitors |

Labelled fields sit in **Wide** gutter mode — never hang them into the gutter, which misaligns the label from the field (`foundation` §10).

### 3.3 Touch Targets

On touch viewports, every interactive form control — selectors, chips, clear and show/hide buttons, tooltip triggers — has a minimum **44×44px** target. Extend the hit area with `min-height` or padding on the label wrapper or button; do not scale up the visual control. Component-specific target details live in each component's skill.
