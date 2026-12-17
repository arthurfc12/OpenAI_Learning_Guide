---
name: badge
description: "ADS Badge component: variants, tokens, and usage rules. Use when building or reviewing a badge, count indicator, or small status marker."
---

# ADS Badge

This skill covers the ADS Badge component. It depends on `foundation` — all token values, radius rules, spacing, motion, and accessibility rules defined there apply here.

> Always run the **Pre-build Checklist** from `foundation` before finalising any Badge instance.

---

## 1. Badge

### 1.1 Overview

A Badge is a small, non-interactive indicator used to surface notification counts or status within other components. It is never used as a standalone element — always attached to or overlaid on a parent component (icon, avatar, button, navigation item).

Two display types, determined by the `label` attribute:
- **Indicator** (no label) — an 8×8 px dot. Signals new activity without a count.
- **Numbered** (label set) — a 20×20 px minimum circle displaying a count or short string ("3", "99+").

> **Known discrepancy — badges are round.** `foundation` §5 lists badges under `--radius-square`, but the kit badge is a circle (dot) or pill (numbered) — `border-radius: 999px`. The kit wins: use `<ads-badge>` as it is and don't square it off. This is the only rounded shape allowed; it doesn't make other components round.

ADS Hub page: `Components/Badge.html` (Hub only — not shipped with this plugin).
Web component: `ads-spec-badge.js` (canonical: `Web Components/badge.component.js`).

---

### 1.2 When to Use

| Situation | Rationale |
|---|---|
| Notification count on an icon | Communicate unread message or alert counts at a glance |
| Unread indicator on an avatar | Show that a user has unread content without exposing a number |
| Activity status on navigation | Signal new items in a nav section without navigating there |
| Count on a button or action | Show how many items are pending an action (e.g. "Cart (3)") |

---

### 1.3 When Not to Use

- **Standalone label or category** — use a Tag (`<ads-tag>`, `tag` §1) for categorical labels with text.
- **Status label** ("Active", "Failed", "In progress") — use the status tag (`tag` §2). A badge colour alone never states a status.
- **Status text inline** — badge is visual-only; use an inline status message (`inline-status`) for messages.
- **Multiple simultaneous badges on one element** — show at most one badge per parent.
- **Decorative color splashes** — badge color carries semantic meaning; don't use it for decoration.

---

### 1.4 Anatomy

```
Indicator type:
[ ① Background dot ]

Numbered type:
[ ① Background ] [ ② Label text ]
```

| Part | Required | Notes |
|---|---|---|
| Background | Yes | Colored surface. Shape: 8×8 px circle (indicator) or 20×20 px circle that widens into a pill (numbered). |
| Label text | No | Present only for numbered type. Typically a digit or short string. 12px / 600, white (see the Known issues in §1.5). |

---

### 1.5 Variants

| Variant | Light background | Dark background | Use case |
|---|---|---|---|
| `neutral` | `--color-neutral-black` (no token — gap) | Same | General-purpose; no semantic meaning |
| `brand` | `--badge-color-brand` → `--color-brand-core-300` | Same | Branded notifications |
| `critical` | `--badge-color-critical` → `--color-status-critical-300` | `--color-status-critical-200` | Errors, failures, urgent alerts |
| `warning` | `--badge-color-warning` → `--color-status-warning-300` | `--color-status-warning-200` | Warnings, items needing attention |
| `success` | `--badge-color-success` → `--color-status-success-300` | `--color-status-success-200` | Confirmations, completed actions |
| `info` | `--badge-color-info` → `--color-status-info-300` | `--color-status-info-200` | Neutral informational updates |

Dark mode token values (-200 lighter variants) cascade automatically via `data-theme="dark"` on any ancestor.

> **Known issue — numbered badge text is 12px (Hub component).** The count is 12px semibold (`--badge-numbered-text-font-size`), below the library's 14px floor outside charts. Keep counts short ("99+"), always repeat the count in the parent's `aria-label` (§1.9), and flag it in your summary.

> **Known issue — warning badge contrast (Hub component).** In light mode a numbered `warning` badge draws white text on `#C16B02` — about 3.9:1, below the 4.5:1 text minimum. Until the Hub fixes it, switch that badge's text to black from page CSS (black on `#C16B02` is about 5.4:1), or use the indicator dot:
>
> ```css
> ads-badge[variant="warning"] { --badge-numbered-text-color-color: var(--color-neutral-black); }
> ```
>
> Dark mode is fine — the kit already uses black text on the lighter `-200` colours.

---

### 1.6 Props / API (web component)

**Attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `variant` | `"neutral"\|"brand"\|"critical"\|"warning"\|"success"\|"info"` | `"neutral"` | Color family. Status variants resolve to -300 tokens in light mode, -200 in dark. |
| `label` | `string` | absent | Optional count or text. When absent: renders as indicator dot. When present: renders as numbered badge. |

**No slots. No events.**

The badge is purely presentational — it fires no events and exposes no slots. All interaction is handled by the parent component.

---

### 1.7 Behavior & Interactions

- The badge has no interactive states (no hover, focus, or active).
- Positioning relative to the parent (top-right overlay) is the **consumer's responsibility** — the component renders as `display: inline-block`. Use `position: absolute` on the host element from outside.
- Truncation: the numbered badge expands horizontally for wide text. Use "99+" instead of exact counts above 99 to prevent excessive width.

**Dark mode** (`data-theme="dark"` on any ancestor):
- `neutral` — inverts: white background, black text. Stays visible against dark surfaces.
- `brand` — background unchanged (`--badge-color-brand` is the same in both modes).
- `critical`, `warning`, `success`, `info` — backgrounds shift to lighter `-200` primitives automatically via the token cascade; text switches to black for legibility on those lighter colors.

---

### 1.8 Token Cheat-sheet

The component applies these tokens itself. Length tokens are px values — use them directly, with no `calc()`.

```css
/* ── Indicator (no label) ─────────────────────────────────── */
width:  var(--badge-indicator-width, 8px);
height: var(--badge-indicator-height, 8px);

/* ── Numbered (label present) ─────────────────────────────── */
min-width: var(--badge-numbered-width, 20px);
height:    var(--badge-numbered-height, 20px);
border-radius: 999px;                                     /* round — see §1.1 */

/* ── Typography (numbered only) ───────────────────────────── */
font-size:      var(--badge-numbered-text-font-size, 12px);   /* 12px — Known issue, §1.5 */
font-weight:    var(--badge-numbered-text-font-weight, 600);  /* semibold */
letter-spacing: var(--badge-numbered-text-letter-spacing, 0px);
color:          var(--badge-numbered-text-color-color);       /* white; black on status colours in dark mode */

/* ── Border ────────────────────────────────────────────────── */
border-width: var(--badge-border-width, 0px);  /* no border */
border-color: var(--badge-border-color-default, transparent);
border-color: var(--badge-border-color-brand, transparent);

/* ── Background ────────────────────────────────────────────── */
background-color: var(--color-neutral-black, #000);   /* default variant */
background-color: var(--badge-color-brand);            /* brand variant   */
background-color: var(--badge-color-critical);         /* critical (token only) */
background-color: var(--badge-color-warning);          /* warning (token only)  */
background-color: var(--badge-color-success);          /* success (token only)  */
background-color: var(--badge-color-info);             /* info (token only)     */
```

---

### 1.9 Accessibility

| Rule | Detail |
|---|---|
| Not interactive | No `role`, no keyboard target — the badge is decorative on its own |
| Parent announces count | When the badge overlays an icon button, the button's `aria-label` should include the count: `aria-label="Notifications, 3 unread"` |
| Standalone indicator | If no parent provides the count announcement, add `aria-label` directly to the `<ads-badge>` host element |
| `aria-hidden` | Set `aria-hidden="true"` on the badge host when the parent already announces the count to avoid double-announcing |

---

### 1.10 Constraints & Guardrails

| Do | Don't |
|---|---|
| Overlay the badge on a parent element using `position: absolute` | Use a badge as a standalone inline element without a parent |
| Use `label="99+"` when the count exceeds 99 | Let the badge grow unbounded with long strings |
| Match variant to semantic meaning — `critical` for errors, `success` for confirmations, etc. | Use semantic variants decoratively without a real status reason |
| Let the parent component's `aria-label` announce the count | Rely on the badge alone to communicate count to screen readers |
| Use the status tag (`tag` §2) for a status in words, and `<ads-tag>` for a category | Put a word label ("Active", "New feature") in a badge |
