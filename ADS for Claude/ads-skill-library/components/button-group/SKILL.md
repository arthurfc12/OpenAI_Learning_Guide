---
name: button-group
description: "ADS Button Group and Content Switcher: 2–4 joined, selectable buttons (`<ads-button-group>`), and the segmented control that switches between views of the same content (`<ads-content-switcher>`) — sizes, states, selection behaviour, events, and accessibility. Use when building a segmented control, content switcher, view toggle (table / list / gallery), joined toggle buttons, or a button group; load alongside the buttons skill."
---

# ADS Button Group

This skill covers the ADS Button Group component (§1) and the Content Switcher (§2), a segmented control for switching views. It depends on `foundation` and on the Button skill (`components/buttons/SKILL.md`, `buttons`) — every Button size, token, underline and focus rule applies to the buttons inside a group.

> Always run the **Pre-build Checklist** from `foundation` before finalising any button group.

> **Source of truth:** synced from the ADS Hub spec (`Spec-Button-group.md`, Oct 2026).

---

## 1. Button Group

### 1.1 Overview

A Button Group bunches together 2–4 buttons with similar actions into one joined row. A single button or several buttons may be selected; a selected button holds the Button **Selected** colours until it is deselected. The label underline is a hover cue on unselected buttons only — a selected button never shows it.

Figma: ADS Core Library 3.2 → Buttons → **Button Group** (node `44010:78210`) — 36 variants: Size (LG · MD · SM) × Type (Secondary · Tertiary · Ghost) × Container (False · True) × Layout (Horizontal · Stacked), with **Button 3** / **Button 4** booleans. Stacked variants are 320px wide with full-width buttons; resize instances to their container.

Web component (vanilla): `ads-spec-button-group.js`.

---

### 1.2 When to Use

| Context | Guidance |
|---|---|
| A small set of related, parallel actions or options | Grouping emphasises their shared context — e.g. Day · Week · Month, or Grid · List |
| One choice from a few options (single selection) | Like a segmented control: the selected button shows which option is active |
| Several independent toggles (multiple selection) | e.g. filter chips that can be on together — Open · In progress · Closed |
| Mobile screens and narrow containers | `layout="stacked"` (always a column) or `layout="auto"` (a row that stacks only when it doesn't fit) — never let the row overflow or scroll sideways |

---

### 1.3 When Not to Use

- **Tab navigation** — do not use a button group as a replacement for tabs. Use `<ads-tab>` to switch between sections of content, or the Content Switcher (§2) to switch between views of the same data.
- **More than 4 buttons** — the component holds at most 4. Grouping more is overwhelming; use a Select, Dropdown Button or a list instead.
- **Unrelated actions** — buttons for different tasks belong in a normal button row (see *Button groups* order rules in `components/buttons/SKILL.md` §1.9).
- **A primary call to action** — Button Group has no Primary type. Keep the page's primary action as a separate `<ads-button>`.

---

### 1.4 Anatomy

```
┌───────────────── ② container (optional, 16px padding, secondary background) ─────────────────┐
│  ┌──────────┬──────────┬──────────┬──────────┐                                                 │
│  │ Button   │  Button  │  Button  │  Button  │   ← ③ buttons, joined with a -1px overlap        │
│  │          │  ‾‾‾‾‾‾  │          │          │   ← ④ label (underline on hover, unselected only)│
│  └──────────┴──────────┴──────────┴──────────┘                                                 │
└─────────────────────────────────────────────────────────────────────────────────────────────────┘
① :host <ads-button-group> — role="group" wrapper (part="base")
```

| # | Part | Required? | Notes |
|---|---|---|---|
| 1 | Group wrapper | Yes | `div.bgrp` (`part="base"`), `role="group"`, `aria-label` from `label`. Inline-flex row. |
| 2 | Container | No | `container` attribute. 16px padding (`--global-icon-height-xs`, the variable Figma binds — an icon-size token used as spacing; use it as-is so the value tracks Figma) on `--global-background-surface-secondary` (neutral 100; neutral 500 in dark). |
| 3 | Button | Yes (2–4) | Native `<button>` toggle (`part="button"`, `aria-pressed`). Button sizes and Brand tokens for the chosen type. Neighbours overlap by `--button-group-gap` (-1px). |
| 4 | Label | Yes | Plain text from the item. 1px underline 4px below on **Hover of an unselected button only**. A selected button shows no underline (confirmed against the live hub, Oct 2026 — the hub spec text still says "Hover and Selected"). |

**Stacked layout** (`layout="stacked"`, or `auto` when the row doesn't fit):

```
┌──────────────────────────┐
│          Button          │   ← buttons stretch to the full group width
├──────────────────────────┤   ← -1px overlap on the block axis (one 1px line)
│          Button          │
├──────────────────────────┤
│          Button          │
└──────────────────────────┘
```

---

### 1.5 Attributes

| Attribute | Type | Default | Description |
|---|---|---|---|
| `variant` | `"secondary"` \| `"tertiary"` \| `"ghost"` | `"secondary"` | Button type, Brand palette. Invalid values fall back to `secondary` (the Figma default). |
| `size` | `"sm"` \| `"md"` \| `"lg"` | `"md"` | 32 / 40 / 52px buttons with 14 / 16 / 18px labels — the ads-button sizes. MD is the default, as for the rest of the Button family and in the Figma set. |
| `container` | boolean | absent | Adds the padded grey panel (Figma Container=True). |
| `selection` | `"single"` \| `"multiple"` | `"single"` | `single`: clicking selects that button and deselects the rest; clicking the selected one does nothing. `multiple`: each click toggles. |
| `label` | string | `""` | Accessible name for the group (`aria-label`). Not visible. |
| `disabled` | boolean | absent | Disables every button. |
| `layout` | `"horizontal"` \| `"stacked"` \| `"auto"` | `"horizontal"` | `horizontal`: one joined row (Figma Layout=Horizontal). `stacked`: one joined column that fills its container's width (Figma Layout=Stacked) — for mobile and narrow panels. `auto`: a row while it fits the host's width, stacked when it doesn't (re-checked on resize). `stacked` and `auto` make the host `display: block`. |

**Items** — one light-DOM child per button:

```html
<div data-group-item data-value="week" data-selected>Week</div>
```

| Item attribute | Description |
|---|---|
| `data-group-item` | Marks the child as a button. Text content is the label (plain text only). |
| `data-value` | Value reported in events; falls back to the label text. |
| `data-selected` | Present = selected. Kept in sync by the component on click. |
| `data-disabled` | Present = this button is disabled. |

---

### 1.6 Props / API

**Events:**

| Event | Detail | When |
|---|---|---|
| `ads-button-group-change` | `{ value, selected, values }` | After a user click changes selection. `value` = clicked item, `selected` = its new state, `values` = every selected value in DOM order. Bubbles, composed. Not fired for programmatic changes. |

**Read-only properties:** `values` — array of selected values, in DOM order. `stacked` — whether the buttons currently render stacked (always `true` for `layout="stacked"`; measured for `auto`).

---

### 1.7 Content Rules

- Keep labels to one or two words, the same length where possible — the buttons size to their labels (minimum widths 40 / 80 / 120px for SM / MD / LG).
- Use the same grammatical form for every label (all nouns, or all verbs).
- Labels are plain text — no icons inside a group button.
- 2–4 buttons. The component warns in the console above 4.

---

### 1.8 Behaviour

- **Single selection** behaves like a segmented control: exactly the clicked button becomes selected. Start with one item marked `data-selected` (Figma shows the first button selected).
- **Multiple selection** toggles each button independently; any number (including none) can be selected.
- Hover changes only unselected buttons; a selected button keeps its selected colours on hover.
- Each button is its own Tab stop; Enter / Space toggle it (native button behaviour).
- **Stacked / auto layout:** stacking is visual only — DOM order, Tab order and selection behaviour are unchanged, top to bottom. In `auto`, the component compares the row's natural width with the host's width when it renders and on every width change (ResizeObserver), and switches without a visible flash. A host hidden at render time (e.g. in an inactive tab) stays horizontal until it gets a width.
- Adding, removing or relabelling items (or changing `data-selected` / `data-disabled` from code) re-syncs automatically via a MutationObserver.

---

### 1.9 States

Each button uses the Button states for its type (Brand palette):

| State | Secondary | Tertiary | Ghost |
|---|---|---|---|
| Rested | Black fill, white text (dark: neutral 100 fill, black text) | Transparent, black border (dark: white), core purple 300 text (dark: white) | Transparent, core purple 300 text (dark: core purple 100) |
| Hover | Core purple 300 fill, white text, underline | Core purple 100 fill (dark: transparent), core purple 400 border + text (dark: white text), underline | Core purple 100 fill (dark: neutral 500), core purple 400 text (dark: white), underline |
| Selected | Core purple 400 fill, white text — no underline | Core purple 400 fill + border, white text — no underline | Core purple 100 fill, core purple 400 border + text (dark: core purple 500 fill, core purple 200 border, white text) — no underline |
| Focus | Rested + the standard Focus Block — glow, 2px white inner ring, `--focusblock-outline-outer-color-brand` outer ring to 4px (`buttons` §1.10) | same | same |
| Disabled | Neutral 200 fill, black border, neutral 400 text (dark: neutral 400 / white / neutral 200) | same | same |

---

### 1.10 Dark Mode

All colours come from the `--button-{type}-*-brand-*` tokens and `--global-background-surface-secondary`, whose dark values live in `spec-tokens.css`. Put `data-theme="dark"` on any ancestor — no component attribute is needed.

---

### 1.11 Accessibility

- Wrapper is `role="group"` — always set `label` unless a visible heading names the group (then still set `label` to the same text).
- Buttons expose `aria-pressed="true|false"`.
- Selected is exposed to assistive technology through `aria-pressed`. Visually it is the Selected fill/border — Tertiary and Ghost gain a fill or border, but Secondary's change is fill colour only (black → core purple 400), so check WCAG 1.4.1 (use of colour) where Secondary groups are used. Flagged to the hub.
- Focus Block on `:focus-visible`, drawn by the component (`outline: none` because the box-shadow replaces it); the focused button is raised (`z-index: 2`) so the ring is not covered by a neighbour.

---

### 1.12 Token Mapping

| Token | Light | Dark | Role |
|---|---|---|---|
| `--button-group-gap` | -1px | -1px | Overlap between neighbouring buttons (Figma Button Group/Gap) |
| `--global-icon-height-xs` | 16 | 16 | Container padding (the variable Figma binds) |
| `--global-background-surface-secondary` | `--color-neutral-100` (#F1F1EF) | `--color-neutral-500` (#202020) | Container fill |
| `--button-general-height-{sm\|md\|lg}` | 32 / 40 / 52 | same | Button height |
| `--button-general-min-width-{sm\|md\|lg}` | 40 / 80 / 120 | same | Button minimum width |
| `--button-general-padding-horizontal` | 24 | 24 | Left/right padding |
| `--button-general-text-{sm\|md\|lg}-size` | 14 / 16 / 18 | same | Label font size |
| `--button-general-border-width` | 1 | 1 | Border width |
| `--button-secondary-background-brand-{rested\|hover\|selected\|inactive}` | black / core-300 / core-400 / neutral-200 | neutral-100 / core-300 / core-400 / neutral-400 | Secondary fill |
| `--button-secondary-text-brand-{rested\|hover\|selected\|inactive}` | white / white / white / neutral-400 | black / white / white / neutral-200 | Secondary text |
| `--button-tertiary-background-brand-{rested\|hover\|selected\|inactive}` | transparent / core-100 / core-400 / neutral-200 | transparent / transparent / core-400 / neutral-400 | Tertiary fill |
| `--button-tertiary-border-brand-{rested\|hover\|selected\|inactive}` | black / core-400 / core-400 / black | white / core-400 / core-400 / white | Tertiary border |
| `--button-tertiary-text-brand-{rested\|hover\|selected\|inactive}` | core-300 / core-400 / white / neutral-400 | white / white / white / neutral-200 | Tertiary text |
| `--button-ghost-background-brand-{rested\|hover\|selected\|inactive}` | transparent / core-100 / core-100 / neutral-200 | transparent / neutral-500 / core-500 / neutral-400 | Ghost fill |
| `--button-ghost-border-brand-{rested\|hover\|selected\|inactive}` | transparent / transparent / core-400 / black | transparent / transparent / core-200 / white | Ghost border |
| `--button-ghost-text-brand-{rested\|hover\|selected\|inactive}` | core-300 / core-400 / core-400 / neutral-400 | core-100 / white / white / neutral-200 | Ghost text |
| `--focusblock-outline-inner-color` | `--color-neutral-white` | same | Focus Block inner ring (2px, `--focusblock-outline-inner-border`) |
| `--focusblock-outline-outer-color-brand` | `--color-brand-core-300` (#A100FF) | same | Focus Block outer ring (to 4px, `--focusblock-outline-outer-spread`) |

Secondary borders are transparent in every state except disabled (black; white in dark).

---

### 1.13 Implementation Notes

```html
<link rel="stylesheet" href="spec-tokens.css" />
<script src="ads-spec-button-group.js"></script>

<!-- Single selection (default), Tertiary, MD -->
<ads-button-group label="Time range" variant="tertiary">
  <div data-group-item data-value="day" data-selected>Day</div>
  <div data-group-item data-value="week">Week</div>
  <div data-group-item data-value="month">Month</div>
</ads-button-group>

<!-- Multiple selection, Ghost, LG, in the grey container -->
<ads-button-group label="Status filter" variant="ghost" size="lg" selection="multiple" container>
  <div data-group-item data-value="open" data-selected>Open</div>
  <div data-group-item data-value="progress">In progress</div>
  <div data-group-item data-value="closed">Closed</div>
</ads-button-group>

<!-- Responsive: a row on wide screens, a full-width column when it doesn't fit -->
<ads-button-group label="Sort by" variant="tertiary" layout="auto">
  <div data-group-item data-value="newest" data-selected>Newest</div>
  <div data-group-item data-value="oldest">Oldest</div>
  <div data-group-item data-value="popular">Most popular</div>
</ads-button-group>

<script>
  document.querySelector('ads-button-group').addEventListener('ads-button-group-change', function (e) {
    console.log(e.detail.value, e.detail.selected, e.detail.values);
  });
</script>
```

- **Not built on `<ads-button>`.** ads-button has no held selected state, so the group renders its own native toggle buttons from the same Brand tokens (contract ADR-001). Button token changes reach the group automatically; structural Button changes (sizes, underline, focus) must be mirrored in `ads-spec-button-group.js` — Button Group is part of the Button family.
- **-1px overlap.** CSS `gap` can't be negative, so every button after the first gets `margin-inline-start: var(--button-group-gap)` (-1px). Hover/selected buttons get `z-index: 1` and focus `z-index: 2` so their borders and ring draw over the neighbour.
  > These are **local stacking values inside the group's shadow DOM** (sibling order only), not page layers — the ADS `--z-*` scale (`foundation`) is for page-level layers and starts at `--z-raised` (10). Keep the raw 1 / 2 here; don't swap them for page-layer tokens.
- **Focus is preserved on click.** A selection-only change patches `aria-pressed` in place instead of re-rendering the shadow DOM.
- **Responsive groups:** prefer `layout="auto"` over media queries — it reacts to the container's width (sidebars, cards, split panes), not just the viewport. Use `layout="stacked"` when a column is always wanted, e.g. a mobile-only sheet.
- **Stacked CSS:** `.bgrp--stacked` is a flex column; buttons get `width: 100%` and `margin-block-start: var(--button-group-gap)` instead of the inline-start margin. No new tokens.
- **Full-width row:** `ads-button-group::part(base) { display: flex; } ads-button-group::part(button) { flex: 1; }` plus `ads-button-group { display: block; }`.

---

### 1.14 Constraints & Guardrails

| ✅ DO | ❌ DON'T |
|---|---|
| Use 2–4 buttons with short, parallel labels | Put 5+ buttons in a group |
| Give the group a `label` | Leave the `role="group"` unnamed |
| Mark the initial selection with `data-selected` in single mode | Start a single-selection group with nothing selected when one option is always active |
| Use the Content Switcher (§2) to switch views of the same content, or `<ads-tab>` for sections | Use a button group as tab navigation or a view switcher |
| Keep the primary page action as a separate `<ads-button>` | Look for a Primary Button Group type — there isn't one |
| Use `layout="auto"` (or `stacked`) on mobile and in narrow containers | Let a horizontal group overflow, wrap onto two lines, or scroll sideways |

---

### 1.15 ADR Notes

**Shadow-DOM buttons from Brand tokens (ADR-001)** — The Figma group nests Button instances in a held Selected state, which `<ads-button>` can't express. The group renders its own toggles reading the same `--button-*-brand-*` tokens.

**Light-DOM items, `data-selected` as state (ADR-002)** — Mirrors the `data-dropdown-item` pattern; a MutationObserver keeps the shadow buttons in sync; selection-only changes patch in place so focus isn't lost.

**-1px overlap (ADR-003)** — The new `--button-group-gap` token (-1px) mirrors the Figma Button Group/Gap variable, applied as a negative inline-start margin.

**Stacked layout (ADR-005)** — `layout="stacked" | "auto"` adds a full-width column for mobile and narrow containers; `auto` stacks only when the row doesn't fit, measured with a ResizeObserver. Figma has the matching Layout = Horizontal | Stacked axis; `auto` is code-only (pick Horizontal or Stacked per breakpoint in Figma).

**Default size MD (ADR-004)** — Confirmed default, matching Button, Icon Button, Dropdown Button and Split Button. The Figma set's default variant is MD too (MD rows sit top-left); set `size="lg"` explicitly for the larger buttons.

---

## 2. Content Switcher

### 2.1 Overview

A Content Switcher is a segmented control. It switches between two or more views of the same content — for example Table · List · Gallery. Only one option is active at a time. A sliding indicator moves to the selected option.

It doesn't manage panels. It fires an event, and the page shows or hides the matching content.

Web component (vanilla): `ads-spec-content-switcher.js`. It registers two elements: `<ads-content-switcher>` (the track) and `<ads-cs-option>` (one hidden marker element per option, read by the parent).

### 2.2 Button Group or Content Switcher?

| Need | Use |
|---|---|
| Switch between views of the same data (table vs list), or two modes of one section | Content Switcher |
| Choose one or several options that act like toggle buttons (filters, time range) | Button Group (§1) |
| Move between separate sections or pages of content | `tabs` |

**When not to use the Content Switcher:** navigation between pages (use `tabs` or navigation), form choices (use `radio`), on/off (use `toggle`), or more than six options (use `select` or `tabs`).

### 2.3 Attributes

**`<ads-content-switcher>`:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `variant` | `"text"` \| `"icon"` | `"text"` | `text` shows each option's label. `icon` shows each option's icon, with the label as a tooltip on hover. The icon variant needs `ads-spec-tooltip.js` loaded first. |
| `size` | `"sm"` \| `"md"` \| `"lg"` | `"md"` | The track matches the Button height: 32 / 40 / 52px. Items sit 5px inside it. Icons are 16 / 20 / 24px. |
| `inverse` | boolean | absent | Inverse style for dark, brand or gradient surfaces: transparent track, purple indicator, white labels. |

**`<ads-cs-option>`** — a hidden marker element; the parent reads these attributes:

| Option attribute | Type | Default | Description |
|---|---|---|---|
| `value` | string | — | Machine-readable value. Required. |
| `label` | string | `value` | Visible label (text variant) or tooltip (icon variant) |
| `selected` | boolean | absent | The selected option. Kept in sync by the parent. If none is set, the first enabled option is selected. |
| `disabled` | boolean | absent | Makes the option non-interactive |

**Icon (icon variant):** put an `<svg slot="icon">` inside each `<ads-cs-option>`. The parent copies it into the button. `<ads-cs-option>` has no shadow DOM, so this is a marker, not a real slot.

**Events:**

| Event | Detail | Fires when |
|---|---|---|
| `ads-content-switcher-change` | `{ value, index, label }` | The user changes the selection — by click or arrow keys. Bubbles, composed. Not fired when page script sets `selected`. |

**Read-only property:** `value` — the selected option's value.

**CSS parts:** `track` (the outer container) and `option-{value}` (each button).

### 2.4 Behaviour

- Click an option to select it. ← / → move and select, wrapping around. Home / End go to the first and last option.
- The indicator slides on the ADS Medium motion tier (`--duration-moderate`, `--easing-moderate`). It is instant with `prefers-reduced-motion`.
- Square corners: `--content-switcher-container-corners` and `--content-switcher-item-corners` are 0.
- Dark mode: put `data-theme="dark"` on any ancestor. The default indicator is black in light mode and purple in dark mode.

```html
<script src="ads-spec-tooltip.js"></script>          <!-- icon variant only -->
<script src="ads-spec-content-switcher.js"></script>

<ads-content-switcher size="md">
  <ads-cs-option value="table" label="Table" selected></ads-cs-option>
  <ads-cs-option value="list" label="List"></ads-cs-option>
  <ads-cs-option value="gallery" label="Gallery"></ads-cs-option>
</ads-content-switcher>

<script>
  document.querySelector('ads-content-switcher').addEventListener('ads-content-switcher-change', (e) => {
    showView(e.detail.value);   // the page shows the matching view
  });
</script>
```

### 2.5 Accessibility

> **Known issue — Content Switcher roles and name (Hub component).** The buttons use `role="tab"` and `aria-selected`, but they sit in a `role="group"` (not a `tablist`) with a fixed `aria-label="Content switcher"` that can't be changed. Every option is also its own Tab stop. Screen readers may announce the options oddly, and the group name doesn't say what it switches. Until the Hub fixes it: put a visible label or heading next to the switcher that says what it controls, keep option labels clear, and give the views it shows a heading.

- Use the text variant where you can. In the icon variant the label is only a tooltip, so choose icons whose meaning is obvious.
- Labels are short nouns, the same form for every option.

