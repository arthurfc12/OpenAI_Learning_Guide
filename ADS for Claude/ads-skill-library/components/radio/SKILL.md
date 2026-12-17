---
name: radio
description: "ADS Radio (ads-radio, ads-radio-group): states, sizes, tokens, group orientations, and accessibility. Use when building radio buttons or a single-choice group where all options (roughly 2–7) stay visible at once."
---

# ADS Radio

This skill covers the ADS Radio component (`ads-radio` and `ads-radio-group`). It depends on `foundation` — all token values, accessibility rules, and size conventions defined there apply here.

> Always run the **Pre-build Checklist** from `foundation` before finalising any Radio instance.

Shared form rules (error/helper text order, field spacing, motion, dark mode, accessibility checklist, breakpoint, touch targets) live in `form-rules`.

---

## 1. Radio

### 1.1 Overview

Radio buttons let users select exactly one option from a set of mutually exclusive choices. The ADS radio system ships as two cooperating web components:

- `ads-radio` — a single radio button with label, size, state, and helper text.
- `ads-radio-group` — a semantic `<fieldset>` wrapper that provides a group label, appendix, hint text, and error text for a set of radio items.

ADS Hub page: `Components/radio.html` (Hub only — not shipped with this plugin)
Web component: `ads-spec-radio.js`

---

### 1.2 When to Use

| Situation | Use |
|---|---|
| User must pick exactly one option from a short list (2–7 options) | `ads-radio-group` |
| All options should be visible simultaneously (nothing hidden behind a dropdown) | `ads-radio-group` |
| Immediate selection — no submit required | `ads-radio-group` |
| Binary choice where both options are semantically meaningful | Two-item `ads-radio-group` |

---

### 1.3 When Not to Use

- **Multiple selections allowed** — use `ads-checkbox` instead.
- **More than ~7 options** — use `ads-select` (dropdown) to avoid overwhelming the layout.
- **Long option labels with supporting text** — consider a card-based selection pattern rather than radio buttons.
- **Settings that take effect immediately without a form submit** — consider `ads-toggle` for binary on/off behaviour.

---

### 1.4 Sizes

| Size | Selector | Inner dot | Token |
|---|---|---|---|
| `sm` | 24 × 24 px | 10 × 10 px | `--form-selector-width-sm` / `--form-selector-height-sm` |
| `md` | 32 × 32 px | 14 × 14 px | `--form-selector-width-md` / `--form-selector-height-md` |
| `lg` | 40 × 40 px | 18 × 18 px | `--form-selector-width-lg` / `--form-selector-height-lg` |

Match size to the adjacent form fields. MD is the default.

---

### 1.5 States

| State | Visual |
|---|---|
| Rested (unchecked) | Ring: `--form-selector-color-unselected-rested` (neutral-400, #555555) |
| Hover / focus (unchecked) | Ring: `--form-selector-color-unselected-hover` (brand-400, #7500C0) |
| Checked | Ring + dot: `--form-selector-color-selected-rested` (brand-400, #7500C0) |
| Checked + hover | Ring + dot: `--form-selector-color-selected-hover` (brand-300, #A100FF) |
| Disabled (unchecked) | Ring: `--form-selector-color-unselected-inactive` (neutral-200, #CFCFCF) |
| Disabled (checked) | Ring + dot: `--form-selector-color-selected-inactive` (neutral-200, #CFCFCF) |
| Critical | Ring: `--form-selector-color-unselected-critical` (critical-300, #D60D0D) |
| Focus ring | 3-layer `box-shadow`: `--focusblock-glow` + 2px white `--focusblock-outline-inner-color` + 4px `--focusblock-outline-outer-color-brand` (#A100FF) |

Light-mode values shown; the hexes are what the tokens resolve to in `foundation`. Dark-mode
values flip with the shared `--form-selector-*` set — see `checkbox` §1.12 for the full
light/dark mapping.

---

### 1.6 Anatomy

**Single `ads-radio`:**
1. Selector ring (outer circle, border-radius: 50% — **documented exception** to the `CLAUDE.md` no-rounded-corners rule; a square radio reads as a checkbox and breaks the visual convention for single-choice controls)
2. Inner dot (shown when checked, ~44% of outer diameter)
3. Label text
4. Helper text (optional, beneath label — see the Known issue below: the kit draws it at 12px)

**`ads-radio-group`:**
1. Group label (rendered as `<legend>`)
2. Required indicator `*` (when `required` attribute is present)
3. Label appendix (styled lighter, e.g. "(Optional)")
4. Slot — projected `ads-radio` children
5. Error text (with error icon SVG, `role="alert"`)
6. Hint text

---

### 1.7 Orientations (radio-group)

| Value | Behaviour |
|---|---|
| `vertical` (default) | Radio items stack vertically with 12px gap. Use for most forms. |
| `wrap` | Items flow horizontally and wrap to new lines. Use for 2–4 short options. |

Vertical is the default because a single column is the easiest to scan. Use `wrap` only
where horizontal space genuinely allows it — on mobile, groups are always `vertical`
(one item per row).

---

### 1.8 ads-radio Props / API

| Attribute | Type | Default | Description |
|---|---|---|---|
| `label` | string | "" | Visible label; also used as `aria-label` on the native input. |
| `size` | `"sm"\|"md"\|"lg"` | `"md"` | Scales selector and font. |
| `checked` | boolean | absent | Presence = initially selected. |
| `disabled` | boolean | absent | Non-interactive; dims ring and label. |
| `critical` | boolean | absent | Red ring for validation error on unchecked state. |
| `helper-text` | string | absent | Secondary line beneath the label. Renders at 12px — see the Known issue below. |
| `hide-label` | boolean | absent | Visually hides label; still accessible. |
| `name` | string | absent | Forwarded to `input[name]`. Required for native mutual exclusion within a group. |
| `value` | string | absent | Forwarded to `input[value]`. |
| `radio-id` | string | auto | Sets the inner input `id`. Auto-generated if omitted. |

> **Known issue — 12px helper text (Hub component).** `<ads-radio>` draws `helper-text` in UI Text XS (12px), below the 14px minimum in `accessibility` §3. Prefer the group's `hint-text` (14px) for supporting copy. If a per-option helper line is essential, raise its size from the page — the component reads the size from tokens, which inherit into its shadow DOM:
> ```css
> ads-radio {
>   --typeramp-uitext-xs-font-size: var(--typeramp-body-sm-font-size);     /* 14px — Body / SM */
>   --typeramp-uitext-xs-line-height: var(--typeramp-body-sm-line-height);
> }
> ```
> Flag the override in your build summary.

#### Methods

| Method | Description |
|---|---|
| `select()` | Marks checked; fires `ads-radio-change`. No-op if disabled or already checked. |
| `deselect()` | Marks unchecked programmatically. No-op if disabled. |

#### Events

| Event | Detail | Description |
|---|---|---|
| `ads-radio-change` | `{ checked: boolean, value: string }` | Fires on user interaction or `select()`. Bubbles + composed — listen on the group to catch all children. |

---

### 1.9 ads-radio-group Props / API

| Attribute | Type | Default | Description |
|---|---|---|---|
| `label` | string | absent | Group label text; rendered as `<legend>`. |
| `label-appendix` | string | absent | Supplementary text after label (e.g. "(Optional)"). |
| `hint-text` | string | absent | Helper copy beneath the group. |
| `error-text` | string | absent | Validation error message with `role="alert"`. |
| `required` | boolean | absent | Adds `*` indicator to the legend. |
| `orientation` | `"vertical"\|"wrap"` | `"vertical"` | Stack vs. horizontal-wrap layout. |

---

### 1.10 Token Mapping

No dedicated `--radio-*` namespace. All values reference the shared `--form-selector-*` tokens used by Checkbox and Toggle.

| Role | Token |
|---|---|
| Ring rested | `--form-selector-color-unselected-rested` |
| Ring hover | `--form-selector-color-unselected-hover` |
| Ring disabled | `--form-selector-color-unselected-inactive` |
| Ring critical | `--form-selector-color-unselected-critical` |
| Ring + dot checked | `--form-selector-color-selected-rested` |
| Ring + dot checked hover | `--form-selector-color-selected-hover` |
| Ring + dot checked disabled | `--form-selector-color-selected-inactive` |
| Focus ring | `--focusblock-outline-outer-color-brand` (outer), `--focusblock-outline-inner-color` (inner), `--focusblock-glow` |
| Selector width SM | `--form-selector-width-sm` (= `--spacing-24`) |
| Selector width MD | `--form-selector-width-md` (= `--spacing-32`) |
| Selector width LG | `--form-selector-width-lg` (= `--spacing-40`) |
| Label font family | `--font-family-brand` |
| Label colour | `--form-selector-text` |
| Helper text | `--form-selector-helper-text` (→ `--global-text-body-color-tertiary`) |
| Required * | `--color-status-critical-300` |

---

### 1.11 Usage Snippets

```html
<link rel="stylesheet" href="spec-tokens.css" />
<script src="ads-spec-radio.js"></script>

<!-- Single ads-radio element (shown for reference — in real forms always place it in a group) -->
<ads-radio label="Option A" name="choice" value="a" checked></ads-radio>

<!-- Grouped radios (most common usage) -->
<ads-radio-group label="Select a plan" required hint-text="Change any time.">
  <ads-radio label="Free"    name="plan" value="free"    checked></ads-radio>
  <ads-radio label="Pro"     name="plan" value="pro"></ads-radio>
  <ads-radio label="Enterprise" name="plan" value="ent" disabled></ads-radio>
</ads-radio-group>

<!-- Horizontal wrap orientation -->
<ads-radio-group label="Notification frequency" orientation="wrap">
  <ads-radio label="Immediately" name="freq" value="now" checked></ads-radio>
  <ads-radio label="Daily"       name="freq" value="daily"></ads-radio>
  <ads-radio label="Weekly"      name="freq" value="weekly"></ads-radio>
</ads-radio-group>

<!-- Listening for selection changes -->
<ads-radio-group id="grp" label="Preference">
  <ads-radio label="A" name="pref" value="a"></ads-radio>
  <ads-radio label="B" name="pref" value="b"></ads-radio>
</ads-radio-group>
<script>
  // ads-radio-change bubbles out of shadow DOM — listen on the group
  document.getElementById('grp').addEventListener('ads-radio-change', (e) => {
    console.log('selected:', e.detail.value);
  });
</script>

<!-- Validation pattern -->
<ads-radio-group id="contact" label="Contact method" required
  error-text="Please select a contact method.">
  <ads-radio label="Email" name="contact" value="email" critical></ads-radio>
  <ads-radio label="Phone" name="contact" value="phone" critical></ads-radio>
</ads-radio-group>
<script>
  document.getElementById('contact').addEventListener('ads-radio-change', () => {
    document.querySelectorAll('#contact ads-radio').forEach(r => r.removeAttribute('critical'));
    document.getElementById('contact').removeAttribute('error-text');
  });
</script>

<!-- Dark mode -->
<div data-theme="dark">
  <ads-radio-group label="Dark mode group">
    <ads-radio label="Option A" name="dark-demo" value="a" checked></ads-radio>
    <ads-radio label="Option B" name="dark-demo" value="b"></ads-radio>
  </ads-radio-group>
</div>
```

---

### 1.12 Accessibility

| Feature | Implementation |
|---|---|
| Semantic group | `<fieldset>` + `<legend>` provided by `ads-radio-group` |
| Mutual exclusion | Native `name` attribute groups radios so the browser enforces single-selection |
| Checked state | Native `<input type="radio" checked>` — no ARIA needed |
| Required indicator | `aria-hidden="true"` on the visual `*`; the legend text should include "(required)" for screen readers if needed |
| Error message | `role="alert"` on the error text span so it is announced on appearance |
| Hide label | `clip-path` visually hides the label column; `aria-label` on the input still provides the name |
| Focus ring | 3-layer ring on the selector (glow + 2px white inner + 4px brand purple #A100FF outer) on all interactive elements |
| Keyboard | Native `<input type="radio">` — arrow keys cycle within a group, Tab moves between groups |
| Touch target | The transparent native input fills the selector (SM 24 · MD 32 · LG 40px). On touch viewports extend the hit area as `form-rules` §3.3 describes |

---

### 1.13 Constraints & Guardrails

| ✅ DO | ❌ DON'T |
|---|---|
| Always assign the same `name` attribute to all radios within a logical group | Forget `name` — without it, the browser can't enforce mutual exclusion |
| Pre-select a sensible default where one exists | Leave all radios unselected without a fallback UX for the required case |
| Pair `critical` on each radio with `error-text` on the group | Show red rings with no explanation of the error |
| Remove `critical` and `error-text` once a valid option is selected | Leave the error state visible after the user has corrected the input |
| Use `orientation="wrap"` only for 2–4 short labels | Put long labels or more than 5 options in wrap mode |
| Match size to the adjacent form field density | Mix SM radios in a LG form layout |
| Use `ads-radio-group` for any group with more than one item | Manually write `<fieldset>` / `<legend>` — let the component handle the semantics |
| Offer at least two options in every group | Use a single radio on its own — a lone yes/no choice is a Checkbox |
| Default to `orientation="vertical"` | Default to `wrap` — a horizontal row is harder to scan |
| Treat selecting a radio as choosing a value only | Navigate, submit the form, or fire an irreversible action when a radio is selected |
