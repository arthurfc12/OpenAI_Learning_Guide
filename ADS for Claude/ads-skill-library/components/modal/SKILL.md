---
name: modal
description: "ADS Modal component: anatomy, states, tokens, and accessibility. Use when building or reviewing a modal or dialog."
---

# ADS Modal

This skill covers the ADS Modal component. It depends on `foundation` — all token values, radius rules, spacing, motion, and accessibility rules defined there apply here.

> Always run the **Pre-build Checklist** from `foundation` before finalising any Modal instance.

---

## 1. Modal

### 1.1 Overview

A Modal is a focusable overlay dialog that interrupts the workflow to capture a decision or present critical information. It requires explicit user action to dismiss — it is not a passive notification. Use sparingly; always prefer inline patterns where possible.

ADS Hub page: `Components/Modal.html` (Hub only — not shipped with this plugin).

---

### 1.2 When to Use

| Situation | Rationale |
|---|---|
| Confirmation of destructive actions | "Are you sure?" — delete, remove, overwrite |
| Focused data entry | Short forms that benefit from isolation from page context |
| Critical alerts | Time-sensitive or blocking information that must be acknowledged |
| Explicit consent before continuing | Terms, warnings — progress is blocked until the user acknowledges |
| Outcome of an interrupted background process | Error recovery or completion that needs a decision before the user moves on |
| Detail views | When navigating away would lose too much context |

---

### 1.3 When Not to Use

- **Passive or non-essential notifications** — use Toast, Alert, or Tooltip instead.
- **Repeat or frequent actions** — if users perform the action often, put it inline; a modal on every repetition is disruptive.
- **Auto-opening** — never open a modal on page load or after a timed delay. Modals are always opened by an explicit user action (button, link, or menu item).
- **Stacked modals** — never open a modal from inside another modal.
- **Complex multi-step flows** — consider a full-page wizard instead.
- **Long content** — if the body requires extensive reading, navigate to a page instead.
- **Replacing better in-page patterns** — reach for inline disclosure (accordion, expansion) before reaching for a modal.

---

### 1.4 Anatomy

```
┌─────────────────────────────────────────────────────────┐   ← ① Backdrop (scrim)
│                                                         │
│   ┌─────────────────────────────────────────────────┐   │
│   ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓   │   ← ② Accent bar
│   │  Modal heading                               ✕  │   │   ← ③ Header / ④ Close button
│   ├─────────────────────────────────────────────────┤   │
│   │  Body content (default slot)                    │   │   ← ⑤ Body
│   │  Scrollable when content overflows.             │   │
│   ├─────────────────────────────────────────────────┤   │
│   │                            [Cancel]  [Confirm]  │   │   ← ⑥ Footer
│   └─────────────────────────────────────────────────┘   │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

| Part | Required? | Notes |
|---|---|---|
| Backdrop | Yes | Fixed full-screen scrim; `--global-backdrop-dark` (80% black) with a 4px background blur — the same scrim as the drawer overlay; clicking dismisses modal |
| Accent bar | Yes | Brand-300 in light; transparent (hidden) in dark; purely decorative |
| Header | Yes | Title + close button; 56px min-height; background-secondary surface |
| Close button | Yes | Top-right corner; `<ads-close-button>`, 48×48; always visible |
| Body | Yes | Default slot; 24px padding; scrollable |
| Footer | No | Named slot (`slot="footer"`); hidden when empty; right-aligned actions |

---

### 1.5 Variants / Sizes

**By size** (the `size` attribute):

| Size | Desktop dimensions | Use |
|---|---|---|
| `default` (default) | min 480px / max 640px, centered | Confirmations, focused forms, most modals |
| `full-sheet` | calc(100vw − 160px) × calc(100vh − 160px), 80px margin each side | Detail views, multi-step flows, richer content |

On tablet and mobile (≤768px) both sizes cover the full viewport (0 margins, touching all edges).

**By purpose** (footer composition — no attribute; the structure is identical):

| Purpose | Footer `slot="footer"` content (left → right) | Use |
|---|---|---|
| Default | Optional Brand Ghost (Cancel) → Brand Primary | Standard informational or task modal |
| Confirmation | Brand Ghost (Cancel) → Brand Primary (Confirm) | Confirm a deliberate action before executing it |
| Destructive | Brand Ghost (Cancel) → Destructive Primary (Delete / Remove) | Irreversible actions — delete, remove, revoke (see `buttons`) |

> **Always provide a close path.** The close button (✕) is always rendered in the header — never suppress it. It is the primary dismiss mechanism. Escape and backdrop click are supplementary.

---

### 1.6 Props / API

**Web component attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `heading` | `string` | — | Required. Modal title text. Used as accessible name via `aria-labelledby`. |
| `open` | boolean | absent | Presence = visible. Use `show()` / `hide()` / `toggle()` rather than setting directly. |
| `size` | `"default"` \| `"full-sheet"` | `"default"` | `default` — min 480px / max 640px centered. `full-sheet` — 80px margin each side on desktop. Both cover full viewport on ≤768px. |
| `data-theme` | `"dark"` | — | Set on element or ancestor to apply dark token values. |

**Methods:**

| Method | Description |
|---|---|
| `show()` | Opens the modal; locks scroll; moves focus to close button; registers Escape listener |
| `hide()` | Closes the modal; restores scroll; returns focus to triggering element |
| `toggle()` | Calls `show()` if closed; `hide()` if open |

**Events (bubble: true):**

| Event | When |
|---|---|
| `ads-modal-open` | After the modal becomes visible |
| `ads-modal-close` | After the modal is hidden |

**Slots:**

| Slot | Description |
|---|---|
| (default) | Body content — paragraphs, form fields, any block content |
| `footer` | Action buttons — right-aligned; hidden when empty |

---

### 1.7 Content Rules

- **Heading text:** clear, concise question or action statement. "Delete this project?" not "Are you sure?"
  - Sentence case, 6–8 words maximum; describe the decision, not the component ("Delete this project?", never "Confirmation modal").
  - No trailing punctuation unless the heading is a question.
- **Body copy:** brief and focused — the modal is not a documentation panel
  - 2–3 short paragraphs maximum. Don't repeat the heading verbatim in the body.
  - If there is no body content, leave the default slot empty rather than adding a placeholder.
  - Forms with more than 3 fields belong on a dedicated page, not in a modal.
- **Footer buttons:** one primary (rightmost), one ghost/cancel (leftmost). Never two primary buttons. Maximum 2 buttons.
- **Button labels:** specific action verbs — "Delete", "Confirm", "Save changes". Avoid "OK" or "Yes".
- **"Don't show again" checkbox (optional):** an ADS checkbox (`checkbox`) left-aligned in the footer slot, left of the buttons. Only for genuinely optional content whose repeat display is disruptive — never on confirmation or destructive modals.

---

### 1.8 Behaviour

- **Open:** backdrop fades in (`--duration-moderate`, `--easing-moderate`); panel fades in and slides down from -24px to its resting place (`--duration-moderate`, `--easing-slow`). Combining opacity with a transform on overlay entry is allowed — see `foundation` §7.
- **Close:** instant removal — no exit animation.
- **Mobile/tablet (≤768px):** both sizes cover the full viewport (0 margins, touching all edges). Not bottom-sheet — full overlay.
- **Scroll lock:** `body.style.overflow = 'hidden'` on open; restored on close.
- **Escape key:** always closes the modal.
- **Backdrop click:** closes the modal.
- **Focus trap:** Tab/Shift+Tab cycle within the modal's focusable elements only.
- **Trigger:** keep a reference to the triggering element so `hide()` can return focus to it. If the trigger has been removed from the DOM by the time the modal closes, focus falls back to `document.body`.
- **Backdrop:** fixed to the viewport (does not scroll with the page) and blocks pointer events on everything beneath it.
- **One modal at a time:** if a follow-up confirmation is needed from inside a modal, `hide()` the first before `show()`-ing the second, or show an inline status message (`inline-status`) inside the current modal body. Don't use `alert` inside a modal — it is for page-level messages at the top of a page.
- **Primary action:** the modal stays open until the action's handler resolves; call `hide()` on success (see 1.9 for loading and error).

---

### 1.9 States

| Element | States |
|---|---|
| Backdrop | Visible (open) / hidden (closed) |
| Panel | Fade and slide-in animation on open; instant remove on close |
| Close button | Rested, hover (background-secondary fill), focus-visible (brand-300 ring) |
| Action buttons | Per button component spec |
| Primary action (async) | Loading — set `loading` on the primary `ads-button` (spinner, `disabled`, `aria-busy="true"`) while the request is pending |
| Body (action failed) | Error — show a critical `inline-status` message in the body; the modal stays open so the user can retry or cancel |

> Loading and error are interaction patterns built from existing components, not dedicated modal states — no modal-specific tokens apply.

---

### 1.10 Responsive Behaviour

| Viewport | Behaviour |
|---|---|
| Desktop (>768px) | Centered in viewport; `default` — min 480px / max 640px, max-height 90vh with scroll; `full-sheet` — calc(100vw − 160px) × calc(100vh − 160px) |
| Tablet and mobile (≤768px) | Both sizes cover the full viewport (0 margins, touching all edges); padding switches to mobile token variants |

- **Header and footer stay fixed; only the body scrolls** when content exceeds the available height — on every viewport.
- **Desktop:** never stretch the `default` size to fill the viewport width — use `full-sheet` for richer content.
- **iOS safe area:** apply `padding-bottom: env(safe-area-inset-bottom)` to the footer so actions clear the system home indicator.

---

### 1.11 Accessibility

```
□ role="dialog" + aria-modal="true" on the shadow panel element
□ aria-labelledby points to the internal heading element (shadow DOM)
□ heading attribute is required — never leave blank; it is the accessible dialog name
□ Close button has aria-label="Close modal" — icon-only button
□ Focus moves to the close button on open
□ Focus returns to the triggering element on close
□ Tab/Shift+Tab trap focus within the modal (shadow + slotted elements)
□ Escape key closes the modal
□ Backdrop click closes the modal — supplementary, not primary
□ Backdrop is never keyboard-focusable
□ Async primary action: the button carries aria-busy="true" while loading (ads-button loading)
□ "Don't show again" checkbox (if used) has an associated <label> — use the ADS checkbox
□ prefers-reduced-motion: entry animation is disabled; modal appears instantly
□ body scroll is locked while the modal is open (overflow: hidden on <body>, not pointer-events alone)
□ Touch target: close button is 48×48px (the `<ads-close-button>` default) — don't shrink it
```

> **Destructive modals keep `role="dialog"`.** The component does not switch to `role="alertdialog"`; convey urgency through the heading text and the Destructive Primary label.

---

### 1.12 Token Mapping

**Backdrop and layering (from `foundation`):**

| Token | Value | Role |
|---|---|---|
| `--global-backdrop-dark` | 80% black | Modal scrim, with `backdrop-filter: blur(4px)` (same as the drawer overlay) |
| `--global-backdrop-light` | 80% white | Light-on-light surfaces only — rare; confirm with design |
| `--z-scrim` | `400` | Backdrop layer |
| `--z-modal` | `500` | Modal panel layer — never use arbitrary z-index values |
| `--shadow-lg` | Large elevation | Modal panel shadow |

**Component:**

| Token | Light | Dark | Role |
|---|---|---|---|
| `--modal-background` | `var(--global-background-surface-primary)` | `var(--global-background-surface-secondary)` | Modal body surface |
| `--modal-corners` | `var(--global-corners-square)` | `var(--global-corners-square)` | Border radius (0px) |

**Accent bar:**

| Token | Light | Dark | Role |
|---|---|---|---|
| `--modal-accentbar-color` | `var(--color-brand-core-300)` | `var(--color-transparent)` | Accent bar background |
| `--modal-accentbar-height` | `var(--global-border-width-sm)` | `var(--global-border-width-sm)` | Accent bar height (2px) |

**Header:**

| Token | Light | Dark | Role |
|---|---|---|---|
| `--modal-header-background` | `var(--global-background-surface-secondary)` | `var(--color-brand-core-500)` | Header surface |
| `--modal-header-height` | `var(--spacing-56)` | `var(--spacing-56)` | Min-height (56px) |
| `--modal-header-border-color` | `var(--global-border-color-200)` | `var(--color-transparent)` | Header bottom border colour |
| `--modal-header-border-width` | `var(--global-border-width-xs)` | `var(--global-border-width-xs)` | Header bottom border width (1px) |
| `--modal-header-padding-top-desktop` | `var(--spacing-8)` | `var(--spacing-8)` | 8px |
| `--modal-header-padding-top-mobile` | `var(--spacing-8)` | `var(--spacing-8)` | 8px |
| `--modal-header-padding-bottom-desktop` | `var(--spacing-8)` | `var(--spacing-8)` | 8px |
| `--modal-header-padding-bottom-mobile` | `var(--spacing-8)` | `var(--spacing-8)` | 8px |
| `--modal-header-padding-left-desktop` | `var(--spacing-24)` | `var(--spacing-24)` | 24px |
| `--modal-header-padding-left-mobile` | `var(--spacing-16)` | `var(--spacing-16)` | 16px |
| `--modal-header-padding-right-desktop` | `var(--spacing-64)` | `var(--spacing-64)` | 64px — reserves space for close button |
| `--modal-header-padding-right-mobile` | `var(--spacing-64)` | `var(--spacing-64)` | 64px |

**Component border (light: all 0; dark: visible on left/right/bottom):**

| Token | Light | Dark | Role |
|---|---|---|---|
| `--modal-border-color` | `var(--color-transparent)` | `var(--color-transparent)` | Border colour |
| `--modal-border-width-top` | `var(--spacing-0)` | `var(--spacing-0)` | Top: none in both modes |
| `--modal-border-width-bottom` | `var(--spacing-0)` | `var(--global-border-width-xs)` | Bottom: 0 light · 1px dark |
| `--modal-border-width-left` | `var(--spacing-0)` | `var(--global-border-width-xs)` | Left: 0 light · 1px dark |
| `--modal-border-width-right` | `var(--spacing-0)` | `var(--global-border-width-xs)` | Right: 0 light · 1px dark |

**Footer:**

| Token | Light | Dark | Role |
|---|---|---|---|
| `--modal-footer-background` | `var(--global-background-surface-secondary)` | `var(--global-background-surface-secondary)` | Footer surface |
| `--modal-footer-height` | `var(--spacing-56)` | `var(--spacing-56)` | Min-height (56px) |
| `--modal-footer-border-color` | `var(--color-transparent)` | `var(--global-border-color-100)` | Footer top border colour |
| `--modal-footer-border-width` | `var(--global-border-width-xs)` | `var(--global-border-width-xs)` | 1px |
| `--modal-footer-padding-top-desktop` | `var(--spacing-12)` | `var(--spacing-12)` | 12px |
| `--modal-footer-padding-top-mobile` | `var(--spacing-8)` | `var(--spacing-8)` | 8px |
| `--modal-footer-padding-bottom-desktop` | `var(--spacing-12)` | `var(--spacing-12)` | 12px |
| `--modal-footer-padding-bottom-mobile` | `var(--spacing-16)` | `var(--spacing-16)` | 16px |
| `--modal-footer-padding-left-desktop` | `var(--spacing-24)` | `var(--spacing-24)` | 24px |
| `--modal-footer-padding-left-mobile` | `var(--spacing-16)` | `var(--spacing-16)` | 16px |
| `--modal-footer-padding-right-desktop` | `var(--spacing-24)` | `var(--spacing-24)` | 24px |
| `--modal-footer-padding-right-mobile` | `var(--spacing-16)` | `var(--spacing-16)` | 16px |

---

### 1.13 Implementation Notes

**Loading:**

```html
<!-- Load after spec-tokens.css. The modal renders <ads-close-button> and <ads-scrollbar>,
     so their scripts must load first. -->
<script src="ads-spec-close-button.js"></script>
<script src="ads-spec-scrollbar.js"></script>
<script src="ads-spec-modal.js"></script>
```

**Basic pattern:**

```html
<ads-modal id="my-modal" heading="Confirm action">
  <p>Body content here.</p>
  <div slot="footer">
    <button onclick="document.getElementById('my-modal').hide()">Cancel</button>
    <button onclick="doAction()">Confirm</button>
  </div>
</ads-modal>
<button onclick="document.getElementById('my-modal').show()">Open</button>
```

**Placement in the DOM:** place `<ads-modal>` as a direct child of `<body>` (or any element outside a stacking context). An ancestor with `overflow: hidden`, `transform`, or its own z-index can clip the modal or trap it below other layers.

**Dark mode:**

```html
<ads-modal heading="Dark modal" data-theme="dark">…</ads-modal>
```

**Event handling:**

```javascript
const modal = document.querySelector('ads-modal');
modal.addEventListener('ads-modal-close', () => {
  console.log('Modal was closed');
});
```

---

### 1.14 Constraints & Guardrails

| ✅ DO | ❌ DON'T |
|---|---|
| Use for decisions and critical information that require user acknowledgement | Use for passive notifications — use Toast or Alert instead |
| Write specific, actionable heading text | Leave the `heading` attribute empty |
| Provide a cancel/ghost action in the footer for destructive operations | Place two primary buttons in the modal footer |
| Use Escape and backdrop click as supplementary close methods | Remove the close button (✕) and rely solely on Escape/backdrop |
| Return focus to the triggering element on close | Let focus land on an arbitrary element after the modal closes |
| Test keyboard navigation — Tab must not escape the modal while open | Skip keyboard testing for modal components |
| Use `data-theme="dark"` on the element for dark-mode modals | Hardcode dark colours — let the token cascade handle theming |
| Open modals only from an explicit user action | Auto-open a modal on page load or after a delay |
| Keep one modal open at a time | Stack a second modal on top of the first |
| Footer: Ghost (cancel) left → Primary (confirm) right; maximum 2 buttons | Put the primary action on the left or add a third footer button |
| Place `<ads-modal>` outside any clipping or stacking-context ancestor | Nest the modal inside an `overflow: hidden` or transformed container |
| Use the kit scrim (`--global-backdrop-dark` + 4px blur), `--z-scrim`, and `--z-modal` | Lighten the scrim or set an arbitrary z-index on the modal |
