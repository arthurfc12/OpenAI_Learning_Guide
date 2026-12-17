---
name: product-lockup
description: "ADS Product Lockup (Inline and Stacked): the Accenture logomark paired with the product title, including logomark hover and tooltip behaviour. Use whenever a page shows the Accenture logomark or product name, with or without a header."
---

# ADS Product Lockup

This skill covers the ADS Product Lockup component: **Product Lockup Inline** and **Product Lockup Stacked**. It depends on `foundation` — all token values, radius rules, spacing, motion, and accessibility rules defined there apply here. It also depends on `header` (§1.4 Anatomy / §1.7 Props / API) — this is the same Logo + Divider + Product title anatomy, reused standalone wherever a page has neither a Header nor a Side-nav. It also depends on `ads-tooltip` — the logo's hover/focus tooltip is that real, shared component reused as-is, not a bespoke re-implementation. It also depends on `ads-logo` — the Accenture GT mark is rendered by the `<ads-logo>` web component (not an inline SVG); `ads-spec-logo.js` must be loaded before `ads-spec-product-lockup.js`.

> Always run the **Pre-build Checklist** from `foundation` before finalising any Product Lockup instance.

---

## 1. Product Lockup

### 1.1 Overview

Located in the top-left corner of nearly every internal Accenture application, the Product Lockup pairs the **Accenture logomark** (the purple ">" symbol — the standalone mark, not the full wordmark with "accenture" text) with the current product's title so people always know where they are and always have a one-click way back. The logomark and the product title are **two separate, independent links** — selecting the logomark goes to the Accenture Portal by default; selecting the product title goes to the product's own home page. They are never merged into one combined hit area. It is not a standalone invention: it's the Header's brand-area slot (`header` §1.4), built from the same `--product-lockup-*` tokens, made reusable on its own wherever a page's layout doesn't already include a Header or Side-nav.

ADS Hub page: `Components/product-lockup.html` (Hub only — not shipped with this plugin).

**Known gap:** the source reference (an internal "Product Lockup" spec PDF) also shows a broader grid of base-component text/logo combinations and an unlabelled "Client Logo" treatment beyond the Inline/Stacked pair documented here. Flag for design review before building those out — this file intentionally covers only what's clearly specified.

---

### 1.2 When to Use

| Situation | Recommended layout |
|---|---|
| Page has neither a Header nor a Side-nav | Inline (default) |
| Horizontal space is limited — inside the Side-nav rail, for example | Stacked — Left-aligned (default) or Centered |
| The lockup sits on a plain neutral dark surface (black, `--color-neutral-500`) | `inverse-brand` (purple mark, white title) — or `default` under `data-theme="dark"` |
| The lockup sits on a photo, video, brand gradient or purple fill | `inverse-contrast` (white mark, white title) |
| Every other internal application context | Default colour mode |

> **Placement:** by default, the Product Lockup lives in the **top-left corner** of the product page — matching where the Header's own brand-area slot always sits. Only move it elsewhere when a specific layout explicitly calls for a different placement; don't relocate it as a routine styling choice.

---

### 1.3 When Not to Use

- **Don't use it alongside a Header or Side-nav that already renders its own brand area** — that duplicates the "way back" control on one screen.
- **Don't merge the logo and the product title into a single combined link** — they are two separate links with two different destinations (Accenture Portal vs. the product's home page), not one bigger hit area.
- **Don't invent a mark colour** outside the Purple/White pair — see `foundation` §9 for the full logo asset rules.
- **Don't show a divider in a Stacked layout** — the divider exists for the Inline layout only.

---

### 1.4 Anatomy

```
[ Logo ][ | ] Product title        (Inline)

[ Logo ]                       (Stacked)
Product title
```

| Part | Required | Notes |
|---|---|---|
| Logomark | Yes | The Accenture ">" symbol only — **not** the full wordmark (no "accenture" text). A real link to the Accenture Portal — its own hit area, not the whole lockup |
| Divider | Inline layout only | 1px wide, 32px tall, `--product-lockup-divider-color`; decorative, not interactive |
| Product title | Yes | A real link to the product's home page — its own hit area, independent of the logomark's link. Max 24 characters, wrapping to a second line after 12 |
| Tooltip | On hover/focus of the logomark | The real, shared `ads-tooltip` component (not a duplicate) — reads "Go to Accenture Portal" — fixed text in the kit, whatever `portal-href` is set to |

---

### 1.5 Variants

**Layout:**

| Layout | Structure | Divider | Use when |
|---|---|---|---|
| Inline (default) | Logo — Divider — Product title, single row | Yes | Horizontal space is available |
| Stacked — Left-aligned (default within Stacked) | Logo above Product title, both left-aligned | No | Space is limited (e.g. inside a Side-nav rail) |
| Stacked — Centered | Logo above Product title, both centered | No | Same as above, centered composition — use only for a specific compositional reason, not as the default Stacked treatment |

**Colour mode:**

| Mode | Background | Logomark | Product title text |
|---|---|---|---|
| `default` | Light (page background) — or a plain dark surface under `[data-theme="dark"]` | Purple | `--product-lockup-title-color-default` — black; resolves to white under a dark theme |
| `inverse-brand` | Plain neutral dark — black or `--color-neutral-500` (#202020), in either theme | Purple — same as light | `--product-lockup-title-color-inverse` — always white |
| `inverse-contrast` | Photo, video, brand gradient or purple fill | White | `--product-lockup-title-color-inverse` — always white, regardless of theme |

> **Library exception — purple mark on plain dark.** The library's earlier rule was a white mark on every dark surface. It now matches the kit: the purple mark is allowed on plain neutral dark surfaces (`inverse-brand`, or `default` under a dark theme), and the mark is white (`inverse-contrast`) on photos, gradients and purple fills.

> **Logomark colour stays Purple in `default` and `inverse-brand`**, including on a plain dark background. The logomark is a graphic, not body text, so it isn't held to WCAG's text contrast minimums the way the product title text is; only in `inverse-contrast` does the logomark switch to white, because on a purple fill or gradient a purple symbol would be genuinely invisible, and over a photo it can't be relied on — a real legibility failure, not just a contrast-ratio technicality. Logomark colour is now resolved as an `<ads-logo color="purple|white">` attribute: `inverse-contrast` → `"white"`; all other modes → `"purple"`. The `ads-logo` component handles the actual color rendering via its own token set (`--logo-gt-color`, `--logo-text-color-light`).

---

### 1.6 Props / API

**`<ads-product-lockup>` attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `layout` | `"inline"\|"stacked"` | `"inline"` | Inline or Stacked (§1.5) |
| `alignment` | `"left"\|"centered"` | `"left"` | Stacked only |
| `mode` | `"default"\|"inverse-brand"\|"inverse-contrast"` | `"default"` | Colour mode (§1.5, §1.12). Sets the mark colour |
| `product-title` | string | `"Product title"` | The product name |
| `portal-href` | string | `"#"` | Logomark link. Always opens in a new tab (`target="_blank"`, `rel="noopener noreferrer"`) |
| `product-href` | string | `"#"` | Product title link. Opens in the same tab |
| `compact` | boolean | absent | Mark only: hides the divider and title at every width. `ads-header` sets it when `breakpoint` is forced to `tablet` or `mobile` |
| `logo` | `"gt"\|"wordmark"` | `"gt"` | `gt` = the ">" mark (28px, shrinks on hover). `wordmark` = the full "accenture" wordmark (94px, no hover shrink); its colour follows `mode`: `default` → black text + purple mark, `inverse-brand` → white text + purple mark, `inverse-contrast` → all white |

No events — both links are native `<a>` elements.

> **Known discrepancy — wordmark.** This skill says the lockup uses the ">" logomark only, never the wordmark (§1.4, §1.13). The kit supports `logo="wordmark"` (and `ads-header` passes it through as `lockup-logo`). Keep the default `gt` unless the design explicitly asks for the wordmark; flag any wordmark use for design review.

**`<ads-logo>` attributes:**

The lockup renders `<ads-logo>` inside itself. You can also use it on its own — load `ads-spec-logo.js`.

| Attribute | Type | Default | Description |
|---|---|---|---|
| `type` | `"gt"\|"wordmark"` | `"gt"` | `gt` = the ">" mark only (natural size 36×40px). `wordmark` = "accenture" text with the mark (94×24px). Set a CSS `width` on the element; height follows |
| `color` | GT: `"purple"\|"black"\|"white"`. Wordmark: `"black-purple"\|"white-purple"\|"black"\|"white"` | `"purple"` | Mark colour. Wrong pairs are fixed silently: wordmark + `purple` → `black-purple`; GT + a two-colour value → `purple` |

**CSS Part:** `base` (outer wrapper). **Tokens:** `--logo-gt-color`, `--logo-text-color-dark`, `--logo-text-color-light`.

**Tokens:**

| Property | Value |
|---|---|
| `--product-lockup-gap` | `8px` (`--global-gap-1xs`) — gap between logo, divider, and name in Inline layout |
| `--product-lockup-min-height` | `48px` |
| `--product-lockup-logocontainer-min-width` | `48px` — minimum hit-target size for the logo link |
| `--product-lockup-logo-width-rested` / `-height-rested` | `28px` / `31px` — the kit sets only the width; the height follows the mark's 36×40 shape (28 × 40/36 ≈ 31px) |
| `--product-lockup-logo-width-hover` / `-height-hover` | `18px` / `20px` — reached with `transform: scale(0.643)`, not by setting these sizes |
| `--product-lockup-divider-width` | `1px` (`--global-border-width-xs`) |
| `--product-lockup-divider-height` | `32px` |
| `--product-lockup-title-font-size` | `18px` |
| `--product-lockup-title-font-weight` | `600` (`--font-weight-semibold`) |
| `--product-lockup-title-letter-spacing` | `-0.24px` |
| `--product-lockup-title-padding-top/-right/-bottom/-left` | `4px / 4px / 4px / 8px` |
| `--product-lockup-title-max-width` | `223px` — fits 12 characters per line at this font/weight (measured via a "WWWWWWWWWWWW" stress test), plus this element's own padding |

---

### 1.7 States

**Logo link:**

| State | Mark size | Tooltip | Notes |
|---|---|---|---|
| Rested | `28×31px` | Hidden | Default resting size |
| Hover | `18×20px` | Visible after 300ms — "Go to Accenture Portal" | The real, shared `ads-tooltip` component's own hover delay, not a Product-Lockup-specific timing |
| Focus (keyboard) | `18×20px` | Visible immediately — "Go to Accenture Portal" | `ads-tooltip` reveals instantly on focus — no delay, unlike hover |
| Active / pressed | `18×20px` | Visible | No separate pressed treatment beyond hover/focus |

**Product title link:**

| State | Underline | Notes |
|---|---|---|
| Rested | Hidden (`scaleX(0)`) | No visible affordance until hover/focus |
| Hover | Visible — animates left-to-right (`scaleX(0)` → `scaleX(1)`, `transform-origin: left`) | Same technique as the Button component's label underline reveal (`buttons` §1) |
| Focus (keyboard) | Visible, same as hover | Keyboard users get equal access to the affordance |

> **Known discrepancy — mark size.** The lockup mark (28×31px at rest, 18×20px on hover/focus) is smaller than `foundation` §9's sizes for a mark in navigation (36×40px) and its minimum (27×30px, "never smaller"). The 28×31 rest size is the kit's and Figma's lockup size, so use it as is. The 18×20 hover shrink goes below the foundation minimum for a moment; it comes from the kit and can't be changed from the page. Don't scale the mark any smaller than this.

> The divider is the only part with no interactive states at all — it's purely decorative. The logo and the product title each have their own independent hover/focus response; neither one's state affects the other.

---

### 1.8 Behavior & Interactions

**Logo — hover / focus reveal**
- Hovering or focusing the logo link shrinks the mark from its rested size to its hover size (`28×31px` → `18×20px` — both ≈0.643× the rested size, so a single `transform: scale()` reproduces both dimensions from one value).
- The tooltip is the real, shared `ads-tooltip` component with `no-caret` and `no-follow` attributes — anchored to the logo link via `aria-describedby`, not a bespoke duplicate. `no-follow` disables cursor tracking so the bubble stays anchored below/beside the mark via CSS (`position: absolute` relative to the ads-tooltip host) rather than following the cursor as a `position: fixed` overlay. `no-caret` hides the directional arrow. It follows that component's own behavior exactly: shows after a **300ms hover delay**, shows **immediately** on keyboard focus, hides instantly on mouseleave/blur, and closes on `Escape`.
- Width/height are never animated directly (layout properties) — only `transform`, per `foundation`'s Motion rules.
- The tooltip's own reveal does not animate `opacity` — position slides in via `transform`; visibility toggles instantly alongside it (see `tooltip` §1.8 for the full spec). Fading via opacity is reserved for scrims only.
- Positioning: Inline uses `ads-tooltip`'s `.tooltip--bottom-start` variant (left-flush below the mark). Stacked uses `.tooltip--right` (to the right of the mark). The bubble stays at its CSS-computed position regardless of cursor movement.

**Product title — hover / focus reveal**
- Hovering or focusing the product title link reveals a horizontal underline that animates left-to-right (`scaleX(0)` → `scaleX(1)`, `transform-origin: left`) — the same underline-reveal technique the Button component uses on its own label (`buttons` §1), not a new pattern.
- The line's colour is `currentColor`, so it automatically matches whatever colour the title text already is in the active mode — no separate colour token needed.
- `--duration-fast` + `--easing-standard`, same as every other micro-interaction on this component.
- Positioned `--global-gap-2xs` below the text baseline.

**Navigation**
- Selecting the logo goes to the Accenture Portal, in a new tab.
- Selecting the product title goes to the product's own home page, in the same tab.
- Both destinations are configurable per application, independently — see §1.12 Implementation Notes.

---

### 1.9 Responsive Behavior

- **Below 720px (mobile — this project's mobile/tablet grid boundary), the divider and product title are hidden entirely, leaving just the logo mark.** This applies to both Inline and Stacked (Stacked has no divider to begin with, so only the title-hiding half is actually load-bearing there). `display: none`, not just a visual hide — the lockup's own flex gap collapses along with it, so the mark sits alone with no stray empty space. Restored at 720px and up.
- The `48px` minimum hit target on the logo link is maintained at every viewport width, even on mobile where the divider/title are hidden — the mark's own tap target never shrinks.
- Prefer Stacked wherever the surrounding layout is width-constrained — most commonly inside a collapsed or narrow Side-nav rail — rather than switching layout based on viewport width alone. Left-aligned is the default within Stacked; reach for Centered only when the surrounding composition specifically calls for it.
- Inline remains the default anywhere horizontal space is available, including most desktop/tablet page headers — on mobile, its divider and title are hidden per the rule above, so Inline and Stacked converge on the same "logo mark only" appearance there.

---

### 1.10 Accessibility

```
□ Logo wrapped in a real <a> element with an aria-label describing the destination
  (the kit uses "Go to Accenture Portal (opens in new tab)") — never a <div>/<span>
  with a click handler
□ Product title wrapped in its own real <a> element whose accessible name includes
  the visible product title (WCAG 2.5.3 Label in Name) — never a <div>/<span>, and
  never merged into the logo's <a>. See the Known issue below — the kit fails this
□ Divider is decorative — aria-hidden="true"
□ Tooltip is the real, shared ads-tooltip component: the logo link carries
  aria-describedby pointing at the tooltip's id, and the tooltip element itself
  carries role="tooltip" — this is a real, programmatic association, not a
  decorative aria-hidden duplicate of the link's own aria-label
□ Focus ring on both links: --border-sm outline solid --global-border-color-focus,
  outline-offset: 2px
□ Minimum 48×48px hit target on the logo link regardless of the visual mark's size
□ Hover/focus transitions use --duration-fast + --easing-standard only
□ No opacity transition on the tooltip reveal or the product title's underline
  reveal — only transform
```

> **Known issue — product title link name (Hub component).** The kit gives the product title link `aria-label="Go to product home"`, which replaces the visible title. Screen readers hear "Go to product home", not the product's name, and voice-control users who say the visible title can't activate it (WCAG 2.5.3 Label in Name). The label is set inside the shadow root, so the page can't fix it. Flag it in your summary.

---

### 1.11 Token Mapping

**Layout tokens:**

| CSS custom property | Value | Role |
|---|---|---|
| `--product-lockup-gap` | `var(--global-gap-1xs)` | Gap between logo, divider, and name — Inline only |
| `--product-lockup-min-height` | `var(--spacing-48)` | Minimum height of the whole lockup |
| `--product-lockup-logocontainer-min-width` | `var(--spacing-48)` | Minimum hit-target size for the logo link |

**Logomark tokens** (the ">" symbol only — not the full wordmark):

| CSS custom property | Value | Role |
|---|---|---|
| `--product-lockup-logo-width-rested` / `-height-rested` | `28px` / `31px` | Rested size of the logomark (the kit sets only the width; height follows the shape) |
| `--product-lockup-logo-width-hover` / `-height-hover` | `18px` / `var(--spacing-20)` | Hover/focus size — reproduced with a single `transform: scale()`, never by animating width/height |

**Divider tokens (Inline only):**

| CSS custom property | Value | Role |
|---|---|---|
| `--product-lockup-divider-color` | `var(--global-border-color-200)` | Neutral — not the decorative `--decoline-*` accent-line tokens |
| `--product-lockup-divider-width` | `var(--global-border-width-xs)` | 1px |
| `--product-lockup-divider-height` | `var(--spacing-32)` | 32px |

**Product title tokens:**

| CSS custom property | Value | Role |
|---|---|---|
| `--product-lockup-title-font-size` | `18px` | Title size |
| `--product-lockup-title-font-weight` | `var(--font-weight-semibold)` | 600 |
| `--product-lockup-title-letter-spacing` | `-0.24px` | Title tracking |
| `--product-lockup-title-padding-top/-right/-bottom/-left` | `var(--global-gap-2xs)` ×3 / `var(--global-gap-1xs)` | 4px / 4px / 4px / 8px |
| `--product-lockup-title-max-width` | `223px` | Enforces the 24-character / 2-line content rule (see §1.13 Guardrails); a directly-measured stress-test value, not a spacing-scale token |
| `--product-lockup-title-color-default` | `var(--color-neutral-black)` | Theme-responsive — resolves to `var(--color-neutral-white)` under `[data-theme="dark"]` |
| `--product-lockup-title-color-inverse` | `var(--color-neutral-white)` | Fixed white, regardless of site theme |

**Tooltip:** the logomark's tooltip is the real, shared `ads-tooltip` component with `no-caret` and `no-follow`. Shows after a 300ms hover delay, instantly on keyboard focus. See `tooltip` §1.12 Token Mapping for the full token list.

**Colour / motion / elevation:**

| CSS custom property | Value | Role |
|---|---|---|
| `--color-brand-300` | `#A100FF` | Logomark colour, Default mode on light backgrounds |
| `--duration-fast` / `--easing-standard` | site motion tokens | Mark scale transition (the tooltip's own transitions are documented in `ads-tooltip`) |

---

### 1.12 Implementation Notes

**Loading the component:** include all three scripts after `spec-tokens.css`. `ads-spec-logo.js` must be loaded before `ads-spec-product-lockup.js` — the product lockup renders `<ads-logo>` inside its shadow DOM and requires the custom element to already be registered.

```html
<script src="ads-spec-tooltip.js"></script>
<script src="ads-spec-logo.js"></script>
<script src="ads-spec-product-lockup.js"></script>
```

**Markup — Inline, Default mode (the common default):**
```html
<ads-product-lockup
  product-title="My Product"
  portal-href="[YOUR_ACCENTURE_PORTAL_URL]"
  product-href="[YOUR_PRODUCT_HOME_URL]">
</ads-product-lockup>
```

**Markup — Stacked, Left-aligned:**
```html
<ads-product-lockup
  layout="stacked"
  product-title="My Product"
  portal-href="[YOUR_ACCENTURE_PORTAL_URL]"
  product-href="[YOUR_PRODUCT_HOME_URL]">
</ads-product-lockup>
```

**Markup — Stacked, Centered** (only when the surrounding composition calls for it — not the Stacked default):
```html
<ads-product-lockup
  layout="stacked"
  alignment="centered"
  product-title="My Product"
  portal-href="[YOUR_ACCENTURE_PORTAL_URL]"
  product-href="[YOUR_PRODUCT_HOME_URL]">
</ads-product-lockup>
```

**Mode switching:** set the `mode` attribute on `<ads-product-lockup>`. The mark stays Purple in `default` and `inverse-brand` — only `inverse-contrast` switches it to white:

```html
<!-- Default — works on both light and dark surfaces -->
<ads-product-lockup mode="default" ...></ads-product-lockup>

<!-- Inverse Contrast — photos, gradients, purple fills (white mark) -->
<ads-product-lockup mode="inverse-contrast" ...></ads-product-lockup>

<!-- Inverse Brand — plain neutral dark surfaces: black, neutral-500 (mark stays brand purple) -->
<ads-product-lockup mode="inverse-brand" ...></ads-product-lockup>
```

**Configuring the destinations:** both attributes default to `#`, so always set them: `portal-href` to the Accenture Portal (opens in a new tab) and `product-href` to the product's own home page (same tab). They are set per application, independently. They are always two separate links, never merged into a single hit area.

**Shadow DOM encapsulation:** all internal markup, tooltip, logo, and responsive logic are encapsulated in a shadow root. The GT mark is rendered as a nested `<ads-logo>` custom element inside the shadow DOM — mark colour is set via its `color` attribute (`"purple"` or `"white"`), not CSS. External stylesheets cannot affect internal class names. CSS custom properties from `spec-tokens.css` (the `--product-lockup-*` family) cascade through the shadow boundary automatically — this is the correct mechanism for theming, not CSS class overrides.

**Responsive behaviour:** the divider and product title are hidden below 720px via `display: none` inside the component's own shadow DOM `@media` rule. This matches the host page's breakpoint. No external CSS is needed — the component handles it internally. To show the mark only at every width, set `compact`.

---

### 1.13 Constraints & Guardrails

| ✅ DO | ❌ DON'T |
|---|---|
| Place the lockup in the top-left corner of the product page by default | Relocate it elsewhere as a routine styling choice, without a specific layout reason |
| Give the logo and the product title separate, independent `<a>` links, each with its own destination | Merge the logo and the product title into a single combined link |
| Keep the mark Purple on light and plain neutral dark surfaces (`default`, `inverse-brand`) | Switch the mark to white just because the surface is dark — it's a logo, not body text, and isn't held to text contrast minimums |
| Use `inverse-contrast` (white mark) on photos, video, gradients and purple fills | Leave the mark Purple on a photo, gradient or purple fill — it becomes illegible there |
| Reveal the product title's underline via `transform: scaleX()`, same technique as the Button label reveal | Fade the product title's underline in with an `opacity` transition |
| Use Inline whenever horizontal space allows | Default to Stacked outside space-constrained contexts like a Side-nav rail |
| Default to Stacked — Left-aligned when space is constrained | Use Stacked — Centered without a specific compositional reason to do so |
| Use the **logomark only** — the ">" symbol asset, not the wordmark ("accenture" text + symbol) | Swap in the full Accenture wordmark — the Product Lockup uses the standalone symbol only |
| Reuse the **exact logomark SVG path** from `foundation` §9 (also used in the fallback pattern below) — copy it verbatim | Redraw, approximate, or rescale the path — it is geometry-locked |
| Keep the divider inline-only | Show a divider in a Stacked layout |
| Shrink the mark on hover/focus via `transform: scale()` | Animate `width`/`height` directly for the hover shrink |
| Reveal the tooltip via `transform` + instant visibility toggle | Fade the tooltip in with an `opacity` transition |
| Use `<ads-product-lockup>` — the web component — whenever the kit scripts can be loaded | Re-implement the lockup with raw CSS classes or custom markup when the component is available. The fallback pattern below is only for prototypes that can't load the kit |
| Keep the product title to 24 characters or fewer, wrapping after 12 | Write a product title long enough to wrap past 2 lines |
| Set `portal-href` and `product-href` as separate attributes — two independent link destinations | Merge the logo and product title into a single combined link |
| Set each attribute to its own destination (Accenture Portal for `portal-href`, the product's home page for `product-href`) — both default to `#` | Leave them unset, or hardcode an app-specific URL as if it were the universal default |
| Maintain a 48×48px hit target on the logo link at every viewport | Shrink the clickable area to match the visual mark size |

---

### Vanilla HTML prototype pattern

Only for prototypes that cannot load `ads-spec-product-lockup.js` — otherwise use the component (§1.13). Use the markup below verbatim. It matches the component: the official mark path from `foundation` §9 (viewBox `0 0 36 40`, drawn at 28×31), a logo link that opens in a new tab, the kit's link labels, and a 48×48 hit target.

> ⚠️ **Use the data URIs below as-is — never type out or edit the path yourself.** The path is brand geometry that text generation can't reliably reproduce.

**Default mode (purple mark):**
```html
<div class="lockup">
  <a href="[YOUR_ACCENTURE_PORTAL_URL]" target="_blank" rel="noopener noreferrer"
     class="mark-link" aria-label="Go to Accenture Portal (opens in new tab)">
    <img class="mark" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 36 40'%3E%3Cpath fill='%23A100FF' d='M0 40L36 25.2221V14.7779L0 0V10.4443L23.2785 20L0 29.5557V40Z'/%3E%3C/svg%3E" width="28" height="31" alt="" aria-hidden="true">
  </a>
  <span class="divider" aria-hidden="true"></span>
  <a class="product-link" href="[YOUR_PRODUCT_HOME_URL]">Product name</a>
</div>
```

**Inverse Contrast mode (photo, gradient or purple surface — white mark):**
```html
<div class="lockup">
  <a href="[YOUR_ACCENTURE_PORTAL_URL]" target="_blank" rel="noopener noreferrer"
     class="mark-link" aria-label="Go to Accenture Portal (opens in new tab)">
    <img class="mark" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 36 40'%3E%3Cpath fill='%23FFFFFF' d='M0 40L36 25.2221V14.7779L0 0V10.4443L23.2785 20L0 29.5557V40Z'/%3E%3C/svg%3E" width="28" height="31" alt="" aria-hidden="true">
  </a>
  <span class="divider" aria-hidden="true"></span>
  <a class="product-link" href="[YOUR_PRODUCT_HOME_URL]">Product name</a>
</div>
```

The product title link has no `aria-label`, so its name is the visible title (the component's Known issue in §1.10 doesn't apply here). Add the tooltip with `<ads-tooltip>` if it is available; the link's `aria-label` already names the destination.

```css
.lockup { display: flex; align-items: center; gap: var(--product-lockup-gap); min-height: var(--product-lockup-min-height); }

/* Hover: shrink to 0.643× via transform — never animate width/height */
.mark-link { display: grid; place-items: center; min-width: 48px; min-height: 48px; }
.mark { width: 28px; height: 31px; transition: transform var(--duration-fast) var(--easing-standard); }
.mark-link:hover .mark,
.mark-link:focus-visible .mark { transform: scale(0.643); }

/* Divider between mark and product title */
.divider { width: 1px; height: 32px; background: var(--global-border-color-200); }

/* Product title — underline reveals on hover via scaleX, same as button label */
.product-link { position: relative; text-decoration: none; font-size: 18px; font-weight: 600; }
.product-link::after {
  content: ''; position: absolute; left: 0; right: 0; bottom: 6px;
  height: 1px; background: currentColor;
  transform: scaleX(0); transform-origin: left;
  transition: transform var(--duration-fast) var(--easing-standard);
}
.product-link:hover::after,
.product-link:focus-visible::after { transform: scaleX(1); }
```
