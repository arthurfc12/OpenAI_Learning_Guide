---
name: contained-list
description: "ADS Contained List component (ads-contained-list, ads-contained-list-item): kinds, sizes, start/end slots, header action, interactive and disabled rows, tokens, and accessibility. Use when building or reviewing a grouped list of rows in a section, panel, or card — team members, files, settings, saved items."
---

# ADS Contained List

This skill covers the ADS Contained List component. It depends on `foundation` — all token values, radius rules, spacing, motion, and accessibility rules defined there apply here.

> Always run the **Pre-build Checklist** from `foundation` before finalising any Contained List instance.

---

## 1. Contained List

### 1.1 Overview

A structured list that groups related rows under an optional header inside a managed container. Two cooperating custom elements:

- **`<ads-contained-list>`** — the container: optional header row, border model, and size propagation to every child item.
- **`<ads-contained-list-item>`** — one row: primary label, optional sublabel, a `start` slot (left) and an `end` slot (far right).

ADS Hub page: `Components/Contained-list.html` (Hub only — not shipped with this plugin).
Web component: `ads-spec-contained-list.js`.

---

### 1.2 When to Use

| Situation | Rationale |
|---|---|
| Related items under a labelled section | The header row gives the group a visible label |
| Rows that need a leading icon or avatar | The `start` slot aligns it without custom CSS |
| Rows that need trailing actions or metadata | The `end` slot pins it to the far right |
| Selectable / clickable entries | `interactive` adds hover and focus states and fires `ads-list-item-click` |
| Settings panels, file lists, team lists, tag lists | Classic contained-list content |

---

### 1.3 When Not to Use

- **Tabular data or more than one column header** — use `table`.
- **Navigation** — use `header`, `navbar-link`, or `menu-bar`.
- **Hierarchical data** — never nest list items more than one level; there is no tree mode.
- **Plain body-copy lists** (bullets or numbers in running text) — use the kit's content list component (`kit/spec-components/ads-spec-list.js`), a light-DOM wrapper that styles a native `<ul>` or `<ol>` with ADS square markers. No skill covers it yet — follow its header comment.
- **More than ~20 rows** — paginate (`pagination`) or virtualise.
- **Lists inside a temporary layer** (popover, dropdown menu) — use `dropdown` or `popover`.

---

### 1.4 Anatomy

```
[ ② Header row: ③ Header label                       ④ header-action? ]   ← --contained-list-header-background
──────────────────────────────────────────────────────────────────────    ← ① container border
[ ⑥ start? ][ ⑦ Primary label / ⑧ Sublabel?               ][ ⑨ end? ]   ← ⑤ item row
───────────────────────────────────────────────────────────────────────   ← item divider (none after last row)
[ ⑥ start? ][ ⑦ Primary label / ⑧ Sublabel?               ][ ⑨ end? ]
```

| # | Part | Required | Notes |
|---|---|---|---|
| 1 | Container | Yes | Border model set by `kind` |
| 2 | Header row | No | Rendered only when `label` is set |
| 3 | Header label | No | 14 / 20px (`--typeramp-body-sm-*`), weight 600, `--contained-list-header-text` |
| 4 | Header action | No | `slot="header-action"` — right side of the header. Not inside a card (`card` §1.12) |
| 5 | Item row | Yes (≥ 1) | `<ads-contained-list-item>` |
| 6 | Start slot | No | Icon (20×20px), avatar, or SVG — 12px gap to the label |
| 7 | Primary label | Yes | 18 / 20px (`--typeramp-uitext-lg-*`); truncates with an ellipsis except at `lg`, where it wraps |
| 8 | Sublabel | No | 16 / 20px (`--typeramp-uitext-md-*`), `--contained-list-item-text-secondary` |
| 9 | End slot | No | Action, tag, or short text — 8px gap from the label |

---

### 1.5 Kinds & Sizes

**Kind** — set on `<ads-contained-list>`:

| Kind | Border model | Use when |
|---|---|---|
| `on-page` (default) | Top border only, no box | The list sits flush in a content column or inside a card |
| `inset` | Full 1px border box | The list is a self-contained panel lifted from the page |

> **Inset radius:** the Hub component draws `inset` with a 4px radius. ADS requires `--radius-square` on all UI components, so always override the token (see §1.14).

**Size** — set on `<ads-contained-list>`, propagated to every item:

| Size | Item min-height | Header min-height | Use when |
|---|---|---|---|
| `sm` | 32px | 32px | Dense, **read-only** lists; no sublabels (they clip) |
| `md` (default) | 48px | 40px | Standard density |
| `lg` | 64px | 48px | Comfortable reading; sublabels and wrapping labels |

Interactive lists use `md` or `lg` — a 32px `sm` row is below the 44px touch-target minimum (`foundation` §12).

---

### 1.6 Props / API (web component)

#### `<ads-contained-list>` Attributes

| Attribute | Type | Default | Description |
|---|---|---|---|
| `kind` | `"on-page"\|"inset"` | `"on-page"` | Border model |
| `size` | `"sm"\|"md"\|"lg"` | `"md"` | Row and header height. Propagated to all child items on `slotchange` |
| `label` | `string` | absent | Header label text. Header is hidden when absent |

#### `<ads-contained-list-item>` Attributes

| Attribute | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | `"List item"` | **Required.** Primary text — always set it |
| `sublabel` | `string` | absent | Secondary text. Best at `lg` |
| `interactive` | boolean | absent | Row becomes focusable and clickable; enables hover/focus states |
| `disabled` | boolean | absent | Whole row drops to `opacity: 0.4`; `aria-disabled="true"`, `cursor: not-allowed`, no events |
| `size` | `"sm"\|"md"\|"lg"` | `"md"` | Set by the parent — never set manually |

#### `<ads-contained-list>` Slots

| Slot | Description |
|---|---|
| *(default)* | `<ads-contained-list-item>` elements. Only items receive size propagation. |
| `header-action` | A button, link or icon button at the far right of the header row. Visible only when `label` is set. Not used when the list sits inside a card — the action goes in the card footer (`card` §1.12). |

#### `<ads-contained-list-item>` Slots

| Slot | Description |
|---|---|
| `start` | Icon, avatar or SVG left of the label. Wrapper hidden when empty. |
| `end` | Action, tag or text right of the label. Wrapper hidden when empty. |

#### Events

| Event | Fires on | Bubbles | Detail | When |
|---|---|---|---|---|
| `ads-list-item-click` | `<ads-contained-list-item>` | `true` (composed) | `{ label: string }` | Click, `Enter`, or `Space` on an interactive, non-disabled row |

#### CSS Parts

Container: `container`, `header`, `header-label`, `list`. Item: `item`, `start`, `text`, `label`, `sublabel`, `end`.

---

### 1.7 Content Variants

All variants are built from the same item — no variant attribute.

| Variant | How |
|---|---|
| Default | `label` only |
| Two-line | `label` + `sublabel` (use `lg`) |
| Leading slot | `slot="start"` icon or avatar |
| Trailing slot | `slot="end"` — action, tag, or second text value |
| Leading + trailing | Both slots |

---

### 1.8 Behavior & Interactions

- **Size propagation** is JavaScript-driven — the container sets `size` on each slotted item on `slotchange` (the shadow boundary blocks a CSS cascade).
- **Slots** reveal their wrapper only when content is assigned — an empty slot takes no space.
- **Dividers** sit at the bottom of each row; the last row has none, so `inset` never shows a double border.
- **Interactive rows** are each a tab stop (`tabindex="0"`, `role="button"`); `Enter` and `Space` fire the same `ads-list-item-click` as a mouse click (`Space` does not scroll). There is no arrow-key navigation.
- **Hover** background transition: `--duration-fast` + `--easing-standard`.

---

### 1.9 States

| State | Background | Notes |
|---|---|---|
| Rested | `--contained-list-item-background` | White in light mode — rows are not transparent |
| Hover | `--contained-list-item-background-hover` | `interactive` rows only |
| Focus (`:focus-visible`) | unchanged | 2px `--global-border-color-focus` outline, `outline-offset: -2px` (inset, so the container does not clip it — the inset ring for rows and cells, `foundation` §12) |
| Disabled | unchanged | Whole row at `opacity: 0.4`; `cursor: not-allowed`, no events. The kit doesn't use `--contained-list-item-text-disabled` |
| Selected | `--contained-list-item-background-selected` | **No attribute in the Hub component** — the token exists for manual use. A true single-select list needs design review |

---

### 1.10 Dark Mode

Add `data-theme="dark"` to any ancestor. Every `--contained-list-*` colour token maps to a `--global-*` token that flips automatically — no overrides in component code.

| Element | Light | Dark |
|---|---|---|
| Item background | white | black |
| Header / hover background | neutral-100 | neutral-500 |
| Container border | neutral-200 | neutral-400 |
| Item divider | neutral-100 | neutral-500 |
| Primary / secondary text | black / neutral-500 | white / neutral-100 |

---

### 1.11 Responsive Behavior

- Lists are block-level and fill their container at every width.
- On mobile, prefer `md` — scannable without excessive scrolling and still touch-safe.
- Keep `end` slots short; on narrow viewports collapse multiple trailing actions into a single overflow icon button.
- Labels truncate at `sm` / `md` — use `lg` where full text must wrap (`accessibility` §3.2 reflow).

---

### 1.12 Accessibility

- Every item needs a meaningful `label` — it is the row's accessible name.
- **Never combine `interactive` with a focusable control in the `end` slot.** The row is already a `role="button"`; a nested button is an invalid nested interactive control. Choose one: the whole row is the action, **or** the row is read-only with an `end`-slot action.
- `start`-slot icons are `aria-hidden="true"` unless they carry meaning not present in the label.
- Disabled rows set `aria-disabled="true"`; explain why nearby if the reason is not obvious.
- The header label is visual only (no heading semantics). If the list starts a document section, precede it with a real heading instead of relying on `label`.
- Focus is always visible — never override the focus outline away.

---

### 1.13 Token Mapping

| Token | Value | Purpose |
|---|---|---|
| `--contained-list-header-background` | `--global-background-surface-secondary` | Header row background |
| `--contained-list-header-text` | `--global-text-headline-color-primary` | Header label |
| `--contained-list-item-background` | `--global-background-surface-primary` | Row background |
| `--contained-list-item-background-hover` | `--global-background-surface-secondary` | Row hover |
| `--contained-list-item-background-selected` | `--global-background-surface-tertiary` | Selected row (manual) |
| `--contained-list-item-text-primary` | `--global-text-body-color-primary` | Primary label |
| `--contained-list-item-text-secondary` | `--global-text-body-color-secondary` | Sublabel |
| `--contained-list-item-text-disabled` | `--global-text-body-color-tertiary` | Disabled label — defined but not used by the kit (it dims the row with `opacity: 0.4`) |
| `--contained-list-border-color` | `--global-border-color-200` | Container border |
| `--contained-list-divider-color` | `--global-border-color-100` | Row divider |
| `--contained-list-item-height-sm/md/lg` | 32 / 48 / 64 | Row min-height |
| `--contained-list-header-height-sm/md/lg` | 32 / 40 / 48 | Header min-height |
| `--contained-list-item-padding-horizontal` | `--global-gap-sm` (16) | Row and header side padding |
| `--contained-list-start-gap` | 12 | Start slot → label |
| `--contained-list-end-gap` | 8 | Label → end slot |
| `--contained-list-corner-radius` | 4 in the Hub → **override to 0** | Inset border radius |

Length tokens are px values — use them directly, with no `calc()`.

---

### 1.14 Implementation Notes

```css
/* Required once per page: ADS components are square-cornered (foundation §5) */
ads-contained-list { --contained-list-corner-radius: 0; }
```

```html
<!-- Read-only list with header action and start-slot icons -->
<ads-contained-list label="Files" size="lg">
  <ads-button slot="header-action" variant="ghost" size="sm" label="Add file"></ads-button>
  <ads-contained-list-item label="Report Q3.pdf" sublabel="Modified 2 hours ago">
    <svg slot="start" width="20" height="20" aria-hidden="true"><!-- file icon --></svg>
  </ads-contained-list-item>
  <ads-contained-list-item label="Budget 2026.xlsx" sublabel="Shared by Alex">
    <svg slot="start" width="20" height="20" aria-hidden="true"><!-- spreadsheet icon --></svg>
  </ads-contained-list-item>
</ads-contained-list>

<!-- Interactive list: the whole row is the action, so no end-slot controls -->
<ads-contained-list label="Permissions">
  <ads-contained-list-item label="View" interactive></ads-contained-list-item>
  <ads-contained-list-item label="Edit" interactive></ads-contained-list-item>
  <ads-contained-list-item label="Delete" interactive disabled></ads-contained-list-item>
</ads-contained-list>
```

```js
// One listener on the container handles every interactive row (the event bubbles)
document.querySelector('ads-contained-list').addEventListener('ads-list-item-click', (event) => {
  console.log('Row activated:', event.detail.label);
});
```

---

### 1.15 Constraints & Guardrails

| ✅ Do | ❌ Don't |
|---|---|
| Set `size` and `kind` on `<ads-contained-list>` | Set `size` on individual items |
| Override `--contained-list-corner-radius` to 0 | Ship the Hub's 4px inset radius |
| Use `md` or `lg` for interactive rows | Make `sm` (32px) rows interactive |
| Make either the row or an `end`-slot control the action | Put a button in the `end` slot of an `interactive` row |
| Use SM Brand Ghost / Tertiary or icon buttons in `header-action` and `end` | Put a Brand Primary button in a list |
| Keep lists one level deep | Nest lists or build trees with indentation |
| Use `on-page` inside a card | Put an `inset` box inside a card |
| Put a list's action in the card footer when the list is inside a card | Use `header-action` inside a card |
| Use tokens for every colour | Hard-code hex values or restyle the shadow internals |

> **Contained list inside a card:** see `card` §1.12 for the composition rules (white card surface, vertical padding, `on-page` kind, no `header-action` — the action goes in the card footer).
