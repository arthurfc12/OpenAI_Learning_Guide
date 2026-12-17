---
name: resize-handle
description: "ADS Resize Handle (`<ads-resize-handle>`, ads-spec-resize-handle.js): the draggable divider between two panels, used in the Gen AI Canvas. Covers attributes, events, wiring, states, keyboard and accessibility. Use when building a resizable panel layout in a canvas, sidebar or split-pane surface."
---

# ADS Resize Handle

This skill covers the ADS Resize Handle, `<ads-resize-handle>`. It sits between two panels and lets users resize them by dragging. It depends on `foundation` — token, motion and accessibility rules there apply here.

> **Canvas:** `<ads-canvas resizable>` draws its own handle on its left edge and clamps its own width (`canvas` §1.10). Load `ads-spec-resize-handle.js` for it, but don't add a second `<ads-resize-handle>` between the chat and the canvas. Place the handle yourself only for other splits, such as a chat beside a page panel.

---

## 1. Overview

The Resize Handle is a thin strip between two panels. It shows a 1px divider line at rest. On hover or drag the line turns brand purple and a small grip appears.

**The component only reports movement — it does not resize anything.** It fires events with how far the pointer moved. Your page listens and sets the panel sizes, including any minimum and maximum.

**Use the kit component.** Don't build a resize handle by hand.

| File (in `kit/spec-components/`) | Why |
|---|---|
| `ads-spec-resize-handle.js` | Defines `<ads-resize-handle>`. No other component needed |

```html
<script src="ads-spec-resize-handle.js"></script>

<div style="display:flex; height:100vh">
  <aside id="chat" style="width:360px">…</aside>
  <ads-resize-handle id="handle"></ads-resize-handle>
  <main style="flex:1">…</main>
</div>

<script>
  const chat = document.getElementById('chat');
  const handle = document.getElementById('handle');
  let startW = 0;
  handle.addEventListener('ads-resize-start', () => { startW = chat.offsetWidth; });
  handle.addEventListener('ads-resize-move', (e) => {
    // Arrow keys send a move with x = y = 0 and no start event: step from the current width
    const base = (e.detail.x === 0 && e.detail.y === 0) ? chat.offsetWidth : startW;
    // Clamp to the panel's own limits — the component doesn't.
    // 328px is the chat's minimum width (--chat-messages-min-width).
    chat.style.width = Math.max(328, Math.min(600, base + e.detail.delta)) + 'px';
  });
  handle.addEventListener('ads-resize-reset', () => { chat.style.width = '360px'; });
</script>
```

Arrow keys fire `ads-resize-move` without an `ads-resize-start` first (§7), so the example steps from the current width when `x` and `y` are both 0.

---

## 2. Anatomy

```
┌───────────────┬─┬───────────────┐
│               │ │               │
│   Panel A     │●│   Panel B     │    ● = grip (hover / drag only)
│               │ │               │
└───────────────┴─┴───────────────┘
                 ↑
        Resize Handle (vertical)
```

| Part | Description |
|---|---|
| **Track** | The 8px strip that takes the pointer. Fills the full height (vertical) or width (horizontal) |
| **Line** | A 1px divider in the middle of the track. Visible at rest |
| **Grip** | An 8×32px brand-purple pill with three white dots. Hidden at rest, shown on hover and drag |

---

## 3. Orientations

| Orientation | Use when |
|---|---|
| `vertical` *(default)* | Separating left and right panels. Cursor is `col-resize` |
| `horizontal` | Separating top and bottom panels. Cursor is `row-resize` |

The handle stretches along its parent's cross axis. Put it in a flex row (vertical) or column (horizontal) between the two panels.

---

## 4. Sizing

| Property | Value |
|---|---|
| Track | 8px wide (vertical) · 8px tall (horizontal) |
| Line | 1px |
| Grip | 8×32px (vertical) · 32×8px (horizontal), three 3px dots, 3px apart |

---

## 5. States and tokens

| State | Track | Line | Grip |
|---|---|---|---|
| Rested | Transparent | `--global-border-color-200` | Hidden |
| Hover | Transparent | `--color-brand-300` | Shown, `--color-brand-300` |
| Dragging | `--global-actioncolor-a-opacity-10` (faint brand tint) | `--color-brand-300` | Shown, `--color-brand-300` |
| Focus-visible | 2px `--global-border-color-focus` outline, 2px offset | Rested | Hidden |
| Disabled | Transparent, `not-allowed` cursor | `--global-border-color-200`, no hover change | Never shown |

Colour and grip transitions use `--duration-fast` and `--easing-standard`.

The kit draws a 2px outline ring on focus rather than the box-shadow Focus Block. That's an
accepted form of the ADS focus ring (`accessibility`), so use it as it is.

> **Known discrepancy — rounded corners.** The kit rounds the track (2px), the grip (4px) and the dots (circles). The library's square-corner rule (`foundation` radius rules) calls for `--radius-square` here. Use the component as it is — don't override its shadow styles. This is a Hub question, not something to fix in a build.

---

## 6. Props / API

**Attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `orientation` | `"vertical"` \| `"horizontal"` | `"vertical"` | Split direction. Vertical separates left and right panels |
| `disabled` | boolean (presence) | absent | Locks the handle. No drag, no keyboard, no reset. Removes it from the tab order |

The component has no minimum or maximum size attributes. Clamp the panel sizes in your `ads-resize-move` listener.

**Events** (all `bubbles: true, composed: true`):

| Event | Detail | Fires when |
|---|---|---|
| `ads-resize-start` | `{ x, y }` — pointer position | A mouse or touch drag starts |
| `ads-resize-move` | `{ delta, x, y }` — `delta` is pixels from the drag start (+ = right or down, − = left or up) | The pointer moves during a drag, or an arrow key is pressed (`delta` ±8, `x` and `y` 0) |
| `ads-resize-end` | `{ delta }` — total pixels moved | The drag ends, or right after a keyboard move |
| `ads-resize-reset` | `{}` | The handle is double-clicked. Set the panels back to their default sizes |

**Slots:** none.

---

## 7. Keyboard behaviour

```
□ Tab — focuses the handle (not when disabled)
□ Left / Right arrow (vertical) or Up / Down arrow (horizontal) — fires ads-resize-move
  with delta ±8, then ads-resize-end. Each key press is one complete step.
```

The kit supports nothing else. There is no Shift+Arrow step, no Home or End, no Enter to reset and no Escape to cancel. Double-click is the only reset.

---

## 8. Accessibility

What the component does:

```
□ role="separator" with aria-orientation="vertical" or "horizontal"
□ aria-label="Resize panel" (fixed — there is no attribute to change it)
□ Focusable (tabindex 0), and out of the tab order when disabled
□ Focus ring: 2px solid --global-border-color-focus, 2px offset
□ Arrow keys move by 8px
□ State is shown by cursor, line colour and grip — not colour alone
```

> **Known issue — accessibility gaps.** The kit doesn't set `aria-valuenow`, `aria-valuemin` or `aria-valuemax`, so screen readers can't announce the panel size. It doesn't set `aria-disabled` when disabled. And its label is always "Resize panel", so you can't say which panels it resizes (for example "Resize chat and canvas"). Note these in the build summary when the handle is used. Don't patch the shadow DOM.

---

## 9. Constraints and guardrails

| ✅ DO | ❌ DON'T |
|---|---|
| Use `<ads-resize-handle>` from the kit | Build a divider by hand with your own drag code |
| Clamp panel sizes in your `ads-resize-move` listener | Let a panel shrink to 0 or overflow the layout |
| Handle `ads-resize-reset` to restore the default sizes | Ignore double-click — users expect it to reset |
| Handle keyboard moves (a move with no start) as well as drags | Assume every move follows an `ads-resize-start` |
| Place the handle directly between the two panels in a flex layout | Overlay it on top of a panel |
| Test resizing with the arrow keys | Assume pointer-only use |
