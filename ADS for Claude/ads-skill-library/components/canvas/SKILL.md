---
name: canvas
description: "ADS Gen AI Canvas (`<ads-canvas>`, ads-spec-canvas.js): the collaborative workspace beside the chat where the user and the AI work on a document, form, dashboard or reasoning summary. Also covers its Format Settings bar (`<ads-format-settings>`), the Canvas Metric card (`<ads-metric>`), the general Toolbar (`<ads-toolbar>`), sizing, layouts, states, events, agent status, and accessibility. Use when building a Gen AI canvas, agent workspace, artefact panel, or an editing toolbar for one."
---

# ADS Canvas

This skill covers the Gen AI Canvas, `<ads-canvas>`, and the editing controls that go with
it. It depends on `foundation` — all token values, radius, spacing, motion, and
accessibility rules defined there apply here.

> Always run the **Pre-build Checklist** from `foundation` before finalising any Canvas
> instance.

**Use the kit component.** `<ads-canvas>` draws the container, header, icon actions,
Preview / Reasoning toggle, ⋮ menu, Format Settings bar, scrolling content area, loading
and empty states, and resize handle. Don't rebuild any of these by hand. You supply the
content.

---

## 1. Canvas

### 1.1 Overview

The Canvas is the workspace where the user and the AI work on a structured output — a
document, report, dashboard or case study. It opens beside the chat. The content is
slotted, so one Canvas can hold a text document, a form, a dashboard or a reasoning
summary.

### 1.2 Files to load

Load these from `kit/spec-components/`, in this order, before `ads-spec-canvas.js`. The
canvas renders each of them inside itself, and a missing one fails silently.

| File | What the canvas uses it for |
|---|---|
| `ads-spec-tooltip.js` | Tooltips on the header icons |
| `ads-spec-scrollbar.js` | The scrolling content area |
| `ads-spec-dropdown.js` | The ⋮ menu (and the heading menu in Format Settings) |
| `ads-spec-resize-handle.js` | The edge handle when `resizable` is set (`resize-handle`) |
| `ads-spec-skeleton.js` | The `loading` state (`progress` §3) |
| `ads-spec-format-settings.js` | The Format Settings bar (§2) |
| `ads-spec-canvas.js` | Defines `<ads-canvas>` |

Add the files for whatever you put in the content (for example `ads-spec-agent-reasoning-card.js`
for a reasoning summary, `ads-spec-button.js` for an Edit button).

```html
<script src="ads-spec-tooltip.js"></script>
<script src="ads-spec-scrollbar.js"></script>
<script src="ads-spec-dropdown.js"></script>
<script src="ads-spec-resize-handle.js"></script>
<script src="ads-spec-skeleton.js"></script>
<script src="ads-spec-format-settings.js"></script>
<script src="ads-spec-agent-reasoning-card.js"></script>
<script src="ads-spec-canvas.js"></script>

<ads-canvas output-name="Q3 forecast" preview-toggle resizable>
  <article>
    <h2>Q3 forecast</h2>
    <p>Revenue is on track to grow 6% against Q2…</p>
  </article>
  <div slot="reasoning">
    <ads-agent-reasoning-card agent-name="Finance agent" task-name="Built the forecast"
      summary="Used Q1–Q2 actuals and the pipeline report." source="Pipeline Q3.xlsx"></ads-agent-reasoning-card>
  </div>
</ads-canvas>

<script>
  const canvas = document.querySelector('ads-canvas');
  canvas.addEventListener('ads-canvas-close', () => canvas.hidden = true);   // and return focus — §1.10
  canvas.addEventListener('ads-canvas-action', (e) => {
    if (e.detail.action === 'previous') { /* show the previous version */ }
  });
</script>
```

### 1.3 When to use

| Situation | Rationale |
|---|---|
| The agent produces an artefact (report, dashboard, document) | The artefact needs more room than a chat message |
| Users edit or format the output | Editing and Format Settings live beside the content |
| Users need to see why the AI produced a result | The Reasoning view sits one toggle away from the output |
| A long-running agent task | Agent status shows progress and lets the user pause or stop (§1.9) |

### 1.4 When not to use

- **Short answers** — keep them in the chat (`chat-messages`).
- **Standalone dashboards with no agent** — build a page with `datavis` and `card`.
- **Reasoning only, beside the chat** — use the Show Thinking panel (`show-thinking`).

### 1.5 Anatomy

```
  ┌──────────────────────────────────────────────────────────────┐
  │ ① Output name   ② Preview | Reasoning   ③ actions  ④ ↶ ↷ ⋮ ✕ │
  │ ⑤ Format Settings bar (optional)                              │
◀▶│                                                              │
⑧ │ ⑥ Content — document · form · dashboard · reasoning summary   │
  │   (scrolls inside; centred, up to 820px wide)                 │
  │                                                     ⑦ ⋮ menu  │
  └──────────────────────────────────────────────────────────────┘
```

| Part | Notes |
|---|---|
| ① Output name | `output-name`. Heading/3XS, truncates at 220px with an ellipsis |
| ② Preview / Reasoning toggle | `preview-toggle`. Switches between the default slot and the `reasoning` slot |
| ③ Header actions | `header-actions` slot — extra controls such as an Edit button |
| ④ Icon actions | `actions`. 48×48 icon buttons with tooltips; a 2px brand underline on hover, while selected and on focus |
| ⑤ Format Settings | `show-format-settings`, or automatic in `state="editing"`. Hidden in the Reasoning view |
| ⑥ Content | Default slot (Preview), `reasoning` slot, or the loading / empty state |
| ⑦ ⋮ menu | Expand, Format Settings, Download, Share — `menu-items` |
| ⑧ Handle | `resizable`. An `<ads-resize-handle>` on the left edge |

### 1.6 Props / API

**Attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `output-name` | string | `"Output name"` | Title in the header. Truncates at 220px |
| `actions` | space-separated list | `"previous next menu close"` | Header icon actions, drawn in this order: `previous` `next` `download` `menu` `custom` `close` |
| `custom-action-label` | string | `"More"` | Accessible name and tooltip of the `custom` action |
| `preview-toggle` | boolean (presence) | absent | Shows the Preview / Reasoning toggle |
| `mode` | `"preview"` \| `"reasoning"` | `"preview"` | Which view shows. The Reasoning view needs content in the `reasoning` slot |
| `preview-label` | string | `"Preview"` | Toggle text |
| `reasoning-label` | string | `"Reasoning"` | Toggle text |
| `show-format-settings` | boolean (presence) | absent | Shows the Format Settings bar under the header |
| `menu-items` | space-separated list | all four | Items in the ⋮ menu: `expand` `format-settings` `download` `share` |
| `menu-open` | boolean (presence) | absent | Holds the ⋮ menu open — for specimens and documentation |
| `show-scrollbar` | `"auto"` \| `"hidden"` | `"auto"` | `hidden` drops the ADS scrollbar, for embedded use |
| `layout` | `"split"` \| `"full"` \| `"embedded"` | `"split"` | `split`: an 800×832 card beside the chat. `full`: fills its container, no maximum. `embedded`: fills its container, no shadow, 1px border |
| `state` | `"default"` \| `"editing"` \| `"loading"` \| `"empty"` | `"default"` | `editing` makes each top-level child of the default slot editable and shows Format Settings. `loading` shows skeletons. `empty` shows the `empty` slot |
| `resizable` | boolean (presence) | absent | Shows the edge handle. Dragging changes the width between 560 and 1040px |
| `expanded` | boolean (presence) | absent | The canvas fills its container. Set by the Expand menu item |
| `label` | string | the output name | `aria-label` of the canvas region |

**Slots:**

| Slot | Description |
|---|---|
| *(default)* | The Preview — a text document, form or data visualisation. Any block content works |
| `reasoning` | The Reasoning view, for example a stack of `<ads-agent-reasoning-card>` elements. Shown when `mode="reasoning"` |
| `header-actions` | Extra controls in the header, before the icon actions — for example an Edit button |
| `empty` | Shown when `state="empty"`. Defaults to "Nothing here yet." |
| `custom-action` | The 24px `<svg>` icon of the `custom` header action |

**Events** (all `bubbles: true, composed: true`):

| Event | Detail | Fires when |
|---|---|---|
| `ads-canvas-action` | `{ action }` — `previous`, `next`, `download`, `menu` or `custom` | A header icon is clicked, or the ⋮ menu opens |
| `ads-canvas-close` | `{}` | The close icon is clicked. Hide or remove the canvas yourself |
| `ads-canvas-mode-change` | `{ mode }` | The user switches between Preview and Reasoning |
| `ads-canvas-menu-select` | `{ value }` — `expand`, `format-settings`, `download` or `share` | A ⋮ menu item is chosen. Cancelable: call `preventDefault()` to stop the built-in Expand or Format Settings action |
| `ads-canvas-expand-change` | `{ expanded }` | Expand or Collapse is chosen |
| `ads-canvas-resize` | `{ width }` | The handle is dragged, keyed or double-clicked (reset) |
| `ads-canvas-format` | `{ command, value? }` | In `state="editing"`, before a Format Settings choice is applied to the selection. Cancelable: call `preventDefault()` and apply it with your own editor |

Download and Share do nothing on their own — handle them in `ads-canvas-menu-select`.

**Methods:** `openMenu()`, `closeMenu()`, `toggleMenu()` — the ⋮ menu.

### 1.7 Sizing and tokens

The component applies these. Override them only through the tokens, never by editing the
kit.

| Property | Value | Token |
|---|---|---|
| Background | White light · Neutral 500 (#202020) dark | `--canvas-container-general-background` |
| Text | Body primary | `--canvas-container-text-standard` |
| Corners | Square | `--canvas-container-general-corners` |
| Width | 800px default · min 560 · max 1040 | `--canvas-container-general-min-width`, `-max-width` |
| Height | 832px default · min 480 · max 1080 | `--canvas-container-general-min-height`, `-max-height` |
| Padding | 24 / 24 / 40 / 24 | `--canvas-container-padding-*` |
| Header → Format Settings | 16px | `--canvas-container-gap-sm` |
| Header → content | 40px | `--canvas-container-gap-xl` |
| Elevation | Shadow MD (`embedded`: none, 1px border) | `--global-shadows-md-*` |
| Header icons | 48×48, 24px icon, brand underline | `--canvas-container-nav-icons-*` |
| Toggle | 32px items, 1px border | `--canvas-container-toggle-*` |
| ⋮ menu | 240px wide, 48px rows | `--canvas-container-header-dropdown-*` |

Between content blocks you add, use `--canvas-container-gap-lg` (32px).

**Form fields** inside the canvas are capped at **560px** `max-width`, even when the
canvas is wider. Fields follow `text-field`, `select`, `text-area`, and `form-rules`.
This is a library rule — set it in your content's CSS.

### 1.8 Content inside the canvas

| Content | Use | Canvas rule |
|---|---|---|
| KPI or metric cards | `datavis` §8.1 MetricCard | See the `<ads-metric>` discrepancy (§3) |
| Charts | `datavis` | Accent `--global-icon-color-brand`; grid lines `--global-border-color-200` light / `--global-border-color-300` dark |
| Reasoning summary | `<ads-agent-reasoning-card>` in the `reasoning` slot | Read-only. One card per agent step |
| Card actions | `card` §1.13 | No Brand Primary in any canvas card |
| Buttons (header actions, content) | `buttons` | No Brand Primary inside the canvas — the screen's one Primary belongs to the page or Prompt Bar |
| Dividers | `divider` | — |

### 1.9 Agent status (hand-built)

The kit has no agent-status part. When a long-running agent works in the canvas, build
this at the top of your content: a 16px status dot, status text, and an optional
stop / pause button. This is a library pattern, not a Hub component.

| Part | Light | Dark |
|---|---|---|
| Primary text | `--global-text-body-color-primary` | same token |
| Secondary text | `--global-text-body-color-tertiary` | same token |
| Working dot — inner / outer | `--color-success-200` / `--color-success-100` | `--color-success-100` / `--color-success-300` |
| Needs attention — inner / outer | `--color-warning-200` / `--color-warning-100` | `--color-warning-100` / `--color-warning-300` |
| Paused — inner / outer | `--color-critical-300` / `--color-critical-100` | `--color-critical-100` / `--color-critical-300` |
| Stop / pause button | `buttons` Destructive Secondary, SM | same (dark tokens come from the button) |

```html
<div class="agent-status" role="status">
  <span class="agent-status__dot agent-status__dot--working" aria-hidden="true"></span>
  <span>Working — analysing 3 sources</span>
  <ads-button palette="destructive" variant="secondary" size="sm" label="Stop agent"></ads-button>
</div>
```

- Status dots use status primitives because no semantic two-tone status token exists.
- The dot is supplementary — the status text always carries the meaning (`accessibility` §2.2).
- Status text updates through the polite `role="status"` region. Needs attention may use
  `role="alert"` once, when the agent is blocked on the user.
- Label the button with the verb ("Stop agent", "Pause"). If stopping discards work,
  confirm in a `modal` (Destructive Primary there).

### 1.10 Behaviour

- **Opening** — the canvas opens beside the chat when the agent produces an artefact. The
  canvas doesn't manage focus itself, so move focus into it: to the first heading in your
  content (give it `tabindex="-1"`), or to the header's close button,
  `canvas.shadowRoot.querySelector('.cv__nav-btn[data-action="close"]')`.
- **Focus on close** — return focus to the control that opened the canvas, if the user opened
  it with one. Otherwise return it to the prompt bar (`focusInput()`). Never to "the
  message" — `<ads-chat-message>` isn't focusable.

  ```js
  let openedFrom = null;   // the button the user pressed to open the canvas, if any
  canvas.addEventListener('ads-canvas-close', () => {
    canvas.hidden = true;
    if (openedFrom?.isConnected) openedFrom.focus();
    else document.querySelector('ads-prompt-bar').focusInput();
    openedFrom = null;
  });
  ```

  > **Library exception — focus into kit internals.** The close button lives in the
  > canvas's open shadow root. Reaching it by its documented class name
  > (`.cv__nav-btn[data-action="close"]`) is allowed but prototype grade: re-check the name
  > after each kit update.
- **Close** — the close icon only fires `ads-canvas-close`. Your page hides or removes it.
- **Resize** — with `resizable`, drag the handle on the left edge (dragging left widens),
  or focus it and use Left / Right arrows (8px per press). Double-click resets the width.
  The canvas clamps itself to 560–1040px and fires `ads-canvas-resize`.
- **Expand** — the ⋮ menu's Expand fills the container and turns into Collapse.
- **Editing** — `state="editing"` makes each top-level child of the default slot
  editable. Add `contenteditable="false"` to any child that must stay read-only. Format
  Settings choices apply to the selection unless you cancel `ads-canvas-format`.
- **Scrolling** — content scrolls inside the canvas; the header stays put.
- **Print** — the canvas flows across pages and hides its header controls.
- **Motion** — colour changes only. Width changes are not animated.

### 1.11 Accessibility

What the component does:

- The canvas is a `role="region"` named by `label` or the output name.
- Header icons are real buttons in tab order, each with an `aria-label` and a tooltip.
  The ⋮ button has `aria-haspopup="menu"` and `aria-expanded`.
- The Preview / Reasoning toggle is a labelled group of `aria-pressed` buttons.
- The ⋮ menu is `<ads-dropdown>`: Up / Down, Enter, Escape.
- Keyboard focus shows the ADS Focus Block ring.

What you do:

- Give the content a real heading structure — the output name in the header is not a
  heading element.
- Give charts text alternatives per `datavis` and `accessibility` §1.3.
- Give the `custom` action a `custom-action-label`.
- Move focus into the canvas when it opens, and back to the opening control or the prompt
  bar when it closes (§1.10).

> **Known issue — handle name and link prompt.** The canvas passes
> `aria-label="Resize canvas"` to its `<ads-resize-handle>`, but the handle's separator
> always announces "Resize panel" (`resize-handle` §8), so the canvas name never reaches
> screen readers. In `state="editing"`, the Hyperlink control asks for the address with
> the browser's `window.prompt`, not an ADS dialog. Cancel `ads-canvas-format` for
> `createLink` and show a `modal` if the build needs a proper link dialog. Note both in
> the build summary when they apply.

### 1.12 Responsive

| Breakpoint | Behaviour |
|---|---|
| Large and up (≥ 1280px) | Side by side with the chat (`layout="split"`); handle available. Below 1600px the sidebar collapses to its rail while the canvas is open (see below) |
| Medium (720–1279px) | Canvas replaces the chat view, or takes the full width beside a collapsed `genai-sidebar` (`layout="full"`); no handle |
| Small (< 720px) | Full-screen view (`layout="full"`); the close action returns to the chat; form fields go full width |

The component itself only narrows the ⋮ menu below 768px. The breakpoint behaviour above
is a library default — set the attributes from your page.

**Sharing the row with the chat and the sidebar.** A split canvas shares one row with the
`genai-sidebar` and the conversation column (`chat-messages` §1.9). While it's open:

- **Below 1600px, collapse the sidebar to its 64px icon rail** (`collapsed`). When the canvas
  closes, put the sidebar back the way the user had it.
- **The chat column never gets narrower than 328px** (`--chat-messages-min-width`):
  `flex: 1 1 328px`.
- **The canvas keeps its own width** (`flex: 0 0 auto`), with its maximum capped so the chat
  keeps its 328px. The resize handle reads the computed maximum, so dragging stops there too.
- **Show thinking opens as a drawer** while the canvas is open, at any width — it never
  docks into the same row (`show-thinking` §1.10).

```css
.chat-main { flex: 1; min-width: 0; display: flex; }   /* the row beside the sidebar */
.chat-column {                                          /* the conversation */
  flex: 1 1 var(--chat-messages-min-width);
  min-width: var(--chat-messages-min-width);
}
.chat-main > ads-canvas[layout="split"] {
  flex: 0 0 auto;
  max-width: min(var(--canvas-container-general-max-width),
                 calc(100% - var(--chat-messages-min-width)));
}
```

`genai-sidebar` §1.11 states the same rule from the sidebar's side.

> **Known issue — 560px minimum width on small screens (Hub component).** `layout="full"`
> and `layout="embedded"` set the width to 100% but keep the 560px
> `--canvas-container-general-min-width`, so on a phone the canvas overflows and the page
> scrolls sideways. Below 720px, drop the minimum in page CSS:
>
> ```css
> @media (max-width: 719px) {
>   ads-canvas { --canvas-container-general-min-width: 0; }
> }
> ```

---

## 2. Format Settings

### 2.1 Overview

`<ads-format-settings>` is the light text toolbar above a Canvas document: a heading
selector, Bold, Italic, List and Hyperlink, and a Suggest edits toggle, separated by 1px
dividers.

Inside `<ads-canvas>` you don't add it yourself — set `show-format-settings` or
`state="editing"` and the canvas renders and wires it. Use it on its own only above
another editable surface.

**The bar only reports what the user chose — it doesn't edit text.** On its own, your page
applies the formatting when it hears the events. Inside the canvas, the canvas applies it
(§1.10), except Suggest edits, which you always handle.

Load `ads-spec-tooltip.js`, `ads-spec-scrollbar.js` and `ads-spec-dropdown.js`, then
`ads-spec-format-settings.js`.

```html
<ads-format-settings heading="Heading 2" bold></ads-format-settings>

<script>
  const bar = document.querySelector('ads-format-settings');
  bar.addEventListener('ads-format-toggle', (e) => {
    // e.detail.format is "bold", "italic", "list" or "link"; e.detail.active is the new state
  });
  bar.addEventListener('ads-format-suggest-change', (e) => {
    // turn suggestion mode on or off
  });
</script>
```

### 2.2 Props / API

**Attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `heading` | string | `"Heading 1"` | Label on the heading selector — the current block style |
| `headings` | comma-separated list | `"Heading 1,Heading 2,Heading 3,Paragraph"` | Choices in the heading menu. Inside the canvas, keep the defaults — it only maps these four |
| `bold` | boolean (presence) | absent | Bold is on |
| `italic` | boolean (presence) | absent | Italic is on |
| `list` | boolean (presence) | absent | List is on |
| `link` | boolean (presence) | absent | Hyperlink is on |
| `suggesting` | boolean (presence) | absent | Suggest edits is on; its icon switches to the filled form |
| `disabled` | boolean (presence) | absent | Every control is inert (a Hub addition — Figma has no disabled state) |
| `label` | string | `"Format settings"` | `aria-label` of the toolbar |

**Events** (all `bubbles: true, composed: true`):

| Event | Detail | Fires when |
|---|---|---|
| `ads-format-heading-change` | `{ value }` | A heading style is chosen |
| `ads-format-toggle` | `{ format, active }` — `format` is `bold`, `italic`, `list` or `link` | A format icon is clicked. Cancelable: the bar flips the attribute afterwards unless you call `preventDefault()` |
| `ads-format-suggest-change` | `{ active }` | Suggest edits is clicked. Cancelable, as above |

**Slots:** none.

### 2.3 States, tokens and keyboard

| State | Look |
|---|---|
| Rested | Icon in `--canvas-format-settings-icons-background-icon` |
| Hover | Icon in `--canvas-format-settings-icons-background-hover` (Brand 400), with the label tooltip |
| Selected | Same colour as hover, filled icon where one exists, `aria-pressed="true"` |
| Focus | Focus Block ring |

Bar: `--canvas-format-settings-background`, `-border-color`, `-border-width`, `-corners`
(square), `-padding` (8px), `-gap` (24px), `-divider`; 20px icons
(`--canvas-format-settings-icons-size`).

Keyboard: the bar is one tab stop (`role="toolbar"`). Left / Right, Home and End move
between controls; Enter or Space activates. The heading menu takes Up / Down, Enter and
Escape.

---

## 3. Canvas Metric card

`<ads-metric>` (`ads-spec-metric.js`, no other files needed) is the Figma "Canvas /
Metric" card: a bordered, centred card with a label, a value and an optional trend arrow.
Four sit in a row above the charts in the canvas's data-visualisation content.

**`<ads-metric>` attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `label` | string | `"Metric"` | The label above the value |
| `value` | string | `"0"` | The figure, for example `"16%"` |
| `suffix` | string | none | A quieter unit after the value, for example `"/ 10"` |
| `trend` | `"up"` \| `"down"` \| `"none"` | `"none"` | Arrow before the value: up is green, down is red |

**Slot:** default — supporting content under the value, such as a comparison line.
**Events:** none.

```html
<ads-metric label="Engagement" value="7.4" suffix="/ 10" trend="up">
  <p>Up 0.3 from last quarter</p>
</ads-metric>
```

> **Known discrepancy — capital labels.** `<ads-metric>` sets its label in capitals
> (`text-transform: uppercase`, eyebrow type). The library's sentence-case rule
> (`foundation` §2) and the MetricCard rules (`datavis` §8.1) say labels are never ALL
> CAPS. **Build KPI cards per `datavis` §8.1 instead**, including inside the canvas. Use
> `<ads-metric>` only when matching the Figma Canvas specimen exactly, and note the
> discrepancy in the build summary.

---

## 4. Toolbar

`<ads-toolbar>` (`ads-spec-toolbar.js`) is a general rich-text or action toolbar of icon
buttons. `<ads-canvas>` doesn't use it — the canvas uses Format Settings (§2). Use the
Toolbar for an editing surface that needs actions Format Settings doesn't have (alignment,
underline, numbered lists, undo / redo).

```html
<script src="ads-spec-toolbar.js"></script>

<ads-toolbar label="Text formatting">
  <ads-toolbar-group>
    <ads-toolbar-item icon="format_bold" label="Bold"></ads-toolbar-item>
    <ads-toolbar-item icon="format_italic" label="Italic" active></ads-toolbar-item>
  </ads-toolbar-group>
  <ads-toolbar-group>
    <ads-toolbar-item icon="insert_link" label="Insert link"></ads-toolbar-item>
  </ads-toolbar-group>
</ads-toolbar>
```

| Element | Role |
|---|---|
| `<ads-toolbar>` | The container, `role="toolbar"`. Adds a separator between neighbouring groups for you |
| `<ads-toolbar-group>` | A row of related items |
| `<ads-toolbar-item>` | A 32px icon button with a tooltip |
| `<ads-toolbar-separator>` | A 1px divider. Added automatically between groups; you can also place one yourself |

**`<ads-toolbar>` attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `label` | string | `"Toolbar"` | `aria-label` of the toolbar |
| `size` | `"sm"` \| `"md"` | `"md"` | `sm` has tighter padding. Items stay 32px |

**`<ads-toolbar-item>` attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `icon` | string | — | Required. One of: `undo`, `redo`, `format_bold`, `format_italic`, `format_underlined`, `format_strikethrough`, `code`, `format_align_left`, `format_align_center`, `format_align_right`, `format_align_justify`, `format_list_bulleted`, `format_list_numbered`, `format_quote`, `format_indent_decrease`, `format_indent_increase`, `insert_link`, `format_size`, `format_color_text`, `palette`, `highlight`, `delete`, `horizontal_rule` |
| `label` | string | — | Tooltip text and `aria-label`. Always set it |
| `active` | boolean (presence) | absent | Pressed state: brand purple icon, `aria-pressed="true"` |
| `disabled` | boolean (presence) | absent | Not clickable; dimmed |

**Events:**

| Event | Detail | Fires when |
|---|---|---|
| `ads-toolbar-action` | `{ icon, label }` | An item is clicked. The toolbar doesn't toggle `active` — set it yourself |

**Slots:** `<ads-toolbar>` and `<ads-toolbar-group>` take their children in the default slot.
Tokens: `--toolbar-*` (square corners throughout).

> **Known issue — keyboard.** Every toolbar item is its own tab stop: there is no arrow-key
> movement inside `role="toolbar"`, and item tooltips appear on mouse hover only, not on
> focus. Format Settings (§2) handles both correctly — prefer it where its controls are
> enough.

---

## 5. Constraints and guardrails

| ✅ DO | ❌ DON'T |
|---|---|
| Use `<ads-canvas>` and load all its dependencies first | Rebuild the canvas header, menu, toggle or handle by hand |
| Handle `ads-canvas-close`, Download and Share in your page | Expect the canvas to hide itself or download anything |
| Build KPI cards per `datavis` §8.1 | Use `<ads-metric>` in a build without noting its capital labels |
| Cap form fields at 560px | Stretch fields across a 1040px canvas |
| Use Destructive Secondary SM for stop / pause | Hand-roll a "disruptive" button or use Brand Primary |
| Pair every status dot with status text | Signal agent state by colour alone |
| Keep square corners on everything you add | Round chips, cards or controls inside the canvas |
| Defer charts, cards, dropdowns and buttons to their skills | Restate their specs here |
