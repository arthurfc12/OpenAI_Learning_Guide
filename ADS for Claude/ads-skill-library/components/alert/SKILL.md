---
name: alert
description: "ADS Alert (`<ads-alert>`, ads-spec-alert.js): variants, attributes, slots, events, tokens, and accessibility for page-level alert bars. Use when building or reviewing an alert, banner, or system message."
---

# ADS Alert

This skill covers the ADS Alert component, `<ads-alert>`. It depends on `foundation` — all token values, radius rules, spacing, motion, and accessibility rules defined there apply here.

> Always run the **Pre-build Checklist** from `foundation` before finalising any Alert instance.

---

## 1. Alert

### 1.1 Overview

An Alert bar communicates high-priority, system-level information that requires immediate user attention. It is always placed at the very top of the page — above all other content — and spans the full page width. It remains visible until dismissed (when dismissible) or the condition resolves. Unlike toasts, which are transient, alert bars are persistent until explicitly cleared.

ADS Hub page: `Components/Alert.html` (Hub only — not shipped with this plugin).

**Use the kit component.** Don't build an alert bar by hand.

| File (in `kit/spec-components/`) | Why |
|---|---|
| `ads-spec-alert.js` | Defines `<ads-alert>` |
| `ads-spec-close-button.js` | The dismiss button the alert renders inside itself. Needed unless every alert has `dismissible="false"` |
| `ads-spec-text-link.js` | Only if you put links in the `links` slot |

```html
<script src="ads-spec-close-button.js"></script>
<script src="ads-spec-text-link.js"></script>
<script src="ads-spec-alert.js"></script>

<ads-alert variant="warning">
  <svg slot="icon" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/>
  </svg>
  <div class="ads-alert-title">Planned maintenance tonight</div>
  <span>The service will be offline from 22:00 to 23:00 GMT.</span>
  <ads-text-link slot="links" label="View status" variant="secondary" href="/status"></ads-text-link>
</ads-alert>
```

---

### 1.2 When to Use

| Situation | Rationale |
|---|---|
| System status changes | Inform all users of an outage, maintenance, or service update |
| Time-sensitive updates | Surface deadlines or expiring sessions that need immediate action |
| Critical errors | Communicate blocking system errors that prevent the user from continuing |
| Important confirmations | Confirm destructive or irreversible actions at a page level |

---

### 1.3 When Not to Use

- **Minor, non-urgent updates** — use a Toast instead (transient, self-dismissing).
- **Promotions or marketing content** — alert bars are reserved for system messages.
- **Persistent, informational content** — use an inline status message (`inline-status`) or a card.
- **Messages inside a section, form, card, modal or table** — use `inline-status`.
- **Form field validation errors** — use the Input Label's error state instead.
- **Anywhere except the very top of the page** — never embed an alert bar inside a section, card, or component area.
- **Stacking multiple alerts** — show at most one alert at a time per context.

---

### 1.4 Anatomy

```
[ ① Accent bar ][ ② Icon ][ ③ Title? / ④ Body text / ⑤ Text link? ][ ⑥ Dismiss? ]
```

| Part | Required | Notes |
|---|---|---|
| Accent bar | Yes | Left edge stripe, 8px wide, full height. Colour matches the variant. Drawn by the component. |
| Icon | No | 24px semantic icon in the `icon` slot. Takes the accent bar colour through `fill="currentColor"`. |
| Title | No | Semibold, heading/2XS size. Put `<div class="ads-alert-title">` in the default slot. |
| Body text | Yes | uitext/MD size — the core message. Put it in the default slot. |
| Links | No | One or more `<ads-text-link variant="secondary">` in the `links` slot, under the body. |
| Dismiss button | On by default | `<ads-close-button>` in the top-right corner. Fires `alert-dismissed`, then the alert removes itself. |

---

### 1.5 Variants

| Variant | Accent color | Use case |
|---|---|---|
| `brand` | Brand purple | Default — general announcements, feature launches |
| `success` | Status green | Successful operations, confirmed actions |
| `warning` | Status amber | Degraded state, upcoming interruptions |
| `critical` | Status red | Errors, failures, blocking conditions |
| `info` | Status blue | Neutral informational updates |

Color carries semantic meaning — never use `critical` for decoration.

---

### 1.6 Props / API (web component)

**Attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `variant` | `"brand"\|"success"\|"warning"\|"critical"\|"info"` | `"brand"` | Color family and semantic meaning |
| `dismissible` | boolean | on | The dismiss button shows unless you set `dismissible="false"`. Leaving the attribute out, or writing `dismissible`, both show it. On click the alert fires `alert-dismissed`, then removes itself from the DOM. |

**Slots:**

| Slot | Description |
|---|---|
| `icon` | The semantic SVG icon. The kit uses the filled Material icons from the Figma Alert Bar (person, check_circle, warning, error, info) on `viewBox="0 0 24 24"` with `fill="currentColor"`. The component sizes it to 24×24. |
| *(default)* | Alert content: an optional `<div class="ads-alert-title">` and the body text. |
| `links` | Related actions — one or more `<ads-text-link slot="links" variant="secondary">`. From 1280px up they sit in one row, 24px apart. Below 1280px they stack, 16px apart. The row is hidden when the slot is empty. |

**Events (`bubbles: true, composed: true`):**

| Event | Detail | Fires when |
|---|---|---|
| `alert-dismissed` | none | The dismiss button is clicked. The component removes itself from the DOM right after. Listen on the alert or any ancestor. |

**Shadow parts:**

| Part | Element |
|---|---|
| `base` | The outer `.ads-alert` wrapper div |
| `icon` | The `.ads-alert__icon` span wrapping the icon slot |
| `message` | The `.ads-alert__content` div wrapping the default slot |
| `links` | The `.ads-alert__links` row wrapping the `links` slot |

---

### 1.7 Behavior & Interactions

**Show behavior:**
- Alert bars are rendered by default — show/hide is controlled by the consuming page, not the component.
- Always place the alert bar at the very top of the page, above all other content. Never embed it inside sections, cards, or component areas.

**Dismiss behavior:**
- Unless `dismissible="false"`, an `<ads-close-button>` sits flush in the top-right corner.
- On click it fires `alert-dismissed` (bubbles, composed), so the page can update its state.
- Then the component removes itself from the DOM. Don't call `remove()` yourself.

**Responsive:**
- Below 1280px the mobile padding tokens apply (left padding 20px instead of 24px) and links stack in one column.

**Dark mode:**
- Set `data-theme="dark"` on any ancestor.
- The background switches to the dark value of `--alertbar-background-default` (`--global-background-surface-secondary`), and a 1px Neutral 400 bottom border appears (`--alertbar-border-color`).
- Status accent colours shift to lighter tones (for example `--color-status-success-200`). Brand stays Brand 300.

---

### 1.8 Content Rules

- **Keep titles concise** — one short phrase, sentence case, no period.
- **Body text** — one to two sentences max. Link only one action at a time.
- **Plain text preferred** — avoid embedding complex HTML inside the alert.
- **One alert at a time** — multiple simultaneous alerts overwhelm users; triage to the most critical.
- **Avoid redundant prefixes** — the icon and accent bar already communicate status; don't open with "Alert:" or "Warning:".

---

### 1.9 Accessibility

| Rule | Detail |
|---|---|
| `role="alert"` | Applied to the inner `.ads-alert` wrapper — announces the alert content immediately to screen readers |
| `aria-live="polite"` | Applied to the content div — but it sits inside the `role="alert"` wrapper, so the alert is still announced assertively (see the Known issue below) |
| Dismiss `aria-label` | The component sets `"Dismiss alert"` on its `<ads-close-button>` — an icon-only button needs a text label |
| Focus ring | Handled by `<ads-close-button>`'s own shadow DOM — ADS double-ring on `:focus-visible` |
| Icon decoration | All icons must have `aria-hidden="true"` — the content and role convey the meaning |
| Keyboard | Dismiss button is keyboard-reachable (Tab); Escape does not auto-dismiss (no ADS spec for that) |

> **Known issue — every variant is assertive.** The kit puts `role="alert"` on the wrapper for all five variants, so `brand`, `info` and `success` messages interrupt the screen reader just like `critical`. The inner `aria-live="polite"` doesn't soften it — `role="alert"` already makes the wrapper an assertive live region. Use `<ads-alert>` as is, keep non-urgent messages out of alert bars (use a Toast or `inline-status`), and flag it in your summary until the Hub sets the role by variant.

---

### 1.10 Token Cheat-sheet

The component applies these tokens itself. You only need them to check a build or style around the alert. Length tokens are px values — use them directly, with no `calc()`.

| Part | Token |
|---|---|
| Accent bar width | `--alertbar-accentbar-width` (8px) |
| Accent bar and icon colour | `--alertbar-accentbar-color-brand`, `-success`, `-warning`, `-critical`, `-info` |
| Background | `--alertbar-background-default` |
| Bottom border (dark mode only) | `--alertbar-border-color`, `--alertbar-border-width` |
| Padding, 1280px and up | `--alertbar-padding-top-desktop` (16), `--alertbar-padding-right-desktop` (40), `--alertbar-padding-bottom-desktop` (16), `--alertbar-padding-left-desktop` (24) |
| Padding, below 1280px | `--alertbar-padding-*-mobile` — same, except left is 20 |
| Icon size | `--alertbar-icon-width-desktop`, `--alertbar-icon-height-desktop` (24) |
| Corners | `--alertbar-corners` (square) |
| Title | heading/2XS: `--typeramp-heading-2xs-*`, `--font-weight-semibold`, `--global-text-headline-color-primary` |
| Body | uitext/MD: `--typeramp-uitext-md-*`, `--global-text-body-color-primary` |
| Shadow | `--shadow-sm` |

---

### 1.11 Constraints & Guardrails

| Do | Don't |
|---|---|
| Place the alert bar at the very top of the page, above all content | Embed an alert bar inside a section, card, or component area |
| Use alert bars for system-level messages | Use alert bars for marketing, promotions, or decoration |
| Match variant to semantic meaning | Mix up `warning` and `critical` — they have different urgency |
| Include an icon for visual reinforcement | Omit the icon and rely on text alone |
| Keep messages short and actionable | Write multi-paragraph alerts — link to more info instead |
| Show one alert at a time | Stack multiple alerts simultaneously |
| Let the component fire `alert-dismissed` before removal | Manually remove the element mid-interaction |
| Use `<ads-alert>` from the kit | Rebuild the alert bar by hand with a `::before` stripe |
