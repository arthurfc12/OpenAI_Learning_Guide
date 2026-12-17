---
name: progress
description: "ADS progress and loading states: Progress Indicator (`<ads-progress>`, bar or ring, ads-spec-progress.js), Loader spinner (`<ads-loader>`, ads-spec-loader.js) and Skeleton placeholder (`<ads-skeleton>`, ads-spec-skeleton.js). Covers attributes, sizes, variants, motion, tokens, and accessibility. Use when showing progress, loading, busy, or placeholder states."
---

# ADS Progress and Loading States

This skill covers the three ADS loading-state components: the Progress Indicator `<ads-progress>`, the Loader `<ads-loader>` and the Skeleton `<ads-skeleton>`. It depends on `foundation` — all token values, spacing rules, motion, and accessibility rules defined there apply here.

> Always run the **Pre-build Checklist** from `foundation` before finalising any loading state.

**Use the kit components.** Don't build a progress bar, spinner or shimmer by hand.

| File (in `kit/spec-components/`) | Defines | Needs |
|---|---|---|
| `ads-spec-progress.js` | `<ads-progress>` | Nothing else |
| `ads-spec-loader.js` | `<ads-loader>` | Nothing else |
| `ads-spec-skeleton.js` | `<ads-skeleton>` | Nothing else |

None of the three fires events or has slots.

---

## 0. Which one to use

| Situation | Use |
|---|---|
| You know how far along the task is (upload, multi-step job, quota) | Progress — `<ads-progress>` (§1) |
| The wait has no known length (submit, fetch, AI generation) | Loader — `<ads-loader>` (§2) |
| Content is on its way and you know its shape (cards, lists, profile) | Skeleton — `<ads-skeleton>` (§3) |
| The action finishes in under 300ms | Nothing — an indicator that flashes is noise |

Replace any of them with the content, or an error message, as soon as the wait ends.

---

## 1. Progress Indicator

### 1.1 Overview

The Progress Indicator shows a value from 0 to 100 as a horizontal bar or a circular ring. Use it when the system knows how much of a task is done.

```html
<script src="ads-spec-progress.js"></script>

<!-- Bar with label and percentage -->
<ads-progress value="72" label="Uploading report.pdf" show-label show-value></ads-progress>

<!-- Ring -->
<ads-progress variant="ring" value="45" size="lg" color="success" label="Profile complete" show-value></ads-progress>
```

Update `value` from your code as the task moves. The fill animates to the new value.

### 1.2 Anatomy

```
BAR                                     RING
Label                          72%        ╭───╮
████████████████████░░░░░░░░░░░░         │45%│
↑ fill                ↑ track             ╰───╯
                                          Label
```

| Part | Notes |
|---|---|
| Track | `--progress-track-color`. Square corners |
| Fill | Colour from `color`. Square end |
| Label | Shown only with `show-label`. Above the bar on the left, or under the ring. Always used as the accessible name |
| Value | Shown only with `show-value`. Above the bar on the right, or inside the ring (`md` and `lg` only) |

### 1.3 Props / API

| Attribute | Type | Default | Description |
|---|---|---|---|
| `variant` | `"bar"` \| `"ring"` | `"bar"` | The visual form |
| `value` | number, 0–100 | `0` | Progress amount. Values outside 0–100 are clamped |
| `size` | `"sm"` \| `"md"` \| `"lg"` | `"md"` | Bar height 4 / 8 / 12px. Ring diameter 40 / 64 / 80px, stroke 4 / 6 / 8px |
| `color` | `"brand"` \| `"success"` \| `"warning"` \| `"critical"` | `"brand"` | Fill colour. Use status colours for their meaning only |
| `label` | string | `"Progress"` | What is progressing. Always the accessible name; shown only with `show-label` |
| `show-label` | boolean (presence) | absent | Shows the label |
| `show-value` | boolean (presence) | absent | Shows the percentage. On a `sm` ring it never shows — too small |

The bar fills the width of its container. The ring sizes itself.

### 1.4 Tokens

| Part | Token |
|---|---|
| Track | `--progress-track-color` |
| Fill | `--progress-fill-brand`, `--progress-fill-success`, `--progress-fill-warning`, `--progress-fill-critical` |
| Bar height | `--progress-height-sm`, `--progress-height-md`, `--progress-height-lg` |
| Ring size and stroke | `--progress-ring-size-*`, `--progress-ring-stroke-*` (the component uses the same values) |
| Label text | `--progress-label-color`, body/SM size |
| Value text | `--progress-value-color`, Semibold |
| Fill motion | `--duration-moderate`, `--easing-moderate` |

> **Known issue — fill motion (Hub component).** The bar fill animates `width`, which `foundation` §7 doesn't allow (it should scale with `transform`), and the fill's colour change uses `linear` easing instead of an ADS easing token. Both come from `ads-spec-progress.js`. Use the component as it is — don't restyle the fill — and flag it in your summary.

### 1.5 Accessibility

| Rule | Detail |
|---|---|
| Role | The component sets `role="progressbar"` on itself, with `aria-valuemin="0"`, `aria-valuemax="100"` and `aria-valuenow` |
| Name | `label` becomes `aria-label`. Always set a specific label, even when it isn't shown |
| Hidden duplicates | The visible label and percentage are `aria-hidden` — the ARIA values carry them |
| Colour | Don't rely on the fill colour alone for status. Say it in the label or nearby text |

### 1.6 Do and don't

| Do | Don't |
|---|---|
| Use Progress when the percentage is real | Fake a percentage for a wait of unknown length — use the Loader |
| Set a specific `label` ("Uploading 3 of 5 files") | Leave the default "Progress" |
| Use `color` for status (success when done, critical on failure) | Use status colours for decoration |
| Show `show-value` when the number helps the user decide | Show the value on a `sm` ring — it won't render |

---

## 2. Loader

### 2.1 Overview

The Loader is a two-ring spinner. It tells the user the system is working on something of unknown length. It doesn't block the page — if the user must wait, disable the controls yourself.

The two rings spin in opposite directions at different speeds (outer: 1s clockwise; inner: 0.5s counter-clockwise). Both use a smooth speed curve with no dead stop between cycles.

ADS Hub page: `Components/Loader.html` (Hub only — not shipped with this plugin).

```html
<script src="ads-spec-loader.js"></script>

<!-- Spinner only; screen readers hear "Loading" -->
<ads-loader></ads-loader>

<!-- Large spinner with a visible label -->
<ads-loader size="lg" show-label label="Generating your summary…"></ads-loader>

<!-- On a brand or gradient background -->
<ads-loader variant="inverse" show-label label="Please wait"></ads-loader>
```

The button's loading state uses `<ads-loader>` inside the button — see `buttons` §1.9. Don't add a second loader next to a loading button.

### 2.2 When to use

| Situation | Rationale |
|---|---|
| Full-page loading state | A new route or view is loading before content is available |
| Submitting a form or triggering a slow action | Confirms the action was received and the system is working |
| Loading within a specific element (table, card, panel) | Scoped indicator for an element waiting on data |
| AI or LLM generation in progress | Sustained indicator for work of unpredictable length |

### 2.3 When not to use

- **Actions under 300ms** — a loader that flashes and disappears creates noise.
- **Progress with a known percentage** — use the Progress Indicator (§1).
- **Content placeholders** — use the Skeleton (§3) where you know the content's shape.
- **Error states** — once an error occurs, replace the loader with an error message.

### 2.4 Anatomy

```
[ ① Outer ring ]    ← wider, clockwise, slower (1s)
  [ ② Inner ring ]  ← narrower, counter-clockwise, faster (0.5s)
[ ③ Label ]         ← always in the DOM; visually hidden unless show-label is set
```

| Part | Required | Notes |
|---|---|---|
| Outer ring | Yes | 210° arc with tapered ends; clockwise |
| Inner ring | Yes | 150° arc with tapered ends; counter-clockwise; starts 180° offset |
| Label | Always in the DOM | Visually hidden by default. `show-label` shows it to the right of the rings |

### 2.5 Variants

| Variant | Use case | Notes |
|---|---|---|
| `brand` | Default — any standard light or dark surface | Brand purple outer ring, light grey inner ring (Neutral 300 light, Neutral 200 dark) |
| `neutral` | When brand purple lacks contrast against the surface | Black outer ring and Neutral 300 inner ring in light mode; white outer ring and Neutral 200 inner ring in dark mode |
| `inverse` | On brand or gradient backgrounds only | Always white rings and white label. Does not adapt to theme |

**Don't place `inverse` on a light surface** — the white rings will be invisible.

### 2.6 Sizes

| Size | Outer ring | Typical use |
|---|---|---|
| `xxs` | 16px | Inside an icon button or tight component |
| `xs` | 24px | Inside a small component (chip, badge area) |
| `sm` | 32px | Inside a standard-height component (table row, input) |
| `md` | 48px | Default — section or panel loader |
| `lg` | 64px | Full-page loader or prominent loading state |

The label type ramp follows the size: body/XS for `xxs` and `xs`, then body/SM, body/MD and body/LG.

> **Known issue — 12px loader label (Hub component).** At `xxs` and `xs` the visible label is body/XS (12px), below the 14px floor outside charts. Don't use `show-label` at those sizes — they sit inside components, where the surrounding text or the button label says what is loading. Use `sm` or larger when the label must be seen.

### 2.7 Props / API

| Attribute | Type | Default | Description |
|---|---|---|---|
| `label` | string | `"Loading"` | Accessible label text. Always in the DOM for screen readers; `show-label` controls whether it is seen. Make it specific for longer waits ("Generating report…") |
| `size` | `"xxs"` \| `"xs"` \| `"sm"` \| `"md"` \| `"lg"` | `"md"` | Ring diameter, ring thickness, gap and label type ramp. An unknown value falls back to `md` |
| `variant` | `"brand"` \| `"neutral"` \| `"inverse"` | `"brand"` | Ring colours (`--loadingindicator-color-{variant}-outer/inner`). An unknown value falls back to `brand` |
| `show-label` | boolean (presence) | absent | Shows the label text next to the spinner |

**Shadow part:** `base` — the `.loader` wrapper. **No slots, no events.** The Loader has no hover, focus or active states.

### 2.8 Behaviour

- Any attribute change re-renders the component.
- **Dark mode** (`data-theme="dark"` on any ancestor): `brand` and `neutral` adapt through their tokens. `inverse` stays white.

> **Known issue — reduced motion.** The Loader keeps spinning when the user has turned on reduced motion. It has no `prefers-reduced-motion` rule, and the page-level rule in `accessibility` §7 can't reach inside its shadow DOM. Keep loaders small and short-lived, show the label for long waits, and note this in the build summary.

### 2.9 Tokens

Size tokens are px values. The component uses them directly.

| Part | Token |
|---|---|
| Outer ring | `--loadingindicator-outer-width-{size}`, `--loadingindicator-outer-height-{size}`, `--loadingindicator-outer-border-{size}` |
| Inner ring | `--loadingindicator-inner-width-{size}`, `--loadingindicator-inner-height-{size}`, `--loadingindicator-inner-border-{size}` |
| Spinner-to-label gap | `--loadingindicator-gap-xs` (also used by `xxs`), `-sm`, `-md`, `-lg` |
| Ring colours | `--loadingindicator-color-brand-outer`, `-brand-inner`, `-neutral-outer`, `-neutral-inner`, `-inverse-outer`, `-inverse-inner` |
| Label | `--typeramp-body-{xs\|sm\|md\|lg}-*`, `--global-text-body-color-primary` |

### 2.10 Accessibility

| Rule | Detail |
|---|---|
| `role="status"` | Set on the inner wrapper — screen readers treat it as a live status region |
| `aria-live="polite"` | Announces the label without interrupting the user |
| `aria-busy="true"` | Marks the loading state |
| Label always in the DOM | Without `show-label` the label is visually hidden but still read out |
| Custom label | Set `label` for longer or specific waits: `label="Generating your report…"` |
| Decorative rings | The rings are `aria-hidden` — the label carries the meaning |

### 2.11 Do and don't

| Do | Don't |
|---|---|
| Default to `variant="brand"` on standard surfaces | Use `inverse` on light surfaces |
| Use `size="xxs"` or `size="xs"` inside components | Put an `md` or `lg` loader inside a button or table cell |
| Set a descriptive `label` for long or specific waits | Leave "Loading" when the wait has a specific name |
| Use `show-label` for long-running work | Show the label for near-instant work |
| Replace the loader with content or an error when done | Leave the loader spinning after the work has finished |

---

## 3. Skeleton

### 3.1 Overview

The Skeleton is a grey placeholder with a shimmer. It stands in for content while it loads, so the layout stays put and the user knows content is coming — not missing.

```html
<script src="ads-spec-skeleton.js"></script>

<!-- A card loading: avatar, heading, three lines of text -->
<div aria-busy="true">
  <ads-skeleton variant="circle" width="48" aria-label="Profile photo loading"></ads-skeleton>
  <ads-skeleton variant="heading" width="60%" aria-label="Name loading"></ads-skeleton>
  <ads-skeleton variant="text" lines="3" aria-label="Description loading"></ads-skeleton>
</div>

<!-- Image or chart area -->
<ads-skeleton variant="rect" height="200px" aria-label="Chart loading"></ads-skeleton>
```

Match each skeleton to the size and position of the real content. Swap them all for the content in one go when it arrives.

### 3.2 Variants

| Variant | Shape | Default height |
|---|---|---|
| `text` *(default)* | A line of text. With `lines`, a stack of lines; the last is 60% wide | 16px (`--skeleton-line-height-text`) |
| `heading` | A heading line | 28px (`--skeleton-line-height-heading`) |
| `circle` | A circle — for avatars | Same as `width` |
| `rect` | A block — for images, charts, media | 160px |

### 3.3 Props / API

| Attribute | Type | Default | Description |
|---|---|---|---|
| `variant` | `"text"` \| `"heading"` \| `"circle"` \| `"rect"` | `"text"` | Shape of the placeholder |
| `width` | CSS length | `"100%"` | Any CSS width. A plain number is read as px (`"48"` → 48px) |
| `height` | CSS length | per variant | Overrides the variant's default height |
| `lines` | number | `1` | Number of text lines. Only for `variant="text"` |
| `no-animate` | boolean (presence) | absent | Turns off the shimmer |
| `aria-label` | string | `"Loading…"` | Describe what is loading. The component sets `role="img"` and this default only if you don't |

**Shadow part:** `bar` — each placeholder bar (`ads-skeleton::part(bar)`). **No slots, no events.**

### 3.4 Motion and tokens

- The shimmer sweeps left to right every 1.4s (`--motion-slow-duration` × 2) with `--easing-standard`.
- It stops when the user has reduced motion turned on, or with `no-animate`.

| Part | Token |
|---|---|
| Base fill | `--skeleton-base` (`--global-background-surface-secondary`) |
| Shimmer | `--skeleton-shimmer` (stronger in light mode, subtler in dark) |
| Corners | `--skeleton-corner-radius` (4px) |
| Line heights | `--skeleton-line-height-text`, `--skeleton-line-height-heading` |
| Gap between lines | `--skeleton-gap` (`--global-gap-2xs`) |

> **Known discrepancy — rounded corners.** The kit gives skeleton bars 4px corners (`--skeleton-corner-radius`). `foundation` §5 says everything is square by default and that no component uses the 4px radius. Use the component as it is — don't override `::part(bar)` to square it without a Hub decision.

### 3.5 Accessibility

- Give each skeleton, or its container, a label that says what is loading.
- Mark the loading region `aria-busy="true"` and remove it when the content arrives.
- For many skeletons in one region, consider one label on the container and `aria-hidden="true"` on the individual skeletons, so screen readers don't repeat "loading" many times.

### 3.6 Do and don't

| Do | Don't |
|---|---|
| Match skeleton shapes to the real layout | Show a generic block that jumps when content arrives |
| Use the Skeleton for content with a known shape | Use it for an action's result — use the Loader |
| Replace all skeletons at once when data arrives | Leave skeletons on screen after an error — show the error |
| Use `circle` only for avatar placeholders | Use `circle` for buttons or other controls |
