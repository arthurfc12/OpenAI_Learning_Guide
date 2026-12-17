---
name: table
description: "ADS Table and Data Table (ads-data-table): anatomy, density, cell/header/status/highlight tokens, full state matrix, focus ring, sort/filter/selection/pagination API, column layout, alignment, and accessibility. Use when building or reviewing any table, data table, or data grid of rows and columns."
---

# ADS Table

This skill covers the ADS Table — both the `<ads-data-table>` web component and hand-built semantic `<table>` markup styled with the same `--table-*` tokens. It depends on `foundation` — all token values, spacing, motion, and accessibility rules defined there apply here. Status cells use the status tag (`tag` §2); the toolbar filter is `search`.

> Always run the **Pre-build Checklist** from `foundation` before finalising any Table instance.

---

## 1. Table

### 1.1 Overview

A structured component for displaying rows and columns of data. Three density tiers, status-coloured and highlighted rows, header hover/focus, and — in `<ads-data-table>` — built-in sort, filter, column visibility, row selection, and pagination.

ADS Hub page: `Components/Data-table.html` (Hub only — not shipped with this plugin).
Web component: `ads-spec-data-table.js` (spec/prototype implementation; contract: `Spec Contracts/ads-spec-data-table.contract.tsx`).

**Two build paths:**
- **`<ads-data-table>`** — when the prototype needs sort / filter / select / paginate out of the box. Composes `ads-checkbox`, `ads-pagination`, `ads-search`, and `ads-dropdown` inside its shadow DOM.
- **Hand-built `<table>`** — static or lightly interactive tables. Use the tokens, states, and implementation rules in §1.7–§1.11.

> **`<ads-data-table>` cells are plain text.** The kit escapes every cell value, so a cell can't hold a link, a button or a status tag. If the table needs status tags (§1.12) or row actions (§1.12), build it by hand.

---

### 1.2 When to Use

| Situation | Rationale |
|---|---|
| Comparing records across the same attributes | Rows and columns make values scannable side by side |
| Data that users sort, filter, or select | `<ads-data-table>` provides these behaviours built in |
| Status per record (on track, at risk) | Status rows and in-cell status tags carry meaning per row |

---

### 1.3 When Not to Use

- **Page or card layout** — never use a table for layout; use the grid in `foundation`.
- **Trends or proportions** — use a chart (`datavis`).
- **A handful of label/value pairs** — use a description list or card content.

---

### 1.4 Anatomy

```
┌──────────────────┬──────────────────┬──────────────────┐
│ ① Column header  │ ① Column header ↑│ ① Column header  │  ← thead
├──────────────────┼──────────────────┼──────────────────┤
│ ② Cell           │ ② Cell           │ ② Cell           │  ← tbody rows
│ ② Cell           │ ② Cell           │ ② Cell           │
├──────────────────┼──────────────────┼──────────────────┤
│ ③ Row header     │ ② Cell           │ ② Cell           │  ← row-header variant
└──────────────────┴──────────────────┴──────────────────┘
```

| # | Slot | Required | Notes |
|---|---|---|---|
| 1 | Column header cell | Yes | `<th scope="col">`; header background; optional sort control |
| 2 | Body cell | Yes | Standard data cell; carries all row states |
| 3 | Row header cell | No | `<th scope="row">`; left-anchored label cell |

Each cell may contain a 16px **leading icon**, the **text label**, and a 16px **trailing icon** (e.g. sort indicator, action trigger).

---

### 1.5 Density

| `density` | Cell padding token | Light | Dark |
|---|---|---|---|
| `sm` | `--table-cell-padding-sm` | 8px (`--global-gap-1xs`) | 4px (`--global-gap-2xs`) |
| `md` (default) | `--table-cell-padding-md` | 16px (`--global-gap-sm`) | 16px |
| `lg` | `--table-cell-padding-lg` | 24px (`--global-gap-md`) | 24px |

**Borders:** 1px `--table-cell-border-rested` row dividers (`border-bottom` on every cell; none on the last row) inside a 1px outer border on the scroll wrapper.
**Radius:** none — `--radius-square` on the wrapper and every cell.
**Width:** tables fill their container.

---

### 1.6 Props / API (web component)

**Script dependencies (load before `ads-spec-data-table.js`):**

```html
<script src="ads-spec-checkbox.js" defer></script>
<script src="ads-spec-pagination.js" defer></script>
<script src="ads-spec-search.js" defer></script>
<script src="ads-spec-dropdown.js" defer></script>
<script src="ads-spec-data-table.js" defer></script>
```

**Attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `density` | `"sm"\|"md"\|"lg"` | `"md"` | Cell padding tier |
| `selectable` | boolean | `false` | Prepends a checkbox column for row selection |
| `filterable` | boolean | `false` | Shows an `ads-search` (`sm`) filter in the toolbar |
| `caption` | string | `""` | Accessible `<caption>` and region label |
| `empty-message` | string | `"No results."` | Shown when the filter matches 0 rows |
| `page-size` | number | `10` | Rows per page. `0` = no pagination |

**JS properties (set via JavaScript, not `setAttribute`):**

```js
table.columns = [
  { key: 'name',    label: 'Name',    sortable: true },
  { key: 'revenue', label: 'Revenue', sortable: true, align: 'right' }, // align: left | center | right
];
table.data = [{ name: 'Acme', revenue: '$250.00' }]; // setting data clears all selections
```

**Events (`bubbles: true, composed: true`):**

| Event | Detail | Fires when |
|---|---|---|
| `ads-table-sort` | `{ column: string\|null, direction: 'asc'\|'desc'\|null }` | Sort changes |
| `ads-table-select` | `{ selected: object[] }` | Selection changes — all checked rows across all pages |
| `ads-table-filter` | `{ query: string }` | Every filter keystroke |
| `ads-table-page` | `{ page: number }` | Page changes (0-based) |

**Behavior:**
- Sort cycles unsorted → asc → desc → unsorted. Single-column sort only; `localeCompare` with `{ numeric: true, sensitivity: 'base' }`.
- Filter searches all visible columns at once.
- Select-all selects only the rows on the current page.
- **Server-side mode:** set `page-size="0"`, listen to the sort / filter / page events, fetch, and assign a new `table.data`.

> **Known issue — formatted numbers and dates sort wrongly (Hub component).** Sorting
> compares cell text with `localeCompare(…, { numeric: true })`, which reads `"1,050"`
> as the number 1, so it sorts before `"640"`. Dates sort the same way, as text:
> written in full as `content-copy-checker` requires ("November 28, 2026"), they sort
> alphabetically by month name, so April comes before January. Columns have no
> formatter or separate sort value, so you can't have both correct sorting and the
> house style. Until the Hub fixes it: if a numeric column holds values of 1,000 or
> more, or a column holds dates, set `sortable: false` on it (or build the table by
> hand, §1.12, sorting on the raw numbers or ISO dates). Values under 1,000, and
> percentages, sort correctly. Logged in `HUB-REVIEW.md`.
- Dark mode: `data-theme="dark"` on any ancestor.

---

### 1.7 Tokens — Cell Background

| State | Token | Light | Dark |
|---|---|---|---|
| Rested | `--table-cell-background-rested` | `--color-white` | `--color-black` |
| Hover | `--table-cell-background-hover` | `--color-neutral-100` | `--color-neutral-500` |
| Focus | `--table-cell-background-focus` | `--color-neutral-100` | `--color-neutral-500` |
| Success | `--table-cell-background-success` | `--color-success-100` | `--color-neutral-500` |
| Warning | `--table-cell-background-warning` | `--color-warning-100` | `--color-neutral-500` |
| Critical | `--table-cell-background-critical` | `--color-critical-100` | `--color-neutral-500` |
| Highlight / Brand rested | `--table-cell-background-highlight-brand-rested` | `--color-brand-100` | `--color-brand-500` |
| Highlight / Brand hover | `--table-cell-background-highlight-brand-hover` | `--color-brand-200` | `--color-brand-400` |
| Highlight / Brand focus | `--table-cell-background-highlight-brand-focus` | `--color-brand-200` | `--color-brand-400` |

### 1.8 Tokens — Cell Border

| State | Token | Light | Dark |
|---|---|---|---|
| Rested | `--table-cell-border-rested` | `--color-neutral-200` | `--color-neutral-400` |
| Hover | `--table-cell-border-hover` | `--color-neutral-300` | `--color-neutral-400` |
| Status hover | `--table-cell-border-status-hover` | `--color-neutral-400` | `--color-neutral-200` |
| Focus | `--table-cell-border-focus` | `--global-border-color-focus` (outline, not border) | same |
| Success | `--table-cell-border-success` | `--color-success-300` | same |
| Warning | `--table-cell-border-warning` | `--color-warning-300` | same |
| Critical | `--table-cell-border-critical` | `--color-critical-200` | same |

### 1.9 Tokens — Header and Text

| Property | Token | Light | Dark |
|---|---|---|---|
| Header background rested | `--table-header-background-rested` | `--color-neutral-100` | `--color-neutral-500` |
| Header background hover | `--table-header-background-hover` | `--color-neutral-200` | `--color-neutral-500` |
| Header background focus | `--table-header-background-focus` | `--color-neutral-200` | `--color-neutral-500` |
| All table text | `--table-text` | `--color-black` | `--color-white` |

Header cells use the same border tokens as body cells. Header background is never white.

**Typography:**

| Element | Size / weight / line-height | Token |
|---|---|---|
| Header cell | 16px / 600 / 20px, letter-spacing -0.32px | UI Text MD (`--typeramp-uitext-md-*`) + `--font-weight-semibold` |
| Body cell | 14px / 400 | `--typeramp-body-sm-font-size` |
| Status tag in a cell | 14px / 400 | UI Text SM — `tag` §2 |
| Caption, selected count, row count | 14px / 400, `--global-text-body-color-secondary` | Body/SM — 14px minimum (`accessibility`) |

> **Known issue — `<ads-data-table>` caption and counts are 12px (Hub component).** The kit sets the caption, the "N rows selected" label and the row count to `--typeramp-body-xs-font-size` (12px), below the 14px floor. The data table uses that token only for these three labels, so raise them from page CSS until the Hub fixes it:
>
> ```css
> ads-data-table { --typeramp-body-xs-font-size: var(--typeramp-body-sm-font-size); } /* 14px */
> ```

Font family `--font-brand`. Sentence case everywhere — `text-transform: uppercase` and decorative tracking are forbidden on header and status text.

---

### 1.10 States (full matrix)

| State | Background | Border | Text |
|---|---|---|---|
| Rested | cell-rested | border-rested | `--table-text` |
| Hover | cell-hover | border-hover | `--table-text` |
| Focus | cell-focus | focus outline | `--table-text` |
| Success | success | border-success | `--table-text` |
| Success hover | success | status-hover | `--table-text` |
| Success focus | success | focus outline | `--table-text` |
| Warning | warning | border-warning | `--table-text` |
| Warning hover | warning | status-hover | `--table-text` |
| Warning focus | warning | focus outline | `--table-text` |
| Critical | critical | border-critical | `--table-text` |
| Critical hover | critical | status-hover | `--table-text` |
| Critical focus | critical | focus outline | `--table-text` |
| Highlight rested | highlight-brand-rested | border-rested | `--table-text` |
| Highlight hover | highlight-brand-hover | border-hover | `--table-text` |
| Highlight focus | highlight-brand-focus | focus outline | `--table-text` |
| Header rested | header-rested | border-rested | `--table-text` / 600 |
| Header hover | header-hover | border-hover | `--table-text` / 600 |
| Header focus | header-focus | focus outline | `--table-text` / 600 |

Background transitions use `--duration-fast` + `--easing-standard`; disabled under `prefers-reduced-motion: reduce`.

### 1.11 Focus Ring

Always `outline`, never `border`, so focus causes no layout shift:

```css
/* Focusable cell — inset so it doesn't affect table layout */
outline: 2px solid var(--table-cell-border-focus);
outline-offset: -2px;
```

Sort buttons inside header cells use the same 2px `--table-cell-border-focus` outline with `outline-offset: 2px` and square corners.

---

### 1.12 Implementation Notes (hand-built tables)

**Semantic HTML** — `<table>`, `<caption>`, `<thead>`, `<tbody>`, `<th scope="col">` / `<th scope="row">`. Never a `<div>` grid.

**Column layout** — use `table-layout: fixed` with a `<colgroup>` so header and body columns align deterministically. Content-driven widths (`table-layout: auto`) shift as data changes.

```html
<table class="table">
  <colgroup>
    <col />                       <!-- label column: takes the remainder -->
    <col style="width: 120px" />  <!-- fixed numeric column -->
    <col style="width: 80px" />   <!-- fixed compact column -->
  </colgroup>
  …
</table>
```

```css
.table { table-layout: fixed; width: 100%; min-width: 560px; }
.table th, .table td {
  height: 56px;                          /* consistent row height — padding alone shifts when content wraps */
  padding: 0 var(--table-cell-padding-md, 16px);
  vertical-align: middle;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.align-right { text-align: right; }      /* alignment as a modifier class, never inline styles */
```

**Column alignment:**

| Column type | Alignment | Rationale |
|---|---|---|
| Label / name / text | Left | Natural reading direction |
| Numbers (revenue, count, %) | Right | Decimal alignment for scanning |
| Status tag | Left | A status is a label, not a number |
| Row actions | Right | Extra actions sit at the end of the row |

**Sort indicators** — trailing ↑ / ↓ icon in the header; set `aria-sort="ascending" | "descending" | "none"` on sortable `<th>`. The active sorted column's header keeps its hover background (`--table-header-background-hover`).

**Striped rows** — optional `:nth-child(even)` on `--table-cell-background-hover`. Not a state; never combine with status row colours.

**Row selection** — selected rows use Highlight / Brand. A leading checkbox must be keyboard-accessible and labelled `aria-label="Select row N"`; the select-all checkbox `aria-label="Select all rows on this page"`.

**Row actions:**

- **The row's main action is a link on its name cell.** "Open this record" is a text link on the name (`text-link`), not a button. Don't make the whole row clickable.
- **Extra actions** (edit, download, delete) are SM Brand Ghost buttons or icon-only buttons with a tooltip (`buttons`), in a last column aligned right. Use icon-only buttons once there are two or more.
- **Never a Primary button per row.** Primary is for the one page-level action (`buttons`). A column of Primary buttons also makes every row shout.
- Give each icon button an `aria-label` that names the row ("Edit Acme Corp"), not just "Edit".
- Needs a hand-built table — `<ads-data-table>` cells can't hold links or buttons.

```html
<tr>
  <th scope="row"><ads-text-link variant="brandalt" href="/clients/acme" label="Acme Corp"></ads-text-link></th>
  <td class="align-right">$250,000</td>
  <td><span class="ads-status-tag ads-status-tag--success">Active</span></td>
  <td class="align-right">
    <ads-icon-button variant="ghost" size="sm" aria-label="Edit Acme Corp">
      <svg slot="icon" ... aria-hidden="true">…</svg>
    </ads-icon-button>
    <ads-icon-button variant="ghost" size="sm" aria-label="Download Acme Corp report">
      <svg slot="icon" ... aria-hidden="true">…</svg>
    </ads-icon-button>
  </td>
</tr>
```

---

### 1.13 Accessibility

| Rule | Detail |
|---|---|
| Programmatic title | Visible `<caption>` or `aria-label` on every table (`caption` attribute on `<ads-data-table>`) |
| Header scope | `scope="col"` on column headers, `scope="row"` on row headers |
| Sort state | `aria-sort` on every sortable header, updated on each change |
| Selection | Row checkboxes labelled per row; selection state never shown by colour alone |
| Status rows | Pair the row colour with a text status tag — colour alone fails |
| Row actions | Icon-only buttons have an `aria-label` that names the row; the name link is the row's main action |
| Scroll region | The horizontal scroll wrapper is a labelled region so keyboard users can reach overflowed columns |

---

### 1.14 Responsive

| Viewport | Rule |
|---|---|
| Desktop (≥ 720px) | Table fills its container; columns from `<colgroup>` |
| Mobile (< 720px) | Wrap in an `overflow-x: auto` container — the table scrolls horizontally; **never** hide columns silently |
| All widths | Set a `min-width` (e.g. `560px`) on the `<table>` so it scrolls before columns crush |

---

### 1.15 Do's & Don'ts

| ✅ Do | ❌ Don't |
|---|---|
| Use semantic `<table>`, `<thead>`, `<tbody>`, `<th scope="col/row">` | Build tables with `<div>` grid layouts |
| Use `overflow-x: auto` on a wrapper for responsive tables | Hide columns silently on small screens |
| Apply status row colours (Success / Warning / Critical) to communicate data meaning | Use status colours purely for decoration |
| Keep header labels short and descriptive (1–3 words) | Write multi-sentence column headers |
| Write header and status text in **sentence case** ("On track", "At risk") | Use ALL CAPS — `text-transform: uppercase` is forbidden on headers and status tags |
| Use a neutral `<ads-tag>` for labels with no status ("Ahead", "Default") | Use Brand/purple for neutral-state labels — reserve Highlight / Brand for selected or brand-tagged rows |
| Use the **status tag** (`tag` §2) for status cells, and the `--table-cell-background-*` / `--table-cell-border-*` tokens for status rows | Use a custom coloured square or `::before` pseudo-element as the status indicator — colour alone fails accessibility |
| Put the row's main action on the name cell as a link; extra actions as SM Brand Ghost or icon-only buttons | Put a Primary button in every row, or make the whole row clickable |
| Use **Highlight / Brand** for selected rows | Use a custom colour outside the token system for selection |
| Use **400 Regular** for body cells, **600 Semibold** for headers | Use bold weight in body cells |
| Combine the sort icon with the hover header background on the active column | Show no visual indicator of sort direction |
| Use `outline-offset: -2px` on focused cells (inset) | Use an outset offset on cells — it shifts table layout |
| Truncate or wrap long cell text at a sensible column width | Let a single cell stretch to full page width |
| Provide a visible caption or `aria-label` | Leave tables without a programmatic title |

**Status cell pattern** — a status tag (`tag` §2) in the cell carries the meaning. You can also colour the whole row with the table's status row tokens (§1.7–§1.8) when the status is the point of the table. Never use a custom coloured square or `background: var(--color-brand-*)` before-element as the sole status signal:

```html
<!-- ✅ Correct: the status tag carries the meaning; the row colour backs it up -->
<tr class="row-success">
  <th scope="row">Service A</th>
  <td><span class="ads-status-tag ads-status-tag--success">Available</span></td>
</tr>
<tr class="row-warning">
  <th scope="row">Service B</th>
  <td><span class="ads-status-tag ads-status-tag--warning">Pilot</span></td>
</tr>
<tr class="row-critical">
  <th scope="row">Service C</th>
  <td><span class="ads-status-tag ads-status-tag--critical">Deprecated</span></td>
</tr>
```

```css
/* Status tag CSS: copy it from tag §2.4 */

/* Optional row-level status — table tokens, which re-resolve in dark mode */
.row-success td, .row-success th   { background: var(--table-cell-background-success);  border-bottom-color: var(--table-cell-border-success); }
.row-warning td, .row-warning th   { background: var(--table-cell-background-warning);  border-bottom-color: var(--table-cell-border-warning); }
.row-critical td, .row-critical th { background: var(--table-cell-background-critical); border-bottom-color: var(--table-cell-border-critical); }
:is(.row-success, .row-warning, .row-critical):hover :is(td, th) { border-bottom-color: var(--table-cell-border-status-hover); }
```

Without row colour, a status tag on the plain `--table-cell-background-rested` row is enough. Don't use the `--color-*` primitives for row fills — the `--table-cell-*` tokens switch to dark values on their own.

> ❌ **Never do this:**
> ```css
> /* Wrong — custom coloured square via ::before with no text distinction between statuses */
> .status::before { content: ""; display: inline-block; width: 12px; height: 12px;
>   background: var(--color-brand-400); } /* all rows get the same purple square */
> ```
> This fails accessibility (§1.13 Status rows: "Pair the row colour with a text status tag — colour alone fails") and misuses Brand/purple as a status colour.
