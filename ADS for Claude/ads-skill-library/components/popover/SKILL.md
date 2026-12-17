---
name: popover
description: "ADS Popover (`<ads-popover>`, ads-spec-popover.js): attributes, slots, methods, placement, tokens, and accessibility for a click-triggered floating panel anchored to a trigger. Use when building a popover or a floating panel with more content than a tooltip."
---

# ADS Popover

This skill covers the ADS Popover component, `<ads-popover>`. It depends on `foundation` — all token values, radius rules, spacing, motion, and accessibility rules defined there apply here.

> Always run the **Pre-build Checklist** from `foundation` before finalising any Popover instance.

---

## 1. Popover

### 1.1 Overview

A Popover is a click-triggered floating panel anchored to a trigger element. It reveals supplemental, structured content that cannot fit in a Tooltip — headings, body copy, links, and actions. Unlike a Tooltip (hover-only, plain-text, non-interactive), a Popover is interactive and must be explicitly dismissed.

ADS Hub page: `Components/Popover.html` (Hub only — not shipped with this plugin).

**Use the kit component.** Don't build a popover by hand.

| File (in `kit/spec-components/`) | Why |
|---|---|
| `ads-spec-popover.js` | Defines `<ads-popover>`. No other component needed — but load the files for anything you put inside it (for example `ads-spec-text-link.js`) |

```html
<script src="ads-spec-text-link.js"></script>
<script src="ads-spec-popover.js"></script>

<ads-popover heading="What is a token?" placement="bottom-start">
  <button slot="trigger" type="button" aria-label="Help: tokens">
    <span class="material-symbols-sharp" aria-hidden="true">info</span>
  </button>
  <p>A named design value, like a colour or a spacing step.</p>
  <ads-text-link label="Read the token guide" variant="secondary" href="/tokens"></ads-text-link>
</ads-popover>
```

The component opens on a click of the trigger and closes on a second click, a click outside or Escape. It sets the trigger's ARIA for you.

**Tooltip vs Popover vs Modal:**

| | Tooltip | Popover | Modal |
|---|---|---|---|
| Trigger | Hover / focus | Click / tap | Explicit action |
| Content | Plain text only | Text, heading, links, actions | Any content |
| Interactive | No | Yes | Yes |
| Dismissal | Auto (leave/blur) | Click away / Escape / re-click | Explicit close |
| Blocks page | No | No | Yes |

---

### 1.2 When to Use

| Situation | Rationale |
|---|---|
| Supplement a complex form field | Provides help text without cluttering the label row |
| Surface "learn more" content on demand | Keeps primary UI clean while giving detail-seekers access |
| Contextual help for advanced features | Explains less-familiar controls without blocking the workflow |
| Define technical terms in tables, charts, or forms | Inline definitions without leaving the page |
| Provide links or actions alongside an explanation | Tooltips can't contain interactive content; popovers can |

---

### 1.3 When Not to Use

- **Don't hide essential information in a popover** — users must be able to complete the task without ever opening it.
- **Don't use instead of a Modal for confirmations or critical flows** — destructive actions need explicit Cancel/Confirm in a Modal.
- **Don't use for lengthy content** — long text or detailed explanations belong on a page, in a Drawer, or in a Modal.
- **Don't use for content users must reference while acting** — the popover closes on click-away; use inline copy instead.
- **Don't use as a menu** — a list of navigable options or choices is a Dropdown (`dropdown`) or Select (`select`).
- **Don't nest popovers** — layered floating panels create confusing focus management.
- **Don't use for plain single-line text** — a Tooltip is lighter and hover-accessible; use Popover only when structure or interactivity is genuinely needed.

---

### 1.4 Anatomy

```
    [Trigger element]   <-- slot="trigger"
         ▲ caret
┌─────────────────────────────────┐
│ Panel heading                   │  <-- heading attribute or slot="heading" (optional)
│                                 │      8px gap, no divider
│ Body content — text, links,     │  <-- default slot
│ actions, or any HTML.           │
└─────────────────────────────────┘
```

| Part | Required | Notes |
|---|---|---|
| Trigger | Yes | Any focusable element in `slot="trigger"`. Receives `aria-expanded`, `aria-controls`, `aria-haspopup="dialog"` automatically |
| Panel | Yes | 316px wide, 12px padding, 1px border, square corners. Exposed as `part="panel"` |
| Heading | No | `heading` attribute, or `slot="heading"` for rich HTML. UI Text SM Semibold (14/16). Hidden when neither is set |
| Body | Yes | Default slot — text, links, actions. UI Text SM Regular (14/16) |
| Caret | Conditional | 12×12px rotated-square pointer; omit via `placement="none"` |

---

### 1.5 Placement

13 `placement` values covering all four sides with center, start, and end caret alignments:

| Value | Panel position | Caret position |
|---|---|---|
| `top` (above) | Centered above trigger | Center-bottom of panel |
| `top-start` | Left-aligned above | Bottom-left (offset 16px) |
| `top-end` | Right-aligned above | Bottom-right (offset 16px) |
| `bottom` *(default)* | Centered below trigger | Center-top of panel |
| `bottom-start` | Left-aligned below | Top-left (offset 16px) |
| `bottom-end` | Right-aligned below | Top-right (offset 16px) |
| `left` | Centered left of trigger | Center-right of panel |
| `left-start` | Top-aligned left | Top-right (offset 16px) |
| `left-end` | Bottom-aligned left | Bottom-right (offset 16px) |
| `right` | Centered right of trigger | Center-left of panel |
| `right-start` | Top-aligned right | Top-left (offset 16px) |
| `right-end` | Bottom-aligned right | Bottom-left (offset 16px) |
| `none` | Left-aligned below, 4px gap, no caret | Hidden |

No automatic viewport-collision flipping — choose the placement that fits the layout.

---

### 1.6 Props / API

**Web component attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `placement` | string | `'bottom'` | Panel placement; 13 values (see 1.5) |
| `heading` | string | `''` | Optional heading text above the body |
| `open` | boolean (presence) | absent | Forces the panel permanently visible — for anatomy diagrams, documentation demos |

**Slots:**

| Slot | Description |
|---|---|
| `trigger` | Required. The trigger element. Receives ARIA attributes automatically. |
| `heading` | Optional. Rich heading HTML. Overrides the `heading` attribute when slotted. |
| (default) | Body content — text, links, actions. |

**Events:** none. The popover fires no custom events. To react to it opening, listen for `click` on your trigger, or watch its `aria-expanded` attribute.

**Shadow parts:**

| Part | Description |
|---|---|
| `panel` | The popover panel. Use `::part(panel)` to override positioning (e.g. `position: static` for anatomy diagrams). |

**Public methods:**

| Method | Description |
|---|---|
| `show()` | Open programmatically. |
| `hide()` | Close programmatically. No-op when `open` attribute is set. |
| `toggle()` | Toggle open/closed. |

---

### 1.7 Design Tokens

The Popover reuses the tooltip token family — no dedicated `--popover-*` tokens exist.

| Token | Role |
|---|---|
| `--tooltip-background` | Panel fill (white / near-black) |
| `--tooltip-border` | Panel border and caret outline |
| `--tooltip-pointer` | Caret fill (matches panel background) |
| `--tooltip-corners` | Border-radius (0px — always square) |
| `--tooltip-text-title` | Heading text colour |
| `--tooltip-text-body` | Body text colour |
| `--tooltip-trigger-rested` | Trigger idle colour |
| `--tooltip-trigger-hover` | Trigger hover colour |
| `--tooltip-trigger-selected` | Trigger colour while panel is open |
| `--typeramp-uitext-sm-*` | Heading and body text (14/16) |
| `--font-weight-semibold`, `--font-weight-regular` | Heading and body weight |
| `--motion-medium-duration`, `--easing-moderate` | Fade in and out |
| `--shadow-md` | Panel elevation |
| `--z-tooltip` | Panel z-index layer (700) |

**Hardcoded sizing (no tokens yet):**
- Panel width: `316px`
- Panel padding: `12px`
- Panel-to-trigger gap: `10px` (`4px` for `placement="none"`)
- Heading-to-body gap: `8px` (`--global-gap-1xs`)

**Trigger styling.** The component resets the slotted trigger: no background, border or padding, `inline-flex`, pointer cursor. It colours it with the `--tooltip-trigger-*` tokens. This suits an icon or text trigger. Don't rely on your own button styles surviving in the trigger slot.

---

### 1.8 Behavior & Interactions

**Open trigger**
- Click the trigger → panel opens, trigger gets `aria-expanded="true"`

**Close triggers**
- Click trigger again → panel closes (toggle)
- Click anywhere outside the component → panel closes
- Press `Escape` → panel closes, focus returns to the trigger
- `open` attribute present → panel is permanently locked open

**One open at a time**
- Keep one popover open at a time. A click on another trigger counts as a click outside, so it closes the open popover. `show()` does not close others — call `hide()` on them yourself when you open popovers from code.

**Panel states**

| State | Description |
|---|---|
| Closed | Panel hidden and removed from hit-testing; trigger `aria-expanded="false"` |
| Open | Panel visible and anchored to the trigger; its content is focusable |
| Locked open | `open` attribute present — documentation and anatomy demos only |

**Motion**
- Panel fades in/out using ADS medium motion (`--motion-medium-duration` 300ms, `--easing-moderate`), with no slide.
  > **Known discrepancy — fade without a transform.** `foundation` §7's overlay exception covers an opacity fade *combined with* a transform; the kit popover fades only. It's kit behaviour — keep it, don't add a slide.
- Visibility switches with `step-end` on close, so the panel stays hit-testable until the fade ends
- `prefers-reduced-motion: reduce` should remove the fade (`accessibility` §7) — the kit doesn't do this on its own; use the page CSS in the Known issue below

> **Known issue — no reduced-motion support in the kit popover.** `ads-spec-popover.js` has no `prefers-reduced-motion` rule, so the fade always plays. Until the Hub fixes it, turn the fade off from page CSS:
>
> ```css
> @media (prefers-reduced-motion: reduce) {
>   ads-popover { --motion-medium-duration: 0; } /* plain number — the kit multiplies it by 1ms */
> }
> ```

**Trigger colour states**
- Idle: `--tooltip-trigger-rested`
- Hover: `--tooltip-trigger-hover`
- While open (`aria-expanded="true"`): `--tooltip-trigger-selected`

---

### 1.9 Accessibility

- Trigger: `aria-expanded`, `aria-controls`, `aria-haspopup="dialog"` set automatically
- Panel: `role="dialog"`, `aria-labelledby` pointing to the heading, `aria-modal="false"`
- Escape dismissal with focus return satisfies WCAG 1.4.13
- On open, move focus into the panel — the first focusable element, or the panel itself for text-only content (`accessibility` §5.1)
- Give an icon-only trigger an `aria-label`

> **Known issue — focus and accessible name.** The kit component does not move focus into the panel when it opens, so the focus rule above isn't met out of the box. Keyboard users can still Tab from the trigger into the panel content. Its `aria-labelledby` only finds a name when you use the `heading` attribute: with `slot="heading"` or no heading, the dialog has no accessible name. Use the `heading` attribute where you can, and note the focus gap in the build summary.
- Panel is not a focus trap — users can Tab through panel content and out
- Never use `role="tooltip"` on a popover — Tooltip and Popover are distinct ARIA patterns
- Text links in the body follow `text-link` accessibility rules (§1.11)
- All panel text meets 4.5:1 contrast against the panel background
- Do not use `aria-hidden` on body content that the user may need to read

---

### 1.10 Content Rules

- **Heading**: sentence case; concise (2–5 words); no trailing punctuation; must add information beyond the trigger label
- **Body**: plain prose or a short bulleted list; maximum 3–4 lines before the popover becomes too heavy; don't repeat the trigger label verbatim
- **Text links (if any)**: maximum 3; all `<ads-text-link>` elements in one popover share the same `variant` (`brandalt` or `secondary`) — never mix
- **Actions (if any)**: right-align within the body slot using flexbox; keep to 1–2 actions max; Secondary, Tertiary, or Ghost buttons only — never a Brand Primary inside a popover
- **Slotted components**: any ADS component is allowed in the body, but if the content needs to scroll, use a Modal instead
- **Never put required form validation** in a popover — it may be missed

---

### 1.11 Guardrails

- ✅ Use for supplemental, structured content that needs heading + body
- ✅ Use when content includes links or interactive elements
- ✅ Use when touch-accessibility matters (click trigger, not hover)
- ✅ On small viewports (<800px) prefer `top*` / `bottom*` placements and pick the `-start` / `-end` alignment that keeps the panel inside the viewport — there is no automatic flipping
- ✅ Keep one popover open at a time
- ✅ Use `<ads-popover>` from the kit
- ❌ Don't build the panel, caret and dismiss logic by hand
- ❌ Don't open a popover on hover — that is a Tooltip
- ❌ Don't place a Brand Primary button inside a popover
- ❌ Don't nest popovers
- ❌ Don't use for single-sentence plain text — use Tooltip
- ❌ Don't use for confirmations or critical decisions — use Modal
- ❌ Don't hide task-essential information in a popover
