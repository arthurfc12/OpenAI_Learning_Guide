---
name: drawer
description: "ADS Drawer component: anatomy, tokens, CSS classes, HTML structure, JavaScript behaviour, and accessibility for panels that slide in over the page. Use when building a drawer, side sheet, or slide-out panel."
---

# ADS Drawer

This skill covers the ADS Drawer component. It depends on `foundation` — all token values, radius rules, spacing, motion, and accessibility rules defined there apply here.

> Always run the **Pre-build Checklist** from `foundation` before finalising any Drawer instance.

## Implementation options

| Option | When to use | Source |
|---|---|---|
| **`<ads-drawer>` web component** | All new prototype pages and production consumers | `ads-spec-drawer.js` |
| Vanilla HTML/CSS/JS pattern | Legacy reference, documentation, or environments where custom elements aren't available | Page CSS + an inline controller script (the ADS Hub's `Components/Drawer.html` shows one; Hub only) |

**For new work, use the web component.** Sections 5–6 below cover both implementations.

---

## 1. Drawer

### 1.1 Overview

A Drawer is a panel that slides in from the right edge of the viewport, anchored to the full height of the screen. It is backed by a semi-transparent scrim that prevents interaction with the rest of the page. The drawer is used to expose supplementary content, settings panels, or detail views without navigating away from the current context.

ADS Hub page: `Components/Drawer.html` (Hub only — not shipped with this plugin).

**Drawer vs Modal vs Side Panel:**

| | Drawer | Modal | Side Panel |
|---|---|---|---|
| Trigger | Explicit user action | System or user action | Layout element |
| Blocks page | Yes (via scrim) | Yes (via scrim) | No |
| Animation | Slide from edge | Fade in center | Static |
| Exit mechanism | Close button + scrim click + Escape | Close button + Escape | N/A |
| Content | Supplementary / detail | Critical decision | Persistent navigation |

---

### 1.2 When to Use

| Situation | Rationale |
|---|---|
| Show detail for a selected list item without leaving the list | Keeps context visible and enables fast item switching |
| Edit a record inline with low interruption | Less disruptive than a full-page transition |
| Expose settings or filters alongside main content | User can see effect of changes in real time |
| Step through a multi-part form on a complex page | Keeps the underlying page orientation visible |

---

### 1.3 When Not to Use

- **Don't use for critical, blocking decisions** — use a Modal instead when the user must make a choice before proceeding.
- **Don't use for persistent global navigation** — the always-visible top nav and sidebar nav are not drawers; use the dedicated navigation components. The one exception: a left-edge nav drawer (`edge="left"`) opened from the header's `nav-drawer` Menu button (`header` §1.7) is the correct pattern for a full navigation menu.
- **Don't use when the content requires the full viewport** — use a new page or full-screen overlay instead.
- **Don't stack drawers** — one drawer at a time. Close the current drawer before opening a new one.

---

### 1.4 Exit Mechanisms

A drawer **must always provide a visible, reachable way to close**. The component supports three exit mechanisms:

1. **Close button** — always present in the drawer header; never remove it.
2. **Overlay click** — clicking the scrim outside the panel closes the drawer.
3. **Escape key** — pressing `Escape` closes the drawer and returns focus to the trigger.

All three must be wired up in every implementation. Removing any one of them fails the ADS accessibility requirement.

---

## 2. Anatomy

```
┌────────────────────────────────────────────────┬─────────────────────┐
│                                                │  Header      [✕]   │ ← 3, 4, 6
│          Scrim / Overlay                       │─────────────────────│
│          (blocks page interaction)             │                     │ ← 7 Body
│                              ← 1               │  (slot content)     │
│                                                │─────────────────────│
│                                                │  [Cancel] [Confirm] │ ← 8 Footer
└────────────────────────────────────────────────┴─────────────────────┘
                                                 ↑
                                                 2  Container
```

| # | Part | Required | Notes |
|---|---|---|---|
| 1 | Overlay | Yes | Full-viewport scrim (`--drawer-overlay-color`). Clicking it closes the drawer. Never remove it while the drawer is open. |
| 2 | Container | Yes | The drawer panel itself. Fixed to the right edge, full viewport height. Width is `--drawer-width` (400px, rule of 8). |
| 3 | Header | Yes | Contains the title and close button. Has a bottom border separating it from the body. |
| 4 | Title | Yes | Primary label identifying the drawer's content. Semibold, `--typeramp-body-lg-*`. |
| 5 | Description | No | Optional secondary text below the title. Normal weight, `--typeramp-body-sm-*`. |
| 6 | Close button | Yes | Always visible. Icon button (24×24 icon, 32×32 touch target) in the header. |
| 7 | Body | Yes | Scrollable content area. Accepts any content. Padded by `--drawer-padding-y` vertically and `--drawer-padding-x` horizontally. |
| 8 | Footer | No | Optional action area with a top border. Right-aligned buttons — Ghost (cancel) first, Primary last (`buttons` §1.9). Never Secondary for cancel. |

---

## 3. Tokens

### 3.1 Component tokens — `--drawer-*`

All tokens are defined in `[data-theme="light"]` in `spec-tokens.css`. Dark mode inherits through the `--global-*` token chain automatically — no explicit `[data-theme="dark"]` block is needed for the drawer.

#### Layout

| Token | Light value | Notes |
|---|---|---|
| `--drawer-width` | `400px` | Panel width (rule of 8). Use `var(--drawer-width)` directly. |
| `--drawer-corners-inner` | `var(--global-corners-square)` | 0 — square corners on all sides, consistent with the ADS square-corners-first convention. |

#### Surface

| Token | Light value | Dark value | Notes |
|---|---|---|---|
| `--drawer-background` | `var(--global-background-base-primary)` | `var(--color-neutral-black)` | Panel background via global token chain. |
| `--drawer-border-color` | `var(--global-border-color-200)` | `var(--color-neutral-400)` | Left-edge border. |
| `--drawer-overlay-color` | `var(--global-backdrop-dark)` | same | Scrim colour. Resolves to `var(--color-alpha-black-80)` — 80% black alpha. |
| `--drawer-overlay-blur` | `4px` | same | `backdrop-filter: blur()` applied to page content visible through the scrim. Set to `0` to disable. |

#### Elevation

| Token | Light value | Notes |
|---|---|---|
| `--drawer-shadow-a-color` | `var(--global-shadows-lg-a-color)` | Outer shadow colour |
| `--drawer-shadow-a-x` / `-y` / `-blur` / `-spread` | `0px / 8px / 12px / 6px` | Outer shadow geometry (px lengths) |
| `--drawer-shadow-b-color` | `var(--global-shadows-lg-b-color)` | Inner shadow colour |
| `--drawer-shadow-b-x` / `-y` / `-blur` / `-spread` | `0px / 4px / 4px / 0px` | Inner shadow geometry (px lengths) |

#### Spacing

| Token | Light value | Notes |
|---|---|---|
| `--drawer-padding-x` | `var(--global-gap-lg)` | 32px horizontal padding inside header, body, and footer. |
| `--drawer-padding-y` | `var(--global-gap-md)` | 24px vertical padding inside header, body, and footer. |

#### Sub-element borders

| Token | Light value | Dark value | Notes |
|---|---|---|---|
| `--drawer-header-border-color` | `var(--global-border-color-200)` | `var(--color-neutral-400)` | Header bottom border |
| `--drawer-footer-border-color` | `var(--global-border-color-200)` | `var(--color-neutral-400)` | Footer top border |

#### Motion

| Token | Value | Notes |
|---|---|---|
| `--drawer-motion-duration` | `var(--motion-medium-duration)` | 300ms — medium easing for a responsive panel entry/exit. |
| `--drawer-motion-bezier-a` | `var(--motion-medium-bezier-a)` | 0 |
| `--drawer-motion-bezier-b` | `var(--motion-medium-bezier-b)` | 0 |
| `--drawer-motion-bezier-c` | `var(--motion-medium-bezier-c)` | 0.58 |
| `--drawer-motion-bezier-d` | `var(--motion-medium-bezier-d)` | 1 |

Full easing: `cubic-bezier(0, 0, 0.58, 1)` — ease-out curve for a snappy, responsive slide.

---

## 4. CSS Classes

```
.drawer-overlay          Full-viewport scrim. position: fixed; inset: 0; z-index: var(--z-scrim).
.drawer                  Panel. position: fixed; right: 0; top/bottom: 0; z-index: var(--z-modal).
.drawer__header          Flex row — title block + close button. Bottom border.
.drawer__header-text     Column wrapper for title + optional description.
.drawer__title           Semibold heading. --typeramp-body-lg-* sizing.
.drawer__description     Optional secondary text. --typeramp-body-sm-* sizing.
.drawer__close           Icon button (48×48), square corners — matches ads-close-button. Always present.
.drawer__body            flex: 1; overflow-y: auto. Scrollable content area.
.drawer__footer          Right-aligned actions. Top border. Optional.
```

These classes are for the vanilla pattern (§5b), which uses the z-index tokens. The web component draws its own `.overlay` and `.panel` in its shadow root.

> **Known issue — `<ads-drawer>` stacks too low (Hub component).** The web component hardcodes `z-index: 300` on its overlay and `301` on its panel — the `--z-sticky` level, below `--z-scrim` (400), `--z-modal` (500) and `--z-toast` (600). Anything at those levels (a toast, `ads-back-to-top`) shows above an open drawer and its scrim. Lift the whole drawer with page CSS — the host becomes a stacking context, so its overlay and panel move up with it:
>
> ```css
> ads-drawer { position: relative; z-index: var(--z-modal); }
> ```

### Animation state attributes

| `data-state` value | Effect |
|---|---|
| `"open"` | Triggers `drawer-slide-in` (panel) and `drawer-overlay-in` (scrim) |
| `"closing"` | Triggers `drawer-slide-out` (panel) and `drawer-overlay-out` (scrim); `[hidden]` re-added after `animationend` |

---

## 5. HTML Structure

### 5a. Web component (preferred)

```html
<!-- Load ads-spec-close-button.js BEFORE ads-spec-drawer.js -->
<script src="ads-spec-close-button.js"></script>
<script src="ads-spec-drawer.js"></script>

<!-- Trigger — any interactive element -->
<ads-button palette="brand" variant="secondary" label="Open drawer" id="my-trigger"></ads-button>

<!-- Right-edge drawer (default) -->
<ads-drawer heading="Drawer title" id="my-drawer">
  <p>Body content here — scrolls if it overflows the panel height.</p>

  <!-- Optional footer: omit the entire slot when no actions are needed -->
  <div slot="footer">
    <ads-button palette="brand" variant="ghost"     label="Cancel"  id="my-cancel"></ads-button>
    <ads-button palette="brand" variant="primary"   label="Confirm" id="my-confirm"></ads-button>
  </div>
</ads-drawer>

<!-- Left-edge variant -->
<ads-drawer heading="Navigation" edge="left" id="nav-drawer">
  <p>Navigation content here.</p>
</ads-drawer>

<!-- With optional description -->
<ads-drawer heading="Filter results" description="Narrow the list by selecting the options below." id="filter-drawer">
  <p>Filter controls here.</p>
</ads-drawer>
```

**Web component attributes:**

| Attribute | Type | Default | Notes |
|---|---|---|---|
| `heading` | string | `''` | Required. Panel title text. |
| `description` | string | — | Optional. Secondary text below the title. Omit attribute entirely when not needed. |
| `edge` | `"right"` \| `"left"` | `"right"` | Which viewport edge the panel slides from. |
| `open` | boolean (presence) | absent | Set to show the drawer. Remove to hide it (triggers animated close). |

**Web component methods and events:**

```javascript
var drawer = document.getElementById('my-drawer');

// Open
drawer.show();           // sets [open] attribute → slide-in animation
drawer.toggle();         // toggles between show and hide

// Close
drawer.hide();           // triggers slide-out animation → removes [open] on completion

// Events (bubble: true)
drawer.addEventListener('ads-drawer-open',  () => console.log('opened'));
drawer.addEventListener('ads-drawer-close', () => console.log('closed'));

// Attribute-based open (equivalent to show())
drawer.setAttribute('open', '');
```

**Wire trigger button:**

```javascript
var trigger = document.getElementById('my-trigger');
var drawer  = document.getElementById('my-drawer');
trigger.addEventListener('click', function () { drawer.show(); });

// Footer actions — close the drawer
document.getElementById('my-cancel').addEventListener('click',  function () { drawer.hide(); });
document.getElementById('my-confirm').addEventListener('click', function () { drawer.hide(); });
```

---

### 5b. Vanilla HTML/CSS/JS pattern (legacy reference)

```html
<!-- Trigger — any interactive element that opens the drawer -->
<button class="btn btn--brand btn--secondary btn--md" id="drawer-trigger">
  Open drawer
</button>

<!-- Scrim — hidden until drawer opens; blocks all page interaction -->
<div class="drawer-overlay" id="drawer-overlay" hidden aria-hidden="true"></div>

<!-- Drawer panel -->
<div class="drawer" id="drawer-panel"
     role="dialog"
     aria-modal="true"
     aria-labelledby="drawer-title"
     hidden>

  <!-- Header: title + close (always present) -->
  <div class="drawer__header">
    <div class="drawer__header-text">
      <h2 class="drawer__title" id="drawer-title">Drawer title</h2>
      <!-- Optional description — remove if not needed -->
      <p class="drawer__description">Supporting description text.</p>
    </div>
    <button class="drawer__close" type="button" aria-label="Close drawer">
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M2 2l12 12M14 2L2 14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
      </svg>
    </button>
  </div>

  <!-- Body: accepts any content; scrolls on overflow -->
  <div class="drawer__body">
    <p>Place any content here — it scrolls if it overflows the viewport.</p>
  </div>

  <!-- Footer: optional — omit the entire element when no actions are needed -->
  <div class="drawer__footer">
    <button class="btn btn--brand btn--ghost btn--md"     id="drawer-cancel">Cancel</button>
    <button class="btn btn--brand btn--primary btn--md"  id="drawer-confirm">Confirm</button>
  </div>

</div>
```

---

## 6. JavaScript Behaviour

### 6a. Web component — no controller needed

The `<ads-drawer>` web component handles all open/close logic, focus management, keyboard events (Escape + Tab trap), body scroll lock, and animations internally. The page only needs to call `.show()` / `.hide()` on the element.

### 6b. Vanilla pattern — page controller

```javascript
(function () {
  var overlay = document.getElementById('drawer-overlay');
  var panel   = document.getElementById('drawer-panel');
  var trigger = document.getElementById('drawer-trigger');
  var close   = panel.querySelector('.drawer__close');

  /* Open — make visible, drive animation, move focus to close button */
  function openDrawer() {
    overlay.removeAttribute('hidden');
    panel.removeAttribute('hidden');
    overlay.dataset.state = 'open';
    panel.dataset.state   = 'open';
    close.focus();
    document.addEventListener('keydown', onKeydown);
  }

  /* Close — animate out, re-add [hidden], return focus to trigger */
  function closeDrawer() {
    overlay.dataset.state = 'closing';
    panel.dataset.state   = 'closing';
    document.removeEventListener('keydown', onKeydown);
    panel.addEventListener('animationend', function done() {
      panel.setAttribute('hidden', '');
      overlay.setAttribute('hidden', '');
      delete overlay.dataset.state;
      delete panel.dataset.state;
      panel.removeEventListener('animationend', done);
      trigger.focus();
    }, { once: true });
  }

  /* Escape key exits the drawer from anywhere on the page */
  function onKeydown(e) { if (e.key === 'Escape') closeDrawer(); }

  /* Wire triggers */
  trigger.addEventListener('click', openDrawer);
  close.addEventListener('click', closeDrawer);
  overlay.addEventListener('click', closeDrawer);

  /* Optional footer actions */
  var cancelBtn  = document.getElementById('drawer-cancel');
  var confirmBtn = document.getElementById('drawer-confirm');
  if (cancelBtn)  cancelBtn.addEventListener('click', closeDrawer);
  if (confirmBtn) confirmBtn.addEventListener('click', closeDrawer);
}());
```

**Multiple drawers on the same page (vanilla):** Use a factory function that takes an ID suffix and scopes all selectors to that suffix. See `Components/Drawer.html` for a working four-drawer example.

---

## 7. Accessibility

| Requirement | Implementation |
|---|---|
| `role="dialog"` | Set on `.drawer` |
| `aria-modal="true"` | Tells screen readers the dialog is modal; blocks virtual cursor from page behind |
| `aria-labelledby` | Points to the `id` of `.drawer__title` |
| Focus on open | Move to `.drawer__close` (or first focusable element) when the drawer opens |
| Focus on close | Return to the trigger element that opened the drawer |
| Escape key | Always closes the drawer |
| Overlay | Scrim is `aria-hidden="true"` and `pointer-events: all`; only the panel is interactive |
| Close button label | `aria-label="Close drawer"` on the icon-only button |

**Focus trap — minimal implementation:**

```javascript
var focusable = Array.from(panel.querySelectorAll(
  'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
));
var first = focusable[0];
var last  = focusable[focusable.length - 1];

panel.addEventListener('keydown', function (e) {
  if (e.key !== 'Tab') return;
  if (e.shiftKey) {
    if (document.activeElement === first) { e.preventDefault(); last.focus(); }
  } else {
    if (document.activeElement === last)  { e.preventDefault(); first.focus(); }
  }
});
```

---

## 8. Do / Don't

| Do | Don't |
|---|---|
| Always include a visible close button | Remove or hide the close button conditionally |
| Return focus to the trigger when closed | Drop focus to the body or page top |
| Wire the overlay click to close | Make the overlay non-interactive or remove it |
| Trap focus within the open drawer | Let Tab leak to the page behind the scrim |
| Animate using `--drawer-motion-duration` (300 ms, medium) | Use an instant show/hide or override the timing arbitrarily |
| Keep body content scrollable for long-form content | Let the drawer overflow without an inner scroll container |
| Reference `--global-gap-lg` / `--global-gap-md` for padding | Hard-code pixel values |
| Default width: 400 px (rule of 8) | Choose arbitrary widths not on the 8 px grid |
| Close one drawer before opening another | Stack multiple open drawers |
