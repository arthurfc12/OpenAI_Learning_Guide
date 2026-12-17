---
name: prompt-suggestions
description: "ADS Prompt Suggestions: the suggested-prompt components shown near the prompt bar or before the first prompt — ads-prompt-chip (Prompt Chip) and ads-prompt-card (Prompt Card). Covers setup, API, sizes, layouts, Brand/Neutral and Standard/Highlight variants, light and dark tokens, behaviour, and accessibility. Use when building suggested prompts, starter prompts, conversation starters, prompt chips, or prompt cards in a Gen AI interface."
---

# ADS Prompt Suggestions

This skill covers the two suggested-prompt components: the **Prompt Chip**
(`<ads-prompt-chip>`, §1) and the **Prompt Card** (`<ads-prompt-card>`, §2). It depends on
`foundation` — all token values, radius, spacing, motion, and accessibility rules defined
there apply here, and `accessibility` sets the 14px text minimum.

> Always run the **Pre-build Checklist** from `foundation` before finalising any Prompt
> Chip or Prompt Card instance.

Both are kit components with no dependencies — load `ads-spec-prompt-chip.js` or
`ads-spec-prompt-card.js` after `spec-tokens.css`. Use them; don't rebuild them by hand
(`core/design/SKILL.md` §2b). Load `prompt-bar` alongside: suggestions feed the Prompt Bar.

---

## 1. Prompt Chip — `<ads-prompt-chip>`

### 1.1 Overview

A compact, one-line suggestion shown next to or above the Prompt Bar. Activating it uses
the chip's text as the prompt. Two sizes (MD 48px / SM 32px), two palettes (Brand /
Neutral), two fills (Solid / Clear). Each chip is one native `<button>`.

---

### 1.2 When to Use

| Situation | Rationale |
|---|---|
| Follow-up suggestions after a response | Short, scannable next steps next to the Prompt Bar |
| Starter prompts in a tight space | One line each; fits directly above the docked Prompt Bar (`chat-messages` §1.9) |
| Quick refinements ("Shorter", "More formal") | One-tap edits to the last response |

### 1.3 When Not to Use

- **Filtering or selecting content** — use `chip` (filter / selection chips).
- **Categorising content** — use `tag`.
- **Suggestions that need a description or an icon badge** — use the Prompt Card (§2).
- **Navigation or a standalone action** — use `buttons` or `text-link`.

---

### 1.4 Setup & API

```html
<script src="ads-spec-prompt-chip.js"></script>

<div class="prompt-chips" role="group" aria-label="Suggested prompts">
  <ads-prompt-chip label="Summarise this document"></ads-prompt-chip>
  <ads-prompt-chip label="Draft a reply"></ads-prompt-chip>
  <ads-prompt-chip label="List the action items"></ads-prompt-chip>
</div>
```

**`<ads-prompt-chip>` attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `palette` | `"brand" \| "neutral"` | `"brand"` | Colour palette |
| `variant` | `"solid" \| "clear"` | `"solid"` | Filled or transparent background |
| `size` | `"md" \| "sm"` | `"md"` | 48px or 32px tall |
| `label` | string | — | The chip text. The default slot overrides it |
| `has-prefix-icon` | boolean | on | Shows the Prompt Suggestion arrow before the text. `has-prefix-icon="false"` hides it |

**`<ads-prompt-chip>` slots:**

| Slot | Description |
|---|---|
| (default) | The chip text. Falls back to `label` |
| `prefix` | Replaces the built-in arrow. Sized to the icon box (24px MD, 16px SM); use `fill="currentColor"` |

**`<ads-prompt-chip>` events** (bubble, composed):

| Event | Detail | Fires when |
|---|---|---|
| `ads-click` | `{ originalEvent }` | The chip is activated (click, Enter, or Space) |
| `ads-focus` | `{ originalEvent }` | The chip receives focus |
| `ads-blur` | `{ originalEvent }` | The chip loses focus |

CSS parts: `base` (the `<button>`), `icon`, `label`. No disabled or selected state.

---

### 1.5 Sizes

| Property | MD | SM |
|---|---|---|
| Height | 48px (`--promptchip-height-md`) | 32px (`--promptchip-height-sm`) |
| Label | Body / MD — 16px / 400 | Body / SM — 14px / 400 |
| Icon | 24px | 16px |
| Icon → label gap | 8px (`--promptchip-gap`) | 8px |
| Padding | 8px 16px | 8px 16px |
| Min / max width | 160px / 720px (`--promptchip-min-width` / `--promptchip-max-width`) | same |
| Corners | `--promptchip-corners` (0px) | same |

The 1px border sits inside the height and is transparent at rest, so hover never shifts layout.

---

### 1.6 Variants & Tokens

The label and icon are `--global-text-body-color-primary` in every variant and state
(black / white). Hover changes the fill (Solid), shows the border, and underlines the label.

| Token | Light | Dark |
|---|---|---|
| `--promptchip-background-brand-solid-rested` | `#E6DCFF` | `#202020` |
| `--promptchip-background-brand-solid-hover` | `#E6DCFF` | `#7500C0` |
| `--promptchip-border-brand-solid-hover` | `#7500C0` | transparent |
| `--promptchip-background-neutral-solid-rested` | `#F1F1EF` | `#202020` |
| `--promptchip-border-neutral-solid-hover` | `#808080` | `#808080` |

Clear variants have a transparent background and use the Solid border on hover. Focus adds
the ADS Focus Block (`--focusblock-*`).

---

### 1.7 Behaviour

- **Activation** — listen for `ads-click` and use the chip's `label` as the prompt. Pick one
  behaviour per product: pre-fill the Prompt Bar and move focus into it (default — the user
  can edit before sending), or send immediately. Don't mix the two in one interface.
- **Group** — chips flow in a row with `flex-wrap: wrap` and an 8px (`--global-gap-1xs`) gap.
- **Placement** — directly above the Prompt Bar, in the same 768px column, with 16px
  (`--global-gap-sm`) between the row and the bar. See `chat-messages` §1.9 (Conversation
  layout) for the markup and CSS.
- **Truncation** — one line only. At 720px the label truncates with an ellipsis. Keep
  prompts short enough not to truncate; if one must, show the full prompt in a `tooltip`.
- **Lifecycle** — replace the set after each response; remove chips that no longer apply.
  There is no disabled state.

```js
document.querySelector('.prompt-chips').addEventListener('ads-click', (e) => {
  const bar = document.querySelector('ads-prompt-bar');
  bar.setValue(e.target.getAttribute('label'));
  bar.focusInput();
});
```

---

### 1.8 Accessibility

- Each chip is a native `<button type="button">`; its visible text is the accessible name,
  even when truncated. No `aria-pressed` — a chip is an action, not a toggle.
- Wrap the set in `role="group"` with `aria-label="Suggested prompts"`.
- When a new set appears, announce it politely (`aria-live="polite"` on the group, or a
  visually hidden "3 suggestions available" status) — never move focus to it.
- The built-in arrow icon is `aria-hidden`; a slotted `prefix` icon must be too.

---

### 1.9 Responsive

- Below 720px (Small), every chip needs a 44px touch target — use MD, or keep SM and add
  enough row gap that a 44px hit area never overlaps a neighbouring chip.
- On mobile, chips may scroll sideways in a single row (`overflow-x: auto`) instead of
  wrapping when space above the Prompt Bar is tight.

---

### 1.10 Constraints & Guardrails

| ✅ DO | ❌ DON'T |
|---|---|
| Use `<ads-prompt-chip>` | Hand-build chips with `<button>` and page CSS |
| Keep one palette and one fill per chip group | Mix Brand and Neutral, or Solid and Clear, in one row |
| Keep labels short enough to read in one line | Rely on truncation for prompts that need a description — use a Prompt Card |
| Use MD on touch screens | Ship 32px SM chips without a 44px touch target on mobile |
| Leave corners square (the kit does) | Round the chip with `::part(base)` |

---

## 2. Prompt Card — `<ads-prompt-card>`

### 2.1 Overview

A larger suggestion shown in the empty state, before the first prompt. It helps users find
what the assistant can do. Three layouts (Compact, Descriptive, Mobile) and two colours
(Standard, Highlight). Each card is one native `<button>`.

---

### 2.2 When to Use

| Situation | Rationale |
|---|---|
| Empty state of a chat or agent | Shows what the assistant can do before the user types |
| Starter prompts that need explanation | The description sets expectations a chip can't |
| Grouped capabilities (draft, analyse, summarise) | The icon makes the grouping scannable |

### 2.3 When Not to Use

- **After the conversation has started** — switch to Prompt Chips (§1).
- **Navigating to content** — use `card` (a clickable card links to a page).
- **More than ~6 suggestions** — curate; a wall of cards defeats the empty state.

---

### 2.4 Setup & API

```html
<script src="ads-spec-prompt-card.js"></script>

<ul class="prompt-cards" aria-label="Suggested prompts">
  <li><ads-prompt-card type="descriptive" icon="write" headline="Draft a project update"
        description="Turn meeting notes into a status email."></ads-prompt-card></li>
  <li><ads-prompt-card type="descriptive" icon="chart" headline="Analyse a spreadsheet"
        description="Find trends and outliers in your data."></ads-prompt-card></li>
</ul>
```

**`<ads-prompt-card>` attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `device` | `"desktop" \| "mobile"` | `"desktop"` | `mobile` is one line of text in a full-width row |
| `type` | `"compact" \| "descriptive"` | `"compact"` | Compact: tag + text. Descriptive: icon + headline + description |
| `highlight` | boolean | absent | Brand-filled card. `highlight="false"` also means off |
| `content` | string | — | Compact and mobile text. The default slot overrides it |
| `headline` | string | — | Descriptive title (18px / 600) |
| `description` | string | — | Descriptive body text (16px) |
| `show-icon` | boolean | on | Descriptive icon badge. `show-icon="false"` hides it |
| `icon` | `"write" \| "image" \| "chart" \| "wand" \| "sparkle" \| "prompts" \| "support"` | `"write"` | Built-in icon glyph |
| `icon-style` | `"brand" \| "neutral"` | `"brand"` | Icon badge colour |
| `badge` | boolean | on | The tag at the top left of Compact, non-highlighted cards. `badge="false"` hides it |
| `badge-label` | string | `"New"` | The tag text |

**`<ads-prompt-card>` slots:**

| Slot | Description |
|---|---|
| (default) | The compact / mobile text. Falls back to `content` |
| `icon` | Replaces the built-in icon in a descriptive card (16×16 box; use `fill="currentColor"`) |

**`<ads-prompt-card>` events** (bubble, composed):

| Event | Detail | Fires when |
|---|---|---|
| `ads-click` | `{ originalEvent }` | The card is activated |
| `ads-focus` | `{ originalEvent }` | The card receives focus |
| `ads-blur` | `{ originalEvent }` | The card loses focus |

CSS parts: `base`, `badge`, `icon`, `headline`, `description`, `content`, `arrow`.

---

### 2.5 Layouts

| Property | Compact | Descriptive | Mobile |
|---|---|---|---|
| Content | Tag + text | Icon badge + headline + description | Text in one row |
| Default width | 184px | 240px | 320px |
| Height min / max | 152px / 184px | 184px / 320px | 64px / 72px |
| Padding (top · right · bottom · left) | 32 · 16 · 16 · 16px | 24 · 24 · 16 · 24px | 20 · 16 · 20 · 16px |
| Gap between parts | 32px | 16px | 8px |
| Width min / max | 184px / 720px | 184px / 720px | 184px / 720px |
| Corners | `--promptcard-corners` (0px) | same | same |

Override the default width on the host, for example `ads-prompt-card { width: 100%; }`
inside a grid.

> **Known discrepancy — fixed heights clip text (Hub component).** The card sets a
> `max-height` and cuts long text with an ellipsis (5 lines Compact, 1 line Mobile). The
> library asks for text that reflows at 200% zoom (`accessibility` §3.2). Keep the copy
> short — about 60 characters for Compact and Mobile, a short headline and one sentence for
> Descriptive — so nothing is cut.

---

### 2.6 Colours & Tokens

| Token | Light | Dark |
|---|---|---|
| `--promptcard-background-standard-rested` | `#F1F1EF` | `#202020` |
| `--promptcard-border-color-standard-rested` | `#CFCFCF` | `#CFCFCF` |
| `--promptcard-border-color-standard-hover` | `#7500C0` | `#7500C0` |
| `--promptcard-text-standard` | `#202020` | `#FFFFFF` |
| `--promptcard-background-highlight-rested` | `#A100FF` | `#A100FF` |
| `--promptcard-background-highlight-hover` | `#7500C0` | `#7500C0` |
| `--promptcard-text-highlight` | `#FFFFFF` | `#FFFFFF` |
| `--promptcard-icon-container-background-brand` | `#FFFFFF` | `#000000` |
| `--promptcard-icon-item-color-brand` | `#A100FF` | `#FFFFFF` |

- **Standard** — grey fill with a 1px border. Hover and focus: a 2px brand border.
- **Highlight** — brand-filled, white text (5.3:1 rested, 8.3:1 hover). Hover darkens the
  fill and shows an arrow under the text. Use at most one per set.
- **Focus** — the hover look plus the ADS Focus Block outside the border.

> **Known discrepancy — round icon badge (Hub component).** The descriptive icon badge is
> circular (`--promptcard-icon-container-corners` → `--global-corners-rounded`). The
> library keeps circles for avatars and spinners only. Use the component as it is; this is
> a Hub question.
>
> **Known issue — uppercase 12px tag (Hub component).** The Compact tag (`badge`, default
> "New") is 12px and uppercase. The library's minimum is 14px and it never uppercases labels.
> Set `badge="false"` unless the tag carries real information.

---

### 2.7 Behaviour

- **Activation** follows Prompt Chip §1.7 (pre-fill by default, or send — one behaviour per
  product). For Compact and Mobile cards use `content` as the prompt; for Descriptive use
  `headline` or a prompt you keep alongside the card.
- **Lifecycle** — the card set is the empty state: it sits where the thread will be, and
  disappears once the first prompt is sent, when the thread takes its place. Keep focus in
  (or return it to) the Prompt Bar. The empty-state markup is in `chat-messages` §1.9
  (Conversation layout).
- **Layout** — 2–4 cards in a CSS grid with a 16px (`--global-gap-sm`) gap, columns
  `repeat(auto-fit, minmax(184px, 1fr))`, and `width: 100%` on each card. Keep every card in
  one set the same type. The gap between cards is a library default.

---

### 2.8 Accessibility

- The whole card is one native `<button type="button">` — it performs an action (uses the
  prompt), so the `card` link pattern doesn't apply. Never nest interactive elements in it.
- Its accessible name is all its text: tag, headline and description. Keep them short.
- Put the set in a list (`<ul aria-label="Suggested prompts">`) so screen readers announce
  the count.
- The icon badge and hover arrow are decorative (`aria-hidden`).

---

### 2.9 Responsive

- Below 720px (Small): use `device="mobile"` — full-width rows stacked with an 8px gap.
  Mobile cards are at least 64px tall, so they meet the 44px touch target.
- Medium and up: Compact or Descriptive in the auto-fit grid.

---

### 2.10 Constraints & Guardrails

| ✅ DO | ❌ DON'T |
|---|---|
| Use `<ads-prompt-card>` | Hand-build cards with `<button>` and page CSS |
| Use at most one Highlight card per set | Highlight several cards — it competes with itself |
| Write copy short enough to fit without truncation | Rely on the ellipsis to cut long prompts |
| Set `badge="false"` unless the tag means something | Ship the default "NEW" tag on every card |
| Keep the page's single Brand Primary button outside the card set | Add any button inside a prompt card |
