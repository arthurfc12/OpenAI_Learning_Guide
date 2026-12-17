---
name: range-slider
description: "ADS Range Slider (ads-range-slider): anatomy, states, tokens, and accessibility. Use when building a slider or range input."
---

# ADS Range Slider

This skill covers the ADS Range Slider component (`ads-range-slider`). It depends on
`foundation` — all token values, spacing, motion, and accessibility rules defined
in that skill apply here.

> Always run the **Pre-build Checklist** from `foundation` before finalising any
> Range Slider instance.

---

## 1. Range Slider

### 1.1 Overview

The ADS Range Slider is a horizontal input for selecting a numeric value within a
defined range. Two modes:

- **Single** (default) — one thumb, filled track from min to the current value.
- **Range** — two thumbs, filled track between the lower and upper values.

Both modes sync bidirectionally with number input fields and emit clean custom events
on every live change and on each committed value change.

ADS Hub page: `Components/range-slider.html` (Hub only — not shipped with this plugin)
Web component: `ads-spec-range-slider.js`

---

### 1.2 When to Use

| Situation | Rationale |
|---|---|
| One numeric value within a range | Volume, opacity, zoom, brightness — any single scalar with clear min/max |
| Bounded interval selection | Price filter, date range, audio EQ band — when the user must set both ends simultaneously |
| Approximate selection is acceptable | If the user needs an exact value, a text field is more reliable (the slider's input field also accepts exact entry as a secondary path) |

---

### 1.3 When Not to Use

- **Exact value is always required** — use a plain `<input type="number">` or ADS text field.
- **Very large ranges without meaningful steps** — a 0–1,000,000 range with step=1 gives no usable drag granularity.
- **Categorical selection** — use a Radio group or Select dropdown.
- **Non-numeric ranges** — the component only supports numeric values.

---

### 1.4 Anatomy

**Single mode:**
```
[① Field label]                              [⑥ Value input]
[② Min] ─────────[③ Track]─[④ Fill]─[⑤ Thumb]──────── [⑦ Max]
[⑧ Helper text]
```

**Range mode (additions):**
```
[② Min] ──[⑤ Lower thumb]──[④ Fill]──[⑨ Upper thumb]── [⑦ Max]
           [⑥ Lower input]            [⑩ Upper input]
```

| Part | Notes |
|---|---|
| ① Field label | 14px / 400 (Regular). Set via `label` attribute. Required — used as ARIA label on thumbs. |
| ② Min label | Displays the `min` value. 14px / 400. Fixed-width, no shrink. |
| ③ Track (unfilled) | 4px tall, square ends, full-width. Clickable — moves nearest thumb to click point. |
| ④ Filled track | Brand-300 (#A100FF) in both variants. Runs from min to value (single) or between thumbs (range). |
| ⑤ Thumb | 16×16px square rotated 45° (diamond). Brand-300 fill, white border (light) or neutral-500 border (dark). Scales to 1.25× (~20×20px) on focus/active. |
| ⑥ Value input | Single: a 72×32px native number field, right of the label row. Range: two SM `<ads-text-field>` inputs below the track (needs `ads-spec-text-field.js`, §1.10). |
| ⑦ Max label | Displays the `max` value. Same styling as min label. |
| ⑧ Helper text | Optional. 14px / 400 / muted. Set via `helper-text` attribute. |
| ⑨ Upper thumb | Range mode only. `role="slider"`, `aria-label="Upper value"`. |
| ⑩ Upper input | Range mode only. Clamped to [lower + step, max]. |

---

### 1.5 Sizes

The Range Slider has one size. There is no size attribute — height is determined by the thumb (20px) within its 40px track-area container. The input field is always 32px tall.

---

### 1.6 Surface variants

| `variant` | Track unfilled | Thumb border | Input bg | Label color |
|---|---|---|---|---|
| `light` (default) | `--color-neutral-200` (#CFCFCF) | `--color-white` (#FFFFFF) | `--color-white` (#FFFFFF) | `--color-neutral-500` (#202020) |
| `dark` | `--color-neutral-400` (#555555) | `--color-neutral-500` (#202020) | `--color-neutral-500` (#202020) | `--color-white` (#FFFFFF) |

The filled track and thumb fill are **`--color-brand-300` (#A100FF) in both variants**.

---

### 1.7 Props / API

**Attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `label` | string | `"Value"` | Field label text. Also used as the ARIA label on the thumb. |
| `type` | `"single"│"range"` | `"single"` | One thumb or two thumbs. Changes trigger a full re-render. |
| `variant` | `"light"│"dark"` | `"light"` | Surface variant. Affects all color tokens. |
| `min` | number | `0` | Minimum value. Displayed as the left bound label. |
| `max` | number | `100` | Maximum value. Displayed as the right bound label. |
| `step` | number | `1` | Increment size. Thumbs snap to nearest step. Controls arrow-key increments. |
| `value` | number | `50` | Current value for single mode. Attribute changes update position only — no re-render. |
| `lower-value` | number | `25` | Lower bound for range mode. Clamped to [min, upper-value − step]. |
| `upper-value` | number | `75` | Upper bound for range mode. Clamped to [lower-value + step, max]. |
| `disabled` | boolean | absent | Inactive state. pointer-events off, opacity 0.5, aria-disabled true. |
| `show-input` | `"false"` | absent | Set to `"false"` to hide value input(s). Component still emits events. |
| `helper-text` | string | `""` | Optional helper text below the track. |

**Events:**

| Event | Detail | When |
|---|---|---|
| `ads-slider-input` | `{ value: number }` (single) / `{ lower: number, upper: number }` (range) | Every live change — each drag frame, each key repeat, each typed character. Use for real-time UI updates. `bubbles: true, composed: true`. |
| `ads-slider-change` | Same shape as `ads-slider-input` | Value committed: drag end (pointerup), input blur, or Enter key. Use for data persistence. `bubbles: true, composed: true`. |

**CSS Parts:** `label`, `track`, `fill`, `thumb`, `thumb-lower`, `thumb-upper`, `input`, `helper` — target with `ads-range-slider::part(name) {}`.

---

### 1.8 Keyboard Interaction

| Key | Action |
|---|---|
| `ArrowRight` / `ArrowUp` | value += step |
| `ArrowLeft` / `ArrowDown` | value -= step |
| `Home` | value = min |
| `End` | value = max |
| `PageUp` | value += step × 10 |
| `PageDown` | value -= step × 10 |

All keys call `preventDefault()` to suppress page scrolling. In range mode, keyboard applies to whichever thumb is currently focused. `ads-slider-change` fires immediately on each key press.

---

### 1.9 Token Cheat-sheet

```css
/* Track */
height:            4px;
border-radius:     0;                                        /* --radius-square */
background (unfilled, light): var(--color-neutral-200, #CFCFCF);
background (unfilled, dark):  var(--color-neutral-400, #555555);
background (filled, both):    var(--color-brand-300,   #A100FF);

/* Thumb — 16×16px square rotated 45deg (diamond), border-radius: 0 */
transform (rested):   translate(-50%, -50%) rotate(45deg);
transform (focus/active): translate(-50%, -50%) rotate(45deg) scale(1.25);
background (rested):  var(--color-brand-300, #A100FF);
background (hover):   var(--color-brand-400, #7500C0);
border (light):       2px solid var(--color-white, #FFFFFF);
border (dark):        2px solid var(--color-neutral-500, #202020);
focus ring:           2px solid var(--color-brand-300); offset: 2px;
transition:           background-color, border-color, transform —
                      all using var(--duration-fast, 150ms) var(--easing-standard);

/* Input — 72×32px, border-radius: 0 */
background (light): var(--color-white, #FFFFFF);
background (dark):  var(--color-neutral-500, #202020);
border rested (light): 1px solid var(--color-neutral-400, #555555);
border rested (dark):  1px solid var(--color-neutral-200, #CFCFCF);
border hover:  1px solid var(--color-brand-400, #7500C0);
border focus:  1px solid var(--color-brand-300, #A100FF);
text (light): var(--color-neutral-500, #202020);
text (dark):  var(--color-white, #FFFFFF);
font: var(--font-brand, 'Graphik', Arial), 14px / 400;

/* Field label */
font: var(--font-brand, 'Graphik', Arial), 14px / 400;
color (light): var(--color-neutral-500, #202020);
color (dark):  var(--color-white, #FFFFFF);

/* Bound labels and helper text */
font: 14px / 400;
color (light): var(--color-neutral-400, #555555);
color (dark):  var(--color-neutral-200, #CFCFCF);
```

---

### 1.10 Script Load Order

```html
<!-- Range mode only: its value inputs are <ads-text-field> — load it first -->
<script src="ads-spec-text-field.js"></script>
<script src="ads-spec-range-slider.js"></script>
```

Single mode needs no other component script. Load before any page script that reads or writes slider attributes or listens for slider events.

---

### 1.11 Usage Examples

```html
<!-- Single (default) -->
<ads-range-slider label="Volume" min="0" max="100" value="40"></ads-range-slider>

<!-- Range -->
<ads-range-slider type="range" label="Price range"
  min="0" max="1000" lower-value="200" upper-value="800" step="50"
  helper-text="Filter products by price">
</ads-range-slider>

<!-- Dark variant -->
<ads-range-slider variant="dark" label="Brightness" value="70"></ads-range-slider>

<!-- With step markers (step=10, 11 markers ≤ 20 → markers rendered) -->
<ads-range-slider label="Confidence" min="0" max="100" step="10" value="60"></ads-range-slider>

<!-- No input field -->
<ads-range-slider label="Opacity" show-input="false"></ads-range-slider>

<!-- Disabled -->
<ads-range-slider label="Locked value" value="30" disabled></ads-range-slider>

<!-- Listen for live changes -->
<ads-range-slider id="sl" label="Threshold"></ads-range-slider>
<script>
  document.getElementById('sl').addEventListener('ads-slider-input', function(e) {
    document.getElementById('live-value').textContent = e.detail.value;
  });
  document.getElementById('sl').addEventListener('ads-slider-change', function(e) {
    saveToAPI(e.detail.value); // call API only on commit
  });
</script>

<!-- Range mode — listen for both bounds -->
<ads-range-slider id="rng" type="range" label="Budget"
  min="0" max="10000" lower-value="1000" upper-value="5000" step="100">
</ads-range-slider>
<script>
  document.getElementById('rng').addEventListener('ads-slider-change', function(e) {
    console.log('lower:', e.detail.lower, 'upper:', e.detail.upper);
  });
</script>
```

---

### 1.12 Accessibility

| Rule | Detail |
|---|---|
| `role="slider"` | Set on each thumb element. Required ARIA role for a slider widget. |
| `aria-valuemin` / `aria-valuemax` | Set from `min` and `max` attributes. Updated if those attributes change (triggers re-render). |
| `aria-valuenow` / `aria-valuetext` | Updated live on every value change without a full DOM re-render. Screen readers announce the current value. |
| `aria-labelledby` | Each thumb points to the field label element (`id="slider-label-{id}"`). |
| `aria-label` on range thumbs | "Lower value" and "Upper value" differentiate the two thumbs for screen readers. Both `aria-labelledby` and `aria-label` are set — the `aria-label` takes precedence in most AT. |
| `aria-disabled` | Set to `"true"` when `disabled` is present. Combined with CSS `pointer-events:none`. |
| `role="group"` | The outer container carries `role="group"` + `aria-labelledby` pointing to the field label. Groups the thumb(s) under a single semantic label. |
| Focus ring | Thumbs: 2px solid brand-300, 2px offset, via `:focus-visible` (keyboard-only). Range-mode inputs: the `<ads-text-field>` Focus Block ring. Single-mode input: see the Known issue below. |
| Keyboard | All standard slider keys supported. `preventDefault()` on all handled keys to prevent page scrolling. |

> **Known issue — weak focus on the single-mode value input (Hub component).** The native number input only changes its 1px border to brand-300 on focus — no ring — which is hard to see and falls short of `accessibility` focus visibility. It is exposed as `part="input"`, so add a ring from the page that matches the thumbs' ring:
> ```css
> ads-range-slider::part(input):focus-visible {
>   outline: 2px solid var(--global-border-color-focus);
>   outline-offset: 2px;
> }
> ```

---

### 1.13 Constraints and Guardrails

| Do | Don't |
|---|---|
| Always provide a `label` | Omit the label — it is required for ARIA and visual clarity |
| Set `min`, `max`, `step` explicitly for your data domain | Rely on defaults when your range differs from 0–100/step=1 |
| Use `ads-slider-change` for API calls and persistence | Use `ads-slider-input` for persistence — fires on every drag frame |
| Use `show-input="false"` to hide inputs in tight layouts | Hide inputs via CSS — use the attribute so ARIA and state stay consistent |
| Use range mode for bounded interval selection | Stack two single sliders and manually enforce the constraint |
| Keep step-to-range ratios reasonable (≤ 100 useful positions) | Set step=1 on a 0–1,000,000 range |
| Let the component propagate `disabled` to inputs | Manually `disabled` the inputs via DOM — the component manages them |
| Listen for `ads-slider-change` to know when a value is committed | Listen only for `ads-slider-input` when you need a committed value |
