---
name: pagination
description: "ADS Pagination component: anatomy, sizes, states, tokens, and accessibility. Use when building page controls for tables, lists, or search results."
---

# ADS Pagination

This skill covers the ADS Pagination component. It depends on `foundation` — all token values, accessibility rules, and size conventions defined there apply here.

> Always run the **Pre-build Checklist** from `foundation` before finalising any Pagination instance.

---

## 1. Pagination

### 1.1 Overview

Pagination divides large data sets into discrete, navigable pages. Three types cover most use cases: Default (numbered page list), Mini (compact prev/label/next), and Jumper (direct page-number input). All three support SM, MD, and LG sizing.

ADS Hub page: `Components/pagination.html` (Hub only — not shipped with this plugin).
Web component: `ads-spec-pagination.js`.

---

### 1.2 When to Use

| Situation | Type to use |
|---|---|
| Standard data table or search results | Default |
| More than 30 pages and users jump directly to a specific page | Jumper |
| Sidebar, drawer, or any compact area where numbered buttons won't fit | Mini |
| Mobile layout with very limited horizontal space | Mini |

---

### 1.3 When Not to Use

- **Infinite scroll** — if the data surface uses infinite scroll, do not add pagination.
- **In-page section navigation** — use `<ads-tab>` or anchor links instead.
- **Very small data sets (<2 pages)** — hide pagination entirely when all content fits on one page.

---

### 1.4 Types

| Type | Description |
|---|---|
| `default` | Numbered page buttons with prev/next arrows and optional first/last buttons, items indicator, and items-per-page dropdown. |
| `mini` | Prev button + "Page X of Y" label + Next button. Compact; no numbered buttons. |
| `jumper` | Prev button + number text input + "/" + total pages + Next button. User types to jump. |

---

### 1.5 Sizes

| Size | Nav button | Page items | Icon | Font size |
|---|---|---|---|---|
| `sm` | 32×32px (`--button-icon-width-sm`) | 32×32px | 20px | 14px (`--typeramp-body-sm-font-size`) |
| `md` | 40×40px (`--button-icon-width-md`) | 40×40px | 20px | 16px (`--typeramp-body-md-font-size`) |
| `lg` | 52×52px (`--button-icon-width-lg`) | 48×48px | 24px | 18px (`--typeramp-body-lg-font-size`) |

Note: LG page items are 48px (not 52px) — nav buttons are slightly larger per the ADS spec.

---

### 1.6 States

| State | Visual |
|---|---|
| Rested | Transparent background, neutral-400 icon on nav buttons, neutral-500 text on page items |
| Hover (nav button) | `--button-ghost-background-neutral-hover` (#CFCFCF) fill, neutral-500 icon |
| Hover (page item) | Same neutral-200 fill, no colour change on text |
| Selected (page item) | 2px brand-purple bottom border, font-weight 400 — visual distinction is the border, not weight |
| Disabled (nav button) | `--color-neutral-200` icon fill, `not-allowed` cursor; `disabled` HTML attribute set — never fake-disable with opacity |
| Focus | 2px solid `--global-border-color-focus` (#A100FF) at 2px offset |

---

### 1.7 Page Window Algorithm

For `totalPages > 9`, the numbered items displayed follow this logic:

- **Near start** (current ≤ 5): show pages 1–6, gap, last
- **Near end** (current ≥ total-4): show first, gap, pages (total-5)–total
- **Middle**: show first, gap, current±2, gap, last

For `totalPages ≤ 9`: all pages are shown with no ellipsis.

---

### 1.8 Optional Features (Default type only)

| Attribute | What it adds |
|---|---|
| `show-first-last` | Skip-to-first and skip-to-last icon buttons on the outer edges |
| `show-items-indicator` | Italic text on the left: "10–20 of 100 items" or "Page X of Y" |
| `show-items-per-page` | "Items per page" label + native select dropdown (options: 5, 10, 20, 50) on the right |

---

### 1.9 Props / API

| Attribute | Type | Default | Description |
|---|---|---|---|
| `size` | `"sm"\|"md"\|"lg"` | `"md"` | Button/item dimensions + font scale |
| `type` | `"default"\|"mini"\|"jumper"` | `"default"` | Display pattern |
| `total-pages` | `number` | `10` | Total page count |
| `current-page` | `number` | `1` | 1-based active page. Clamped to [1, total-pages]. |
| `total-items` | `number` | absent | Raw item count for items indicator text |
| `items-per-page` | `number` | `10` | Used in indicator + controls default select option |
| `show-first-last` | `boolean` | absent | First/last page buttons (Default type) |
| `show-items-indicator` | `boolean` | absent | Items range text (Default type) |
| `show-items-per-page` | `boolean` | absent | Per-page dropdown (Default type) |

#### Events

| Event | Detail | Description |
|---|---|---|
| `ads-page-change` | `{ page: number }` | Fired on any user-initiated page change. Does NOT fire on programmatic attribute changes. |
| `ads-items-per-page-change` | `{ itemsPerPage: number }` | Fired when the per-page select changes. Consumer should reset to page 1 and re-fetch. |

#### CSS Parts

| Part | Description |
|---|---|
| `base` | Root container. Override layout with `ads-pagination::part(base) { }`. |

---

### 1.10 Token Mapping

All values reference existing tokens — no dedicated `--pagination-*` namespace.

| Role | Token used |
|---|---|
| Nav button bg (rest) | `--button-ghost-background-neutral-rested` |
| Nav button bg (hover) | `--button-ghost-background-neutral-hover` |
| Nav button icon (rest) | `--button-ghost-text-neutral-rested` |
| Nav button icon (hover) | `--button-ghost-text-neutral-hover` |
| Selected underline | `--global-border-color-focus` → `--color-brand-core-300` |
| Focus ring | `--global-border-color-focus` |
| Items indicator text | `--color-neutral-400` |
| Jumper input border | `--form-input-border-rested` |
| Jumper input background | `--form-input-background-rested` |
| Font (all elements) | `--font-brand` |
| Font size SM | `--typeramp-body-sm-font-size` |
| Font size MD | `--typeramp-body-md-font-size` |
| Font size LG | `--typeramp-body-lg-font-size` |

---

### 1.11 Usage Snippet

```html
<link rel="stylesheet" href="spec-tokens.css" />
<script src="ads-spec-pagination.js"></script>

<ads-pagination id="pg" total-pages="20" current-page="1"></ads-pagination>

<script>
  document.getElementById('pg').addEventListener('ads-page-change', (e) => {
    fetchData({ page: e.detail.page }).then(data => {
      renderTable(data);
    });
  });

  // Items-per-page change: reset to page 1 and re-fetch
  document.getElementById('pg').addEventListener('ads-items-per-page-change', (e) => {
    document.getElementById('pg').setAttribute('current-page', '1');
    fetchData({ page: 1, perPage: e.detail.itemsPerPage }).then(renderTable);
  });
</script>
```

---

### 1.12 Accessibility

| Feature | Implementation |
|---|---|
| Landmark | Root element has `role="navigation"` and `aria-label="Pagination"` |
| Current page | `aria-current="page"` on the selected page button |
| Disabled nav buttons | `disabled` attribute + `aria-disabled="true"` |
| Items indicator | `aria-live="polite"` — announces page changes to screen readers |
| Jumper input | `aria-label="Go to page (press Enter to navigate)"` |
| Focus ring | 2px solid brand purple (#A100FF) at 2px offset — all interactive elements |
| Min touch target | Buttons are 32×32 (SM), 40×40 (MD) and 52×52px (LG). All sizes meet the WCAG 2.5.8 AA minimum of 24×24px; only LG also reaches 44×44px |

---

### 1.13 Constraints & Guardrails

| ✅ DO | ❌ DON'T |
|---|---|
| Hide pagination when total pages = 1 | Show a lone "Page 1 of 1" pagination component |
| Use Jumper for >30 pages | Use Jumper for small page counts — numbered is more scannable |
| Reset to page 1 after items-per-page change | Stay on current page when item count changes |
| Set `current-page` after data fetch confirms | Navigate optimistically before data loads |
| Match size to the adjacent table or card grid | Mix MD pagination with a LG table |
