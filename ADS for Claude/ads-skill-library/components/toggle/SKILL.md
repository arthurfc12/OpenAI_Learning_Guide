---
name: toggle
description: "ADS Toggle component (ads-toggle): a binary on/off switch that takes effect immediately — anatomy, sizes, palettes, states, tokens, motion, and accessibility. Use when building a switch or settings row whose change applies instantly without a Save step; use a checkbox when the value is submitted later."
---

# ADS Toggle

This skill covers the ADS Toggle component (`ads-toggle`). It depends on `foundation` — all
token values, motion, and accessibility rules defined there apply here.

> Always run the **Pre-build Checklist** from `foundation` before finalising any
> Toggle instance.

Shared form rules (error/helper text order, field spacing, motion, dark mode, accessibility
checklist, breakpoint, touch targets) live in `form-rules`.

---

## 1. Toggle

### 1.1 Overview

The Toggle is a binary on/off switch. Flipping it takes effect **immediately** — there is no
confirm or submit step. Use it instead of a Checkbox when the change applies the moment the
user acts (e.g. enabling a setting), rather than when a form is submitted later.

`ads-toggle` renders in **light DOM** (no shadow root), so its hidden
`<input type="checkbox">` sits in the real document and is collected by native `FormData`.
Component styles are injected into `document.head` on first use — no separate CSS file.

Web component: `ads-spec-toggle.js` · Hub reference: `Spec-Toggle.md`.

---

### 1.2 When to Use

| Situation | Rationale |
|---|---|
| Feature on/off settings that apply instantly | No Save button needed — the switch is the action |
| Notification or channel preferences | Each channel is independently on or off |
| Inline settings rows | Label beside the switch — use `label-position="inline"` |
| Clearly binary settings | The label names one setting that is either on or off |

---

### 1.3 When Not to Use

- **Delayed-effect changes** (the value only applies on Save / Submit) — use a Checkbox.
- **More than two states** — use Radio or Select.
- **Multi-select choices** — use Checkboxes; a toggle is a single binary.
- **Mutually exclusive options** — use a Radio group.
- **Destructive or irreversible actions** without a confirmation step — use a Button + confirmation.
- **Long lists (8+ items)** — use a table with inline checkboxes.

---

### 1.4 Anatomy

```
Stacked (default)                 Inline
┌──────────────────────┐          ┌──────────────────────────────┐
│ ① Label text         │          │ [② Track  ③■ ④✓]  ① Label    │
│ [② Track  ③■ ④✓]     │          └──────────────────────────────┘
└──────────────────────┘
```

| # | Part | Element | Notes |
|---|---|---|---|
| 1 | Label | `.tg-label-text` `<span>` | Required. Above the track (stacked) or to its right (inline). Names the setting. |
| 2 | Track | `.tg-track` `<label for>` | Click target — clicking anywhere on it toggles the hidden input. 2px border. |
| 3 | Knob | `.tg-track::after` | Slides left (off) → right (on), 6px inset from the track edge. |
| 4 | Icon | `.tg-icon` `<svg>` | Checkmark drawn inside the track when on. Shown by default; `hide-icon` removes it. `aria-hidden`. |
| — | Hidden input | `.tg-input` `<input type="checkbox" role="switch">` | Visually hidden but focusable; the only tab stop. |

**Corners:** track and knob use `--radius-square` (0px), per the ADS rule that every
interactive element is square. The on/off affordance comes from knob position, track fill,
and the checkmark — not from a pill shape. The Hub implementation still ships
`--form-toggle-corners` / `--form-toggle-knob-corners` = 999 (rounded); override both to 0
until the Hub component is updated.

Label gap: 8px between label and track when stacked, 12px when inline.

---

### 1.5 Sizes

| Size attribute | Track W × H | Knob W × H | Icon | Tokens |
|---|---|---|---|---|
| `md` (default) | 80 × 40 px | 24 × 24 px | 24 px | `--form-toggle-width-md` / `-height-md`, `--form-toggle-knob-*-md`, `--form-toggle-icon-*-md` |
| `sm` | 56 × 24 px | 12 × 12 px | 16 px | `--form-toggle-width-sm` / `-height-sm`, `--form-toggle-knob-*-sm`, `--form-toggle-icon-*-sm` |

Track border: `--form-toggle-border-width` (2px). Size tokens already carry `px` — use them
directly, for example `width: var(--form-toggle-width-md)`.

---

### 1.6 Props / API

**Web component attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | `"Toggle"` | Visible label text; also the `aria-label` of the hidden input. Always set it. |
| `palette` | `"brand"` \| `"neutral"` \| `"inverse"` | `"brand"` | Checked-state colour treatment (see §1.9). |
| `size` | `"md"` \| `"sm"` | `"md"` | Track, knob, and icon dimensions. |
| `label-position` | `"stacked"` \| `"inline"` | `"stacked"` | Label above the track, or beside it (right). |
| `checked` | boolean | absent | Presence = **initial** on state. After interaction, read the live state via the `checked` property. |
| `disabled` | boolean | absent | Presence = non-interactive; track and label dim. |
| `hide-icon` | boolean | absent | Presence = no checkmark inside the track. |

**Property:**

| Property | Description |
|---|---|
| `checked` (get / set) | Reads the live input state; setting it changes state and fires `ads-change`. |

**Events (bubbles: true, composed: true):**

| Event | Detail | When |
|---|---|---|
| `ads-change` | `{ checked: boolean }` | Every user toggle (click or Space) and every `checked` property set. The native `change` on the inner input also fires. |

---

### 1.7 Content Rules

- **Label names the feature, not the state or action:** "Dark mode", not "Enabled" or "Toggle dark mode".
- **Avoid a leading verb:** "Auto-save", not "Enable auto-save".
- **Keep it short:** one or two words preferred, five maximum. Never "On/Off" or "Toggle" alone.
- **Never unlabelled:** a toggle always has a visible label.
- Use `inline` for dense settings rows; `stacked` for standalone controls.

---

### 1.8 Behaviour

- Toggling fires **immediately** — apply the setting on `ads-change`, with no confirm step.
- **Knob motion:** the knob slides between `left: 6px` (off) and `right: 6px` (on); the
  checkmark draws in via `stroke-dashoffset`. Both use `--duration-moderate` (300ms) +
  `cubic-bezier(0.85,0,0,1)` (Hub-specified easing, not a named foundation token) — a component state change. Never snap the knob with no transition.
- `prefers-reduced-motion: reduce` → instant transitions (see `foundation` §7).
- The `checked` attribute is the initial state only; re-renders triggered by attribute
  changes preserve the user's live state.

---

### 1.9 Palettes & States

| Palette | Use when |
|---|---|
| `brand` (default) | Light surfaces — purple on state |
| `neutral` | Coloured or brand surfaces where purple would clash |
| `inverse` | Dark, image, or gradient surfaces — white outline and knob |

| State | Visual |
|---|---|
| Off, rested | Light track, palette border, dark knob on the left |
| Off, hover | Track border changes to the palette hover colour |
| On, rested | Palette-filled track (no border), white knob on the right, checkmark drawn |
| On, hover | Track fill darkens (brand → brand-400, neutral → neutral-400) |
| Disabled (off / on) | `--form-toggle-*-inactive` tokens (track background, border, knob, icon); label `--form-label-text-color-primary` at reduced contrast via the inactive palette; `cursor: not-allowed` — no opacity modifier |
| Focus (keyboard) | Two-layer focus ring on the track (§1.11) |

---

### 1.10 Token Mapping

All colours come from the `--form-toggle-*` set. Values shown are what each token resolves to.

**Track background:**

| Token | Light | Dark |
|---|---|---|
| `--form-toggle-background-brand-rested` / `-hover` / `-inactive` | `color-neutral-100` | `color-neutral-500` (inactive: `color-neutral-400`) |
| `--form-toggle-background-brand-selected` | `color-brand-core-300` | same |
| `--form-toggle-background-brand-selected-hover` | `color-brand-core-400` | same |
| `--form-toggle-background-neutral-selected` | `color-neutral-500` | `color-neutral-white` |
| `--form-toggle-background-neutral-selected-hover` | `color-neutral-400` | `color-neutral-100` |
| `--form-toggle-background-inverse-*` | `color-transparent` | same |

Neutral rested / hover / inactive backgrounds match Brand.

**Track border (2px):**

| Token | Light | Dark |
|---|---|---|
| `--form-toggle-border-brand-rested` / `-inactive` | `color-neutral-200` | same |
| `--form-toggle-border-brand-hover` | `color-brand-core-300` | same |
| `--form-toggle-border-neutral-rested` / `-inactive` | `color-neutral-200` | same |
| `--form-toggle-border-neutral-hover` | `color-neutral-400` | `color-neutral-white` |
| `--form-toggle-border-{brand\|neutral}-selected` / `-selected-hover` | `color-transparent` | same |
| `--form-toggle-border-inverse-*` | `color-neutral-white` (inactive: `color-neutral-200`) | same |

**Knob and icon:**

| Token | Value | Role |
|---|---|---|
| `--form-toggle-knob-background-{brand\|neutral}-rested` | `color-neutral-400` | Knob when off |
| `--form-toggle-knob-background-inverse-rested` | `color-neutral-white` | Knob when off (inverse) |
| `--form-toggle-knob-background-*-selected` | `color-neutral-white` | Knob when on |
| `--form-toggle-knob-background-*-inactive` | `color-neutral-300` | Knob when disabled |
| `--form-toggle-icon-color-*-selected` | `color-neutral-white` | Checkmark |
| `--form-toggle-icon-color-*-inactive` | `color-neutral-300` (brand, dark: `color-neutral-white`) | Checkmark when disabled |

**Label:** `--typeramp-uitext-md-font-size` (16px), `--form-label-text-color-primary`
(`--form-label-text-color-inverse` for the inverse palette).

---

### 1.11 Accessibility

```
□ Hidden <input type="checkbox" role="switch"> is the only tab stop; Space toggles it
□ role="switch" communicates on/off — never role="checkbox" on a toggle
□ No aria-checked needed — the browser derives it from the native input's checked state
□ label attribute becomes the input's aria-label — the toggle has no name without it
□ Track <label> is aria-hidden="true" — click target only
□ :focus-visible on the input draws the two-layer ring on the track:
  2px --focusblock-outline-inner-color (white) + 4px --focusblock-outline-outer-color-brand
□ Disabled uses the native disabled attribute — announced as unavailable
□ Checkmark icon is aria-hidden; on/off is never communicated by colour alone
  (knob position + checkmark carry the state)
```

---

### 1.12 Dark Mode

Because `ads-toggle` uses light DOM, `data-theme="dark"` on any ancestor applies the dark
`--form-toggle-*` values (§1.10). On dark, image, or gradient surfaces use
`palette="inverse"`.

---

### 1.13 Implementation Notes

```html
<!-- Load after the token stylesheet; the component injects its own styles -->
<script src="ads-spec-toggle.js"></script>

<!-- Brand palette, stacked label (defaults) -->
<ads-toggle label="Dark mode"></ads-toggle>

<!-- Settings row: neutral palette, label beside the track -->
<ads-toggle label="Email notifications" palette="neutral" label-position="inline"></ads-toggle>

<!-- Initially on, small, no checkmark -->
<ads-toggle label="Auto-save" checked size="sm" hide-icon></ads-toggle>

<!-- On a dark surface -->
<div data-theme="dark">
  <ads-toggle label="Sound effects" palette="inverse"></ads-toggle>
</div>
```

```javascript
// Apply the setting immediately — a toggle has no Save step
document.querySelector('ads-toggle').addEventListener('ads-change', (e) => {
  applySetting(e.detail.checked);
});
```

---

### 1.14 Responsive Behavior

- Keep the label adjacent to its track at every width — above it (`stacked`) or beside it
  (`inline`). Never separate them across a layout column.
- On narrow viewports an inline label may wrap, but it stays beside the track.

---

### 1.15 Constraints & Guardrails

| ✅ DO | ❌ DON'T |
|---|---|
| Use for on/off changes that apply immediately | Use inside a form whose values only apply on Submit — use Checkbox |
| Always set a visible `label` that names the setting | Ship a toggle with no label, or label it "On/Off" / "Toggle" |
| Rely on the native `input[role="switch"]` | Use `role="checkbox"` or hand-manage `aria-checked` |
| Use `brand` by default, `neutral` on coloured surfaces, `inverse` on dark/gradient surfaces | Create custom toggle colours outside the `--form-toggle-*` tokens |
| Animate the knob with `--duration-moderate` + `cubic-bezier(0.85,0,0,1)` | Snap the knob with no transition |
| Use `--radius-square` on track and knob | Ship the 999px pill radius |
| Read live state via the `checked` property | Read `hasAttribute('checked')` after interaction — it is the initial state only |
| Listen for `ads-change` | Listen for `ads-toggle-change` — that event is not fired |
| Use for single, reversible settings | Use for multi-step or destructive actions |
