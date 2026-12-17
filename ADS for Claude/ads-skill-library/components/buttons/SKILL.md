---
name: buttons
description: "ADS button family: Standard Button (Brand, Inverse and all variants), Icon Button, Text Link, Text Link Group, Dropdown Button, and Split Button — tokens, sizes, states, CTA hierarchy, and focus rules. Use whenever ADS UI contains a button, CTA, icon button, or link-style action."
---

# ADS Buttons

This skill covers the full ADS button family: **Standard Button**, **Icon Button**, **Text Link**, **Text Link Group**, **Dropdown Button**, and **Split Button**. It depends on `foundation` — all token values, radius rules, spacing, motion, and accessibility rules defined there apply here.

**Button Group** (2–4 joined, selectable buttons — segmented-control style) is part of the same family but lives in its own skill: `components/button-group/SKILL.md` (`button-group`).

> **Source of truth:** §1 is synced from the ADS Hub spec (`Spec-Buttons.md`, Oct 2026); §2 (Icon Button) from the hub's dedicated `Spec-Icon-button.md` plus the Oct 2026 `Spec-Buttons.md` §2 updates; §3–4 (Text Link) follow the hub's dedicated `Spec-Text-link.md`. One documented library exception: the hero gradient CTA rule (§1.2a). Focus follows the hub's Focus Block (§1.10), as the kit draws it. Library addition: outlined icons fill on hover (§1.4).

> Always run the **Pre-build Checklist** from `foundation` before finalising any button.

---

## 1. Standard Button

### 1.1 Overview

The standard button is the primary interactive control for triggering actions. It appears in three semantic types (Brand, Inverse, Destructive), four variants (Primary, Secondary, Tertiary, Ghost), and three sizes (LG, MD, SM). All buttons use square corners (`--radius-square: 0px`) and fixed heights.

**Variant naming as of current build:**
- **Brand Secondary** — black filled button (was Neutral Primary)
- **Brand Tertiary** — outlined brand button (was Brand Secondary)
- Neutral Secondary and Neutral Ghost have been removed from the spec. The kit still accepts `palette="neutral"` but ships no styles for it — don't use it (§1.5).

Web component (vanilla): `ads-spec-button.js`.
Web component (NPM/Lit): `ads-web-components/src/components/ads-button/ads-button.ts`.

**Destructive variants implemented:** Destructive Primary (`.btn--destructive.btn--primary`), Destructive Secondary (`.btn--destructive.btn--secondary`), and Destructive Ghost (`.btn--destructive.btn--ghost`) are all implemented. Tertiary is not supported for the Destructive palette.

---

### 1.2 When to Use

| Situation | Recommended type / variant |
|---|---|
| Single most important action on a screen | Brand Primary |
| Supporting action alongside a primary CTA | Brand Tertiary (outlined) |
| High-emphasis supporting action | Brand Secondary (black filled) |
| Cancel, discard, or go back | Brand Ghost |
| Button placed on a dark, brand, or gradient background | Inverse Primary / Secondary |
| Primary CTA on a gradient or dark **hero** background | **Inverse Secondary, white-fill exception** — see §1.2a |
| Irreversible action: delete, remove, revoke | Destructive Primary (inside a confirmation modal) |
| Multiple actions in a group | Ghost (left) · Tertiary (middle) · Primary (right) |

---

### 1.2a Hero gradient surfaces — Inverse Secondary exception (library rule)

> **Known discrepancy with the ADS Hub — intentional.** The hub defines Inverse Secondary as a **black** fill with white text (§1.10) and recommends Inverse Primary on gradients (§1.15). For the primary CTA on a **gradient or dark hero**, this library overrides both: the CTA is Inverse Secondary rendered **white fill, black text**. Everywhere else, Inverse Secondary follows the hub tokens.

**Why:** hero areas are the highest-attention surface on a page. A purple button (Brand Primary or Inverse Primary) on a purple gradient dissolves into the background, which fails the spirit of WCAG 1.4.11 (non-text contrast ≥ 3:1). White fill gives the most contrast against any gradient stop.

**Rules:**
- Any `<section>` with a `radial-gradient`, `linear-gradient`, or solid `--color-brand-*` background counts as a gradient/dark hero surface.
- Primary action → **Inverse Secondary, white fill, black text**.
- Supporting actions on the same surface → **Inverse Tertiary** (white border) or **Inverse Ghost** — never Brand Tertiary or Brand Ghost, which are for light surfaces.
- Never place Brand Primary, Brand Secondary, Brand Tertiary or Brand Ghost on a gradient hero.

**Required on every page with a gradient/dark hero.** The kit's `<ads-button>` renders
Inverse Secondary **black**, following the Hub — the white fill only appears if the page
adds this override. Without it the hero CTA is wrong.

**CSS for `<ads-button>` (the kit component — use this by default):** the button styles
itself inside its shadow DOM, so page CSS can't target its classes. Override the tokens it
reads, on the element itself — custom properties set on the element win over the
page-level values in `spec-tokens.css`:
```css
/* Library exception (buttons §1.2a): primary CTA on a gradient/dark hero is
   Inverse Secondary with a white fill and black text. */
.hero ads-button[palette="inverse"][variant="secondary"] {
  --button-secondary-background-inverse-rested:   var(--color-neutral-white);
  --button-secondary-background-inverse-hover:    var(--color-neutral-100);
  --button-secondary-background-inverse-selected: var(--color-neutral-100);
  --button-secondary-text-inverse-rested:         var(--color-neutral-black);
  --button-secondary-text-inverse-hover:          var(--color-neutral-black);
  --button-secondary-text-inverse-selected:       var(--color-neutral-black);
}
```
```html
<section class="hero"> <!-- gradient background -->
  <ads-button palette="inverse" variant="secondary" label="Get started"></ads-button>
</section>
```
Change `.hero` to whatever class the page's hero section uses.

**CSS for a hand-built button** (only when not using `<ads-button>`):
```css
/* Inverse Secondary — primary CTA on a gradient/dark hero (library exception) */
.hero .btn--inverse.btn--secondary {
  background: var(--color-white);
  color: var(--color-black);
}
.hero .btn--inverse.btn--secondary:hover {
  background: var(--color-neutral-100);
}
/* Focus: standard Inverse Focus Block (white outer ring) — see §1.10 */
```

---

### 1.3 When Not to Use

- **Don't use two primary buttons** side by side — only one Primary per screen or action group.
- **Don't use a button where a link belongs** — if the action navigates without side effects, use a Text Link.
- **Don't surface Destructive Primary as a page-level action** — always confirm inside a modal before proceeding.
- **Don't use Inverse buttons on white or light backgrounds** — they are specifically for dark / brand surfaces.
- **Don't use buttons for navigation** — tabs, breadcrumbs, and nav links exist for that purpose.

---

### 1.4 Anatomy

Every button is composed of up to three elements, in this order:

```
[ Leading Icon? ]  [ Label ]  [ Trailing Icon? ]
```

| Element | Required | Notes |
|---|---|---|
| Label | Yes (standard button) | Always present — use `Button/LG` (18px / 400) for LG, `Button/MD` (16px / 400) for MD, `Button/SM` (14px / 400) for SM — Regular weight, not Semibold |
| Leading icon | Optional | Size tracks the button: `24px` (Icon/MD) for LG, `20px` (Icon/SM) for MD, `16px` (Icon/XS) for SM. Set by the component via `--button-general-icon-width/height-{size}` — the slotted SVG needs no `width`/`height` |
| Trailing icon | Optional | Same sizing as leading — use sparingly, not both at once unless intentional |
| Icon gap | — | `8px` gap between icon and label |
| Label underline | Hover and Selected only | Hidden at rest, on focus, while loading and when disabled; animates in beneath the label on hover and while pressed (the Figma label Accent property) — see §1.9 Behavior |

Leading and trailing icons are
positioned purely by DOM order relative to the label (`.btn__icon` before or after
`.btn__label`); the button's own `gap` handles spacing either way, no extra markup
needed. Icon color is `currentColor`, not the separate `--button-general-icon-*` color
tokens — those only cover a filled Primary background and would be invisible on a
transparent Secondary/Ghost button.

Icon **size** steps down one icon size per button size — SM → XS (16px), MD → SM (20px),
LG → MD (24px). The component's shadow CSS sizes `::slotted(svg)` from
`--button-general-icon-width/height-{sm|md|lg}` (spec-tokens.css: `-sm` →
`--global-icon-*-xs`, `-md` → `--global-icon-*-sm`, `-lg` → `--global-icon-*-md`), so any
`width`/`height` attribute on the slotted SVG is overridden. `ads-dropdown-button`'s
chevron follows the same mapping.

**Outlined → filled on hover.** Button icons are **outlined at rest** and switch to their **filled** version on hover and while pressed (Selected) — the `icons` rule for actionable icons. Material Symbols: animate the `FILL` axis (`font-variation-settings: 'FILL' 1`); SVG icons: supply the filled version (Icon Button's `icon-filled` slot). Icons with no filled form (chevrons, arrows) stay as they are. Disabled and loading buttons keep the outlined icon.

> Icon-only buttons (no label) are a separate component — see **Section 2: Icon Button**.

---

### 1.5 Variants

ADS uses three semantic button types, each with variants following the CTA hierarchy.

| Type | When to use |
|---|---|
| **Brand** | Default — all standard product UI interactions, including utility actions (use Brand Ghost or Brand Tertiary for low emphasis) |
| **Inverse** | Buttons placed on dark, brand-coloured, or gradient backgrounds |
| **Destructive** | Irreversible actions: delete, remove, revoke — must be intentional |

> **Don't use `palette="neutral"`.** The kit accepts it, but no neutral styles ship: `<ads-button>` and `<ads-dropdown-button>` render it unstyled, and `<ads-icon-button>` maps it to `brand`. For a utility action with no brand emphasis, use Brand Ghost or Brand Tertiary.

| Variant | Visual | Role |
|---|---|---|
| **Primary** | Filled background, no visible border | Single most important action — one per screen |
| **Secondary** | Black filled (white with black text in dark mode); Inverse Secondary is black on dark surfaces | High-emphasis supporting action |
| **Tertiary** | Outlined (1px border, no fill) | Supporting actions — multiple allowed |
| **Ghost** | No fill, no border | Low-priority or reversible actions (cancel, discard, back) |

#### Type usage guidance

Buttons signal the actions users can take; consistent implementation ensures they communicate their intended purpose.

- Use links to navigate to a new page. Don't use buttons for main navigation elements.
- **Primary** — the main call to action. Appears only once per page. Never used for navigation.
- **Secondary** — the standard call to action for everyday tasks and workflows. More common than primary; performs most actions across a product. Can appear multiple times per page, alone or alongside a primary button.
- **Tertiary** — less prominent, sometimes independent actions. Use alone or with a primary or secondary button when multiple calls to action exist.
- **Ghost** — the least pronounced action on a page. Often paired with other types, e.g. primary for the forward action, secondary for "Back", ghost for "Cancel".
- **Destructive primary** — irreversible, high-impact actions. Use sparingly, only where the consequences are clear and significant (deleting data, resetting settings, permanently removing content).
- **Destructive secondary** — secondary destructive actions that share space with a primary action, or where a filled button would create too much visual noise (a table row actions menu, a removable list item).
- **Destructive ghost** — low-density layouts, toolbars or inline actions where borders add clutter but the action still carries risk.

---

### 1.6 Distributions

Two distributions share the same element name, attribute API, slots, CSS parts, and token contract.

| | Vanilla HTML/JS | NPM Package (Lit/TS) |
|---|---|---|
| Source | `ads-spec-button.js` | `ads-web-components/src/components/ads-button/` |
| Load | `<script src="ads-spec-button.js">` | `npm install @accenture/ads-web-components lit` |
| Framework | None — plain script tag | Angular CLI, Vite, Webpack |
| `file://` | ✓ Works | ✗ Requires a bundler |
| Types | JSDoc comments | TypeScript (`@property`, `@customElement`) |
| XSS — label | Manual `_escape()` before `innerHTML` write | Lit `html\`\`` auto-escapes text interpolations |
| Loading width anim | `_renderWithWidthTransition()` imperative DOM | Declarative Lit re-render (no width animation) |
| Storybook | — | `ads-web-components/src/components/ads-button/ads-button.stories.ts` |

---

### 1.7 Props / API

`<ads-button>` — defined in `kit/spec-components/ads-spec-button.js`.

| Attribute | Type | Default | Description |
|---|---|---|---|
| `palette` | `"brand" \| "inverse" \| "destructive"` | `"brand"` | Semantic colour type (§1.5). The kit also accepts `"neutral"`, but it renders unstyled — don't use it |
| `variant` | `"primary" \| "secondary" \| "tertiary" \| "ghost"` | `"primary"` | Visual hierarchy variant. Brand Secondary = black filled. Brand Tertiary = outlined brand. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Fixed height tier |
| `label` | `string` | `""` | Visible button text |
| `disabled` | `boolean` | absent | Sets the native `disabled` attribute on the inner `<button>` |
| `loading` | `boolean` | absent | Shows a spinner and sets `disabled` + `aria-busy="true"`. Also settable as a property: `btn.loading = true`. |
| `type` | `"button" \| "submit" \| "reset"` | `"button"` | Native button `type` — not the colour type (that's `palette`) |

| Slot | Description |
|---|---|
| `prefix` | Leading icon — an SVG with `viewBox="0 0 24 24"`, `fill="currentColor"` and `aria-hidden="true"`. Sized by the component (§1.4). |
| `suffix` | Trailing icon, same sizing. Use one or the other, not both. |

**CSS part:** `base` — the inner `<button>` (`ads-button::part(base)`).

**Events:** the component adds no custom events. Listen for the native `click` on `<ads-button>`. A disabled or loading button doesn't fire it.

```html
<ads-button palette="brand" variant="secondary" label="Add item">
  <svg slot="prefix" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">...</svg>
</ads-button>
```

---

### 1.8 Data / Content Rules

- Button label text is always **Regular (400)** — not Semibold. (Changed from Semibold — see `--button-general-text-font-weight` in `spec-tokens.css`.)
- Labels must be **short, direct, and action-oriented** — lead with a verb: "Save", "Delete account", "Send report". If the label reads like a sentence, it belongs in body copy, not a button.
- **Maximum 24 characters** (including spaces) and **3–4 words** — both limits apply. A label that exceeds either signals the button is doing too much work.
- Do not use ALL CAPS on button labels — sentence case only.
- Icons inside buttons use `currentColor` — never hard-code an icon fill.

---

### 1.9 Behavior & Interactions

**Hover and Selected underline (live in `ads-button`, every palette/variant)**
- Every button label reveals a 1px underline on hover and while pressed (Selected), animating in left-to-right — matching the Figma `_Base/Button Label` Accent property, which is On for Hover and Selected and Off for Rested, Focus, Loading and Inactive — the same `scaleX(0)` → `scaleX(1)` reveal technique used by Product Lockup's title link and the Button label itself is not a special case: it's a shared `.btn__label::after` pseudo-element, not per-variant markup.
- `transform-origin: left`, `background: currentColor` — the underline always matches whatever text colour is currently active, so it never needs its own colour token and stays correct across every palette/variant/state combination automatically (including the loading-state text colour).
- Positioned `4px` below the label baseline, `1px` tall.
- Timing: `--duration-fast` (150ms) + `--easing-standard` — a Productive-mode micro-interaction, not a Moderate/Slow reveal.
- Suppressed on `:disabled` and while loading — a disabled or loading button's label never shows the underline, regardless of hover or press.
- Not a colour-only affordance: because the change is a `transform`, not `text-decoration`, it never causes layout shift and respects the site-wide "opacity is never transitioned — only scrims fade" motion rule (this is a scale transform, not an opacity fade, so it's exempt from that rule entirely).

**Icon fill on hover**
- Outlined icons switch to filled on hover and while pressed (Selected), alongside the label underline — see §1.4. Not on disabled or loading buttons.
- Material Symbols Sharp (see `icons`): `.btn:hover:not(:disabled) .material-symbols-sharp { font-variation-settings: 'FILL' 1; }`.

**Loading state**
- Available on any palette/variant. Uses `<ads-loader>` embedded in the button's shadow DOM — not a custom CSS spinner.
- Loader size: `xxs` (16px) for sm/md buttons; `xs` (24px) for lg.
- Loader variant is resolved automatically: `brand` (purple rings) for Brand Ghost; `inverse` (white rings) for every other type, because loading uses the filled selected colours.
- The label stays visible while loading — the spinner sits beside it. Don't swap the label for "Loading…" or add an `aria-label`; `aria-busy="true"` tells screen readers the button is working.
- **Loading enter / exit sequence:** resize and fade never overlap.
  - *Loading on:* the whole start sequence fits inside one MD motion duration (`--motion-medium-duration`, 300ms, `cubic-bezier(0, 0, 0.58, 1)`): the button grows to fit the spinner in the first half (150ms) while `<ads-loader>` is present but at opacity 0, then the loader fades in during the second half (150ms).
  - *Loading off:* the loader fades out first (150ms) — the button stays disabled with `aria-busy="true"` during the fade — then the button shrinks back (300ms) and re-renders without the loader.
  - The resize animates a wrapper, `.btn__loader-slot` (overflow hidden), not the button: its width goes 0 ↔ the loader's width, and its inline-start margin goes `-(--button-general-icon-spacing)` ↔ 0, so the collapsed slot and its flex gap take up no space. The button stays `width: auto` and grows frame by frame with the slot, so the label never jumps. (Pinning the button width while inserting a full-size loader made the centred label jump.)
  - Implemented in `_animateLoadingChange()`, `_resizeSlot()` and `_fadeLoader()`. Steps are sequenced with timers, not `transitionend`, so a hidden or removed button never stalls. Each toggle increments `_loadingSeq`; steps from an older toggle stop, so rapid on/off is safe. `prefers-reduced-motion: reduce` sets both durations to 0.
- Requires `ads-spec-loader.js` loaded on the page before `ads-spec-button.js`.
- Button is programmatically disabled during loading (`disabled` attribute set, `aria-busy="true"`).
- **Loading colours = selected state.** `.btn--loading` applies `--btn-bg-active` / `--btn-border-active` / `--btn-text-active` for every palette and variant, so the button reads as pressed-and-working from the click until the action completes. The spinner is `<ads-loader variant="inverse">` (white) for every type except Brand Ghost, whose selected state is brand text on a light tint (`variant="brand"`).

**Button groups**
*This covers rows of separate action buttons. For 2–4 joined, selectable buttons with similar actions (segmented-control style), use the Button Group component — `<ads-button-group>`, `components/button-group/SKILL.md`.*

When multiple buttons appear together, follow this order — left to right:
```
[ Ghost ]  [ Tertiary ]  [ Primary ]
```
Primary is always the rightmost button. Ghost (cancel/discard) is always leftmost.

| Context | Left (ghost) | Middle (secondary) | Right (primary) |
|---|---|---|---|
| Modal footer | Cancel | — | Confirm |
| Form footer | Discard | Save draft | Submit |
| Confirmation dialog | No, go back | — | Yes, delete *(destructive primary)* |
| Dashboard header | Export *(brand ghost)* | — | + New project *(brand primary)* |

**Equal-width rule (buttons in a group)**
All `ads-button` and `ads-select` elements that appear as siblings in a button group row must be the same width. Never let label-length differences create unequal buttons in the same row — it looks unfinished and breaks visual rhythm.

Equal width does **not** mean full width. The row stays content-width and left-aligned (see Width, §1.11): every button takes the width of the widest label, and the row doesn't stretch to fill its container.

Implementation pattern:
```html
<!-- Container — inline grid, gap from ADS spacing tokens -->
<div class="btn-group">
  <ads-button palette="brand" variant="ghost"     label="Cancel"></ads-button>
  <ads-button palette="brand" variant="secondary" label="Save draft"></ads-button>
  <ads-button palette="brand" variant="primary"   label="Submit"></ads-button>
</div>
```
```css
.btn-group {
  display: inline-grid;
  grid-auto-flow: column;
  grid-auto-columns: 1fr;   /* every column = the widest button */
  gap: var(--space-2);      /* 8px — standard group gap */
}
.btn-group ads-button::part(base) {
  width: 100%;              /* the inner <button> fills its grid column */
}
```

Where the design calls for a full-width row (a mobile modal footer, for example), use `display: grid` instead of `inline-grid` — the buttons then share the container width equally.

This rule applies any time buttons or selects appear as horizontal siblings — form footers, modal footers, filter bars, confirmation dialogs, and card CTAs.

> **Not for Button Group.** Buttons inside `<ads-button-group>` size to their labels (with the per-size minimum widths). The equal-width rule covers rows of separate action buttons only — see `components/button-group/SKILL.md`.

---

### 1.10 States

> Every palette × type reads `--button-{type}-{background|border|text}-{palette}-{state}` (Destructive: `--button-destructive-{type}-{part}-{state}`) for every state — the same variables the Figma library binds. Light and dark values live in `spec-tokens.css`; there are no dark-mode override blocks, and Inverse no longer hard-codes primitives. Values below are `token` = light value (dark value where it differs).
>
> All borders are **1px solid**. The border is present at rest (transparent where the token is transparent), so state changes never shift layout.
>
> **Focus** (every type) keeps the rested colours and adds the ADS **Focus Block**, on `:focus-visible` only (keyboard, not mouse clicks). `<ads-button>` draws it itself: a `box-shadow` with a soft glow (`--focusblock-glow`), a 2px inner ring in `--focusblock-outline-inner-color` (white) and an outer ring out to 4px in `--focusblock-outline-outer-color-brand` (`--color-brand-300`). Inverse types swap the outer ring to white (`--global-border-color-inverse`) so it stays visible on dark, purple and gradient surfaces. `outline: none` is set only because the box-shadow replaces it. Hand-built buttons copy the CSS in §1.14; the forced-colours fallback is in `accessibility`.
>
> **Hover and Active / Pressed rows also reveal the label underline** (see §1.9) — it is `currentColor`, so it always matches that row's text colour.
>
> **Loading** uses the Active / Pressed (selected) colours for every type.

#### Brand Primary
| State | Background | Border | Text / Icon |
|---|---|---|---|
| Rested | `--button-primary-background-brand-rested` = `--color-brand-core-300` | `--button-primary-border-brand-rested` = transparent | `--button-primary-text-brand-rested` = `--color-neutral-white` |
| Hover | `--button-primary-background-brand-hover` = `--color-brand-core-300` | `--button-primary-border-brand-hover` = transparent | `--button-primary-text-brand-hover` = `--color-neutral-white` |
| Active / Pressed | `--button-primary-background-brand-selected` = `--color-brand-core-400` | `--button-primary-border-brand-selected` = `--color-brand-core-400` (dark transparent) | `--button-primary-text-brand-selected` = `--color-neutral-white` |
| Focus | Rested | Rested + Focus Block | Rested |
| Disabled | `--button-primary-background-brand-inactive` = `--color-neutral-200` (dark `--color-neutral-400`) | `--button-primary-border-brand-inactive` = `--color-neutral-black` (dark `--color-neutral-white`) | `--button-primary-text-brand-inactive` = `--color-neutral-400` (dark `--color-neutral-200`) |
| Loading | Active / Pressed | Active / Pressed | Active / Pressed · `<ads-loader>` |

> Hover keeps the rested core purple 300 fill; the label underline is the hover cue.

#### Brand Secondary
| State | Background | Border | Text / Icon |
|---|---|---|---|
| Rested | `--button-secondary-background-brand-rested` = `--color-neutral-black` (dark `--color-neutral-100`) | `--button-secondary-border-brand-rested` = transparent | `--button-secondary-text-brand-rested` = `--color-neutral-white` (dark `--color-neutral-black`) |
| Hover | `--button-secondary-background-brand-hover` = `--color-brand-core-300` (both themes) | `--button-secondary-border-brand-hover` = transparent | `--button-secondary-text-brand-hover` = `--color-neutral-white` (both themes) |
| Active / Pressed | `--button-secondary-background-brand-selected` = `--color-brand-core-400` | `--button-secondary-border-brand-selected` = transparent | `--button-secondary-text-brand-selected` = `--color-neutral-white` |
| Focus | Rested | Rested + Focus Block | Rested |
| Disabled | `--button-secondary-background-brand-inactive` = `--color-neutral-200` (dark `--color-neutral-400`) | `--button-secondary-border-brand-inactive` = `--color-neutral-black` (dark `--color-neutral-white`) | `--button-secondary-text-brand-inactive` = `--color-neutral-400` (dark `--color-neutral-200`) |
| Loading | Active / Pressed | Active / Pressed | Active / Pressed · `<ads-loader>` |

> Black fill in light mode, neutral 100 fill with black text in dark mode — the dark values come from the tokens, so there is no dark-mode override block.

#### Brand Tertiary
| State | Background | Border | Text / Icon |
|---|---|---|---|
| Rested | `--button-tertiary-background-brand-rested` = transparent | `--button-tertiary-border-brand-rested` = `--color-neutral-black` (dark `--color-neutral-white`) | `--button-tertiary-text-brand-rested` = `--color-brand-core-300` (dark `--color-neutral-white`) |
| Hover | `--button-tertiary-background-brand-hover` = `--color-brand-core-100` (dark transparent) | `--button-tertiary-border-brand-hover` = `--color-brand-core-400` | `--button-tertiary-text-brand-hover` = `--color-brand-core-400` (dark `--color-neutral-white`) |
| Active / Pressed | `--button-tertiary-background-brand-selected` = `--color-brand-core-400` | `--button-tertiary-border-brand-selected` = `--color-brand-core-400` | `--button-tertiary-text-brand-selected` = `--color-neutral-white` |
| Focus | Rested | Rested + Focus Block | Rested |
| Disabled | `--button-tertiary-background-brand-inactive` = `--color-neutral-200` (dark `--color-neutral-400`) | `--button-tertiary-border-brand-inactive` = `--color-neutral-black` (dark `--color-neutral-white`) | `--button-tertiary-text-brand-inactive` = `--color-neutral-400` (dark `--color-neutral-200`) |
| Loading | Active / Pressed | Active / Pressed | Active / Pressed · `<ads-loader>` |

> Outlined: black border in light mode, white in dark. Hover adds a core purple 100 tint in light mode only.

#### Brand Ghost
| State | Background | Border | Text / Icon |
|---|---|---|---|
| Rested | `--button-ghost-background-brand-rested` = transparent | `--button-ghost-border-brand-rested` = transparent | `--button-ghost-text-brand-rested` = `--color-brand-core-300` (dark `--color-brand-core-100`) |
| Hover | `--button-ghost-background-brand-hover` = `--color-brand-core-100` (dark `--color-neutral-500`) | `--button-ghost-border-brand-hover` = transparent | `--button-ghost-text-brand-hover` = `--color-brand-core-400` (dark `--color-neutral-white`) |
| Active / Pressed | `--button-ghost-background-brand-selected` = `--color-brand-core-100` (dark `--color-brand-core-500`) | `--button-ghost-border-brand-selected` = `--color-brand-core-400` (dark `--color-brand-core-200`) | `--button-ghost-text-brand-selected` = `--color-brand-core-400` (dark `--color-neutral-white`) |
| Focus | Rested | Rested + Focus Block | Rested |
| Disabled | `--button-ghost-background-brand-inactive` = `--color-neutral-200` (dark `--color-neutral-400`) | `--button-ghost-border-brand-inactive` = `--color-neutral-black` (dark `--color-neutral-white`) | `--button-ghost-text-brand-inactive` = `--color-neutral-400` (dark `--color-neutral-200`) |
| Loading | Active / Pressed | Active / Pressed | Active / Pressed · `<ads-loader>` |

> No container at rest. Selected adds a border (core purple 400; core purple 200 in dark mode, with a core purple 500 fill).

#### Inverse
> Use only on dark, brand-coloured (`--color-brand-*`), or gradient backgrounds.

##### Inverse Primary
| State | Background | Border | Text / Icon |
|---|---|---|---|
| Rested | `--button-primary-background-inverse-rested` = `--color-brand-core-300` | `--button-primary-border-inverse-rested` = transparent | `--button-primary-text-inverse-rested` = `--color-neutral-white` |
| Hover | `--button-primary-background-inverse-hover` = `--color-brand-core-300` | `--button-primary-border-inverse-hover` = transparent | `--button-primary-text-inverse-hover` = `--color-neutral-white` |
| Active / Pressed | `--button-primary-background-inverse-selected` = `--color-brand-core-400` | `--button-primary-border-inverse-selected` = `--color-neutral-white` | `--button-primary-text-inverse-selected` = `--color-neutral-white` |
| Focus | Rested | Rested + Focus Block (white outer ring) | Rested |
| Disabled | `--button-primary-background-inverse-inactive` = `--color-neutral-200` (dark `--color-neutral-400`) | `--button-primary-border-inverse-inactive` = `--color-neutral-black` (dark `--color-neutral-white`) | `--button-primary-text-inverse-inactive` = `--color-neutral-400` (dark `--color-neutral-200`) |
| Loading | Active / Pressed | Active / Pressed | Active / Pressed · `<ads-loader>` |

> Matches Brand Primary on dark surfaces; selected adds a white border.

##### Inverse Secondary
| State | Background | Border | Text / Icon |
|---|---|---|---|
| Rested | `--button-secondary-background-inverse-rested` = `--color-neutral-black` | `--button-secondary-border-inverse-rested` = transparent | `--button-secondary-text-inverse-rested` = `--color-neutral-white` |
| Hover | `--button-secondary-background-inverse-hover` = `--color-brand-core-400` | `--button-secondary-border-inverse-hover` = transparent | `--button-secondary-text-inverse-hover` = `--color-neutral-white` |
| Active / Pressed | `--button-secondary-background-inverse-selected` = `--color-brand-core-400` | `--button-secondary-border-inverse-selected` = `--color-neutral-white` | `--button-secondary-text-inverse-selected` = `--color-neutral-white` |
| Focus | Rested | Rested + Focus Block (white outer ring) | Rested |
| Disabled | `--button-secondary-background-inverse-inactive` = `--color-neutral-200` (dark `--color-neutral-400`) | `--button-secondary-border-inverse-inactive` = `--color-neutral-black` (dark `--color-neutral-white`) | `--button-secondary-text-inverse-inactive` = `--color-neutral-400` (dark `--color-neutral-200`) |
| Loading | Active / Pressed | Active / Pressed | Active / Pressed · `<ads-loader>` |

> Black fill, white text on dark surfaces. Hover and selected fill core purple 400; selected adds a white border.
>
> **Library exception:** as the primary CTA on a gradient/dark **hero**, Inverse Secondary is rendered white fill, black text — see §1.2a.

##### Inverse Tertiary
| State | Background | Border | Text / Icon |
|---|---|---|---|
| Rested | `--button-tertiary-background-inverse-rested` = transparent | `--button-tertiary-border-inverse-rested` = `--color-neutral-white` | `--button-tertiary-text-inverse-rested` = `--color-neutral-white` |
| Hover | `--button-tertiary-background-inverse-hover` = `--color-brand-core-400` (dark transparent) | `--button-tertiary-border-inverse-hover` = `--color-brand-core-400` | `--button-tertiary-text-inverse-hover` = `--color-neutral-white` |
| Active / Pressed | `--button-tertiary-background-inverse-selected` = `--color-brand-core-400` | `--button-tertiary-border-inverse-selected` = `--color-neutral-white` | `--button-tertiary-text-inverse-selected` = `--color-neutral-white` |
| Focus | Rested | Rested + Focus Block (white outer ring) | Rested |
| Disabled | `--button-tertiary-background-inverse-inactive` = `--color-neutral-200` (dark `--color-neutral-400`) | `--button-tertiary-border-inverse-inactive` = `--color-neutral-black` (dark `--color-neutral-white`) | `--button-tertiary-text-inverse-inactive` = `--color-neutral-400` (dark `--color-neutral-200`) |
| Loading | Active / Pressed | Active / Pressed | Active / Pressed · `<ads-loader>` |

> White outline and text. Hover fills core purple 400 in light mode (transparent in dark mode, per the token); selected fills core purple 400 with a white border.

##### Inverse Ghost
| State | Background | Border | Text / Icon |
|---|---|---|---|
| Rested | `--button-ghost-background-inverse-rested` = transparent | `--button-ghost-border-inverse-rested` = transparent | `--button-ghost-text-inverse-rested` = `--color-brand-core-100` |
| Hover | `--button-ghost-background-inverse-hover` = transparent | `--button-ghost-border-inverse-hover` = transparent | `--button-ghost-text-inverse-hover` = `--color-brand-core-200` |
| Active / Pressed | `--button-ghost-background-inverse-selected` = `--color-brand-core-500` | `--button-ghost-border-inverse-selected` = `--color-brand-core-200` | `--button-ghost-text-inverse-selected` = `--color-brand-core-200` |
| Focus | Rested | Rested + Focus Block (white outer ring) | Rested |
| Disabled | `--button-ghost-background-inverse-inactive` = `--color-neutral-200` (dark `--color-neutral-400`) | `--button-ghost-border-inverse-inactive` = `--color-neutral-black` (dark `--color-neutral-white`) | `--button-ghost-text-inverse-inactive` = `--color-neutral-400` (dark `--color-neutral-200`) |
| Loading | Active / Pressed | Active / Pressed | Active / Pressed · `<ads-loader>` |

> No container; core purple 100 text, core purple 200 on hover. Selected fills core purple 500 with a core purple 200 border.

#### Destructive

##### Destructive Primary
| State | Background | Border | Text / Icon |
|---|---|---|---|
| Rested | `--button-destructive-primary-background-rested` = `--color-status-critical-300` | `--button-destructive-primary-border-rested` = transparent | `--button-destructive-primary-text-rested` = `--color-neutral-white` |
| Hover | `--button-destructive-primary-background-hover` = `--color-status-critical-300` | `--button-destructive-primary-border-hover` = `--color-status-critical-300` | `--button-destructive-primary-text-hover` = `--color-neutral-white` |
| Active / Pressed | `--button-destructive-primary-background-selected` = `--color-status-critical-400` | `--button-destructive-primary-border-selected` = `--color-status-critical-400` | `--button-destructive-primary-text-selected` = `--color-neutral-white` |
| Focus | Rested | Rested + Focus Block | Rested |
| Disabled | `--button-destructive-primary-background-inactive` = `--color-neutral-200` (dark `--color-neutral-400`) | `--button-destructive-primary-border-inactive` = `--color-neutral-black` (dark `--color-neutral-white`) | `--button-destructive-primary-text-inactive` = `--color-neutral-400` (dark `--color-neutral-200`) |
| Loading | Active / Pressed | Active / Pressed | Active / Pressed · `<ads-loader>` |

> Hover keeps the critical 300 fill and adds a critical 300 border; selected darkens to critical 400.

##### Destructive Secondary
| State | Background | Border | Text / Icon |
|---|---|---|---|
| Rested | `--button-destructive-secondary-background-rested` = transparent | `--button-destructive-secondary-border-rested` = `--color-status-critical-300` (dark `--color-status-critical-200`) | `--button-destructive-secondary-text-rested` = `--color-status-critical-300` (dark `--color-neutral-white`) |
| Hover | `--button-destructive-secondary-background-hover` = transparent | `--button-destructive-secondary-border-hover` = `--color-status-critical-400` (dark `--color-status-critical-300`) | `--button-destructive-secondary-text-hover` = `--color-status-critical-300` (dark `--color-neutral-white`) |
| Active / Pressed | `--button-destructive-secondary-background-selected` = `--color-status-critical-400` | `--button-destructive-secondary-border-selected` = `--color-status-critical-400` (dark `--color-status-critical-300`) | `--button-destructive-secondary-text-selected` = `--color-neutral-white` |
| Focus | Rested | Rested + Focus Block | Rested |
| Disabled | `--button-destructive-secondary-background-inactive` = `--color-neutral-200` (dark `--color-neutral-400`) | `--button-destructive-secondary-border-inactive` = `--color-neutral-black` (dark `--color-neutral-white`) | `--button-destructive-secondary-text-inactive` = `--color-neutral-400` (dark `--color-neutral-200`) |
| Loading | Active / Pressed | Active / Pressed | Active / Pressed · `<ads-loader>` |

> Critical outline and text (white text in dark mode). Selected fills critical 400 with white text — straight from the tokens, no override.

##### Destructive Ghost
| State | Background | Border | Text / Icon |
|---|---|---|---|
| Rested | `--button-destructive-ghost-background-rested` = transparent | `--button-destructive-ghost-border-rested` = transparent | `--button-destructive-ghost-text-rested` = `--color-status-critical-300` (dark `--color-status-critical-200`) |
| Hover | `--button-destructive-ghost-background-hover` = transparent | `--button-destructive-ghost-border-hover` = transparent | `--button-destructive-ghost-text-hover` = `--color-status-critical-300` (dark `--color-status-critical-200`) |
| Active / Pressed | `--button-destructive-ghost-background-selected` = `--color-status-critical-400` (dark `--color-status-critical-300`) | `--button-destructive-ghost-border-selected` = transparent | `--button-destructive-ghost-text-selected` = `--color-neutral-white` |
| Focus | Rested | Rested + Focus Block | Rested |
| Disabled | `--button-destructive-ghost-background-inactive` = `--color-neutral-200` (dark `--color-neutral-400`) | `--button-destructive-ghost-border-inactive` = `--color-neutral-black` (dark `--color-neutral-white`) | `--button-destructive-ghost-text-inactive` = `--color-neutral-400` (dark `--color-neutral-200`) |
| Loading | Active / Pressed | Active / Pressed | Active / Pressed · `<ads-loader>` |

> No container, critical text. Selected fills critical 400 with white text.

---

### 1.11 Responsive Behavior

| Viewport | Guidance |
|---|---|
| Desktop (≥ 720px) | All three sizes available. Primary page actions use LG; form actions use MD; cards and dense contexts use SM. |
| Mobile (< 720px) | Prefer MD or LG for primary actions — SM is touch-target borderline. Full-width buttons (`width: 100%`) are acceptable for modal footers and single-action screens. |
| Touch targets | All sizes: minimum 44px touch target regardless of visual height. SM (32px visual) must expand clickable area via `min-height: 44px` or `::before` pseudo-element — do not enlarge the visible button. |
| Button groups on mobile | Stack vertically: Primary on top, Ghost at bottom. Never let a row of buttons overflow horizontally. |

#### Width

Default to a standard, content-width button, left-aligned in its container — `width: 100%`
is an accepted exception, not a default, and only applies when:

- The design specifically calls for it (a deliberate layout decision, not a fallback).
- An existing pattern already uses it — a modal footer, a single-action confirmation
  screen.
- On a mobile viewport, where a full-width primary action is often the right call for
  its tap target and visual weight.

Left-aligned, content-width is the default everywhere else: inside cards, forms,
toolbars, and page sections.

| ✅ DO | ❌ DON'T |
|---|---|
| Default to a standard, left-aligned button | Stretch a button to full width just because its container has room |
| Use full width only when the design calls for it, an existing pattern already uses it, or on mobile | Treat full width as the default sizing choice on desktop |

#### Size × Context (desktop)

| Context | Button size |
|---|---|
| Standalone page / hero | LG |
| Page sections | MD |
| Card CTA / inside a card | SM (`card` §1.13) |
| Inside a modal | SM |
| Inside a table row | SM |
| Form primary action | MD |

All buttons use `--radius-square` (0px). Fixed heights — no padding-based sizing.

| Size | Height | Padding (H only) | Font size / weight | Line height | Icon size | Min-width |
|---|---|---|---|---|---|---|
| **LG** | `52px` | `--space-6` (24px) | `18px / 400` | `18px` | `24px` (Icon/MD) | `120px` |
| **MD** | `40px` | `--space-6` (24px) | `16px / 400` | `16px` | `20px` (Icon/SM) | `80px` |
| **SM** | `32px` | `--space-6` (24px) | `14px / 400` | `14px` | `16px` (Icon/XS) | `40px` |

> All three sizes use the same **24px horizontal padding** (`--space-6`). Height is fixed — do not use `padding-top`/`padding-bottom` to control height; set `height` directly and use `align-items: center`.

---

### 1.12 Accessibility

```
□ Native <button> element used — never a styled <div> or <span>
□ type="button" on all non-submit buttons (prevents accidental form submit)
□ disabled attribute set for disabled state — not CSS-only
□ Loading: aria-busy="true" + disabled, label stays visible — no aria-label="Loading…"
□ Focus: Focus Block on :focus-visible only — 2px white inner ring + brand-300 outer ring to 4px (Inverse → white outer ring); outline: none only because the box-shadow replaces it
□ Touch target: 44px min-height (standard) — SM uses expanded hit area via ::before or min-height
□ No raw hex values — all colours via var(--color-*)
□ All sizes: --radius-square (0px)
□ Border: 1px solid (--border-xs)
□ Fixed heights: LG=52px, MD=40px, SM=32px
□ Horizontal padding: --space-6 (24px) all sizes
□ Hover/active transitions: --duration-fast + --easing-standard only
□ No fade/opacity transitions on button element itself
```

---

### 1.13 Token Mapping

See §1.10 States for the complete token map. Quick reference for rested defaults (light mode; every value is a `--button-*` token):

| Type | Variant | Background | Border | Text |
|---|---|---|---|---|
| Brand | Primary | `--color-brand-300` | — | `--color-white` |
| Brand | Secondary | `--color-neutral-black` (dark `--color-neutral-100`) | — | `--color-neutral-white` (dark `--color-neutral-black`) |
| Brand | Tertiary | transparent | `--color-black` | `--color-brand-300` |
| Brand | Ghost | transparent | — | `--color-brand-300` |
| Inverse | Primary | `--color-brand-core-300` | — | `--color-neutral-white` |
| Inverse | Secondary | `--color-neutral-black` | — | `--color-neutral-white` |
| Inverse | Tertiary | transparent | `--color-neutral-white` | `--color-neutral-white` |
| Inverse | Ghost | transparent | — | `--color-brand-core-100` |
| Destructive | Primary | `--color-critical-300` | — | `--color-white` |
| Destructive | Secondary | transparent | `--color-critical-300` (light) · `--color-critical-200` (dark) | `--color-critical-300` (light) · `--color-white` (dark) |
| Destructive | Ghost | transparent | — | `--color-critical-300` |

---

### 1.14 Implementation Notes

```jsx
// Standard button — always use native <button> element
<button
  type="button"
  className={`${styles.btn} ${styles.brandPrimary} ${styles.md}`}
  onClick={handleClick}
>
  Label
</button>

// Loading state — the label stays; aria-busy announces the work
<button
  type="button"
  disabled
  aria-busy="true"
  className={`${styles.btn} ${styles.brandPrimary} ${styles.md}`}
>
  Label
  {/* Spinner is <ads-loader>, not a custom CSS spinner — see §1.9 Loading state */}
  <ads-loader size="xxs" variant="inverse" aria-hidden="true" />
</button>
```

Transition properties to animate on the button itself: `background-color`, `border-color`, `color`.
Duration + easing: `--duration-fast` (150ms) + `--easing-standard`.
Do **not** animate layout properties (height, width, padding) or apply opacity transitions to the button element.

**Token-driven palettes.** Each `.btn--{palette}.btn--{type}` block sets all twelve `--btn-*` cascade variables (background / border / text × rested / hover / active / inactive) from `--button-{type}-{part}-{palette}-{state}` — Destructive reads `--button-destructive-{type}-{part}-{state}`. These are the variables the Figma library binds, so a Figma value change is a `spec-tokens.css` change only. Dark mode comes from the tokens' `[data-theme="dark"]` values — there are no `:host-context([data-theme="dark"])` overrides, and Inverse reads its tokens rather than primitives.

**Focus ring CSS** — the Focus Block, as `ads-spec-button.js` draws it (see §1.10):
```css
.btn:focus-visible {
  outline: none; /* the box-shadow below replaces it */
  box-shadow:
    var(--focusblock-glow),
    0 0 0 var(--focusblock-outline-inner-border) var(--focusblock-outline-inner-color),
    0 0 0 var(--focusblock-outline-outer-spread) var(--focusblock-outline-outer-color-brand);
}
.btn--inverse:focus-visible { /* white outer ring on dark / purple / gradient surfaces */
  box-shadow:
    0 0 0 var(--focusblock-outline-inner-border) var(--focusblock-outline-inner-color),
    0 0 0 var(--focusblock-outline-outer-spread) var(--global-border-color-inverse);
}
```

**Label underline CSS** (see §1.9 for the full behavior spec):
```css
.btn__label {
  position: relative;
  display: inline-block;
}
.btn__label::after {
  content: '';
  position: absolute;
  left: 0;
  bottom: -4px;
  width: 100%;
  height: 1px;
  background: currentColor;
  transform: scaleX(0);
  transform-origin: left;
  transition: transform var(--duration-fast) var(--easing-standard);
}
/* Hover and Selected (pressed) — not while loading */
.btn:hover:not(:disabled) .btn__label::after,
.btn:active:not(:disabled):not(.btn--loading) .btn__label::after {
  transform: scaleX(1);
}
```
One shared rule for every palette/variant — `currentColor` means it never needs a per-variant override.

> ❌ **Never use `border-bottom` or `text-decoration` to simulate the underline.** A colour toggle is instant — no animation — and it fails the motion spec. The `::after` transform is the only valid implementation. This is the most common shortcut that breaks the hover spec:
> ```css
> /* ❌ Wrong */
> .btn span { border-bottom: 1px solid transparent; }
> .btn:hover span { border-bottom-color: currentColor; }
>
> /* ✅ Correct — scaleX transform on ::after, as above */
> ```

---

### 1.15 Constraints & Guardrails

| ✅ DO | ❌ DON'T |
|---|---|
| Use **Brand Primary** as the single primary CTA per screen | Place two filled/primary buttons side-by-side |
| Use **Ghost** for cancel, discard, go back | Use Secondary for cancel — it draws equal weight |
| Use **Inverse** type on dark/brand/gradient backgrounds; on a gradient **hero**, the primary CTA is white-fill Inverse Secondary (§1.2a) | Use Brand Primary or Inverse Primary as the primary CTA on a purple gradient hero — purple dissolves into purple |
| Use **Destructive Primary** only inside a confirmation modal, never inline | Surface a destructive primary as a page-level action |
| Set `disabled` attribute — never fake-disable with `opacity` or pointer-events | Style disabled state without the HTML `disabled` attribute |
| Button label text is always **Regular (400)** *(changed from Semibold)* | Use Semibold weight on button labels |
| Icons inside buttons use `currentColor` | Hard-code an icon fill colour |
| All buttons: `--radius-square` (0px) | Round button corners |
| All borders are `border-style: solid`, **1px** (`--border-xs`, changed from 2px) | Use `dashed`, `dotted`, or any non-solid border style — never in ADS |
| Fixed heights: LG=52px, MD=40px, SM=32px | Use padding-based height sizing |
| All sizes use 24px horizontal padding (`--space-6`) | Use different horizontal padding per size |
| SM touch target: `min-height: 44px` (or `::before` expansion) to meet WCAG | Visually enlarge SM to 44px height |
| Transition: `background`, `border-color`, `color` — `--duration-fast` + `--easing-standard` | Fade, scale, or animate layout properties on button hover |
| Use Brand Ghost or Brand Tertiary for low-emphasis utility actions | Use `palette="neutral"` — the kit ships no neutral styles, so the button renders unstyled |
| Read every state from the `--button-*` tokens (Figma `Button/*` variables), including Inverse and dark mode | Hard-code primitives in a palette block or add a `data-theme="dark"` override — dark values belong in `spec-tokens.css` |
| Reveal the label underline via `transform: scaleX()` + `currentColor`, on hover and Selected, on every palette/variant | Give the underline its own colour token, or fade it in with `opacity` |
| Use `palette="destructive" variant="ghost"` for low-prominence destructive actions paired with a red icon | Use Destructive Ghost as a primary action — it lacks the visual weight to command immediate attention |

---

## 2. Icon Button

> **Source of truth:** the hub's dedicated `Spec-Icon-button.md` and its `<ads-icon-button>` component (API, variants, slots), updated with the Oct 2026 `Spec-Buttons.md` §2 changes (hover-border tokens, 16 / 20 / 24px icons, 44px touch target). Focus uses the Focus Block, as for the Standard Button (§1.10).

### 2.1 Overview

The Icon Button is a square, label-free button that contains only a single icon. It uses the same palette × variant × size token system as the Standard Button — all four variants (Primary, Secondary, Tertiary, Ghost) are supported. Three sizes (SM/MD/LG) produce a square footprint. Accessibility is maintained entirely through a required `aria-label` attribute. The icon is **outlined at rest and filled on hover and active** — supply the filled version via `slot="icon-filled"` (or the Material Symbols `FILL` axis) whenever one exists.

Web component (vanilla): `ads-spec-icon-button.js`.
Web component (NPM/Lit): `ads-web-components/src/components/ads-icon-button/ads-icon-button.ts`.

---

### 2.2 When to Use

| Situation | Rationale |
|---|---|
| Repeated, identical actions in a table or list (delete row, edit row, expand row) | The action context is clear from position and icon alone |
| Compact toolbars or action groups where label text would overflow | Space is at a premium and the icon is self-explanatory |
| Pagination controls (next, previous, first, last) | The directional metaphor is universally understood |
| Media controls (play, pause, skip) | Standard icons are globally recognised |
| Search trigger or other spatially obvious actions | An icon universally communicates the action |

Always pair an icon button with a tooltip on hover/focus to confirm the action for sighted users (§2.11).

> **Close / dismiss inside modals, drawers and toasts:** use the dedicated `<ads-close-button>` (`components/close-button/SKILL.md`), not a generic icon button.

---

### 2.3 When Not to Use

- **When the action is ambiguous** — if the icon alone might not communicate the intent, use a labelled `<ads-button>` instead.
- **When there is room for a labelled button** — always prefer visible labels.
- **Primary call-to-action on a screen** — a standalone icon button has lower visual weight than a labelled primary button. Use `<ads-button>` for the main CTA.
- **Destructive actions without confirmation** — never place a Destructive icon button as a bare inline control. Always trigger a confirmation modal first.

---

### 2.4 Anatomy

```
[ ① Container — square <button> ]
  [ ② Icon slot — <slot name="icon"> ]
```

| # | Part | Description |
|---|---|---|
| 1 | Container | The square `<button>`. Width and height come from `--button-icon-{width\|height}-{size}` tokens. 4px padding on all sides. Carries all state colours, the Focus Block and the border. |
| 2 | Icon | The slotted SVG, sized by the slot container: 16px (SM), 20px (MD), 24px (LG). Must carry `aria-hidden="true"` — the `aria-label` attribute on the host provides the accessible name. |

The visual container is smaller than the touch target on SM and MD — the touch target is always 44×44px minimum (§2.7).

---

### 2.5 Variants

Icon buttons support all four standard Button variants:

| Variant | Visual | Use case |
|---|---|---|
| `primary` | Filled with the palette surface colour | Highest-weight icon action in a group |
| `secondary` | Black filled (neutral-100 fill, black icon in dark mode) | Supporting icon action alongside a primary |
| `tertiary` | Outlined border, brand/inverse icon colour | Lower-emphasis icon action that still needs a container |
| `ghost` | Transparent; colour applied to icon only | Low-weight, subtle icon action |

**Destructive supports `primary`, `secondary` and `ghost`.** Passing `tertiary` with `palette="destructive"` falls back to `primary` via the `_safeVariant` getter — there is no outlined destructive style.

**States** use the same `--button-*` tokens as the Standard Button (§1.10), with one difference: Primary and Secondary **hover borders** read `--button-icon-{type}-border-{palette}-hover` (Figma `Button Icon/*`) — core purple 500 on Brand Primary, core purple 400 on Brand Secondary, white on Inverse, critical 400 on Destructive.

Rested defaults (light mode; dark values from the tokens):

| Palette | Variant | Background | Icon colour |
|---|---|---|---|
| Brand | Primary | `--color-brand-core-300` | `--color-neutral-white` |
| Brand | Secondary | `--color-neutral-black` (dark `--color-neutral-100`) | `--color-neutral-white` (dark `--color-neutral-black`) |
| Brand | Tertiary | transparent, `--color-neutral-black` border | `--color-brand-core-300` |
| Brand | Ghost | transparent | `--color-brand-core-300` |
| Inverse | Primary | `--color-brand-core-300` | `--color-neutral-white` |
| Inverse | Secondary | `--color-neutral-black` | `--color-neutral-white` |
| Inverse | Tertiary | transparent, `--color-neutral-white` border | `--color-neutral-white` |
| Inverse | Ghost | transparent | `--color-brand-core-100` |
| Destructive | Primary | `--color-status-critical-300` | `--color-neutral-white` |
| Destructive | Secondary | transparent, critical border | `--color-status-critical-300` (dark `--color-neutral-white`) |
| Destructive | Ghost | transparent | `--color-status-critical-300` (dark `--color-status-critical-200`) |

---

### 2.6 Palettes

Same palettes as `<ads-button>`:

| Palette | When to use |
|---|---|
| `brand` | Standard product UI on light surfaces |
| `inverse` | On dark, brand, or gradient surfaces |
| `destructive` | Irreversible icon actions — inside a confirmation modal only. Supports `primary` (red filled), `secondary` (outlined red) and `ghost` (red icon, no container) |

The kit also accepts `neutral`, but maps it to `brand` (`_safePalette`) — no neutral styles ship. Don't use it (§1.5).

---

### 2.7 Sizes

| Size | Container | Icon | Min touch target |
|---|---|---|---|
| `sm` | 32×32px | 16px (Icon/XS) | 44×44px |
| `md` (default) | 40×40px | 20px (Icon/SM) | 44×44px |
| `lg` | 52×52px | 24px (Icon/MD) | 44×44px |

Container sizes match the Standard Button heights (32 / 40 / 52px). Icon sizes follow the Standard Button icon mapping (§1.4). Expand the clickable area to 44×44px with `padding` or a `::before` pseudo-element — never enlarge the visible container.

> **Hub discrepancy:** `Spec-Icon-button.md` (Sep 2026) lists 20 / 20 / 24px icons; `Spec-Buttons.md` §2.7 (Oct 2026) lists 16 / 20 / 24px. The library follows the newer `Spec-Buttons.md` values.

---

### 2.8 Props / API (web component)

#### `<ads-icon-button>` Attributes

| Attribute | Type | Default | Description |
|---|---|---|---|
| `palette` | `"brand"\|"inverse"\|"destructive"` | `"brand"` | Semantic colour type. `"neutral"` is accepted but maps to `brand` — don't use it |
| `variant` | `"primary"\|"secondary"\|"tertiary"\|"ghost"` | `"primary"` | Visual weight. Destructive supports `primary`, `secondary` and `ghost` — `tertiary` falls back to `primary`. |
| `size` | `"sm"\|"md"\|"lg"` | `"md"` | Square footprint |
| `aria-label` | `string` | `"icon button"` | **Required.** Accessible name — describes the action, not the icon (e.g. "Delete row", not "Trash icon"). Always set explicitly |
| `disabled` | `boolean` | absent | Sets native `disabled` |
| `type` | `"button"\|"submit"\|"reset"` | `"button"` | Native button type |

#### Slots

| Slot | Required | Description |
|---|---|---|
| `icon` | Yes | The rested-state SVG icon. Must carry `aria-hidden="true"`. Sized automatically per §2.7. |
| `icon-filled` | Yes, when a filled version exists | The filled/solid version of the same icon. The component swaps to it on hover and active states — the library standard (§1.4). Omit only for icons with no filled form (chevrons, arrows). |

#### CSS Parts

| Part | Description |
|---|---|
| `base` | The inner `<button>`. Target with `ads-icon-button::part(base) { }` for layout overrides. |

---

### 2.9 Usage

```html
<!-- Load tokens before the script -->
<link rel="stylesheet" href="spec-tokens.css" />
<script src="ads-spec-icon-button.js"></script>

<!-- Brand Primary (default) — aria-label is required -->
<ads-icon-button aria-label="Add item">
  <svg slot="icon" viewBox="0 0 24 24" fill="none"
       stroke="currentColor" stroke-width="1.5" stroke-linecap="round"
       aria-hidden="true">
    <path d="M12 5v14M5 12h14"/>
  </svg>
</ads-icon-button>

<!-- Tertiary (outlined), LG -->
<ads-icon-button variant="tertiary" size="lg" aria-label="Edit">
  <svg slot="icon" ...>...</svg>
</ads-icon-button>

<!-- Inverse — for dark or branded surfaces -->
<ads-icon-button palette="inverse" variant="secondary" aria-label="Settings">
  <svg slot="icon" ...>...</svg>
</ads-icon-button>

<!-- Outlined → filled swap on hover/active -->
<ads-icon-button variant="ghost" aria-label="Save to favourites">
  <svg slot="icon" ...>...</svg>          <!-- outlined -->
  <svg slot="icon-filled" ...>...</svg>   <!-- filled -->
</ads-icon-button>

<!-- Destructive — always inside a confirmation modal -->
<ads-icon-button palette="destructive" aria-label="Delete row">
  <svg slot="icon" ...>...</svg>
</ads-icon-button>

<!-- Disabled -->
<ads-icon-button disabled aria-label="Add item (unavailable)">
  <svg slot="icon" ...>...</svg>
</ads-icon-button>

<!-- Dark mode — set data-theme="dark" on any ancestor -->
<div data-theme="dark">
  <ads-icon-button palette="brand" variant="primary" aria-label="Add item">
    <svg slot="icon" ...>...</svg>
  </ads-icon-button>
</div>
```

---

### 2.10 Token Cheat-sheet

```css
/* ── Icon Button Sizing ───────────────────────────────────────── */
width  / height: var(--button-icon-width-sm);  /* SM → 32px */
width  / height: var(--button-icon-width-md);  /* MD → 40px */
width  / height: var(--button-icon-width-lg);  /* LG → 52px */
padding:         var(--button-icon-padding-vertical)      /* 4px */
                 var(--button-icon-padding-horizontal);   /* 4px */

/* ── Icon Slot Sizing (same mapping as <ads-button>) ─────────── */
width / height: var(--button-general-icon-width-sm);  /* SM → 16px (--global-icon-*-xs) */
width / height: var(--button-general-icon-width-md);  /* MD → 20px (--global-icon-*-sm) */
width / height: var(--button-general-icon-width-lg);  /* LG → 24px (--global-icon-*-md) */

/* ── Hover border (Primary / Secondary only) ─────────────────── */
border-color: var(--button-icon-{primary|secondary}-border-{palette}-hover);

/* ── Structure ───────────────────────────────────────────────── */
border-width:  var(--button-general-border-width);  /* 1px */
border-radius: var(--button-general-corners);       /* 0px */

/* ── Focus Block (:focus-visible) ────────────────────────────── */
outline: none; /* replaced by the box-shadow */
box-shadow: var(--focusblock-glow),
            0 0 0 var(--focusblock-outline-inner-border) var(--focusblock-outline-inner-color),
            0 0 0 var(--focusblock-outline-outer-spread) var(--focusblock-outline-outer-color-brand);
/* Inverse → no glow; outer ring var(--global-border-color-inverse) (white) */
```

All other state colours are the `--button-{type}-{background|border|text}-{palette}-{state}` families documented in §1.10.

---

### 2.11 Accessibility

| Feature | Implementation |
|---|---|
| Accessible name | `aria-label` on the host — required; a concise, action-oriented string. Never "icon" or "button" |
| Hidden icon | `aria-hidden="true"` (and `focusable="false"`) on the slotted SVG — the `aria-label` carries all meaning |
| Focus | Focus Block on `:focus-visible` — 2px white inner ring + `--focusblock-outline-outer-color-brand` outer ring to 4px, drawn by the component. Inverse → white outer ring |
| Touch target | 44×44px minimum on every size — expand via `padding` or `::before`, not the visible container |
| Disabled | Native `disabled` attribute — removes from tab order and announces as unavailable |
| Tooltip pairing | Pair with `<ads-tooltip>` so sighted pointer and keyboard users see the label on hover/focus. The tooltip text mirrors the `aria-label` value |

---

### 2.12 Implementation Notes

| Topic | Detail |
|---|---|
| Load order | Link `spec-tokens.css` before the script. All `--button-*` and `--button-icon-*` tokens cascade into the shadow DOM automatically. |
| Script tag | Plain `<script src="ads-spec-icon-button.js"></script>` — no `type="module"`. Works from `file://`. |
| Tertiary variant | Brand tertiary uses `--button-tertiary-*-brand-*` tokens; Inverse tertiary uses `--button-tertiary-*-inverse-*` tokens (no hard-coded primitives — §1.14). |
| Destructive variant | Primary, secondary and ghost are supported. Tertiary falls back to primary via `_safeVariant`. Uses `.btn--destructive.btn--{primary\|secondary\|ghost}` selectors, mirroring `<ads-button>`. |
| Icon-filled swap | Provide both `slot="icon"` (outlined, rested) and `slot="icon-filled"` (filled/solid) to enable automatic swap on hover and active. `_initFilledIcon()` (called by `_render()`) checks `assignedElements()` on the filled slot and adds `has-filled-icon` to the inner button, activating the CSS swap rules. |
| Dark mode | Set `data-theme="dark"` on any ancestor. Token values cascade through the shadow boundary automatically — no dark-mode override blocks. |
| React / Angular | Use as a standard custom element. Pass `disabled` as a boolean attribute. `aria-label` binds normally as a string prop. |

---

### 2.13 Responsive Behavior

- 44×44px touch target on every screen size, regardless of visual size.
- On mobile, prefer MD (40px) over SM (32px) to reduce targeting difficulty.
- Never place icon buttons in a dense row on mobile where touch targets would overlap.

---

### 2.14 Constraints & Guardrails

| ✅ DO | ❌ DON'T |
|---|---|
| Always set `aria-label` describing the action: `aria-label="Close modal"` | Leave it unset, or write `aria-label="icon"` / `aria-label="button"` |
| Pair every icon button with a tooltip that mirrors the `aria-label` | Rely on the icon alone for sighted users |
| Keep the touch target at 44×44px even when the visual is 32px | Rely on the visual container as the touch target |
| Use `primary`, `secondary` or `ghost` for Destructive icon buttons, inside a confirmation modal | Expect a `tertiary` Destructive style — it falls back to `primary` |
| Use `<ads-close-button>` for modal / drawer / toast dismiss | Build a close affordance from a generic icon button |
| Show the outlined icon at rest and the filled icon on hover / active | Keep an outlined icon on hover when a filled version exists |
| Read every state from the `--button-*` / `--button-icon-*` tokens | Hard-code primitives or add dark-mode override CSS |

---

### 2.15 Distributions

Two distributions share the same element name, attribute API, slots, CSS parts, and token contract.

| | Vanilla HTML/JS | NPM Package (Lit/TS) |
|---|---|---|
| Source | `ads-spec-icon-button.js` | `ads-web-components/src/components/ads-icon-button/` |
| Load | `<script src="ads-spec-icon-button.js">` | `npm install @accenture/ads-web-components lit` |
| Framework | None — plain script tag | Angular CLI, Vite, Webpack |
| `file://` | ✓ Works | ✗ Requires a bundler |
| Types | JSDoc comments | TypeScript (`@property`, `@customElement`) |
| Storybook | — | `ads-web-components/src/components/ads-icon-button/ads-icon-button.stories.ts` |

---

## 3. Text Link

> **Full spec: `components/text-link/SKILL.md` (`text-link`)** — mirrors the hub's dedicated `Spec-Text-link.md` and its `<ads-text-link>` component. The hub's `Spec-Buttons.md` §3 is a stale legacy copy (unchanged since Sep 2026) and was **not** adopted.

Key rules (details, tokens and API in `text-link`):

| Rule | Detail |
|---|---|
| Element | Native `<a href>` — navigates, never submits. Use a Button for actions |
| Rested | Text-only links are **underlined** (`text-decoration: underline`); links with a prefix/suffix icon have **no underline** at rest |
| Hover / focus | Colour shifts to the variant's hover value + semi-transparent background tint; underline shown (restored on icon links) |
| Focus | Focus Block box-shadow (`--focusblock-outline-*`) on `:focus-visible` |
| Variants | Use `variant="brandalt"` (purple) for body links — the **library default** (library exception: the kit defaults to `brand`, blue / aqua, which the library keeps for data-vis only) · `secondary` · `inverse` (purple or gradient fills only). In dark theme keep the same variant — the tokens re-resolve |
| Inactive | Line-through, `aria-disabled="true"`, `tabindex="-1"` |
| Icons | Arrow-right prefix **or** suffix — never both |

---

## 4. Text Link Group

### 4.1 Overview

A Text Link Group is a structured list of Text Links, used when multiple navigational or action links need to be presented together as a unit — in card footers, sidebars, summary panels, or modal body content. It is a layout pattern built entirely from the Text Link component, not a separate visual component.

---

### 4.2 When to Use

- When 2 or more related links must appear in the same location (e.g. "Downloads", "Related resources", "Quick links").
- Inside a card, panel, or modal body where a small set of links lives together.
- As a footer block at the bottom of an article or content page.

---

### 4.3 When Not to Use

- **Don't use for primary navigation** — use the Navigation component instead.
- **Don't use when a single link suffices** — a lone Text Link needs no group wrapper.
- **Don't mix Button components inside a Text Link Group** — they have incompatible visual weight. If you need an action alongside links, place it above or below the group as a standalone element.

---

### 4.4 Anatomy

```
┌─────────────────────────┐
│  Text link              │  ← Row 1
│  Text link              │  ← Row 2
│  Text link              │  ← Row 3
│  ...                    │
└─────────────────────────┘
```

- Links stack vertically by default, left-aligned.
- Can be arranged in a multi-column grid (2–3 columns) for denser layouts.
- Each item is an individual Text Link component with all its states intact.
- No dividers between items — whitespace provides separation.

---

### 4.5 Building it (no group component)

The kit has no text link group component (no `ads-text-link-group`). Build the group from `<ads-text-link>` elements (see `text-link`) inside a plain list, laid out with CSS grid or flex and ADS spacing tokens.

| Choice | How |
|---|---|
| Links | One `<ads-text-link>` per `<li>`. Set the same `variant` and `size` on every link. |
| Columns | `display: grid; grid-template-columns: repeat(N, 1fr)` on the `<ul>`, with N = 1–3 |
| Gap | `gap: var(--global-gap-xs)` (12px) between rows — or another `--global-gap-*` token. Never a raw px value. |
| External links | `target="_blank"` on the link (the component adds `rel="noopener noreferrer"`). The component's only icon is an arrow, so say "(opens in new tab)" in the label. |

> All links within a group use the same `variant` and `size` — do not mix them within a single group.

---

### 4.6 Content Rules

- All links within a group use the same type and size — never mix types or sizes within one group.
- Labels should be parallel in structure: all nouns, or all verb phrases — not mixed.
- Keep all labels roughly similar in length to preserve visual rhythm across columns.
- In multi-column layouts, populate columns left-to-right, top-to-bottom — do not cherry-pick positions.

---

### 4.7 Behavior & Interactions

Each link in the group inherits the full interaction model from `text-link` §1.8. The group wrapper itself is non-interactive — it is purely a layout container.

- Tab order follows DOM order — top to bottom, left column before right column.
- No group-level focus state — focus is per-item only.

---

### 4.8 Responsive Behavior

| Viewport | Behavior |
|---|---|
| Desktop (≥ 720px) | Up to 3 columns. Multi-column layout allowed. |
| Mobile (< 720px) | Collapse to a single column whatever the desktop column count. Vertical stack, full width. |

---

### 4.9 Accessibility

```
□ Wrap the group in a <nav> with aria-label if it represents a landmark navigation region
□ Use <ul> + <li> for the list of links — communicates list semantics to screen readers
□ Do not use <ol> — link groups are unordered
□ Each <li> contains exactly one <ads-text-link> (or <a>) following `text-link` rules
□ aria-label on the <nav> must describe the group's purpose: e.g. aria-label="Related resources"
□ Tab order follows DOM order — do not reorder visually with CSS grid in a way that diverges from DOM order
```

```html
<nav aria-label="Related resources">
  <ul class="link-group">
    <li><ads-text-link label="Brand guidelines" href="/brand" variant="brandalt" size="md"></ads-text-link></li>
    <li><ads-text-link label="Icon library" href="/icons" variant="brandalt" size="md"></ads-text-link></li>
    <li><ads-text-link label="Design tokens (opens in new tab)" href="https://example.com/tokens" target="_blank" variant="brandalt" size="md"></ads-text-link></li>
  </ul>
</nav>

<style>
  .link-group {
    list-style: none; margin: 0; padding: 0;
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: var(--global-gap-xs);
  }
  @media (max-width: 719px) {
    .link-group { grid-template-columns: 1fr; }
  }
</style>
```

---

### 4.10 Constraints & Guardrails

| ✅ DO | ❌ DON'T |
|---|---|
| Use `<ul>` + `<li>` for the link list | Use a `<div>` stack without list semantics |
| Apply a single type and size to all links in the group | Mix Brand and Secondary links inside one group |
| Wrap in `<nav aria-label="...">` when the group is a navigation landmark | Omit `aria-label` on a `<nav>` — it will conflict with other nav landmarks on the page |
| Collapse to single column on mobile | Allow multi-column layouts to overflow on small screens |
| Keep link labels parallel in structure | Mix nouns and verb phrases in the same group |

## 5. Dropdown Button

### 5.1 Overview

The Dropdown Button is a single-trigger button that opens a floating panel of selectable menu items. Every click targets the dropdown — there is no separate primary action. Panel behaviour is delegated to `<ads-dropdown>`. The button label names the category of actions; the panel lists the specific options.

Web component (vanilla): `ads-spec-dropdown-button.js`.

---

### 5.2 When to Use

| Situation | Rationale |
|---|---|
| The exact action depends on which item the user selects | Reveals options without committing to one upfront |
| A compact footprint is required but multiple related actions must be accessible | Consolidates a menu behind a single trigger |
| Contextual menus in table rows or cards need a compact trigger | Low visual weight options without cluttering the surface |

---

### 5.3 When Not to Use

- **Only one action exists** — use a standard `<ads-button>` instead.
- **Actions are equally prominent and should all be visible** — use a Button Group instead.
- **The user must also take an immediate default action** — use a Split Button instead.
- **Navigation** — do not use a Dropdown Button as a navigation menu; use the Dropdown or Navigation components.

---

### 5.4 Anatomy

| # | Part | Required? | Description |
|---|---|---|---|
| 1 | Button label | Yes | Names the category of actions — not the specific actions themselves |
| 2 | Chevron icon | Yes | Rotates 180° when the panel is open to signal state; driven by the `ddb--open` CSS class |
| 3 | Dropdown panel | Yes | The `<ads-dropdown>` panel containing menu items |
| 4 | Menu item | At least 1 | A `[data-dropdown-item]` child element; optional `data-value` attribute surfaced in the select event |

---

### 5.5 Variants

The Dropdown Button supports the same palette × variant matrix as `<ads-button>`.

**Palette:**

| Value | Surface | Use |
|---|---|---|
| `brand` (default) | Light and most surfaces | Standard product UI |
| `inverse` | Dark / gradient | On dark or image backgrounds |
| `destructive` | Any | Irreversible or dangerous action menus |

The kit also accepts `neutral`, but it renders unstyled — don't use it (§1.5).

**Variant:**

| Value | Treatment |
|---|---|
| `primary` (default) | Filled background, white label |
| `secondary` | Black fill, white label (neutral 100 fill, black label in dark mode) — same as Brand Secondary on `<ads-button>` |
| `tertiary` | Outlined with brand text |
| `ghost` | Transparent, brand text, subtle hover fill |

> **Unsupported combination:** `destructive` + `tertiary` — no ADS token exists for this pairing. The component normalises to `destructive` + `primary` automatically.

**Placement:**

| Value | Behavior |
|---|---|
| `bottom` (default) | Panel opens below the button |
| `top` | Panel opens above — use when the button is near the bottom of the viewport |

---

### 5.6 Sizes

| Size | Height | Font size | Icon size |
|---|---|---|---|
| `sm` | 32px | 14px | 16px |
| `md` (default) | 40px | 16px | 20px |
| `lg` | 52px | 18px | 24px |

> **Chevron size** follows the Standard Button icon mapping (§1.4): SM → 16px, MD → 20px, LG → 24px.
>
> Heights match the Standard Button sizes (§1.11): SM 32 · MD 40 · LG 52px — confirmed in the hub's dedicated `Spec-Dropdown-button.md` §4 and `spec-tokens.css` (`--button-general-height-*`).

---

### 5.7 Props / API

**Attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `label` | string | `"Options"` | Button text — should name the category of actions |
| `palette` | `"brand"` \| `"inverse"` \| `"destructive"` | `"brand"` | Colour treatment. `"neutral"` is accepted but unstyled — don't use it |
| `variant` | `"primary"` \| `"secondary"` \| `"tertiary"` \| `"ghost"` | `"primary"` | Visual weight |
| `size` | `"sm"` \| `"md"` \| `"lg"` | `"md"` | Height and font scale |
| `placement` | `"bottom"` \| `"top"` | `"bottom"` | Panel direction |
| `width` | number (px) | `240` | Panel width in pixels — passed through to `<ads-dropdown>` |
| `disabled` | boolean | absent | Disables button and panel |

**Slots:**

| Slot | Content |
|---|---|
| (default) | Menu items. Each navigable item must carry `data-dropdown-item` and `tabindex="-1"`. An optional `data-value` attribute is surfaced in the select event. |

**CSS Parts:**

| Part | Element |
|---|---|
| `base` | The inner `<button>` element |

**Events:**

| Event | Detail | Description |
|---|---|---|
| `ads-dropdown-button-open` | — | Panel opened |
| `ads-dropdown-button-close` | — | Panel closed |
| `ads-dropdown-button-select` | `{ item: HTMLElement, value: string \| null }` | Menu item activated — component does **not** close automatically on selection; the consumer manages state |

---

### 5.8 Content Rules

- **Button label:** name the category, not the specific action — "Actions", "Export", "More options".
- **Menu items:** use specific action labels — "Edit", "Duplicate", "Delete permanently".
- **Destructive items:** always last in the list, clearly worded.
- **No navigation:** do not use as a navigation menu — use the Dropdown or Navigation components.

---

### 5.9 Behavior

**Toggle:** clicking the button opens the panel. A second click, pressing `Escape`, or clicking outside closes it. Focus returns to the button on close.

**Panel navigation (delegated to `<ads-dropdown>`):**
- `ArrowDown` / `ArrowUp` — move focus between `[data-dropdown-item]` elements
- `Escape` — close panel, return focus to button
- Click outside — close panel

**Chevron:** the `.ddb-wrap` element receives the class `ddb--open` when the panel is visible. A CSS `transform: rotate()` transition animates the chevron — no JS is needed to drive the animation.

---

### 5.10 States

| State | Trigger | Visual |
|---|---|---|
| Rested | Default | Base palette fill; chevron pointing down |
| Hover | Pointer over button | Hover fill token applied |
| Open | Button clicked — panel visible | `ddb--open` on `.ddb-wrap`; chevron rotated 180° |
| Disabled | `disabled` attribute present | Disabled palette tokens; button and panel non-interactive |

---

### 5.11 Accessibility

```
□ Button label names the category of actions — screen readers announce it as the button's accessible name
□ Chevron icon is aria-hidden="true" — decorative; the label carries all meaning
□ Panel open/close state is communicated via aria-expanded on the button
□ When the panel opens, focus moves to the first menu item
□ Arrow key navigation is handled inside <ads-dropdown> — consumers do not need to implement it
□ Escape closes the panel and returns focus to the trigger button (WCAG 1.4.13)
□ Each menu item has tabindex="-1" so only one item is in the tab order at a time
□ Disabled state uses the native disabled attribute — removes the button from the tab order
```

---

### 5.12 Token Mapping

Button tokens are inherited from the ADS Button token set (see Section 1). Key tokens:

| Token | Role |
|---|---|
| `--button-primary-background-brand-rested` | Primary brand fill |
| `--button-primary-background-brand-hover` | Primary brand hover fill |
| `--button-secondary-background-brand-rested` | Secondary fill (black; neutral 100 in dark mode) |
| `--button-secondary-text-brand-rested` | Secondary label colour |
| `--button-tertiary-border-brand-rested` | Tertiary border |
| `--button-tertiary-text-brand-rested` | Tertiary label colour |
| `--button-ghost-text-brand-rested` | Ghost label colour |
| `--button-primary-text-brand-rested` | Label colour on filled (Primary brand) backgrounds |
| `--duration-fast` | Chevron rotation transition duration |
| `--easing-standard` | Chevron rotation easing |

Panel appearance is controlled by `<ads-dropdown>` — see the Dropdown skill for its token set.

---

### 5.13 Implementation Notes

**Load order — required scripts before the component:**

```html
<script src="ads-spec-scrollbar.js"></script>
<script src="ads-spec-dropdown.js"></script>
<script src="ads-spec-dropdown-button.js"></script>
```

**Basic usage:**

```html
<!-- Default — brand primary, MD, opens below -->
<ads-dropdown-button label="Actions">
  <div data-dropdown-item data-value="edit"      tabindex="-1">Edit</div>
  <div data-dropdown-item data-value="duplicate" tabindex="-1">Duplicate</div>
  <div data-dropdown-item data-value="delete"    tabindex="-1">Delete</div>
</ads-dropdown-button>

<!-- Ghost variant, panel opens above -->
<ads-dropdown-button label="More" variant="ghost" placement="top">
  <div data-dropdown-item data-value="print"  tabindex="-1">Print</div>
  <div data-dropdown-item data-value="export" tabindex="-1">Export</div>
</ads-dropdown-button>

<!-- Destructive — irreversible actions -->
<ads-dropdown-button label="Remove" palette="destructive">
  <div data-dropdown-item data-value="archive" tabindex="-1">Archive</div>
  <div data-dropdown-item data-value="delete"  tabindex="-1">Delete permanently</div>
</ads-dropdown-button>

<!-- Listening for selection -->
<script>
  document.querySelector('ads-dropdown-button').addEventListener(
    'ads-dropdown-button-select',
    e => console.log('Selected:', e.detail.value)
  );
</script>
```

**Slot forwarding:** consumer light-DOM items are forwarded to `<ads-dropdown>` via a `<slot>` inside shadow DOM. `ads-dropdown` uses `slot.assignedElements({ flatten: true })` to discover `[data-dropdown-item]` children.

**Chevron via CSS class:** the `ddb--open` class drives chevron rotation via a CSS `transform` transition — no inline style manipulation.

---

### 5.14 Constraints & Guardrails

| ✅ DO | ❌ DON'T |
|---|---|
| Name the button label after the category of actions ("Export", "More options") | Use the specific action name as the label — that belongs on the menu items |
| Put destructive items last in the menu | Mix destructive items throughout the list without visual separation |
| Use `placement="top"` when the button is near the bottom of the viewport | Let the panel clip off-screen — choose placement to keep it visible |
| Load `ads-spec-scrollbar.js` and `ads-spec-dropdown.js` before `ads-spec-dropdown-button.js` | Load scripts out of order — `ads-dropdown-button` depends on both |
| Use `destructive` + `primary` for dangerous action menus | Use `destructive` + `tertiary` — this combination has no ADS token; it falls back to primary |

---

## 6. Split Button

### 6.1 Overview

`<ads-split-button>` is a hybrid control pairing a primary action button (left) with a chevron trigger (right) that opens a floating dropdown panel of related actions. The two halves share visual state (variant, size, disabled) and are separated by a 1px transparent gap.

The component delegates its dropdown panel entirely to `<ads-dropdown>`. Panel appearance, elevation, outside-click-to-close, keyboard navigation (ArrowUp/ArrowDown/Escape), and scroll behaviour are all provided by `ads-dropdown`.

Vanilla web component: `ads-spec-split-button.js`.
NPM/Lit component: `ads-web-components/src/components/ads-split-button/ads-split-button.ts`.

**Dependencies (must load before `ads-spec-split-button.js`):**
- `ads-spec-scrollbar.js`
- `ads-spec-dropdown.js`

---

### 6.2 When to Use

Use a Split Button when the user will almost always want a single default action, but occasionally needs access to related alternatives — "Export" as the default, with "Export as PDF" / "Export as CSV" as the panel options.

**Choose Split Button over Dropdown Button when** there is a clear primary action that should be one click. Choose Dropdown Button when all actions are equally weighted and none is obviously the default.

---

### 6.3 When Not to Use

- **No clear default action** — use a Dropdown Button instead.
- **Only one action total** — use a standard `<ads-button>`.
- **Navigation** — use the Dropdown or Navigation components.

---

### 6.4 Anatomy

```
[ ① Primary action button ][ ② Chevron trigger ]
         ↓ (on trigger click)
[ ③ Dropdown panel — <ads-dropdown> ]
```

| # | Part | Description |
|---|---|---|
| 1 | Primary action button (`part="button"`) | The left half — fires `ads-split-button-action` on click |
| 2 | Chevron trigger (`part="trigger"`) | The right half — opens/closes the dropdown panel |
| 3 | Dropdown panel | `<ads-dropdown>` with slotted `[data-dropdown-item]` children |

---

### 6.5 Variants

| Value | Treatment |
|---|---|
| `primary` (default) | Brand-filled (#A100FF), white text. Most prominent. |
| `secondary` | Black-filled, white text. |
| `tertiary` | Brand-outlined, brand-coloured text. |
| `ghost` | Transparent bg, brand text, subtle fill on hover. |

---

### 6.6 Sizes

| Size | Left button height | Trigger width | Font size | Weight |
|---|---|---|---|---|
| `lg` | 52px | 52px | 18px | 400 |
| `md` (default) | 40px | 40px | 16px | 400 |
| `sm` | 32px | 32px | 14px | 400 |

> Split button heights match the Standard Button sizes (§1.11): LG = 52px, MD = 40px, SM = 32px.

---

### 6.7 Props / API

**Attributes:**

| Attribute | Values | Default |
|---|---|---|
| `label` | Any string | `"Button"` |
| `size` | `"lg"` \| `"md"` \| `"sm"` | `"md"` |
| `variant` | `"primary"` \| `"secondary"` \| `"tertiary"` \| `"ghost"` | `"primary"` |
| `direction` | `"down"` \| `"up"` | `"down"` |
| `disabled` | Boolean presence attribute | — |

> **`direction="up"`:** Use when the component is near the bottom of the viewport to prevent the panel clipping off-screen.

**Slots:**

Each item in the default slot must have:
- `data-dropdown-item` — marks it as a navigable item
- `tabindex="-1"` — makes it keyboard-focusable without entering normal tab order
- `data-value="..."` (optional) — returned in the `ads-split-button-select` event detail

Items can be `<div>`, `<button>`, or `<a>` elements — any element with `data-dropdown-item` works.

**CSS Parts:**

| Part | Element |
|---|---|
| `button` | The left primary action button |
| `trigger` | The right chevron trigger |

**Events:**

| Event | Fires when | `detail` |
|---|---|---|
| `ads-split-button-action` | Left button clicked | none |
| `ads-split-button-select` | A dropdown item is activated (click or Enter) | `{ item: HTMLElement, value: string \| null }` |
| `ads-open` | Panel opens | none (re-broadcast from ads-dropdown) |
| `ads-close` | Panel closes | none (re-broadcast from ads-dropdown) |

All events bubble and are composed (cross shadow boundaries).

---

### 6.8 Open/Close State

The host element receives class `sb--open` when the panel is visible:

```css
/* React to open state from outside the component */
ads-split-button.sb--open {
  z-index: var(--z-raised); /* 10 — lifts open split button above sibling content */
}
```

---

### 6.9 Dark Mode

Wrap in any ancestor with `data-theme="dark"`. Brand button colours remain constant in dark mode; the dropdown panel and item hover states adapt.

```html
<div data-theme="dark">
  <ads-split-button label="Export">
    <div data-dropdown-item data-value="pdf" tabindex="-1">Export as PDF</div>
  </ads-split-button>
</div>
```

---

### 6.10 Keyboard

| Key | Behaviour |
|---|---|
| `ArrowDown` | Move focus to next `[data-dropdown-item]` (wraps) |
| `ArrowUp` | Move focus to previous `[data-dropdown-item]` (wraps) |
| `Escape` | Close panel, return focus to trigger |
| Click outside | Close panel |

Keyboard and outside-click behaviour are fully delegated to `<ads-dropdown>`.

---

### 6.11 Implementation Notes

**Load order:**

```html
<script src="ads-spec-scrollbar.js"></script>
<script src="ads-spec-dropdown.js"></script>
<script src="ads-spec-split-button.js"></script>
```

**Basic usage:**

```html
<!-- Default (md, primary) -->
<ads-split-button label="Export">
  <div data-dropdown-item data-value="pdf"  tabindex="-1">Export as PDF</div>
  <div data-dropdown-item data-value="csv"  tabindex="-1">Export as CSV</div>
  <div data-dropdown-item data-value="xlsx" tabindex="-1">Export as Excel</div>
</ads-split-button>

<!-- Panel opens upward -->
<ads-split-button label="Save" direction="up">
  <div data-dropdown-item data-value="draft"    tabindex="-1">Save as draft</div>
  <div data-dropdown-item data-value="template" tabindex="-1">Save as template</div>
</ads-split-button>

<!-- Disabled -->
<ads-split-button label="Submit" disabled></ads-split-button>
```

**Event handling:**

```js
const sb = document.querySelector('ads-split-button');

sb.addEventListener('ads-split-button-action', () => {
  console.log('Primary action triggered');
});

sb.addEventListener('ads-split-button-select', e => {
  console.log('Selected value:', e.detail.value);
});
```

**CSS part overrides:**

```css
/* Target the left action button — tokens only, no raw values */
ads-split-button::part(button) {
  min-width: var(--button-general-min-width-lg);
}

/* Target the right chevron trigger */
ads-split-button::part(trigger) {
  border-left: var(--border-xs) solid var(--global-border-color-200);
}
```

**Architecture note:** `ads-split-button` uses a double-slot pattern — slotted items live in `ads-split-button`'s light DOM and are distributed through its `<slot>` element (which is itself slotted into `ads-dropdown`). CSS `::slotted()` in `ads-split-button`'s shadow applies item styles because items are directly assigned to `ads-split-button`'s slot. `ads-dropdown`'s `slot.assignedElements({ flatten: true })` follows through the inner slot to find `[data-dropdown-item]` elements for keyboard navigation.

---

### 6.12 Distributions

| | Vanilla HTML/JS | NPM Package (Lit/TS) |
|---|---|---|
| Source | `ads-spec-split-button.js` | `ads-web-components/src/components/ads-split-button/` |
| Load | `<script src="ads-spec-scrollbar.js">` + `<script src="ads-spec-dropdown.js">` + `<script src="ads-spec-split-button.js">` | `npm install @accenture/ads-web-components lit` + load `ads-spec-dropdown.js` separately |
| Framework | None — plain script tag | Angular CLI, Vite, Webpack |
| `file://` | ✓ Works | ✗ Requires a bundler |
| Types | JSDoc comments | TypeScript (`@property`, `@customElement`) |
| Storybook | — | `ads-web-components/src/components/ads-split-button/ads-split-button.stories.ts` |
