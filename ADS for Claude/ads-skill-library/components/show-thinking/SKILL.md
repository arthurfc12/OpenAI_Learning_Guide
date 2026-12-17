---
name: show-thinking
description: "ADS Show Thinking: the panel that shows how an AI reached its answer — which agents contributed and why (Reasoning) and which sources it relied on (Sources). Built with the kit's ads-show-thinking, ads-show-thinking-source, and ads-agent-reasoning-card components; covers setup, API, dimensions, tokens, behaviour, and accessibility. Use when building a 'show thinking' / reasoning panel, agent reasoning cards, or a sources-consulted panel in a Gen AI interface."
---

# ADS Show Thinking

This skill covers the ADS Show Thinking panel. Build it with the kit's `<ads-show-thinking>`
component. It depends on `foundation` — all token values, spacing, radius, motion, and
accessibility rules defined there apply here.

> Always run the **Pre-build Checklist** from `foundation` before finalising any
> Show Thinking instance.

Related: the reply it explains, and the Show Thinking button that opens it, live in
`chat-messages` (§1.12); per-reply actions in `message-actions`; the composer in
`prompt-bar`. The same reasoning cards also appear in the `canvas` reasoning summary.

---

## 1. Show Thinking

### 1.1 Overview

Show Thinking is a panel on the right of a Gen AI surface: docked beside the thread from
1280px (Large), and opened as a drawer over the page below that (§1.10). It builds trust by showing
how the AI reached its answer: which agents contributed and why (**Reasoning**), and which
documents it relied on (**Sources**). The reply stays the main content; the panel is opt-in.

The panel has a header (title, icon, close button), two accordion rows — only one is open at
a time — and a handle on its left edge that resizes it between 320px and 480px.

**Kit components:**

| File | Tags | Use for |
|---|---|---|
| `ads-spec-show-thinking.js` | `<ads-show-thinking>`, `<ads-show-thinking-source>` | The panel, and one card per source |
| `ads-spec-agent-reasoning-card.js` | `<ads-agent-reasoning-card>` | One card per agent: name, task, reasoning summary, source chip |

Use these components — don't rebuild the panel by hand (`core/design/SKILL.md` §2b).

---

### 1.2 When to Use

| Situation | Rationale |
|---|---|
| Multi-step or agentic reasoning | Users can see which agents worked on the answer and why |
| Research or retrieval answers | Lists the sources consulted, not only the ones cited |
| High-stakes output | Lets users audit the reasoning before acting on it |

---

### 1.3 When Not to Use

- **Simple, single-step replies** — a typing indicator (`chat-messages` §1.14) is enough. Set
  `hide-thinking` on those replies.
- **Citations for the final answer** — use the sources row in `chat-messages` §1.11.
- **System logs or debugging output** — not an end-user surface.

---

### 1.4 Anatomy

```
┌──────────────────────────────────┐
│ ① Show thinking  [◆]        [×]  │  ← header: heading, icon, close button
┃ ─────────────────────────────────│
┃ ② Reasoning                  ⌃   │  ← accordion row (open)
┃   Agents used: 2                 │  ← ③ subheader
┃   [R] Research agent             │  ← ④ <ads-agent-reasoning-card>
┃       Gather Q3 pipeline data    │
┃       Read the CRM export…       │
┃       [Pipeline Q3.xlsx]         │
┃ ─────────────────────────────────│
┃ ② Sources                    ⌄   │  ← accordion row (closed)
┃ ─────────────────────────────────│
└──────────────────────────────────┘
⑥ ┃ resize handle on the left edge
```

| # | Part | Required | Notes |
|---|---|---|---|
| 1 | Header | Yes | `heading` (default "Show thinking"), `insights` icon, close button |
| 2 | Accordion rows | Yes | Reasoning and Sources. Choosing the closed row opens it and closes the other |
| 3 | Subheader | Yes (Reasoning) | Defaults to "Agents used: N", counting the cards in the `agents` slot |
| 4 | Reasoning card | Yes (Reasoning) | `<ads-agent-reasoning-card slot="agents">` (§1.8) |
| 5 | Source card | Conditional | `<ads-show-thinking-source slot="sources">` (§1.7) |
| 6 | Resize handle | Default on | Hide with `no-handle` |

---

### 1.5 Setup

Load the panel file and the files it renders inside itself:

```html
<link rel="stylesheet" href="spec-tokens.css" />
<script src="ads-spec-scrollbar.js"></script>
<script src="ads-spec-text-link.js"></script>
<script src="ads-spec-agent-reasoning-card.js"></script>
<script src="ads-spec-show-thinking.js"></script>
```

```html
<ads-show-thinking type="thinking" fill hidden>
  <ads-agent-reasoning-card slot="agents" agent-name="Research agent" task-name="Gather Q3 pipeline data"
    summary="Read the CRM export and the forecast deck, then compared the two." source="Pipeline Q3.xlsx">
  </ads-agent-reasoning-card>
  <ads-show-thinking-source slot="sources" heading="Q3 forecast deck"
    description="Sales forecast, updated 2 October." link-label="Open forecast deck" href="https://example.com/forecast">
  </ads-show-thinking-source>
</ads-show-thinking>
```

Use one panel per thread and this one script for every reply — it's the only copy in the
library (`chat-messages` §1.12 points here). It:

- moves `thinking-open` to the reply that asked, so only one Show thinking button is selected
- docks the panel from 1280px and turns it into a drawer below that (§1.10)
- moves focus to the panel's close button on open, and back to the reply's Show thinking
  button on close — or to the prompt bar if that reply is gone

```js
const panel  = document.querySelector('ads-show-thinking');   // one panel per thread
const scrim  = document.querySelector('.st-scrim');           // shown only while it's a drawer
const behind = document.querySelectorAll('ads-header, .chat-app > :not(ads-show-thinking, .st-scrim)');
const docked = matchMedia('(min-width: 1280px)');             // Large and up

// Prototype grade: these reach into the kit's open shadow roots by class name (see below)
const closeButton    = () => panel.shadowRoot.querySelector('.st__close');
const thinkingButton = (msg) => msg.shadowRoot.querySelector('.cm__thinking');

// A split canvas takes the row, so the panel never docks beside it (canvas §1.12)
const canvasOpen = () => !!document.querySelector('ads-canvas[layout="split"]:not([hidden])');

function syncLayout() {
  const asDrawer = !docked.matches || canvasOpen();
  panel.toggleAttribute('no-handle', asDrawer);               // no resizing in the drawer
  const drawer = asDrawer && !panel.hidden;
  scrim.hidden = !drawer;
  behind.forEach((el) => { el.inert = drawer; });             // keeps Tab inside the drawer
}

function openPanel(msg) {
  // Only one reply owns the panel: clear the selected button on every other reply
  document.querySelectorAll('ads-chat-message[thinking-open]').forEach((m) => {
    if (m !== msg) m.removeAttribute('thinking-open');
  });
  // Replace the panel's slotted cards with this reply's reasoning and sources here
  msg.setAttribute('thinking-open', '');
  panel.hidden = false;
  syncLayout();
  closeButton().focus();
}

function closePanel() {
  const msg = document.querySelector('ads-chat-message[thinking-open]');
  panel.hidden = true;
  syncLayout();
  if (!msg) { document.querySelector('ads-prompt-bar')?.focusInput(); return; }
  msg.removeAttribute('thinking-open');   // this rebuilds the reply's shadow DOM…
  thinkingButton(msg).focus();            // …so look the button up after it
}

// Any reply's Show thinking button (chat-messages §1.12) asks to open or close
document.addEventListener('ads-chat-message-thinking', (e) =>
  e.detail.open ? openPanel(e.target) : closePanel());
// The close button only reports the click — the page hides the panel
panel.addEventListener('ads-show-thinking-close', closePanel);
scrim.addEventListener('click', closePanel);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !panel.hidden && (!docked.matches || canvasOpen())) closePanel();
});
docked.addEventListener('change', syncLayout);
syncLayout();
```

The script assumes the panel and an empty `<div class="st-scrim" hidden></div>` are
direct children of the app shell (`.chat-app`), beside the sidebar and the conversation
column (`chat-messages` §1.9). Adjust the selectors at the top to your markup.

> **Library exception — focus into kit internals.** The kit doesn't move focus, and the two
> targets live in open shadow roots: the close button is `.st__close` in
> `<ads-show-thinking>`, and the Show thinking button is `.cm__thinking` in
> `<ads-chat-message>`. The library allows reaching them by these documented class names.
> It's prototype grade: the names are kit internals, so re-check them after each kit update.
> Never return focus to "the message" — `<ads-chat-message>` isn't focusable.

Dark mode: every colour is a `--show-thinking-*` or `--canvas-reasoning-card-*` token that
flips with `data-theme` on any ancestor.

---

### 1.6 `<ads-show-thinking>` API

**`<ads-show-thinking>` attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `type` | `"thinking" \| "sources"` | `"thinking"` | Which accordion row is open. Choosing a row sets it |
| `heading` | string | `"Show thinking"` | The panel title. Also the panel region's accessible name |
| `subheader` | string | `"Agents used: N"` | The line above the reasoning cards. N counts the cards in the `agents` slot |
| `reasoning-label` | string | `"Reasoning"` | The first accordion row |
| `sources-label` | string | `"Sources"` | The second accordion row |
| `close-label` | string | `"Close panel"` | Accessible name of the close button |
| `no-handle` | boolean | absent | Removes the resize handle |
| `fill` | boolean | absent | The panel takes its container's height and the body scrolls. Use it when docked beside a chat |

**`<ads-show-thinking>` slots:**

| Slot | Description |
|---|---|
| `agents` | `<ads-agent-reasoning-card>` elements, shown while Reasoning is open. A card with no `palette` gets `palette="brand"` |
| `sources` | `<ads-show-thinking-source>` elements, shown while Sources is open |

**`<ads-show-thinking>` events** (bubble, composed):

| Event | Detail | Fires when |
|---|---|---|
| `ads-show-thinking-close` | — | The close button is activated. The page hides the panel |
| `ads-show-thinking-toggle` | `{ type }` | The closed accordion row is chosen |
| `ads-show-thinking-source-select` | `{ heading, href, item }` | A source card is activated (raised by `<ads-show-thinking-source>`) |
| `ads-show-thinking-resize` | `{ width }` | The handle changed the panel width |

CSS parts: `base`, `header`, `handle`. No methods — set `type` to open a row.

---

### 1.7 `<ads-show-thinking-source>` API

One source card in the Sources row: a title, an optional description, and a link.

**`<ads-show-thinking-source>` attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `heading` | string | `"Policy 001"` | The source title (16px / 600). Always set it |
| `description` | string | — | One or two lines about the source (14px) |
| `link-label` | string | `"Source link"` | The link text. Name the destination ("Open forecast deck") |
| `href` | string | — | Where the link goes. `http(s)` links open in a new tab. Without it the card is selectable, not a link |
| `active` | boolean | absent | Shows the hover look — use for the selected or highlighted source |

Clicking anywhere on the card fires `ads-show-thinking-source-select`. It needs
`ads-spec-text-link.js` for the link.

---

### 1.8 `<ads-agent-reasoning-card>` API

One agent's short rationale: a 24px avatar and the agent name, then — indented 32px — the
task name, a reasoning summary, and a source or document chip. It's read-only: the chip is a
label, not a control. It has no events.

**`<ads-agent-reasoning-card>` attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `agent-name` | string | `"Agent name"` | The agent's name (16px / 600) |
| `task-name` | string | `"Task name"` | What the agent did (16px) |
| `summary` | string | a placeholder sentence | How the agent reached its result: inputs, factors, trade-offs (14px). Always set it |
| `source` | string | `"Source or document name."` | The document named in the chip |
| `initial` | string | first letter of `agent-name` | The letter in the avatar |
| `palette` | `"neutral" \| "brand"` | `"neutral"` | Avatar disc colour. Inside `<ads-show-thinking>` it defaults to `brand` |
| `hide-agent-name` | boolean | absent | Hides the avatar and name row |
| `hide-task-name` | boolean | absent | Hides the task name |
| `hide-summary` | boolean | absent | Hides the reasoning summary |
| `hide-source` | boolean | absent | Hides the source chip |

CSS parts: `base`, `header`, `avatar`, `content`, `chip`. Each card is a group named
"agent name: task name" for screen readers.

> **Known issue — 12px avatar letter (Hub component).** The 24px avatar draws its letter at
> 12px, below the library's 14px minimum (`accessibility` §3). The letter is hidden from
> screen readers and the agent name sits beside it, so no information is lost. Use the card
> as it is; this is a Hub question.

---

### 1.9 Dimensions & Tokens

| Property | Value | Token |
|---|---|---|
| Width min / default / max | 320px / 400px / 480px | `--show-thinking-width-min` / `-default` / `-max` |
| Height min / max | 480px / 1080px — the body scrolls beyond max (or set `fill`) | `--show-thinking-height-min` / `-max` |
| Padding | 24px 24px 40px 24px | `--show-thinking-padding-top` / `-right` / `-bottom` / `-left` |
| Gaps | 8px / 12px / 24px | `--show-thinking-gap-s` / `-m` / `-l` |
| Corners | 0px | `--show-thinking-corners` |
| Source card padding | 8px | `--show-thinking-sources-padding` |
| Reasoning card indent | 32px | `--canvas-reasoning-card-padding-left` |

| Token | Light | Dark |
|---|---|---|
| `--show-thinking-background` | `#FFFFFF` | `#202020` |
| `--show-thinking-text-primary` | `#202020` | `#FFFFFF` |
| `--show-thinking-icon` | `#A100FF` | `#C2A3FF` |
| `--show-thinking-divider-color` | `#CFCFCF` | `#808080` |
| `--show-thinking-sources-background-hover` | `#E6DCFF` | `#460073` |
| `--show-thinking-sources-border-hover` | `#A100FF` | `#A100FF` |
| `--canvas-reasoning-card-document-chip-background` | `#F1F1EF` | `#202020` |

**Text:** heading 20px; accordion rows 18px; subheader 16px; source title 16px / 600;
descriptions and summaries 14px.

**Motion:** the chevron turns and the close button's fill changes over `--motion-fast-duration`;
none under `prefers-reduced-motion: reduce`.

> **Known issue — dark source hover border (Hub component).** In dark mode a hovered source
> card has a `#A100FF` border on a `#460073` fill — about 2.6:1, below the 3:1 non-text
> minimum. The fill change still shows the hover. Don't override it in a build; this is a
> Hub question.

---

### 1.10 Behaviour

- **Hidden by default.** The page shows the panel when the user activates the reply's Show
  Thinking button, and hides it on `ads-show-thinking-close`.
- **One row open.** Reasoning and Sources are exclusive. The open row's button is
  `aria-disabled` — choose the other row to switch.
- **Resize.** Drag the handle, or focus it and use the arrow keys (16px steps, 32px with
  Shift), Home (min) and End (max). Double-click resets to 400px.
- **Docked from 1280px (Large and up).** The panel sits on the right of the app row, beside
  the thread, with its resize handle. Set `fill` so it matches the row's height. **If a split
  canvas is open, open the panel as a drawer instead, at any width** — the chat (328px), the
  canvas (560px minimum) and a docked panel (400px) don't fit in one row below about 1900px
  (`canvas` §1.12).
- **Drawer below 1280px.** The same panel opens over the page from the right edge: no resize
  handle (`no-handle`), full width up to its 480px maximum, a scrim behind it, Escape or a
  scrim click closes it, and the rest of the page is `inert` while it's open. The §1.5
  script switches between the two; this CSS draws the drawer:

  ```css
  @media (max-width: 1279px) {
    ads-show-thinking {
      position: fixed;
      inset: 0 0 0 auto;              /* right edge, full height */
      z-index: 301;
      width: 100%;
      --show-thinking-width-min: 0;   /* fits any screen; still stops at 480px (width-max) */
    }
    .st-scrim {
      position: fixed;
      inset: 0;
      z-index: 300;
      background: var(--drawer-overlay-color);
    }
  }
  ```

  Both breakpoints are library defaults — the kit doesn't change layout by itself.

  > **Library exception — the panel is its own drawer.** Don't put `<ads-show-thinking>`
  > inside `<ads-drawer>`. The drawer adds a second header and close button, keeps a fixed
  > 400px width, and its focus trap can't see the buttons inside the panel's shadow root.
- **Content.** One card per agent; a short task name and a summary of a sentence or two —
  no raw model output or logs. Source cards link to the document; opening one never closes
  the panel.

---

### 1.11 Accessibility

The component provides:

```
□ Panel: role="region" named by `heading`; the title is an <h2>
□ Accordion rows: <h3> + <button aria-expanded aria-controls>
□ Close button: native <button> named by `close-label`
□ Resize handle: role="separator" with aria-valuemin / -max / -now, keyboard operable
□ Icons are aria-hidden; reasoning cards are named groups
□ ADS Focus Block on the close button, accordion rows, and handle
```

The page must:

```
□ On open, move focus to the panel's close button (.st__close in its shadow root — §1.5)
□ On close, return focus to the reply's Show thinking button (.cm__thinking in that reply's
  shadow root, looked up after thinking-open changes) — or to the prompt bar
  (focusInput()) if that reply is gone. Never to the message itself
□ Below 1280px: scrim, Escape closes, rest of the page inert while the drawer is open
□ Keep thinking-open on the reply in sync with the panel (chat-messages §1.12)
□ Check the heading order — the panel's title is always an <h2>; place the panel where an <h2> fits
□ Set a descriptive link-label on every source card
□ Don't live-announce every streamed step; announce once on completion ("Thinking complete") via role="status"
```

---

### 1.12 Constraints & Guardrails

| ✅ DO | ❌ DON'T |
|---|---|
| Use `<ads-show-thinking>` with `<ads-agent-reasoning-card>` and `<ads-show-thinking-source>` | Hand-build the panel, cards, or accordion |
| Load scrollbar, text link, and reasoning card scripts before the panel | Load only `ads-spec-show-thinking.js` — the body and links render blank |
| Keep the panel opt-in and hidden until asked for | Open reasoning automatically on every reply |
| Dock it from 1280px; make it a drawer below that (§1.10) | Squeeze a docked panel beside the thread on a tablet, or wrap it in `<ads-drawer>` |
| Set real `heading`, `summary` and `link-label` text | Ship the "Policy 001" or placeholder defaults |
| Keep summaries to a sentence or two | Paste raw chain-of-thought or logs |
| Put final citations in the `chat-messages` sources row | Use this panel as the only place a citation appears |
| Keep all corners square (the kit does) | Round the panel or the cards |
