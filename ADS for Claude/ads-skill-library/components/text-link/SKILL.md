---
name: text-link
description: "ADS Text Link component: variants, states, underline behaviour, tokens, and accessibility. Use when building inline links, standalone links, or link lists."
---

# ADS Text Link

This skill covers the ADS Text Link component. It depends on `foundation` — all token values, radius rules, spacing, motion, and accessibility rules defined there apply here.

> Always run the **Pre-build Checklist** from `foundation` before finalising any Text Link instance.

---

## 1. Text Link

### 1.1 Overview

A Text Link is an inline, anchor-based navigational element rendered as underlined text within body copy or as a standalone call-to-action. It is not a button — it navigates, it doesn't submit. Text Links can optionally carry a leading or trailing arrow-right icon to indicate directionality or external navigation.

ADS Hub page: `Components/Text-link.html` (Hub only — not shipped with this plugin).

**Text Link vs Button:**

| | Text Link | Button |
|---|---|---|
| Element | `<a>` | `<button>` |
| Purpose | Navigate to a destination | Trigger an action |
| Visual | Underlined text, optional arrow icon | Filled/ghost/outlined container |
| Use in body copy | Yes | No |
| Primary action | No | Yes |

---

### 1.2 When to Use

| Situation | Rationale |
|---|---|
| Inline navigation within body copy | Text Links are designed for in-flow reading contexts |
| Standalone link to a related page ("View all projects") | Low-hierarchy navigation that doesn't warrant a button |
| External or directional navigation with suffix icon | Arrow icon signals movement or external context |
| Navigating between pages or sections | Core hyperlink semantics preserved via `<a>` element |
| Secondary navigation in a footer or metadata row | Lower visual weight than a Button, appropriate for tertiary content |

---

### 1.3 When Not to Use

- **Don't use for primary actions** — if clicking triggers a side-effect (submit, delete, save), use a Button instead.
- **Don't use `brand` (blue / aqua) for links** — the library keeps blue and aqua for data-vis. Use `brandalt` (§1.5).
- **Don't use `brandalt` or `secondary` on a purple or gradient fill** — contrast fails. Use `variant="inverse"` there. On a dark-theme surface (`data-theme="dark"`) keep `brandalt` — see §1.5.
- **Don't use href="#" in production** — this is a prototype placeholder. Set a real destination or handle navigation programmatically.
- **Don't use both prefix and suffix icons simultaneously** — use one or neither. Two arrows create visual ambiguity.
- **Don't write link text as "click here", "read more" or "learn more"** — link text must describe the destination (WCAG 2.4.4 Link Purpose).

---

### 1.4 Anatomy

```
Text-only:
  Link text                     ← Label (required)
  ‾‾‾‾‾‾‾‾‾                   ← Underline (always at rested; removed when icon present)

With trailing icon:
  Link text  →                  ← Label + trailing icon
  (no underline at rested; appears on hover/focus)
```

| Part | Required? | Notes |
|---|---|---|
| Label | Yes | Visible link text; the only required part of every text link |
| Underline | Conditional | Always present at rested state for text-only links; removed when any icon is present, restored on hover/focus |
| Leading icon | Optional | `prefix-icon` attribute; hardcoded arrow-right shape (`M647-440H160v-80h487L423-744l57-56 320 320-320 320-57-56 224-224Z`); `aria-hidden` |
| Trailing icon | Optional | `suffix-icon` attribute; same arrow-right shape as leading icon; `aria-hidden` |

> Do not use both prefix and suffix icons simultaneously. The component renders both if both attributes are set, but the ADS guideline prohibits the combination.

---

### 1.5 Variants

**By display variant** (the `variant` attribute):

| Display name | Attribute value | Use on |
|---|---|---|
| Primary Alternate | `brandalt` | **The library default for body links** — light and dark-theme surfaces. Always set it: the kit's own default is `brand` |
| Secondary | `secondary` | Neutral surfaces where lower visual emphasis is appropriate (footers, metadata rows) |
| Inverse | `inverse` | Purple or gradient fills only |
| Primary | `brand` | Not used for links — see the exception below |

> **Library exception — links are purple.** The kit's default is `variant="brand"`, which is blue in light theme and aqua in dark. The library keeps blue and aqua for data-vis only, so body links use `variant="brandalt"` (purple). Set `variant="brandalt"` on every body link — leaving `variant` out gives you the kit's blue.

**Dark theme.** Under `data-theme="dark"` keep the same variant — `brandalt` and `secondary` re-resolve to their dark values (`brandalt` becomes `--color-brand-core-200`) and keep their contrast. Put `data-theme="dark"` on the dark section rather than painting a dark background on a light-theme page, or the tokens won't switch.

**Purple and gradient fills.** Use `variant="inverse"` (white) only on a purple fill or a brand gradient, in either theme. `brandalt` and `secondary` don't have enough contrast there.

**By size** (the `size` attribute):

Font size and line height come from the Body ramp tokens (`foundation` §2), so the four
largest sizes are smaller on mobile — values are desktop / mobile.

| Size | Maps to | Font size | Icon size |
|---|---|---|---|
| `xs` | Body/XS ramp | `--typeramp-body-xs-font-size` (12px) | `--textlink-icon-size-xs` (16px) — **don't use:** 12px is below the 14px minimum for UI text (`accessibility` §3) |
| `sm` | Body/SM ramp | `--typeramp-body-sm-font-size` (14px) | `--textlink-icon-size-sm` (16px) |
| `md` | Body/MD ramp (default) | `--typeramp-body-md-font-size` (16px) | `--textlink-icon-size-md` (16px) |
| `lg` | Body/LG ramp | `--typeramp-body-lg-font-size` (18px) | `--textlink-icon-size-lg` (20px) |
| `xl` | Body/XL ramp | `--typeramp-body-xl-font-size` (22px / 18px) | `--textlink-icon-size-xl` (24px) |
| `1xl` | Body/1XL ramp | `--typeramp-body-1xl-font-size` (24px / 18px) | `--spacing-24` (24px) |
| `2xl` | Body/2XL ramp | `--typeramp-body-2xl-font-size` (28px / 22px) | `--spacing-28` (28px) |
| `3xl` | Body/3XL ramp | `--typeramp-body-3xl-font-size` (32px / 24px) | `--spacing-32` (32px) |

---

### 1.6 Props / API

**Web component attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `label` | string | `''` | Visible link text. The accessible name of the anchor. |
| `href` | string | `'#'` | Link destination. Overridden to `javascript:void(0);` when `inactive` is set. Use a real URL in production. |
| `target` | string | absent | Passed to the inner `<a>`. `target="_blank"` opens a new tab and adds `rel="noopener noreferrer"` automatically. Say so in the label — see §1.11 |
| `size` | `xs` \| `sm` \| `md` \| `lg` \| `xl` \| `1xl` \| `2xl` \| `3xl` | `md` | Typography and icon-size tier. Don't use `xs` (12px) |
| `variant` | `brand` \| `brandalt` \| `secondary` \| `inverse` | `brand` | Visual color variant. Set `brandalt` for body links (library default — §1.5); `inverse` only on purple or gradient fills |
| `inactive` | boolean (presence) | absent | Non-interactive state: applies line-through decoration, sets `aria-disabled="true"`, removes from tab order via `tabindex="-1"` |
| `prefix-icon` | boolean (presence) | absent | Prepends an arrow-right SVG icon before the label |
| `suffix-icon` | boolean (presence) | absent | Appends an arrow-right SVG icon after the label |

**No slots** — this component is fully attribute-driven. There are no `<slot>` elements in the shadow DOM.

---

### 1.7 Content Rules

- **Describe the destination, not the action** — "View accessibility report" not "Click here".
- **Sentence case** — no ALL CAPS, no Title Case.
- **Keep it short** — 1–5 words is ideal for inline links; standalone CTAs can be slightly longer.
- **Don't repeat the surrounding copy** — the link text should add specificity, not restate the paragraph.
- **No punctuation after the link text** — the underline itself functions as punctuation in most contexts.
- **Don't embed the link in a long sentence if the destination isn't obvious from the linked words alone** — WCAG 2.4.4 requires link purpose to be determinable from the link text alone.

---

### 1.8 Behavior & Interactions

**Rested state**
- Text-only link: underlined text, rested color.
- Icon link: no underline at rest; icons are present instead.

**Hover / Focus-visible state**
- Color transitions to the variant's hover value.
- Background-color transitions to a semi-transparent tint.
- Underline restores on icon-bearing links.
- Transition: `color` and `background-color` using `--duration-fast` + `--easing-standard`.

**Visited state**
- Color transitions to the variant's visited value.
- Background remains transparent.

**Inactive state**
- `text-decoration: line-through` — visually indicates unavailability.
- `pointer-events: none` — no click, no hover state.
- `cursor: default` — pointer doesn't change to hand cursor.
- `aria-disabled="true"` — screen readers announce the link as disabled.
- `tabindex="-1"` — removed from keyboard tab order.
- href is overridden to `javascript:void(0);` regardless of the `href` attribute value.

**Focus ring**
- The standard ADS **Focus Block**, drawn by the component. Appears on `:focus-visible` only (keyboard navigation, not click).
- `box-shadow` with a soft glow (`--focusblock-glow`), a 2px inner ring (`--focusblock-outline-inner-border` / `--focusblock-outline-inner-color`, white) and an outer ring to 4px (`--focusblock-outline-outer-spread` / `--focusblock-outline-outer-color-brand`, `--color-brand-300`).
- The kit keeps the purple outer ring on every variant. On a purple or gradient fill, make it white so it reaches 3:1 — set the token on the element and it reaches the shadow DOM:

```css
.hero ads-text-link[variant="inverse"] {
  --focusblock-outline-outer-color-brand: var(--color-neutral-white);
}
```

---

### 1.9 States

| State | Visual | Notes |
|---|---|---|
| Rested | Variant rested color; underline (text-only) or no underline (icon) | Default state |
| Hover | Variant hover color; semi-transparent background tint; underline always visible | Triggered by `mouseenter` |
| Focus-visible | Same as hover; Focus Block (box-shadow) | Triggered by keyboard navigation |
| Visited | Variant visited color; transparent background | Browser-managed `:visited` pseudo-class |
| Inactive | Line-through; no hover/focus state; pointer-events disabled | `inactive` attribute set |

---

### 1.10 Responsive Behavior

| Viewport | Behavior |
|---|---|
| Desktop (≥ 720px) | All variants, sizes (except `xs`), and icon options available. |
| Mobile (< 720px) | Full hover state applies on touch-capable devices that also support hover (e.g. iPad with pointer). On pure touch, hover states are inaccessible — the link remains tappable. Ensure sufficient tap target size by placing links in body copy with adequate line-height. |

---

### 1.11 Accessibility

```
□ The component renders a native <a> element — all browser and AT hyperlink
  semantics are preserved without additional ARIA roles
□ aria-disabled="true" is set on the <a> when inactive — screen readers
  announce "disabled link" rather than silently skipping it
□ tabindex="-1" is set when inactive — removes from keyboard tab order
□ Suffix and prefix icons carry aria-hidden="true" — they are decorative;
  the accessible name comes from the label text only
□ Focus ring appears on :focus-visible only — keyboard users get the ring;
  mouse clicks do not trigger it
□ Link text must describe the destination without surrounding context
  (WCAG 2.4.4 Link Purpose — In Context)
□ A link that opens in a new tab (target="_blank") must say so. <ads-text-link>
  has no aria-label pass-through, so put it in the label:
  label="Design tokens (opens in new tab)"
□ Visited state is controlled via CSS :visited pseudo-class — no additional
  markup or ARIA needed
□ Never use only color to distinguish a link from surrounding text —
  the underline (or icon) provides the non-color visual indicator (WCAG 1.4.1)
□ Text/background contrast meets WCAG 4.5:1 for all variants on their
  intended surfaces (brandalt/secondary on light or data-theme="dark";
  inverse on purple or gradient fills)
□ Do not use the inactive state to hide a broken link — fix the link or
  remove it; inactive communicates "temporarily unavailable", not "broken"
```

---

### 1.12 Token Mapping

**Color tokens (theme-scoped via `[data-theme]`):**

| CSS custom property | Light value | Dark value |
|---|---|---|
| `--textlink-color-brand-rested` | `var(--color-brand-secondary-blue)` | `var(--color-brand-secondary-aqua)` |
| `--textlink-color-brand-hover` | `var(--color-neutral-500)` | `var(--color-neutral-white)` |
| `--textlink-color-brand-visited` | `var(--color-brand-core-500)` | `var(--color-neutral-white)` |
| `--textlink-color-brand-inactive` | `var(--color-neutral-black)` | `var(--color-neutral-white)` |
| `--textlink-color-brandalt-rested` | `var(--color-brand-core-300)` | `var(--color-brand-core-200)` |
| `--textlink-color-brandalt-hover` | `var(--color-brand-core-400)` | `var(--color-brand-core-100)` |
| `--textlink-color-brandalt-visited` | `var(--color-brand-core-500)` | `var(--color-neutral-white)` |
| `--textlink-color-brandalt-inactive` | `var(--color-neutral-black)` | `var(--color-neutral-white)` |
| `--textlink-color-secondary-rested` | `var(--color-neutral-400)` | `var(--color-neutral-200)` |
| `--textlink-color-secondary-hover` | `var(--color-neutral-500)` | `var(--color-neutral-200)` |
| `--textlink-color-secondary-visited` | `var(--color-neutral-black)` | `var(--color-neutral-200)` |
| `--textlink-color-secondary-inactive` | `var(--color-neutral-black)` | `var(--color-neutral-white)` |
| `--textlink-color-inverse-rested` | `var(--color-neutral-white)` | `var(--color-neutral-white)` |
| `--textlink-color-inverse-hover` | `var(--color-neutral-white)` | `var(--color-neutral-white)` |
| `--textlink-color-inverse-visited` | `var(--color-neutral-white)` | `var(--color-neutral-white)` |
| `--textlink-color-inverse-inactive` | `var(--color-neutral-white)` | `var(--color-neutral-white)` |

**Background tokens (theme-scoped via `[data-theme]`):**

| CSS custom property | Light value | Dark value |
|---|---|---|
| `--textlink-background-brand-rested` | `var(--color-transparent)` | `var(--color-transparent)` |
| `--textlink-background-brand-hover` | `var(--global-actioncolor-b-opacity-10)` | `var(--global-actioncolor-b-opacity-10)` |
| `--textlink-background-brand-visited` | `var(--color-transparent)` | `var(--color-transparent)` |
| `--textlink-background-brand-inactive` | `var(--color-transparent)` | `var(--color-transparent)` |
| `--textlink-background-brandalt-rested` | `var(--color-transparent)` | `var(--color-transparent)` |
| `--textlink-background-brandalt-hover` | `var(--global-actioncolor-a-opacity-10)` | `var(--global-actioncolor-a-opacity-10)` |
| `--textlink-background-brandalt-visited` | `var(--color-transparent)` | `var(--color-transparent)` |
| `--textlink-background-brandalt-inactive` | `var(--color-transparent)` | `var(--color-transparent)` |
| `--textlink-background-secondary-rested` | `var(--color-transparent)` | `var(--color-transparent)` |
| `--textlink-background-secondary-hover` | `var(--color-alpha-black-10)` | `var(--color-alpha-white-10)` |
| `--textlink-background-secondary-visited` | `var(--color-transparent)` | `var(--color-transparent)` |
| `--textlink-background-secondary-inactive` | `var(--color-transparent)` | `var(--color-transparent)` |
| `--textlink-background-inverse-rested` | `var(--color-transparent)` | `var(--color-transparent)` |
| `--textlink-background-inverse-hover` | `var(--color-alpha-white-10)` | `var(--color-alpha-white-10)` |
| `--textlink-background-inverse-visited` | `var(--color-transparent)` | `var(--color-transparent)` |
| `--textlink-background-inverse-inactive` | `var(--color-transparent)` | `var(--color-transparent)` |

**Icon and spacing tokens (theme-independent):**

| CSS custom property | Value | Notes |
|---|---|---|
| `--textlink-icon-padding` | `var(--spacing-4)` | Gap between icon and label text (4px) |
| `--textlink-icon-size-xs` | `var(--spacing-16)` | Icon width/height for size xs (16px) |
| `--textlink-icon-size-sm` | `var(--spacing-16)` | Icon width/height for size sm |
| `--textlink-icon-size-md` | `var(--spacing-16)` | Icon width/height for size md (default) |
| `--textlink-icon-size-lg` | `var(--spacing-20)` | Icon width/height for size lg |
| `--textlink-icon-size-xl` | `var(--spacing-24)` | Icon width/height for size xl |
| `--spacing-24` *(1xl icon)* | `24px` | The Hub has no dedicated text-link icon-size token for 1xl — component uses `--spacing-24` primitive directly |
| `--spacing-28` *(2xl icon)* | `28px` | The Hub has no dedicated text-link icon-size token for 2xl — component uses `--spacing-28` primitive directly |
| `--spacing-32` *(3xl icon)* | `32px` | The Hub has no dedicated text-link icon-size token for 3xl — component uses `--spacing-32` primitive directly |

> This skill's Token Mapping lists only the dedicated `--textlink-*` token family. Foundation tokens consumed by the component's shadow DOM CSS (`--typeramp-body-*`, `--font-family-brand`, `--font-weight-regular`, `--duration-fast`, `--easing-standard`, `--focusblock-outline-*`) are not restated here.

---

### 1.13 Implementation Notes

**Loading the component:** include the script once per page, before any element that depends on `<ads-text-link>`.

```html
<!-- Root-level pages: -->
<script src="ads-spec-text-link.js"></script>
<!-- Components/ pages: -->
<script src="ads-spec-text-link.js"></script>
```

**Basic usage — body link (brandalt, md, text-only):**
```html
<ads-text-link label="About our design system" href="/about" variant="brandalt"></ads-text-link>
```

**All sizes stacked** (`xs` left out — 12px is below the 14px minimum):
```html
<ads-text-link label="Small" size="sm" variant="brandalt" href="#"></ads-text-link>
<ads-text-link label="Medium" size="md" variant="brandalt" href="#"></ads-text-link>
<ads-text-link label="Large" size="lg" variant="brandalt" href="#"></ads-text-link>
<ads-text-link label="Extra large" size="xl" variant="brandalt" href="#"></ads-text-link>
<ads-text-link label="1XL" size="1xl" variant="brandalt" href="#"></ads-text-link>
<ads-text-link label="2XL" size="2xl" variant="brandalt" href="#"></ads-text-link>
<ads-text-link label="3XL" size="3xl" variant="brandalt" href="#"></ads-text-link>
```

**Variants the library uses:**
```html
<ads-text-link label="Body link" variant="brandalt" href="#"></ads-text-link>
<ads-text-link label="Secondary" variant="secondary" href="#"></ads-text-link>

<!-- Inverse only on a purple or gradient fill -->
<div style="background:var(--color-brand-core-300);padding:16px;">
  <ads-text-link label="Inverse" variant="inverse" href="#"></ads-text-link>
</div>
```

**With icons:**
```html
<!-- Prefix icon (leading arrow) -->
<ads-text-link label="Navigate" href="#" variant="brandalt" prefix-icon></ads-text-link>

<!-- Suffix icon (trailing arrow — most common for CTAs) -->
<ads-text-link label="View details" href="#" variant="brandalt" suffix-icon></ads-text-link>

<!-- Do NOT combine both — guideline prohibits it -->
```

**Inactive state:**
```html
<ads-text-link label="Temporarily unavailable" variant="brandalt" inactive></ads-text-link>
```

**Dark mode — wrap any ancestor in `data-theme="dark"` and keep the same variant:**
```html
<!-- CSS custom properties cascade through the shadow boundary automatically.
     brandalt re-resolves to its dark value — no inverse, no extra attribute. -->
<div data-theme="dark" style="background:var(--global-background-surface-primary);padding:24px;">
  <ads-text-link label="Body link" variant="brandalt" href="#"></ads-text-link>
</div>
```

**Shadow DOM encapsulation:** all internal CSS — typography, color states, icon sizing, focus ring — is encapsulated in the shadow root. CSS custom properties (`--textlink-*` and borrowed foundation tokens) cascade through the shadow boundary automatically.

---

### 1.14 Constraints & Guardrails

| ✅ DO | ❌ DON'T |
|---|---|
| Use for inline navigation within body copy | Use a text link for primary actions — use a Button instead |
| Set `variant="brandalt"` on body links (library default) | Use `brand` (blue / aqua) for links, or leave `variant` out and get the kit's blue |
| Keep the same variant under `data-theme="dark"` | Switch to `inverse` just because the theme is dark |
| Set `href` to a real destination | Use `href="#"` in production — this is a prototype placeholder |
| Use `suffix-icon` to indicate external or directional navigation | Use both `prefix-icon` and `suffix-icon` simultaneously |
| Write link text that describes the destination | Write "click here", "read more" or "learn more" as link text |
| Use `inactive` for temporarily unavailable links | Use `inactive` to hide a broken link — fix or remove it instead |
| Use `variant="inverse"` on purple or gradient fills | Re-implement text link using raw CSS classes |
| Wrap a dark-surface context in `data-theme="dark"` so the tokens re-resolve | Add a separate dark-mode attribute to `<ads-text-link>` — theming is automatic |
