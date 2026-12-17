---
name: icons
description: "ADS icon system: the three icon libraries (Material Symbols Sharp UI icons, Accenture Monoicons, file icons), resolution order, sizes, and usage rules. Use whenever ADS UI includes an icon, icon button, or illustrative symbol."
---

# ADS Icon System

ADS uses three icon libraries. Pick the library by what the icon is for — the
"When to use" column below, worked through step by step in the Fallback decision tree at
the end of this skill. When more than one library fits, use the higher priority one.

| Priority | Library | When to use |
|---|---|---|
| 1st | **UI Icons** — Google Material Design | All UI components: buttons, inputs, nav, tables, alerts, badges |
| 2nd | **Brand Icons** — Accenture Monoicons | Expressive/illustrative moments: feature cards, empty states, hero sections, marketing |
| 3rd | **File Icons** — ADS File type set | File attachment indicators and document type labels only |

> **Never invent icons.** If a needed icon does not exist in any of the three libraries, stop and ask before using a custom shape.

---

## 1. UI Icons — Google Material Design

The primary icon set for all UI components. Commonly used and easily identifiable symbols for key interaction moments.

**Source:** `https://fonts.google.com/icons` (Material Symbols — **Sharp** style)

**Why Sharp.** It matches the kit — its components draw Sharp glyphs as inline SVG — and
the brand's "squares, not circles" principle. Two kit exceptions: `<ads-color-toggle>`
loads its own Outlined font, and the header uses the older Material Icons font
(`header` §1.11). Leave both as they are.

### Catalogue by category

#### Navigation
| Icon name | Material symbol | Use for |
|---|---|---|
| Arrow | `arrow_forward` / `arrow_back` / directional variants | Inline directional cues |
| Circle Arrow | `arrow_circle_right` / `arrow_circle_left` | Prominent navigation calls |
| Chevron | `chevron_right` / `chevron_left` / `expand_more` / `expand_less` | Accordion toggles, breadcrumbs, dropdowns |
| Direction | `north` / `south` / `east` / `west` + diagonal variants | Explicit directional labels |
| Dropdown Arrow | `arrow_drop_down` / `arrow_drop_up` | Select inputs, dropdowns |
| Drag | `drag_indicator` | Drag-and-drop handles |
| Touch | `touch_app` | Touch/tap interactions |
| Menu | `menu` | Hamburger — mobile nav toggle |
| Menu App | `apps` | App grid / launcher |
| Menu Vertical | `more_vert` | Overflow action menu (vertical) |
| Menu Horizontal | `more_horiz` | Overflow action menu (horizontal) |
| Menu Open | `menu_open` | Open state of mobile nav |
| Menu Close | `close` (in nav context) | Close mobile nav |

#### Profile / Account
| Icon name | Material symbol | Use for |
|---|---|---|
| User | `person` / `person_outline` / group variants | Single user identity, avatar placeholder |
| Account Circle | `account_circle` | Filled avatar/profile badge |

#### Accenture
| Icon name | Material symbol | Use for |
|---|---|---|
| Accessibility | `accessibility` / `accessibility_new` | Accessibility features and settings |
| Subscribe All | `subscriptions` | Subscribe/follow all action |
| 360 Value | `360` | Accenture 360° value proposition |

#### Gen AI
| Icon name | Material symbol | Use for |
|---|---|---|
| GenAI / Fix | `auto_fix_high` | AI-generated content or AI fix suggestion |
| Prompt Suggestion | `tips_and_updates` | AI prompt suggestions |
| Insight / AI summary | `auto_awesome` | Chart insight slot and Insight Group corner (`datavis` §12.8, §16) — decorative, `aria-hidden` |

#### Forms
| Icon name | Material symbol | Use for |
|---|---|---|
| Checkbox | `check_box` / `check_box_outline_blank` / `indeterminate_check_box` | Checkbox states |
| Radio | `radio_button_checked` / `radio_button_unchecked` | Radio button states |

#### Actions
| Icon name | Material symbol | Use for |
|---|---|---|
| Work | `work` / `work_outline` | Work/job context |
| Warning | `warning` / `warning_amber` | Warning alerts and states |
| Error | `error` / `error_outline` | Error/critical alerts |
| Download | `download` | File or data download |
| Time | `schedule` / `access_time` | Time, duration, schedule |
| History | `history` | Activity history, version history |
| Launch | `launch` / `open_in_new` | Open in new tab/window |
| Attachment | `attach_file` | File attachment |
| Calendar Event | `event` | Calendar, date, event |
| Copy | `content_copy` | Copy to clipboard |
| Upload | `upload` | File or data upload |
| Translate | `translate` | Language/translation |
| Close | `close` | Dismiss, remove, cancel (always icon-only) |
| Add | `add` | Create, add item |
| Remove | `remove` | Remove, subtract |
| Done | `done` / `check` | Single item confirmed/complete |
| Done All | `done_all` | All items confirmed |
| Minimize | `minimize` | Collapse/minimise panel |
| Approve | `task_alt` | Approved, validated |
| Reorder | `reorder` | Drag-reorder list |
| Cases | `cases` | Case management |
| Toolkit | `home_repair_service` | Tools, toolkit, utilities |
| Filter | `filter_list` | Filter/sort controls |
| Bookmark | `bookmark` / `bookmark_border` | Save for later |
| Bookmark Add | `bookmark_add` | Add bookmark |
| Bookmark Saved | `bookmark_added` | Bookmark confirmed |
| Bookmark Collection | `collections_bookmark` | Bookmark group |
| Star | `star` / `star_border` / `star_half` | Rating, featured |
| Favorite | `favorite` / `favorite_border` | Like, love |
| Chat | `chat` / `chat_bubble` | Messaging, comments |
| Report | `flag` / `report` | Flag, report content |
| Chat Bubble | `chat_bubble_outline` | Single chat message |
| Sort Alpha | `sort_by_alpha` | Alphabetical sort |
| Swap | `swap_horiz` / `swap_vert` | Swap, exchange |
| View / Visible | `visibility` / `visibility_off` | Show/hide toggle |
| Edit | `edit` / `edit_note` | Edit content |
| Edit Space | `drive_file_rename_outline` | Rename, inline edit |
| Send | `send` | Send message or form |
| Share | `share` | Share content |
| Print | `print` | Print |
| Tune | `tune` | Advanced settings, fine-tune |
| Accessibility | `accessibility_new` | Accessibility controls |

#### Appearance / Settings
| Icon name | Material symbol | Use for |
|---|---|---|
| Light/Dark Modes | `light_mode` / `dark_mode` | Theme toggle |
| Contrast | `contrast` | Contrast adjustment |
| Style | `style` | Style/theme selection |
| Palette | `palette` | Colour/theme picker |
| Widgets | `widgets` | Widget library |
| Interests | `interests` | Interests / categories |
| Wellbeing | `self_improvement` | Wellbeing features |
| Checklist | `checklist` | Task list with checks |
| Chart | `bar_chart` / `show_chart` | Data chart |
| Resize Text Area | `expand` | Resizable text field handle |

#### Utility
| Icon name | Material symbol | Use for |
|---|---|---|
| Location | `location_on` / `place` | Geographic location |
| Delete | `delete` / `delete_outline` | Permanent delete |
| Save | `save` / `save_alt` | Save state |
| Settings | `settings` | Settings panel |
| Thumbs Up | `thumb_up` / `thumb_up_off_alt` | Positive feedback |
| Thumbs Down | `thumb_down` / `thumb_down_off_alt` | Negative feedback |
| For You | `recommend` | Personalised content |
| Refresh | `refresh` | Reload/refresh |
| Notification | `notifications` / `notifications_none` / `notifications_off` | Notification states |
| Search | `search` | Search input |
| Home | `home` / `home_outlined` | Home/dashboard |
| Info | `info` / `info_outline` | Info/help tooltip trigger |
| Help | `help` / `help_outline` | Help, FAQ |
| Chat Help | `contact_support` | Support chat |
| Keep / Pin | `keep` / `push_pin` | Pin/pin content |
| Pinboard | `dashboard_customize` | Pinboard / custom dashboard |
| 360 | `360` | 360° view |

#### Media
| Icon name | Material symbol | Use for |
|---|---|---|
| Play | `play_arrow` | Play media |
| Pause | `pause` | Pause media |
| Mic | `mic` / `mic_off` | Microphone |
| Play/Pause toggle | `play_circle` / `pause_circle` | Circular play/pause button |

#### Layout
| Icon name | Material symbol | Use for |
|---|---|---|
| Dashboard | `dashboard` | Dashboard layout view |
| View Tile | `grid_view` | Tile/grid layout |
| Dock / Sidebar | `view_sidebar` | Sidebar panel toggle |

#### Table
| Icon name | Material symbol | Use for |
|---|---|---|
| View Table | `table_chart` / `table_rows` | Table view toggle |

### Implementation

Use Material Symbols **Sharp**. Default to unfilled (`FILL` 0); switch to **Filled**
(`FILL` 1) at XS (16px) per the size-based fill rule below ("Fill adapts to size"). Load
via Google Fonts:

```html
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Sharp:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet" />
```

Render as a ligature span with the `material-symbols-sharp` class, toggling the `FILL`
axis by size rather than loading a second font family:
```html
<span class="material-symbols-sharp" aria-hidden="true">search</span>
<span class="material-symbols-sharp icon-filled" aria-hidden="true">search</span>
```
```css
.material-symbols-sharp { font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24; }
.material-symbols-sharp.icon-filled { font-variation-settings: 'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 24; }
```

Or inline SVG from the Material Symbols **Sharp** path set (download the SVG from
`https://fonts.google.com/icons` with the Sharp style selected, Fill on for XS) —
preferred for production (no external dependency):
```jsx
// Always use currentColor — never hard-code fill
<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
  {/* path data from Material Symbols Sharp — unfilled at SM+, Filled at XS */}
</svg>
```

---

## 2. Brand Icons — Accenture Monoicons

Expressive, illustrative stroke icons from the Accenture Brand Space. Use for feature cards, empty states, hero sections, and marketing moments — **not** for UI components or inline with text.

**Source:** Accenture Brand Space icon library (SVG / Illustrator / PowerPoint formats)

### Sizing

Brand icons must always use one of these four sizes. **Never use below 32px** — use Material Design UI icons for anything smaller.

| Class | Size | Stroke width | Use for |
|---|---|---|---|
| `Monoicon-32` | `32px` | `1.5px` | Minimum size — compact feature rows, small cards |
| `Monoicon-48` | `48px` | `2px` | Standard feature cards, content callouts |
| `Monoicon-72` | `72px` | `3px` | Section heroes, prominent feature blocks |
| `Monoicon-96` | `96px` | `4px` | Full hero illustrations, empty states, landing moments |

> When resizing a brand icon to a non-native size, round the opposing dimension to the nearest pixel to preserve aspect ratio. Always match the stroke width to the size class — do not mix stroke weights.

### CSS sizing helper

```css
.monoicon-32 { width: 32px; height: 32px; }
.monoicon-48 { width: 48px; height: 48px; }
.monoicon-72 { width: 72px; height: 72px; }
.monoicon-96 { width: 96px; height: 96px; }
```

### Categories available in the library

The Accenture Monoicon library is extensive. Key category groups include (non-exhaustive):

- **Technology** — cloud, device, code, network, AI, data
- **Business** — finance, analytics, strategy, growth, value chain
- **People & Collaboration** — team, communication, learning, diversity
- **Industry** — health, energy, retail, finance, public service, automotive
- **Environment & Sustainability** — climate, circular economy, ESG
- **Security** — lock, shield, compliance, identity

> If a specific icon is not found in the Monoicon library, fall back to Material Design (do not approximate or redraw).

---

## 3. File Icons

A dedicated set for representing document and file types. Use only in file attachment components, upload areas, document lists, and file type labels.

### Light and dark mode

File icons have two variants — always match to the current surface background.

| Context | Variant | Icon colour | Background |
|---|---|---|---|
| Light surface (white, neutral-100) | Light mode | `--color-neutral-500` (dark) | Transparent |
| Dark surface (neutral-500, brand, gradient) | Dark mode | `--color-white` | Transparent |

> Use `currentColor` on the SVG so the icon inherits the correct colour from its container — do not hard-code fill values.

### Common file types

| File type | Indicator | Notes |
|---|---|---|
| Word / .doc / .docx | `W` glyph inside document shape | Microsoft Word documents |
| PDF / .pdf | `PDF` glyph | Acrobat/PDF documents |
| Excel / .xls / .xlsx | `X` glyph | Spreadsheet files |
| PowerPoint / .ppt | `P` glyph | Presentation files |
| Image / .jpg .png .svg | Image icon | Visual assets |
| Generic / unknown | Plain document shape | Fallback for unrecognised types |

---

## Icon sizing in components

These sizes apply to all three libraries in UI contexts. Always pick from this scale — never use an arbitrary size.

Corrected to match `spec-tokens.css`'s actual `--global-icon-height-*`/`--global-icon-width-*`
values (this table previously documented 12/16/20/24/32 — one full step below the real
tokens at every size, a stale holdover that never matched the real source of truth).

| ADS size | px | Use for |
|---|---|---|
| XS | `16px` | Inline text icons, badge icons, status dots |
| SM | `20px` | Table rows, compact UI, inside tags, chip icons |
| **MD** | **`24px`** | **Default — inputs, nav, cards, tooltips** (button icons scale with button size — see Do/Don't below) |
| LG | `32px` | Standalone feature icons, section callouts — coincides with Brand Monoicon's own minimum size (`Monoicon-32`), a separate scale |
| XL | `40px` | Empty states, hero callouts |

### Fill adapts to size — don't pin every icon to unfilled

Material Symbols expose a `FILL` axis (0/1) alongside the Outlined/Rounded/Sharp styles.
ADS uses the Sharp style and the `FILL` axis on it. Thin unfilled strokes lose legibility
and can visually break at the smallest render size, so switch to **Filled at XS (16px)**;
keep **unfilled (outline) at SM (20px) and up**.
Source: Carbon Design System ("16px icons should always be a filled icon, as this adds
visual weight... allowing it to maintain its proper emphasis and stay legible") and
Elisa Design System (which redraws its whole library across light/regular/filled
weights rather than shipping one fixed weight at every size) — two independently
researched systems converging on the same rule.

### Fill on hover and selected state — actionable icons only

At SM (20px) and up, an unfilled icon switches to **Filled on hover and on selected
state** *if it belongs to an actionable element* — a button, link, tab, nav item, or
toggle. This is Material Design's own native pattern for its two icon styles
(unfilled = unselected/default, Filled = selected/active — the same convention Material
uses in its bottom navigation and tab bars), not an invented behavior.

Applies keyboard focus the same as hover (`:focus-visible` alongside `:hover`) so
keyboard-only users get the same affordance mouse users do — the request named hover
and selected explicitly, but leaving focus out would be an accessibility regression for
a purely visual-parity reason, not a deliberate omission.

**Does not apply to:**
- XS (16px) icons — already Filled by default per the size rule above; there's no
  unfilled state to switch from.
- Non-actionable icons — a decorative icon next to a label, a status icon, anything not
  inside an interactive element stays unfilled (or whatever its size dictates)
  regardless of mouse position. Hovering the general area around a static icon must
  never change its fill.

```css
/* Toggle the FILL axis by interaction state, not just by size */
.icon-actionable .material-symbols-sharp { font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24; }
.icon-actionable:hover .material-symbols-sharp,
.icon-actionable:focus-visible .material-symbols-sharp,
.icon-actionable[aria-selected="true"] .material-symbols-sharp,
.icon-actionable.is-selected .material-symbols-sharp {
  font-variation-settings: 'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 24;
}
```

---

## Construction rules

Material Symbols are pre-built — these rules govern the rare case where a symbol needs
manual SVG adjustment or a fallback needs hand-drawing, not day-to-day icon selection.
Source: Atlassian Design System (visual anatomy) and Carbon Design System (pixel
discipline).

| Rule | Detail |
|---|---|
| Stroke width | `1.5px` at MD (24px), scaling proportionally at other sizes |
| Corners | Rounded external silhouette, **sharp interior corners** — don't round anchor points on internal details just because the outer shape is rounded |
| Line caps | Square, not rounded |
| Perspective | Straight-on / full 90° profile only — no diagonal 3D effects |
| Pixel grid | Every coordinate and dimension (x, y, width, height) snapped to a whole pixel — no decimals. Fine/fractional stroke weights are exactly what disappears or breaks at 16–24px render sizes |

---

## Colour rules

Corrected to reference the semantic `--global-icon-color-*` tokens (see the
Iconography page's new Color section, and the full reference with primitive values on
the Color page's Icon section) — this table previously pointed at primitives
(`--color-neutral-500`, `--color-brand-300`, etc.) directly, which is exactly the
"reach past the semantic layer" mistake this file's own foundation rules warn against.

| Rule | Detail |
|---|---|
| Always use `currentColor` | Set `fill="currentColor"` (or `stroke="currentColor"` for outline icons). The parent element's `color` token controls the icon. Never hard-code a hex or colour name inside an SVG. |
| Match icon colour to content role | Default/body icons: `color: var(--global-icon-color-neutral)`. Muted/secondary: `color: var(--global-icon-color-secondary)`. Brand accent: `color: var(--global-icon-color-brand)`. |
| Icons on dark/brand/gradient backgrounds | `color: var(--global-icon-color-inverse)` — same rule as text on dark surfaces |
| Status icons | `--global-icon-color-success`, `--global-icon-color-warning`, `--global-icon-color-critical`, `--global-icon-color-info` — the icon's colour follows the message's meaning, it isn't chosen independently |
| Interactive icon contrast | Icons that carry meaning — inside buttons, links or any clickable element, and icon-only controls — must meet **3:1 contrast** against their background (WCAG 2.2 1.4.11, non-text contrast; `accessibility` §2). Decorative icons next to a text label have no requirement |
| Never use secondary colours on icons | `--color-secondary-blue`, `--color-secondary-aqua`, `--color-secondary-pink` are for data visualisation only |

---

## Accessibility rules

Default is **decorative**; meaningful is the exception you opt into. Source: Carbon
Design System.

| Rule | Detail |
|---|---|
| Icon paired with visible text | Decorative — `aria-hidden="true"`, no separate label. The adjacent text already carries the meaning; a label here would be redundant, not helpful |
| Icon used alone as the only content of an interactive element | Meaningful — requires `aria-label` (or `<title>` + `aria-labelledby` for inline SVG). Icon-only buttons, icon-only nav items, etc. |
| Never | Ship an icon-only interactive element with neither `aria-hidden` nor an accessible name |

---

## Spacing & alignment rules

| Rule | Detail |
|---|---|
| Icon + label gap | Always `--space-2` (8px) between icon and text label |
| Vertical alignment | Use `align-items: center` — never manually offset with `margin-top` |
| Touch target | Hit area at least `24×24px` for every interactive icon element, and `44×44px` on touch screens, regardless of visual size — pad the hit area with CSS or a pseudo-element, don't scale up the icon itself (`accessibility` §5a) |
| Scale with button size | SM button → 16px icon · MD button → 20px icon · LG button → 24px icon (`--button-general-icon-*` tokens, `buttons` §1.4) |
| Scale with context | Inside table rows → 20px · Default UI → 24px · Feature callout → 32px |

---

## DO / DON'T

| ✅ DO | ❌ DON'T |
|---|---|
| Use Material Design icons for all UI components | Use brand (Monoicon) icons inline with body text or inside buttons |
| Use brand icons at 32px minimum with the correct stroke weight | Scale brand icons below 32px — use Material instead |
| Use `currentColor` so icons inherit token colour from the parent | Hard-code hex or colour names inside SVG path/fill attributes |
| Choose UI icon size from the ADS scale (16 / 20 / 24 / 32 / 40px) | Use arbitrary sizes like 18px or 22px |
| Use Material Symbols Sharp (`material-symbols-sharp`) — Filled at XS (16px), unfilled at SM (20px) and up | Use the Outlined or Rounded style, or pin every icon to unfilled regardless of size — thin strokes lose legibility at 16px |
| Switch an actionable icon (button, link, tab, nav item) to Filled on hover/selected state | Apply the hover/selected fill swap to a decorative or non-interactive icon |
| Mark icon+label pairs `aria-hidden="true"` | Add a redundant `aria-label` when adjacent visible text already says the same thing |
| Add `aria-label` to icon-only interactive elements | Leave icon-only buttons without accessible text |
| Hold meaningful and interactive icons to 3:1 contrast against their background | Assume icons are exempt from contrast rules |
| Snap every coordinate to a whole pixel when hand-adjusting an SVG | Leave sub-pixel/decimal coordinates on a manually-touched icon |
| Use file icons only for document/file type indicators | Use file icons as general decorative elements |
| Match brand icon stroke width to size class (32→1.5px, 48→2px, 72→3px, 96→4px) | Resize a brand icon without adjusting its stroke weight |
| Use the Material fallback when a Monoicon is not available | Approximate or redraw an icon that isn't in the library |
| Use `--global-icon-color-neutral` as the default icon colour | Use `--global-icon-color-brand` for every icon — reserve it for emphasis only |

---

## Fallback decision tree

```
Need an icon?
│
├─ Is it a UI interaction / component moment?
│   → Use Material Design (primary source for all UI)
│
├─ Is it an expressive / illustrative / feature moment?
│   └─ Is the size ≥ 32px?
│       ├─ Yes → Use Accenture Monoicon (brand icon)
│       └─ No  → Use Material Design (Monoicons cannot go below 32px)
│
├─ Is it a file type indicator?
│   → Use File Icons (light or dark variant per surface)
│
└─ Not found in any library?
    → Stop — ask before inventing. Do not approximate.
```
