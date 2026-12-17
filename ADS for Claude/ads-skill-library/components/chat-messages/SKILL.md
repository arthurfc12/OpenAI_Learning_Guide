---
name: chat-messages
description: "ADS Chat Messages: the conversation thread for Gen AI interfaces, built with the kit's ads-chat-message (user and AI messages), ads-message-avatar, ads-file-card, ads-code-snippet / ads-code-tab for code in replies, ads-amethyst-logo, and the lower-level ads-bubble / ads-bubble-group. Covers agent chip, sources, Show Thinking button, typing indicator, system messages, and accessibility. Use when building a chat UI, conversation thread, AI reply, or agent response surface."
---

# ADS Chat Messages

This skill covers the ADS Chat Messages pattern: the thread of user (input) and AI (output)
messages. Build it with the kit's `<ads-chat-message>` component. It depends on
`foundation` — all token values, spacing, radius, motion, and accessibility rules defined
there apply here.

> Always run the **Pre-build Checklist** from `foundation` before finalising any
> Chat Messages instance.

Related: the composer below the thread is `prompt-bar`; the per-reply toolbar is
`message-actions`; the reasoning panel is `show-thinking`; the header user avatar
(`ads-avatar`) is documented in `header` §1.8.

---

## 1. Chat Messages

### 1.1 Overview

A chat message shows either the user's prompt or the AI's reply. One component covers both:

- **Input message (user)** — `<ads-chat-message type="input">`. The prompt, plus optional file attachments.
- **Output message (AI / agent)** — `<ads-chat-message type="output">`. The reply, plus an optional agent chip, avatar, Show Thinking button, sources, and the `message-actions` toolbar.

**Kit components used in a thread:**

| File | Tags | Use for |
|---|---|---|
| `ads-spec-chat-message.js` | `<ads-chat-message>`, `<ads-message-avatar>`, `<ads-file-card>` | Every user and AI message, its avatar, and file attachments (§1.5–§1.8) |
| `ads-spec-code-snippet.js` | `<ads-code-snippet>`, `<ads-code-tab>` | Code inside an AI reply (§1.13) |
| `ads-spec-amethyst-logo.js` | `<ads-amethyst-logo>` | The Amethyst logo on an Amethyst-powered chat surface (§1.7) |
| `ads-spec-bubble.js` | `<ads-bubble>`, `<ads-bubble-group>` | Lower-level message surface: system hints and human-to-human chat (§1.15) |
| `ads-spec-message-actions.js` | `<ads-message-actions>` | The reply toolbar — see `message-actions` |

Use `<ads-chat-message>` for every message in a Gen AI thread. Don't rebuild a message
with `<ads-bubble>` or hand-built HTML (`core/design/SKILL.md` §2b).

ADS Hub pages: `Components/Bubble.html` and the Gen AI chat message page (Hub only — not
shipped with this plugin).

---

### 1.2 When to Use

| Situation | Rationale |
|---|---|
| Conversational interface | Users send prompts and receive contextual replies in real time |
| Historical context matters | The visible history helps users (and the model) build on earlier turns |
| Iterative refinement | Users adjust a request based on the previous answer |
| Rich output | The reply contains formatted text, tables, code, or citations |

---

### 1.3 When Not to Use

- **Single request / response with no context** (command entry) — show the result inline instead.
- **System alerts, logs, or notifications without a clear sender** — use `alert` or `toast`.
- **Plain body copy** — never wrap page paragraphs in messages or bubbles.
- **Long-form data** — use `table` or `contained-list` inside the reply, not a message per row.

---

### 1.4 Anatomy

```
Output message (AI) — <ads-chat-message type="output">
               [① Agent chip — slot="agent"]                 ← show-agent
[② Avatar 40]  [③ Show Thinking ›]                           ← on by default; hide-thinking
               [④ Response — default slot]
               ─────────────────────────────
               [⑤ Sources — slot="sources"]                  ← show-sources
               ─────────────────────────────
               [⑥ Message actions — slot="actions"]          ← on by default; hide-actions

Input message (user) — <ads-chat-message type="input">
[② Avatar 40]  [⑦ Prompt — default slot, neutral fill]
               [⑧ File cards — slot="attachment"]
```

| # | Part | Required | Notes |
|---|---|---|---|
| 1 | Agent chip | Conditional | Only when a named agent or skill is active (§1.10). Hand-built — the kit has no agent chip component |
| 2 | Avatar | Optional | `show-avatar`; drawn by the component as `<ads-message-avatar>` (§1.7) |
| 3 | Show Thinking button | Default on (output) | Opens the `show-thinking` panel (§1.12) |
| 4 | Response | Yes | Any block content: paragraphs, lists, `table`, `<ads-code-snippet>` |
| 5 | Sources | Conditional | Only when the reply has citations (§1.11). The component draws the dividers |
| 6 | Message actions | Default on (output) | Falls back to a default `<ads-message-actions>` when nothing is slotted. That default sits in the message's shadow DOM, so page CSS and `querySelector` can't reach it — slot your own to wire events (§1.6) |
| 7 | Prompt | Yes | The user's text. `background="neutral"` (default) or `"transparent"` |
| 8 | File cards | Conditional | `<ads-file-card>` elements (§1.8). Input messages only |

---

### 1.5 Setup

Load the component file plus the files it renders inside itself. The order matters: the
dropdown embeds the scrollbar.

```html
<link rel="stylesheet" href="spec-tokens.css" />
<script src="ads-spec-chat-message.js"></script>
<!-- the message actions toolbar, and the file card's close button -->
<script src="ads-spec-scrollbar.js"></script>
<script src="ads-spec-dropdown.js"></script>
<script src="ads-spec-tooltip.js"></script>
<script src="ads-spec-message-actions.js"></script>
<script src="ads-spec-close-button.js"></script>
<!-- only when a reply contains code -->
<script src="ads-spec-code-snippet.js"></script>
```

```html
<div class="chat-thread" role="log" aria-live="polite" aria-label="Conversation">
  <ads-chat-message type="input">
    <p>Summarise the Q3 report.</p>
    <ads-file-card slot="attachment" title-text="Q3-report.pdf" description="PDF, 2.4 MB" hide-close></ads-file-card>
  </ads-chat-message>

  <ads-chat-message type="output" show-avatar show-agent thinking-label="Show thinking" label="Research agent reply">
    <span slot="agent" class="agent-chip">Using Research agent</span>
    <p>Here is the summary you requested…</p>
  </ads-chat-message>
</div>
```

The thread wrapper is page CSS (§1.9). Dark mode: add `data-theme="dark"` to any ancestor —
every `--chat-messages-*` token re-resolves.

---

### 1.6 `<ads-chat-message>` API

**`<ads-chat-message>` attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `type` | `"output" \| "input"` | `"output"` | `output` is the AI's reply; `input` is the user's prompt |
| `background` | `"neutral" \| "transparent"` | `"neutral"` | Input only. `neutral` draws the prompt on the surface fill (`--chat-messages-input-background-neutral`) |
| `show-avatar` | boolean | absent | Shows a 40px `<ads-message-avatar>` before the content |
| `avatar-type` | string | output `"generic-brand-gradient"`, input `"input"` | The avatar type — see §1.7 |
| `avatar-letter` | string | `"W"` | The letter on an `agent-*` avatar |
| `avatar-src` | string | — | The portrait for an `input` avatar |
| `show-agent` | boolean | absent | Output only. Shows the `agent` slot above the message |
| `show-sources` | boolean | absent | Output only. Shows the `sources` slot between two dividers |
| `hide-thinking` | boolean | absent | Output only. Hides the Show Thinking button |
| `hide-actions` | boolean | absent | Output only. Hides the message actions |
| `thinking-label` | string | `"Show Thinking"` | The Show Thinking button text. Set `"Show thinking"` — see the content rules (§1.17) |
| `thinking-open` | boolean | absent | The Show Thinking button's selected state. Set it while the panel is open |
| `label` | string | `"Assistant message"` / `"Your message"` | Accessible name of the message group |

**`<ads-chat-message>` slots:**

| Slot | Description |
|---|---|
| (default) | The response or prompt: text, or any block content |
| `attachment` | One or more `<ads-file-card>` under the text |
| `agent` | An agent chip above the message, lined up with the content when the avatar shows (§1.10) |
| `sources` | The sources row (§1.11). The component draws the dividers above and below it |
| `actions` | The message actions. Falls back to `<ads-message-actions>` when nothing is slotted |

The fallback toolbar lives inside the message's shadow DOM. Its events still bubble out, but
page CSS and `querySelector` can't reach the toolbar itself — so you can't set `liked` on it
or style it. To wire feedback, copy, and regenerate per reply, slot your own:
`<ads-message-actions slot="actions"></ads-message-actions>` (see `message-actions` §1.11).

**`<ads-chat-message>` events** (bubble, composed):

| Event | Detail | Fires when |
|---|---|---|
| `ads-chat-message-thinking` | `{ open }` — the state the button asks for | The Show Thinking button is activated. The page opens or closes the panel and sets `thinking-open` |

Spacing inside the message comes from tokens: `--chat-messages-pattern-container-gap` (8px,
agent chip → row), `--chat-messages-container-gap` (16px, avatar → content),
`--chat-messages-content-gap` (24px, response → sources → actions). Width runs from
`--chat-messages-min-width` (328px) to `--chat-messages-max-width` (768px). Message text is
Body / MD (16px). Text slots grow with their content — never fix their height.

---

### 1.7 Avatars — `<ads-message-avatar>` and `<ads-amethyst-logo>`

`<ads-chat-message show-avatar>` draws the avatar itself. Use `<ads-message-avatar>` on its
own only when you need an avatar outside a message (for example a sidebar row).

**`<ads-message-avatar>` attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `type` | `"generic-brand-gradient" \| "generic-neutral" \| "generic-brand-solid" \| "amethyst" \| "input" \| "agent-brand-gradient" \| "agent-brand-solid" \| "agent-neutral"` | `"generic-brand-gradient"` | Generic types carry the sparkle; agent types carry a letter; `amethyst` is the Amethyst logomark; `input` is the user's portrait |
| `size` | `"xs" \| "sm" \| "md" \| "lg"` | `"md"` | 24 / 32 / 40 / 48px. Messages always use `md` |
| `letter` | string | `"W"` | The letter on an `agent-*` type |
| `src` | string | — | The portrait for the `input` type. Without it a person glyph is drawn |
| `label` | string | `"Assistant"` / `"You"` | Accessible name. `label=""` makes the avatar decorative |

| Avatar | Type | Fill (light / dark) |
|---|---|---|
| Generic AI | `generic-brand-gradient` (default) | `--chat-messages-avatar-background-generic-gradient` `#7500C0` + white sparkle |
| Named agent | `agent-brand-gradient`, `agent-brand-solid`, `agent-neutral` | Brand gradient, brand solid, or neutral disc + a 600-weight letter |
| Amethyst product | `amethyst` | The Amethyst logomark image |
| User | `input` | Photo, or a person glyph on a neutral disc |

- Avatars are the **only** circular element in a thread; everything else is square.
- The generic AI avatar uses the sparkle — never the Accenture logomark, which is for brand
  and navigation surfaces only.
- Agent letters are 16px at `md` and 14px at `sm`. Don't use `xs` with a letter — its
  letter is 12px, below the 14px minimum (`accessibility` §3).
- Use `amethyst` (and `<ads-amethyst-logo>`) only on surfaces powered by Amethyst.

**`<ads-amethyst-logo>`** — the Amethyst product logo, for the chat header or a first-touch
welcome screen of an Amethyst-powered product. Load `ads-spec-amethyst-logo.js`.

**`<ads-amethyst-logo>` attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `type` | `"logomark" \| "wordmark"` | `"logomark"` | `logomark` is the gem only, for tight spaces (chat headers, launchers). `wordmark` adds "Amethyst" text, for first-touch screens |
| `color` | `"default" \| "black" \| "white"` | `"default"` | `default` on light backgrounds; `white` on dark, brand or gradient backgrounds; `black` when colour isn't available. `wordmark` + `black` has no asset and falls back to `default` |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Logomark 32 / 64 / 96px; wordmark 150 / 300 / 450px wide |

CSS parts: `base` (the wrapper) and `img`.

> **Known issue — the Amethyst logo assets aren't in the kit (Hub component).** Both
> `<ads-amethyst-logo>` and `<ads-message-avatar type="amethyst">` load SVG files from
> `../Assets/Amethyst/`, relative to the script. The kit doesn't ship that folder, so the
> logo renders as a broken image. Until the kit includes the assets, don't use either one —
> use a `generic-*` avatar and say so in your summary.
>
> **Known issue — fixed alt text.** `<ads-amethyst-logo>` always sets the image's alt text to
> "Amethyst logomark — default" (type and colour). It can't be made decorative or renamed.
> When the logo sits next to the visible product name, the name is read twice.

---

### 1.8 File cards — `<ads-file-card>`

A file the user sent with the prompt. Put it in the input message's `attachment` slot.
Read-only once sent — removal happens before sending, on the `prompt-bar` attachment chips —
so set `hide-close` in a sent message.

**`<ads-file-card>` attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `title-text` | string | `"Title text"` | The file name. Truncates with an ellipsis |
| `description` | string | `"3.5 MB"` | The file type or size line |
| `icon-style` | `"brand" \| "neutral"` | `"brand"` | The icon container fill |
| `hide-icon` | boolean | absent | Hides the icon container |
| `hide-close` | boolean | absent | Hides the close button. Set it on sent messages |
| `close-label` | string | `"Remove file"` | Accessible name of the close button |

**`<ads-file-card>` events** (bubble, composed):

| Event | Detail | Fires when |
|---|---|---|
| `ads-file-card-remove` | `{ title }` | The close button is activated. The page removes the card |

The card is 360px wide (max 100%), with a 1px `--chat-messages-file-input-border-color-rested`
border, square corners, a 40px icon container, a 14px / 600 title and a 14px / 400
description. It needs `ads-spec-close-button.js` unless `hide-close` is set.

---

### 1.9 Layout & Thread

The thread wrapper is page CSS. Each `<ads-chat-message>` already handles its own internal
layout and width. The screen around the thread — scrolling, the docked prompt bar, the
empty state — is under **Conversation layout** below.

| Property | Value | Token |
|---|---|---|
| Thread max-width | 768px — same column as `prompt-bar` | `--chat-messages-max-width` / `--prompt-bar-container-max-width` |
| Gap between messages | 40px | `--global-gap-xl` |

```css
.chat-thread {
  max-width: var(--chat-messages-max-width);   /* 768px — same column as the prompt bar */
  margin-inline: auto;
  display: flex;
  flex-direction: column;
  gap: var(--global-gap-xl);                   /* 40px between messages */
}
```

The input message fills the column like the output message — it doesn't right-align. The
neutral fill and the "Your message" group label tell the two apart.

#### Conversation layout

The whole conversation screen — this is the one place the library describes it; `prompt-bar`
and `prompt-suggestions` point here.

- **Full-height column.** The page fills the viewport. The conversation is one column: the
  thread scrolls (`flex: 1; overflow-y: auto`) and everything below it stays put.
- **Prompt bar docked in flow** at the bottom of the same 768px column as the thread. It's
  the column's last child — never `position: fixed` or `sticky`, which would cover the
  thread's last reply and break the sidebar, canvas and Show Thinking layouts.
- **Prompt chips directly above the bar**, in the same column (`prompt-suggestions` §1).
- **Empty state replaces the thread.** Before the first prompt, prompt cards
  (`prompt-suggestions` §2) sit where the thread will be. On the first send, remove them,
  show the thread and keep focus in the prompt bar.
- **One `<h1>` in both states** — the empty state's heading, then the conversation title
  (visible or visually hidden), which `genai-sidebar` moves focus to after a selection.
- **Beside the column:** `genai-sidebar` on the left; a split `canvas` on the right
  (`canvas` §1.12); the `show-thinking` panel on the far right from 1280px (§1.12).

> **Library exception — no footer on Gen AI app screens.** Chat, agent and canvas screens
> don't take the page footer that the footer rule asks for (`core/design/SKILL.md` §6,
> `footer`). The prompt bar's disclaimer carries the terms and privacy links, and a footer
> would push the prompt bar off the screen. Pages around the app (landing, help) keep the
> footer.

```html
<body class="chat-page">
  <ads-header …></ads-header>                     <!-- if the product has one -->
  <div class="chat-app">
    <ads-sidebar label="Assistant navigation">…</ads-sidebar>
    <main class="chat-main">
      <div class="chat-column">
        <div class="chat-scroll">
          <!-- Before the first prompt: the empty state -->
          <section class="chat-empty" aria-labelledby="chat-title">
            <h1 id="chat-title">What can I help with?</h1>
            <ul class="prompt-cards" aria-label="Suggested prompts">…</ul>
          </section>
          <!-- From the first prompt: the thread replaces it -->
          <div class="chat-thread" role="log" aria-live="polite" aria-label="Conversation" hidden>…</div>
        </div>
        <div class="chat-composer">
          <div class="prompt-chips" role="group" aria-label="Suggested prompts">…</div>
          <ads-prompt-bar placeholder="Ask anything…" terms-href="/terms" privacy-href="/privacy"></ads-prompt-bar>
        </div>
      </div>
      <ads-canvas layout="split" hidden>…</ads-canvas>  <!-- canvas §1.12 -->
    </main>
    <ads-show-thinking fill hidden>…</ads-show-thinking>  <!-- show-thinking §1.5 -->
    <div class="st-scrim" hidden></div>
  </div>
</body>
```

```css
.chat-page { margin: 0; height: 100dvh; display: flex; flex-direction: column; }
.chat-app  { flex: 1; min-height: 0; display: flex; }   /* sidebar · main · Show Thinking */
.chat-main { flex: 1; min-width: 0; display: flex; }    /* conversation · split canvas */

.chat-column {
  flex: 1 1 var(--chat-messages-min-width);             /* never narrower than 328px */
  min-width: var(--chat-messages-min-width);
  display: flex;
  flex-direction: column;
}
.chat-scroll {                                          /* the only part that scrolls */
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: var(--global-gap-xl) var(--global-gap-sm);
}
.chat-empty { max-width: var(--chat-messages-max-width); margin-inline: auto; }

.chat-composer { padding: 0 var(--global-gap-sm) var(--global-gap-sm); }
.chat-composer > * {
  width: 100%;
  max-width: var(--prompt-bar-container-max-width);    /* 768px — same column as the thread */
  margin-inline: auto;
}
.prompt-chips {
  display: flex;
  flex-wrap: wrap;
  gap: var(--global-gap-1xs);                           /* 8px between chips */
  margin-bottom: var(--global-gap-sm);                  /* 16px above the bar */
}
.prompt-chips:empty { display: none; }
```

The `.chat-thread` rule above centres the thread in the same 768px. The gaps and the 16px
side gutter are library defaults.

---

### 1.10 Agent Chip (slot="agent")

A display-only label above the AI message when a named agent or skill is active. The kit has
no agent chip component, so build it as a `<span slot="agent">` and set `show-agent`. Label
pattern: `"Using [Agent name]"`. Omit it for generic AI replies. If it must be clickable,
use `chip` instead.

| Property | Value | Token |
|---|---|---|
| Height | 32px | — |
| Padding | 4px 8px | `--space-1` `--space-2` |
| Icon → label gap | 4px | `--global-gap-2xs` |
| Icon | 20×20px | — |
| Background | `#F1F1EF` / `#202020` | `--global-background-surface-secondary` |
| Text | 14px / 400, `#202020` / `#F1F1EF` — 14.4:1 both modes | `--global-text-body-color-secondary` |
| Corners | 0px | `--radius-square` |

---

### 1.11 Sources (slot="sources")

Citations for the AI reply. Set `show-sources` and put the sources row in the `sources` slot.
The component draws a 1px `--global-border-color-300` divider above and below it. The kit
has no source-card component for the thread, so the row is hand-built.

**Toggle ("Sources ⌄"):** a `<button aria-expanded aria-controls>` — 24px tall, 14px / 400
`--global-text-body-color-primary`, 4px gap, 20px chevron in `--color-brand-300` (L, 5.3:1) /
`--color-brand-200` (D, 10.0:1). The chevron turns 180° when open — `--duration-moderate` +
`--easing-standard`, matching `accordion`. No underline in any state. Collapsed by default.

**Source card** — an `<a>` per citation, in a horizontally scrolling row (8px gap):

| Property | Value | Token |
|---|---|---|
| Min height / Min width / Max width | 96px / 160px / 720px | — |
| Padding / Gap | 16px / 4px | `--space-4` / `--global-gap-2xs` |
| Background | `#F1F1EF` / `#202020` | `--global-background-surface-secondary` |
| Border rested | 2px transparent (reserves space — no layout shift) | — |
| Border hover | 2px `#7500C0` (L, 7.4:1 on card) / `#C2A3FF` (D, 7.7:1) | `--color-brand-400` + dark override `--color-brand-200` |
| Title | 14px / 600 — 18.6:1 / 16.3:1 | `--global-text-body-color-primary` |
| URL / description | 14px / 400 — 14.4:1 both modes | `--global-text-body-color-secondary` |
| Corners | 0px | `--radius-square` |

The full source list with reasoning lives in the `show-thinking` panel, which has its own
source cards (`<ads-show-thinking-source>`).

---

### 1.12 Show Thinking Button

Output messages show a "Show Thinking" text button above the response (hide it with
`hide-thinking`). It opens the `show-thinking` panel. The component only reports the click
(`ads-chat-message-thinking`); the page opens or closes the panel and sets `thinking-open`.

Use one panel per thread and one script for every reply. The script lives in
`show-thinking` §1.5 — copy it from there; don't add a second one here. It:

- moves `thinking-open` to the reply that asked, so only one button shows as selected
- docks the panel beside the thread from 1280px, and opens it as a drawer below that
  (`show-thinking` §1.10)
- moves focus to the panel's close button on open, and back to this button on close — or to
  the prompt bar if the reply is gone. Never to the message: `<ads-chat-message>` isn't
  focusable

The button lives in the message's open shadow root, as `.cm__thinking`. Setting or removing
`thinking-open` rebuilds that shadow root, so look the button up again after the change:
`msg.shadowRoot.querySelector('.cm__thinking').focus()`. Reaching into the shadow root by
this class name is a library exception and prototype grade (`show-thinking` §1.5).

Show the button only on replies that have reasoning to show; set `hide-thinking` on the rest.

---

### 1.13 Code in Replies — `<ads-code-snippet>`

Put code inside an AI reply with `<ads-code-snippet>` (`ads-spec-code-snippet.js`). It draws
a dark panel with syntax highlighting, a copy button, optional line numbers, an optional
"Show more" collapse, and tabs for variants of the same code.

**`<ads-code-snippet>` attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `language` | `"js" \| "ts" \| "html" \| "css" \| "bash" \| "json" \| "python" \| "text"` | `"text"` | Syntax highlighting |
| `label` | string | — | Header label left of the copy button (for example "JavaScript"). Ignored when there are tabs |
| `show-line-numbers` | boolean | absent | Shows a numbered gutter |
| `collapsible` | boolean | absent | Collapses the code to `collapsed-height` with a Show more / Show less button |
| `collapsed-height` | number | `200` | Height in px while collapsed |

**`<ads-code-tab>` attributes** (child of `<ads-code-snippet>`, one per variant; two or more make a tab bar):

| Attribute | Type | Default | Description |
|---|---|---|---|
| `label` | string | `"Code"` | Tab text |
| `language` | string | the parent's `language` | Syntax highlighting for this tab |

**`<ads-code-snippet>` events:**

| Event | Detail | Fires when |
|---|---|---|
| `ads-copy` | `{ code }` | The code was copied to the clipboard (bubbles, not composed) |

```html
<ads-chat-message type="output">
  <p>Here is a function that adds two numbers:</p>
  <ads-code-snippet language="js" show-line-numbers>
const add = (a, b) => a + b;
  </ads-code-snippet>
</ads-chat-message>
```

For variants of the same code (npm / yarn), put one `<ads-code-tab>` per variant inside the
snippet, each with its own `label` and `language` — for example
`<ads-code-tab label="npm" language="bash">npm install @accenture/ads</ads-code-tab>`.

The code is read from the element's text, so escape `<` and `&` in HTML examples. The panel
is dark in both themes (`--code-snippet-*` tokens), with square corners.

> **Known issue — small and uppercase text (Hub component).** The header `label` is 12px
> and uppercase, the Copy label is 12px, and the Show more button is 13px. The library's
> minimum is 14px and it never uppercases labels (`accessibility` §3). The Show more text
> (`#A100FF` on `#1A1A2E`) is about 3.2:1, below 4.5:1. Until the Hub fixes it: leave
> `label` unset (use tabs or the sentence before the snippet to name the language), and
> avoid `collapsible` — keep snippets short instead. The buttons also have no ADS focus
> ring; they show the browser's default ring.

---

### 1.14 Typing Indicator

The kit has no typing indicator component, so build it in page HTML. It replaces the AI
response while a reply is generating: `[AI avatar] ■ ■ ■`.

| Property | Value | Token |
|---|---|---|
| Dot size / gap | 8px / 4px | `--space-2` / `--global-gap-2xs` |
| Dot colour | `#A100FF` (L) / `#C2A3FF` (D) | `--color-brand-300` + dark override `--color-brand-200` |
| Dot shape | Square | `--radius-square` |
| Animation | Opacity 100% → 30% → 100%, 1200ms loop, each dot 200ms behind the previous | — |

Wrap it in `role="status"` with visually hidden text ("Assistant is responding"). Under
`prefers-reduced-motion: reduce`, stop the loop and show the dots static at 100%.
For a reply with visible reasoning steps, use `show-thinking` instead.

---

### 1.15 System Messages and `<ads-bubble>`

- **Thread separator** (for example "Conversation started", date stamps): a centred 14px / 400
  label in `--global-text-body-color-tertiary` (`#555555` 7.5:1 / `#CFCFCF` 13.5:1), with
  full-width 1px `--global-border-color-200` lines either side (see `divider`); 16px vertical
  padding, 12px line-to-label gap (`--global-gap-xs`).
- **In-thread system hint** (for example "This thread was resolved"):
  `<ads-bubble variant="muted">`, two lines at most.

`<ads-bubble>` is a lower-level message surface. In a Gen AI thread, use it only for system
hints. It also suits human-to-human chat (support agent and customer), where `sent` and
`received` bubbles sit on opposite sides. Load `ads-spec-bubble.js`.

**`<ads-bubble>` attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `variant` | `"received" \| "sent" \| "muted" \| "outline" \| "ghost"` | `"received"` | Surface style (table below) |
| `align` | `"auto" \| "start" \| "end"` | `"auto"` | `auto`: `sent` → end, all others → start |

`<ads-bubble-group>` has no attributes. It wraps consecutive bubbles from one sender and puts
4px between them. Never nest groups. **CSS part:** `base` (the bubble surface). **Slot:**
default (text or rich content). **Events:** none — display only.

| Variant | Use | Background | Text |
|---|---|---|---|
| `sent` | The current user, human-to-human chat | `--bubble-bg-sent` → `--color-neutral-500` `#202020` | `--bubble-text-sent` → white — 16.3:1 |
| `received` | The other person | `--bubble-bg-received` → `--global-background-surface-secondary` | `--bubble-text-received` → `--global-text-body-color-primary` |
| `muted` | System hint | `--bubble-bg-muted` → `--global-background-surface-tertiary` | `--bubble-text-muted` → `--global-text-body-color-secondary` |
| `outline` | Rich in-thread panel | `--bubble-bg-outline` + 1px `--bubble-border-outline` | `--bubble-text-outline` |
| `ghost` | Full-width prose | transparent, no side padding | `--bubble-text-ghost` |

Bubbles are max 80% of the container (`--bubble-max-width`; `ghost` is 100%), with 12px × 16px
padding and 16px UI Text.

> **Known discrepancy — bubble corners (Hub component).** `<ads-bubble>` hard-codes an 8px
> radius (`--global-corners-sm`). The library's square-corner rule applies to bubbles, so
> override the exposed part in page CSS:
> `ads-bubble::part(base) { border-radius: var(--radius-square); }`
>
> **Known issue — bubble dark colours (Hub component).** The `--bubble-*` tokens have no dark
> values, so in dark mode the bubble falls back to colours hard-coded in its script
> (`received` `#2B2B2B`, `muted` `#3D3D3D` with `#AAAAAA` text, `outline` `#202020` with a
> `#3D3D3D` border). These aren't ADS palette colours. Text still passes 4.5:1.

---

### 1.16 Accessibility

```
□ Thread container: role="log" aria-live="polite" and an aria-label — announce each completed reply once, not every streamed token
□ Each <ads-chat-message> is a group named by `label` — set it to the sender ("Research agent reply") when the default "Assistant message" / "Your message" isn't specific enough
□ The avatar inside a message is announced ("Assistant" / "You"); standalone decorative avatars take label=""
□ Sender is never conveyed by colour alone — group label plus layout
□ Show Thinking button: native <button> with aria-expanded; keep thinking-open in sync with the panel
□ Closing the panel returns focus to the Show Thinking button (.cm__thinking), or to the prompt bar — never to the message (§1.12)
□ Sources toggle: <button> with aria-expanded / aria-controls; source cards are <a> with descriptive text
□ File cards in sent messages: hide-close; in drafts, close-label names the file ("Remove Q3-report.pdf")
□ Typing indicator: role="status" + visually hidden text; static under prefers-reduced-motion
□ All text ≥ 14px; every pairing in this skill meets 4.5:1 in light and dark
□ Bubbles are not focusable — never add tabindex or onclick to ads-bubble
```

---

### 1.17 Content Rules

- AI replies: full prose, standard punctuation — no truncation, no ellipsis.
- Very long replies (~500+ characters in one block): break into headings, lists, or a collapsible section.
- Agent chip: `"Using [Agent name]"` — sentence case, no trailing punctuation.
- Show Thinking button: set `thinking-label="Show thinking"`. The kit's default, "Show
  Thinking", is title case, and the library uses sentence case for labels.
- Never apply `text-transform: uppercase` to any message text, label, or chip.

---

### 1.18 Constraints & Guardrails

| ✅ DO | ❌ DON'T |
|---|---|
| Build every message with `<ads-chat-message type="input \| output">` | Rebuild messages with `<ads-bubble>` or hand-built grids |
| Load the dependency scripts in §1.5 | Load only `ads-spec-chat-message.js` — the actions and close buttons render blank |
| Keep avatars circular and everything else square | Square the avatar, or round chips, cards, or bubbles |
| Override `ads-bubble::part(base)` to `--radius-square` | Ship the Hub's 8px bubble radius |
| Show message actions on output messages only | Attach a toolbar to user messages |
| Show file cards on input messages only, with `hide-close` once sent | Render file cards in AI replies |
| Show the agent chip only for a named agent or skill | Show "Using AI" on every reply |
| Put code in `<ads-code-snippet>` | Paste code as plain `<pre>` in a reply |
| Keep all text ≥ 14px | Use 12px for chips, sources, descriptions, or system messages |
| Scroll the thread and dock the prompt bar in flow at the bottom of the column (§1.9) | Fix the prompt bar to the viewport, or add a page footer to a chat screen |
