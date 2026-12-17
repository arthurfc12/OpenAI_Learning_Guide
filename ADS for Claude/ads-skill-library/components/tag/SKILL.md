---
name: tag
description: "ADS Tag component (ads-tag) and the library's status tag pattern: variants, sizes, tokens, and usage rules. Use when labelling content with categories, keywords, or metadata tags, or when showing a status label (active, pending, failed) in a table, card, or list."
---

# ADS Tag

This skill covers the ADS Tag component and the library's **status tag** pattern (§2). It depends on `foundation` — all token values, radius rules, spacing, motion, and accessibility rules defined there apply here.

> Always run the **Pre-build Checklist** from `foundation` before finalising any Tag instance.

---

## 1. Tag

### 1.1 Overview

A Tag is a compact, inline label used to categorize, annotate, or surface attribute information within content. It is purely informational — no hover, active, or selected state. No dismiss or removable behavior.

**Chip vs. Tag:** Use `ads-chip` for filter toggles with selected/unselected states. Use `ads-tag` when you only need to label or annotate.

**Tag vs. status tag:** `<ads-tag>` has no status colours (no success, warning, critical or info). For a status label, use the status tag pattern in §2.

ADS Hub page: `Components/tag.html` (Hub only — not shipped with this plugin).
Web component: `ads-spec-tag.js`.

---

### 1.2 When to Use

| Situation | Rationale |
|---|---|
| Categorize items in a list or table | Gives users a scannable visual anchor for content type |
| Surface attributes on a card | Attribute tags add context without taking primary space |
| Annotate content with a category or keyword | Read-only label with no required interaction |
| Show a status (active, pending, failed) | Use the status tag (§2), not `<ads-tag>` |

---

### 1.3 When Not to Use

- **Toggle / filter behavior** — use Chip (has selected state and active toggle).
- **Notification counts** — use Badge (circular, numeric, overlaid on icons).
- **Status** — use the status tag (§2). `<ads-tag>` has no status variants.
- **Long labels** — tags should label, not describe. Maximum 1–3 words.

---

### 1.4 Anatomy

```
[ ① Background ] [ ② Label text ]
```

| Part | Required | Notes |
|---|---|---|
| Background | Yes | Tinted rectangular surface. 0px border-radius (ADS: square corners). Height: 24px (SM) / 32px (MD). Border always transparent. |
| Label text | Yes | 12px/400 (SM) / 14px/400 (MD). Use MD outside charts (§1.6). Sentence case only — never `text-transform: uppercase`. |

---

### 1.5 Variants

These are the variants the kit's `<ads-tag>` supports. Any other value (for example `brand`, `success` or `critical`) falls back to `neutral`.

Every variant is a colour at 20% opacity, so the same fill works on light and dark surfaces — a pastel tint on light, a deep tint on dark. Text is black (`--color-neutral-black`) in light mode and white (`--color-neutral-white`) in dark mode for every variant.

| Variant | Fill (20% opacity of) | Use for |
|---|---|---|
| `neutral` (default) | `--color-neutral-300` | General-purpose label; no meaning attached |
| `purple-light` | `--color-brand-200` | Brand or AI-related labels |
| `purple-dark` | `--color-brand-400` | Brand or AI-related labels where a stronger tint helps |
| `blue` | `--color-secondary-blue` | Data contexts only — chart annotations, data series labels |
| `aqua` | `--color-secondary-aqua` | Data contexts only |
| `pink` | `--color-secondary-pink` | Data contexts only |

- **Blue, aqua and pink are data colours.** The secondary palette is for data and infographics only (`brand-identity`). Outside charts and data views, use `neutral`, `purple-light` or `purple-dark`.
- **Colour carries no status.** None of these variants means success, warning or error. For status, use the status tag (§2).

---

### 1.6 Sizes

| Size | Height | H padding | Font size | Font weight | Use case |
|---|---|---|---|---|---|
| `sm` | 24px | 8px | 12px | 400 | Chart annotations only — see the Known issue below |
| `md` | 32px | 12px | 14px | 400 | Default. Use everywhere outside charts — cards, tables, detail panels, filter areas |

> **Known issue — SM tags are 12px (Hub component).** The kit's `size="sm"` sets 12px label text, below the library's 14px floor outside charts (`accessibility` §3). Use `size="md"` everywhere else — including inside cards and dense tables, where `foundation` §16 would otherwise point to SM. Flag it in your summary if a design calls for SM tags.

---

### 1.7 Props / API (web component)

**Attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `variant` | `"neutral"|"purple-light"|"purple-dark"|"blue"|"aqua"|"pink"` | `"neutral"` | Fill colour (§1.5) |
| `size` | `"sm"|"md"` | `"md"` | Height, padding, and font size |
| `label` | `string` | — | Tag text content |
| `disabled` | boolean | absent | Mutes to 40% opacity; disables pointer events |

**Events:** None.

**CSS Parts:** `base` (inner span wrapper), `label` (text span) — target from outside shadow DOM with `ads-tag::part(name) {}`.

```html
<ads-tag label="Category"></ads-tag>
<ads-tag variant="purple-light" label="AI generated"></ads-tag>
```

---

### 1.8 Behavior & Interactions

- Tags have **no hover, active, or selected state** — they are purely informational elements.
- `disabled` mutes the element to 40% opacity and disables pointer events.

**Dark mode** (`data-theme="dark"` on any ancestor): text flips to white. The fills stay the same — at 20% opacity they blend with the dark surface on their own.

---

### 1.9 Token Cheat-sheet

The component draws itself — this is what it applies, for reference.

```css
/* Tag — neutral, MD */
display: inline-flex;
align-items: center;
height: 32px;
padding: 0 12px;
font-size: 14px;
font-weight: 400;
border-radius: var(--radius-square);  /* 0 */
border: 1px solid transparent;        /* always transparent */
background-color: rgba(128, 128, 128, 0.20);   /* --color-neutral-300 at 20% */
color: var(--color-neutral-black);    /* light mode */

/* Dark mode — set on a parent: data-theme="dark" */
color: var(--color-neutral-white);    /* fill unchanged */
```

---

### 1.10 Accessibility

| Rule | Detail |
|---|---|
| Informational only | Tags have no role — they are non-interactive decoration |
| No keyboard focus | Tags are not focusable; pointer-events disabled on disabled state |
| Disabled state | `pointer-events: none` on the tag wrapper; opacity 40% |
| Colour is never the meaning | The label text carries the meaning; the fill only groups |

---

### 1.11 Constraints & Guardrails

| Do | Don't |
|---|---|
| Keep label to 1–3 words | Use a tag to replace inline descriptions or long strings |
| Use the kit's variants (§1.5) | Set `variant="success"`, `"critical"`, `"brand"` and so on — they don't exist and fall back to neutral |
| Use the status tag (§2) for status | Use a tag colour to signal status |
| Keep blue, aqua and pink to data contexts | Use secondary colours for tags in page content |
| Use `ads-chip` for filter toggles | Use `ads-tag` when you need selected / unselected state |
| Use sentence case for label text | Apply `text-transform: uppercase` — forbidden on tags (ADS rule) |
| Use `size="md"` outside charts | Use `size="sm"` (12px) in cards, tables or page content |
| Use `disabled` for non-interactive locked tags | Hide or display:none a tag that should not be shown |

---

## 2. Status tag (library pattern)

> **Library exception — status tag.** The kit's `<ads-tag>` has no status variants, so the library defines its own status tag. It's plain HTML and CSS built from ADS tokens. Use it for every status label — table status cells, card metadata, list rows. Replace it if the Hub adds status tags to `<ads-tag>`.

### 2.1 When to use

| Use | Don't use |
|---|---|
| A short status for one item: "Active", "Pending review", "Failed", "In progress" | A message the user must read or act on — use `alert` or `inline-status` |
| Status cells in a table (`table`) | A category or keyword with no status meaning — use `<ads-tag>` |
| Status on a card or list row | A count — use `badge` |

### 2.2 Spec

| Property | Value |
|---|---|
| Shape | Square — `--radius-square` |
| Text | 14px / 400, UI Text SM (`--typeramp-uitext-sm-*`), sentence case |
| Padding | `--global-gap-2xs` vertical, `--global-gap-1xs` horizontal |
| Border | 1px solid, same colour as the text |
| Light | Fill `--global-background-surface-{status}`; text and border `--color-{status}-400` |
| Dark | Fill `--global-background-surface-{status}` (re-resolves to neutral-500); text and border `--color-{status}-200` |

`{status}` is `success`, `warning`, `critical` or `info`.

| Status | Means | Example labels |
|---|---|---|
| `success` | Done, healthy, approved | Active, Complete, On track |
| `warning` | Needs attention soon | Pending review, At risk, Degraded |
| `critical` | Failed or blocked | Failed, Blocked, Overdue |
| `info` | In progress or neutral update | In progress, Scheduled, Draft |

- **Always a text label, never colour alone.** The words carry the meaning; the colour backs them up.
- One to three words. Sentence case — never uppercase.
- No icon is required. If you add one, it's 16px and `aria-hidden="true"`.

### 2.3 Markup

```html
<span class="ads-status-tag ads-status-tag--success">Active</span>
<span class="ads-status-tag ads-status-tag--warning">Pending review</span>
<span class="ads-status-tag ads-status-tag--critical">Failed</span>
<span class="ads-status-tag ads-status-tag--info">In progress</span>
```

### 2.4 CSS (light and dark)

```css
.ads-status-tag {
  display: inline-flex;
  align-items: center;
  padding: var(--global-gap-2xs) var(--global-gap-1xs);
  border: 1px solid currentColor;            /* border matches the text colour */
  border-radius: var(--radius-square);
  font-family: var(--font-brand);
  font-size: var(--typeramp-uitext-sm-font-size);          /* 14px */
  line-height: var(--typeramp-uitext-sm-line-height);
  letter-spacing: var(--typeramp-uitext-sm-letter-spacing);
  font-weight: var(--font-weight-regular);
  white-space: nowrap;
}

/* Light */
.ads-status-tag--success  { background: var(--global-background-surface-success);  color: var(--color-success-400); }
.ads-status-tag--warning  { background: var(--global-background-surface-warning);  color: var(--color-warning-400); }
.ads-status-tag--critical { background: var(--global-background-surface-critical); color: var(--color-critical-400); }
.ads-status-tag--info     { background: var(--global-background-surface-info);     color: var(--color-info-400); }

/* Dark — the fills re-resolve to neutral-500 on their own; text and border switch to -200 */
[data-theme="dark"] .ads-status-tag--success  { color: var(--color-success-200); }
[data-theme="dark"] .ads-status-tag--warning  { color: var(--color-warning-200); }
[data-theme="dark"] .ads-status-tag--critical { color: var(--color-critical-200); }
[data-theme="dark"] .ads-status-tag--info     { color: var(--color-info-200); }
```

### 2.5 Accessibility

- The label text is the status — a screen reader reads it as plain text. Don't add a role.
- Text meets 4.5:1 on its fill in both themes with the tokens above. Don't swap in other colours.
- If the column or context doesn't make clear what the status is about, add it to the text ("Payment failed") or to the column header.
