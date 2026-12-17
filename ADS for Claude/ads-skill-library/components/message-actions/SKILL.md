---
name: message-actions
description: "ADS Message Actions (ads-message-actions): the post-generation toolbar under an AI reply — like, dislike, copy, regenerate (the kit's More button is hidden) — with anatomy, events, states, tokens, and accessibility. Use when building feedback or copy/regenerate actions for an AI message in a chat or agent interface."
---

# ADS Message Actions

This skill covers the ADS Message Actions toolbar (`<ads-message-actions>`). It depends on
`foundation` — all token values, radius rules, motion, and accessibility rules defined there
apply here. Its hover labels come from `tooltip`. Its More menu comes from `dropdown`, but
library builds hide the More button (§1.11).

> Always run the **Pre-build Checklist** from `foundation` before finalising any
> Message Actions instance.

Related: the toolbar sits under AI replies in `chat-messages`; the composer is `prompt-bar`.

---

## 1. Message Actions

### 1.1 Overview

A small, contextual row of actions attached to a single AI-generated reply: feedback
(like / dislike), copy, and regenerate. It keeps per-response actions lightweight,
discoverable, and identical across every reply in a thread.

The kit also draws a More button (⋮), but its menu holds three fixed placeholder items
("Sample link 1–3") that a page can't replace. Hide it until the Hub adds a slot for the
menu items (§1.11).

ADS Hub page: `Components/Message-actions.html` (Hub only — not shipped with this plugin). Web component: `ads-spec-message-actions.js`.

---

### 1.2 When to Use

| Situation | Rationale |
|---|---|
| Chat or conversation view | Each AI reply needs its own actions |
| Feedback collection | Like / dislike ratings feed model improvement |
| Frequent utility actions | Copy or reuse the generated content |
| Response refinement | The product supports regenerating a reply |

---

### 1.3 When Not to Use

- **User-authored messages** — never attach the toolbar to input messages.
- **Conversation-wide actions** ("Save chat", "Clear history") — put them in the page or sidebar chrome.
- **Product-specific actions** ("Share", "Report response") — the row has no slot for them
  and the More menu is hidden (§1.11). Leave them out until the Hub adds a slot, and say so
  in your build summary.

---

### 1.4 Anatomy

```
[ 👍 ] [ 👎 ] [ ⧉ ] [ ⟳ ] ( ⋮ )
  ②     ③     ④    ⑤    ⑥        ← ① toolbar container (role="toolbar")
  └── ⑦ ads-tooltip on ②–⑤ ──┘    ⑥ ⑧ hidden in library builds (§1.11)
```

| # | Part | Required | Notes |
|---|---|---|---|
| 1 | Toolbar container | Yes | `role="toolbar"`, `aria-label="Message actions"`, `inline-flex`, transparent |
| 2 | Like | Default | Outline icon at rest, filled on hover / when active. Toggles `liked`. Mutually exclusive with Dislike |
| 3 | Dislike | Default | Same two-layer icon; toggles `disliked` |
| 4 | Copy | Default | `content_copy` (Sharp). Brand colour for 1.5s after click |
| 5 | Regenerate | Default | `autorenew` (Sharp). No toggle state |
| 6 | More options | Hidden | `more_vert` (Sharp). Trigger for `ads-dropdown` — no tooltip. Hide it (§1.11) |
| 7 | Tooltip | Yes (2–5) | `<ads-tooltip placement="top" no-follow>` — styling owned by `tooltip` |
| 8 | Dropdown panel | Hidden | `<ads-dropdown width="160">` with three fixed placeholder items. Hidden with ⑥ |

---

### 1.5 Placement & Visibility

- Directly below the AI message text, in the `chat-messages` content column — it aligns
  with the text automatically (no hard-coded 64px offset). 24px below the Sources section when present.
- Output messages only — never on input messages.
- Keep it visible on the most recent reply. On earlier replies it may reveal on hover,
  but it must also reveal on `:focus-within` and stay visible on touch devices.
- Once the user selects like or dislike, keep that toolbar visible so the state stays readable.
- Mobile: keep the row always visible.

---

### 1.6 Props / API

**Attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `liked` | boolean | absent | Like active — brand icon, `aria-pressed="true"` |
| `disliked` | boolean | absent | Dislike active. Mutually exclusive with `liked` |

**Events** (all `bubbles: true, composed: true`):

| Event | Detail | When |
|---|---|---|
| `ads-message-like` | `{ active }` | Like toggled; `active` is the new state |
| `ads-message-dislike` | `{ active }` | Dislike toggled; clears `liked` if set |
| `ads-message-copy` | `{}` | Copy clicked — consumer writes to the clipboard |
| `ads-message-regenerate` | `{}` | Regenerate clicked — consumer re-runs generation |
| `ads-message-more` | `{}` | More clicked — the menu opens via `ads-dropdown`. Never fires once the button is hidden (§1.11) |

**Public methods:** none. The action set is fixed — there is no slot for custom actions or
for the More menu's items.

---

### 1.7 Behaviour

- **Outline / filled swap** (Like, Dislike): two SVGs per button; CSS shows the outline at rest and the filled icon on `:hover` and when active. No JS on hover.
- **Mutual exclusion:** setting Like removes Dislike first, and vice versa.
- **Copy feedback:** a transient `ma-btn--copying` class applies the brand colour for 1.5s, then removes itself. No re-render.
- **Consumer owns side effects:** clipboard writes and retries are the page's job; the component only dispatches events and reflects state.
- **Re-render:** setting `liked` or `disliked` rebuilds the toolbar's shadow DOM. Anything added to the shadow DOM's markup is lost; a stylesheet adopted onto the shadow root stays (§1.11).
- **Motion:** colour and background transitions use `--duration-fast` + `--easing-standard`. The duration token already carries its unit — use it directly.

---

### 1.8 States & Tokens

| Property | Value | Token |
|---|---|---|
| Button size | 32×32px | `--spacing-32` |
| Icon size | 20×20px | — |
| Gap between buttons | 4px | `--spacing-4` |
| Container / button background at rest | transparent | — |
| Corners | 0px | `--radius-square` (override required — §1.11) |

| State | Icon colour (L / D) | Background (L / D) | Token |
|---|---|---|---|
| Rested | `#202020` / `#F1F1EF` | transparent | `--global-text-body-color-secondary` |
| Hover | `#000000` / `#FFFFFF` (filled icon on Like / Dislike) | `#F1F1EF` / `#202020` | `--global-text-body-color-primary` on `--global-background-surface-secondary` |
| Active (liked / disliked) | `#A100FF` / `#A100FF` (filled icon) | transparent; secondary on hover | `--global-actioncolor-primary-rested` |
| Copying (1.5s) | `#A100FF` / `#A100FF` | transparent | `--global-actioncolor-primary-rested` |
| Focus-visible | rested / hover colour | — | 2px solid `--global-actioncolor-primary-rested` outline, 2px offset — drawn by the kit |

The kit draws a 2px outline ring here rather than the box-shadow Focus Block. That's an
accepted form of the ADS focus ring (`accessibility`), so use it as it is.

**Contrast** (icons and focus ring need 3:1):

| Pairing | Light | Dark |
|---|---|---|
| Rested icon on page | 16.3:1 on white | 18.6:1 on black |
| Hover icon on hover fill | 18.6:1 | 16.3:1 |
| Active icon on page / on hover fill | 5.3:1 / 4.7:1 | 4.0:1 / 3.1:1 |

---

### 1.9 Accessibility

```
□ Container: role="toolbar" + aria-label="Message actions"
□ Each button has an aria-label matching its tooltip: "Like", "Dislike", "Copy", "Regenerate"
□ More button hidden with display: none (§1.11), so it leaves the tab order and the toolbar
□ Like / Dislike expose aria-pressed="true|false"
□ All SVGs aria-hidden="true"
□ Focus ring (kit-drawn 2px outline) on :focus-visible — never suppressed
□ Copy success is also announced in text (e.g. a polite live region "Copied") — not colour alone
□ Hover-revealed toolbars also reveal on :focus-within
□ 32px buttons meet WCAG 2.5.8 (24px); ADS asks 44px for standalone controls — this is a
  compact in-thread exception, same as prompt-bar action buttons
```

---

### 1.10 Content Rules

- Tooltip and `aria-label` text: the action name only — "Like", "Dislike", "Copy", "Regenerate".
- The kit sets these names itself; don't change them.

---

### 1.11 Implementation Notes

```html
<!-- Load order: scrollbar → dropdown → tooltip → message-actions -->
<script src="ads-spec-scrollbar.js"></script>
<script src="ads-spec-dropdown.js"></script>
<script src="ads-spec-tooltip.js"></script>
<script src="ads-spec-message-actions.js"></script>

<style>
  /* ADS hard rule: square corners. The buttons use --global-corners-xs (4px).
     Set it to 0 on the host — it cascades into shadow DOM. Set it on
     ads-chat-message too, so the default toolbar inside a message is square. */
  ads-message-actions,
  ads-chat-message { --global-corners-xs: 0; }
</style>

<!-- Inside a chat message, slot your own toolbar so the page can reach it -->
<ads-chat-message type="output">
  <p>Here is the summary you requested…</p>
  <ads-message-actions slot="actions"></ads-message-actions>
</ads-chat-message>

<script>
  const actions = document.querySelector('ads-message-actions');
  // Clipboard write is the consumer's responsibility.
  actions.addEventListener('ads-message-copy', () => navigator.clipboard.writeText(replyText));
  // Persist feedback; e.detail.active is the new state.
  actions.addEventListener('ads-message-like', (e) => saveFeedback('like', e.detail.active));
</script>
```

> **Library exception — hide the More button.** The kit's More menu holds three fixed
> placeholder items ("Sample link 1–3") and has no slot for real ones, so library builds
> hide the button until the Hub adds a slot.
>
> Plain page CSS can't do it. The button sits inside the toolbar's shadow root and has no
> `part`, so `::part()` can't reach it. Editing the shadow markup or setting `hidden` on the
> button doesn't last either: setting `liked` or `disliked` rebuilds the shadow DOM.
>
> The cleanest option is a one-rule stylesheet adopted onto each toolbar's open shadow root.
> An adopted stylesheet belongs to the shadow root, not its markup, so it survives the
> rebuild:
>
> ```html
> <script>
>   // Load after ads-spec-message-actions.js
>   const hideMoreSheet = new CSSStyleSheet();
>   hideMoreSheet.replaceSync('.ma-item:has(.ma-dropdown) { display: none; }');
>
>   function hideMore(toolbar) {
>     const root = toolbar.shadowRoot;
>     if (root && !root.adoptedStyleSheets.includes(hideMoreSheet)) {
>       root.adoptedStyleSheets = [...root.adoptedStyleSheets, hideMoreSheet];
>     }
>   }
>
>   customElements.whenDefined('ads-message-actions').then(() => {
>     document.querySelectorAll('ads-message-actions').forEach(hideMore);
>   });
>   // Call hideMore(toolbar) on each toolbar you add with a new reply.
> </script>
> ```
>
> This is prototype grade: it relies on the kit's internal class names (`.ma-item`,
> `.ma-dropdown`), so re-check it after each kit update. It only works on toolbars you slot
> yourself. The default toolbar inside `<ads-chat-message>` is rebuilt with the message, so
> it would lose the sheet — another reason to slot your own.

`<ads-chat-message type="output">` draws a default toolbar when nothing is in its `actions`
slot. That default sits in the message's shadow DOM: its events bubble out, but page CSS and
`querySelector` can't reach it, so you can't set `liked` or wire one toolbar per reply. Slot
your own `<ads-message-actions slot="actions">`, as above (`chat-messages` §1.6).

Dark mode: add `data-theme="dark"` to any ancestor — every colour is a semantic token.

---

### 1.12 Constraints & Guardrails

| ✅ DO | ❌ DON'T |
|---|---|
| Use `<ads-message-actions>` under every AI reply | Hand-build a different toolbar per reply |
| Force `--radius-square` via `--global-corners-xs: 0` | Ship the kit's 4px button radius |
| Slot your own `<ads-message-actions slot="actions">` in a chat message | Try to style or query the default toolbar inside the message's shadow DOM |
| Let `tooltip` own the hover labels | Restyle tooltips inside the toolbar |
| Hide the More button with an adopted stylesheet (§1.11) | Ship the kit's "Sample link" placeholder menu |
| Keep the row to Like, Dislike, Copy and Regenerate | Add custom icon buttons to the row |
| Keep the toolbar secondary to the message — transparent at rest | Add a filled or bordered container around the row |
| Reveal on focus as well as hover | Hide the toolbar from keyboard users |
| Place under output messages only | Attach to user messages or use for conversation-wide actions |
