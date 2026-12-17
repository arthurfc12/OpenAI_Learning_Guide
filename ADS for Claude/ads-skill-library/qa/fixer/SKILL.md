---
name: fixer
description: "Fixes ADS violations reported by the checker skill, and sweeps files for hardcoded values that should reference ADS design tokens. Use when asked to fix ADS violations, after a checker report, or to run a token sweep on a file or folder."
metadata:
  version: "2.3"
  updated: "2026-12-01"
  author: "Juan Lasarte"
---

# ADS Fixer

Fixes ADS violations identified by the ADS Checker, and sweeps any codebase
for hardcoded values that should reference ADS design tokens.

**Invoke:** ask "Fix the ADS issues" (with the plugin install, also `/ads:fixer`), or prompted automatically after an ADS Checker report

**Usage:**
- "Fix the ADS violations" → applies fixes from the audit in context
- "Run the ADS Fixer on [file/folder]" → standalone sweep, no prior audit needed


## What this skill does

The ADS Fixer has two modes:

1. **Audit-driven** — an ADS Checker report exists in the conversation context.
   Read the errors and warnings, then apply every fix to the relevant files.

2. **Standalone sweep** — no prior audit. Scan every stylesheet in the specified
   scope (or the whole project if no scope given) — `.css` files, `<style>` blocks
   in HTML files, and inline `style=""` attributes — find hardcoded values that
   should be ADS tokens, and replace them.

In both modes, produce a Fix Report at the end (see format below).

---

## Rules before touching any file

- Read the file before editing. Never overwrite content you haven't seen.
- Only replace values that have a clear ADS token equivalent (see §2 Token Map).
- If a value has no token equivalent, flag it in the Fix Report as **Unresolved**
  — do not invent a token, do not leave a silent comment.
- Preserve all existing comments, selectors, and non-CSS content.
- Do not reformat or reorder rules — change only the value being replaced.
- After all edits, run a final pass to confirm no raw values remain in the
  changed files.

---

## Section 1 — Audit-driven mode

When an ADS Checker report is present in context:

1. Read every row in the **Errors** table and every row in the **Warnings** table.
2. For each finding, open the file at the line referenced.
3. Apply the replacement shown in the "Should be" column.
4. If the "Should be" column references a token not in §2, check `core/foundation/SKILL.md`
   before flagging as Unresolved.
5. Do not touch lines that were not flagged — stay surgical.

---

## Section 2 — Token Map (hardcoded → ADS token)

Use this map for both audit-driven fixes and standalone sweeps.

### 2.1 Colour

Replace any hardcoded hex or RGB colour with the matching ADS token.
If the colour is not in this map, flag it as Unresolved — do not guess.

| Raw value | ADS token |
|---|---|
| `#A100FF` | `var(--color-brand-300)` |
| `#7500C0` | `var(--color-brand-400)` |
| `#460073` | `var(--color-brand-500)` |
| `#C2A3FF` | `var(--color-brand-200)` |
| `#E6DCFF` | `var(--color-brand-100)` |
| `#202020` | `var(--color-neutral-500)` |
| `#555555` | `var(--color-neutral-400)` |
| `#808080` | `var(--color-neutral-300)` |
| `#CFCFCF` | `var(--color-neutral-200)` |
| `#F1F1EF` | `var(--color-neutral-100)` |
| `#000000` / `black` | `var(--color-black)` |
| `#FFFFFF` / `white` | `var(--color-white)` |
| `#05F2DB` | `var(--color-secondary-aqua)` |
| `#FF50A0` | `var(--color-secondary-pink)` |
| `#167C61` | `var(--color-success-300)` |
| `#E5FAF1` | `var(--color-success-100)` |
| `#D60D0D` | `var(--color-critical-300)` |
| `#FFE3E3` | `var(--color-critical-100)` |
| `#C16B02` | `var(--color-warning-300)` |
| `#FEF3C4` | `var(--color-warning-100)` |
| `#224BFF` | Depends on context — see the note below |
| `#C9E1FF` | `var(--color-info-100)` |

Properties to sweep: `color:` · `background:` · `background-color:` · `border-color:` · `fill:` · `stroke:` · `outline-color:`

> **`#224BFF` has two tokens.** Use `var(--color-info-300)` when the colour marks
> information status (an info icon, alert, toast or status message). Use
> `var(--color-secondary-blue)` only for secondary-palette use outside status. Inside a
> chart, use the chart's `--dv-*` token instead (`datavis`). If the context isn't clear,
> flag it as Unresolved.

### 2.2 Spacing

Replace raw `px` values in spacing properties with the matching `--space-*` token.
Only the values below are valid — any other value is Unresolved.

| Raw value | ADS token |
|---|---|
| `4px` | `var(--space-1)` |
| `8px` | `var(--space-2)` |
| `12px` | `var(--space-3)` |
| `16px` | `var(--space-4)` |
| `20px` | `var(--space-5)` |
| `24px` | `var(--space-6)` |
| `28px` | `var(--space-7)` |
| `32px` | `var(--space-8)` |
| `40px` | `var(--space-10)` |
| `48px` | `var(--space-12)` |
| `64px` | `var(--space-16)` |
| `80px` | `var(--space-20)` |
| `96px` | `var(--space-24)` |

Properties to sweep: `padding:` · `padding-top/right/bottom/left:` · `margin:` · `margin-top/right/bottom/left:` · `gap:` · `row-gap:` · `column-gap:`

> Note: replace each value inside a shorthand in place — `padding: 16px 24px` becomes
> `padding: var(--space-4) var(--space-6)`. Don't split it into longhand properties. If
> any value in the shorthand has no token, leave the whole declaration as it is and flag
> it as Unresolved.

### 2.3 Typography

| Raw value | ADS token / rule |
|---|---|
| `'Graphik'`, `'Arial'`, `sans-serif` (alone) | `var(--font-brand)` |
| `font-weight: 500` on UI labels/buttons | `font-weight: 400` — button and form label text use Regular per `--button-general-text-font-weight` and `--form-label-text-font-weight` |
| `font-weight: 700` | `font-weight: 600` — ADS max weight (applies to headings and display text only) |

Properties to sweep: `font-family:` · `font-weight:`

> Font sizes do not have `--token` aliases — flag any font-size not in the valid ADS
> scale (12 · 14 · 16 · 18 · 20 · 22 · 24 · 28 · 32 · 36 · 40 · 48 · 56 · 64 · 80 · 96 ·
> 120 · 136px) as Unresolved rather than replacing it. 12px is valid only for chart axis
> labels and chart tooltips — flag any other 12px text as Unresolved (`accessibility` §3).

### 2.4 Borders

| Raw value | ADS token |
|---|---|
| `1px` (border-width) | `var(--border-xs)` |
| `2px` (border-width) | `var(--border-sm)` |

Properties to sweep: `border-width:` · `border:` · `border-top/right/bottom/left:`

> When sweeping `border:` shorthand (e.g. `border: 1px solid #CCCCCA`), replace width
> and colour separately — `var(--border-xs) solid var(--color-neutral-200)`.

### 2.5 Shadows

| Raw value | ADS token |
|---|---|
| `none` | `var(--shadow-none)` |
| Any custom `box-shadow` matching SM elevation | `var(--shadow-sm)` |
| Any custom `box-shadow` matching MD elevation | `var(--shadow-md)` |
| Any custom `box-shadow` matching LG elevation | `var(--shadow-lg)` |

Properties to sweep: `box-shadow:`

> If a custom `box-shadow` value does not clearly match an ADS elevation level,
> flag it as Unresolved rather than guessing.

> **Leave focus rings alone.** A `:focus-visible` box-shadow built from the
> `--focusblock-*` tokens is the ADS Focus Block — the standard focus ring, not an
> elevation. Don't replace it with a `--shadow-*` token, and don't remove the
> `outline: none` beside it. A Focus Block written with raw values (`0 0 0 2px #fff`,
> `0 0 0 4px #A100FF`) maps to `--focusblock-outline-inner-border` /
> `--focusblock-outline-inner-color` and `--focusblock-outline-outer-spread` /
> `--focusblock-outline-outer-color-brand` (`accessibility` §5.2).

### 2.6 Motion

| Raw value | ADS token |
|---|---|
| `150ms` (transition duration) | `var(--duration-fast)` |
| `300ms` (transition duration) | `var(--duration-moderate)` |
| `700ms` (transition duration) | `var(--duration-slow)` |
| `cubic-bezier(0, 0, 0.58, 1)` / `ease-out` | `var(--easing-standard)` |
| `cubic-bezier(0.77, 0, 0.18, 1)` | `var(--easing-slow)` |
| `ease` / `ease-in-out` / other non-ADS curves on a 150ms or 300ms transition | `var(--easing-standard)` |
| Other non-ADS curves on a 700ms transition | `var(--easing-slow)` |
| `linear` | Unresolved — ADS never uses linear easing (`foundation` §7) |

Properties to sweep: `transition:` · `transition-duration:` · `transition-timing-function:` · `animation-duration:` · `animation-timing-function:`

### 2.7 z-index

ADS defines a z-index token scale. Replace raw integer z-index values with the
matching token. If a value does not match any row below, flag as Unresolved.

| Raw value | ADS token |
|---|---|
| `0` | `var(--z-base)` |
| `10` | `var(--z-raised)` |
| `100` | `var(--z-nav)` |
| `200` | `var(--z-dropdown)` |
| `300` | `var(--z-sticky)` |
| `400` | `var(--z-scrim)` |
| `500` | `var(--z-modal)` |
| `600` | `var(--z-toast)` |
| `700` | `var(--z-tooltip)` |

Properties to sweep: `z-index:`

---

## Section 3 — Standalone sweep procedure

When invoked without a prior audit report:

1. Identify scope — the file, folder, or whole project specified by the user.
   If no scope is given, sweep every `.css` file, and every `<style>` block and
   `style=""` attribute in HTML files, in the project.
2. For each file, check every property in §2 for raw values.
3. Replace what maps cleanly to a token (§2).
4. Flag everything else as Unresolved.
5. In HTML files, change only the CSS inside `<style>` blocks and `style=""` attributes.
   Do not change markup, scripts, or any other non-CSS content unless the user
   explicitly asks.

---

## Fix Report format

Return this report after every run, whether audit-driven or standalone:

```
## ADS Fix Report — [scope]

### ✓ Fixed
| # | File | Line | Was | Now |
|---|---|---|---|---|
| 1 | Button.css | 12 | `background: #A100FF` | `background: var(--color-brand-300)` |
| 2 | Layout.css | 44 | `z-index: 200` | `z-index: var(--z-dropdown)` |

### ⚠ Unresolved  (requires manual decision)
| # | File | Line | Value | Reason |
|---|---|---|---|---|
| 1 | Layout.css | 89 | `z-index: 999` | No matching ADS z-index token — not in the defined scale (0·10·100·200·300·400·500·600·700) |

### Summary
X values fixed · X unresolved · X files changed
```

If nothing needed fixing:
```
✓ No hardcoded values found — all properties already use ADS tokens.
```

---

*ADS Fixer Skill · cross-references: checker · foundation · brand-identity*
