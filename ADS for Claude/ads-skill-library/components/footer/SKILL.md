---
name: footer
description: "ADS Footer component: variants (default, which follows the page theme and needs a top border on light pages; transparent inverse for brand surfaces), anatomy, content and copyright rules, link states, tokens, and accessibility. Use whenever a page needs a footer."
---

# ADS Footer

This skill covers the ADS Footer component. It depends on `foundation` — all token values, radius rules, spacing, motion, and accessibility rules defined there apply here.

> Always run the **Pre-build Checklist** from `foundation` before finalising any Footer instance.

---

## 1. Footer

### 1.1 Overview

A Footer is a full-width band placed at the bottom of every page. It provides consistent access to legal and supplementary links and displays copyright information. It is not a navigational component — it supplements the primary nav with utility links only.

ADS Hub page: `Components/Footer.html` (Hub only — not shipped with this plugin).

**Footer vs Primary Navigation:**

| | Footer | Primary Navigation |
|---|---|---|
| Purpose | Legal & utility links, copyright | Main site navigation |
| Placement | Bottom of every page | Top of every page |
| Content | 2–4 utility links + copyright | Full navigation hierarchy |
| Interaction | Links only, never buttons | Links and dropdowns |
| Priority | Low — supplementary | High — primary |

---

### 1.2 When to Use

| Situation | Rationale |
|---|---|
| All pages | Include a footer on every page for consistent access to legal/supplementary content |
| Legal requirements | Display copyright notices, privacy policy, terms of service |
| Utility links | Links to secondary resources that belong at page level, not in the main nav |

---

### 1.3 When Not to Use

- **Don't place critical information only in the footer** — users must be able to complete tasks without scrolling to the bottom.
- **Don't overload with many links** — keep it to the 3 required links plus at most 2 more; excessive links reduce usability.
- **Don't duplicate the primary navigation** — the footer supplements, it doesn't repeat.
- **Don't use for marketing-primary content** — footers are utility surfaces in enterprise applications.
- **Don't place buttons or CTAs in the footer** — links only.

---

### 1.4 Anatomy

```
[Privacy policy]  [Cookie policy]  [Terms of use]      Copyright 2001-{year} Accenture …
└─────────────────────────────────────────────────────────────────────────────────────┘
│ 1. Container (full-bleed footer element)                                            │
│   2. Required links (nav slot — left on desktop, centred on mobile)                 │
│                              3. Copyright information (right on desktop)            │
```

| Part | Required? | Notes |
|---|---|---|
| Container | Yes | `:host` is the full-bleed surface (background, border-top); the inner row (`part="inner"`) is centred and capped by `layout` — 1920px only when `layout` is absent |
| Required links | Yes | Nav slot; minimum 3 required: Privacy policy, Cookie policy, Terms of use — in that order; up to 5 total; left-aligned on desktop, centred on mobile |
| Copyright information | Recommended | `copyright` slot; legal boilerplate paragraph; right-aligned on desktop, centred on mobile |

> `role="contentinfo"` is set on the shadow `<footer>` element — one per page.

---

### 1.5 Variants

**By size** (the `size` attribute):

| Size | Min-height | Use |
|---|---|---|
| `sm` | 48px | Compact, space-constrained contexts |
| `md` | 88px | Standard (default) |
| `lg` | 120px | When additional vertical breathing room is required |

**By mode** (the `variant` attribute):

| Variant | Background | Top border | Text | Link hover | Use |
|---|---|---|---|---|---|
| `default` | `var(--footer-background-default)` → `--global-background-surface-primary` — white on a light page, black on a `data-theme="dark"` page | 1px `--global-border-color-200` — added by page CSS, §1.12 | `var(--footer-text-default)` → `--global-text-body-color-primary` (black, or white on a dark page) | `--color-brand-300` — added by page CSS, §1.12 | Every light-mode **and** dark-mode page |
| `inverse` | `var(--footer-background-inverse)` → transparent — the surface behind it shows through | none | `var(--footer-text-inverse)` (white) | Text Link / Inverse | Brand/gradient or dark image surfaces that the page provides |

The kit has only these two variants. There is no `dark` variant: `variant="dark"` (or any other value) renders as `default`. On a dark-mode page, use `default` — its tokens are theme-scoped, so it turns black with white text on its own (§1.12).

> **Match the Header mode.** The footer follows the same page mode as the `header` — a `light` or `dark` header pairs with `variant="default"`. Use `variant="inverse"` only where the footer sits on a brand/gradient surface, like an `inverse` header. Any other mix needs explicit design sign-off.

---

### 1.6 Props / API

**Web component attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `size` | `sm` \| `md` \| `lg` | `md` | Sets min-height via `--footer-height-{size}` token |
| `variant` | `default` \| `inverse` | `default` | Controls background and text-color mode; `inverse` auto-sets `data-theme="dark"` on the host. Any other value renders as `default` |
| `layout` | `fluid` \| `fixed-wide` | absent | Lines the content row up with the page's grid type — same values and behaviour as `ads-header`'s `layout` (`header` §1.7, `foundation` §10). Always set it, to the same value as the header. Absent keeps the original 1920px row |

**Slots:**

| Slot | Description |
|---|---|
| (default) | Navigation links — place `<ads-text-link>` elements here |
| `copyright` | Copyright paragraph — a `<p>` element with the copyright text |

---

### 1.7 Content Rules

- **Copyright text format:** "Copyright {year} Accenture. All rights reserved. Accenture Confidential. For internal use only."
- **Copyright year:** a range from the application's launch year to the current year (e.g. `2001-2026`). The launch year is fixed; generate the end year at runtime (see §1.13) — never hardcode it.
- **Copyright is plain text** — never a link. Don't truncate it on desktop; on mobile let it wrap to two lines.
- **Link labels:** sentence case, concise, destination-describing ("Privacy policy" not "Click here for privacy policy"). Max 24 characters — shorten the label rather than truncating it.
- **Minimum 3 required links:** Privacy policy, Cookie policy, Terms of use — in that order
- **Optional links** (Accessibility statement, Cookie preferences, Do not sell my data) are appended after Terms of use, only when legally or operationally required
- **5 links maximum** — if more are required, consider a sub-footer or a secondary nav
- **No product, feature, or section links** — those belong in the `header` or `subheader`
- **No buttons in the footer** — links only, never buttons or CTAs

---

### 1.8 Behavior

- **Static position** — the footer sits at the natural bottom of the document flow (`position: static`). Never make it `sticky` or `fixed`.
- `display: block` on `:host` — always full-width of its container
- **Background and border-top live on `:host`** (full-bleed) — the inner row is centred and capped by `layout` (the page's grid type), so the links line up with the page content and the header. Without `layout` it falls back to `max-width: 1920px`
- Flex layout: centred + wrapping on mobile, `space-between` + no-wrap on desktop breakpoint (768px)
- `variant="inverse"` programmatically sets `data-theme="dark"` on the host → `:host([data-theme="dark"])` sets `background-color: var(--footer-background-inverse)` (transparent — the page's surface shows through) → dark token values cascade to all slotted children automatically
- There is no `dark` variant — on a dark-mode page the `default` footer follows `data-theme="dark"` through its tokens
- The footer itself is not interactive — only slotted `<ads-text-link>` elements have interactive states
- **No click side-effects** — footer links are plain URL navigations. Never use them to open modals, change state, or submit forms. Sole exception: a "Cookie preferences" link may open a consent panel where a jurisdiction requires it

> **Known issue — two links open built-in modals (Hub component).** `<ads-footer>`
> intercepts clicks on slotted `<ads-text-link>` elements labelled exactly
> "Privacy policy" or "Terms of use": it cancels the navigation and opens an
> `<ads-modal>` with the Hub's own placeholder text. That breaks the rule above, and if
> `ads-spec-modal.js` and `ads-spec-close-button.js` aren't loaded the click simply does
> nothing. Until the Hub fixes it: if those pages exist, the footer's links won't reach
> them — note it in the build summary; for a prototype, load the two scripts so the
> placeholder modal at least opens. Don't rename the links to dodge it — the labels are
> required (§1.7). Logged in `HUB-REVIEW.md`.

---

### 1.9 States

| Element | States |
|---|---|
| Footer container | No interactive states — static surface |
| Slotted `<ads-text-link>` | Rested, hover, focus-visible, visited, inactive — handled by ads-text-link |

**`default` variant — links use `variant="secondary"`, with two footer-scoped overrides (hard rule):**

| State | Text colour | Background |
|---|---|---|
| Rested | `--global-text-body-color-secondary` (`#202020`) — overrides `--textlink-color-secondary-rested` | transparent |
| Hover | `--color-brand-300` (`#A100FF`) — overrides `--textlink-color-secondary-hover` | `--textlink-background-secondary-hover` |
| Visited | `--textlink-color-secondary-visited` | transparent |
| Focus-visible | Hover colour + ads-text-link's double focus ring | `--textlink-background-secondary-hover` |

**`inverse` variant — links use `variant="inverse"`, no overrides:**

| State | Text colour | Background |
|---|---|---|
| Rested / Hover / Visited | `--color-white` | transparent; hover `--textlink-background-inverse-hover` |
| Focus-visible | `--color-white` + ads-text-link's double focus ring | `--textlink-background-inverse-hover` |

> Copyright text on `inverse` is always full-opacity white (`--footer-text-inverse`) — never an `rgba` with reduced opacity.

---

### 1.10 Responsive Behavior

| Viewport | Behavior |
|---|---|
| Mobile (<768px) | Links centred; copyright text centred, stacked below links; reduced padding (`--footer-padding-top-mobile`) |
| Desktop (≥768px) | Links left (`justify-content: flex-start`); copyright right (`text-align: right`); `space-between` flex on footer; fixed height from `size` with the row centred vertically (no top/bottom padding); side padding = `--container-fluid-margin` when `layout` is set (same as the header), otherwise `--footer-padding-left` / `-right` (16 / 24 / 40px) |

The layout is deterministic — always the same two zones (links, copyright), however many optional links are added.

---

### 1.11 Accessibility

```
□ role="contentinfo" on the shadow <footer> element — one per page; do not nest a <footer> inside another <footer>
□ <nav aria-label="Footer navigation"> wraps the link slot — distinguishes this nav landmark from the primary nav
□ Do not add role="contentinfo" to any ancestor — the component handles it internally
□ Ensure slotted <ads-text-link> elements have descriptive labels (WCAG 2.4.4 Link Purpose)
□ Copyright is a plain <p slot="copyright"> — not interactive, not inside the nav
□ Focus order: the footer is last in the natural tab order — no skip link out of it is needed
□ External links that open in a new tab announce it — see text-link §1.11
□ Touch targets: minimum 44×44px per link — via line-height and padding, not larger text
□ Default variant: brand-300 hover text on white ≈ 5.3:1 ✅
□ Colour contrast: default variant meets 4.5:1 on light surface; inverse variant is white text on a transparent footer — check the surface behind it gives at least 4.5:1 (brand-300 #A100FF ≈4.6:1 ✅)
□ Dark mode contrast: default variant on a dark page must use light text on a dark surface — verify --footer-text-default resolves to a light value (minimum 4.5:1 against the dark background). The token must not silently inherit the light-mode dark-text value in a dark context.
```

---

### 1.12 Token Mapping

**Height tokens (theme-independent):**

| CSS custom property | Value | Notes |
|---|---|---|
| `--footer-height-sm` | `var(--spacing-48)` | Minimum height for `size="sm"` (48px) |
| `--footer-height-md` | `var(--spacing-88)` | Minimum height for `size="md"` (88px) |
| `--footer-height-lg` | `var(--spacing-120)` | Minimum height for `size="lg"` (120px) |

**Colour tokens:**

| CSS custom property | Light | Dark | Role |
|---|---|---|---|
| `--footer-background-default` | `var(--global-background-surface-primary)` → `#FFFFFF` | → `#000000` | Default surface background — white in light mode, black in dark mode. Theme-scoped in the kit; nothing to add |
| `--footer-text-default` | `var(--global-text-body-color-primary)` → `#000000` | → `#FFFFFF` | Default text colour. Theme-scoped in the kit, so it turns white in dark mode on its own; nothing to add |
| `--footer-text-inverse` | `var(--global-text-body-color-inverse)` → `#FFFFFF` | `var(--global-text-body-color-inverse)` → `#FFFFFF` | Inverse mode text/link color — white in both modes |

> **Dark mode needs no overrides.** Both default tokens alias theme-scoped globals in
> `kit/spec-tokens.css`, so a `default` footer on a `data-theme="dark"` page gets a
> black background and white text. Earlier versions of this skill said to add dark
> overrides to `spec-tokens.css` — that's no longer needed, and kit files are never
> edited anyway.

**Padding tokens (theme-independent):**

| CSS custom property | Value | Notes |
|---|---|---|
| `--footer-padding-top-mobile` | `var(--global-gap-sm)` | Top/bottom padding on mobile |
| `--footer-padding-top-desktop` | `var(--global-gap-xl)` | Defined, but the kit doesn't use it — the desktop footer has a fixed height with the row centred |

**Border and link tokens — the light-page footer:**

| CSS custom property | Kit value | Required on a light page | Role |
|---|---|---|---|
| `--footer-border-width` | `0px` | `var(--border-xs)` → 1px | Top border width — the 1px line on light pages is a hard rule (`design` §6.2) |
| `--footer-border-color` | `var(--color-transparent)` | `var(--global-border-color-200)` → `#CFCFCF` | Top border colour |
| `--textlink-color-secondary-rested` | `var(--color-neutral-400)` | `var(--global-text-body-color-secondary)` | Link text at rest |
| `--textlink-color-secondary-hover` | `var(--color-neutral-500)` | `var(--color-brand-300)` | Link text on hover |

> **Library exception — footer top border and link colours.** The kit (from the ADS
> Hub) draws the footer with no top border and neutral link hovers. The library
> requires the 1px top border and brand-purple link hover on light pages. The kit is
> never edited, so **every page with a `default` footer adds this block to its own
> CSS.** Without it the footer fails a hard rule.

```css
/* Library exception (footer §1.12): light-page footer — 1px top border,
   dark link text at rest, brand purple on hover. */
ads-footer:not([variant]), ads-footer[variant="default"] {
  --footer-border-width: var(--border-xs);
  --footer-border-color: var(--global-border-color-200);
  --textlink-color-secondary-rested: var(--global-text-body-color-secondary);
  --textlink-color-secondary-hover:  var(--color-brand-300);
}
```

Custom properties set on the `ads-footer` element reach its shadow DOM and its slotted
links. Leave `inverse` footers untouched. On a dark page the `default`
footer's border still shows, in `--global-border-color-200`'s dark value.

**Gap tokens (theme-independent):**

| CSS custom property | Value | Notes |
|---|---|---|
| `--global-gap-sm` | `var(--spacing-16)` | Gap between nav items on mobile |
| `--global-gap-md` | `var(--spacing-24)` | Gap between nav items on desktop |

---

### 1.13 Implementation Notes

**Loading:**

```html
<!-- Components/ pages — load after spec-tokens.css -->
<script src="ads-spec-text-link.js"></script>
<script src="ads-spec-footer.js"></script>

<!-- Root-level pages -->
<script src="ads-spec-text-link.js"></script>
<script src="ads-spec-footer.js"></script>
```

**Basic usage** (plus the light-page CSS block in §1.12):

```html
<ads-footer layout="fixed-wide">
  <ads-text-link label="Privacy policy" variant="secondary" size="sm" href="/privacy"></ads-text-link>
  <ads-text-link label="Cookie policy"  variant="secondary" size="sm" href="/cookies"></ads-text-link>
  <ads-text-link label="Terms of use"   variant="secondary" size="sm" href="/terms"></ads-text-link>
  <p slot="copyright">Copyright 2001-<span data-current-year></span> Accenture. All rights reserved. Accenture Confidential. For internal use only.</p>
</ads-footer>
<!-- plus the year script below -->
```

**Dynamic copyright year:**

```html
<!-- Launch year (2001) stays fixed; only the end year is generated -->
<p slot="copyright">Copyright 2001-<span data-current-year></span> Accenture. All rights reserved. Accenture Confidential. For internal use only.</p>
<script>
  document.querySelectorAll('[data-current-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
</script>
```

**Sizes:**

```html
<ads-footer size="sm" layout="fixed-wide">…</ads-footer>  <!-- 48px min-height -->
<ads-footer size="md" layout="fixed-wide">…</ads-footer>  <!-- 88px min-height (default) -->
```

**Inverse (on a brand surface the page provides):**

```html
<!-- variant="inverse" auto-sets data-theme="dark" on the host element and has a
     transparent background, so it sits on the page's own brand surface.
     Use variant="inverse" on <ads-text-link> to get white link colour. -->
<section style="background: var(--color-brand-core-500);">  <!-- or a brand gradient preset, foundation §8 -->
  …
  <ads-footer variant="inverse" layout="fixed-wide">
    <ads-text-link label="Privacy policy" variant="inverse" size="sm" href="/privacy"></ads-text-link>
    <ads-text-link label="Cookie policy"  variant="inverse" size="sm" href="/cookies"></ads-text-link>
    <ads-text-link label="Terms of use"   variant="inverse" size="sm" href="/terms"></ads-text-link>
    <p slot="copyright">Copyright 2001-<span data-current-year></span> Accenture. All rights reserved. Accenture Confidential. For internal use only.</p>
  </ads-footer>
</section>
```

**Dark mode note:** There is no `dark` variant. On a dark-themed page (`data-theme="dark"` on `<html>` or an ancestor), use the `default` variant — it picks up the dark token values automatically (black background, white text).

---

### 1.14 Constraints & Guardrails

> **Theme-matching rule:** The footer variant must match the page theme — and the Header mode. On a light-mode page, always use `variant="default"`: white `--global-background-surface-primary` background, 1px `--global-border-color-200` top border, `--global-text-body-color-secondary` text, links hovering to `--color-brand-300`. On a dark-mode page, also use `variant="default"` — it turns black with white text through its tokens. `variant="inverse"` is only permitted on dark or branded/gradient surfaces. Never generate an inverse footer on a light-mode page — it is not a stylistic choice, it is a compliance rule.

| ✅ DO | ❌ DON'T |
|---|---|
| **Use `variant="default"` on light-mode and dark-mode pages** | Use `variant="inverse"` on a light-mode page — it violates the theme-matching rule. Don't write `variant="dark"` — the kit has no such variant |
| Add the §1.12 CSS block to the page so the default footer gets its 1px `--global-border-color-200` top border | Rely on the kit for the border — it ships `--footer-border-width: 0px`, so a white footer blends into a white page |
| Keep the footer `position: static` at the bottom of the document | Make the footer `sticky` or `fixed` |
| Generate the copyright end year at runtime | Hardcode the current year as a static string |
| Use `variant="inverse"` only on dark or branded/gradient surfaces | Default to `inverse` without checking the page theme |
| Include a footer on all pages to provide consistent access to supplementary information | Place critical information or primary CTAs only in the footer where they might be overlooked |
| Use the footer to display required legal information — copyright notices, terms of service, privacy policies | Overload the footer with too many links or sections, which can create confusion and reduce usability |
| Keep copyright text concise — standard format is "Copyright {year} Accenture. All rights reserved." | Use the footer primarily for marketing content in enterprise applications — footers are utility surfaces |
| Use `variant="inverse"` on `<ads-text-link>` elements inside an inverse footer | Use `variant="secondary"` inside an inverse footer — contrast will fail on the purple background |
| Put any footer override in the page's own CSS, on the `ads-footer` element | Edit `spec-tokens.css` or any other kit file |
