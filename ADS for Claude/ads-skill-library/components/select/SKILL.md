---
name: select
description: "ADS Select component: a form control for choosing from a predefined list — one option, or several with the `multiple` attribute — anatomy, API, states, sizes, keyboard behaviour, accessibility, and responsive rules. Use when building a select, single-choice dropdown or checkbox multi-select form field with 4 or more options."
---

# ADS Select

A form control for choosing one option from a predefined list — or several, with `multiple` (§4.1). This skill depends on `foundation` — all token values, spacing, motion, and accessibility rules defined there apply here.

ADS Hub page: `Components/select.html` (Hub only — not shipped with this plugin).

Shared form rules (error/helper text order, field spacing, motion, dark mode, accessibility checklist, breakpoint, touch targets) live in `form-rules`. The open panel follows `dropdown`.

---

## 1. Overview / When to Use / When Not to Use

The Select presents a list of fixed options to the user inside a floating panel. The user clicks the trigger field to open the panel, then clicks an option to make their selection. The trigger then displays the chosen label and the panel closes.

| ✅ Use when… | ❌ Do not use when… |
|---|---|
| 4 or more predefined options exist | Fewer than 4 options — use Radio instead |
| Vertical space is constrained and showing all options inline would crowd the form | The list of options is unknown in advance — use Text Field |
| The selected value is the only one the user needs to see at a time | Several selections are needed and all options should stay visible — use a Checkbox group (for a long list, use `multiple`, §4.1) |

---

## 2. Anatomy

```
[ ① Label ][ ② Optional/Required ]
┌────────────────────────────────────────────────────┐
│  ④ Value / placeholder text           ⑤ Chevron ▾  │
└────────────────────────────────────────────────────┘
┌────────────────────────────────────────────────────┐  ← ⑥ Panel
│  ⑦ Option item                                     │
│  ⑦ Option item                                     │
│  …                                                 │
└────────────────────────────────────────────────────┘
[ ③ Error message ]  [ ③ Helper text ]
```

| # | Part | Required | Notes |
|---|---|---|---|
| 1 | Label | Yes | Always present; linked to the trigger via `for`/`id`. |
| 2 | Optional / Required indicator | Conditional | "(Optional)" in `--form-label-text-color-optional` (neutral-400), or red `*` in `--form-label-requiredmark-color` (critical-300). Never both. |
| 3 | Trigger container | Yes | The bordered field-button. Carries all state visual changes. Square corners, 1px border, shares token set with Text Field. |
| 4 | Value / placeholder text | Yes | Placeholder shown at rest in neutral-400. Selected option label shown in neutral-black once chosen. |
| 5 | Chevron icon | Yes | 20px. Points down at rest, rotates 180° when open. Always present — not optional. |
| 6 | Panel | Conditional | Listbox that opens below the trigger. 16px gap from trigger (`--select-gap`). Width matches trigger exactly. Max height should be capped and scrollable for long lists. |
| 7 | Option item | Conditional | 48px height (32px at SM), 16px horizontal padding. Hover/focus background is neutral-100. Selected option shown in Regular (400) — visual distinction is the checkmark, not weight. |

---

## 3. When Not to Use

- **Don't use Select for fewer than 4 options** — use Radio so all options are visible simultaneously.
- **Don't use Select for binary choices** — use Toggle or Checkbox.
- **Don't use Select when options change dynamically** — consider a combobox (search + select) pattern instead.
- **Don't use single Select when multi-selection is needed** — use a Checkbox group when the options fit on screen, or `ads-select` with `multiple` (§4.1) when the list is long.
- **Don't use Select to trigger a destructive or irreversible action** — choosing an option sets a value; actions belong on a Button.
- **Long lists (more than ~10 options)** — `ads-select` has no built-in search. Group options with `data-select-group`, or flag the need for a searchable combobox pattern (not yet covered by the library).

---

## 4. Props / API

| Attribute | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | `""` | Label text above the field |
| `label-appendix` | `string` | `""` | Secondary label text — "(Optional)" etc. |
| `placeholder` | `string` | `"Select an option"` | Text shown when no option is selected |
| `value` | `string` | `""` | `data-value` of the pre-selected option. Resolved to display text on `slotchange`. |
| `name` | `string` | `""` | Form field name. Set on the host only — this prototype build does not write it to a hidden input. |
| `input-id` | `string` | auto | `id` for the internal trigger button. Auto-generated if not set. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Trigger height: sm=32px, md=40px, lg=52px |
| `disabled` | `boolean` | `false` | Prevents all interaction |
| `required` | `boolean` | `false` | Adds red asterisk and `aria-required="true"` |
| `critical` | `boolean` | `false` | Error / invalid state |
| `error-text` | `string` | `""` | Error message shown when `critical` is set |
| `hint-text` | `string` | `""` | Persistent helper text below the field |
| `open` | `boolean` | `false` | Force panel permanently open — docs/anatomy use only |
| `multiple` | `boolean` | `false` | Multi-select. Options toggle on and the panel stays open. `value` becomes a comma-separated list. See §4.1. |

**Options (slotted):**
Each option must have `data-dropdown-item` and `data-value`. Add `tabindex="-1"` so items are keyboard-focusable when the panel is open but not in the tab order when closed.

```html
<div data-dropdown-item data-value="na" tabindex="-1">North America</div>
```

**Group headers (optional):**
Use `data-select-group` (no `data-dropdown-item`) to add non-interactive section labels inside the panel — the equivalent of `<optgroup>`. The panel scrolls when options exceed 320px height. The panel's scrollbar uses ADS scrollbar tokens (`--scrollbar-*`) with the `neutral` variant and `md` size — styled directly in the component's shadow DOM via webkit pseudo-elements and `scrollbar-color`/`scrollbar-width`. No `<ads-scrollbar>` wrapper is needed.

```html
<ads-select label="Skill file" value="core-foundation" placeholder="Select a skill file">
  <div data-select-group>Core</div>
  <div data-dropdown-item data-value="core-foundation" tabindex="-1">foundation.md</div>
  <div data-select-group>Components</div>
  <div data-dropdown-item data-value="components-button" tabindex="-1">buttons.md</div>
</ads-select>
```

**Selection event:**
```javascript
el.addEventListener('ads-select-change', (e) => {
  e.detail.value  // data-value of selected option
  e.detail.label  // visible text of selected option
  e.detail.item   // the DOM element
});
```

### 4.1 Multi-select (`multiple`)

Add `multiple` to let users choose several options from one field.

- Each click, Enter or Space toggles one option. The panel stays open so users can pick several in one pass.
- The listbox gets `aria-multiselectable="true"`, and each option's `aria-selected` follows its state.
- Put an `<ads-checkbox>` inside each option to show its state. The select keeps the checkbox's `checked` in sync and turns off its pointer events, so a click always toggles the option, never the checkbox alone.
- The option's label is read from its **text content**, so keep the visible text in the option itself, not only in the checkbox's `label` attribute. Hide the checkbox from assistive tech (`aria-hidden="true"`) so the option isn't announced twice — the option already carries `aria-selected`.
- `value` is a comma-separated list of `data-value`s, for example `value="eu,apac"`. Selection is kept in option order.
- The trigger shows the placeholder (nothing chosen), the option's label (one chosen) or "N selected" (two or more).

```html
<ads-select label="Regions" placeholder="Select regions" multiple value="eu">
  <div data-dropdown-item data-value="na" tabindex="-1">
    <ads-checkbox size="sm" label="North America" hide-label aria-hidden="true"></ads-checkbox>North America
  </div>
  <div data-dropdown-item data-value="eu" tabindex="-1">
    <ads-checkbox size="sm" label="Europe" hide-label aria-hidden="true"></ads-checkbox>Europe
  </div>
</ads-select>
```

`ads-select-change` fires on every toggle. In multiple mode the detail also carries arrays:

```javascript
el.addEventListener('ads-select-change', (e) => {
  e.detail.values  // ['na', 'eu'] — use this, not value, for the list
  e.detail.labels  // ['North America', 'Europe']
  e.detail.value   // 'na,eu' — comma-joined
  e.detail.label   // 'North America, Europe'
  e.detail.item    // the option that was toggled
});
```

---

## 5. States

| State | Trigger appearance |
|---|---|
| Rested | White background, neutral-200 top/side borders, neutral-400 bottom border, neutral-400 placeholder text |
| Hover | neutral-100 background, brand-400 full border |
| Open / Focus | Rested background and borders — no change; the ADS focus ring (2px white inner, 4px purple outer) alone signals focus |
| With value | Same as rested; value text is neutral-black (typing color) |
| Critical | Rested background (no tint), rested top/side borders, `--form-input-border-critical` bottom border; the whole border turns critical on hover |
| Disabled | neutral-200 background, neutral-200 border, neutral-500 text, dimmed chevron, `cursor: not-allowed` |

**Motion:** the trigger's border, background and focus ring, the chevron's 180° rotation, and
the panel fade all transition over `--duration-fast` (150ms) with `--easing-standard`. Use the
token directly — it already carries `ms`.

---

## 6. Sizes

| Size | Height | Font size / ramp |
|---|---|---|
| SM | 32px (`--form-input-textfield-height-sm`) | Body/MD (16px) |
| MD | 40px (`--form-input-textfield-height-md`) | Body/MD (16px) |
| LG | 52px (`--form-input-textfield-height-lg`) | Body/LG (18px) |

All sizes share the same padding (12px horizontal, 8px vertical). Option rows inside the panel are 48px at MD and LG, and 32px with UI Text SM (14px) at SM.

---

## 7. Keyboard Behavior

| Key | Behavior |
|---|---|
| Space / Enter (on trigger) | Opens the panel |
| ↓ / ↑ | Moves focus between options |
| Enter (on focused option) | Selects the option, closes the panel, returns focus to trigger. With `multiple`: toggles the option and the panel stays open. |
| Space (on focused option, `multiple` only) | Toggles the option; the panel stays open |
| Escape | Closes the panel, returns focus to trigger |
| Tab | Closes the panel, moves focus naturally |

---

## 8. Accessibility

```
□ Trigger: role="combobox", aria-haspopup="listbox", aria-expanded, aria-controls
□ Panel:   role="listbox", id matching trigger's aria-controls
□ Options: [data-dropdown-item], aria-selected (managed by the component)
□ Required fields: aria-required="true" on the trigger
□ Critical fields: aria-invalid="true" on the trigger — not yet implemented; add to ads-spec-select.js
□ Focus ring: 2px white inner + 4px brand purple outer on the trigger when open/keyboard-focused
□ Each option has tabindex="-1" so it receives programmatic focus but is not in the tab order when closed
□ Chevron is aria-hidden="true" — it is decorative
□ Label is linked via for/id (shadow DOM — rendered as id on the trigger button)
□ Error text uses role="alert" so screen readers announce it on appearance
```

---

## 9. Token Reference

The Select reuses `--form-input-*` and `--form-label-*` tokens from Text Field for the trigger, and `--utilitydropdown-*` tokens from Dropdown for the panel. No select-specific tokens exist.

Key trigger tokens:
- `--form-input-textfield-height-{sm|md|lg}` — trigger heights
- `--form-input-background-rested` / `-hover` / `-focus` / `-critical` / `-inactive`
- `--form-input-border-rested` / `-hover` / `-critical` / `-inactive`
- `--global-border-color-200` — lighter top/side rested border
- `--form-input-text-color-rested` — placeholder color
- `--form-input-text-color-typing` — selected value color
- `--focusblock-outline-inner-*` / `--focusblock-outline-outer-*` — focus ring

Key panel tokens:
- `--utilitydropdown-container-background-rested` / `-hover`
- `--utilitydropdown-item-height` — 48px option row height
- `--utilitydropdown-item-padding-{left|right}` — 16px horizontal option padding
- `--utilitydropdown-item-text-rested` / `-hover`
- `--shadow-md` — panel elevation, so the open list separates from the page

Motion tokens: `--duration-fast` + `--easing-standard` (see §5).

---

## 10. Constraints & Guardrails

| ✅ DO | ❌ DON'T |
|---|---|
| Use for 4+ predefined options | Use for fewer than 4 options — use Radio |
| Always provide a visible label | Use placeholder as a label substitute |
| Mark options with `data-dropdown-item`, `data-value`, and `tabindex="-1"` | Omit `tabindex="-1"` — items will be unreachable from the keyboard when the panel opens |
| Show errors with both `critical` attribute and `error-text` | Rely on the red border alone to communicate an error |
| Pre-select via the `value` attribute | Imperatively call `.click()` on an option to pre-select |
| Keep option labels short and parallel in structure | Mix verb phrases and nouns in the same list |
| Pre-select the most common or neutral option when a default makes sense | Default to a destructive or irreversible option |
| Keep the `--shadow-md` elevation on the open panel | Remove the shadow — the panel visually merges with the page |
| Close the panel on Escape, Tab, and outside click | Leave the panel open after focus moves away |

---

## 11. Responsive Behavior

| Viewport | Rule |
|---|---|
| Mobile (below the `form-rules` breakpoint) | Trigger is full-width (`width: 100%`); the panel matches the trigger, so it is full-width too |
| Desktop | Trigger follows the field-width rules in `form-rules`; the panel width matches the trigger |
