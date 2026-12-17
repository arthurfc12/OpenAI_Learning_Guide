---
name: search
description: "ADS Search Field (ads-search) and its Autocomplete panel (ads-autocomplete): anatomy, sizes, border styles, surface variants, states, suggestions dropdown, search history and trending terms, voice hook-up, content rules, tokens, and accessibility. Use when building a search input, search bar, header search, live type-ahead suggestions, recent-search or trending-search panel, or a keyword filter for a list or table."
---

# ADS Search Field

This skill covers the ADS Search Field component (`ads-search`). It depends on `foundation` and the `--form-input-*` / `--search-icon-*` token namespaces — all token values, spacing, motion, and accessibility rules defined in those skills apply here.

> Always run the **Pre-build Checklist** from `foundation` before finalising any Search Field instance.

> When the search field sits inside a form, also load `form-rules` — shared label, helper/error, spacing, responsive and accessibility rules live there.

---

## 1. Search Field

### 1.1 Overview

`<ads-search>` is a specialised text input for search interactions. It composes:

- **Magnifying-glass icon** (left) — clickable, dispatches `ads-search-submit`
- **Real `<input type="search">`** — the user-facing text field
- **Clear × button** — appears when the input has a value; animated reveal/hide
- **Vertical divider** — separates clear button from the voice icon
- **Voice / mic icon** (right) — dispatches `ads-search-voice` for Web Speech API hookup
- **Suggestions dropdown** — shown below the field when `suggestions` attribute is set and the input has a value

Three sizes, two border styles, and three surface variants mirror the `ads-text-field` sizing system. ADS Hub page: `Components/search.html` (Hub only — not shipped with this plugin). Web component: `ads-spec-search.js`.

---

### 1.2 When to Use

| Situation | Rationale |
|---|---|
| Site-wide or page-level search | Primary search UI. Use in headers, hero sections, or search landing pages |
| Filtering long lists or tables | Use with live `ads-search-input` → server/client filter → update `suggestions` |
| Any search with predictive results | The suggestions dropdown is built in — no extra overlay needed |

---

### 1.3 When Not to Use

- **Generic text input** — use `ads-text-field` for form fields that are not search
- **Filtered select** — use `ads-select` when options are fixed and finite
- **Command palette / contextual search** — use `ads-prompt-bar` for AI chat or command inputs

---

### 1.4 Anatomy

```
[ 🔍 ] [ Input field               ] [ × ] [ | ] [ 🎤 ]
         ↑ Placeholder or typed text   ↑ Clears  Divider  Voice
                                         (only when value present)

┌─────────────────────────────────────────────────┐
│ Result item one                                 │
│ Result item two                                 │
│ Result item three                               │
└─────────────────────────────────────────────────┘
↑ Suggestions dropdown — shown when suggestions attr is set AND input has value
```

| Part | Required | Notes |
|---|---|---|
| Search icon | Yes | Left of the input. Clicking submits the current value |
| Input | Yes | `type="search"` with native ×  suppressed |
| Clear button | Auto | Visible only when the input has a value. Always 32×32px |
| Divider | Auto | 1px vertical line, 16px tall. Visible only with the clear button |
| Voice button | Yes | Always visible. Dispatches `ads-search-voice` — no built-in recognition |
| Suggestions dropdown | Conditional | Shown when `suggestions` is set AND input is non-empty |

---

### 1.5 Sizes

| `size` | Height | Search icon | Font size |
|---|---|---|---|
| `sm` | 32px | 20px | 14px (`--typeramp-body-sm-font-size`) |
| `md` (default) | 40px | 24px | 16px (`--typeramp-body-md-font-size`) |
| `lg` | 52px | 32px | 18px (`--typeramp-body-lg-font-size`) |

---

### 1.6 Border styles

| `border` | Description | Rested colour |
|---|---|---|
| `container` (default) | 1px border all round (`--border-xs`), `border-radius: 0` (`--radius-square`) | `--global-border-color-200` = #CFCFCF |
| `bottom` | 1px bottom border only (`--border-xs`), no radius | `--global-border-color-300` = #808080 |

Both styles shift to `--color-brand-core-400` (#7500C0) when the field has a typed value. Focus doesn't change the border — the field keeps its resting or typed colour, and the Focus Block ring (§1.13) alone signals focus.

**Choosing a border style:** `bottom` is for global navigation / header search where the field is integrated into a toolbar or app shell. Use `container` everywhere else — standalone, inline contextual, and filter-within-table search. The style is chosen at placement and never changes at runtime. On `bottom`, all state colours apply to the bottom edge only.

> **Contrast note (bottom border, rested):** keep the rested bottom edge on `--global-border-color-300` (#808080). Never drop it to `--global-border-color-200` (#CFCFCF) — on `--global-background-surface-secondary` it lacks contrast and reads as a divider rather than an input boundary.

**Field states:**

| State | Border | Notes |
|---|---|---|
| Rested | `container`: `--global-border-color-200` (bottom edge `--global-border-color-400`) · `bottom`: `--global-border-color-300` | Placeholder visible; clear × and divider hidden |
| Hover | `--form-input-border-hover` (→ `--color-brand-core-400`) | — |
| Focus | No change — keeps the rested or typed border | Focus Block ring on the field — see §1.13 |
| Typed | `--color-brand-core-400` | Clear × and divider appear; dropdown opens if `suggestions` is set |
| Listening | Focus treatment | Consumer-driven while voice recognition runs — see §1.9 |

---

### 1.7 Surface variants

| `variant` | Background | Text | Border rested |
|---|---|---|---|
| `light` (default) | Transparent — `--form-input-background-rested` (adapts with data-theme) | Dark tokens | Neutral-200 / neutral-300 |
| `dark` | Transparent — caller provides dark surface | White / rgba-white | rgba-white |
| `inverse` | Transparent — caller provides brand-gradient | White / rgba-white | rgba-white |

**Light variant auto-adapts**: with `variant="light"`, setting `data-theme="dark"` on any ancestor re-resolves all `--form-input-*` tokens. Use `variant="dark"` only when the search field sits on an explicitly dark surface inside an otherwise light page.

---

### 1.8 Props / API

**Attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `size` | `"sm"\|"md"\|"lg"` | `"md"` | Field height and icon/font scale |
| `border` | `"container"\|"bottom"` | `"container"` | Border style |
| `variant` | `"light"\|"dark"\|"inverse"` | `"light"` | Surface mode |
| `placeholder` | string | `"Search"` | Placeholder text inside the input |
| `suggestions` | pipe-separated string | absent | Drives the dropdown. Set dynamically in `ads-search-input` handler. Remove attribute to close dropdown |

**Events (all `bubbles: true, composed: true`):**

| Event | Detail | Fires when |
|---|---|---|
| `ads-search-input` | `{ value: string }` | Every keystroke — use to fetch/filter suggestions and set the `suggestions` attribute |
| `ads-search-submit` | `{ value: string }` | Enter key or search icon click |
| `ads-search-clear` | `{}` | Clear × button clicked |
| `ads-search-voice` | `{}` | Mic button clicked |
| `ads-search-select` | `{ value: string }` | Suggestion item activated (click or Enter/Space) |

**CSS Parts:**

| Part | Element |
|---|---|
| `root` | Outermost wrapper `<div>` |
| `field` | The input row (search icon + input + controls) |
| `input` | The `<input type="search">` |
| `dropdown` | The suggestions panel |

---

### 1.9 Behavior

**Clear button and divider:**
Both are `hidden` (display: none) when the input is empty. They appear automatically when the user types. The clear (×) button animates in using ADS fast motion: `@keyframes search-clear-in` scales from `scale(0) opacity(0)` to `scale(1) opacity(1)` over `var(--duration-fast)` with `var(--easing-standard)` — the token already carries `ms`. The animation re-fires naturally each time the `hidden` attribute is removed. The divider shows/hides instantly (no animation). The component removes the browser's native search-cancel button via `-webkit-appearance: none` to prevent duplication.

**Suggestions dropdown:**
Visible only when BOTH `suggestions` is set to a non-empty pipe-separated string AND the input has a value. Remove the attribute (not set to `""`) to close the dropdown. Closing also happens on Escape, on blur (with a 150ms defer so item clicks can fire first), and on item selection.

**Live suggestions from a remote source:**
`ads-search-input` fires on every keystroke. When the handler fetches from an API, cancel the previous in-flight request on each new keystroke with an `AbortController` so stale responses never overwrite newer ones. A short debounce in the handler (e.g. 300ms) is optional for expensive remote calls — local filtering needs none. While results load, follow the product's loading convention.

**Empty results:**
When a query returns nothing, remove the `suggestions` attribute (the dropdown closes) and show "No results for "[query]"" as a custom message outside the component. Never push "no results" copy through the `suggestions` attribute and never leave an open, empty dropdown.

**Voice listening state (consumer-driven):**
`ads-search-voice` only signals intent — recognition is wired by the consumer (see §1.12). While listening, set `placeholder="Listening…"` (the component re-renders and preserves any typed value); restore the original placeholder when a result arrives or the session ends. On error or dismissal, restore the field to its prior state. Request microphone permission on first activation only — never on page load. The core search experience must work fully without voice.

**Typed-state border:**
When the input has a value, the field border shifts to `--color-brand-core-400` (#7500C0) via the `.search__field--typed` modifier class.

**Keyboard navigation:**
- ArrowDown from the input → focus first suggestion item
- ArrowUp/Down between suggestion items
- ArrowUp from first item → back to the input
- Enter/Space on an item → select it
- Escape → close dropdown, return focus to input
- Tab → blur (dropdown closes after 150ms defer)

**ARIA combobox pattern:**
- `<input>`: `role="combobox"`, `aria-autocomplete="list"`, `aria-expanded`, `aria-controls` → dropdown id
- Dropdown: `role="listbox"`, `aria-label="Search suggestions"`
- Items: `role="option"`, `aria-selected="false"`

---

### 1.10 Token Cheat-sheet

```css
/* Field — MD, container, light */
height:       40px;
border:       var(--border-xs, 1px) solid var(--global-border-color-200, #CFCFCF);
border-radius: 0; /* --radius-square — interactive element, no rounded corners */
background:   var(--form-input-background-rested, transparent);

/* Typed / active border */
border-color: var(--color-brand-core-400, #7500C0);

/* Focus — no border change; Focus Block ring on the field */
box-shadow: var(--focusblock-glow),
            0 0 0 var(--focusblock-outline-inner-border) var(--focusblock-outline-inner-color),
            0 0 0 var(--focusblock-outline-outer-spread) var(--focusblock-outline-outer-color-brand);

/* Search icon — rested */
color: var(--search-icon-rested, #808080);

/* Voice icon */
color: var(--search-icon-voice, #7500C0);

/* Dropdown — width always matches the field (left: 0; right: 0 on a relative wrapper) */
background:  var(--global-background-surface-primary, #FFFFFF);
border:      var(--border-xs, 1px) solid var(--global-border-color-200, #CFCFCF);
border-radius: 0; /* --radius-square */
box-shadow:  var(--shadow-md);
margin-top:  4px;
max-height:  320px;   /* scrolls internally — never exceeds the viewport */
overflow-y:  auto;
z-index:     var(--z-dropdown); /* dropdown layer — below overlays and modals */

/* Suggestion item */
height:      var(--search-item-height);               /* 48px */
padding:     0 var(--search-padding-horizontal);      /* 12px */
font-size:   var(--typeramp-body-md-font-size);
background:  var(--search-item-background-hover);     /* hover / focus */
outline:     2px solid var(--global-border-color-focus); /* :focus-visible */
outline-offset: -2px; /* inset — stays inside the panel */

/* Motion */
transition:  border-color var(--duration-fast) var(--easing-standard);
```

---

### 1.11 Script Load Order

```html
<script src="ads-spec-search.js"></script>
<!-- No dependencies — ads-search is self-contained -->
```

---

### 1.12 Usage Examples

```html
<!-- Basic -->
<ads-search placeholder="Search"></ads-search>

<!-- All sizes -->
<ads-search size="sm" placeholder="Search"></ads-search>
<ads-search size="md" placeholder="Search"></ads-search>
<ads-search size="lg" placeholder="Search"></ads-search>

<!-- Bottom-line border -->
<ads-search border="bottom" placeholder="Search"></ads-search>

<!-- Dark surface — caller provides dark background wrapper -->
<div style="background: var(--color-neutral-500, #202020); padding: 24px;">
  <ads-search variant="dark" placeholder="Search"></ads-search>
</div>

<!-- Inverse surface — caller provides brand-gradient wrapper -->
<div style="background: radial-gradient(ellipse at 70% 25%, #A100FF 0%, #7500C0 40%, #460073 75%); padding: 24px;">
  <ads-search variant="inverse" border="bottom" placeholder="Search"></ads-search>
</div>

<!-- Live suggestions with type-ahead -->
<ads-search id="site-search" placeholder="Search"></ads-search>
<script>
  var search = document.getElementById('site-search');

  search.addEventListener('ads-search-input', function(e) {
    var q = e.detail.value.trim();
    if (!q) { search.removeAttribute('suggestions'); return; }
    // Replace with real fetch/filter:
    var results = ['Capital Markets', 'Cloud Services', 'Consulting']
      .filter(function(r) { return r.toLowerCase().includes(q.toLowerCase()); });
    search.setAttribute('suggestions', results.join('|') || '');
    if (!results.length) search.removeAttribute('suggestions');
  });

  search.addEventListener('ads-search-submit', function(e) {
    window.location.href = '/results?q=' + encodeURIComponent(e.detail.value);
  });

  search.addEventListener('ads-search-select', function(e) {
    search.removeAttribute('suggestions');
  });

  search.addEventListener('ads-search-voice', function() {
    // Wire up Web Speech API:
    var recognition = new webkitSpeechRecognition();
    recognition.onresult = function(ev) {
      search.setAttribute('value', ev.results[0][0].transcript);
    };
    recognition.start();
  });
</script>
```

---

### 1.13 Accessibility

| Rule | Detail |
|---|---|
| `role="combobox"` | On the `<input>` — marks it as a combobox driven by a listbox |
| `aria-expanded` | Toggled on the input as the dropdown opens/closes |
| `aria-controls` | Points to the dropdown's `id` — links input to its listbox for screen readers |
| `role="listbox"` | On the dropdown panel |
| `role="option"` | On each suggestion item |
| Focus rings | The kit draws them all, on `:focus-visible` only. The field and the clear × get the standard ADS Focus Block (glow + 2px white inner ring + `--focusblock-outline-outer-color-brand` outer ring to 4px; white-alpha rings on inverse and dark). The search icon and voice button get a 2px `--search-focus-color` outline with a 2px offset — the accepted alternative for small controls. Suggestion items, being full-width rows, inset the outline so it stays inside the panel. Never suppress with `outline: none` without an equivalent visible indicator |
| Voice button | `aria-label="Search by voice"` |
| Clear button | `aria-label="Clear search"` |
| Search icon button | `aria-label="Submit search"` (hidden from AT via `tabindex="-1"`) |
| Keyboard full | ArrowDown / ArrowUp / Enter / Space / Escape — full keyboard-only operability |
| Search landmark | Wrap the field in `<search>` or `<form role="search">` (submit-only pages: `<form role="search">` with a real submit path) so AT users can jump to it |
| Accessible name | The inner `<input>` has no label — its name comes from `placeholder` only. See the Known issue below |
| Result count | When showing a count, announce it in a polite live region outside the component: `<div aria-live="polite" aria-atomic="true">142 results available</div>` |

> **Known issue — no label, name from placeholder only (Hub component).** `<ads-search>` has no `label` or `aria-label` attribute, and the inner `<input>` takes its name from `placeholder`. A placeholder isn't a reliable name: it disappears as the user types and some assistive tech ignores it. Keep the placeholder meaningful, and set an `aria-label` on the inner input after it renders. The component rebuilds its shadow DOM when an attribute (other than `suggestions`) changes, so set it again after any such change:
> ```javascript
> const search = document.querySelector('ads-search');
> const name = () => search.shadowRoot.querySelector('input').setAttribute('aria-label', 'Search products');
> name();
> new MutationObserver(name).observe(search, { attributes: true });
> ```
> Where the page shows a visible heading or label for the search, use that same text. Flag the gap in your build summary.

---

### 1.14 Constraints & Guardrails

| Do | Don't |
|---|---|
| Remove the `suggestions` attribute to close the dropdown | Set `suggestions=""` (empty string) — an empty string passes falsy check but still sets the attribute |
| Listen to `ads-search-input` and update `suggestions` per keystroke for live results | Load all results upfront as a large pipe string — update on each input for performance |
| Provide a dark/gradient surface wrapper for `variant="dark"` and `variant="inverse"` | Expect the component to provide its own background in dark/inverse |
| Use `variant="light"` + `data-theme="dark"` on an ancestor for full dark-theme auto-adapt | Set `variant="dark"` when the rest of the page is already in dark theme |
| Size the `<ads-search>` externally via `style="width: 480px"` | Override the internal `ads-form-control-*` heights — sizes are fixed by the ADS size system |
| Use `ads-search-submit` to navigate or trigger a search | Use `ads-search-input` to trigger a full search — that fires on every keystroke and is for suggestions only |
| Cap the field (and its dropdown) at `max-width: 848px` | Let the field stretch full page width on large screens |
| Use `border="bottom"` only inside a containing toolbar or header surface | Use the bottom border in content surrounded by other elements on all sides |
| Cancel stale remote requests with `AbortController` | Let a slow earlier response overwrite newer suggestions |
| Show empty-state copy outside the component and close the dropdown | Leave the dropdown open and empty, or inject "no results" through `suggestions` |
| Write placeholder text in sentence case ("Search products") | Use ALL CAPS or title case in placeholder text |

---

### 1.15 Content Rules

- **Placeholder** — default "Search"; may be scoped ("Search products", "Search by name"). Keep it concise. It is the input's only built-in name (§1.13 Known issue), so never leave it empty — and add the `aria-label` workaround.
- **Listening state** — exactly "Listening…" while voice is active; cleared as soon as a result returns or the session is dismissed.
- **Suggestion text** — the name, title, or most identifying label of the item. One short phrase; no repeated context.
- **Result count** — always "X results" (e.g. "142 results"). Do not vary the format.
- **Empty state** — "No results for "[query]"", shown outside the component.

---

## 2. Autocomplete Panel — `ads-autocomplete` (search history and trending)

### 2.1 Overview

`<ads-autocomplete>` is a panel of **recent searches** and **trending terms** that sits below an `<ads-search>` field. It gives users a shortcut back to earlier searches. It is not the type-ahead list — live suggestions as the user types come from the `suggestions` attribute on `<ads-search>` (§1.9).

Web component: `ads-spec-autocomplete.js`. The page controls it: it opens and closes the panel, fills it, and acts on its events.

Typical use: open it when the search field gets focus while empty; close it once the user types (the `suggestions` dropdown takes over), presses Escape or leaves the field.

### 2.2 Anatomy

```
┌───────────────────────────────────────────────┐
│ ⟲  benefits                          Remove   │  ← history item; Remove shows on hover/focus
│ ⟲  one ui for ai document            Remove   │
│ Clear search history                          │  ← below the history items, left-aligned
├───────────────────────────────────────────────┤  ← divider (when both sections show)
│ TOP TRENDING                                  │
│    iveco group n.v                            │  ← trending item
│    marriott                                   │
└───────────────────────────────────────────────┘
```

Each section renders only when its attribute has items.

### 2.3 Attributes

| Attribute | Type | Default | Description |
|---|---|---|---|
| `open` | boolean | absent | Shows the panel. Absent = `display: none`. |
| `size` | `"sm"` \| `"md"` | `"md"` | Item height: 32px (SM) or 48px (MD). Match the search field size. |
| `history` | pipe-separated string | absent | Recent search terms, e.g. `"benefits\|one ui for ai document"` |
| `trending` | pipe-separated string | absent | Trending terms, e.g. `"marriott\|walmart"` |

**Events (all `bubbles: true, composed: true`):**

| Event | Detail | Fires when |
|---|---|---|
| `ads-autocomplete-select` | `{ value: string, type: "history" \| "trending" }` | A history or trending item is activated (click, Enter or Space) |
| `ads-autocomplete-remove` | `{ value: string }` | The Remove button on a history item is activated |
| `ads-autocomplete-clear` | none | "Clear search history" is activated |

The panel doesn't change its own lists. On `remove` and `clear`, update the `history` attribute yourself.

### 2.4 Usage

The panel is a normal block element — it doesn't position itself. Wrap it with the field and place it below.

```html
<script src="ads-spec-search.js"></script>
<script src="ads-spec-autocomplete.js"></script>

<div class="search-wrap" style="position: relative; max-width: 848px;">
  <ads-search placeholder="Search"></ads-search>
  <ads-autocomplete history="benefits|travel policy" trending="marriott|walmart"
    style="position: absolute; left: 0; right: 0; top: 100%; z-index: var(--z-dropdown);"></ads-autocomplete>
</div>

<script>
  const search = document.querySelector('ads-search');
  const panel  = document.querySelector('ads-autocomplete');
  let history  = ['benefits', 'travel policy'];

  search.addEventListener('focusin', () => {
    if (!search.shadowRoot.querySelector('input').value) panel.setAttribute('open', '');
  });
  search.addEventListener('ads-search-input', (e) => panel.toggleAttribute('open', !e.detail.value));
  panel.addEventListener('ads-autocomplete-select', (e) => {
    panel.removeAttribute('open');
    runSearch(e.detail.value);
  });
  panel.addEventListener('ads-autocomplete-remove', (e) => {
    history = history.filter(t => t !== e.detail.value);
    panel.setAttribute('history', history.join('|'));
  });
  panel.addEventListener('ads-autocomplete-clear', () => panel.removeAttribute('history'));
</script>
```

### 2.5 Behaviour and accessibility

- Items are focusable (`tabindex="0"`). ↑ / ↓ move between items; Enter or Space selects.
- The panel is a `role="listbox"` named "Search suggestions"; items are `role="option"`.

> **Known issue — uppercase 12px "TOP TRENDING" label (Hub component).** The trending heading is hard-coded as "TOP TRENDING" with `text-transform: uppercase`, against the sentence-case rule in `foundation`. At `size="sm"` it is also 12px (`--typeramp-eyebrow-xs-font-size`), below the 14px minimum in `accessibility` §3. The text can't be changed from the page. Use `size="md"` (14px) where you can; at SM, raise the size from the page — the token inherits into the shadow DOM and only this label uses it:
> ```css
> ads-autocomplete[size="sm"] { --typeramp-eyebrow-xs-font-size: var(--typeramp-eyebrow-sm-font-size); }
> ```
> Flag the uppercase label in your build summary.

> **Known issue — the panel isn't linked to the search field (Hub component).** `<ads-autocomplete>` is a separate listbox. The search input's `aria-controls` and ArrowDown don't reach it, so keyboard users must Tab into the panel, and screen readers aren't told it opened. Each history option also holds a Remove button — a button inside an option. Until the Hub joins the two: close the panel on Escape and when focus leaves both elements (your own script), and treat the panel as a shortcut — the field must work without it.

