---
name: genai-sidebar
description: "ADS Gen AI Sidebar: the collapsible navigation panel for Gen AI surfaces, built with the kit's ads-sidebar, ads-sidebar-section, and ads-sidebar-item — New chat, primary nav, Recents and other sections, row options menu, Settings & more, a 64px collapsed rail, and a mobile overlay. Covers setup, API, widths, states, light and dark tokens, behaviour, and accessibility. Use when building a chat or agent sidebar, conversation history list, or collapsible Gen AI navigation."
---

# ADS Gen AI Sidebar

This skill covers the Gen AI Sidebar. Build it with the kit's `<ads-sidebar>` component. It
depends on `foundation` — all token values, radius, spacing, motion, and accessibility rules
defined there apply here.

> Always run the **Pre-build Checklist** from `foundation` before finalising any Gen AI
> Sidebar instance.

Related: the product lockup in the header is `product-lockup`; buttons follow `buttons`;
rail labels use `tooltip`; the row menus use `dropdown`.

---

## 1. Gen AI Sidebar

### 1.1 Overview

The left-hand panel of a Gen AI interface. One file, `ads-spec-sidebar.js`, defines three
elements:

| Tag | What it is |
|---|---|
| `<ads-sidebar>` | The panel: header (brand + collapse button), New chat button, primary nav, scrolling sections, Settings & more footer |
| `<ads-sidebar-section>` | A titled, collapsible group of rows (for example Recents) |
| `<ads-sidebar-item>` | One row: optional icon, label, optional ⋮ options menu |

Three widths: **Standard** 320px, **Min** 264px (the narrowest the expanded panel may be
laid out to), **Collapsed** 64px (an icon rail). On mobile it becomes a hamburger button
that opens the panel as an overlay.

Use these components — don't hand-build the sidebar (`core/design/SKILL.md` §2b).

---

### 1.2 When to Use

| Situation | Rationale |
|---|---|
| Chat or agent product with history | Lets users return to earlier conversations |
| Several agents, projects, or workspaces | One place to switch context |
| Desktop Gen AI layouts | Persistent navigation beside the chat and `canvas` |

### 1.3 When Not to Use

- **Site-wide navigation** — use `header` / `menu-bar`.
- **Temporary, task-scoped panels** (filters, details) — use `drawer`.
- **Hierarchical file or content trees** — use a tree navigation pattern, not this list.

---

### 1.4 Anatomy

```
┌──────────────────────────────┐
│ [brand]                 [⇤]  │  ① Header — slot="brand" + collapse button
│ [+ New chat]                 │  ② New chat — Brand Tertiary SM ads-button
│ ┃[▣] Chats                   │  ③ Primary nav — slot="nav" items (selected: fill + left bar)
│  [▢] Projects                │
│ ──────────────────────────── │
│ Recents                  ⌃   │  ④ <ads-sidebar-section label="Recents">
│  Campaign performance    ⋮   │  ⑤ <ads-sidebar-item options> — text-only row
│  Draft onboarding email      │
│                              │
│ [⚙] Settings & more          │  ⑥ Footer — menu with a Mode (light/dark) row
└──────────────────────────────┘
```

---

### 1.5 Setup

Load the sidebar's dependencies first:

```html
<link rel="stylesheet" href="spec-tokens.css" />
<script src="ads-spec-button.js"></script>
<script src="ads-spec-icon-button.js"></script>
<script src="ads-spec-scrollbar.js"></script>
<script src="ads-spec-dropdown.js"></script>
<script src="ads-spec-tooltip.js"></script>
<script src="ads-spec-sidebar.js"></script>

<ads-sidebar label="Assistant navigation">
  <ads-sidebar-item slot="nav" icon="chat" label="Chats" value="chats" selected></ads-sidebar-item>
  <ads-sidebar-item slot="nav" icon="folder" label="Projects" value="projects"></ads-sidebar-item>
  <ads-sidebar-section label="Recents">
    <ads-sidebar-item label="Campaign performance review" value="chat-1" options></ads-sidebar-item>
    <ads-sidebar-item label="Draft onboarding email" value="chat-2" options></ads-sidebar-item>
  </ads-sidebar-section>
</ads-sidebar>
```

```js
const sidebar = document.querySelector('ads-sidebar');
sidebar.addEventListener('ads-sidebar-select', (e) => loadView(e.detail.value));
sidebar.addEventListener('ads-sidebar-new-chat', () => startNewChat());
sidebar.addEventListener('ads-sidebar-item-action', (e) => handleRowAction(e.detail.action, e.detail.value));
```

To put a logo or product lockup in the header, slot it: `<ads-product-lockup slot="brand">`
(load its script too). Slotted brand elements get a `compact` attribute on the rail.

---

### 1.6 `<ads-sidebar>` API

**`<ads-sidebar>` attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `collapsed` | boolean | absent | 64px icon rail. Toggled by the header button, and by clicking anywhere on the rail |
| `device` | `"desktop" \| "mobile"` | `"desktop"` | `mobile` shows only a hamburger button; `open` shows the panel as an overlay |
| `open` | boolean | absent | Mobile only — the overlay is visible. Escape closes it |
| `label` | string | `"Workspace navigation"` | Accessible name of the `<nav>` landmark |
| `new-chat-label` | string | `"New chat"` | New chat button text |
| `settings-label` | string | `"Settings & more"` | Footer button text |
| `hide-settings` | boolean | absent | Removes the footer button |

**`<ads-sidebar>` slots:**

| Slot | Description |
|---|---|
| `brand` | Optional logo or product lockup in the header. On the rail it shows at rest and swaps to the expand button on hover or focus |
| `nav` | Primary nav: `<ads-sidebar-item>` elements with an `icon` |
| (default) | `<ads-sidebar-section>` elements, in a scrolling area |

**`<ads-sidebar>` events** (bubble, composed):

| Event | Detail | Fires when |
|---|---|---|
| `ads-sidebar-toggle` | `{ collapsed, open }` | The rail collapses or expands, or the mobile overlay opens or closes |
| `ads-sidebar-new-chat` | — | New chat is activated. Cancelable; by default it clears every selected row |
| `ads-sidebar-select` | `{ value, label, group, item }` | A row is chosen (`group` is `"nav"` or `"section"`). Cancelable; by default it selects the row (see §1.9) |
| `ads-sidebar-item-action` | `{ action, value, label, item }` | A row's ⋮ menu item is chosen (`pin`, `rename`, `delete`, or a custom `data-action`) |
| `ads-sidebar-settings-select` | `{ value, label }` | A Settings & more menu item is chosen |
| `ads-sidebar-mode-change` | `{ mode, previous }` | The Mode row is chosen. Cancelable — see the known issue in §1.9 |

**Methods:** `toggle()` collapses or expands the rail (or opens or closes the mobile
overlay); `closeMenus()` closes an open row or settings menu; `select(rowOrValue)` selects a
row from code without an event and returns whether it was found; `clearSelection(scope?)`
clears every selected row, or only section rows with `'section'`.

---

### 1.7 `<ads-sidebar-section>` and `<ads-sidebar-item>` API

**`<ads-sidebar-section>` attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `label` | string | — | The section title (14px / 600) |
| `collapsed` | boolean | absent | Hides the rows and turns the chevron. The title is a button that toggles it |

**`<ads-sidebar-section>` events** (bubble, composed):

| Event | Detail | Fires when |
|---|---|---|
| `ads-sidebar-section-toggle` | `{ label, collapsed }` | The section title is activated |

Sections are hidden on the collapsed rail.

**`<ads-sidebar-item>` attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `label` | string | — | The row text (16px / 400). Truncates with an ellipsis |
| `value` | string | `label` | The value reported in events |
| `icon` | `"chat" \| "folder" \| "note_stack" \| "schedule"` | — | Leading icon — outlined at rest, filled on hover, focus and selected. Omit for text-only rows (Recents) |
| `selected` | boolean | absent | The current row: brand fill and a 4px left bar |
| `options` | boolean | absent | Shows a ⋮ button (on hover, focus and selected) that opens a Pin chat / Rename / Delete menu |
| `disabled` | boolean | absent | Not interactive; 40% opacity |
| `rail` | boolean | set by `<ads-sidebar>` | Set on every row while the sidebar is collapsed. Don't set it by hand |

**`<ads-sidebar-item>` events** (bubble, composed):

| Event | Detail | Fires when |
|---|---|---|
| `ads-sidebar-item-select` | `{ value, label, item }` | The row is activated. `<ads-sidebar>` handles it and fires `ads-sidebar-select` |

**Custom row menu.** Children with `slot="menu"` replace Pin chat / Rename / Delete. Each
child is one menu item: its text is the label, `data-action` is the action reported in
`ads-sidebar-item-action`, `data-icon` names an icon (`edit`, `delete`, `share`,
`content_copy`, `push_pin`), and `data-critical` colours the icon with the status colour.

```html
<ads-sidebar-item label="Q3 view" value="q3" options>
  <span slot="menu" data-action="duplicate" data-icon="content_copy">Duplicate</span>
  <span slot="menu" data-action="remove" data-icon="delete" data-critical>Remove</span>
</ads-sidebar-item>
```

---

### 1.8 Widths, States & Tokens

| Width | Value | Token |
|---|---|---|
| Standard | 320px | `--gen-ai-sidebar-width-standard` |
| Min | 264px — collapse rather than go narrower | `--gen-ai-sidebar-width-min` |
| Collapsed | 64px — icons only; labels in tooltips | `--gen-ai-sidebar-width-collapsed` |

| Row state | Treatment |
|---|---|
| Rested | Transparent fill, primary text, secondary icon |
| Hover | Brand fill (`--gen-ai-sidebar-nav-item-background-hover`), filled icon |
| Selected | Brand fill + 4px left bar (`--gen-ai-sidebar-nav-item-accent`) + `aria-current="true"` |
| Focus | ADS Focus Block; a selected row keeps its fill |

| Token | Light | Dark |
|---|---|---|
| `--gen-ai-sidebar-container-background` | `#F1F1EF` | `#202020` |
| `--gen-ai-sidebar-text-primary` | `#000000` | `#FFFFFF` |
| `--gen-ai-sidebar-icon-secondary` | `#555555` | `#CFCFCF` |
| `--gen-ai-sidebar-nav-item-background-hover` | `#E6DCFF` | `#7500C0` |
| `--gen-ai-sidebar-nav-item-accent` | `#A100FF` | `#C2A3FF` |

Rows are at least 44px tall (`--gen-ai-sidebar-tap-target`) with 16px side padding. The
container has 16px padding and square corners. The selected row's left bar is a selection
marker, not the card accent bar (`core/design/SKILL.md` §6).

---

### 1.9 Behaviour

- **Collapse / expand** — the header button (or a click anywhere on the rail) toggles
  `collapsed`. On the rail, each row shows its label in a tooltip on hover and focus.
- **Selection** — nav rows are one group. Choosing a nav row clears section rows; choosing a
  section row leaves the nav as it is. Call `preventDefault()` on `ads-sidebar-select` to
  handle selection yourself. After loading a conversation, move focus to its heading
  (`accessibility` §5.1).
- **New chat** — clears every selected row by default; the page starts the new chat.
- **Overflow** — sections scroll inside the panel; the header, New chat and nav stay fixed.
- **Persist state** — remember collapsed or expanded for the session (listen for
  `ads-sidebar-toggle`).

> **Known discrepancy — the width animates (Hub component).** Collapsing animates the
> sidebar's `width` over `--duration-moderate`, and section bodies animate their height.
> `foundation` motion rules don't animate layout properties. Both are switched off under
> `prefers-reduced-motion: reduce`. Use the component as it is; this is a Hub question.
>
> **Known issue — Mode row changes the whole page (Hub component).** The Settings & more menu
> has a Mode row. By default it sets `data-theme` on `<html>`, saves the choice in
> `localStorage` (`ads-theme`), and fires a `theme-change` event on `document` with detail
> `{ theme }`. If the page scopes the theme to part of the page, or has its
> own theme switch, call `preventDefault()` on `ads-sidebar-mode-change` and apply `mode`
> yourself.
>
> **Known discrepancy — rows are buttons, not links (Hub component).** Every row is a
> `<button>` with `aria-current="true"`, so a conversation has no URL: it can't be opened in a
> new tab or bookmarked. Load the view in the `ads-sidebar-select` handler, and update the
> page URL yourself if the product needs deep links.

---

### 1.10 Accessibility

The component provides:

```
□ A <nav> landmark named by `label`; primary nav rows in a named group
□ Rows are native buttons; the selected row has aria-current="true"
□ Section titles are buttons with aria-expanded; collapsed rows are inert
□ Collapse, New chat and settings buttons have accessible names; on the rail, rows show their label in a tooltip
□ ⋮ buttons are named "Options for [label]" and open a menu (aria-haspopup)
□ ADS Focus Block on rows, ⋮ buttons and footer controls
```

The page must:

```
□ Set `label` to name the navigation ("Assistant navigation")
□ Set real labels — every row keeps its name on the rail through aria-label
□ Move focus to the loaded conversation's heading after a selection
□ On mobile, return focus to the hamburger button when the overlay closes
```

The ⋮ button is 24×24px — the WCAG 2.2 minimum. Selection is shown by the left bar and
`aria-current`, not by fill colour alone.

---

### 1.11 Responsive

| Breakpoint | Behaviour |
|---|---|
| Large and up (≥ 1280px) | Standard 320px, expanded by default. Below 1600px it collapses while a split canvas is open (below) |
| Medium (720–1279px) | `collapsed` by default; expands beside the content |
| Small (< 720px) | `device="mobile"`: a hamburger button; `open` shows the overlay |

The breakpoints are a library default — set `collapsed` and `device` from your own media
queries; the component doesn't switch by itself.

**Sharing the row.** The sidebar shares the app row with the conversation column and, when
open, a split `canvas` or a docked `show-thinking` panel:

- **Split canvas open below 1600px** — collapse the sidebar to its 64px rail while the canvas
  is open, and put it back the way the user had it when the canvas closes. The chat column
  never gets narrower than 328px. The full rule and CSS are in `canvas` §1.12.
- **Show Thinking** — docks on the right of the row from 1280px; below that it opens as a
  drawer over the page, so the sidebar keeps its width (`show-thinking` §1.10).

---

### 1.12 Constraints & Guardrails

| ✅ DO | ❌ DON'T |
|---|---|
| Use `<ads-sidebar>`, `<ads-sidebar-section>` and `<ads-sidebar-item>` | Hand-build the panel with `<aside>` and page CSS |
| Load button, icon button, scrollbar, dropdown and tooltip scripts first | Load only `ads-spec-sidebar.js` — New chat and the menus render blank |
| Keep the expanded width ≥ 264px | Squeeze labels below the min width — collapse instead |
| Collapse to the rail while a split canvas is open below 1600px | Squeeze the chat column below 328px to keep the sidebar open |
| Keep exactly one selected row per group | Show several rows as selected |
| Give nav rows an `icon` so the rail has something to show | Put text-only rows in the `nav` slot |
| Keep the screen's single Brand Primary button in the main panel | Add a Brand Primary button to the sidebar (New chat is Brand Tertiary) |
| Cancel `ads-sidebar-mode-change` when the page owns the theme | Let the Mode row fight another theme switch |
