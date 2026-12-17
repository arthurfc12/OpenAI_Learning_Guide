---
name: accessibility-checker
description: "Audits any UI output for WCAG 2.2 AA compliance within the ADS framework. Prioritizes the three most common violations: alt text, colour contrast, and text size. Use whenever the user says \"audit this for accessibility,\" \"run an accessibility check,\" or asks for an ADS accessibility check. Also trigger proactively when the user has just built or shared a UI component, page, or HTML output and has not yet done an accessibility review."
metadata:
  version: "1.3"
  updated: "2026-12-01"
  author: "Juan Lasarte"
---

# ADS Accessibility Audit Skill

Invoke: ask "Run an ADS accessibility check on this" (with the plugin install, also `/ads:accessibility-checker`)

When invoked, examine the most recent output in the conversation (or explicitly provided code). Run every check below. Return a structured report using the format at the end of this file.

**Severity levels**

- **Error** - hard WCAG 2.2 AA violation. Must be fixed before delivery.
- **Warning** - risk of failure depending on context. Should be fixed.
- **Advisory** - best practice gap, not a WCAG failure. Fix when possible.

---

## Section 1 - Images and Alt Text

**1.1 Alt attribute presence**

- Every `<img>` has an `alt` attribute - absence is a hard error
- SVG images used as content have `role="img"` and `aria-label` or `<title>`
- CSS background images that convey information have an off-screen text alternative

**1.2 Alt attribute quality**

- Descriptive `alt` values match content and function - not the filename
- Decorative images use `alt=""` - not `alt="image"`, `alt="icon"`, or `alt=" "`
- Functional images (inside `<a>` or `<button>`) describe the destination or action
- Complex images: static chart images have a short `alt` plus a full description via `aria-describedby` or `<figcaption>`. Live charts follow `datavis` §0.9 — `aria-hidden` canvas, `<figcaption>` name, hidden summary, hidden data table with `scope` headers, `<output>` live region
- Text rendered as image must be replaced with real text

**1.3 Icon accessibility**

- Decorative icons beside text labels carry `aria-hidden="true"`
- Icon-only interactive elements have `aria-label` on the interactive element, not the icon
- Status icons (error, warning, success) are not the sole conveyor of meaning - pair with visible text

---

## Section 2 - Colour Contrast

**2.1 Minimum ratios (WCAG 2.2 AA)**

- 4.5:1 - normal text (below 24px regular, or below 18.7px bold)
- 3:1 - large text (24px+ regular, or 18.7px+ bold — WCAG's 18pt / 14pt bold; in ADS sizes: 24px+ at any weight, or 20px+ Semibold)
- 3:1 - UI components (interactive borders, focus rings, meaningful icons)

**2.2 Known ADS failures - flag these as hard errors**

- `--color-neutral-300` (#808080) on white - 4.0:1, fails normal text
- `--color-neutral-300` (#808080) on `--color-neutral-100` - 3.5:1, fails normal text
- `--color-neutral-300` (#808080) on `--color-neutral-500` - 4.1:1, fails normal text
- `--color-brand-300` (#A100FF) on `--color-neutral-500` - 3.1:1, fails normal text
- `--color-brand-400` on `--color-neutral-500` - 1.9:1, fails all text
- `--color-brand-500` on `--color-neutral-500` - 1.2:1, fails all text

Passes, don't flag: `--color-brand-300` (#A100FF) on white, and white on `--color-brand-300`, are 5.3:1 - they pass normal text.

**2.3 Colour as the only signal**

- Error states: red border alone fails - pair with icon and/or text
- Status badges: colour fill alone fails - include a text label
- Chart series: colour fill alone fails - include legend labels plus the tooltip and data table (or data labels)
- Required fields: always marked with `*` plus `aria-required="true"` - an unmarked required field, or an asterisk without `aria-required`, fails (`form-rules`)

**2.4 Focus ring contrast**

- Focus ring must achieve 3:1 against adjacent background
- ADS standard: the Focus Block - box-shadow, 2px white inner ring (`--focusblock-outline-inner-color`) + 4px `--color-brand-300` outer ring (`--focusblock-outline-outer-color-brand`). Kit components draw it themselves. On hand-built controls a `2px solid var(--color-brand-300)` outline with `outline-offset: 2px` also passes
- On dark, purple or gradient backgrounds the outer ring is white (or `--focusblock-outline-outer-color-neutral`) - a purple ring there fails 3:1

---

## Section 3 - Text Size

**3.1 Minimum sizes**

- Body copy: 16px minimum
- Supporting, helper, or label text: 14px minimum
- 12px is allowed only for chart axis labels and chart tooltips (`datavis`) - any other text under 14px is an error

**3.2 Scalability**

- `<meta viewport>` must not include `user-scalable=no` or `maximum-scale=1`
- Font size on `<html>` or `<body>` must not be set in `px` - use `%` or `rem`
- Fixed-height containers must not clip or truncate text at 200% zoom
- `white-space: nowrap` on body copy blocks text reflow - flag as warning

---

## Section 4 - Semantic HTML and Landmarks

**4.1 Interactive elements**

- `<button>` for actions - never `<div onClick>` or `<span onClick>`
- `<a href>` for navigation - never `<button>` styled as a link
- All interactive elements have a programmatic name: visible label, `aria-label`, or `aria-labelledby`

**4.2 Page structure**

- Exactly one `<h1>` per page
- Heading levels do not skip (e.g. h1 to h3 without h2)
- Required landmarks present: `<header>`, `<nav>`, `<main>`, `<footer>` - Gen AI app screens have no footer (`design` §6.2), so don't flag a missing `<footer>` there
- Multiple `<nav>` elements have distinct `aria-label` values
- Skip link is the first focusable element, linking to `<main>` or `id="main-content"`

**4.3 Tables**

- Data tables use `<table>` with `<th scope="col">` on header cells
- Tables have a visible `<caption>` or `aria-label`
- Layout tables use `role="presentation"` and no `<th>` elements

---

## Section 5 - Keyboard Navigation

**5.1 Reachability**

- All interactive elements reachable by Tab in logical order
- No element uses `tabindex` greater than 0
- Hidden or inactive panels, drawers, and modal backdrops remove content from tab order via `hidden` attribute or `tabindex="-1"`

**5.2 Focus visibility**

- `outline: none` without an accessible alternative is a hard error. The Focus Block box-shadow is that alternative - `outline: none` with a Focus Block on `:focus-visible` passes, don't flag it (`accessibility` §5.2)
- Focus ring: the Focus Block (see 2.4), or a `2px solid var(--color-brand-300)` outline with `outline-offset: 2px` on hand-built controls. Full-width rows and cells may inset it
- Box-shadow rings vanish in Windows forced-colours mode - no `@media (forced-colors: active) { :focus-visible { outline: 2px solid; } }` fallback is a warning

**5.2a Target size**

- Every interactive target's hit area is at least 24x24px (WCAG 2.2 2.5.8) - smaller is an error unless it's an inline link in a sentence or has 24px of spacing around it
- On touch screens, targets are 44x44px - smaller is a warning
- Measure the hit area (padding or pseudo-element included), not the visual size (`accessibility` §5a)

**5.3 Component keyboard behaviour**

- Modals: focus moves to modal on open, is trapped internally, and Escape closes and returns focus to trigger
- Dropdowns: ArrowDown/ArrowUp navigate, Enter/Space select, Escape closes
- Accordion: Enter/Space toggles, Tab moves to next header
- Tabs: ArrowLeft/ArrowRight navigate between tabs, panels activated on selection

---

## Section 6 - Forms

- Every input has an associated `<label>` via `for` + `id` - `placeholder` alone is a failure
- Required fields have `aria-required="true"`
- Error fields have `aria-invalid="true"` when validation fails
- Error messages are associated via `aria-describedby` and present in the DOM
- Error messages use `role="alert"` so they are announced by screen readers
- Personal data fields (name, email, tel, address) have `autocomplete` attributes

---

## Section 7 - Media

- Decorative images: `alt=""` and no `aria-label`
- `<video>` elements have captions (audio content) and audio descriptions (visual content)
- Audio-only content has a text transcript
- Auto-playing media provides a pause/stop control

---

## Section 8 - Motion and Animation

- All animations are wrapped in `@media (prefers-reduced-motion: reduce)` - missing override is an error
- No content flashes more than 3 times per second
- No animation runs indefinitely without a user-provided pause/stop control

---

## Section 9 - Dynamic and Live Content

- Toasts and success messages use `role="status"` (polite)
- Error alerts and critical messages use `role="alert"` (assertive)
- Regions that update asynchronously have `aria-live="polite"` or `aria-live="assertive"`
- Loading states carry `aria-busy="true"` on the updating region

---

## Report Format

Return findings in this structure. Never use tables or pipe characters.

### ADS Accessibility Audit - [Component or Page name]

**Errors** (hard WCAG 2.2 AA violations - fix before delivery)

- Error 1. Section 1.1. Location: `<img src="hero.jpg">` line 42. Issue: Missing alt attribute. Fix: Add `alt="..."` describing the image content.
- Error 2. Section 2.1. Location: `.card__subtitle`. Issue: `--color-neutral-300` on white at 4.0:1, fails normal text. Fix: Replace with `--color-neutral-400` (7.5:1).

**Warnings** (risk of failure depending on context - should fix)

- Warning 1. Section 3.2. Location: `.hero`. Issue: `white-space: nowrap` on body copy blocks text reflow at zoom.

**Advisory** (best practice gaps - fix when possible)

- Advisory 1. Section 4.2. Location: first element inside `<body>` (top of page). Issue: No skip link present. Note: the skip link must be the first focusable element on the page — placing it at the footer is incorrect.

**Passed checks**

- Section 1.1 - all images have meaningful alt attributes
- Section 2.1 - all checked pairings pass minimum contrast ratios
- [list all clean areas]

**Summary**

X errors. X warnings. X advisories. X checks passed.

Conformance: Passes AA or Fails AA - list any blocking errors.

---

If zero errors and zero warnings:

Accessibility audit passed - WCAG 2.2 AA conformance met. [List all checked sections and confirm they passed.]

---

ADS Accessibility Audit Skill. WCAG 2.2 AA. Cross-references: accessibility, foundation, checker.
