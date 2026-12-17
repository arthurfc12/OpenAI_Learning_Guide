---
name: card
description: "ADS Card container pattern: surface variants, padding, the bottom accent bar, clickable cards, card grids, composing accordions and lists in cards, and the action rules shared by every card type. Use when building or reviewing a card, card grid, clickable card, KPI card shell, or any in-card actions."
---

# ADS Card

This skill covers the ADS Card container and the action rules that apply to every card type. It depends on `foundation` — all token values, radius rules, spacing, motion, and accessibility rules defined there apply here. It also depends on `buttons` for any action inside a card.

> Always run the **Pre-build Checklist** from `foundation` before finalising any Card instance.

There is no Hub card spec or web component — Card is a CSS pattern governed by this skill, `foundation` (§5 Border & Radius, §6 Elevation, §17 Accent Bar Rules), and the project hard rules.

---

## 1. Card

### 1.1 Overview

A self-contained structural wrapper that groups related content, media, actions, and metadata into one digestible unit. Cards always use square corners (`--radius-square`) and are flat (`--shadow-none`).

---

### 1.2 When to Use

| Situation | Rationale |
|---|---|
| Content grouping | Visually isolates distinct blocks — project summaries, articles, settings groups |
| Modular layouts | Grids or lists that need standard padding and visual boundaries |
| Single navigation target | One card = one destination, with the whole surface as the click target (§1.8) |

---

### 1.3 When Not to Use

- **Global navigation** — use `header` or `menu-bar`.
- **Inline formatting** — never use a card to style a single paragraph or line of text.
- **High-density data** — tabular data that needs column alignment belongs in `table`.
- **Full-width page regions** — persistent section boundaries are layout containers, not cards.

---

### 1.4 Anatomy

```
┌──────────────────────────────────────┐  ← ② Border (Default variant)
│  ③ Eyebrow? (opt-in)                 │
│  ③ Title                             │
│  ③ Body / slot — any ADS component   │
│  ③ Actions? (footer — §1.13)         │
└━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┘  ← ④ Accent bar — bottom edge, 4px, grows in on hover/focus
```

| # | Element | Notes |
|---|---|---|
| 1 | Surface | `--global-background-surface-primary` (Default) or `--global-background-surface-secondary` (Subtle) |
| 2 | Border | `--border-xs` `--global-border-color-200` — Default variant only |
| 3 | Content slot | Eyebrow, title, body, media, actions — any ADS component |
| 4 | Accent bar | `--border-md` (4px) `--color-brand-300`, **bottom edge only**, interactive cards only, `aria-hidden` by construction (`::after`) |

---

### 1.5 Variants

| Variant | Class | Surface | Border | Interactive allowed |
|---|---|---|---|---|
| **Default** | `.card` | `--global-background-surface-primary` | `--border-xs` `--global-border-color-200` | Yes |
| **Subtle** | `.card .card--subtle` | `--global-background-surface-secondary` | none | **No** — static grouping only |

- **Default is the white, bordered card** — `foundation` §1 and §18: card backgrounds are white; neutral-100 is never an interactive surface.
- Use Subtle only for static grouping on a white page (it disappears on a neutral-100 page background).
- **No Shadow variant.** `foundation` §6 lists cards under `--shadow-none`; `--shadow-md` is for tooltips and dropdowns, `--shadow-lg` never for cards. Separate cards with borders and background contrast.
- **No always-visible accent bar variant, and no status-coloured accent bars.** The accent bar is `--color-brand-300` and is hidden at rest on every card (§1.7).

---

### 1.6 Padding

| Size | Class | Token | Value |
|---|---|---|---|
| XS | `.card--pad-xs` | `--space-2` | 8px |
| SM | `.card--pad-sm` | `--space-4` | 16px |
| **MD (default)** | — | `--space-6` | 24px |
| LG | `.card--pad-lg` | `--space-8` | 32px |
| XL | `.card--pad-xl` | `--space-10` | 40px |

| Mode | Class | Use |
|---|---|---|
| Full (default) | — | Padding on all four sides — most cards |
| Vertical | `.card--pad-vertical` | Top/bottom only — composed components that bring their own horizontal spacing (§1.12) |
| None | `.card--pad-none` | Edge-to-edge media; inner content block re-applies padding |

Media in a no-padding card uses a fixed `aspect-ratio` (16:9 unless the design defines another) — never unconstrained.

---

### 1.7 States & Accent Bar

The accent bar exists **only on interactive (clickable) cards** — hover is a promise that the card can be clicked, so static cards have no accent bar and no hover change.

| State | Accent bar | Other |
|---|---|---|
| Rested | `transform: scaleY(0)` — hidden | — |
| Hover | `transform: scaleY(1)` — full 4px (`--border-md`) | `cursor: pointer` |
| Keyboard focus on the card link | `transform: scaleY(1)` | Focus ring on the link: `--border-sm` solid `--color-brand-300`, `outline-offset: 2px` |

- The bar is always 4px tall; it grows in with `transform: scaleY(0)` → `scaleY(1)` and `transform-origin: bottom`, never by animating `height` (`foundation` §7). Transition: `transform` `--duration-fast` + `--easing-standard`. The bar is absolutely positioned, so it never reflows content.
- **Bottom edge only** — never top, left, or right (`foundation` §5, §17).
- Hover = accent bar only. No shadow, fill change, overlay, or z-index stacking.

---

### 1.8 Clickable Card

One pattern, no exceptions: **the title holds a real `<a>`; the card forwards surface clicks to it.**

- **Never wrap the card in `<a>`** — it turns every child into link text (one huge accessible name), breaks text selection, and makes nested buttons invalid.
- **Never stretch the link with a full-surface `::after` overlay** — it blocks text selection and steals clicks from icon buttons and tooltips.
- **Never use `role="button"` on a card** that navigates — navigation is a link.

Keyboard and screen-reader users get one tab stop with a concise name (the title). Mouse users can click anywhere; nested controls and text selection keep working because the forwarding script skips them (§1.15).

---

### 1.9 Content Rules

- **Title:** `Heading / XS` (`foundation` §2), `--global-text-headline-color-primary`, sentence case.
- **Body:** Body / SM or Body / MD, `--global-text-body-color-secondary`.
- **Eyebrow (opt-in only):** never added by default (`foundation` §2). When requested: Eyebrow / SM — 14px / 600 / letter-spacing `2px`, sentence case, never `text-transform: uppercase`, colour `--global-text-body-color-secondary`, never brand purple. 14px is the floor inside cards — 12px is chart-only (`accessibility` §3). Applies to any pre-heading label (category, tag, section label).
- **In-card components** use the "inside a card" sizes (`foundation` §16): SM buttons, 24px (MD) icons — `font-size: var(--global-icon-width-md)` for a font icon — and **MD tags**. The kit's SM tag is 12px, below the 14px floor outside charts (`tag`). Icons inside an SM button are 16px, set by the button itself (`buttons` §1.4). A badge's size isn't set by context (`badge`).

---

### 1.10 Token Mapping & Dark Mode

All colour tokens are theme-scoped — `data-theme="dark"` on an ancestor flips them; no card-specific dark overrides.

| Element | Token | Light | Dark |
|---|---|---|---|
| Default surface | `--global-background-surface-primary` | white | black |
| Subtle surface | `--global-background-surface-secondary` | neutral-100 | neutral-500 |
| Border | `--global-border-color-200` · `--border-xs` | neutral-200 | neutral-400 |
| Accent bar | `--color-brand-300` (`global/color/accent-bar`) · `--border-md` | `#A100FF` | `#A100FF` |
| Title | `--global-text-headline-color-primary` | black | white |
| Body / eyebrow | `--global-text-body-color-secondary` | neutral-500 | neutral-100 |
| Radius | `--radius-square` | 0 | 0 |
| Shadow | `--shadow-none` | none | none |
| Padding | `--space-2` … `--space-10` (§1.6) | — | — |
| Motion | `--duration-fast` + `--easing-standard` | — | — |

---

### 1.11 Responsive Behavior & Grids

- Cards fill their grid cell at every width.
- Card grids use CSS Grid `auto-fill` / `auto-fit` with `minmax()` so cards reflow to fewer columns on narrow viewports.
- MD padding suits most grids; LG/XL are for featured or hero-style cards and drop to MD on mobile.
- Use one padding size and one variant per grid.

---

### 1.12 Composition Patterns

**Accordion in a card** (`accordion`):
- Default or Subtle card (the accordion is transparent, so either surface shows through).
- `.card--pad-vertical` or `.card--pad-none` — accordion items bring their own horizontal padding.
- The card surface replaces the outer visual boundary; the accordion's own item borders stay.

**Contained list in a card** (`contained-list`):
- **Default (white) card only** — list rows paint `--contained-list-item-background` (white), which would patch over a Subtle surface.
- `.card--pad-vertical` with MD padding — rows bring their own 16px horizontal padding.
- Use `kind="on-page"`; never `kind="inset"` inside a card (a box inside a box).
- **No `header-action` button.** Put the list's action (for example "Add file") in the card footer, following the card action rules (§1.13).

**Divider carve-out:** the no-dividers rule (§1.13) applies to separators *you add* between card sections. A composed component's built-in separators — accordion item borders, contained-list row dividers — are part of that component and are allowed.

---

### 1.13 Card Action Rules

These rules apply to **every card type** — this Card container, `datavis` MetricCard, and any composed card pattern. Load `buttons` before applying them.

| Scenario | Rule |
|---|---|
| No explicit action | No button. The card is a clickable card (§1.8), or carries a single icon-only affordance (download, bookmark, share). |
| One action | No text button — the whole card is the target (§1.8) or a single icon-only affordance. |
| Two actions | Two Brand Ghost **or** two Brand Secondary buttons, SM size. Never mix variants. Order per `foundation` §4: lower-priority action left, main action right. |
| Three or more actions | Icon-only row with a tooltip on each icon. Never three text buttons. |
| Destructive (delete, remove, archive) | Lowest visual weight: Brand Ghost, preferably icon-only with a tooltip, last in the icon row. Never the main action. |

**Variant rules:**
- **Never a Brand Primary button inside a card** — Primary is reserved for the page- or modal-level action (one per screen).
- Both buttons in a card footer share the same variant.

**Layout rules:**
- Actions live in the **card footer** — never inline with the body or title.
- Icon-only overflow menus are the only exception: card header, top-right.
- **No dividers between card sections** — padding and spacing create separation (carve-out: §1.12).
- Hover (the accent bar) signals that the card is clickable; it never replaces an explicit action affordance.

---

### 1.14 Accessibility

- Clickable card: a real `<a>` in the title is the only tab stop for the card's destination; its text is the accessible name — keep it descriptive ("Acme Corp platform rebuild", not "Read more").
- Static card: no role, no `tabindex` — not keyboard-reachable.
- Focus ring: `--border-sm` solid `--color-brand-300`, `outline-offset: 2px`, never suppressed.
- Accent bar: decorative `::after` — no DOM node, nothing to announce.
- Icon-only actions use `<ads-icon-button>` with `aria-label` and a tooltip (`buttons` §2) and a 44×44px hit area (`foundation` §12).
- Text inside the card meets 4.5:1 on its surface; card structure uses `<article>` for standalone items and a real heading level for the title.
- Accent bar transition respects `prefers-reduced-motion` (`accessibility` §7).

---

### 1.15 Implementation Notes

```html
<!-- Clickable card: the title link is the destination; the card forwards surface clicks to it -->
<article class="card card--interactive">
  <h3 class="card__title">
    <a class="card__link" href="/projects/acme">Acme Corp platform rebuild</a>
  </h3>
  <p class="card__body">Moving 40 legacy services onto one shared platform.</p>
  <div class="card__actions">
    <!-- Nested icon button keeps its own click, hover, and tooltip -->
    <ads-icon-button variant="ghost" size="sm" aria-label="Bookmark project">…</ads-icon-button>
  </div>
</article>
```

```css
.card {
  position: relative;                     /* anchors the accent bar */
  overflow: hidden;                       /* clips the accent bar to the card edge */
  background: var(--global-background-surface-primary);
  border: var(--border-xs) solid var(--global-border-color-200);
  border-radius: var(--radius-square);
  box-shadow: var(--shadow-none);
  padding: var(--space-6);                /* MD — default */
}
.card--subtle { background: var(--global-background-surface-secondary); border: none; }

/* Accent bar — interactive cards only, bottom edge, fixed 4px, scaled in */
.card--interactive { cursor: pointer; }
.card--interactive::after {
  content: '';
  position: absolute;
  left: 0; right: 0; bottom: 0;
  height: var(--border-md);               /* always 4px — never animate height */
  background: var(--color-brand-300);
  transform: scaleY(0);                   /* hidden at rest */
  transform-origin: bottom;
  transition: transform var(--duration-fast) var(--easing-standard);
  pointer-events: none;                   /* never intercepts clicks */
}
.card--interactive:hover::after,
.card--interactive:has(.card__link:focus-visible)::after { transform: scaleY(1); }

/* The title link looks like a title, not a link */
.card__link { color: inherit; text-decoration: none; }
.card__link:focus-visible {
  outline: var(--border-sm) solid var(--color-brand-300);
  outline-offset: 2px;
}
```

```js
// Clickable card — forward a click anywhere on the card surface to its title link.
// Nested controls and text selections are skipped so they keep working normally.
document.querySelectorAll('.card--interactive').forEach((card) => {
  const link = card.querySelector('.card__link');
  card.addEventListener('click', (event) => {
    // Nested native or ADS controls handle their own clicks
    if (event.target.closest('a, button, input, select, textarea, ads-button, ads-icon-button')) return;
    if (window.getSelection().toString()) return;                           // user is selecting text
    link.click();
  });
});
```

---

### 1.16 Constraints & Guardrails

| ✅ Do | ❌ Don't |
|---|---|
| Use `--radius-square` on every card | Round card corners |
| Use the white, bordered Default card for anything interactive | Make a Subtle (neutral-100) card clickable |
| Keep cards flat (`--shadow-none`) | Add a shadow at rest or on hover |
| Show the 4px accent bar at the bottom, scaled in (`scaleY(0)` → `scaleY(1)`) on hover/focus, interactive cards only | Show the accent bar at rest, on a static card, or on the top/left/right edge |
| Put the destination link on the title and forward surface clicks to it | Wrap the card in `<a>`, stretch a `::after` link overlay, or use `role="button"` to navigate |
| Use Brand Ghost or Brand Secondary (same variant) for in-card actions | Put a Brand Primary button inside a card |
| Use icon-only affordances with tooltips for 3+ actions | Place three text buttons on a card |
| Put overflow/icon menus in the card header (top-right) | Put icon menus in the card footer |
| Let the whole card be the target for single-destination cards | Add a "Go" or "Open" button when the whole card is the target |
| Rely on padding and spacing to separate sections | Add `<hr>` or divider lines between card sections |
| Use one padding size and one variant per grid | Mix padding sizes or variants in the same grid |
| Keep eyebrows opt-in, 14px, sentence case, neutral colour | Add eyebrows by default, uppercase them, or colour them purple |
