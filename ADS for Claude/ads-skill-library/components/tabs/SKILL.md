---
name: tabs
description: "ADS Tabs component: anatomy, states, tokens, motion, and accessibility. Use when building tabbed navigation or switching between views on the same page."
---

# ADS Tabs

This skill covers the ADS Tab component. It depends on `foundation` — all token values, spacing rules, motion, and accessibility rules defined there apply here.

> Always run the **Pre-build Checklist** from `foundation` before finalising any tab instance.

---

## 1. Tab

### 1.1 Overview

The Tab component organises related content into sections that share the same space. Users navigate between panels by clicking tab buttons; only one panel is visible at a time. Tabs are not a replacement for navigation — they filter views within a single page or section, not between pages.

ADS Hub page: `Components/Tab.html` (Hub only — not shipped with this plugin).
Native web components: `ads-spec-tab.js` (registers `<ads-tab>` and `<ads-tab-item>`).

The component has two elements:
- **`<ads-tab>`** — the parent wrapper that renders the tab button bar and manages selection state.
- **`<ads-tab-item>`** — a content pane element. Its `label` attribute becomes the text of the tab button; its content is the panel body. Multiple `<ads-tab-item>` children are slotted into `<ads-tab>`.

---

### 1.2 When to Use

| Situation | Recommendation |
|---|---|
| Multiple views of the same data or object | Tab — e.g. "Overview / Details / History" on a record page |
| Filtering content without a page reload | Tab — keeps context, avoids navigation overhead |
| Step-by-step flows where steps have ordering and progression | Step indicator (not tabs) |
| Radically different pages or destinations | Top-level navigation (not tabs) |
| More than ~7 tab items | Consider a sidebar or drop-down navigation instead |

---

### 1.3 When Not to Use

- **Don't use tabs for page navigation** — tabs switch panels within one context; links go to different destinations.
- **Don't use tabs as wizard steps** — if a user must complete panels in order, use a step indicator with explicit forward/back controls.
- **Don't use tabs to hide required content** — every tab panel must stand on its own. If the user must see both panels together, do not use tabs.
- **Don't stack tab rows** — never place one `<ads-tab>` above another. Use a single level of tabs with fewer items, or a different pattern (side navigation, accordion).
- **Don't put too much content inside a tab label** — labels should be 1–3 words.

---

### 1.4 Sizes

| Size | Height | Typography | Use when |
|---|---|---|---|
| `sm` | 32px | `--typeramp-uitext-sm-*` (14px / 16px line-height) | Dense data-heavy UIs, tables, dashboard panels |
| `md` (default) | 48px | `--typeramp-uitext-md-*` (16px / 20px line-height) | Standard product interfaces |
| `lg` | 64px | `--typeramp-uitext-lg-*` (18px / 20px line-height) | Marketing pages, hero sections, large-canvas apps |

Each size uses its corresponding UI Text ramp — font-size, line-height, and letter-spacing all shift with size. Horizontal padding is `--global-gap-md` (24px) and vertical padding is `--global-gap-2xs` (4px) for all sizes.

---

### 1.5 Variants / Colour

| Variant | Use when |
|---|---|
| Default (brand) | Standard light or dark surfaces — purple underline on selected |
| Inverse | On brand/gradient/dark background — white underline on selected |

There is no explicit `variant` attribute on the component. Apply the `inverse` boolean attribute to `<ads-tab>` to switch to the inverse colour scheme:

```html
<ads-tab inverse>...</ads-tab>
```

**No separator rule by default.** Don't draw a full-width horizontal rule under the tab bar. Add one only when the tab bar sits on a background that makes the individual underlines hard to read.

---

### 1.6 Alignment

| `align-tabs` | Behaviour |
|---|---|
| `start` (default) | Tabs left-aligned (flex-start) |
| `center` | Tabs centred |
| `end` | Tabs right-aligned |

---

### 1.7 Orientation

| `orientation` | Behaviour |
|---|---|
| `horizontal` (default) | Tab bar runs left-to-right above the content panel |
| `vertical` | Tab bar stacks on the left; underline moves to the right edge of the tab bar |

Vertical tabs are suited to record detail pages or settings panels where the label list is long and stable.

---

### 1.8 Props / API

**`<ads-tab>` attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Controls tab button height |
| `align-tabs` | `"start" \| "center" \| "end"` | `"start"` | Tab bar alignment |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | Stacking direction |
| `activetabid` | number | `0` | Zero-based index of the currently selected tab. Can be set externally to programmatically switch tabs |
| `inverse` | boolean | absent | Switches to the inverse (white-on-dark) colour scheme |
| `icon-position` | `"leading" \| "trailing"` | `"leading"` | Where item icons sit relative to the label, for every tab in the group (§3) |

**`<ads-tab-item>` attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `label` | string | `""` | The tab button text. Keep to 1–3 words |
| `disabled` | boolean | absent | Greys out the tab button and prevents selection |
| `href` | string | absent | Turns the tab into an external link (`<a>`) that opens in a new tab. It never switches panels. |

**`<ads-tab>` slots:**

| Slot | Description |
|---|---|
| (default) | The `<ads-tab-item>` children |
| `actions` | Optional trailing content at the end of the tab row — for example external-link icon buttons. It takes its own space, so tabs scroll before they overlap it. Hidden when empty and in vertical orientation. |

**`<ads-tab-item>` slots:**

| Slot | Description |
|---|---|
| (default) | The panel content |
| `icon` | An optional `<svg slot="icon">`, copied into the tab button (§3) |

**Shadow parts (`<ads-tab>`):** `nav` (the whole tab row), `actions`, `tab` (each tab button or link) and `panel` (the content area). Use `::part(nav)` for page-level treatments such as `position: sticky`.

**Events (dispatched by `<ads-tab>`):**

| Event | Detail | Fired when |
|---|---|---|
| `adsTabChanged` | `{ activeId, currentSelectedTab }` | Tab changes — cancelable via `event.preventDefault()` |
| `activeTabIdChanged` | `{ activeTabId }` | `activetabid` attribute changes (from user click or external set) |

`<ads-tab-item>` also fires `tabPropChanged` when its `label`, `disabled` or `href` changes. It is internal — the parent uses it to rebuild the tab bar. Don't listen for it.

---

### 1.9 Accessibility

```
□ role="tablist" on the <ul> tab bar
□ The tablist has an accessible name describing what the tabs control —
  aria-label, or aria-labelledby pointing at a visible heading
□ role="tab" on each <button>
□ role="presentation" on each <li> wrapper
□ aria-selected="true" on the active tab button; "false" on all others
□ aria-controls="ads-panel-N" links each button to its content panel by ID
□ tabindex="0" on the active tab; tabindex="-1" on all others (roving tabindex)
□ Arrow key navigation: Left/Right (horizontal) or Up/Down (vertical) moves focus
  and selection, wrapping around the list and skipping disabled items
□ Enter and Space also activate the focused tab
□ :focus-visible focus ring: outline 2px solid var(--global-border-color-focus, #A100FF), outline-offset: 2px
□ Panel content: no special role needed; it is just a content region.
  If the panel itself is a landmark (e.g. a form), add an appropriate role there.
```

> **Known issue — `<ads-tab>` can't name its tablist (Hub component).** The tablist
> lives in the component's shadow DOM, and `aria-label` / `aria-labelledby` on
> `<ads-tab>` don't reach it, so the "accessible name" item above can't be met with
> the kit component. Until the Hub fixes it: put a visible heading directly above the
> tabs that says what they switch between, so the context is clear on screen and in
> the reading order. Logged in `HUB-REVIEW.md`.

---

### 1.10 Token Mapping

**Typography tokens (size-specific UI Text ramp):**

| Size | Token | Value |
|---|---|---|
| SM | `--typeramp-uitext-sm-font-size` / `line-height` / `letter-spacing` | 14 / 16 / -0.28 |
| MD | `--typeramp-uitext-md-font-size` / `line-height` / `letter-spacing` | 16 / 20 / -0.32 |
| LG | `--typeramp-uitext-lg-font-size` / `line-height` / `letter-spacing` | 18 / 20 / -0.36 |

Sizes and line heights are px lengths and letter-spacing values are px — use the tokens directly with `var()`.

**Semantic spacing tokens:**

| Role | Token | Value |
|---|---|---|
| Vertical padding | `--global-gap-2xs` | 4px |
| Horizontal padding | `--global-gap-md` | 24px |
| Icon-to-label gap | `--global-gap-xs` | 12px |

**Motion tokens:**

| Role | Token | Value |
|---|---|---|
| Transition duration | `--duration-fast` | 150ms |
| Transition easing | `--easing-standard` | `cubic-bezier(0, 0, 0.58, 1)` |

**Colour and underline tokens:**

| CSS custom property | Light value | Role |
|---|---|---|
| `--tab-height-sm/md/lg` | 32/48/64px | Tab minimum heights |
| `--tab-text-brand-rested` | `var(--color-neutral-400)` | Label — rested |
| `--tab-text-brand-selected` | `var(--color-neutral-black)` | Label — selected |
| `--tab-text-brand-inactive` | `var(--color-neutral-400)` | Label — disabled |
| `--tab-underline-width` | `2px` | Indicator thickness |
| `--tab-underline-brand-selected` | `var(--color-brand-core-300)` | Sliding indicator colour |
| `--tab-underline-brand-hover` | `var(--color-brand-core-300)` | Hover colour (same as selected) |
| `--tab-background-brand-inactive` | `var(--color-neutral-200)` | Background — disabled tab |
| `--tab-text-inverse-rested/selected` | `var(--color-neutral-white)` | Inverse labels |
| `--tab-underline-inverse-selected` | `var(--color-neutral-white)` | Inverse indicator |
| `--tab-underline-inverse-hover` | `var(--color-neutral-white)` | Inverse hover (same as selected) |

---

### 1.11 Implementation Notes

**Sliding indicator (horizontal mode):**

A single `.tab-indicator` div lives inside `.ads-tab-bar`. When the user hovers a tab, the indicator slides from the currently selected tab to the hovered tab. On mouse-leave it returns to the selected tab. Clicking commits the indicator at its current position. JS uses `getBoundingClientRect()` to measure each button's position and updates `transform: translateX(Xpx)` + `width: Wpx` for GPU-accelerated motion. Disabled tabs are excluded — hovering them does not move the indicator.

In vertical orientation the shared bottom indicator is hidden; each tab uses a `::after` pseudo-element on its right edge with `transform: scaleY()` for a top-to-bottom reveal.

**Basic markup (web component):**
```html
<!-- Load once per page, after spec-tokens.css -->
<script src="ads-spec-tab.js"></script>

<!-- Default: md size, start alignment, horizontal, brand colour -->
<ads-tab>
  <ads-tab-item label="Overview">Content for Overview</ads-tab-item>
  <ads-tab-item label="Details">Content for Details</ads-tab-item>
  <ads-tab-item label="History">Content for History</ads-tab-item>
  <ads-tab-item label="Archived" disabled>Content for Archived</ads-tab-item>
</ads-tab>

<!-- Large, centred -->
<ads-tab size="lg" align-tabs="center">
  <ads-tab-item label="Tab 1">...</ads-tab-item>
  <ads-tab-item label="Tab 2">...</ads-tab-item>
</ads-tab>

<!-- Inverse — use on brand/gradient backgrounds -->
<ads-tab inverse>
  <ads-tab-item label="Tab 1">...</ads-tab-item>
  <ads-tab-item label="Tab 2">...</ads-tab-item>
</ads-tab>

<!-- Vertical orientation -->
<ads-tab orientation="vertical">
  <ads-tab-item label="Overview">...</ads-tab-item>
  <ads-tab-item label="Settings">...</ads-tab-item>
</ads-tab>
```

**Programmatic tab control:**
```javascript
const tab = document.querySelector('ads-tab');

// Switch to the third tab (zero-based index)
tab.activeTabId = 2;

// Listen for tab changes
tab.addEventListener('adsTabChanged', (e) => {
  console.log('Changed from', e.detail.activeId, 'to', e.detail.currentSelectedTab);
});

// Prevent a tab change (e.g. unsaved changes guard)
tab.addEventListener('adsTabChanged', (e) => {
  if (hasUnsavedChanges) e.preventDefault();
});
```

---

### 1.12 Constraints & Guardrails

| ✅ DO | ❌ DON'T |
|---|---|
| Use tabs to show multiple views of the same subject | Use tabs to navigate between different destinations |
| Keep labels short — 1–3 words | Write long descriptive phrases as tab labels |
| Match tab size to the surrounding UI density | Mix sizes within the same tab group |
| Use inverse only on brand/gradient/dark backgrounds | Place inverse tabs on a white or light surface |
| Use keyboard arrow keys to move between tabs | Require clicking as the only selection method |
| Pair a disabled tab with a tooltip explaining why | Leave users guessing why a tab is greyed out |
| Use one tab row per context | Stack multiple tab groups vertically |
| Use 2–7 tabs per group; past 7, switch to a sidebar or dropdown navigation | Put 8+ tabs in a single row |
| Keep exactly one tab selected at all times | Leave the group with no selected tab |
| Use `size="sm"` on mobile to save height | Let the tab bar wrap onto a second row — shorten labels, cut tabs, or use a scrollable bar (§2) instead |

---

## 2. Scrollable Tab Bar

The kit's `<ads-tab>` scrolls on its own. When the tabs are wider than the space they have (horizontal orientation only), prev/next arrow buttons appear at the ends of the bar. There is no attribute to set and no markup to add.

### 2.1 When to Use

Let the bar scroll only when the number of tabs is variable or context-driven and cannot be safely capped at 7. Never rely on it as a workaround for poor information architecture — prefer reducing the tab count first.

### 2.2 Scroll Arrow Buttons (what the kit renders)

| Property | Value |
|---|---|
| Element | Built-in `<button>`s styled with the ghost icon-button tokens — `--button-ghost-*-neutral` on light bars, `--button-ghost-*-inverse` on `inverse` bars |
| Icon | Material Sharp `chevron_left` / `chevron_right` — 20px in SM/MD bars, 24px in LG |
| Size | Full bar height (48px at MD) × `--button-icon-width-{size}` (32 / 40 / 52px for SM / MD / LG) |
| Position | At each end of the tab row, outside the scrolling area; before any `slot="actions"` content |
| Visibility | Both shown only while the tabs overflow. The arrow at the scroll limit stays in place but is disabled (dimmed), so the tabs don't shift |
| Name | `title="Scroll tabs left"` / `"Scroll tabs right"` |

### 2.3 Scroll Behaviour

- Each press scrolls by about 80% of the visible bar width.
- Scrolling is smooth, and instant when the user has turned on reduced motion.
- Swipe and trackpad scrolling also work; the arrows show on touch screens too.
- Selecting a tab (click, ←/→, or `activetabid`) scrolls it into view.
- The kit draws no fade on the edges — the arrows are the only overflow cue.

### 2.4 Accessibility

```
□ The arrows are kept out of the tab order (tabindex="-1") and hidden from
  assistive tech (aria-hidden="true") — every tab is reachable with ←/→
□ The tab list stays a single keyboard stop (roving tabindex) — arrows add no tab stops
□ A tab focused with the keyboard scrolls into view automatically
```

---

## 3. Tab with Icon

Tabs can display a leading or trailing icon alongside the label. Icons add visual context — use them when the icon reliably communicates the tab's subject without text.

### 3.1 Anatomy

```
[ ← Icon ]  Label         ← leading icon (icon-position="leading")
  Label  [ Icon → ]       ← trailing icon (icon-position="trailing")
```

### 3.2 Props / API

| Attribute | Type | Default | Description |
|---|---|---|---|
| `icon-position` (on `<ads-tab>`) | `"leading"` \| `"trailing"` | `"leading"` | Places each item's icon before or after the label. Set once on the group. |

**Slot:** `<svg slot="icon" aria-hidden="true">` — place inside `<ads-tab-item>`.

### 3.3 Icon Sizes

| Tab size | Icon size | Token |
|---|---|---|
| `sm` | 16px | Icon/XS |
| `md` | 20px | Icon/SM |
| `lg` | 24px | Icon/MD |

Icon is `currentColor` — it inherits the tab label colour for each state (rested, hover, selected, disabled) automatically.

### 3.4 Rules

- Use either leading or trailing — never both on the same tab item.
- Icon must reinforce the label — never replace it. Labels are always required.
- Apply the same `icon-position` to every tab in a group for visual consistency.

---

## 4. Count Chip

Count chips (a numeric badge after the tab label) **aren't supported.** Neither `<ads-tab>` nor `<ads-tab-item>` has a `count` attribute, and the item `label` is escaped as plain text, so you can't put a badge inside the tab button.

- Don't build a count chip by hand or overlay one on the tab.
- If the design needs a count, put it in the label text: `label="Tasks (3)"`. Hide the count when it is 0.
- If the design asks for a chip, flag it in your summary.
