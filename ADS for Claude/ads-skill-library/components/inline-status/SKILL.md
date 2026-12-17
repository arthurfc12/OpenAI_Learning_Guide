---
name: inline-status
description: "ADS Inline Status component: status variants, tokens, and accessibility for short status messages shown next to content. Use when showing an inline success, warning, error, or info status."
---

# ADS Inline Status

This skill covers the ADS Inline Status component. It depends on `foundation` — all token values, radius rules, spacing, motion, and accessibility rules defined there apply here.

> Always run the **Pre-build Checklist** from `foundation` before finalising any Inline Status instance.

---

## 1. Inline Status

### 1.1 Overview

Inline Status is a compact, non-dismissible message component that pairs a status icon with a short descriptive label. It communicates critical, warning, success, or informational state directly within the page layout — inside sections, cards, modals and tables, or anywhere a brief in-context message is needed.

Unlike the full Alert banner, Inline Status is embedded in content flow. It does not interrupt the page with an overlay or dismissible panel. It is always visible and always tied to a specific piece of content nearby.

ADS Hub page: `Components/Inline-status.html` (Hub only — not shipped with this plugin).
Web component (vanilla): `ads-spec-inline-status.js` (canonical: `Web Components/inline-status.component.js`).
Web component (NPM/Lit): `ads-web-components/src/components/ads-inline-status/ads-inline-status.ts`.

---

### 1.2 When to Use

| Situation | Rationale |
|---|---|
| Inside a card or section with a specific status | Scoped to the relevant content block — no need for a full alert banner |
| After an inline action completes | Confirms the result (saved, failed, etc.) in the same flow without a toast |
| As a persistent state indicator | Always-visible status that doesn't dismiss — use when the state must remain visible |

---

### 1.3 When Not to Use

- **Page-level notifications** — use the Alert component for messages that apply to the whole page or session.
- **Transient feedback** — if the message should auto-dismiss, use a Toast pattern instead.
- **Navigation or interactive areas** — Inline Status is informational only; it has no interactive states.
- **Form field errors** — use the field's own error state (error message + icon below the input, `form-rules` §1.1). Inline Status is not wired to the field, so screen readers don't connect it to the input.
- **Replacing labels** — it is not a substitute for accessible form labels.

---

### 1.4 Anatomy

```
[ ① Container ]
  [ ② Icon (24×24) ]  [ ③ Label text ]
```

| Part | Required | Notes |
|---|---|---|
| Container | Yes | Padded rect with background and optional border. Square corners (border-radius: 0). |
| Icon | Yes (slot) | 24×24 SVG slotted by the consumer. Paths must use `fill="currentColor"` to inherit the variant icon tint. |
| Label | Recommended | Short message text — Body SM (14px/22px). Rendered next to the icon with 8px gap. |

---

### 1.5 Variants

| Variant | Light background | Light border | Dark background | Dark border | Icon color (light) | Icon color (dark) |
|---|---|---|---|---|---|---|
| `critical` | `--alertinline-container-background-critical` → #FFE3E3 | transparent | transparent | `--color-status-critical-300` → #D60D0D | `--alertinline-icon-color-critical` → #D60D0D | `--color-status-critical-200` |
| `warning`  | `--alertinline-container-background-warning`  → #FEF3C4 | transparent | transparent | `--color-status-warning-300`  → #C16B02 | `--alertinline-icon-color-warning`  → #C16B02 | `--color-status-warning-200`  |
| `success`  | `--alertinline-container-background-success`  → #E5FAF1 | transparent | transparent | `--color-status-success-300`  → #167C61 | `--alertinline-icon-color-success`  → #167C61 | `--color-status-success-200`  |
| `info`     | `--alertinline-container-background-info`     → #C9E1FF | transparent | transparent | `--color-status-info-300`     → #224BFF | `--alertinline-icon-color-info`     → #224BFF | `--color-status-info-200`     |

---

### 1.6 Distributions

Two distributions share the same element name, attribute API, slot, CSS parts, and token contract.

| | Vanilla HTML/JS | NPM Package (Lit/TS) |
|---|---|---|
| Source | `ads-spec-inline-status.js` | `ads-web-components/src/components/ads-inline-status/` |
| Load | `<script src="ads-spec-inline-status.js">` | `npm install @accenture/ads-web-components lit` |
| Framework | None — plain script tag | Angular CLI, Vite, Webpack |
| `file://` | ✓ Works | ✗ Requires a bundler |
| Types | JSDoc comments | TypeScript (`@property`, `@customElement`) |
| XSS — label | Manual `_escape()` before `innerHTML` write | Lit `html\`\`` auto-escapes text interpolations |
| Storybook | — | `ads-web-components/src/components/ads-inline-status/ads-inline-status.stories.ts` |

---

### 1.7 Props / API (web component)

**Attributes — identical for both distributions:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `variant` | `"critical"\|"warning"\|"success"\|"info"` | `"info"` | Status semantic. Controls background, border, and icon color. Unrecognised values fall back to `"info"`. |
| `label` | `string` | `""` | Message text displayed next to the icon. Safe from untrusted data in both distributions — see XSS row above. |

**Default slot:**

| Slot | Content | Notes |
|---|---|---|
| (default) | `<svg>` element | 24×24 SVG icon. Paths must use `fill="currentColor"` to inherit the variant icon tint color. If omitted, the icon area still reserves space. |

**No events.** The component is purely presentational.

---

### 1.8 Behavior & Dark Mode

The component has no interactive states (no hover, focus, or active). It is always-visible and non-dismissible.

**Dark mode** (`data-theme="dark"` on any ancestor):

In dark mode, the token cascade in `spec-tokens.css` overrides three things automatically:
- **Background** — shifts from the light tinted background to `transparent`
- **Border color** — shifts from `transparent` to the -300 status color (e.g. `--color-status-critical-300` → #D60D0D), creating a visible outline against the dark surface
- **Icon color** — shifts from the -300 primitive to the lighter -200 variant for better contrast on dark backgrounds

No extra CSS or attributes are required — set `data-theme="dark"` on any ancestor element and the tokens cascade through the shadow boundary automatically.

---

### 1.9 Token Cheat-sheet

The component applies these tokens itself. Length tokens are px values — use them directly, with no `calc()`.

```css
/* ── Container ─────────────────────────────────────────── */
/* Padding tokens alias through the semantic gap tier:      */
/*   --alertinline-container-padding-top/bottom/left        */
/*     → var(--global-gap-1xs) → var(--spacing-8) → 8px    */
/*   --alertinline-container-padding-right                  */
/*     → var(--global-gap-sm)  → var(--spacing-16) → 16px  */
padding-top:    var(--alertinline-container-padding-top,    8px);
padding-right:  var(--alertinline-container-padding-right,  16px);
padding-bottom: var(--alertinline-container-padding-bottom, 8px);
padding-left:   var(--alertinline-container-padding-left,   8px);
border-radius:  var(--alertinline-container-corners, 0px);         /* square */
border-width:   var(--alertinline-container-border-width, 1px);

/* ── Background — light mode ───────────────────────────── */
background: var(--alertinline-container-background-critical, #FFE3E3);
background: var(--alertinline-container-background-warning,  #FEF3C4);
background: var(--alertinline-container-background-success,  #E5FAF1);
background: var(--alertinline-container-background-info,     #C9E1FF);

/* ── Border color — light mode (transparent) ───────────── */
border-color: var(--alertinline-container-border-color-critical, transparent);
border-color: var(--alertinline-container-border-color-warning,  transparent);
border-color: var(--alertinline-container-border-color-success,  transparent);
border-color: var(--alertinline-container-border-color-info,     transparent);

/* ── Icon ──────────────────────────────────────────────── */
width:  var(--alertinline-icon-width,  24px);
height: var(--alertinline-icon-height, 24px);

/* Icon color — light (-300), dark overrides to -200 via token cascade */
color: var(--alertinline-icon-color-critical, #D60D0D);
color: var(--alertinline-icon-color-warning,  #C16B02);
color: var(--alertinline-icon-color-success,  #167C61);
color: var(--alertinline-icon-color-info,     #224BFF);

/* ── Label ─────────────────────────────────────────────── */
font-size:   var(--typeramp-body-sm-font-size,   14px);
line-height: var(--typeramp-body-sm-line-height, 22px);
font-weight: 400;
color: var(--alertinline-text-color);

/* ── Gap (icon → label) ────────────────────────────────── */
gap: var(--spacing-8, 8px);
```

---

### 1.10 Accessibility

| Rule | Detail |
|---|---|
| Semantic role | The container `<div>` has no implicit role. For live status updates, add `role="status"` or `role="alert"` on the host element from the outside. |
| Icon hidden from AT | Always set `aria-hidden="true"` on the slotted SVG — the label text conveys the message. |
| Label clarity | The label text should be self-contained and meaningful without the icon color (e.g. "Form submission failed" not just "Error"). |
| Color not sole indicator | The variant color communicates status visually, but the label text must convey the same meaning for users who cannot distinguish colors. |

---

### 1.11 Constraints & Guardrails

| Do | Don't |
|---|---|
| Use for short, scoped status messages tied to specific content | Use for page-level notifications — use Alert instead |
| Use the field's own error state for form validation | Use Inline Status as a form field error message |
| Slot a 24×24 SVG with `fill="currentColor"` paths | Slot a raster image or an SVG with hardcoded fill colors |
| Keep the label text brief (one short sentence) | Write multi-sentence paragraphs in the label attribute |
| Match variant to semantic: critical = error, warning = caution, success = confirmed, info = neutral | Use critical/warning variants for non-semantic decoration |
| Set `data-theme="dark"` on an ancestor for dark mode | Override token values locally or inline |
