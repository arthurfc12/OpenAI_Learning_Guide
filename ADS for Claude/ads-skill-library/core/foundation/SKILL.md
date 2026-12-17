---
name: foundation
description: "ADS design tokens and foundation rules: colour, typography, spacing, grid and layout, CTA hierarchy, radius, elevation, motion, gradients, z-index layers, accent bars, and the Pre-build Checklist. Use for any ADS UI work, before writing markup or CSS — never use a raw value where a token exists."
---

# Design System Foundation — Accenture Design System (ADS)

Always use the tokens defined below. Never use raw values — no hex codes, no hard-coded px numbers, no named CSS colours.
When a token is not listed here, ask before inventing a value.

---

## Which Tokens to Use

Use **semantic tokens** for anything that has a defined purpose in the system —
text colour, surface fill, border colour, spacing, and so on. Semantic tokens are the
ones components should actually reference (`--global-*`, `--space-*`, `--global-gap-*`).

**Primitive tokens** (`--color-*`, `--spacing-*`) exist as the raw palette/scale that
semantic tokens alias — components should not reach past the semantic layer to consume
a primitive directly. If a semantic token doesn't exist yet for what you need, that's a
gap to flag/fill at the semantic layer, not a reason to drop down to a primitive.

```css
/* Correct — adapts to future palette/scale updates because it goes through
   the semantic layer, not a primitive or a raw value */
.card-header {
  color: var(--global-text-body-color-primary);
  background-color: var(--global-background-surface-secondary);
  border-bottom: var(--border-xs) solid var(--global-border-color-100);
  padding: var(--space-6) var(--space-8);
}
```

```css
/* Wrong — every line here bypasses the semantic layer in a different way:
   a primitive used directly, a raw hex, and raw px. None of these adapt if
   the palette, scale, or theme changes. */
.card-header {
  color: var(--color-neutral-black);   /* primitive, not semantic */
  background-color: #F1F1EF;            /* raw hex */
  border-bottom: 1px solid #CFCFCF;     /* raw hex + raw px */
  padding: 24px 32px;                   /* raw px */
}
```

---

## 1. Color Tokens

### Brand — Purple

| Token | Value | Role |
|---|---|---|
| `--color-brand-300` | `#A100FF` | Primary buttons, text links (`<ads-text-link variant="brandalt">` — `text-link` §1.5), focus rings, active nav, accent bars |
| `--color-brand-400` | `#7500C0` | Hover state of primary elements |
| `--color-brand-500` | `#460073` | Active/pressed state, deep brand backgrounds |
| `--color-brand-200` | `#C2A3FF` | Light accent, ghost hover border tint |
| `--color-brand-100` | `#E6DCFF` | Tinted hover fill, focus ring shadow, subtle bg |

### Secondary

| Token | Value | Role |
|---|---|---|
| `--color-secondary-blue` | `#224BFF` | Data viz only — never links (links are purple, `text-link` §1.5) |
| `--color-secondary-aqua` | `#05F2DB` | Data viz only — never links (links are purple, `text-link` §1.5) |
| `--color-secondary-pink` | `#FF50A0` | Data viz only |

### Neutral

| Token | Value | Role |
|---|---|---|
| `--color-black` | `#000000` | Footer background in dark mode only |
| `--color-neutral-500` | `#202020` | Body text, headings, nav background |
| `--color-neutral-400` | `#555555` | Secondary text, card descriptions, sub-labels |
| `--color-neutral-300` | `#808080` | Disabled text, muted icons — not placeholder or helper text (3.9:1 on white fails 4.5:1) |
| `--color-neutral-200` | `#CFCFCF` | Borders, dividers, disabled input border |
| `--color-neutral-100` | `#F1F1EF` | Page background, table header row, disabled input fill |
| `--color-white` | `#FFFFFF` | Card background, input background, modal background |

### Status

| Token | Value | Role |
|---|---|---|
| `--color-success-100` | `#E5FAF1` | Success badge/alert background |
| `--color-success-200` | `#34D399` | Success medium-bright accent (data viz, progress indicators) |
| `--color-success-300` | `#167C61` | Success medium-dark accent |
| `--color-success-400` | `#065F46` | Success badge/alert text, icon, border |
| `--color-warning-100` | `#FEF3C4` | Warning badge/alert background |
| `--color-warning-200` | `#FBBF24` | Warning medium-bright accent (data viz, progress indicators) |
| `--color-warning-300` | `#C16B02` | Warning medium-dark accent |
| `--color-warning-400` | `#AC511A` | Warning badge/alert text, icon, border |
| `--color-critical-100` | `#FFE3E3` | Error badge/alert background |
| `--color-critical-200` | `#F87171` | Critical medium-bright accent (data viz, progress indicators) |
| `--color-critical-300` | `#D60D0D` | Critical medium-dark accent |
| `--color-critical-400` | `#991B1B` | Error badge/alert text, icon, border |
| `--color-info-100` | `#C9E1FF` | Info badge/alert background |
| `--color-info-200` | `#60A5FA` | Info medium-bright accent (data viz, progress indicators) |
| `--color-info-300` | `#224BFF` | Info medium-dark accent (= --color-secondary-blue) |
| `--color-info-400` | `#1D1B99` | Info badge/alert text, icon, border |

### Semantic — Background / Base (global/)

Base backgrounds are the canvas a page sits on — the fill behind everything else.
Figma: `Global/Background/Base/*`.

`--global-background-base-*` tokens — theme-scoped (`[data-theme="light"]` / `[data-theme="dark"]`)
aliases onto the Neutral primitives above.

| Token | Light | Dark |
|---|---|---|
| `--global-background-base-primary` | `--color-neutral-white` (`#FFFFFF`) | `--color-neutral-black` (`#000000`) |
| `--global-background-base-secondary` | `--color-neutral-100` (`#F1F1EF`) | `--color-neutral-black` (`#000000`) |
| `--global-background-base-tertiary` | `--color-neutral-200` (`#CFCFCF`) | `--color-neutral-black` (`#000000`) |

**Note:** unlike Surface (below), all three Base tokens collapse onto the same
`--color-neutral-black` fill in dark mode — there's no tiered dark base treatment.

### Semantic — Background / Surface (global/)

Surface backgrounds fill the containers that sit on the base — cards, panels, list
rows, alerts. They define hierarchy and elevation, so they stay tiered in dark mode.
Figma: `Global/Background/Surface/*`.

> **Renamed in v3.3.** Earlier versions of this library used `--global-background-primary`
> / `-secondary` / `-tertiary` / `-success` … (now `--global-background-surface-*`) and
> `--global-surface-color-contrast` / `-100` / `-200` (now `--global-background-base-*`).
> Those old names don't exist in the ADS tokens. If you find them in older code, rename
> them with this mapping.

| Token | Light | Dark |
|---|---|---|
| `--global-background-surface-primary` | `--color-neutral-white` (`#FFFFFF`) | `--color-neutral-black` (`#000000`) |
| `--global-background-surface-secondary` | `--color-neutral-100` (`#F1F1EF`) | `--color-neutral-500` (`#202020`) |
| `--global-background-surface-tertiary` | `--color-neutral-200` (`#CFCFCF`) | `--color-neutral-400` (`#555555`) |
| `--global-background-surface-success` | `--color-status-success-100` (`#E5FAF1`) | `--color-neutral-500` (`#202020`) |
| `--global-background-surface-warning` | `--color-status-warning-100` (`#FEF3C4`) | `--color-neutral-500` (`#202020`) |
| `--global-background-surface-critical` | `--color-status-critical-100` (`#FFE3E3`) | `--color-neutral-500` (`#202020`) |
| `--global-background-surface-info` | `--color-status-info-100` (`#C9E1FF`) | `--color-neutral-500` (`#202020`) |

**Note:** Success/Warning/Critical/Info all collapse onto the same dark-mode
`--color-neutral-500` fill — tinted status backgrounds are a light-mode-only treatment.

### Inverse Tiles — a brand aesthetic pattern

An Inverse tile or panel fills with `--color-black` and pairs it with the semantic
inverse text tokens — `--global-text-headline-color-inverse` / `--global-text-body-color-inverse`
— the same pairing already used on gradient hero banners. It's a deliberate brand
accent, not a themed surface: light/dark mode doesn't apply to it, it's always black
with white text regardless of `data-theme`.

**When to use:** reserve it for content that's genuinely distinct from its neighbors in
a card grid, dashboard, or bento layout — a standout metric, a key insight, or a
primary call-to-action. It works because it's rare; it stops working the moment it's
the default.

**When not to use:** never apply it to more than one tile in the same group of cards —
at that point it's competing with itself instead of standing out. Never use it for
routine or static informational content that isn't meaningfully more important than
what's around it.

| ✅ DO | ❌ DON'T |
|---|---|
| Use exactly one Inverse tile per group, for genuinely unique content | Apply Inverse to two or more tiles in the same grid |
| Pair `--color-black` with `--global-text-headline-color-inverse` / `--global-text-body-color-inverse` | Use `--color-brand-300`, `-400` or `-500` as text on an Inverse tile — they fail on black (brand-200 passes at ≈10:1) |
| Reserve it for a standout metric, insight, or primary CTA | Use it as a default or decorative surface with no informational reason |

### Semantic — Border (global/)

`--global-border-color-*` tokens — theme-scoped. The 100–500 neutral ramp inverts
direction in dark mode (100 is lightest in light mode, darkest in dark mode) so border
contrast against the surface stays consistent either way.

| Token | Light | Dark |
|---|---|---|
| `--global-border-color-100` | `--color-neutral-100` (`#F1F1EF`) | `--color-neutral-500` (`#202020`) |
| `--global-border-color-200` | `--color-neutral-200` (`#CFCFCF`) | `--color-neutral-400` (`#555555`) |
| `--global-border-color-300` | `--color-neutral-300` (`#808080`) | `--color-neutral-300` (`#808080`) |
| `--global-border-color-400` | `--color-neutral-400` (`#555555`) | `--color-neutral-200` (`#CFCFCF`) |
| `--global-border-color-500` | `--color-neutral-500` (`#202020`) | `--color-neutral-100` (`#F1F1EF`) |
| `--global-border-color-contrast` | `--color-neutral-black` (`#000000`) | `--color-neutral-white` (`#FFFFFF`) |
| `--global-border-color-inverse` | `--color-neutral-white` (`#FFFFFF`) | `--color-neutral-white` (`#FFFFFF`) |
| `--global-border-color-focus` | `--color-brand-core-300` (`#A100FF`) | `--color-brand-core-300` (`#A100FF`) |
| `--global-border-color-critical` | `--color-status-critical-300` (`#D60D0D`) | `--color-status-critical-200` (`#F87171`) |
| `--global-border-color-warning` | `--color-status-warning-300` (`#C16B02`) | `--color-status-warning-200` (`#FBBF24`) |
| `--global-border-color-success` | `--color-status-success-300` (`#167C61`) | `--color-status-success-200` (`#34D399`) |
| `--global-border-color-info` | `--color-status-info-300` (`#224BFF`) | `--color-status-info-200` (`#60A5FA`) |

### Semantic — Icon (global/)

`--global-icon-color-*` tokens — theme-scoped.

| Token | Light | Dark |
|---|---|---|
| `--global-icon-color-brand` | `--color-brand-core-300` (`#A100FF`) | `--color-brand-core-200` (`#C2A3FF`) |
| `--global-icon-color-neutral` | `--color-neutral-black` (`#000000`) | `--color-neutral-white` (`#FFFFFF`) |
| `--global-icon-color-secondary` | `--color-neutral-400` (`#555555`) | `--color-neutral-200` (`#CFCFCF`) |
| `--global-icon-color-success` | `--color-status-success-300` (`#167C61`) | `--color-status-success-200` (`#34D399`) |
| `--global-icon-color-warning` | `--color-status-warning-300` (`#C16B02`) | `--color-status-warning-200` (`#FBBF24`) |
| `--global-icon-color-critical` | `--color-status-critical-300` (`#D60D0D`) | `--color-status-critical-200` (`#F87171`) |
| `--global-icon-color-info` | `--color-status-info-300` (`#224BFF`) | `--color-status-info-200` (`#60A5FA`) |
| `--global-icon-color-inverse` | `--color-neutral-white` (`#FFFFFF`) | `--color-neutral-white` (`#FFFFFF`) |

### Semantic — Text / Body (global/)

`--global-text-body-color-*` tokens — theme-scoped.

| Token | Light | Dark |
|---|---|---|
| `--global-text-body-color-primary` | `--color-neutral-black` (`#000000`) | `--color-neutral-white` (`#FFFFFF`) |
| `--global-text-body-color-secondary` | `--color-neutral-500` (`#202020`) | `--color-neutral-100` (`#F1F1EF`) |
| `--global-text-body-color-tertiary` | `--color-neutral-400` (`#555555`) | `--color-neutral-200` (`#CFCFCF`) |
| `--global-text-body-color-inverse` | `--color-neutral-white` (`#FFFFFF`) | `--color-neutral-white` (`#FFFFFF`) |

### Semantic — Text / Headline (global/)

`--global-text-headline-color-*` tokens — theme-scoped. The `-100/-200/-300` ramp is the
Brand sub-group, layered under the base Primary/Inverse pair.

| Token | Light | Dark |
|---|---|---|
| `--global-text-headline-color-primary` | `--color-neutral-black` (`#000000`) | `--color-neutral-white` (`#FFFFFF`) |
| `--global-text-headline-color-inverse` | `--color-neutral-white` (`#FFFFFF`) | `--color-neutral-white` (`#FFFFFF`) |
| `--global-text-headline-color-100` | `--color-brand-core-300` (`#A100FF`) | `--color-brand-core-200` (`#C2A3FF`) |
| `--global-text-headline-color-200` | `--color-brand-core-400` (`#7500C0`) | `--color-brand-core-200` (`#C2A3FF`) |
| `--global-text-headline-color-300` | `--color-brand-core-500` (`#460073`) | `--color-brand-core-200` (`#C2A3FF`) |

**Known discrepancy:** a design reference shows Headline/Brand/300's dark value as
`--color-brand-core-500` (mirroring light, i.e. unchanged across themes) rather than the
`--color-brand-core-200` implemented in spec-tokens.css. Documented here as currently
implemented, per explicit decision to keep the shipped token rather than silently
"fixing" it — flag for design review if the reference is authoritative.

### Semantic — Action Color (global/)

`--global-actioncolor-*` tokens — theme-scoped, each with Rested/Hover/Selected states.

| Token | Light | Dark |
|---|---|---|
| `--global-actioncolor-primary-rested` | `--color-brand-core-300` (`#A100FF`) | `--color-brand-core-300` (`#A100FF`) |
| `--global-actioncolor-primary-hover` | `--color-brand-core-400` (`#7500C0`) | `--color-brand-core-400` (`#7500C0`) |
| `--global-actioncolor-primary-selected` | `--color-brand-core-400` (`#7500C0`) | `--color-brand-core-400` (`#7500C0`) |
| `--global-actioncolor-neutral-rested` | `--color-neutral-400` (`#555555`) | `--color-neutral-white` (`#FFFFFF`) |
| `--global-actioncolor-neutral-hover` | `--color-neutral-500` (`#202020`) | `--color-neutral-100` (`#F1F1EF`) |
| `--global-actioncolor-neutral-selected` | `--color-neutral-500` (`#202020`) | `--color-neutral-100` (`#F1F1EF`) |

**Naming note:** a design reference's "Global / Action Color / Secondary" group has
values that match code's `--global-actioncolor-neutral-*` tokens exactly (not
`--global-actioncolor-secondary-*`, which aliases `--color-brand-secondary-blue` and is
unrelated to this reference). Documented under its real token name rather than renamed
to match the reference's "Secondary" label.

### Semantic — Brand Primary (global/)

`--global-brand-primary-*` tokens — a fixed brand ramp, not theme-scoped. Unlike every
other semantic color group on this page, light and dark mode resolve to the **same**
primitive; there's no dark-mode retint.

| Token | Light | Dark |
|---|---|---|
| `--global-brand-primary-100` | `--color-brand-core-300` (`#A100FF`) | `--color-brand-core-300` (`#A100FF`) |
| `--global-brand-primary-200` | `--color-brand-core-400` (`#7500C0`) | `--color-brand-core-400` (`#7500C0`) |

### Semantic — Text Selection (global/)

`--global-textselection-*` tokens — applied via the `::selection` pseudo-element when a
user highlights text. `text` is the highlighted glyph color; `background` is the
highlight fill behind it.

| Token | Light | Dark |
|---|---|---|
| `--global-textselection-text-brand` | `--color-neutral-white` (`#FFFFFF`) | `--color-neutral-white` (`#FFFFFF`) |
| `--global-textselection-text-neutral` | `--color-neutral-white` (`#FFFFFF`) | `--color-neutral-white` (`#FFFFFF`) |
| `--global-textselection-background-brand` | `--color-brand-core-400` (`#7500C0`) | `--color-brand-core-500` (`#460073`) |
| `--global-textselection-background-neutral` | `--color-neutral-500` (`#202020`) | `--color-neutral-200` (`#CFCFCF`) |

### Semantic — Backdrop (global/)

`--global-backdrop-*` tokens — used for modal backgrounds (the dimmed scrim behind a
modal/dialog). Both tokens are identical across light/dark themes.

| Token | Light | Dark |
|---|---|---|
| `--global-backdrop-dark` | `--color-alpha-black-80` (`#000000CC`, 80% black) | `--color-alpha-black-80` (`#000000CC`, 80% black) |
| `--global-backdrop-light` | `--color-alpha-white-80` (`#FFFFFFCC`, 80% white) | `--color-alpha-white-80` (`#FFFFFFCC`, 80% white) |

The `--global-backdrop-dark` token (80% black) is the authoritative scrim value. §13 and
all component files have been updated to match.

### Colour rules

| ✅ DO | ❌ DON'T |
|---|---|
| Use `--footer-background-default` (→ `--global-background-surface-primary`: white on a light page, black on a dark page) for the footer | Use `--color-neutral-500` for the footer or apply a black footer to a light-mode page |
| Use `--global-border-color-focus` (`--color-brand-300`) for focus rings | Use `outline: auto` or a different colour |
| Use `--form-input-border-critical` for the error border (critical-300 light / critical-200 dark). The error message text stays neutral (`--global-text-body-color-primary`); the error icon carries the colour (`--global-icon-color-critical`) — as the kit form fields do | Use red without a token, or colour the error message text red |
| Use `--table-header-background-rested` for table header rows (neutral-100 light / neutral-500 dark) | Use white for table header rows |
| Use `--global-background-surface-primary` for card backgrounds, `--modal-background` for modals and `--form-input-background-*` for inputs | Use a primitive like `--color-white` — it doesn't switch in dark mode |
| Take ghost button hover from the button's own tokens (`--button-ghost-background-brand-hover`, `buttons` §1.10) | Use opacity or transparency hacks on brand-300 |
| Take status colour from the status component's own tokens (`--badge-color-*`, `--alertinline-*`) — or the component's `variant` attribute | Hand-build status colours, or add a border the component doesn't draw — no ADS status component uses a `-400` border |
| Use the inverse text tokens (`--global-text-body-color-inverse` / `--global-text-headline-color-inverse`, white) for **all text on brand fills and gradients** | Use `--color-brand-200` or `--color-brand-100` as text on brand fills or gradients — contrast fails (2.5:1 on brand-300) |
| On a neutral dark surface (`--color-neutral-500`, black), white or `--color-brand-200` text are both fine (brand-200: 7.7:1) | Use `--color-brand-300`, `-400` or `-500` as text on a dark surface |

### Accessibility — Colour Contrast (WCAG 2.2 AA)

The WCAG specifies that the minimum colour contrast ratio should be **4.5:1 for normal text**, and **3:1 for large text** — 24px+ regular, or 18.7px+ bold (18pt / 14pt bold). In ADS's even sizes that means 24px+ at any weight, or 20px+ Semibold. Always verify text/background pairings against this rule before using any token for text.

**Key pairings to watch:**

| Text token | On background | Contrast | Result |
|---|---|---|---|
| `--color-neutral-500` `#202020` | white | 16.3:1 | ✅ AAA |
| `--color-neutral-400` `#555555` | white | 7.5:1 | ✅ AA |
| `--color-neutral-300` `#808080` | white | 3.9:1 | ❌ FAILS normal text |
| `--color-neutral-200` `#CFCFCF` | `#202020` dark | 10.5:1 | ✅ AAA |
| `--color-neutral-300` `#808080` | `#202020` dark | 4.1:1 | ❌ FAILS normal text |
| `--color-brand-300` `#A100FF` | white | 5.3:1 | ✅ AA |
| `--color-brand-300` `#A100FF` | `#202020` dark | 3.1:1 | ❌ FAILS normal text (use `--color-brand-200` instead) |
| `--color-brand-200` `#C2A3FF` | `#202020` dark | 7.7:1 | ✅ AAA |
| `--color-brand-400` `#7500C0` | white | 8.3:1 | ✅ AAA |
| `--color-brand-400` `#7500C0` | `#202020` dark | 2.0:1 | ❌ FAILS — never use brand-400/500 as text on dark bg |
| `--color-brand-500` `#460073` | white | 13.9:1 | ✅ AAA |
| `--color-brand-500` `#460073` | `#202020` dark | 1.2:1 | ❌ FAILS — invisible on dark bg |

**Rules:**
- **Never use `--color-neutral-300` for body text** — use `--color-neutral-400` as the minimum for readable secondary text.
- **Never use `--color-brand-300`, `-400` or `-500` as text colour on dark backgrounds** — on a neutral dark surface use `--color-brand-200` (`#C2A3FF`, 7.7:1 on `#202020`) instead. On brand fills and gradients, text is white only (brand-200 fails there).
- **In dark mode**, ensure all body text uses `--color-neutral-200` or lighter for sufficient contrast against `--color-neutral-500` backgrounds.

---

## 2. Typography

### Font families

| Token | Value | Use for |
|---|---|---|
| `--font-brand` | `'Graphik', Arial, sans-serif` | All UI text — the default for every element |
| `--font-brand-serif` | `'GT Sectra Fine', Palatino, serif` | Display/editorial moments only, never UI labels |

**Source:** both tokens are defined in `spec-tokens.css` (the semantic composite layer, right after the font-family primitives). Any page that links `spec-tokens.css` gets these tokens automatically.

**Loading the fonts:** Graphik ships in the kit — link `fonts/graphik.css` (`design` §2b) and
`--font-brand` uses it. GT Sectra Fine is **not** in the kit or the ADS Hub, so
`--font-brand-serif` renders in Palatino unless the project supplies the font itself.

### Font rendering

**Required on every page.** Add to `body` — properties inherit to all descendants, so
one declaration covers the whole page. Without it, Graphik renders with each platform's
default subpixel rendering (heavier, blurrier), which conflicts with the ADS type spec.

```css
body {
  -webkit-font-smoothing: antialiased;   /* Chrome, Safari, Edge */
  -moz-osx-font-smoothing: grayscale;   /* Firefox on macOS */
}
```

### Type scale

Graphik ships in three weights only: **300 (Light)**, **400 (Regular)**, **600 (Semibold)**. There is no 700 (Bold). Default headings to Semibold (600); use Regular (400) for editorial contexts only.

There is no "Display" style in ADS. The heading scale runs from **4XL** (136px) down to **3XS** (20px).

#### Headings

All levels: `font-family: var(--font-brand)` · `letter-spacing: -0.03em` (−3%, = `--typeramp-heading-{level}-letter-spacing`) · line height from `--typeramp-heading-{level}-line-height` (table below) · Weight **600 (Semibold)** for UI; 400 (Regular) for editorial/display contexts only.

> **Changed in v3.3.** Earlier versions said −5% for headings and −2% for body text.
> The ADS values (Figma Type Ramp, `spec-tokens.css`) are **−3%** for every heading
> level and **−1%** for body (0 at Body SM/XS).

**Always declare `font-weight` explicitly on headings.** Browsers default `h1`–`h3` to `font-weight: bold` = 700, but Graphik has no 700 weight. Without the explicit declaration, the browser synthesises a faux-bold that looks inconsistent and heavier than the intended Semibold. Required in every prototype and production stylesheet:

```css
h1, h2, h3, h4, h5, h6 {
  font-family: var(--font-brand);
  font-weight: 600; /* Graphik Semibold — the heaviest weight the typeface ships */
  letter-spacing: -0.03em; /* −3% at every heading level (Figma Type Ramp) */
}

/* Size and line height per level come from the tokens, which switch at 1280px */
h1 {
  font-size: var(--typeramp-heading-1xl-font-size);
  line-height: var(--typeramp-heading-1xl-line-height);
  letter-spacing: var(--typeramp-heading-1xl-letter-spacing);
}
```

> ❌ **Never write `font-weight: bold` or `font-weight: 700` on headings.** Graphik does not include this weight. Without the explicit `600` declaration, the heading falls back to whatever bold synthesis the browser provides — which looks visibly inconsistent.

Use the tokens — `--typeramp-heading-{level}-font-size`, `-line-height` and
`-letter-spacing` (`{level}` = `4xl` … `3xs`). They hold the mobile values and switch
to desktop at 1280px, so one declaration covers both. The values below are the kit's,
for reference.

> **Changed in v3.3.4.** Earlier versions gave every heading a 110% line height
> (148px at 4XL, 88px at 1XL …). The kit's line heights aren't a fixed percentage —
> use the values below, or better, the tokens.

| Level | Size desktop / mobile | Line height desktop / mobile | Use for |
|---|---|---|---|
| Heading / 4XL | `136px` / `48px` | `136px` / `48px` | Brand/campaign hero |
| Heading / 3XL | `120px` / `48px` | `120px` / `48px` | Feature hero |
| Heading / 2XL | `96px` / `48px` | `96px` / `48px` | Section hero |
| Heading / 1XL | `80px` / `40px` | `80px` / `48px` | Page-level hero headline |
| Heading / XL | `64px` / `36px` | `68px` / `44px` | Page-level title |
| Heading / LG | `56px` / `28px` | `60px` / `34px` | Section title |
| Heading / MD | `48px` / `24px` | `58px` / `28px` | Sub-section title |
| Heading / SM | `40px` / `20px` | `48px` / `24px` | Card group header |
| Heading / XS | `36px` / `20px` | `44px` / `24px` | Card title, modal title |
| Heading / 1XS | `28px` / `20px` | `34px` / `24px` | Dashboard panel title |
| Heading / 2XS | `24px` / `20px` | `28px` / `24px` | Sidebar/panel title |
| Heading / 3XS | `20px` / `20px` | `24px` / `24px` | Small section label |

#### Paragraph (Body)

All levels: `font-family: var(--font-brand)` · `font-weight: 400` · `letter-spacing: -0.01em` (−1%; **0** at SM and XS — see table, = `--typeramp-body-{level}-letter-spacing`) · size, line height and paragraph spacing from `--typeramp-body-{level}-*` (`{level}` = `3xl` … `xs`).

The four largest levels are smaller on mobile; the tokens switch at 1280px. Values are
the kit's, for reference — use the tokens. (Changed in v3.3.4: earlier versions used a
fixed 140% line height and listed desktop sizes only.)

| Level | Size desktop / mobile | Line height desktop / mobile | Letter spacing | Para. spacing desktop / mobile | Use for |
|---|---|---|---|---|---|
| Body / 3XL | `32px` / `24px` | `48px` / `36px` | `-0.01em` | `42px` / `32px` | Large editorial intro |
| Body / 2XL | `28px` / `22px` | `42px` / `32px` | `-0.01em` | `36px` / `28px` | Large body / pull quote |
| Body / 1XL | `24px` / `18px` | `36px` / `32px` | `-0.01em` | `32px` / `28px` | Large body |
| Body / XL  | `22px` / `18px` | `32px` / `28px` | `-0.01em` | `28px` | Intro paragraphs, lead copy |
| Body / LG  | `18px` | `28px` | `-0.01em` | `24px` | Standard body — comfortable reading size |
| Body / MD  | `16px` | `24px` | `-0.01em` | `20px` | Standard body copy, input text |
| Body / SM  | `14px` | `22px` | `0` | `18px` | Helper text, error text, card descriptions |
| Body / XS  | `12px` | `18px` | `0` | `12px` | Data vis only (axis labels, chart tooltips) — never in the UI (`accessibility` §3) |

**Line length:** Keep paragraph line length between 40–75 characters (letters + spaces). Shorter lines lose narrative flow; longer lines cause the reader to lose their place. Always ensure line breaks snap to the grid. Source: Baymard Institute.

**Inline emphasis:** `<strong>`/`<b>` (and any bold-styled inline text) must render in
Semibold (600) — `font-weight: var(--font-weight-semibold)` — never the browser's
native bold. Graphik has no 700 weight, so unstyled `<strong>`/`<b>` triggers a
synthetic/faux-bold render in most browsers, which looks visibly inconsistent next to
the rest of the type system. Add this to every page's CSS:

```css
strong,
b {
  font-weight: var(--font-weight-semibold);
}
```

#### UI Text

Same font-size and letter-spacing as the matching Body/Paragraph level (LG/MD/SM/XS
only — no 3XL–XL sizes). Line heights are tighter than Body's, to keep interface
elements like labels, buttons, and menus compact. Use the `--typeramp-uitext-{level}-*`
tokens; the values below are the kit's. `font-family: var(--font-brand)`.

Two weights: **Graphik** (400, the typeface's base weight) for passive labels and
display text; **Semibold** (600) for interactive elements like tabs, active states,
and emphasis. **Exception:** the Button component uses Graphik (400) for its label,
not Semibold — see `buttons` §1.8.

| Style | Token | Size | Line height | Tracking | Weight |
|---|---|---|---|---|---|
| UI Text / LG / Graphik | `UI Text/LG/Graphik` | `18px` | `22px` | `-1%` | `400` |
| UI Text / LG / Semibold | `UI Text/LG/Semibold` | `18px` | `22px` | `-1%` | `600` |
| UI Text / MD / Graphik | `UI Text/MD/Graphik` | `16px` | `20px` desktop / `24px` mobile | `-1%` | `400` |
| UI Text / MD / Semibold | `UI Text/MD/Semibold` | `16px` | `20px` desktop / `24px` mobile | `-1%` | `600` |
| UI Text / SM / Graphik | `UI Text/SM/Graphik` | `14px` | `16px` | `0` | `400` |
| UI Text / SM / Semibold | `UI Text/SM/Semibold` | `14px` | `16px` | `0` | `600` |
| UI Text / XS / Graphik | `UI Text/XS/Graphik` | `12px` | `16px` | `0` | `400` |
| UI Text / XS / Semibold | `UI Text/XS/Semibold` | `12px` | `16px` | `0` | `600` |

> **12px styles are for data vis only.** Body / XS and UI Text / XS exist in the type
> ramp, but 14px is the minimum for UI text. Use the XS styles only inside charts (axis
> labels, chart tooltips) — `accessibility` §3.

#### Eyebrow

Pre-heading labels. **Opt-in only — never place an eyebrow above a headline by default.** Only generate an eyebrow when the user explicitly asks for one, and use **at most one eyebrow per page** (`design` §6.2).

All levels: `font-family: var(--font-brand)` · `font-weight: 600` · positive letter-spacing in px per level (see table, = `--typeramp-eyebrow-{level}-letter-spacing`). **Minimum size is SM — 14px.** Eyebrow / XS (12px) is below the 14px UI text minimum (`accessibility` §3), so don't use it.

**Case:** sentence case — never ALL CAPS. (`text-transform: uppercase` is not applied.)

**Colour:** neutral only — `--global-text-body-color-secondary` (muted dark text, light mode) / its dark-mode equivalent. Never brand purple or any accent colour.

| Level | Size | Letter spacing | Use for |
|---|---|---|---|
| Eyebrow / LG | `18px` | `3px` | Above hero headlines |
| Eyebrow / MD | `16px` | `2.5px` | Above section headings |
| Eyebrow / SM | `14px` | `2px` | Above card headings |
| Eyebrow / XS | `12px` | `1.5px` | Don't use — below the 14px UI minimum |

### Headline word-highlight variant

A single word in a headline may be given a filled background accent — a brand-purple box behind the word with white text — to create an editorial emphasis moment. This is an **opt-in variant only**: it must never be applied by default when building a headline. Build plain headlines unless the word-highlight treatment is explicitly requested.

When it is requested:

| Property | Value |
|---|---|
| Background | `--color-brand-core-300` (`#A100FF`) |
| Text colour | `--color-neutral-white` (`#FFFFFF`) |
| Padding | `0 6px` (horizontal only — vertical padding is 0 so the box sits flush with the surrounding text baseline) |
| Border radius | `0` — square, per the ADS corner rules |
| Max words highlighted | 1 — never highlight more than one word per headline |
| Placement | Any single word in the headline; the surrounding words remain unstyled |

```html
<!-- ✅ Explicit opt-in: user requested "drives" to be highlighted -->
<h1>Data that <mark class="ads-headline-highlight">drives</mark> decisions</h1>

<!-- ❌ Never generate this by default when a headline is requested -->
```

```css
.ads-headline-highlight {
  background: var(--color-brand-core-300);
  color: var(--color-neutral-white);
  padding: 0 6px;
  border-radius: 0;
}
```

---

### Typography rules

| ✅ DO | ❌ DON'T |
|---|---|
| Build headlines as plain text by default — no word highlighting | Apply the headline word-highlight variant unless the user explicitly requests it |
| Use **Semibold (600)** for headings in UI — it is the heaviest weight available | Use 700 (Bold) — Graphik does not include it |
| Use **Regular (400)** heading variants only for editorial/display moments | Use Semibold for body copy or descriptions |
| Use **Component/form/label** (14px / 400) for input labels | Use a heading style or semibold weight for labels |
| Use **UI Text / MD / Semibold** (16px / 600, sentence case) for table column headers — as `<ads-data-table>` draws them | Use 12px, uppercase or wide letter-spacing for column headers |
| Style `<strong>`/`<b>` with `font-weight: var(--font-weight-semibold)` site-wide | Leave `<strong>`/`<b>` unstyled — the browser's synthetic bold doesn't exist in Graphik |
| Use sentence-case on **status badges and chips** — never uppercase | Apply `text-transform: uppercase` to any badge or chip component |
| Use **Body / SM** (14px / 400) for helper and error text | Use a smaller ad hoc size |
| Use `--font-brand` on every element — set it explicitly | Rely on browser font inheritance |
| Apply negative letter spacing (`-0.03em`) to all headings | Set letter spacing to 0 on headings |
| Choose heading size from the defined scale (4XL–3XS) | Use arbitrary sizes like 72px that don't exist in the scale |
| Use **Eyebrow / SM** (14px) as the smallest permissible eyebrow size | Use Eyebrow / XS (12px) or smaller — below the 14px UI text minimum |
| Use **even-numbered font-sizes** for every text style | Use an odd-numbered font-size — UI elements like buttons and inputs need perfectly vertically-aligned text; paragraph text tolerates it better but still shouldn't |
| Use **sentence case** for all text — headings, eyebrows, paragraph, and UI text | Use Title Case or ALL CAPS on any text style |
| Use **neutral colour** (`--global-text-body-color-secondary`) for eyebrows | Use brand purple or any accent colour on an eyebrow |
| Generate an eyebrow **only when the user explicitly asks** — at most **one per page**, in sentence case | Place an eyebrow above a headline by default, or use more than one on a page |
| Write headlines **without a trailing period** | End a headline with a full stop — periods belong in body copy, not headings |
| **Left-align** headlines, UI text, and paragraph text by default | Center- or right-align type unless a specific layout explicitly calls for it |
| Set `text-wrap: pretty` as a standard, global rule (applied on `body`, inherits everywhere) | Leave the browser default wrapping — it can strand a single dangling word on a block's last line |

---

## 3. Spacing

Base unit: **4px** — all spacing tokens are multiples of 4.

### Primitive spacing scale

The full raw scale as defined in `spec-tokens.css` (`--spacing-0` … `--spacing-160`).
They are px lengths (`--spacing-12: 12px`), so use them directly — `var(--spacing-12)`,
never `calc(var(--spacing-12) * 1px)`, which is invalid CSS that browsers drop. Most
aren't used directly; the semantic `--space-*` tokens below are the curated subset
components actually consume.

`0, 4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60, 64, 72, 80, 88, 96, 104, 112, 120, 128, 136, 144, 152, 160`

Note the scale skips from 64 to 72 (no 68) — this is intentional in the source token set, not a gap to fill.

### Semantic spacing tokens

| Token | Value | Common use |
|---|---|---|
| `--space-1` | `4px` | Input → helper/error text gap (`--global-gap-2xs`) |
| `--space-2` | `8px` | Icon-to-label gap (§11) |
| `--space-3` | `12px` | Label → input gap (`--form-label-spacing`) |
| `--space-4` | `16px` | Inline card gap |
| `--space-5` | `20px` | — |
| `--space-6` | `24px` | Card body padding, modal body padding, button padding (horizontal, all sizes) |
| `--space-7` | `28px` | — |
| `--space-8` | `32px` | Gap between major layout sections |
| `--space-10` | `40px` | Section gaps (page side padding is `--container-fluid-margin`, §10) |
| `--space-12` | `48px` | Section vertical padding |
| `--space-16` | `64px` | Large gaps inside a section (hero padding is `--space-20` and up — §10, Hero section sizing) |
| `--space-20` | `80px` | Large section vertical padding |
| `--space-24` | `96px` | XL section vertical padding |

### Gap tokens

Semantic `--global-gap-*` tokens, used for flex/grid `gap` between elements (icon-label
gaps, nav item gaps, badge internal gaps, etc.) — separate from the `--space-*` padding
scale above. Each maps to a `--spacing-*` primitive.

| Token | Maps to | Value |
|---|---|---|
| `--global-gap-2xs` | `--spacing-4` | `4px` |
| `--global-gap-1xs` | `--spacing-8` | `8px` |
| `--global-gap-xs` | `--spacing-12` | `12px` |
| `--global-gap-sm` | `--spacing-16` | `16px` |
| `--global-gap-md` | `--spacing-24` | `24px` |
| `--global-gap-lg` | `--spacing-32` | `32px` |
| `--global-gap-xl` | `--spacing-40` | `40px` |
| `--global-gap-1xl` | `--spacing-48` | `48px` |
| `--global-gap-2xl` | `--spacing-56` | `56px` |
| `--global-gap-3xl` | `--spacing-64` | `64px` |
| `--global-gap-4xl` | `--spacing-72` | `72px` |
| `--global-gap-5xl` | `--spacing-80` | `80px` |

**Naming note:** the scale was renumbered so `-2xs`/`-1xs`/`-xs` map to `4px`/`8px`/
`12px` respectively (previously `-1xs`/`-xs`/`-xxs` mapped to the same three values).
This means `--global-gap-1xs` (was `4px`, now `8px`) and `--global-gap-xs` (was `8px`,
now `12px`) changed value — anything that already references them (badge gaps, header
application/nav gaps, menubar gap) picks up the new, larger spacing as a result. This
was a deliberate update to match the current design reference, not an accidental
regression — if a component's gap looks larger than before, this is why.

### Context-to-spacing map

Where a component has its own spacing tokens, they win — the kit components already use
them. The values below are what the kit draws.

| Context | Vertical | Horizontal |
|---|---|---|
| Button (all sizes) | — fixed height (SM 32 · MD 40 · LG 52px), no vertical padding | `--button-general-padding-horizontal` (24px) |
| Input (all sizes) | `--form-input-padding-vertical` (8px) | `--form-input-padding-horizontal` (12px) |
| Card body padding | `--card-padding-md` (24px, default) — `-sm` 16px, `-lg` 40px | same |
| Modal body padding | 24px (`--space-6`) | 24px (`--space-6`) |
| Modal header padding | `--modal-header-padding-top/bottom-desktop` (8px), in a 56px header | `--modal-header-padding-left-desktop` (24px); right 64px leaves room for the close button |
| Modal footer padding | `--modal-footer-padding-top/bottom-desktop` (12px) | `--modal-footer-padding-left/right-desktop` (24px) |
| Table cell | `--table-cell-padding-md` (16px, default density) — `-sm` 8px, `-lg` 24px | same |
| Label → input gap | `--form-label-spacing` (12px) | — |
| Input → helper or error text gap | `--global-gap-2xs` (4px) | — |
| Nav height | SM: 56px / MD: 72px (default) / LG: 88px — see `header` | — |
| Page container width | — | The grid type's `--container-*-max-width` — 1280px Fixed-wide by default (§10) |
| Page horizontal padding | — | `--container-fluid-margin` (40px at Large; §10) |

---

## 4. CTA Hierarchy

> **One primary CTA per screen. All other actions must be secondary or ghost.**
>
> This is an absolute constraint. A page header CTA counts. A hero CTA counts. A card CTA counts. Audit the full page before placing any filled button.

### Button hierarchy

| Level | Variant | When to use |
|---|---|---|
| **Primary** | Filled, `--color-brand-core-300` | The single most important action on the screen — submit, confirm, save, proceed |
| **Brand Secondary** | Black filled (neutral-100 fill, black text in dark mode) | The standard call to action for everyday tasks — high-emphasis supporting action |
| **Brand Tertiary** | Outlined, `--color-neutral-black` border, brand text | Supporting actions — multiple allowed on the same screen |
| **Ghost** | No fill, no border, brand text | Low-priority or reversible actions — cancel, discard, go back, skip |

> Full variant and state values: `buttons` §1.5 and §1.10. On a gradient/dark hero the primary CTA is white-fill Inverse Secondary (`buttons` §1.2a).

### Hierarchy rules

| ✅ DO | ❌ DON'T |
|---|---|
| Use exactly **one** primary button per screen or view | Place two primary buttons side by side |
| Use ghost for cancel and discard; secondary or tertiary for back | Make cancel secondary — it draws equal weight to the primary |
| Use secondary for supporting actions that are still meaningful | Demote the main action to secondary to balance a busy layout |
| In a button group, order: ghost → secondary → primary (left to right) | Put the primary button on the left |
| In a modal footer, order: ghost → primary (cancel left, confirm right) | Use two filled buttons in a modal footer |

### CTA by context

| Context | Primary (1 only) | Secondary | Ghost / Tertiary |
|---|---|---|---|
| Page / hero | Main conversion action | Supporting navigation | — |
| Form | Submit / Save | — | Cancel / Reset |
| Modal | Confirm / Proceed | — | Cancel / Discard |
| Card | — never inside a card (`card` §1.13) | Two actions → two SM buttons sharing one variant: both Brand Secondary **or** both Brand Ghost — never mixed | Three or more actions → icon-only row (`card` §1.13) |
| Dashboard | + New / Create | Export | Filter |
| Table row | — never a Primary per row. The row's name cell holds the link (the row's main action) | — | Extra actions → SM Brand Ghost or icon-only buttons with tooltips |

---

## 5. Border & Radius

### Border widths

| Token | Value | Use for |
|---|---|---|
| `--border-xs` | `1px` | Default component border: inputs, cards, tables, badges |
| `--border-sm` | `2px` | Focus rings |
| `--border-md` | `4px` | Card accent bars (§17) |
| `--border-lg` | `6px` | Heavy emphasis borders |
| `--border-xl` | `8px` | — |

### Border radius

| Token | Value | Use for |
|---|---|---|
| `--radius-square` | `0px` | **Buttons, inputs, cards, modals, badges, table, nav, alerts, tags, tooltips — everything by default** |
| `--radius-xs` | `4px` | No current component uses this |
| `--radius-sm` | `8px` | — |
| `--radius-md` | `12px` | — |
| `--radius-lg` | `16px` | — |
| `--radius-xl` | `24px` | — |
| `--radius-rounded` | `999px` | Loading spinners, avatar crops |

> **`--radius-rounded` is not a "pill button" token.** A large existing `border-radius` value (100px, 999px, 50%) on a button, toggle, chip, or segmented control is not evidence that the element should stay rounded — it means the element was built incorrectly. Replace it with `--radius-square`. The only uses of `--radius-rounded` are non-interactive circular crops: spinners and avatars.

### Border rules

| ✅ DO | ❌ DON'T |
|---|---|
| Use `--radius-square` on buttons, inputs, cards, modals, badges, tooltips | Round corners on any interactive component |
| Map any large existing `border-radius` (100px, 999px, 50%) on an interactive element to `--radius-square` | Map a large radius to `--radius-rounded` just because it "looks like a pill" |
| Use `--border-sm` (2px) for focus rings with `--color-brand-300` | Use `outline: auto` |
| Use `--border-md` (4px) for accent bars — always at the **bottom** of an interactive card | Place the accent bar at the top of any card |
| Let status components draw their own borders from their tokens | Add a `-400` border to a badge or tag — the kit badge and tag have none |
| All borders are always **solid** | Use `dashed`, `dotted`, or any non-solid border-style |

---

## 6. Elevation & Shadow

ADS is a flat design system — shadows are used sparingly. Prefer borders and background contrast on non-interactive elements.

| Token | ADS level | Value | Use for |
|---|---|---|---|
| `--shadow-none` | Flat | `none` | All default states — cards, inputs, buttons, tables |
| `--shadow-sm` | Small | `0 1px 2px 0 rgba(0,0,0,0.30), 0 1px 3px 1px rgba(0,0,0,0.15)` | Subtle lift — floating chips, minor overlays |
| `--shadow-md` | Medium | `0 4px 8px 3px rgba(0,0,0,0.15), 0 1px 3px 0 rgba(0,0,0,0.30)` | **Tooltips, dropdowns** |
| `--shadow-lg` | Large | `0 8px 12px 6px rgba(0,0,0,0.15), 0 4px 4px 0 rgba(0,0,0,0.30)` | **Modals, snackbars** — never cards |

---

## 7. Motion

Motion is a core element of ADS, not a finishing touch. Used well, it clarifies what
changed, guides attention to what matters next, and expresses the brand — the same
three responsibilities every major design system's motion language shares, and the
reason motion gets its own foundation section rather than being left to per-component
judgment calls.

Guidelines below are synthesized from five design systems' motion documentation —
Atlassian, Carbon Design System, Material Design, Fluent Design (Microsoft), and Adobe
Spectrum — built entirely on ADS's existing 3 durations and 2 easings. No new motion
tokens were introduced; this names and formalizes patterns those systems converge on,
using what ADS already has.

| Token | Value | ADS name | Use for |
|---|---|---|---|
| `--duration-fast` | `150ms` | Standard Fast | Hover, focus ring, colour change, micro-interactions |
| `--duration-moderate` | `300ms` | Standard Moderate | Component state transitions, expanding panels |
| `--duration-slow` | `700ms` | Standard Slow | Page transitions, large reveals |
| `--easing-standard` | `cubic-bezier(0, 0, 0.58, 1)` | Standard easing | Fast and Moderate transitions |
| `--easing-slow` | `cubic-bezier(0.77, 0, 0.18, 1)` | Slow easing | Slow transitions only |

**Source:** all five tokens are defined in `spec-tokens.css` (semantic aliases immediately after the raw `--motion-*` primitives). Any page that links `spec-tokens.css` gets these tokens and can apply transitions correctly.

### Productive vs. Expressive

Carbon and Material Design 3 independently converge on the same split: a fast,
efficient mode for everyday task-focused interactions, and a slower, more visible mode
reserved for occasional, important moments. ADS already has the tokens for both —
this names the pattern rather than adding to it.

| Mode | Tokens | Use for |
|---|---|---|
| Productive | `--duration-fast` / `--duration-moderate` + `--easing-standard` | Hover, focus, button presses, dropdowns, state changes — anything triggered many times a day |
| Expressive | `--duration-slow` + `--easing-slow` | Onboarding, empty states, milestone moments, large reveals — occasional, low-frequency moments |

### Choosing a duration

Two independent signals point at the same answer, per Atlassian (frequency) and
Carbon/Material Design (distance/size): the more often something happens and the
smaller the visual change, the shorter its duration should be.

| Signal | Short (`--duration-fast`) | Long (`--duration-slow`) |
|---|---|---|
| Frequency | Triggered dozens of times a day — hover, focus, typing feedback | Triggered rarely — first run, a milestone, a modal opened once per task |
| Distance/size travelled | Small element, short distance — a checkbox, an icon swap | Large element, long distance — a modal, a full panel, a page-level transition |

### Enter vs. exit

Per Atlassian: make exits faster than entrances, so a dismissed element clears out of
the way instead of blocking the next action. Default pairing: enter at
`--duration-moderate`, exit at `--duration-fast` — two different speeds, not the same
duration applied in both directions.

### Choreography

Per Material Design: when several elements change at once, sequence them rather than
firing them all simultaneously. A short stagger (60–100ms between items) helps someone
follow what was added, removed, or reordered instead of processing one flat flash of
change. Reserve this for genuinely multi-element moments — a list reordering, a group
of cards appearing together — not routine single-element interactions, which stay
instant per the Productive guidance above.

### Reduced motion

Per Atlassian: when a user has requested reduced motion at the OS level, motion should
turn off and transitions become instant — not just shorter. Wrap non-essential
transitions in a media query rather than assuming animation is always safe to show.
Use the snippet in `accessibility` §7 — it also covers pseudo-elements, looping
animations and smooth scrolling.

### Motion rules

| ✅ DO | ❌ DON'T |
|---|---|
| Hover/focus → `--duration-fast` + `--easing-standard` | Use `transition: all` |
| Component state change → `--duration-moderate` + `--easing-standard` | Use `--duration-fast` for large component reveals |
| Modal open → `--duration-moderate` + `--easing-slow`, as `<ads-modal>` does. Milestone moments → `--duration-slow` + `--easing-slow` | Use `linear` easing — never |
| Make exit motion faster than entrance motion | Use the same duration for entering and exiting an element |
| Stagger multi-element moments (list reorder, card groups) | Animate every item in a group simultaneously with no sequencing |
| Move or slide elements in/out using `transform` | Fade elements in or out with `opacity` transitions on their own |
| Opacity transitions are allowed only for background dimming (scrim), an overlay's enter combined with a transform (below), and inside charts (below) | Animate `margin`, `padding`, `width`, `height`, or `display` |
| Animate `background`, `border-color`, `color`, `transform` | Animate layout properties — use `transform` instead |
| Respect `prefers-reduced-motion` — motion off, instant transitions | Assume motion is always safe to show regardless of user settings |

> **Documented exception — overlays.** An overlay's enter may combine `opacity` with a
> `transform`, as the kit does: `<ads-modal>` slides down 24px while fading in,
> `<ads-toast>` slides in from the side, and the `<ads-dropdown>` panel drops 6px. A
> drawer's scrim fades while its panel slides. Use the kit component and keep its motion;
> don't add this to elements that aren't overlays. Component skills point here instead
> of repeating it.

> **Documented exception — data visualisation.** Inside a chart canvas, fades are part of the drawing: labels fade in after 70% of an entrance, and line series fade when shown or hidden (`datavis` §0.7, §14.5). These are drawn frames, not CSS `opacity` transitions on UI elements, and they honour `prefers-reduced-motion`. Everything outside the canvas (tooltips, chips, legends) follows the rules above.

---

## 8. Gradient Presets

> Two accepted treatments in this project: a token-driven **native CSS `radial-gradient()`**
> for small, component-level accents (buttons, badges, UI highlights), and the shared
> **gradient image asset** for large decorative surfaces (hero banners, standout content
> tiles). Never mix the two within a single element, and never approximate either with a
> `linear-gradient` sweep.

### Named CSS presets

**Gradient 1 — Soft even mesh**
```css
background: radial-gradient(
  ellipse at 70% 25%,
  var(--color-brand-300) 0%,
  var(--color-brand-400) 40%,
  var(--color-brand-500) 75%
);
```

**Gradient 2 — S-curve highlight**
```css
background:
  radial-gradient(ellipse at 75% 65%, var(--color-brand-300) 0%, var(--color-brand-400) 30%, transparent 60%),
  radial-gradient(ellipse at 20% 90%, var(--color-brand-400) 0%, var(--color-brand-500) 60%);
background-color: var(--color-brand-500);
```

**Gradient 3 — Diagonal beam variant**
```css
background:
  radial-gradient(ellipse at 35% 90%, var(--color-brand-300) 0%, var(--color-brand-400) 30%, transparent 60%),
  radial-gradient(ellipse at 70% 15%, var(--color-brand-400) 0%, var(--color-brand-500) 55%);
background-color: var(--color-brand-500);
```

### Gradient image asset

For a large decorative surface — a page hero, or a standout content tile in a composed
layout — use the shared gradient image asset instead of trying to recreate its look in
CSS. The image is in the kit at `kit/images/Gradient.png` (see `design` §2b); copy it
into the project, next to the page:

```css
background-image: url('Gradient.png');
background-size: cover;
background-position: center;
background-color: var(--color-brand-500); /* shows while the image loads, or if it's missing */
```

The ADS Hub uses it for every page hero. Always pair it with white text via `--global-text-headline-color-inverse` /
`--global-text-body-color-inverse` — the same rule as the native CSS gradients below,
since `--color-brand-100`/`-200` still fail contrast over it.

### Gradient rules

| ✅ DO | ❌ DON'T |
|---|---|
| Use native CSS `radial-gradient()` with brand tokens for small, component-level accents | Use `background-image: url(...)` for a small component-level accent |
| Use the shared gradient image asset for large decorative surfaces — hero banners, standout content tiles | Recreate the image asset's exact look by layering CSS radial-gradients |
| Pair either treatment with white text via the inverse text tokens | Use `--color-brand-100` or `--color-brand-200` as text over either treatment — contrast fails |
| Use `--color-brand-500` as the base/dark layer in native CSS gradients | Use neutral colours or raw hex in CSS gradients |
| Layer multiple `radial-gradient()` calls for complex iris effects | Use `linear-gradient` — ADS's native CSS gradients are always radial |
| Fall back to `--color-brand-500` solid if neither treatment is viable | Mix the image asset and a CSS gradient within the same element |

---

## 9. Accenture Logo

The Accenture logo is a **protected brand asset**. Always use the official SVG paths below — do not redraw, trace, or reconstruct them.

> ⛔ **Never approximate the logo.** Do not use a `>` character, a CSS border trick, a rotated element, a stroked path, or any geometry drawn from memory.

**7 official logo asset combinations**, matching the real Figma "Accenture Logo"
component's `type: "GT" | "Wordmark"` × `color` props exactly: 3 Mark (GT) colours,
and 4 Wordmark colour/accent combinations. Previously documented as "4 official
assets" — that count only ever covered Mark-Purple, Mark-White, and two of the four
Wordmark combinations (Wordmark-Black-Text-Purple-GT and Wordmark-White, both
mislabeled generically as "Dark"/"White"). Mark-Black, Wordmark-Black (plain, no
purple accent), and Wordmark-White-Text-Purple-GT never had a built asset at all — a
real gap, since `brand-identity` §4.2 already specified the Black mark variant
("when colour is unavailable, or white/purple fail contrast").

Every path below is identical geometry across every colour variant of its type
(Mark or Wordmark) — only `fill` attributes differ between them.

**In a page or prototype, use the mark only** (`design` §6.2) — the header and product
lockup draw it for you. Where you need a mark on its own, prefer the kit's `<ads-logo>`
(`ads-spec-logo.js`, `color="purple" | "black" | "white"`), which embeds these same paths.
The **wordmark assets are for non-UI materials** — print, presentation covers and other
external materials (`brand-identity` §4.4). Never put the wordmark in a UI header.

---

### Mark (Greater Than symbol only)

#### Mark — Purple (light backgrounds and plain neutral dark surfaces, default)

```svg
<svg width="28" height="31" viewBox="0 0 36 40" fill="none" xmlns="http://www.w3.org/2000/svg" style="color: var(--color-brand-300)">
  <path d="M0 40L36 25.2221V14.7779L0 0V10.4443L23.2785 20L0 29.5557V40Z" fill="currentColor"/>
</svg>
```
> The path fills with `currentColor`; the `style` on the `<svg>` sets it to `--color-brand-300`. Don't put a `color` attribute on the `<path>` — it would override the colour you set from CSS.

---

#### Mark — Black (light backgrounds only)

Fills the gap `brand-identity` §4.2 already anticipated: "when colour is
unavailable, or white/purple fail contrast requirements." Same path as Mark — Purple
above, just a different `color`.

```svg
<svg width="28" height="31" viewBox="0 0 36 40" fill="none" xmlns="http://www.w3.org/2000/svg" style="color: var(--color-black)">
  <path d="M0 40L36 25.2221V14.7779L0 0V10.4443L23.2785 20L0 29.5557V40Z" fill="currentColor"/>
</svg>
```
> `currentColor` set to `--color-black` by the `<svg>` style. Light backgrounds only — black is invisible on a dark surface.

---

#### Mark — White (brand gradients, purple fills, photos — also allowed on plain neutral dark)

```svg
<svg width="28" height="31" viewBox="0 0 36 40" fill="none" xmlns="http://www.w3.org/2000/svg" style="color: var(--color-white)">
  <path d="M0 40L36 25.2221V14.7779L0 0V10.4443L23.2785 20L0 29.5557V40Z" fill="currentColor"/>
</svg>
```
> `currentColor` set to `--color-white` by the `<svg>` style.

---

### Wordmark (mark + "accenture" wordmark)

The large text path below is identical across all four Wordmark variants; only its
own `fill`, and the small Greater Than accent path's `fill`, ever change.

#### Wordmark — Black (monochrome, light backgrounds)

Plain — both the wordmark text and its Greater Than accent are black. Distinct from
"Black Text | Purple GT" below, which keeps the accent brand-purple.

```svg
<svg width="94" height="25" viewBox="0 0 94 25" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M86.9926 17.405H91.0556C90.9955 15.7944 90.2684 15.1043 89.0646 15.1043C88.1192 15.1043 87.2409 15.6257 86.9926 17.405ZM89.1498 24.3696C86.0191 24.3696 83.8839 22.4882 83.8839 18.8468V18.6447C83.8839 14.9841 86.1423 12.9724 89.0456 12.9724C91.7416 12.9724 94 14.5011 94 18.1203V19.4389H86.9515C87.0747 21.4031 87.8959 22.1588 89.2099 22.1588C89.6555 22.2 90.1009 22.0791 90.466 21.8181C90.8311 21.557 91.0917 21.173 91.2008 20.7352H94.005C93.6845 22.8035 91.99 24.3696 89.1498 24.3696ZM76.6461 13.2008H79.6827V15.2094C79.9179 14.5414 80.3632 13.9694 80.9506 13.5804C81.5381 13.1915 82.2355 13.0071 82.9365 13.0553V16.0672C80.8865 16.0672 79.6827 16.7028 79.6827 18.5134V24.1564H76.6552L76.6461 13.2008ZM74.4429 24.1412H71.4144V22.5297C71.1255 23.1137 70.6731 23.5994 70.1132 23.9264C69.5533 24.2535 68.9105 24.4076 68.2647 24.3696C66.3188 24.3696 64.8856 23.1783 64.8856 20.6039V13.2008H67.9342V20.1472C67.9342 21.399 68.4349 21.9871 69.5085 21.9871C69.7721 22.0022 70.0357 21.9591 70.2811 21.861C70.5265 21.7628 70.7478 21.6119 70.9295 21.4187C71.1111 21.2255 71.2489 20.9946 71.3332 20.7422C71.4174 20.4898 71.4462 20.222 71.4174 19.9572V13.2008H74.4439L74.4429 24.1412ZM60.9698 9.89478V13.1998H63.0419V15.4782H60.9678V20.6615C60.9678 21.4778 61.3394 21.8527 62.0444 21.8527C62.4064 21.865 62.7669 21.801 63.103 21.6648V24.0513C62.5488 24.2069 61.9757 24.2838 61.4004 24.2797C59.0349 24.2797 57.9173 23.1925 57.9173 20.9747V15.4792H56.6594V13.2008H57.9193V11.1517L60.9698 9.89478ZM45.7241 13.2008H48.7506V14.8315C49.0682 14.2414 49.5444 13.7537 50.1244 13.4243C50.7044 13.0949 51.3647 12.9372 52.0295 12.9694C53.9974 12.9694 55.3054 14.1637 55.3054 16.821V24.1574H52.2779V17.2807C52.2779 16.0096 51.7581 15.4378 50.6594 15.4378C50.3946 15.4177 50.1286 15.4574 49.8809 15.554C49.6331 15.6505 49.4098 15.8014 49.227 15.9959C49.0443 16.1903 48.9067 16.4234 48.8243 16.6781C48.7419 16.9328 48.7167 17.2029 48.7506 17.4686V24.1574H45.7271L45.7241 13.2008ZM36.8489 17.405H40.9149C40.8518 15.7944 40.1248 15.1043 38.925 15.1043C37.9796 15.1043 37.0983 15.6257 36.8489 17.405ZM39.0061 24.3696C35.8754 24.3696 33.7402 22.4882 33.7402 18.8468V18.6447C33.7402 14.9841 35.9986 12.9724 38.9019 12.9724C41.598 12.9724 43.8593 14.5011 43.8593 18.1203V19.4389H36.8078C36.934 21.4031 37.7532 22.1588 39.0692 22.1588C39.5153 22.1992 39.9611 22.0775 40.3263 21.8158C40.6914 21.5541 40.952 21.1695 41.0612 20.7312H43.8653C43.5258 22.8035 41.8473 24.3696 39.0061 24.3696ZM27.6432 24.3696C24.6387 24.3696 22.4594 22.4882 22.4594 18.7872V18.6407C22.4594 14.9356 24.7809 12.9684 27.6672 12.9684C30.1359 12.9684 32.1679 14.2394 32.4163 17.0988H29.512C29.3257 16.0339 28.7879 15.3418 27.7293 15.3418C26.4444 15.3418 25.5531 16.3683 25.5531 18.5194V18.8377C25.5531 21.0606 26.3402 22.0598 27.7563 22.0598C28.2704 22.0446 28.7596 21.833 29.1249 21.4678C29.4902 21.1026 29.7044 20.6111 29.7243 20.0926H32.4834C32.4579 20.6978 32.3109 21.2914 32.0514 21.8376C31.7919 22.3837 31.4251 22.8711 30.9735 23.2701C30.5218 23.6691 29.9946 23.9715 29.4237 24.1589C28.8528 24.3463 28.2501 24.4149 27.6522 24.3605L27.6432 24.3696ZM16.3774 24.3696C13.3729 24.3696 11.1937 22.4882 11.1937 18.7872V18.6407C11.1776 14.9417 13.4971 12.9684 16.3774 12.9684C18.8461 12.9684 20.8781 14.2394 21.1265 17.0988H18.2271C18.0409 16.0339 17.5031 15.3418 16.4445 15.3418C15.1596 15.3418 14.2682 16.3683 14.2682 18.5194V18.8377C14.2682 21.0606 15.0554 22.0598 16.4715 22.0598C16.9856 22.0446 17.4747 21.833 17.8401 21.4678C18.2054 21.1026 18.4196 20.6111 18.4395 20.0926H21.1986C21.1731 20.6978 21.0261 21.2914 20.7666 21.8376C20.507 22.3837 20.1403 22.8711 19.6887 23.2701C19.237 23.6691 18.7097 23.9715 18.1389 24.1589C17.568 24.3463 16.9653 24.4149 16.3674 24.3605L16.3774 24.3696ZM6.46863 20.4998V19.454H5.26684C3.77262 19.454 3.00447 19.8734 3.00447 20.8554V20.9565C3.00447 21.7092 3.45815 22.2276 4.47567 22.2276C4.72144 22.255 4.97017 22.2309 5.2063 22.1569C5.44243 22.0828 5.66087 21.9604 5.84795 21.7973C6.03502 21.6341 6.18671 21.4338 6.29351 21.2088C6.40031 20.9838 6.45993 20.739 6.46863 20.4897V20.4998ZM3.56431 24.3696C1.61841 24.3696 0 23.3653 0 21.1515V21.0242C0 18.3265 2.32146 17.4464 5.12063 17.4464H6.46863V16.925C6.46863 15.8348 5.99293 15.168 4.87226 15.168C4.67121 15.1472 4.46806 15.1679 4.27521 15.2289C4.08237 15.2899 3.90388 15.39 3.75064 15.5229C3.5974 15.6559 3.47263 15.8189 3.38394 16.0022C3.29525 16.1854 3.24451 16.3849 3.23482 16.5886H0.330492C0.538802 14.1637 2.44664 12.9694 5.01647 12.9694C7.5863 12.9694 9.49514 14.101 9.49514 16.821V24.1574H6.53173V22.8863C6.20091 23.3654 5.75561 23.7525 5.23707 24.0118C4.71853 24.2711 4.14353 24.3941 3.56531 24.3696H3.56431Z" fill="black"/>
  <path d="M54.7886 6.98682L60.1966 4.95595L54.7886 2.82403V0L64.0574 3.76571V6.10981L54.7886 9.89472V6.98682Z" fill="black"/>
</svg>
```

---

#### Wordmark — Black Text | Purple GT (light backgrounds, default full-colour)

```svg
<svg width="94" height="25" viewBox="0 0 94 25" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M86.9926 17.405H91.0556C90.9955 15.7944 90.2684 15.1043 89.0646 15.1043C88.1192 15.1043 87.2409 15.6257 86.9926 17.405ZM89.1498 24.3696C86.0191 24.3696 83.8839 22.4882 83.8839 18.8468V18.6447C83.8839 14.9841 86.1423 12.9724 89.0456 12.9724C91.7416 12.9724 94 14.5011 94 18.1203V19.4389H86.9515C87.0747 21.4031 87.8959 22.1588 89.2099 22.1588C89.6555 22.2 90.1009 22.0791 90.466 21.8181C90.8311 21.557 91.0917 21.173 91.2008 20.7352H94.005C93.6845 22.8035 91.99 24.3696 89.1498 24.3696ZM76.6461 13.2008H79.6827V15.2094C79.9179 14.5414 80.3632 13.9694 80.9506 13.5804C81.5381 13.1915 82.2355 13.0071 82.9365 13.0553V16.0672C80.8865 16.0672 79.6827 16.7028 79.6827 18.5134V24.1564H76.6552L76.6461 13.2008ZM74.4429 24.1412H71.4144V22.5297C71.1255 23.1137 70.6731 23.5994 70.1132 23.9264C69.5533 24.2535 68.9105 24.4076 68.2647 24.3696C66.3188 24.3696 64.8856 23.1783 64.8856 20.6039V13.2008H67.9342V20.1472C67.9342 21.399 68.4349 21.9871 69.5085 21.9871C69.7721 22.0022 70.0357 21.9591 70.2811 21.861C70.5265 21.7628 70.7478 21.6119 70.9295 21.4187C71.1111 21.2255 71.2489 20.9946 71.3332 20.7422C71.4174 20.4898 71.4462 20.222 71.4174 19.9572V13.2008H74.4439L74.4429 24.1412ZM60.9698 9.89478V13.1998H63.0419V15.4782H60.9678V20.6615C60.9678 21.4778 61.3394 21.8527 62.0444 21.8527C62.4064 21.865 62.7669 21.801 63.103 21.6648V24.0513C62.5488 24.2069 61.9757 24.2838 61.4004 24.2797C59.0349 24.2797 57.9173 23.1925 57.9173 20.9747V15.4792H56.6594V13.2008H57.9193V11.1517L60.9698 9.89478ZM45.7241 13.2008H48.7506V14.8315C49.0682 14.2414 49.5444 13.7537 50.1244 13.4243C50.7044 13.0949 51.3647 12.9372 52.0295 12.9694C53.9974 12.9694 55.3054 14.1637 55.3054 16.821V24.1574H52.2779V17.2807C52.2779 16.0096 51.7581 15.4378 50.6594 15.4378C50.3946 15.4177 50.1286 15.4574 49.8809 15.554C49.6331 15.6505 49.4098 15.8014 49.227 15.9959C49.0443 16.1903 48.9067 16.4234 48.8243 16.6781C48.7419 16.9328 48.7167 17.2029 48.7506 17.4686V24.1574H45.7271L45.7241 13.2008ZM36.8489 17.405H40.9149C40.8518 15.7944 40.1248 15.1043 38.925 15.1043C37.9796 15.1043 37.0983 15.6257 36.8489 17.405ZM39.0061 24.3696C35.8754 24.3696 33.7402 22.4882 33.7402 18.8468V18.6447C33.7402 14.9841 35.9986 12.9724 38.9019 12.9724C41.598 12.9724 43.8593 14.5011 43.8593 18.1203V19.4389H36.8078C36.934 21.4031 37.7532 22.1588 39.0692 22.1588C39.5153 22.1992 39.9611 22.0775 40.3263 21.8158C40.6914 21.5541 40.952 21.1695 41.0612 20.7312H43.8653C43.5258 22.8035 41.8473 24.3696 39.0061 24.3696ZM27.6432 24.3696C24.6387 24.3696 22.4594 22.4882 22.4594 18.7872V18.6407C22.4594 14.9356 24.7809 12.9684 27.6672 12.9684C30.1359 12.9684 32.1679 14.2394 32.4163 17.0988H29.512C29.3257 16.0339 28.7879 15.3418 27.7293 15.3418C26.4444 15.3418 25.5531 16.3683 25.5531 18.5194V18.8377C25.5531 21.0606 26.3402 22.0598 27.7563 22.0598C28.2704 22.0446 28.7596 21.833 29.1249 21.4678C29.4902 21.1026 29.7044 20.6111 29.7243 20.0926H32.4834C32.4579 20.6978 32.3109 21.2914 32.0514 21.8376C31.7919 22.3837 31.4251 22.8711 30.9735 23.2701C30.5218 23.6691 29.9946 23.9715 29.4237 24.1589C28.8528 24.3463 28.2501 24.4149 27.6522 24.3605L27.6432 24.3696ZM16.3774 24.3696C13.3729 24.3696 11.1937 22.4882 11.1937 18.7872V18.6407C11.1776 14.9417 13.4971 12.9684 16.3774 12.9684C18.8461 12.9684 20.8781 14.2394 21.1265 17.0988H18.2271C18.0409 16.0339 17.5031 15.3418 16.4445 15.3418C15.1596 15.3418 14.2682 16.3683 14.2682 18.5194V18.8377C14.2682 21.0606 15.0554 22.0598 16.4715 22.0598C16.9856 22.0446 17.4747 21.833 17.8401 21.4678C18.2054 21.1026 18.4196 20.6111 18.4395 20.0926H21.1986C21.1731 20.6978 21.0261 21.2914 20.7666 21.8376C20.507 22.3837 20.1403 22.8711 19.6887 23.2701C19.237 23.6691 18.7097 23.9715 18.1389 24.1589C17.568 24.3463 16.9653 24.4149 16.3674 24.3605L16.3774 24.3696ZM6.46863 20.4998V19.454H5.26684C3.77262 19.454 3.00447 19.8734 3.00447 20.8554V20.9565C3.00447 21.7092 3.45815 22.2276 4.47567 22.2276C4.72144 22.255 4.97017 22.2309 5.2063 22.1569C5.44243 22.0828 5.66087 21.9604 5.84795 21.7973C6.03502 21.6341 6.18671 21.4338 6.29351 21.2088C6.40031 20.9838 6.45993 20.739 6.46863 20.4897V20.4998ZM3.56431 24.3696C1.61841 24.3696 0 23.3653 0 21.1515V21.0242C0 18.3265 2.32146 17.4464 5.12063 17.4464H6.46863V16.925C6.46863 15.8348 5.99293 15.168 4.87226 15.168C4.67121 15.1472 4.46806 15.1679 4.27521 15.2289C4.08237 15.2899 3.90388 15.39 3.75064 15.5229C3.5974 15.6559 3.47263 15.8189 3.38394 16.0022C3.29525 16.1854 3.24451 16.3849 3.23482 16.5886H0.330492C0.538802 14.1637 2.44664 12.9694 5.01647 12.9694C7.5863 12.9694 9.49514 14.101 9.49514 16.821V24.1574H6.53173V22.8863C6.20091 23.3654 5.75561 23.7525 5.23707 24.0118C4.71853 24.2711 4.14353 24.3941 3.56531 24.3696H3.56431Z" fill="black"/>
  <path d="M54.7886 6.98682L60.1966 4.95595L54.7886 2.82403V0L64.0574 3.76571V6.10981L54.7886 9.89472V6.98682Z" fill="#A100FF"/>
</svg>
```

---

#### Wordmark — White (monochrome, dark/brand/gradient backgrounds)

Plain — both the wordmark text and its Greater Than accent are white.

```svg
<svg width="94" height="25" viewBox="0 0 94 25" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M86.9926 17.405H91.0556C90.9955 15.7944 90.2684 15.1043 89.0646 15.1043C88.1192 15.1043 87.2409 15.6257 86.9926 17.405ZM89.1498 24.3696C86.0191 24.3696 83.8839 22.4882 83.8839 18.8468V18.6447C83.8839 14.9841 86.1423 12.9724 89.0456 12.9724C91.7416 12.9724 94 14.5011 94 18.1203V19.4389H86.9515C87.0747 21.4031 87.8959 22.1588 89.2099 22.1588C89.6555 22.2 90.1009 22.0791 90.466 21.8181C90.8311 21.557 91.0917 21.173 91.2008 20.7352H94.005C93.6845 22.8035 91.99 24.3696 89.1498 24.3696ZM76.6461 13.2008H79.6827V15.2094C79.9179 14.5414 80.3632 13.9694 80.9506 13.5804C81.5381 13.1915 82.2355 13.0071 82.9365 13.0553V16.0672C80.8865 16.0672 79.6827 16.7028 79.6827 18.5134V24.1564H76.6552L76.6461 13.2008ZM74.4429 24.1412H71.4144V22.5297C71.1255 23.1137 70.6731 23.5994 70.1132 23.9264C69.5533 24.2535 68.9105 24.4076 68.2647 24.3696C66.3188 24.3696 64.8856 23.1783 64.8856 20.6039V13.2008H67.9342V20.1472C67.9342 21.399 68.4349 21.9871 69.5085 21.9871C69.7721 22.0022 70.0357 21.9591 70.2811 21.861C70.5265 21.7628 70.7478 21.6119 70.9295 21.4187C71.1111 21.2255 71.2489 20.9946 71.3332 20.7422C71.4174 20.4898 71.4462 20.222 71.4174 19.9572V13.2008H74.4439L74.4429 24.1412ZM60.9698 9.89478V13.1998H63.0419V15.4782H60.9678V20.6615C60.9678 21.4778 61.3394 21.8527 62.0444 21.8527C62.4064 21.865 62.7669 21.801 63.103 21.6648V24.0513C62.5488 24.2069 61.9757 24.2838 61.4004 24.2797C59.0349 24.2797 57.9173 23.1925 57.9173 20.9747V15.4792H56.6594V13.2008H57.9193V11.1517L60.9698 9.89478ZM45.7241 13.2008H48.7506V14.8315C49.0682 14.2414 49.5444 13.7537 50.1244 13.4243C50.7044 13.0949 51.3647 12.9372 52.0295 12.9694C53.9974 12.9694 55.3054 14.1637 55.3054 16.821V24.1574H52.2779V17.2807C52.2779 16.0096 51.7581 15.4378 50.6594 15.4378C50.3946 15.4177 50.1286 15.4574 49.8809 15.554C49.6331 15.6505 49.4098 15.8014 49.227 15.9959C49.0443 16.1903 48.9067 16.4234 48.8243 16.6781C48.7419 16.9328 48.7167 17.2029 48.7506 17.4686V24.1574H45.7271L45.7241 13.2008ZM36.8489 17.405H40.9149C40.8518 15.7944 40.1248 15.1043 38.925 15.1043C37.9796 15.1043 37.0983 15.6257 36.8489 17.405ZM39.0061 24.3696C35.8754 24.3696 33.7402 22.4882 33.7402 18.8468V18.6447C33.7402 14.9841 35.9986 12.9724 38.9019 12.9724C41.598 12.9724 43.8593 14.5011 43.8593 18.1203V19.4389H36.8078C36.934 21.4031 37.7532 22.1588 39.0692 22.1588C39.5153 22.1992 39.9611 22.0775 40.3263 21.8158C40.6914 21.5541 40.952 21.1695 41.0612 20.7312H43.8653C43.5258 22.8035 41.8473 24.3696 39.0061 24.3696ZM27.6432 24.3696C24.6387 24.3696 22.4594 22.4882 22.4594 18.7872V18.6407C22.4594 14.9356 24.7809 12.9684 27.6672 12.9684C30.1359 12.9684 32.1679 14.2394 32.4163 17.0988H29.512C29.3257 16.0339 28.7879 15.3418 27.7293 15.3418C26.4444 15.3418 25.5531 16.3683 25.5531 18.5194V18.8377C25.5531 21.0606 26.3402 22.0598 27.7563 22.0598C28.2704 22.0446 28.7596 21.833 29.1249 21.4678C29.4902 21.1026 29.7044 20.6111 29.7243 20.0926H32.4834C32.4579 20.6978 32.3109 21.2914 32.0514 21.8376C31.7919 22.3837 31.4251 22.8711 30.9735 23.2701C30.5218 23.6691 29.9946 23.9715 29.4237 24.1589C28.8528 24.3463 28.2501 24.4149 27.6522 24.3605L27.6432 24.3696ZM16.3774 24.3696C13.3729 24.3696 11.1937 22.4882 11.1937 18.7872V18.6407C11.1776 14.9417 13.4971 12.9684 16.3774 12.9684C18.8461 12.9684 20.8781 14.2394 21.1265 17.0988H18.2271C18.0409 16.0339 17.5031 15.3418 16.4445 15.3418C15.1596 15.3418 14.2682 16.3683 14.2682 18.5194V18.8377C14.2682 21.0606 15.0554 22.0598 16.4715 22.0598C16.9856 22.0446 17.4747 21.833 17.8401 21.4678C18.2054 21.1026 18.4196 20.6111 18.4395 20.0926H21.1986C21.1731 20.6978 21.0261 21.2914 20.7666 21.8376C20.507 22.3837 20.1403 22.8711 19.6887 23.2701C19.237 23.6691 18.7097 23.9715 18.1389 24.1589C17.568 24.3463 16.9653 24.4149 16.3674 24.3605L16.3774 24.3696ZM6.46863 20.4998V19.454H5.26684C3.77262 19.454 3.00447 19.8734 3.00447 20.8554V20.9565C3.00447 21.7092 3.45815 22.2276 4.47567 22.2276C4.72144 22.255 4.97017 22.2309 5.2063 22.1569C5.44243 22.0828 5.66087 21.9604 5.84795 21.7973C6.03502 21.6341 6.18671 21.4338 6.29351 21.2088C6.40031 20.9838 6.45993 20.739 6.46863 20.4897V20.4998ZM3.56431 24.3696C1.61841 24.3696 0 23.3653 0 21.1515V21.0242C0 18.3265 2.32146 17.4464 5.12063 17.4464H6.46863V16.925C6.46863 15.8348 5.99293 15.168 4.87226 15.168C4.67121 15.1472 4.46806 15.1679 4.27521 15.2289C4.08237 15.2899 3.90388 15.39 3.75064 15.5229C3.5974 15.6559 3.47263 15.8189 3.38394 16.0022C3.29525 16.1854 3.24451 16.3849 3.23482 16.5886H0.330492C0.538802 14.1637 2.44664 12.9694 5.01647 12.9694C7.5863 12.9694 9.49514 14.101 9.49514 16.821V24.1574H6.53173V22.8863C6.20091 23.3654 5.75561 23.7525 5.23707 24.0118C4.71853 24.2711 4.14353 24.3941 3.56531 24.3696H3.56431Z" fill="white"/>
  <path d="M54.7886 6.98682L60.1966 4.95595L54.7886 2.82403V0L64.0574 3.76571V6.10981L54.7886 9.89472V6.98682Z" fill="white"/>
</svg>
```

---

#### Wordmark — White Text | Purple GT (plain neutral dark backgrounds, full-colour)

Same wordmark text as White above, but the Greater Than accent stays brand purple
instead of matching the white text — for when a touch of brand purple is wanted in
the accent on a plain neutral dark surface (black, `--color-neutral-500`). On brand
gradients, purple fills and photos use Wordmark — White.

```svg
<svg width="94" height="25" viewBox="0 0 94 25" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M86.9926 17.405H91.0556C90.9955 15.7944 90.2684 15.1043 89.0646 15.1043C88.1192 15.1043 87.2409 15.6257 86.9926 17.405ZM89.1498 24.3696C86.0191 24.3696 83.8839 22.4882 83.8839 18.8468V18.6447C83.8839 14.9841 86.1423 12.9724 89.0456 12.9724C91.7416 12.9724 94 14.5011 94 18.1203V19.4389H86.9515C87.0747 21.4031 87.8959 22.1588 89.2099 22.1588C89.6555 22.2 90.1009 22.0791 90.466 21.8181C90.8311 21.557 91.0917 21.173 91.2008 20.7352H94.005C93.6845 22.8035 91.99 24.3696 89.1498 24.3696ZM76.6461 13.2008H79.6827V15.2094C79.9179 14.5414 80.3632 13.9694 80.9506 13.5804C81.5381 13.1915 82.2355 13.0071 82.9365 13.0553V16.0672C80.8865 16.0672 79.6827 16.7028 79.6827 18.5134V24.1564H76.6552L76.6461 13.2008ZM74.4429 24.1412H71.4144V22.5297C71.1255 23.1137 70.6731 23.5994 70.1132 23.9264C69.5533 24.2535 68.9105 24.4076 68.2647 24.3696C66.3188 24.3696 64.8856 23.1783 64.8856 20.6039V13.2008H67.9342V20.1472C67.9342 21.399 68.4349 21.9871 69.5085 21.9871C69.7721 22.0022 70.0357 21.9591 70.2811 21.861C70.5265 21.7628 70.7478 21.6119 70.9295 21.4187C71.1111 21.2255 71.2489 20.9946 71.3332 20.7422C71.4174 20.4898 71.4462 20.222 71.4174 19.9572V13.2008H74.4439L74.4429 24.1412ZM60.9698 9.89478V13.1998H63.0419V15.4782H60.9678V20.6615C60.9678 21.4778 61.3394 21.8527 62.0444 21.8527C62.4064 21.865 62.7669 21.801 63.103 21.6648V24.0513C62.5488 24.2069 61.9757 24.2838 61.4004 24.2797C59.0349 24.2797 57.9173 23.1925 57.9173 20.9747V15.4792H56.6594V13.2008H57.9193V11.1517L60.9698 9.89478ZM45.7241 13.2008H48.7506V14.8315C49.0682 14.2414 49.5444 13.7537 50.1244 13.4243C50.7044 13.0949 51.3647 12.9372 52.0295 12.9694C53.9974 12.9694 55.3054 14.1637 55.3054 16.821V24.1574H52.2779V17.2807C52.2779 16.0096 51.7581 15.4378 50.6594 15.4378C50.3946 15.4177 50.1286 15.4574 49.8809 15.554C49.6331 15.6505 49.4098 15.8014 49.227 15.9959C49.0443 16.1903 48.9067 16.4234 48.8243 16.6781C48.7419 16.9328 48.7167 17.2029 48.7506 17.4686V24.1574H45.7271L45.7241 13.2008ZM36.8489 17.405H40.9149C40.8518 15.7944 40.1248 15.1043 38.925 15.1043C37.9796 15.1043 37.0983 15.6257 36.8489 17.405ZM39.0061 24.3696C35.8754 24.3696 33.7402 22.4882 33.7402 18.8468V18.6447C33.7402 14.9841 35.9986 12.9724 38.9019 12.9724C41.598 12.9724 43.8593 14.5011 43.8593 18.1203V19.4389H36.8078C36.934 21.4031 37.7532 22.1588 39.0692 22.1588C39.5153 22.1992 39.9611 22.0775 40.3263 21.8158C40.6914 21.5541 40.952 21.1695 41.0612 20.7312H43.8653C43.5258 22.8035 41.8473 24.3696 39.0061 24.3696ZM27.6432 24.3696C24.6387 24.3696 22.4594 22.4882 22.4594 18.7872V18.6407C22.4594 14.9356 24.7809 12.9684 27.6672 12.9684C30.1359 12.9684 32.1679 14.2394 32.4163 17.0988H29.512C29.3257 16.0339 28.7879 15.3418 27.7293 15.3418C26.4444 15.3418 25.5531 16.3683 25.5531 18.5194V18.8377C25.5531 21.0606 26.3402 22.0598 27.7563 22.0598C28.2704 22.0446 28.7596 21.833 29.1249 21.4678C29.4902 21.1026 29.7044 20.6111 29.7243 20.0926H32.4834C32.4579 20.6978 32.3109 21.2914 32.0514 21.8376C31.7919 22.3837 31.4251 22.8711 30.9735 23.2701C30.5218 23.6691 29.9946 23.9715 29.4237 24.1589C28.8528 24.3463 28.2501 24.4149 27.6522 24.3605L27.6432 24.3696ZM16.3774 24.3696C13.3729 24.3696 11.1937 22.4882 11.1937 18.7872V18.6407C11.1776 14.9417 13.4971 12.9684 16.3774 12.9684C18.8461 12.9684 20.8781 14.2394 21.1265 17.0988H18.2271C18.0409 16.0339 17.5031 15.3418 16.4445 15.3418C15.1596 15.3418 14.2682 16.3683 14.2682 18.5194V18.8377C14.2682 21.0606 15.0554 22.0598 16.4715 22.0598C16.9856 22.0446 17.4747 21.833 17.8401 21.4678C18.2054 21.1026 18.4196 20.6111 18.4395 20.0926H21.1986C21.1731 20.6978 21.0261 21.2914 20.7666 21.8376C20.507 22.3837 20.1403 22.8711 19.6887 23.2701C19.237 23.6691 18.7097 23.9715 18.1389 24.1589C17.568 24.3463 16.9653 24.4149 16.3674 24.3605L16.3774 24.3696ZM6.46863 20.4998V19.454H5.26684C3.77262 19.454 3.00447 19.8734 3.00447 20.8554V20.9565C3.00447 21.7092 3.45815 22.2276 4.47567 22.2276C4.72144 22.255 4.97017 22.2309 5.2063 22.1569C5.44243 22.0828 5.66087 21.9604 5.84795 21.7973C6.03502 21.6341 6.18671 21.4338 6.29351 21.2088C6.40031 20.9838 6.45993 20.739 6.46863 20.4897V20.4998ZM3.56431 24.3696C1.61841 24.3696 0 23.3653 0 21.1515V21.0242C0 18.3265 2.32146 17.4464 5.12063 17.4464H6.46863V16.925C6.46863 15.8348 5.99293 15.168 4.87226 15.168C4.67121 15.1472 4.46806 15.1679 4.27521 15.2289C4.08237 15.2899 3.90388 15.39 3.75064 15.5229C3.5974 15.6559 3.47263 15.8189 3.38394 16.0022C3.29525 16.1854 3.24451 16.3849 3.23482 16.5886H0.330492C0.538802 14.1637 2.44664 12.9694 5.01647 12.9694C7.5863 12.9694 9.49514 14.101 9.49514 16.821V24.1574H6.53173V22.8863C6.20091 23.3654 5.75561 23.7525 5.23707 24.0118C4.71853 24.2711 4.14353 24.3941 3.56531 24.3696H3.56431Z" fill="white"/>
  <path d="M54.7886 6.98682L60.1966 4.95595L54.7886 2.82403V0L64.0574 3.76571V6.10981L54.7886 9.89472V6.98682Z" fill="#A100FF"/>
</svg>
```

---

### Which asset to use

| Background | Mark | Wordmark |
|---|---|---|
| White / `--color-neutral-100` (default, full colour) | Mark — Purple | Wordmark — Black Text \| Purple GT |
| White / `--color-neutral-100` (monochrome / single-colour contexts) | Mark — Black | Wordmark — Black |
| Plain neutral dark — black or `--color-neutral-500` (full colour) | Mark — Purple (or White) | Wordmark — White Text \| Purple GT |
| Plain neutral dark — black or `--color-neutral-500` (monochrome) | Mark — White | Wordmark — White |
| Brand gradient, purple fill, or photo | Mark — White | Wordmark — White |

> **Library exception — purple mark on neutral dark.** The library used to say "white mark
> on any dark surface". It now follows the kit: on a plain neutral dark surface (black,
> `--color-neutral-500` `#202020`) the purple mark is allowed — the kit's
> `lockup-mode="inverse-brand"` (white title, purple mark), which `<ads-header variant="dark">`
> uses by default. On brand gradients, purple fills and photos the mark is white
> (`lockup-mode="inverse-contrast"`) — including a dark photo, even though the kit's header
> comments suggest `inverse-brand` there.

### Logo sizing

| Context | Width | Height |
|---|---|---|
| Mark in navigation (header, product lockup) | `28px` (`--product-lockup-logo-width-rested`) | `31px` (`--product-lockup-logo-height-rested`) |
| Mark natural size (`<ads-logo>` default) | `36px` | `40px` |
| Mark minimum size at rest | `27px` | `30px` — never smaller |
| Wordmark natural size — non-UI materials only | `94px` | `25px` |

The product lockup shrinks the mark to 18×20px (`--product-lockup-logo-width-hover` /
`-height-hover`) while it's hovered or focused. That's the kit's hover animation, not a
resting size, so the minimum above still holds.

### Logo rules

| ✅ DO | ❌ DON'T |
|---|---|
| Use the official SVG paths above exactly as provided | Redraw, trace, or approximate the mark in any way |
| Use a Purple or Black mark/wordmark on light backgrounds | Use the purple mark on a brand gradient, purple fill or photo |
| Use the Purple mark (`inverse-brand`) or a White mark on a plain neutral dark surface (black, `--color-neutral-500`) | Use a black mark or black-text wordmark on any dark surface |
| Use a White mark/wordmark on brand gradients, purple fills and photos (`inverse-contrast`) | Use a Purple-accent wordmark on a gradient, purple fill or photo |
| Use Black (mark or wordmark) only when colour is unavailable, or White/Purple fail contrast | Use Black on a dark surface — it's invisible there |
| Keep the Greater Than accent Purple ("... \| Purple GT") for the default full-colour wordmark; use the plain colour-matched accent only for monochrome contexts | Mix a Purple accent into an otherwise monochrome (Black or White) design system |
| Maintain the native `width`/`height` proportions | Distort or non-uniformly scale the logo |
| Keep `aria-label="Accenture"` on the logo container | Leave the logo without an accessible label |

---

## 10. Grid & Layout

### Breakpoints

Four tiers, mirroring the Figma "Breakpoints" collection and `spec-tokens.css`
exactly. The grid never goes above **12 columns**.

> **Changed in v3.3.** Earlier versions of this library documented five tiers (an extra
> X-Large at 1440px with 16 columns, and `-1xl` grid tokens). Neither exists in ADS —
> use the four tiers below.

| Name | Min width | Max width | Use for |
|---|---|---|---|
| Small (mobile) | `320px` | `719px` | Single column, stacked layouts |
| Medium (tablet) | `720px` | `1279px` | 2-column layouts, side-by-side components |
| Large (desktop, fluid) | `1280px` | `1919px` | Full multi-column layout |
| X-Large (fixed) | `1920px` | — | Extra wide displays — still 12 columns; only the margins grow |

### Column grid

Two sets of tokens, both in `spec-tokens.css`:

- **Responsive** — `--columns`, `--gutters`, `--margins`, `--padding`, `--padding-lr`,
  `--min-width`, `--max-width`. They change value at each breakpoint via `@media`, so
  a layout that reads them adapts automatically. Use these by default.
  (`--padding-lr` is an alias of `--padding`.)
- **Per tier** — the same properties with a `-sm` / `-md` / `-lg` / `-xl` suffix. They
  hold one tier's value at every width. Use them only when a layout must pin a
  specific tier's value.

| Breakpoint | Columns | Gutters | Margins | Padding LR |
|---|---|---|---|---|
| Small | `--columns-sm` = 4 | `--gutters-sm` = 16px | `--margins-sm` = 16px | `--padding-lr-sm` = 16px |
| Medium | `--columns-md` = 6 | `--gutters-md` = 16px | `--margins-md` = 24px | `--padding-lr-md` = 24px |
| Large | `--columns-lg` = 12 | `--gutters-lg` = 24px | `--margins-lg` = 40px | `--padding-lr-lg` = 40px |
| X-Large | `--columns-xl` = 12 | `--gutters-xl` = 24px | `--margins-xl` = 80px | `--padding-lr-xl` = 40px |

Margins step 16 → 24 → 40 → 80. Padding LR plateaus at 40 from Large onward: margins
give outer breathing room on wide displays, while padding is a content inset that
doesn't need to keep growing.

### Page container

> **Changed in v3.3.2.** Earlier versions said the page container is always fluid with
> no max-width, while also recommending a 1280px Fixed-wide layout for marketing pages.
> The ADS Hub resolves this: each page picks **one grid type** (below), the page
> container caps at that type's width, and the header, subheader and footer take the
> same `layout` value so their content lines up with the page.

| Property | Value |
|---|---|
| Max width | The page's grid type: `--container-fixed-wide-max-width` (1280px, default), or `--container-fluid-max-width` (no practical cap) for Fluid. Centred with `margin-inline: auto`. The cap includes the side padding |
| Horizontal padding | `--container-fluid-margin` — 16 / 24 / 40 / 80px, switching at 720 / 1280 / 1920px (the `--margins` scale) |
| Bars | Same `layout` value on `<ads-header>`, `<ads-subheader>` and `<ads-footer>` — see Line up the bars below |
| Fixed nav offset | Top padding equal to the header height in use — 72px for the MD default; see `header`. Not needed for the default sticky header |

```css
/* Fixed-wide page (the default). For a Fluid page use --container-fluid-max-width. */
.container {
  box-sizing: border-box;                              /* the cap includes the padding */
  max-width: var(--container-fixed-wide-max-width);
  margin-inline: auto;
  padding-inline: var(--container-fluid-margin);
}
```

Paragraph readability is separate from the container: blocks of body copy (paragraph,
UI text) still cap their own width — see the words-per-line rule in §2 Typography — so
a line of text never stretches across a wide container.

### Full-bleed elements

A different axis from the page container above: a *structural or decorative* layer —
a background image, a colored band, a divider/border — can stretch edge-to-edge across
the viewport even while the page's actual content (a heading, a set of tab labels)
stays inset at the normal content edge. This isn't about how wide the content area is;
it's about letting backgrounds and borders visually escape it while what people read or
click stays exactly where it would be otherwise.

**Mechanism:** give the full-bleed element a negative left/right margin equal to its
container's horizontal padding (`--container-fluid-margin` for the page container
above), then re-add that same amount back as the element's own padding, so its inner
content lands back at the normal content edge — only the background/border bleeds, not
what's inside it.

```css
.full-bleed {
  margin-inline: calc(var(--container-fluid-margin) * -1);
  padding-inline: var(--container-fluid-margin);
}
```

Use it for a gradient hero band or a divider line that should run edge to edge while
the heading, copy or tab labels inside stay at the normal content edge. On a capped
(Fixed-wide) container, this only bleeds to the container's edge; to reach the
viewport edge, place the band outside the container and put a `.container` inside it.

**Gotcha:** a negative-margin child can inflate its grid/flex container's own intrinsic
size, causing page-wide horizontal overflow (the container measures the child's
max-content width *including* the bled-out margin, not just its visible content). Set
`min-width: 0` on the containing grid/flex item to override its default
`min-width: auto`.

| ✅ DO | ❌ DON'T |
|---|---|
| Bleed backgrounds/borders to the viewport edge via matched negative-margin + padding | Let a full-bleed element's negative margin inflate its parent's layout width — pair it with `min-width: 0` on the containing grid/flex item |
| Keep text/interactive content at the normal content edge even when its background bleeds | Let paragraph text or tab labels stretch edge-to-edge just because the background behind them does |

### Fixed vs. flexible layouts

Every product makes one layout decision beyond the column grid: does the content stop
at a maximum width, or stretch to fill the viewport? Make it per product, not per page
— pick one and apply it consistently across an app.

| | Fixed | Flexible |
|---|---|---|
| Max-width | Capped, centred on wide viewports | None — stretches to fill the viewport |
| Line length | Predictable at every screen size | Can grow very wide on ultra-wide monitors — cap text blocks individually |
| Real estate | Leaves visible margin on large screens | Uses all available width — more rows, columns, or panels visible without scrolling |
| Best fit | Marketing pages, long-form content, forms, settings | Dashboards, tables, kanban/board views, multi-pane productivity tools |

Choose **Flexible** (Fluid) when users need to see as many rows, fields, or panels as
possible without scrolling — an admin console or ops dashboard. Choose **Fixed** when
line length and visual calm matter more than density — a marketing page or a long-form
article.

### Choosing a grid type

| Grid type | Maximum width (margins included) | Use when | Bars' `layout` |
|---|---|---|---|
| Fixed-wide (default) | `--container-fixed-wide-max-width` = `1280px` | Content benefits from structure but doesn't need full width — most product screens and marketing pages | `fixed-wide` |
| Fixed-narrow | `--container-fixed-narrow-max-width` = `640px` | Long-form reading is the primary activity | `fixed-wide` — the 640px column sits centred under the bars |
| Fluid | `--container-fluid-max-width` (no practical cap) | Content expands horizontally with no natural maximum — dashboards, tables, kanban/board views | `fluid` |

Fixed-wide reuses `--min-width-lg`'s value (1280 — where the grid reaches its full
12-column state); Fixed-narrow reuses the ~640px readable-width figure from the Layout
rules table below.

### Line up the bars

`<ads-header>`, `<ads-subheader>` and `<ads-footer>` each take a `layout` attribute
(`"fluid"` | `"fixed-wide"`). It caps the bar's content row at the grid type's width and
sets its side padding to `--container-fluid-margin` — the same values as the page
container above — while the bar's background stays full-bleed. **Give all three the
same value as the page**, so the logo, the section content and the footer links share
one left edge.

```html
<ads-header layout="fixed-wide" …></ads-header>
<main><!-- .container capped at --container-fixed-wide-max-width --></main>
<ads-footer layout="fixed-wide" …></ads-footer>
```

Without `layout`, a bar keeps its original row: a 1920px cap with 40 / 24 / 16px
padding. That lines up with no grid type, so always set it.

### Gutter alignment: Wide, Narrow, and Condensed

A container makes one more alignment choice, separate from grid type above: does its
edge stay clear of the gutter, hang into it, or does the gutter itself collapse? Three
modes, adapted from Carbon Design System's gutter modes.

Note: this "Narrow" is unrelated to "Fixed-narrow" above — one is about a container's
edge/gutter behavior, the other its maximum width. Don't conflate the two.

| Mode | Token | Value | Rule |
|---|---|---|---|
| **Wide** (default) | `--gutter-mode-wide-hang` | `0px` | The container's edge stays clear of the gutter. Required for labeled form fields (inputs, dropdowns) — hanging a labeled field into the gutter risks misaligning the label from the field |
| **Narrow** | `--gutter-mode-narrow-hang` | `24px` | The container hangs into the gutter by that amount — matching this system's standard container padding (`--space-6`) — so its inner content lines up with copy outside it. Default choice whenever a card or panel's content should align with the page around it |
| **Condensed** | `--gutter-mode-condensed-gutter` | `4px` | The gutter itself collapses to a bare minimum instead of a container hanging into it. Use for dense dashboard/panel layouts where components should sit almost flush |

Unlike `--columns-*`/`--margins-*`/`--gutters-*` above, none of these vary by breakpoint
— a container's own padding is a fixed system convention regardless of viewport, so the
hang amount that cancels it out has to stay fixed too, or the alignment trick would only
cancel out correctly at one breakpoint. Wide and Narrow are a pure CSS trick built on
existing padding, not a new layout primitive — pull the container's outer edge left by
`--gutter-mode-narrow-hang`, and the container's own `--space-6` padding cancels the
offset so the inner content lands back where unindented copy would sit:

```css
/* Wide (default) — no adjustment, padding alone insets the content */
.card--wide { margin-left: calc(var(--gutter-mode-wide-hang) * -1); padding: var(--space-6); }

/* Narrow — hang left by the token, which matches the padding amount, so
   the two cancel out and the inner text re-aligns with outside copy.
   The tokens are px lengths: negate with * -1, never * -1px. */
.card--narrow { margin-left: calc(var(--gutter-mode-narrow-hang) * -1); padding: var(--space-6); }
```

### Nested grids: CSS Grid + subgrid

A dashboard widget wrapped in its own container shouldn't have to redeclare the page
grid's columns — it should inherit them, so it stays aligned to the outer grid no
matter how deeply it's nested. Recommended approach, adapted from Carbon Design
System: build every grid with native CSS Grid, and give any grid nested inside another
grid `grid-template-columns: subgrid` instead of redeclaring its own column count.

- **Subgrid inherits column lines, not just a count** — a nested grid using `subgrid`
  locks onto the exact same column boundaries as its parent, so widgets inside it align
  to the page grid pixel-for-pixel, even through wrapper divs, padding, or extra
  nesting.
- **A subgrid can still set its own gap** — nesting doesn't force the same gutter mode
  everywhere. A subgrid can declare Condensed (`--gutter-mode-condensed-gutter`) for a
  dense panel while the rest of the page stays Wide or Narrow, without breaking column
  alignment.
- **Browser support** — subgrid ships in every evergreen browser today (Chrome/Edge
  117+, Firefox 71+, Safari 16+). If a product still has to support an engine without
  it, fall back to redeclaring the same column count and gap manually rather than
  leaving the nested grid unaligned.

```css
/* Outer page grid */
.page-grid {
  display: grid;
  grid-template-columns: repeat(var(--columns-lg), 1fr);
  gap: var(--gutters-lg);   /* px length — use directly */
}

/* A dashboard panel nested inside one cell of the page grid — spans
   every column and inherits their exact positions via subgrid */
.dashboard-panel {
  grid-column: 1 / -1;
  display: grid;
  grid-template-columns: subgrid;
}

/* The panel can still opt into its own gutter mode independently */
.dashboard-panel--condensed {
  gap: var(--gutter-mode-condensed-gutter);
}
```

### Section heading layout

Page and content section headings always stack vertically — headline above body text, full block width. This is not a two-column split.

```html
<!-- ✅ Correct — headline above, body text below -->
<div class="section-header">
  <h2>What we do</h2>
  <p>Supporting copy goes here, below the heading.</p>
</div>
```

```css
/* ✅ Correct — default block flow, no flex needed */
.section-header { }
.section-header h2 { margin-bottom: var(--space-4); }
```

> ❌ **Never use `display: flex` with `justify-content: space-between` on a section heading container.** This places the headline and body text side-by-side — a newspaper-column split that is not an ADS layout pattern.
> ```css
> /* ❌ Wrong */
> .section-header { display: flex; align-items: flex-end; justify-content: space-between; gap: var(--space-8); }
> ```

---

### Hero section sizing

A hero section must have enough vertical padding to feel like a visual centrepiece, not a banner.

| Context | Padding | Token |
|---|---|---|
| Minimum (compact hero, dashboard sub-page) | `80px` top/bottom | `var(--space-20)` |
| Standard (page-level hero with headline + body + CTAs) | `120px` top/bottom | `calc(var(--space-20) * 1.5)` or `120px` |
| Large (campaign, full-bleed brand moment) | `160px` top/bottom | `calc(var(--space-20) * 2)` |
| Any hero below 1280px (tablet and mobile) | `80px` top/bottom | `var(--space-20)` |

> **The standard page hero uses 120px top/bottom padding** from 1280px up. `--space-20` (80px) is the minimum for a compact hero — on desktop a full page-level hero with headline, body copy and CTAs reads as a banner at 80px. Below 1280px the headline drops to its mobile size (§2), so every hero uses 80px there; 120px would push the content below the fold on a phone.

```css
.hero { padding-block: var(--space-20); }                    /* below 1280px */
@media (min-width: 1280px) {
  .hero { padding-block: calc(var(--space-20) * 1.5); }      /* 120px standard hero */
}
```

---

### Layout rules

| ✅ DO | ❌ DON'T |
|---|---|
| Snap content to the column grid | Place elements at arbitrary horizontal positions |
| Only if the header is `position: fixed`: add top padding equal to the header height (72px for MD default) to clear it. The default sticky header needs none | Let content sit behind a fixed nav, hardcode 64px, or add the offset under a sticky header |
| Pick one grid type per product and cap the page container at its width (Fixed-wide by default) | Mix grid types between pages of the same product, or invent a max-width that isn't a `--container-*` token |
| Set the same `layout` on `<ads-header>`, `<ads-subheader>` and `<ads-footer>` as the page | Leave `layout` off the bars — their 1920px default row lines up with no grid type |
| Cap individual paragraph/UI Text blocks at a readable width (~640px, 40–75 characters) | Let a fluid container also stretch body-copy lines edge-to-edge |
| Stack to single column at the Small breakpoint (below `720px`) | Use horizontal layouts below `720px` |

---

## 11. Iconography

### Icon sizes

| Size | Value | Token (width / height) | Use for |
|---|---|---|---|
| XS | `16px` | `--global-icon-width-xs` / `--global-icon-height-xs` | Inline text icons, badge icons, status dots |
| SM | `20px` | `--global-icon-width-sm` / `--global-icon-height-sm` | Table rows, compact UI, inside tags, chip icons |
| MD | `24px` | `--global-icon-width-md` / `--global-icon-height-md` | Default — buttons, inputs, nav, cards |
| LG | `32px` | `--global-icon-width-lg` / `--global-icon-height-lg` | Standalone icons, feature callouts |
| XL | `40px` | `--global-icon-width-xl` / `--global-icon-height-xl` | Empty states, hero callouts (`icons`) |

A `--global-icon-size-*` token doesn't exist. For a Material Symbols font icon, set
`font-size` to the width token (`font-size: var(--global-icon-width-md)`); for an SVG,
set `width` and `height` to the pair.

### Icon rules

| ✅ DO | ❌ DON'T |
|---|---|
| Use `24px` (MD) as the default icon size | Use arbitrary sizes outside the scale |
| Use `20px` (SM) for icons inside table rows and compact components | Scale icons with `em` units |
| Use `currentColor` so icons inherit token colour from their parent | Hard-code a colour inside the SVG |
| Space icon from label text with `--space-2` (8px) | Use `--space-1` or `--space-3` for icon-label gap |
| Use filled icons for active/selected states | Mix filled and outline icons within the same context |
| Scale icon to match button size: SM button → 16px icon · MD button → 20px icon · LG button → 24px icon (`--button-general-icon-*` tokens) | Use the same icon size regardless of button size |

---

## 12. Accessibility

ADS targets **WCAG 2.2 Level AA** compliance on all components.

### Contrast requirements

| Pair | Minimum ratio | Token combination |
|---|---|---|
| Body text on white | 4.5:1 | `--color-neutral-500` on `--color-white` ✅ 16.3:1 |
| Body text on neutral-100 | 4.5:1 | `--color-neutral-500` on `--color-neutral-100` ✅ 14.4:1 |
| White text on brand-300 | 4.5:1 | `--color-white` on `--color-brand-300` ✅ 5.3:1 |
| White text on brand-400 | 4.5:1 | `--color-white` on `--color-brand-400` ✅ 8.3:1 |
| White text on brand-500 | 4.5:1 | `--color-white` on `--color-brand-500` ✅ 13.9:1 |
| Placeholder on white | 4.5:1 — placeholder is text | `--form-input-text-color-rested` (`--color-neutral-400`, as the kit fields use) on `--color-white` ✅ 7.5:1. Never `--color-neutral-300` (3.9:1) |

### Text on dark/gradient backgrounds — safe pairs only

| Background | Safe text colour | ❌ Never use as text |
|---|---|---|
| `--color-neutral-500` | `--color-white`, or `--color-brand-200` (7.7:1) | `--color-brand-300`, `-400`, `-500` |
| `--color-brand-300` (gradient mid) | `--color-white` | `--color-brand-100`, `--color-brand-200` |
| `--color-brand-400` | `--color-white` | `--color-brand-100`, `--color-brand-200` |
| `--color-brand-500` | `--color-white` | `--color-brand-100`, `--color-brand-200` |
| Gradient presets (any preset) | `--color-white` | `--color-brand-100`, `--color-brand-200` |

### Touch targets

These are **hit areas** — the part that responds to a click or tap — not visual sizes.
A component can look smaller (an SM button, a 16px checkbox); grow its hit area with
padding or a pseudo-element instead of resizing it. Full rule: `accessibility` §5a.

| Element | Minimum hit area — everywhere | On touch screens |
|---|---|---|
| Button (all sizes) | `24×24px` | `44px` tall |
| Input | `24px` tall | `44px` tall |
| Icon-only button | `24×24px` | `44×44px` |
| Nav link | `24px` tall | `44px` tall |
| Checkbox / Radio | `24×24px` (box + label together) | `44×44px` |

### Keyboard & focus rules

| Rule | Detail |
|---|---|
| All interactive elements must be keyboard reachable | Use native HTML elements — `<button>`, `<a>`, `<input>` |
| Focus ring always visible, on `:focus-visible` | The ADS **Focus Block**: box-shadow, 2px inner `--focusblock-outline-inner-color` (white) + 4px outer `--focusblock-outline-outer-color-brand` (`--color-brand-300`). Kit components draw it themselves |
| Hand-built controls | Focus Block, or a 2px solid `--color-brand-300` outline with `outline-offset: 2px` |
| `outline: none` | Only where the box-shadow ring replaces it |
| Dark, purple or gradient surfaces | Outer ring white (`--global-border-color-inverse`) or `--focusblock-outline-outer-color-neutral`, so it reaches 3:1 |
| Full-width rows and table cells | May inset the ring (inset box-shadow, or `outline-offset: -2px`) so the container doesn't clip it — accordion headers, contained-list rows, table cells |
| Windows forced-colours mode | Box-shadows vanish — add `@media (forced-colors: active) { :focus-visible { outline: 2px solid; } }` (`accessibility` §5.2) |
| Focus order follows visual order | No `tabindex > 0` |
| Modal traps focus | Tab cycles only within the open modal |
| Escape closes modal and dropdowns | Always, no exceptions |
| Icon-only buttons have `aria-label` | Never leave icon-only buttons without a label |

> **Buttons follow this rule too.** `<ads-button>` draws the Focus Block itself (white outer ring on Inverse) — no separate outline ring for the button family.

---

## 13. Layer System (Z-index)

| Layer | Token | Value | Elements |
|---|---|---|---|
| Base | `--z-base` | `0` | Page content |
| Raised | `--z-raised` | `10` | Sticky table headers, sticky columns |
| Nav | `--z-nav` | `100` | Fixed top navigation |
| Dropdown | `--z-dropdown` | `200` | Select menus, autocomplete panels |
| Sticky | `--z-sticky` | `300` | Sticky banners, floating action bars |
| Scrim | `--z-scrim` | `400` | Modal backdrop / overlay |
| Modal | `--z-modal` | `500` | Modal dialog |
| Toast | `--z-toast` | `600` | Toast / notification messages |
| Tooltip | `--z-tooltip` | `700` | Tooltips — always on top |

### Scrim (modal overlay)

| Property | Value | Token |
|---|---|---|
| Background | `var(--global-backdrop-dark)` (`rgba(0,0,0,0.80)`, 80% black) | `--global-backdrop-dark` |
| Blur | `backdrop-filter: blur(4px)` | `--drawer-overlay-blur` |
| Z-index | `400` | `--z-scrim` |

> Scrim opacity is **80%** for every overlay, modals included — use
> `var(--global-backdrop-dark)` with a 4px backdrop blur, as `<ads-modal>` and
> `<ads-drawer>` draw it. Do not hardcode a raw rgba value.

---

## 14. Role → Token Map

> **Changed in v3.3.2.** This section used to list Figma-style names
> (`global/color/text/primary`, `global/color/surface/default` …). They aren't CSS
> tokens and several values were wrong, so they've been replaced with the real tokens
> from `spec-tokens.css`. If you see a `global/color/...` name in older code or notes,
> use this map.

Components always consume semantic or component tokens — never primitives directly.
The full light/dark values are in §1.

| Role | Token | Notes |
|---|---|---|
| Body text | `--global-text-body-color-primary` | Black light / white dark |
| Secondary text, descriptions | `--global-text-body-color-tertiary` | Neutral-400 light / neutral-200 dark |
| Headings | `--global-text-headline-color-primary` | |
| Text on brand fills and gradients | `--global-text-body-color-inverse`, `--global-text-headline-color-inverse` | White in both themes |
| Placeholder text | `--form-input-text-color-rested` | Neutral-400 — 7.5:1 on white |
| Link text | `--textlink-color-brandalt-*` | Purple — `<ads-text-link variant="brandalt">`, not the kit's default blue `brand` (`text-link` §1.5) |
| Page background | `--global-background-base-primary` / `-secondary` | |
| Card and panel surface | `--global-background-surface-primary` | White light / black dark |
| Subtle surface | `--global-background-surface-secondary` | Neutral-100 light / neutral-500 dark |
| Default border | `--global-border-color-200` | |
| Subtle divider | `--global-border-color-100` | |
| Focus ring colour | `--global-border-color-focus` | Brand-300 in both themes |
| Error input border | `--form-input-border-critical` | Critical-300 light / critical-200 dark |
| Disabled input border | `--form-input-border-inactive` | |
| Buttons (every variant and state) | `--button-{type}-{part}-{palette}-{state}` | `buttons` §1.10 |
| Status surfaces | `--global-background-surface-{success\|warning\|critical\|info}` | Tinted in light mode only |
| Status icons and borders | `--global-icon-color-{status}`, `--global-border-color-{status}` | Status components use their own tokens (`--badge-color-*`, `--alertinline-*`) |
| Card accent bar | `--color-brand-300` + `--border-md` | §17 |
| Scrim | `--global-backdrop-dark` | 80% black, §13 |

---

## 15. Data Visualisation Colours

Chart colours live in the **`datavis` skill** (`components/datavis/SKILL.md`), as their own `--dv-*` token layer with light and dark values. Inside charts, use only `--dv-*` tokens — never `--color-*` foundation tokens.

| Need | Where |
|---|---|
| Series colours, in order | `datavis` §5 categorical palette (`--dv-cat-1` → `--dv-cat-7`) |
| Ordinal and heatmap scales | `datavis` §3–§4 (`--dv-seq-a-*`, `--dv-seq-b-*`) |
| Grid lines, axis labels, chart title | `datavis` §7.1 (`--dv-color-inactive`, `--dv-axis-text`, `--global-text-headline-color-primary`) |
| Text on data fills | `datavis` §7.4 and §0.13 (`labelStyleFor()`) |
| Data-context status (trend arrows, deltas) | `datavis` §6 (`--dv-status-*`) |

| ✅ DO | ❌ DON'T |
|---|---|
| Use secondary colours only in charts and graphs | Use `--color-secondary-*` in buttons, badges, links or other UI components — including `<ads-text-link variant="brand">` (blue / aqua). Links are purple `brandalt` (`text-link` §1.5) |
| Take every chart colour from the `datavis` tokens | Pick chart colours ad hoc, or use `--color-neutral-300` for axis labels (fails 4.5:1) |
| Make colour never the only cue — legend, tooltip and data table name each series (`datavis` §0.9) | Rely on colour alone to distinguish data series |

---

## 16. Component Size × Context

| Component | Standalone page | Inside a card | Inside a modal | Inside a table row |
|---|---|---|---|---|
| Button | MD or LG | SM | SM | SM |
| Input | MD | MD | MD | — |
| Tag | MD | MD | MD | MD |
| Icon | 24px | 24px | 24px | 20px |

Tag SM is 12px text, below the 14px UI minimum (`accessibility` §3), so use MD
everywhere. A badge's size isn't set by context — it's a dot without a label and a
count with one (`badge`). Icon sizes follow `icons` (Icon sizing in components); icons
inside buttons scale with the button size (§11).

---

## 17. Accent Bar Rules

The purple `4px` accent bar (`--border-md`, `--color-brand-300`) belongs to
**interactive (clickable) cards only** — content cards and metric/KPI cards alike. It
sits on the **bottom** edge, is hidden at rest and scales in on hover and focus
(`transform: scaleY(0)` → `scaleY(1)`, `transform-origin: bottom`; never animate
`height`). Static cards have no accent bar. Full spec: `card` §1.7.

| Card | Accent bar |
|---|---|
| Interactive content card (editorial, article, initiative) | **Bottom** edge, on hover/focus |
| Interactive metric / KPI card | **Bottom** edge, on hover/focus |
| Static card (no click target) | None |

This rule is for cards only. Other components that draw a coloured edge do it
themselves from their own tokens — for example the `alert` bar's 8px status stripe
(`alert`) and the data-vis Insight's semantic left border (`datavis`). Don't add a
brand accent bar to them.

---

## 18. Pre-build Checklist

Run this before completing any component or pattern.

```
CTA HIERARCHY
□ Only one primary button exists on the screen or view
□ Cancel / discard actions use ghost — never secondary
□ Button group order is ghost → secondary → primary (left to right)
□ Primary button is always the rightmost in any group

COLOUR
□ No raw hex values — semantic (var(--global-*)) or component tokens, not primitives (§14)
□ Footer uses variant="default" (--footer-background-default: white on a light page, black on a dark page)
□ Card background is --global-background-surface-primary; modals and inputs use their own tokens (--modal-background, --form-input-background-*)
□ Table header row background is --table-header-background-rested
□ Focus ring is the Focus Block (2px white inner + 4px --color-brand-300 outer) or, on hand-built controls, a 2px --color-brand-300 outline; white outer ring on dark, purple or gradient surfaces
□ Error input border uses --form-input-border-critical; error message text stays neutral and the error icon uses --global-icon-color-critical
□ Status colours come from the status component's own tokens — no hand-added -400 borders

TYPOGRAPHY
□ All text uses --font-brand
□ Input labels are 14px / weight 400 (Label scale)
□ Helper and error text are 14px / weight 400 (Body/SM scale)
□ Table column headers are 16px / weight 600 / sentence case (UI Text / MD / Semibold, as <ads-data-table> draws them)
□ No 12px text outside charts (Body / XS, UI Text / XS, Eyebrow / XS are data-vis only or unused)
□ Headings have negative letter spacing (-0.03em)
□ Eyebrow only when the user asked for one — at most one per page, sentence case
□ Headline highlight only when asked — one word, .ads-headline-highlight
□ No raw font-size or font-weight values

SPACING
□ All spacing uses tokens — var(--space-*), var(--global-gap-*) or the component's own spacing tokens
□ Card body padding is --card-padding-md (24px) by default
□ Label → input gap is --form-label-spacing (12px)
□ Input → helper or error text gap is --global-gap-2xs (4px)
□ Button inside card, modal, or table row is SM size
□ No raw pixel values for margin, padding, or gap

BORDERS & RADIUS
□ All interactive components use --radius-square (0px) — no exceptions for pill shapes, toggles, segmented controls, or chip-style buttons
□ Any large existing radius (100px, 999px, 50%) on an interactive element → --radius-square, not --radius-rounded
□ --radius-rounded is only used on loading spinners and avatar crops (non-interactive circular elements)
□ A hand-built outline focus ring uses --border-sm (2px)
□ Accent bars use --border-md (4px)
□ Badges and tags keep the kit's own borders and fills — no added border

MOTION
□ Hover/focus transitions use --duration-fast (150ms) + --easing-standard
□ Component state changes use --duration-moderate (300ms) + --easing-standard
□ Modal open uses --duration-moderate (300ms) + --easing-slow, as <ads-modal> does
□ No fade in/out on its own — opacity may animate only for the scrim, an overlay's enter combined with a transform (§7), and inside charts
□ Only transform, background, border-color, color are animated — not layout properties
□ No linear easing — always use --easing-standard or --easing-slow

LOGO
□ Logo uses the official paths (§9) or <ads-logo> — never redrawn or approximated
□ UI uses the mark only — the wordmark is for non-UI materials (print, presentation covers)
□ Light background → Mark — Purple (or Mark — Black for monochrome)
□ Plain neutral dark surface (black, --color-neutral-500) → Mark — Purple (inverse-brand) or White
□ Brand gradient, purple fill or photo → Mark — White (inverse-contrast)
□ Logo container has aria-label="Accenture"
□ Mark proportions are never distorted (28×31px in navigation; 36×40px natural)

GRADIENTS
□ Small component-level accent → native CSS, uses radial-gradient() — not linear-gradient()
□ Large decorative surface (hero, standout tile) → the shared gradient image asset, not a recreated CSS gradient
□ Native CSS gradient base layer is --color-brand-500; glow/hot spot is --color-brand-300 or --color-brand-200
□ No raw hex values, no neutral colours, no secondary colours in native CSS gradients
□ Either treatment paired only with white text via the inverse text tokens
□ Never mix the image asset and a CSS gradient within the same element

INVERSE TILES
□ At most one Inverse (black) tile per card grid/bento layout
□ Reserved for a standout metric, insight, or primary CTA — never a default surface
□ Text uses --global-text-headline-color-inverse / --global-text-body-color-inverse
□ Never --color-brand-300, -400 or -500 as text on an Inverse tile (brand-200 passes on black)

GRID & LAYOUT
□ Page container caps at the grid type's --container-*-max-width (Fixed-wide by default), centred, padded with --container-fluid-margin
□ <ads-header>, <ads-subheader> and <ads-footer> carry the same layout value as the page, so content lines up with the logo
□ Paragraph/UI Text blocks still cap their own width (~640px, 40–75 characters)
□ Only with a position: fixed header: page content has top padding matching the header height (72px for MD default; see `header`). The default sticky header needs none
□ Horizontal page padding is --container-fluid-margin (40px at Large, 80px from 1920px)
□ 4 columns at Small, 6 at Medium, 12 from Large (1280px) up — never more than 12

ACCESSIBILITY
□ All interactive elements are keyboard reachable (native HTML elements)
□ Focus ring is visible on :focus-visible — the Focus Block, drawn by kit components (buttons included); outline: none only where the box-shadow replaces it
□ A forced-colors outline fallback is present for box-shadow rings (accessibility §5.2)
□ Icon-only buttons have aria-label
□ Modal traps focus and closes on Escape
□ Every target's hit area is at least 24×24px, and 44×44px on touch screens — grow the hit area, not the visual size
□ White text never placed on --color-brand-100 or --color-brand-200
□ --color-brand-100 and --color-brand-200 never used as TEXT colour on brand fills or gradients (brand-200 is fine on neutral dark surfaces — 7.7:1)
□ All text on brand fills and gradients uses the inverse text tokens (white)

LAYERS & SCRIM
□ Scrim (modals included) uses --global-backdrop-dark (80% black) with a 4px backdrop blur, as <ads-modal> draws it
□ Modal z-index is above scrim (modal: 500, scrim: 400)
□ Fixed nav z-index is 100 — always below dropdowns and modals
```
