---
name: toast
description: "ADS Toast component: variants, placement, timing, tokens, and accessibility. Use when showing a temporary notification or confirmation message."
---

# ADS Toast

This skill covers the ADS Toast component. It depends on `foundation` — all token values, radius rules, spacing, motion, and accessibility rules defined there apply here.

> Always run the **Pre-build Checklist** from `foundation` before finalising any Toast instance.

---

## 1. Toast

### 1.1 Overview

A Toast is a brief, temporary notification that appears at the screen edge to confirm an action, report background activity, or surface a non-critical system event. Unlike an Alert (a persistent bar at the very top of the page), a Toast is transient and auto-dismisses after a configurable duration. Unlike a Snackbar (bottom-anchored, single-action, mobile-first), a Toast can carry a title, body, and status icon.

ADS Hub page: `Components/Toast.html` (Hub only — not shipped with this plugin).

**Toast vs Alert vs Snackbar:**

| | Toast | Alert (page-top bar) | Snackbar |
|---|---|---|---|
| Persistence | Temporary — auto-dismisses | Persistent until dismissed | Brief — auto-dismisses |
| Position | Fixed: screen edge (top/bottom-right) | Very top of the page, full width | Fixed: bottom of screen |
| Icon | Optional per status | Optional | Rare |
| Title | Yes | Yes | No |
| Body | Yes | Yes | Short text only |
| Action | Close, plus one optional "Undo" (§1.9) | Close + optional CTA | Single optional action |
| Urgency | Low–High (via status) | Low–High | Low–Medium |

**Toast vs Alert vs Inline status:** a Toast reports something that *just happened* and then goes away; an Alert (`alert`) describes a system-level *current state* in a bar at the top of the page and stays until dismissed; an inline status message (`inline-status`) sits next to the content it is about — inside a section, form, card or modal.

**Toast vs Modal:** a Toast never blocks the page or waits for a response. If the user must acknowledge or decide before continuing, use a Modal (`modal`).

---

### 1.2 When to Use

| Situation | Rationale |
|---|---|
| Confirm a completed action | "File saved", "Invitation sent" — assurance without blocking flow |
| Notify background activity | Uploads, syncs, or background processes completing |
| Surface non-critical errors | Failed actions the user can retry (e.g. "Connection lost") |
| Share short-lived system info | Maintenance windows, session reminders |

---

### 1.3 When Not to Use

- **Don't use for critical information** that users must not miss — use a Modal or persistent Alert.
- **Don't use to request action** — toasts should be informational, not prompts.
- **Don't use for complex details** — toasts should be scannable in 2–3 seconds.
- **Don't use for persistent guidance** — content that should always be visible belongs inline.
- **Don't use for content users may need later** — once dismissed it is gone; use an inline status message (`inline-status`) instead.
- **Don't use to guide multi-step workflows** — each step needs visible, persistent UI.
- **Don't stack more than 3 toasts** — it creates cognitive overload.

---

### 1.4 Anatomy

```
┌──────────────────────────────────────────────────┐
│█  [icon]  Toast title                      [✕]  │
│█          Body message content area.            │
└──────────────────────────────────────────────────┘
  │   │        │                                │
  1   4         2 (title)                       3 (close)
                  5 (body)
```

| Part | # | Required | Notes |
|---|---|---|---|
| Accent bar | 1 | Yes | 8px wide, full height, absolute left edge. Colour varies by status |
| Title | 2 | Yes | Heading/2XS/Semibold — 24px desktop, 20px mobile |
| Close button | 3 | Yes | 48×48px, absolute top-right corner. Always present |
| Icon | 4 | No | 32px desktop / 24px mobile. Present for success, warning, critical, info. Absent for default |
| Body content | 5 | No | Default slot — descriptive text below the title |
| Undo action | — | No | One `<ads-close-button variant="text" label="Undo">` in the default slot, after the body text. The only action a toast may carry — see §1.9 |

---

### 1.5 Status Variants

| Status | Accent bar (light) | Accent bar (dark) | Icon | Use when |
|---|---|---|---|---|
| `default` | `#a100ff` (brand purple) | `#a100ff` | None | General, neutral, brand announcements |
| `success` | `#167c61` | `#34d399` | Checkmark ✓ | Action completed successfully |
| `warning` | `#c16b02` | `#fbbf24` | Warning ⚠ | Non-blocking issue — needs attention |
| `critical` | `#d60d0d` | `#f87171` | Error ✕ | Action failed — may need retry |
| `info` | `#224bff` | `#60a5fa` | Info ℹ | Neutral system information |

---

### 1.6 Positioning

| Position value | Screen location | Typical use |
|---|---|---|
| `top-right` *(default)* | Top-right corner, 24px inset | Desktop confirmations |
| `bottom-right` | Bottom-right corner, 24px inset | Desktop status updates |
| `top-left` | Top-left corner, 24px inset | Less common |
| `bottom-left` | Bottom-left corner, 24px inset | Less common |
| `bottom-center` | Bottom edge, horizontally centered | Mobile — primary notification position |

When multiple toasts stack, `top-*` positions stack downward; `bottom-*` and `bottom-center` positions stack upward. Maximum 3 stacked toasts at a time.

**Mobile and safe areas:**
- Use `device="mobile"` below 800px — the toast fills its container (auto width) up to 552px, with a 24px icon. `bottom-center` is the preferred position on mobile — it mirrors native OS notification placement and avoids covering corner UI elements.
- For `bottom-*` and `bottom-center` positions on iOS, apply `padding-bottom: env(safe-area-inset-bottom)` to the region container so toasts clear the system home indicator.

---

### 1.7 Props / API

**Web component attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `status` | string | `"default"` | Status variant: `default` \| `success` \| `warning` \| `critical` \| `info` |
| `heading` | string | `""` | Title text of the toast |
| `device` | string | `"desktop"` | Sizing: `desktop` (552px, 32px icon) or `mobile` (auto width up to 552px, 24px icon) |
| `duration` | number | `20000` | Auto-dismiss delay in ms. `0` = no auto-dismiss. Always set it — see the Known discrepancy below. |
| `open` | boolean (presence) | absent | Forces permanently visible — anatomy diagrams only |

**Slots:**

| Slot | Description |
|---|---|
| (default) | Body content — the message below the title. Accepts any HTML. |

**Shadow parts:**

| Part | Description |
|---|---|
| `container` | The main toast panel div. |

**Public instance methods:**

| Method | Description |
|---|---|
| `show(ms?)` | Make visible. Starts auto-dismiss if `ms > 0`. Falls back to `duration` attr. |
| `hide()` | Dismiss with exit animation. No-op when `open` attr is set. |
| `toggle()` | Toggle visible / hidden. |

**Events (bubble, composed):**

| Event | Detail | Fires when |
|---|---|---|
| `ads-toast-show` | none | The toast becomes visible |
| `ads-toast-dismiss` | none | The toast is dismissed — by timer, close button, Escape or `hide()`. Fires when the exit animation starts. Toasts made with `AdsToast.show()` remove themselves from the DOM about 350ms later. |

**Static factory method:**

```javascript
AdsToast.show({
  status:   'success',       // Status variant (optional, default: 'default')
  heading:  'File saved',    // Title text (required)
  message:  'Your file...',  // Body text (optional)
  duration: 5000,            // Auto-dismiss ms (optional, kit default: 20000 — always set it)
  position: 'top-right',     // Screen corner (optional, default: 'top-right') — also: bottom-right, top-left, bottom-left, bottom-center
  device:   'desktop',       // Sizing variant (optional, default: 'desktop')
});
// Returns the created <ads-toast> element
```

> **Known discrepancy — default duration.** The kit's default `duration` is 20000ms (20 seconds), for the attribute and for `AdsToast.show()`. The library guideline is 4–8 seconds (§1.12). Always set `duration` explicitly — for example `5000` — rather than relying on the default.

---

### 1.8 Design Tokens

| Token | Light value | Dark value | Role |
|---|---|---|---|
| `--toast-background` | `var(--global-background-surface-primary)` = #fff | `var(--global-background-surface-secondary)` = #202020 | Panel fill |
| `--toast-border-color` | `var(--color-transparent)` | `var(--color-neutral-300)` = #808080 | Panel border |
| `--toast-border-width` | `var(--spacing-0)` = 0px | `var(--global-border-width-xs)` = 1px | Panel border width |
| `--toast-statusbar-width` | `var(--spacing-8)` = 8px | 8px | Left accent bar width |
| `--toast-title-color` | `var(--global-text-headline-color-primary)` | same (inverts) | Title text |
| `--toast-body-color` | `var(--global-text-body-color-secondary)` | same (inverts) | Body text |
| `--button-close-icon-color-rested` | `var(--global-icon-color-neutral)` = #000 | #fff | Close ✕ icon at rest |
| `--button-close-icon-color-hover` | `var(--color-neutral-white)` = #fff | `var(--color-neutral-black)` = #000 | Close ✕ icon on hover |
| `--button-close-background-hover` | `var(--color-neutral-500)` = #202020 | `var(--global-actioncolor-neutral-hover)` = #F1F1EF | Close hover fill |
| `--toast-statusbar-color-brand` | `var(--color-brand-core-300)` = #A100FF | unchanged | Default/brand accent bar |
| `--toast-statusbar-color-success` | `var(--color-status-success-300)` | → -200 variant | Success accent bar |
| `--toast-statusbar-color-warning` | `var(--color-status-warning-300)` | → -200 variant | Warning accent bar |
| `--toast-statusbar-color-critical` | `var(--color-status-critical-300)` | → -200 variant | Critical accent bar |
| `--toast-statusbar-color-info` | `var(--color-status-info-300)` | → -200 variant | Info accent bar |
| `--global-icon-color-success` | `var(--color-status-success-300)` | → -200 variant | Success status icon |
| `--global-icon-color-warning` | `var(--color-status-warning-300)` | → -200 variant | Warning status icon |
| `--global-icon-color-critical` | `var(--color-status-critical-300)` | → -200 variant | Critical status icon |
| `--global-icon-color-info` | `var(--color-status-info-300)` | → -200 variant | Info status icon |
| `--shadow-md` | elevation token | elevation token | Panel drop shadow |
| `--z-toast` | `600` | `600` | Region container layer — above modals (`--z-modal`, 500), below tooltips and popovers (`--z-tooltip`, 700) |

The close button is the `<ads-close-button>` component; it is styled by its own `--button-close-*` tokens, not by toast tokens. The `--toast-statusbar-color-*` and `--global-icon-color-*` tokens swap to their `-200` color variants in `[data-theme="dark"]` (brand stays `-300`). No duplicate token definitions are needed.

---

### 1.9 Behavior & Interactions

**Show triggers:**
- Call `el.show()` (instance method) after appending to DOM
- Call `AdsToast.show({ ... })` (static factory) — creates, appends, and shows in one call
- Always in response to a user action or system event — never on page load

**Dismiss triggers:**
- Auto-dismiss timer expires (configurable `duration` ms; kit default 20000 — set it explicitly)
- Click the close (✕) button
- `Escape` → closes the most recent toast
- `el.hide()` called programmatically
- `open` attribute present → cannot be dismissed

**Undo action (optional):**
A toast that confirms a reversible action ("Message deleted", "File moved") may carry **one** text close button labelled "Undo" — the kit's `<ads-close-button variant="text">` exists for this. It is the toast's single action; every other toast has the × close button only. The × stays as well.

```html
<ads-toast status="success" heading="Message deleted" duration="0">
  <p>The message was moved to Deleted items.</p>
  <ads-close-button variant="text" label="Undo"></ads-close-button>
</ads-toast>
```

```javascript
toast.querySelector('ads-close-button[variant="text"]')
  .addEventListener('ads-click', () => { undoDelete(); toast.hide(); });
```

- The page does the undo and then calls `hide()` — the toast only wires up its own ×.
- Give the user time to reach it: use `duration="0"` or a long duration (at least 10 seconds), since keyboard users must Tab to it.
- Never more than one action, and never "Undo" for something that can't be reversed.

**Auto-dismiss timer:**
- Starts once the toast is fully visible (after the enter animation)
- Pauses while the pointer is over the toast; resumes when it leaves — the user is never cut off mid-read
- `duration="0"` keeps the toast until it is closed manually

**Motion:**
- Enter: slide in from right + fade in (40px → 0 translateX, 0 → 1 opacity)
- Exit: reverse (0 → 40px translateX, 1 → 0 opacity)
- Timing: ADS medium motion — `--duration-moderate` (300ms), `--easing-moderate`. Combining opacity with a transform on overlay entry is allowed — see `foundation` §7.
- `prefers-reduced-motion: reduce` → no slide; the toast appears and disappears without motion

> **Known issue — no reduced-motion support in the kit toast.** `ads-spec-toast.js` has no `prefers-reduced-motion` rule, so the slide and fade always play. Until the Hub fixes it, shorten the transition from page CSS:
>
> ```css
> @media (prefers-reduced-motion: reduce) {
>   ads-toast { --duration-moderate: 1ms; } /* 1ms, not 0 — the kit waits for transitionend to hide the toast */
> }
> ```

**Stacking:**
- `AdsToast.show()` uses a shared fixed-position region container per screen corner
- Multiple toasts stack vertically — top-* positions stack downward, bottom-* upward
- 12px gap between stacked toasts
- Maximum 3 visible — showing a 4th dismisses the oldest
- Each toast runs its own independent auto-dismiss timer
- Toasts are removed from DOM after exit animation completes

> **Known issue — the kit toast doesn't do all of the above.** In `ads-spec-toast.js`: `Escape` doesn't close a toast; the timer doesn't pause on hover; it starts when `show()` is called, not after the enter animation; and `AdsToast.show()` doesn't cap the stack at 3. Until the Hub adds these, keep toasts short, use `duration="0"` for anything the user must read, and don't fire more than 3 at once. Flag the gaps in your summary if the build relies on them.

**States:**

| State | Description |
|---|---|
| Hidden | Not rendered / no DOM presence |
| Entering | Slide-in + fade-in in progress |
| Visible | Fully shown; auto-dismiss timer running |
| Paused | Pointer over the toast; timer paused |
| Exiting | Slide-out + fade-out in progress |
| Dismissed | Removed from the DOM after the exit animation |

---

### 1.10 Accessibility

- `role="status"` (polite live region) for default, success, info statuses
- `role="alert"` (assertive live region) for critical, warning statuses
- `aria-live` matches the role — "polite" for status, "assertive" for alert
- `aria-atomic="true"` — screen reader announces the full toast content at once
- Close button: `aria-label="Close notification"`
- Status icon: `aria-hidden="true"` — decorative; status is conveyed by role + heading text
- Region container (static factory): `role="region"`, `aria-label="Notifications"`, `aria-live="polite"`
- Keep the region container in the DOM even when empty — a live region mounted together with its first toast is often not announced
- Never use `role="alert"` / assertive for default, success, or info — it interrupts the screen reader
- A toast never takes or traps focus — the page stays fully operable while it is visible
- `Escape` should close the most recent toast and the timer should pause on hover so it does not vanish mid-announcement — the kit doesn't do either yet (see the Known issue in §1.9), so don't rely on them
- Never put required information only in a toast — it may dismiss before a screen reader finishes or the user notices

---

### 1.11 Content Rules

- **Heading**: verb-noun structure; sentence case; concise (4–6 words) — "File saved", "Connection lost", "Upload complete". State what happened, not what the user should do.
- **Body (optional)**: 1–2 sentences maximum. Describe the situation; don't instruct.
- **Success wording is positive**: "Changes saved", not "No errors found".
- **Do not include links or actions** in toasts — users may miss them. Use an Alert or Modal if CTAs are needed. The one exception is a single "Undo" text close button (§1.9).
- **Never ask for input** in a toast.

---

### 1.12 Guardrails

- ✅ Use for transient feedback: confirmations, status updates, non-blocking errors
- ✅ Set auto-dismiss duration to 4–8 seconds; longer for critical or complex messages
- ✅ Stack no more than 3 toasts simultaneously
- ✅ Use `--z-toast` for the region container
- ❌ Don't trigger a toast on page load or without a preceding user action or system event
- ✅ One `<ads-close-button variant="text" label="Undo">` is allowed when the action can be reversed (§1.9)
- ❌ Don't place any other buttons — least of all a Brand Primary — or links inside a toast
- ❌ Don't use for errors requiring user action — use a Modal or Alert
- ❌ Don't use for persistent information — users will miss it after dismissal
- ❌ Don't omit the close button — always provide manual dismiss
- ❌ Don't use more than one urgency level simultaneously (one critical + one info is confusing)
