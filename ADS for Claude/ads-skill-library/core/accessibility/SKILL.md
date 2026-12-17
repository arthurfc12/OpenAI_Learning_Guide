---
name: accessibility
description: "Defines WCAG 2.2 AA accessibility requirements for every prototype and component built with the ADS skill library. Load alongside component skills for any UI work. Triggers on any request to build, generate, or review ADS UI output."
metadata:
  version: "1.2"
  updated: "2026-08-27"
  author: "Juan Lasarte"
---

# ADS Accessibility

**Conformance target:** WCAG 2.2 Level AA — the minimum bar for all ADS output.

Accessibility is not polish. Apply these rules during generation, not after. If a pattern conflicts with accessibility, the accessible pattern wins.

---

## 1. Images and Icons

### 1.1 Alt text

Every `<img>` must have an `alt` attribute. Absence of `alt` is a hard violation.

- **Informative images.** Describe content and function concisely — not the filename.
- **Decorative images.** Use `alt=""` so screen readers skip it.
- **Functional images** (inside a link or button). Describe the destination or action, not the visual.
- **Complex images** (charts, diagrams, infographics). Short `alt` + full description via `aria-describedby` linking to a `<figcaption>` or off-screen `<p>`.
- **Text as image.** Never use — render as real text.

Never write `alt="image"`, `alt="icon"`, or `alt="IMG_4892.jpg"`.

### 1.2 Icons

- **Decorative icon beside a text label.** Add `aria-hidden="true"` on the `<span>` or `<svg>` — the label carries the meaning.
- **Functional icon-only button or link.** Add `aria-label` on the interactive element.
- **Status icon** (error, warning, success). Add `aria-hidden="true"` — the status text must also be visible; never convey status by icon alone.

### 1.3 Complex images (charts, data visualisations)

Wrap every chart in a `<figure>` with a `<figcaption>` as the accessible name. Link a visually-hidden `<p>` that conveys the chart's key takeaway in plain language with `aria-describedby`. Hide the drawing itself (`<canvas aria-hidden="true">`) and ship a visually-hidden data table as the accessible equivalent, plus an `<output role="status">` live region for filter changes. The full pattern is in `datavis` §0.9 (`components/datavis/SKILL.md`).

For a static chart image (not a live chart), use `role="img"` with `aria-labelledby` pointing to the caption and `aria-describedby` pointing to the takeaway.

---

## 2. Colour Contrast

**WCAG 2.2 AA minimums:**

- Normal text — below 24px regular or 18.7px bold. 4.5:1 minimum.
- Large text — 24px+ regular, or 18.7px+ bold (WCAG's 18pt / 14pt bold). 3:1 minimum. In ADS's even type sizes: 24px+ at any weight, or 20px+ Semibold.
- UI components: borders, icons, focus rings. 3:1 minimum.
- Decorative or disabled elements. No requirement.

### 2.1 ADS token hard rules

- Never use `--color-neutral-300` (`#808080`) for body text. It fails 4.5:1 on white and on neutral-100. Minimum is `--color-neutral-400`.
- `--color-brand-300` (`#A100FF`) as text on white is 5.3:1 — it passes AA at every size.
- Never use `--color-brand-300` as text on dark backgrounds. 3.1:1 on `#202020` — fails normal text. Use `--color-brand-200` instead.
- White text on `--color-brand-300` is permitted — contrast ratio ≈5.3:1 (passes AA). Prefer `--color-brand-400` for higher contrast when background area is large.
- Safe pairings: `--color-neutral-400` or `--color-neutral-500` on white. `--color-brand-400` or `--color-brand-500` on white. White or `--color-brand-200` on `--color-neutral-500`.

### 2.2 Colour is never the sole signal

Always pair colour with a second signal — text, icon, or pattern.

- Form error state. Red border + error icon + error text below the field.
- Status badge. Colour fill + text label ("Success", "Warning").
- Chart series. Colour fill + legend labels + data labels or tooltip.
- Required field. Always an asterisk `*` + `aria-required="true"` (`form-rules`).

---

## 3. Text Size

**14px is the absolute minimum for all regular UI content.** No exceptions outside of data visualisation.

| Context | Minimum | Notes |
|---|---|---|
| Body copy | 16px | Default for all paragraph text |
| Supporting / helper text | 14px | Never smaller. Pair with `--color-neutral-400` |
| Button labels | 14px | 400 Regular — `--button-general-text-font-weight` (`buttons` §1.8) |
| Nav and card labels | 14px | 600 Semibold |
| Form input labels | 14px | 400 Regular — `--form-label-text-font-weight` token |
| Data vis — axis labels (value ticks and category labels) and chart tooltips only | 12px | The only place 12px is permitted. Never use 12px outside a chart |

> **Single source of truth:** every component skill must reference this scale. A component never defines its own minimum that contradicts this table. If a component spec says 12px for non-chart text, that is a bug — correct it here and in the component file.

### 3.1 Never block zoom

The viewport meta tag must never include `user-scalable=no` or `maximum-scale=1`. Allow the user to scale.

Never set font-size on `<html>` or `<body>` in px. Use a percentage or rem base so OS font-size preferences are respected.

### 3.2 Text must reflow at 200% zoom

All layouts must be usable when browser font size is doubled. Avoid: fixed-height containers that clip text, `white-space: nowrap` on long body copy, and pixel-locked columns that do not wrap.

---

## 4. Semantic HTML and Landmarks

Use the correct HTML element for its purpose. CSS can restyle anything — it cannot repair wrong semantics.

- Trigger an action. `<button type="button">` — never `<div onClick>`, `<span onClick>`, or `<a>` without `href`.
- Navigate to a URL. `<a href="...">` — never `<button>` styled as a link.
- Page header or branding. `<header role="banner">`.
- Primary navigation. `<nav aria-label="Main navigation">`.
- Page main content. `<main>`.
- Complementary content. `<aside>`.
- Page footer. `<footer role="contentinfo">`.
- Content sections. `<section aria-labelledby="...">` — never an unlabelled `<div>` for visual regions.
- Data tables. `<table>` with `<th scope="col">` or `<th scope="row">` — never a `<div>` grid table.

### 4.1 Heading hierarchy

- Exactly one `<h1>` per page — the primary page title.
- Headings must not skip levels. `<h1>` to `<h2>` to `<h3>`. Never jump from `<h1>` to `<h3>`.
- Use headings for document structure, not visual sizing. Use ADS type tokens for visual size.

### 4.2 Skip link

Every multi-page layout must include a skip link as the first focusable element: `<a href="#main-content" class="skip-link">Skip to main content</a>`.

```css
.skip-link {
  position: absolute;
  top: -100%;
  left: var(--space-4);
  background: var(--color-brand-300);
  color: var(--global-text-body-color-inverse);
  padding: var(--space-2) var(--space-4);
  font-family: var(--font-brand);
  font-size: var(--typeramp-uitext-sm-font-size);     /* 14px */
  line-height: var(--typeramp-uitext-sm-line-height);
  font-weight: var(--font-weight-semibold);
  z-index: var(--z-tooltip); /* topmost ADS z-index layer — ADS has no dedicated skip-link layer yet */
}
.skip-link:focus {
  top: var(--space-4);
}
```

---

## 5. Keyboard Navigation

Every interactive element must be fully operable by keyboard alone.

- All interactive elements reachable by Tab. Never use `tabindex` > 0 — it breaks natural tab order.
- Removed-from-view elements are not focusable. Use `hidden` attribute or `tabindex="-1"` on inactive panels and modals.
- Focus is visible at all times — see §5.2 for the focus ring.
- Focus is never trapped outside modals. Tab must exit every component naturally.
- Modals trap focus internally. Cycle between the modal's first and last focusable elements.
- Escape closes modals and menus. Always wire `keydown` Escape to close and return focus to the trigger.
- Dropdowns respond to arrow keys. ArrowDown and ArrowUp navigate items. Enter and Space select. Escape closes.
- Accordions respond to Enter and Space. Toggle open or closed. Tab moves to the next header.

### 5.1 Focus management on dynamic content

When content is added or a panel opens, move focus explicitly to the new content (first focusable element, heading, or button). When a modal closes, return focus to the trigger that opened it.

### 5.2 Focus ring

The standard focus ring is the kit's ADS **Focus Block**: a box-shadow with a 2px white inner ring (`--focusblock-outline-inner-color`) and a 4px purple outer ring (`--focusblock-outline-outer-color-brand`, which is `--color-brand-300`). Show it for keyboard focus only (`:focus-visible`).

- **Kit components draw it themselves.** Don't add a ring to an `<ads-*>` tag. Buttons follow the same standard — no separate outline ring.
- **Hand-built controls** use the Focus Block too. A 2px solid `--color-brand-300` outline with `outline-offset: 2px` is also acceptable.
- **`outline: none` is allowed only when the box-shadow ring replaces it.** Never remove the outline with nothing in its place.
- **Dark, purple or gradient surfaces.** Make the outer ring white (or `--focusblock-outline-outer-color-neutral`) so it reaches 3:1 against the surface.
- **Full-width rows and cells** (list rows, table cells, menu items) may draw the ring inset so it isn't clipped.
- **Windows forced-colours mode** hides box-shadows. Add a real outline back for that mode.

```css
.my-control:focus-visible {
  outline: none; /* the box-shadow ring replaces it */
  box-shadow:
    var(--focusblock-glow),
    0 0 0 var(--focusblock-outline-inner-border) var(--focusblock-outline-inner-color),
    0 0 0 var(--focusblock-outline-outer-spread) var(--focusblock-outline-outer-color-brand);
}
/* Dark, purple or gradient surface: white outer ring, no glow */
.on-dark .my-control:focus-visible {
  box-shadow:
    0 0 0 var(--focusblock-outline-inner-border) var(--focusblock-outline-inner-color),
    0 0 0 var(--focusblock-outline-outer-spread) var(--global-border-color-inverse);
}
/* Forced colours: box-shadows vanish, so draw an outline */
@media (forced-colors: active) {
  :focus-visible { outline: 2px solid; }
}
```

---

## 5a. Target Size

- **Minimum target is 24×24px everywhere** (WCAG 2.2 AA, 2.5.8 Target Size Minimum). This is the hit area — the part that responds to a click or tap.
- **On touch screens, make targets 44×44px.**
- **Grow the hit area, not the visual size.** Use padding or a `::before` / `::after` pseudo-element to extend the clickable area. A 16px icon or a 32px button can keep its look.
- **Small inline targets** (a link inside a sentence) are exempt, as WCAG allows. Spacing counts too: a target smaller than 24px passes if a 24px circle centred on it doesn't overlap another target.

---

## 6. Forms

- Every input must have a `<label>` linked via `for` and `id`. Never use placeholder text alone as the label.
- Set `aria-required="true"` on all required fields.
- Set `aria-invalid="true"` when validation fails — reset to `"false"` on correction.
- Use `aria-describedby` to link the input to its error message and helper text.
- Error messages must be in the DOM and associated to the input, not just visually shown.
- Use `autocomplete` attributes on personal data fields: name, email, tel, and similar.

---

## 7. Motion and Animation

- Respect `prefers-reduced-motion`. All decorative animations must be removed or reduced when the OS setting is active.

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```
- Never auto-play animations longer than 5 seconds without a pause or stop control.
- Never flash content more than 3 times per second — this can trigger seizures.

---

## 8. Live Regions and Dynamic Content

When content updates without a page reload, notify assistive technologies.

- Toast or success message. `role="status"` — polite, non-interrupting.
- Error or critical alert. `role="alert"` — announced immediately.
- Loading state. `aria-busy="true"` on the region being updated.
- Pagination count update. `aria-live="polite"` on the page count label.
- Form validation summary. `role="alert"` — announced when the summary appears.

---

## 9. Pre-build Self-Audit

Before returning any UI output, silently run these checks. Fix all violations before responding.

- Every `<img>` has a meaningful `alt` attribute, or `alt=""` if decorative.
- Every icon-only interactive element has `aria-label`.
- All decorative icons carry `aria-hidden="true"`.
- No text or background colour pair fails 4.5:1 for normal text or 3:1 for large text.
- `--color-neutral-300` is never used for body text.
- `--color-brand-300` is never used as text on dark backgrounds.
- Font size is 16px minimum for body, 14px minimum for UI labels, 12px for data-vis axis labels and chart tooltips only — never 12px elsewhere in the UI.
- Viewport meta does not include `user-scalable=no` or `maximum-scale=1`.
- Exactly one `<h1>` per page. Heading hierarchy does not skip levels.
- Every form input has an associated `<label>`. Required fields — and only those — carry `aria-required="true"`.
- Focus ring is present on `:focus-visible`: the Focus Block box-shadow (2px white inner + 4px `--color-brand-300` outer), or a 2px solid `--color-brand-300` outline with 2px offset on hand-built controls. White outer ring on dark, purple or gradient surfaces. `outline: none` only where the box-shadow replaces it. A `forced-colors` outline fallback is present (§5.2).
- Every target's hit area is at least 24×24px, and 44×44px on touch screens (§5a).
- Dynamic content uses `role="alert"` for errors or `role="status"` for notifications.
- All animations respect `prefers-reduced-motion`.
- Skip link is the first focusable element on the page.
- Semantic landmarks are present: `<header>`, `<nav>`, `<main>`, `<footer>` (Gen AI app screens have no footer — `design` §6.2).

---

ADS Accessibility Skill - WCAG 2.2 AA - cross-references: foundation - accessibility-checker - all component skills
