---
name: date-picker
description: "ADS Date Picker and Date Range Picker web components: anatomy, states, dark mode, tokens, and API. Use when building or reviewing a date input, calendar picker, or start/end date range."
---

# ADS Date Picker

A composite form input combining a text field (mirroring `ads-text-field` exactly) and a calendar popup panel for selecting a single date. All tokens map through the `--form-input-*`, `--form-label-*`, `--focusblock-*`, and `--color-brand-core-*` layers.

ADS Hub page: `Components/date-picker.html` (Hub only — not shipped with this plugin).

---

## 1. Overview / When to Use / When Not to Use

Use Date Picker when the user must select a specific calendar date — appointment scheduling, booking windows, form date fields where format matters. It accepts both free-text entry (MM/DD/YYYY) and calendar selection.

| ✅ Use when… | ❌ Do not use when… |
|---|---|
| A specific calendar date is required (booking, scheduling, forms) | Collecting a year only — use a text field with `type="number"` |
| Format (month/day/year) matters and freetext would cause errors | Collecting a relative timeframe ("in 30 days") — use a different UI |
| A start/end date range is needed — use `ads-date-range-picker` (§8) | Collecting times — pair with a separate time input |

---

## 2. Anatomy

```
[ ① Label ][ ② Optional/Required ]
┌────────────────────────────────────┬──────┐
│ ③ Placeholder (MM/DD/YYYY)         │  ④   │
└────────────────────────────────────┴──────┘
[ ⑤ Hint text ]

  ┌──────────────────────────────────────┐
  │ ← ⑥  Month Year  ⑦ →                │
  ├──────────────────────────────────────┤
  │  Su  Mo  Tu  We  Th  Fr  Sa  ⑧      │
  │  ···  1   2   3   4   5   6         │
  │   7   8   9  10  11  12  13         │
  │  14  15  16  17  18  19  20         │
  │  21  22 [23] 24  25  26  27  ⑨      │
  │  28  29  30  31   1   2   3  ⑩      │
  └──────────────────────────────────────┘
```

| # | Part | Notes |
|---|---|---|
| 1 | Label | Regular (400), `--form-label-text-font-weight`. Never omit. |
| 2 | Optional/Required | `(Optional)` in neutral-400 or red `*` in critical-300. Never both. |
| 3 | Text input | Full `ads-text-field` styling. Accepts free-text. `↓` opens the panel. |
| 4 | Calendar trigger | Icon button inside the field, right-aligned — 48px wide, full field height (40px). Opens/closes the calendar. |
| 5 | Hint text | Persistent below the field. Linked via `aria-describedby`. |
| 6 | Month navigation | Prev/next 32px buttons. `PageUp` / `PageDown` on keyboard. The kit rounds them at 4px — see the Known issue in §3. |
| 7 | Month/year title | `aria-live="polite"` — screen readers announce on navigation. |
| 8 | Weekday headers | `aria-hidden="true"` — grid cells carry full date labels via `aria-label`. The kit draws them at 12px — see the Known issue in §3. |
| 9 | Today indicator | 1px ring in `--color-brand-core-300` (#A100FF). Semibold. |
| 10 | Selected date | Filled `--color-brand-core-400` (#7500C0), white text. |

---

## 3. States

| State | Token | Visual |
|---|---|---|
| Rested | `--form-input-background-rested` | White bg, neutral-400/neutral-200 border |
| Hover | `--form-input-background-hover` | Neutral-100 bg, brand-core-400 border |
| Focus (input) | `--focusblock-*` | Two-layer box-shadow: 2px white inner + 4px brand-300 outer |
| Focus (trigger, nav, day) | `inset box-shadow` | Inset 2px brand-300 ring |
| Disabled | `--form-input-background-inactive` | Neutral-200 bg, muted text, cursor not-allowed |
| Today | — | 1px border `--color-brand-core-300`, semibold, color `--color-brand-core-400` |
| Selected | — | Filled `--color-brand-core-400`, white text |
| Other month | — | `--global-text-body-color-tertiary` (dimmed) |
| Day disabled | `min` / `max` | 50% opacity, cursor not-allowed |
| Critical | — | **Not in the kit** — see the Known issue below |

> **Known issue — no error state (Hub component).** `<ads-date-picker>` and `<ads-date-range-picker>` have no `critical` or `error-text` attribute, so the field can't show the critical border, error icon or message from `form-rules` §1.1. Until the Hub adds them, validate on blur from `ads-date-picker-change` and:
> 1. Render the error message yourself, directly below the component: error icon (`--global-icon-color-critical`, `aria-hidden="true"`) + message text (`--global-text-body-color-primary`), in a container with `role="alert"` so it is announced.
> 2. Set `aria-invalid="true"` on the inner input (`el.shadowRoot.querySelector('input')`) and reset it to `"false"` on correction; set it again after changing any attribute other than `value`, which rebuilds the shadow DOM. The message can't be linked with `aria-describedby` across the shadow boundary — `role="alert"` carries the announcement instead.
> 3. Keep any `hint-text` in place — the order is input → error → helper, but here the error sits below the component's built-in hint. Flag the missing critical border and the order in your build summary.

> **Known issue — rounded month arrows and 12px weekday headers (Hub component).** The prev/next month buttons use `--global-corners-xs` (4px), against the square-corner rule in `design` §6, and the weekday headers are 12px (`--typeramp-body-xs-font-size`), below the 14px minimum in `accessibility` §3. Both tokens are used only there inside the picker and inherit into its shadow DOM, so override them on the host:
> ```css
> ads-date-picker, ads-date-range-picker {
>   --global-corners-xs: 0px;
>   --typeramp-body-xs-font-size: var(--typeramp-body-sm-font-size);   /* 14px */
> }
> ```

---

## 4. Dark mode

Dark mode is driven by `:host-context([data-theme="dark"])` inside the shadow DOM. Set `data-theme="dark"` on any ancestor of the component.

Key dark overrides:

| Part | Override |
|---|---|
| Input background | `rgba(255,255,255,0.06)` |
| Input border | `rgba(255,255,255,0.18)` / bottom `rgba(255,255,255,0.35)` |
| Input hover/focus border | `--color-brand-core-200` (#C2A3FF) |
| Input focus ring | Single `inset 0 0 0 1px --color-brand-core-200` (not two-layer) |
| Calendar panel bg | `--color-neutral-500` (#202020) |
| Calendar panel border | `rgba(255,255,255,0.12)` |
| Today ring | `--color-brand-core-200` (#C2A3FF) |
| Selected fill | `--color-brand-core-300` (#A100FF) |
| Selected hover | Fill `--color-brand-core-200`, text `--color-neutral-500` |

---

## 5. Token Reference

### 5.1 Label (shared with Text Field)

| Token | Resolves to | Role |
|---|---|---|
| `--form-label-spacing` | `var(--spacing-12)` | 12px gap: label → input |
| `--form-label-text-font-weight` | `var(--font-weight-regular)` | 400 Regular — aligned with `form-rules` and `accessibility` |
| `--form-label-text-color-primary` | `var(--color-neutral-black)` | Rested label colour |
| `--form-label-text-color-optional` | `var(--color-neutral-400)` | "(Optional)" colour |
| `--form-label-requiredmark-color` | `var(--color-status-critical-300)` | Required asterisk — red |
| `--form-label-text-sm-font-size` | `var(--typeramp-uitext-sm-font-size)` (14px) | Label type size |

### 5.2 Input

| Token | Resolves to | Role |
|---|---|---|
| `--form-input-border` | `1px` | 1px border |
| `--form-input-corners` | `var(--global-corners-square)` | Square (0px radius) |
| `--form-input-padding-horizontal` | `var(--spacing-12)` | 12px left pad (right is 48px hardcoded for trigger) |
| `--form-input-padding-vertical` | `var(--spacing-8)` | 8px vertical padding |
| `--form-input-textfield-height-md` | `var(--spacing-40)` | 40px min-height |
| `--form-input-background-rested` | `var(--color-neutral-white)` | Rested bg |
| `--form-input-background-hover` | `var(--color-neutral-100)` | Hover bg + day button hover (focus keeps the rested bg) |
| `--form-input-background-inactive` | `var(--color-neutral-200)` | Disabled bg |
| `--form-input-border-rested` | `var(--color-neutral-400)` | Bottom border at rest |
| `--form-input-border-hover` | `var(--color-brand-core-400)` | Hover border (focus keeps the rested border) |
| `--form-input-text-color-typing` | `var(--color-neutral-black)` | Typed / selected value |
| `--form-input-text-color-rested` | `var(--color-neutral-400)` | Placeholder text |
| `--form-input-text-color-inactive` | `var(--color-neutral-500)` | Disabled text |

### 5.3 Focus Ring

| Token | Resolves to | Role |
|---|---|---|
| `--focusblock-outline-inner-border` | `2px` | 2px white inner ring |
| `--focusblock-outline-inner-color` | `var(--color-neutral-white)` | Inner ring colour |
| `--focusblock-outline-outer-spread` | `4px` | 4px total outer ring |
| `--focusblock-outline-outer-color-brand` | `var(--color-brand-core-300)` | Brand purple outer ring |

### 5.4 Calendar Panel

| Token | Resolves to | Role |
|---|---|---|
| `--global-background-surface-primary` | `var(--color-neutral-white)` | Panel background |
| `--global-border-color-200` | `var(--color-neutral-200)` | Panel border + divider |
| `--form-input-corners` | `var(--global-corners-square)` | 0px panel radius — square, matching ADS form components |
| `--form-input-corners` | `var(--global-corners-square)` | 0px nav button + day button radius — square, per ADS interactive element rule |
| `--shadow-md` | — | Panel drop shadow |
| `--duration-moderate` | `300ms` | Panel open/close (opacity + translateY) |
| `--duration-fast` | `150ms` | Hover colour transitions |
| `--easing-standard` | `cubic-bezier(0,0,0.58,1)` | All transitions |
| `--color-brand-core-300` | `#A100FF` | Today ring; focus ring on day buttons |
| `--color-brand-core-400` | `#7500C0` | Selected day fill; trigger hover |
| `--color-neutral-white` | `#FFFFFF` | Selected day text |
| `--global-text-body-color-primary` | `#000000` | Current-month day text |
| `--global-text-body-color-secondary` | `#555555` | Weekday headers, nav icons |
| `--global-text-body-color-tertiary` | `#808080` | Other-month fill days |

---

## 6. Guidelines

| ✅ DO | ❌ DON'T |
|---|---|
| Always provide a visible label | Rely on placeholder text as the label |
| Use `min`/`max` when a valid date range is meaningful to the user | Restrict dates silently without explaining the constraint |
| Validate typed dates on blur (`ads-date-picker-change` fires with parsed ISO) | Validate only on submit — catch format errors immediately |
| Allow free-text entry — do not disable the input | Force calendar-only selection |
| Ensure vertical clearance below the picker for the 308px panel | Place pickers in containers where the panel will clip |
| Use `ads-date-range-picker` for start/end pairs — it provides the correct range-tint visual | Compose two `ads-date-picker` components for a range — visual contract won't match |

---

## 7. Web Component API

### 7.1 Element

`<ads-date-picker>` — defined in `ads-spec-date-picker.js`. Load after `spec-tokens.css`. No dependencies.

```html
<script src="ads-spec-date-picker.js"></script>

<!-- Default -->
<ads-date-picker label="Start date" name="startDate"></ads-date-picker>

<!-- Pre-filled -->
<ads-date-picker label="Due date" value="08/15/2026" name="dueDate"></ads-date-picker>

<!-- Required + hint -->
<ads-date-picker
  label="Appointment"
  required
  hint-text="Select a date within 30 days."
  name="appt">
</ads-date-picker>

<!-- Constrained range -->
<ads-date-picker
  label="Booking date"
  min="2026-09-01"
  max="2026-09-30"
  name="booking">
</ads-date-picker>

<!-- Listen for confirmed selection -->
<script>
  document.querySelector('ads-date-picker').addEventListener('ads-date-picker-change', e => {
    console.log(e.detail.value); // "MM/DD/YYYY"
    console.log(e.detail.iso);   // "YYYY-MM-DD"
    console.log(e.detail.date);  // native Date object
  });
</script>
```

### 7.2 Attributes

| Attribute | Type | Default | Description |
|---|---|---|---|
| `label` | string | `""` | Label text. Strongly recommended. |
| `label-appendix` | string | `""` | Supplementary label — e.g. `"(Optional)"`. |
| `required` | boolean | absent | Red `*` + `aria-required="true"`. |
| `disabled` | boolean | absent | Both input and trigger disabled. |
| `value` | string | `""` | Initial date — `MM/DD/YYYY` or `YYYY-MM-DD`. |
| `name` | string | `""` | Form field name. |
| `input-id` | string | auto | `id` on the internal `<input>`. Auto-generated if omitted. |
| `placeholder` | string | `"MM/DD/YYYY"` | Placeholder text. |
| `min` | string (ISO) | `""` | Minimum selectable date — `YYYY-MM-DD`. |
| `max` | string (ISO) | `""` | Maximum selectable date — `YYYY-MM-DD`. |
| `hint-text` | string | `""` | Helper text below the field. |

### 7.3 Events

| Event | Detail | Fired when |
|---|---|---|
| `ads-date-picker-change` | `{ value: "MM/DD/YYYY", iso: "YYYY-MM-DD", date: Date }` | Date confirmed — calendar pick, Enter on focused day, or blur after valid typed date. |
| `ads-date-picker-input` | `{ value: string }` | Every keystroke in the text input. Raw string, may be incomplete. |

### 7.4 Keyboard interaction

| Key | Context | Action |
|---|---|---|
| `↓` | Text input (closed) | Open the calendar |
| `Enter` | Text input | Parse typed date, close panel if valid |
| `← → ↑ ↓` | Day grid | Navigate one day / one week |
| `PageUp` / `PageDown` | Day grid | Previous / next month |
| `Home` / `End` | Day grid | Sunday / Saturday of current week |
| `Enter` / `Space` | Day grid | Select focused date |
| `Escape` | Panel open | Close panel, return focus to trigger |
| `Tab` | Panel open | Close panel, natural focus flow |

### 7.5 Script load order

```html
<!-- After spec-tokens.css. Self-contained — no other component script is needed -->
<script src="ads-spec-date-picker.js"></script>
<!-- Range variant (§8), if used -->
<script src="ads-spec-date-range-picker.js"></script>
```

### 7.6 Implementation notes

- **Partial re-render:** `_refreshPanel()` replaces only the calendar panel's innerHTML when navigating months — the input element is not touched, so typed text and focus are preserved.
- **composedPath():** Document-level click/keydown listeners use `e.composedPath().includes(this)` to detect events originating from inside the shadow DOM, since `e.target` is retargeted to the host for global listeners.
- **Roving tabindex:** Only the focused day has `tabindex="0"`; all others have `tabindex="-1"`. The panel is a single Tab stop in the page focus order.
- **Date parsing:** Accepts `MM/DD/YYYY` and ISO `YYYY-MM-DD` in `value`, `min`, and `max`. The change event always fires all three formats.
- **Today detection:** Computed fresh on each `_gridHTML()` call using the local date — never cached — so it stays accurate across midnight.

---

## 8. Range Variant — `ads-date-range-picker`

Separate web component for start/end date pairs. Defined in `ads-spec-date-range-picker.js`. Shares the same token layer, date utilities, and keyboard contract as `ads-date-picker`.

### 8.1 Element

```html
<script src="ads-spec-date-range-picker.js"></script>

<ads-date-range-picker
  start-label="Check-in"
  end-label="Check-out"
  name="stay">
</ads-date-range-picker>

<!-- Pre-filled -->
<ads-date-range-picker
  start-value="08/05/2026"
  end-value="08/12/2026"
  name="stay">
</ads-date-range-picker>

<!-- Listen for confirmed range -->
<script>
  document.querySelector('ads-date-range-picker')
    .addEventListener('ads-date-range-change', e => {
      console.log(e.detail.startISO, e.detail.endISO);
    });
</script>
```

### 8.2 Attributes

| Attribute | Type | Default | Description |
|---|---|---|---|
| `start-label` | string | `"Start date"` | Label for the start input. |
| `end-label` | string | `"End date"` | Label for the end input. |
| `start-value` | string | `""` | Initial start date — `MM/DD/YYYY` or `YYYY-MM-DD`. |
| `end-value` | string | `""` | Initial end date — `MM/DD/YYYY` or `YYYY-MM-DD`. |
| `name` | string | `""` | Base name — start gets `name + "-start"`, end gets `name + "-end"`. |
| `required` | boolean | absent | Both fields required — red `*` on both labels, `aria-required` on both inputs. |
| `disabled` | boolean | absent | Both inputs and triggers disabled. |
| `min` | string (ISO) | `""` | Minimum selectable date. Applied to both inputs. |
| `max` | string (ISO) | `""` | Maximum selectable date. Applied to both inputs. |

### 8.3 Event

| Event | Detail | Fired when |
|---|---|---|
| `ads-date-range-change` | `{ startValue, startISO, startDate, endValue, endISO, endDate }` | End date confirmed (calendar pick or blur after valid typed date). Also fires when end is cleared. |

### 8.4 Range visual technique

All day buttons are `width: 100%; border-radius: 0` — full cell width. The `::before` pseudo-element (34×34px, centered) provides the filled-circle indicator. The `.drp__day-num` span sits at `position: relative; z-index: 1` to render above `::before`.

| Day class | Background | `::before` |
|---|---|---|
| `drp__day--range-start` | `linear-gradient(to right, transparent 50%, --color-brand-core-100 50%)` | Filled `--color-brand-core-400` |
| `drp__day--in-range` | `--color-brand-core-100` (full width) | None (hover: subtle tint) |
| `drp__day--range-end` | `linear-gradient(to left, transparent 50%, --color-brand-core-100 50%)` | Filled `--color-brand-core-400` |
| `drp__day--range-preview` | Left-half tint | Border-only ring `--color-brand-core-300` |
| `drp__day--range-single` | None | Filled `--color-brand-core-400` |

### 8.5 Interaction model

- **First click:** sets `_startDate`, clears `_endDate`, panel stays open in `_editMode = 'end'`
- **Hover (end mode):** sets `_hoverDate`, calls `_applyRangeClasses()` — class-only update, no re-render
- **Second click (≥ start):** sets `_endDate`, closes panel, dispatches event
- **Second click (< start):** resets `_startDate` to clicked date, clears `_endDate`, stays open
- **Same day as start:** valid single-day range — `drp__day--range-single` class, no tint band

### 8.6 Implementation notes

- **Shared panel, two inputs:** the `.drp__panel` is positioned relative to `.drp__row` (the container for both inputs), so it appears below the full row regardless of which input is active.
- **`_editMode`:** `'start'` or `'end'` — drives which input gets the active border highlight and which label the panel header shows ("Select start date" / "Select end date").
- **`_applyRangeClasses()`:** called on hover to update range preview — toggles CSS classes directly on day buttons without calling `_refreshPanel()`, keeping hover interaction at 60fps.
