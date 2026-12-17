---
name: text-field
description: "ADS Text Field: the default single-line text input — anatomy, sizes, states, tokens, and API. Use when building any single-line text input."
---

# ADS Text Field

Single-line text input. The default form input for free-text data entry. This skill depends on `foundation` — all token values, spacing, motion, and accessibility rules defined there apply here. Shared form rules (error/helper order, field spacing, motion, responsive layout, accessibility checklist) live in `form-rules` — load it alongside this skill; the label itself is specified in `input-label`.

ADS Hub page: `Components/text-field.html` (Hub only — not shipped with this plugin).

---

## 1. Overview / When to Use / When Not to Use

The Text Field is the standard form control for collecting short, single-line free text of unpredictable length or format — a name, an email address, a search query. It appears in three sizes (SM, MD, LG) with a full validation state matrix and optional leading or trailing icons, all driven by the same `--form-input-*` and `--form-label-*` token set.

| ✅ Use when… | ❌ Do not use when… |
|---|---|
| Collecting short, single-line free text (name, email, search query) | Input requires multiple lines — use Text Area |
| The user types an answer rather than selecting from options | There are fewer than 4 predefined options — use Radio |
| Free-form input of unpredictable length or format | The user toggles a binary on/off — use Toggle or Checkbox |

---

## 2. Anatomy

```
[ ① Label ][ ② Optional/Required ]
┌─────────────────────────────────────────────────────────────┐
│ ④ Leading icon? │ ③ Placeholder / value text  │ ⑤ Trailing icon? │
└─────────────────────────────────────────────────────────────┘
[ ⑥ Error message ]  [ ⑦ Helper text ]
```

| # | Part | Required | Notes |
|---|---|---|---|
| 1 | Label | Yes | Always present; linked to the input via `for`/`id`. `<ads-text-field>` renders its own `<label>` in shadow DOM. Never use placeholder text as a label substitute. |
| 2 | Optional / Required indicator | Conditional | "(Optional)" in `--form-label-text-color-optional` (neutral-400), or red `*` in `--form-label-requiredmark-color` (critical-300). Never both on the same field. |
| 3 | Input container | Yes | The bordered `.form-input-wrap` wrapper. Carries all state visual changes (background, border, focus ring). Square corners, 1px border. |
| 4 | Placeholder / value text | Yes | Placeholder shown at rest in neutral-400. Typed value shown in neutral-black. Max 120 characters via `maxlength`. |
| 5 | Icon (leading or trailing) | No / Conditional | Set with the `leading-icon` / `trailing-icon` attributes (§7.2). Sized to the field: 16px (SM), 20px (MD), 24px (LG); rendered `aria-hidden="true"`. A field can carry a leading and trailing icon simultaneously — unlike Button, they are not mutually exclusive. Error icon is mandatory in critical state — never rely on border colour alone. |
| 6 | Error message | Conditional | Shown above helper text when state = critical. Always paired with the error icon. |
| 7 | Helper text | No | 14px / 400 (Body / SM). Persistent below the input across all states — including when an error message is also present. Never hidden by an error. |

> Icon colour: the kit component colours leading and trailing icons with `--form-input-icon-color` (secondary body text). `--form-input-icon-search-inactive` (neutral-black) also exists, for the search icon.

---

## 3. Sizes

| Size | Height | Token |
|---|---|---|
| **SM** | `32px` | `--form-input-textfield-height-sm` → `var(--spacing-32)` |
| **MD** | `40px` | `--form-input-textfield-height-md` → `var(--spacing-40)` |
| **LG** | `52px` | `--form-input-textfield-height-lg` → `var(--spacing-52)` |

**Padding:** 12px horizontal (`--form-input-padding-horizontal`) · 8px vertical (`--form-input-padding-vertical`)  
**Max-width:** 848px (`--form-input-max-width`) at every viewport width  
**Min-height (full field incl. label + helper):** 80px (`--form-input-min-height`)  
**Border radius:** Square (`--form-input-corners` → `var(--global-corners-square)` → 0px) — same as all ADS components  
**Layout:** Max 2 text fields per row on desktop · 1 per row on mobile, filling the container width (breakpoint and layout rules: `form-rules` §3). LG is not recommended on mobile — use MD.  
**Choosing a size:** SM for compact UIs, MD by default, LG for a prominent single field.  
**LG typography:** Shifts from `--typeramp-body-md-*` to `--typeramp-body-lg-*` — the only size that uses a larger type ramp.

---

## 4. States

### 4.1 Full State Matrix

> **Bottom border variant (default):** In the rested and typed states the input uses a 4-sided border where top/left/right are subtle (`--global-border-color-200` — neutral-200 light, neutral-400 dark) and the bottom is visually stronger (`--form-input-border-rested` / `--form-input-border-typed`). In hover and inactive states all 4 sides use the same colour. Focus keeps the rested borders. Critical and success keep the rested top/left/right and colour only the bottom border — all 4 sides take the status colour on hover. This asymmetric treatment is the default border style of the Text Field.

| State | Background | Border | Text |
|---|---|---|---|
| **Rested** | `--form-input-background-rested` (white) | top/left/right: `--global-border-color-200` (neutral-200 light / neutral-400 dark) · bottom: `--form-input-border-rested` (neutral-400) | `--form-input-text-color-rested` (neutral-400 — placeholder) |
| **Hover** | `--form-input-background-hover` (neutral-100) | `--form-input-border-hover` (brand-400) | neutral-400 (placeholder) |
| **Focus** | Rested background — no change | Rested borders — no change. The `--focusblock-*` box-shadow ring alone signals focus | `--form-input-text-color-typing` (black) |
| **Typed** | `--form-input-background-typed` (neutral-100) | top/left/right: `--global-border-color-200` (neutral-200 light / neutral-400 dark) · bottom: `--form-input-border-typed` (neutral-500) | `--form-input-text-color-typing` (black) |
| **Critical** | `--form-input-background-rested` — no tint | top/left/right: `--global-border-color-200` · bottom: `--form-input-border-critical` (critical-300 light / critical-200 dark) | `--form-input-text-color-typing` (black) |
| **Critical Hover** | `--form-input-background-rested` — no tint | all 4 sides: `--form-input-border-critical` | black |
| **Success** | `--form-input-background-rested` — no tint | top/left/right: `--global-border-color-200` · bottom: `--form-input-border-success` (success-300) | `--form-input-text-color-typing` (black) |
| **Success Hover** | `--form-input-background-rested` — no tint | all 4 sides: `--form-input-border-success` | black |
| **Inactive** | `--form-input-background-inactive` (neutral-200) | `--form-input-border-inactive` (neutral-200) | `--form-input-text-color-inactive` (neutral-500) |

### 4.2 Focus Ring

Focus keeps the rested background and borders. Only a `box-shadow` focus ring, scoped to `:focus-visible` (keyboard navigation only — not on mouse click), signals focus:

- Glow: `--focusblock-glow` (soft brand glow)
- Inner layer: `--focusblock-outline-inner-border` (2px) · colour: `--focusblock-outline-inner-color` (white)
- Outer layer: `--focusblock-outline-outer-spread` (4px) · colour: `--focusblock-outline-outer-color-brand` (brand-300)

The ring is implemented as `box-shadow`, not CSS `outline`, so border-box layout never shifts between states.

---

## 5. Token Reference

### 5.1 Label

| Token | Resolves to | Role |
|---|---|---|
| `--form-label-spacing` | `var(--spacing-12)` | 12px gap from label bottom to input top |
| `--form-label-text-font-weight` | `var(--font-weight-regular)` | 400 Regular — aligned with `form-rules` and `accessibility` |
| `--form-label-text-color-primary` | `var(--color-neutral-black)` | Rested label colour |
| `--form-label-text-color-optional` | `var(--color-neutral-400)` | "(Optional)" suffix colour |
| `--form-label-requiredmark-font-weight` | `var(--font-weight-semibold)` | Required asterisk weight |
| `--form-label-requiredmark-color` | `var(--color-status-critical-300)` | Required asterisk colour — red, not the label's own black |
| `--form-label-text-sm-font-size` | `var(--typeramp-uitext-sm-font-size)` (14px) | Label type size — SM and MD fields |
| `--form-label-text-sm-line-height` | `20px` | Label line height — SM and MD fields |
| `--form-label-text-sm-letter-spacing` | `-0.16px` | Label letter spacing — SM and MD fields |
| `--form-label-text-lg-font-size` | `var(--typeramp-uitext-md-font-size)` (16px) | LG field label (line height `--form-label-text-lg-line-height`, 28px) |

### 5.2 Input — Structure

| Token | Resolves to | Role |
|---|---|---|
| `--form-input-border` | `1px` | 1px border, all states |
| `--form-input-corners` | `var(--global-corners-square)` | Square (0px radius) |
| `--form-input-max-width` | `848px` | 848px maximum width |
| `--form-input-min-height` | `var(--spacing-80)` | 80px minimum height of the full field (label + input + helper) |
| `--form-input-padding-horizontal` | `var(--spacing-12)` | 12px horizontal padding |
| `--form-input-padding-vertical` | `var(--spacing-8)` | 8px vertical padding |
| `--form-input-textfield-height-lg` | `var(--spacing-52)` | LG height — 52px |
| `--form-input-textfield-height-md` | `var(--spacing-40)` | MD height — 40px |
| `--form-input-textfield-height-sm` | `var(--spacing-32)` | SM height — 32px |
| `--form-input-text-font-weight` | `var(--font-weight-regular)` | Input text is not semibold |
| `--form-input-icon-color` | `var(--global-text-body-color-secondary)` | Leading and trailing icon colour |
| `--form-input-icon-search-inactive` | `var(--color-neutral-black)` | Search icon colour |

### 5.3 Input — Background

| Token | Resolves to | State |
|---|---|---|
| `--form-input-background-rested` | `var(--color-neutral-white)` | Rested |
| `--form-input-background-hover` | `var(--color-neutral-100)` | Hover |
| `--form-input-background-focus` | `var(--color-neutral-100)` | Focus |
| `--form-input-background-typed` | `var(--color-neutral-100)` | Typed |
| `--form-input-background-critical` | `var(--color-status-critical-100)` | Critical |
| `--form-input-background-criticalhover` | `var(--color-status-critical-100)` | Critical Hover |
| `--form-input-background-success` | `var(--color-status-success-100)` | Success |
| `--form-input-background-successhover` | `var(--color-status-success-100)` | Success Hover |
| `--form-input-background-inactive` | `var(--color-neutral-200)` | Inactive |

### 5.4 Input — Border

| Token | Resolves to | State |
|---|---|---|
| `--global-border-color-200` | neutral-200 (light) · neutral-400 (dark) | Top / left / right border — rested and typed states |
| `--form-input-border-rested` | `var(--color-neutral-400)` | Bottom border — rested state |
| `--form-input-border-hover` | `var(--color-brand-core-400)` | Hover |
| `--form-input-border-typed` | `var(--color-neutral-500)` | Bottom border — typed state |
| `--form-input-border-critical` | `var(--color-status-critical-300)` | Critical |
| `--form-input-border-criticalhover` | `var(--color-status-critical-400)` | Critical Hover |
| `--form-input-border-success` | `var(--color-status-success-300)` | Success |
| `--form-input-border-successhover` | `var(--color-status-success-400)` | Success Hover |
| `--form-input-border-inactive` | `var(--color-neutral-200)` | Inactive |

### 5.5 Input — Text

| Token | Resolves to | Role |
|---|---|---|
| `--form-input-text-color-rested` | `var(--color-neutral-400)` | Placeholder text colour |
| `--form-input-text-color-typing` | `var(--color-neutral-black)` | Typed value colour |
| `--form-input-text-color-critical` | `var(--color-neutral-black)` | Critical state text |
| `--form-input-text-color-success` | `var(--color-neutral-black)` | Success state text |
| `--form-input-text-color-inactive` | `var(--color-neutral-500)` | Disabled text colour |

---

## 6. Guidelines

| ✅ DO | ❌ DON'T |
|---|---|
| Always link a label via `htmlFor`/`id` | Rely on placeholder text as a substitute for a label |
| Always set `required` (the `*`) on required fields; add "(Optional)" via `label-appendix` to optional fields where it helps (`form-rules` §1.6) | Leave a required field without its `*`, or put both markers on one field |
| Show validation state with both an icon and a colour | Rely on border colour alone to signal an error |
| Show the error message above the helper text | Show the error message below the helper text |
| Use `autocomplete` attributes where relevant (name, email, tel) | Leave autocomplete off for common form fields |
| Keep a disabled field's text readable (opacity ≥ 0.4) | Use opacity below 0.4 to indicate the disabled state |
| Max 2 text fields per row on desktop · 1 per row on mobile | Pack 3 or more fields into a single desktop row |
| Cap input length at 120 characters via `maxlength="120"` unless more is genuinely needed | Leave `maxlength` unset — unbounded inputs make validation and overflow layout harder to predict |
| Use `aria-describedby` to link error and hint spans to the input | Rely on DOM order alone to associate helper text with its field |
| Do not disable the submit button to indicate errors — show inline field errors instead | Suppress field-level errors and disable submit as a substitute |
| Validate on blur and show the error inline, below the input | Validate on every keystroke or before the user has typed, or show errors only in a toast or at the top of the page |
| Use the same size for every text field in a form | Mix sizes arbitrarily within the same form |
| Use Text Area for multi-line input (messages, descriptions) | Fake multi-line content with a Text Field |

---

## 7. Web Component API

### 7.1 Element

`<ads-text-field>` — defined in `ads-spec-text-field.js`. Load the script once per page after `spec-tokens.css`. No build step, no dependencies. The component creates the `<input>` internally in shadow DOM — no child elements required.

```html
<!-- Load once, after spec-tokens.css -->
<script src="ads-spec-text-field.js"></script>

<!-- Default: md size, no validation state -->
<ads-text-field
  label="Email address"
  placeholder="you@example.com"
  name="email">
</ads-text-field>

<!-- Required field -->
<ads-text-field
  label="Full name"
  required
  placeholder="First and last name"
  name="fullName">
</ads-text-field>

<!-- Critical state with error and hint text -->
<ads-text-field
  label="Email address"
  critical
  value="not-an-email"
  error-text="Enter a valid email address."
  hint-text="We'll only use this to send your receipt."
  name="email">
</ads-text-field>

<!-- Success state -->
<ads-text-field
  label="Username"
  success
  value="jane.doe"
  hint-text="This username is available."
  name="username">
</ads-text-field>

<!-- Listen for value changes -->
<script>
  document.querySelector('ads-text-field').addEventListener('adsTextFieldInput', (e) => {
    console.log(e.detail.value);
  });
</script>
```

### 7.2 Attributes

| Attribute | Type | Default | Description |
|---|---|---|---|
| `label` | string | `""` | Label text above the input. Always present — never omit. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Input height: 32 / 40 / 52px. LG also shifts to the `body-lg` type ramp. |
| `label-appendix` | string | `""` | Supplementary label text — e.g. "(Optional)". Rendered in `--form-label-text-color-optional`. |
| `hint-text` | string | `""` | Helper text below the input. Persists alongside error text when both are set. |
| `error-text` | string | `""` | Error message shown above hint-text when `critical` is set. Includes error icon automatically. |
| `critical` | boolean | absent | Error/critical state — rested background, critical bottom border; sets `aria-invalid="true"`. |
| `success` | boolean | absent | Success state — rested background, success bottom border. Mutually exclusive with `critical`. |
| `required` | boolean | absent | Adds a red `*` before the label and sets `aria-required="true"` on the input. Always set it on required fields (`form-rules` §1.6). |
| `disabled` | boolean | absent | Inactive state — neutral-200 background, `cursor: not-allowed`. |
| `placeholder` | string | `""` | Placeholder text. Never use as a label substitute. |
| `value` | string | `""` | Default input value — sets `defaultValue`, not the live typed value. |
| `name` | string | `""` | Form field name — required for form submission. |
| `input-id` | string | auto | `id` on the internal `<input>`. Auto-generated (`ads-tf-XXXXXXX`) if omitted. |
| `type` | string | `"text"` | Input type: `text`, `email`, `password`, `search`, `tel`, `url`, `number`. |
| `min` | string | `""` | Minimum value — passed to the `<input>`. For `type="number"`. |
| `max` | string | `""` | Maximum value — passed to the `<input>`. For `type="number"`. |
| `step` | string | `""` | Step between allowed values — passed to the `<input>`. For `type="number"`. |
| `leading-icon` | string | `""` | SVG path `d` string (24×24 viewBox) for an icon before the text. Use a path from the Material Sharp set (see `icons`). |
| `trailing-icon` | string | `""` | SVG path `d` string (24×24 viewBox) for an icon after the text. |

### 7.3 Icons (no slots)

The component has no slots. Icons are attributes, not child elements: pass the icon's SVG path `d` string to `leading-icon` or `trailing-icon`. The component draws it at the field's icon size, marks it `aria-hidden="true"` and adds input padding so text clears the icon. Icons are decorative — they can't be clicked.

```html
<ads-text-field label="Search" leading-icon="M15.5 14h-.79l-.28-.27A6.5 6.5 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"></ads-text-field>
```

> **Known issue — `autocomplete` and `maxlength` are ignored.** `<ads-text-field>` passes only the attributes in §7.2 to its internal `<input>`. `autocomplete` and `maxlength` on the host do nothing, so the component can't meet `accessibility` §6 (autocomplete on name and email fields) or this skill's 120-character cap (§6) on its own.
> Workaround: set them on the internal input after it renders. The component rebuilds its shadow DOM whenever an observed attribute changes, so set them again after any such change.
> ```javascript
> const tf = document.querySelector('ads-text-field[name="email"]');
> const apply = () => {
>   const input = tf.shadowRoot.querySelector('input');
>   input.autocomplete = 'email';
>   input.maxLength = 120;
> };
> apply();
> new MutationObserver(apply).observe(tf, { attributes: true });
> ```
> Also set a matching `type` (`email`, `tel`) and `name` — browsers use both to suggest autofill. Autofill inside shadow DOM varies by browser, so test it. Where autofill is essential (sign-in, checkout), flag the gap in your summary.

### 7.4 Events

| Event | Detail | Fired when |
|---|---|---|
| `adsTextFieldInput` | `{ value: string }` | Every keystroke — mirrors native `input` event. Use for live feedback / reactive UIs. |
| `adsTextFieldChange` | `{ value: string }` | On blur after a change — mirrors native `change` event. Use for validation on blur. |

### 7.5 Implementation Notes

- **Token cascade:** All `--form-input-*`, `--form-label-*`, `--typeramp-*`, and `--focusblock-*` tokens cascade through the shadow boundary from `spec-tokens.css` automatically — no extra wiring needed.
- **ID generation:** If `input-id` is omitted, a stable random id (`ads-tf-XXXXXXX`) is generated in the constructor so `<label for="...">` always works, even with multiple fields on the same page.
- **Value attribute:** Sets `defaultValue` on the internal `<input>` — does not override text the user has already typed. To programmatically update the live value: `el.shadowRoot.querySelector('input').value = '...'`.
- **Icon padding:** The component adds input padding on the icon side automatically (inset + icon size + 4px gap). `::part(input)` is not exported, so page CSS can't restyle the input.
- **Focus ring:** Uses `:focus-visible` so the two-layer ring (white inner, brand outer via `--focusblock-*` tokens) only appears on keyboard navigation, not mouse click.
- **Re-render on attribute change:** The component re-renders the full shadow DOM on each attribute change. If an attribute is set externally while the user is typing, input focus will be lost — this is acceptable for prototypes.
- **Reduced motion:** Border-color and box-shadow transitions are set to `0.01ms` (not `0`) when `prefers-reduced-motion: reduce` is active — instant, but still fires transition events for any JS that listens.
