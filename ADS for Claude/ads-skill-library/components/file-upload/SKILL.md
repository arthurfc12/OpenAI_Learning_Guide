---
name: file-upload
description: "ADS File Upload (ads-file-upload): drop-zone and button variants, file list states, validation, tokens, events, and accessibility. Use when building or reviewing a file picker, drag-and-drop upload area, attachment field, or per-file upload status list."
---

# ADS File Upload

This skill covers the ADS File Upload component (`ads-file-upload`). It depends on `foundation` — all token values, spacing, motion, and accessibility rules defined there apply here. The upload buttons are native `<button>` elements the component styles as ADS Secondary SM, using the `--button-*` tokens owned by `buttons` — not `<ads-button>`.

> Always run the **Pre-build Checklist** from `foundation` before finalising any File Upload instance.

> When the upload sits inside a form, also load `form-rules` — shared label, helper/error, spacing, responsive and accessibility rules live there.

---

## 1. File Upload

### 1.1 Overview

File Upload collects one or more files from the user. It has two modes: a bordered **drop-zone** (default, also supports drag-and-drop) and a compact **button**. Each selected file appears in a file list below the control with its name, size, and a status — loading, then done or error.

ADS Hub page: `Components/File-upload.html` (Hub only — not shipped with this plugin).
Web component: `ads-spec-file-upload.js` (spec/prototype implementation — file names below use the short `ads-*.js` form).

> The component validates size client-side and simulates a 1000ms processing window only. Real transfer (XHR / fetch / FormData) is implemented by the consumer in the `ads-file-upload-change` listener.

---

### 1.2 When to Use

| Situation | Rationale |
|---|---|
| The user must attach one or more files to a form or flow | Documents, images, data exports |
| Drag-and-drop is a useful affordance | Drop-zone gives a large, obvious target |
| File type and size need inline validation feedback | Errors appear per file, before anything is submitted |

---

### 1.3 When Not to Use

- **Selecting from existing assets** — use Select or an asset picker.
- **Inside a dense data-table row** — use an inline icon button that opens the picker.
- **Background uploads with no visible progress** — use a background upload with a toast.
- **Server-generated files** — provide a download link instead.
- **A URL or text reference is enough** — use a Text Field.

---

### 1.4 Anatomy

```
DROP-ZONE VARIANT
┌─────────────────────────────────────────┐  1px solid border
  ① Upload icon
  ② "Upload or drag & drop a file here."
  ③ "JPEG, .PNG, .MP4, … formats, up to 100 MB."
  ④ [ Upload file ]
└─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─┘

BUTTON VARIANT
[ ↑ Upload files ]

FILE LIST (both variants, always below the control)
⑤ filename.pdf                              ⑧ [×]
⑥ [spinner] / [✓] / [!]   ⑦ 1.2 MB / "File exceeds maximum size"
```

| # | Part | Required | Notes |
|---|---|---|---|
| 1 | Upload icon | Drop-zone | 24px `cloud_upload` (Material Icons Sharp), `--color-brand-core-400`, `aria-hidden="true"` |
| 2 | Headline | Drop-zone | Body/LG semibold — 18px / 28px, body-primary colour. Set via `headline` |
| 3 | Description | Drop-zone | Accepted formats + size limit. Body/SM 14px, body-tertiary colour. Set via `description` |
| 4 | Upload button | Drop-zone | Native button styled as ADS Secondary SM; receives `disabled` with the zone |
| 5 | File name | Per file | Body/MD, body-primary. Truncates with ellipsis; full name in `title` |
| 6 | Status icon / spinner | Per file | 20px. Loading: CSS spinner · Done: `check_circle` · Error: `error` (status colour on the icon only) |
| 7 | Size / error text | Per file | File size, or "File exceeds maximum size" — always body-primary, never status colour |
| 8 | Remove button | Per file | 20px `clear` icon, `aria-label="Remove file"` |

---

### 1.5 Variants

| `variant` | When to use |
|---|---|
| `drop-zone` (default) | Drag-and-drop is useful, or the form has room for a larger target |
| `button` | Space is constrained or drag-and-drop is not expected (incl. mobile — see §1.12) |

---

### 1.6 States

**Drop-zone:**

| State | Border | Background | Notes |
|---|---|---|---|
| Rested | 1px solid `--global-border-color-300` | `--global-background-surface-primary` | Default |
| Hover | 1px solid `--global-border-color-400` | `--global-background-surface-secondary` | Mouse only |
| Dragover | 4px solid `--color-brand-core-400` | `--global-background-surface-secondary` | Added on `dragenter`, removed on `dragleave` / `drop` |
| Disabled | solid `--global-border-color-200` | `--global-background-surface-secondary`; text `--global-text-body-color-tertiary`; `cursor: not-allowed`, `pointer-events: none` — no opacity modifier; upload button also `disabled` |

> **Solid, not dashed.** The Hub's `<ads-file-upload>` draws the drop zone with a dashed border; `foundation` §5 requires every border to be solid. Override the component's border-style to `solid` until the Hub decides (open item in `HUB-REVIEW.md`).

**File item:**

| State | Status indicator | Second line |
|---|---|---|
| Loading (0–1000ms) | Spinner ring, top border `--global-border-color-focus` | File size |
| Done | `check_circle` — `--global-text-body-color-secondary` | File size |
| Error | `error` — `--global-border-color-critical` | "File exceeds maximum size" — `--global-text-body-color-primary` |

---

### 1.7 Behavior

- **Click** anywhere on the drop-zone, or activate the upload button (Enter / Space), to open the OS file picker.
- **Drop** files onto the zone to add them directly (drop-zone only).
- Each selection **appends** to the file list — it never replaces it.
- Every file starts in Loading for 1000ms, then moves to Done (`file.size ≤ max-size-mb`) or Error (oversized).
- **Remove** (×) deletes the file from the list immediately and fires `ads-file-upload-remove`.
- `accept` filters types before the picker opens; size is validated client-side before any upload.
- Never auto-submit the surrounding form when a file finishes.
- Do not animate the drop-zone height.

**Real upload flows (consumer-implemented):** when a prototype wires real transfer, keep status **per file** (never one global spinner for many files), let the user cancel an in-progress upload, and offer a "Try again" action on a failed file without making them re-select it or restart the form. If a determinate progress bar is shown, give it `role="progressbar"` with `aria-valuenow` / `aria-valuemin="0"` / `aria-valuemax="100"`.

---

### 1.8 Props / API (web component)

**Attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `variant` | `"drop-zone"\|"button"` | `"drop-zone"` | Visual mode |
| `headline` | string | `"Upload or drag & drop a file here."` | Drop-zone headline |
| `description` | string | `"JPEG, .PNG, .MP4, .PDF, .DOCX, .XLSX, .CSV, .PPT, .TXT formats, up to 100 MB."` | Formats and size limit. Drop-zone only |
| `multiple` | boolean (presence) | absent | Allow several files per picker session |
| `accept` | string | `""` | MIME types or extensions forwarded to the native input — e.g. `".pdf,.docx"` |
| `max-size-mb` | number | `10` | Client-side size limit in MB. Set it to the real server limit |
| `disabled` | boolean (presence) | absent | Disables picker, drag-drop, remove and upload buttons |

> The default `description` says 100 MB but the default `max-size-mb` is 10. Always set both explicitly so the copy matches the enforced limit.

**Events (`bubbles: true, composed: true`):**

| Event | Detail | Fires when |
|---|---|---|
| `ads-file-upload-change` | `{ files: File[] }` | Files added via picker or drop — once per add operation, not per file or status change |
| `ads-file-upload-remove` | `{ name: string, index: number }` | User clicks × on a file. The file is already removed from internal state |

**CSS Parts:**

| Part | Element |
|---|---|
| `zone` | Drop-zone container (drop-zone only) |
| `button` | Upload button (button variant only) |
| `file-list` | File list container (both variants) |

---

### 1.9 Token Cheat-sheet

```css
/* Drop-zone */
border:     1px solid var(--global-border-color-300);   /* hover: -400 · dragover: 4px var(--color-brand-core-400) */
background: var(--global-background-surface-primary);            /* hover / dragover / disabled: --global-background-surface-secondary */
padding:    var(--spacing-40);                           /* 40px, all four sides */
gap:        var(--global-gap-sm);                        /* 16px — icon, text block, button */
/* headline → description gap: var(--spacing-4) (4px) */

/* File list */
border-bottom: 1px solid var(--global-border-color-200); /* item dividers */
color: var(--global-text-body-color-primary);            /* name + error text */
color: var(--global-text-body-color-secondary);          /* size + done icon */
color: var(--global-border-color-critical);              /* error ICON only — never text */

/* Focus ring — ADS double ring via --focusblock-outline-* (2px inner, 4px outer brand) */

/* Motion — --duration-fast already carries ms */
transition: border-color var(--duration-fast, 150ms) var(--easing-standard),
            background   var(--duration-fast, 150ms) var(--easing-standard);
```

Radius: square (`--radius-square`) on the zone, buttons and file items.

---

### 1.10 Script Load Order

```html
<!-- Self-contained — both variants use native buttons, so no other component script is needed -->
<script src="ads-spec-file-upload.js"></script>
```

```html
<ads-file-upload
  multiple
  accept=".pdf,.docx,.xlsx"
  max-size-mb="25"
  headline="Attach supporting documents"
  description=".PDF, .DOCX, .XLSX formats, up to 25 MB."></ads-file-upload>
```

---

### 1.11 Accessibility

| Rule | Detail |
|---|---|
| Native input | The real `<input type="file">` stays in the DOM (visually hidden) — never rely on drag-and-drop alone |
| Keyboard path | The zone has no `role` or `tabindex`; keyboard access is the focusable upload button inside it |
| Icons | Upload, done and error icons are `aria-hidden="true"`; the loading spinner is `role="status"` with `aria-label="Uploading {file name}"` |
| Remove button | `aria-label="Remove file"` |
| Error communication | Icon **and** text ("File exceeds maximum size") — never colour alone |
| Status announcements | Done / error transitions are not announced by the component. When status matters, mirror it in a polite live region outside the component (e.g. "report.pdf uploaded", "report.pdf failed") |
| Reduced motion | Under `prefers-reduced-motion: reduce`, transitions drop to 0.01ms and the spinner runs one iteration |

---

### 1.12 Responsive

| Viewport | Rule |
|---|---|
| Desktop (≥ 720px) | Full drop-zone with drag-and-drop surface |
| Mobile (< 720px) | Use `variant="button"` — drag-and-drop is not available on touch; the picker opens directly |
| All widths | File list rows stay full-width below the control |

---

### 1.13 Constraints & Guardrails

| ✅ Do | ❌ Don't |
|---|---|
| State accepted types and max size in `description` | Leave users guessing, or describe formats only in copy outside the component |
| Use `accept` and `max-size-mb` to validate before upload | Validate only server-side after a full upload attempt |
| Put status colour on the icon only | Apply `--global-border-color-critical` to error text |
| Show per-file status rows | Show a single global spinner for all files |
| Offer "Try again" on a failed real upload, keeping the file | Force the user to re-select the file or restart the form |
| Let users cancel an in-progress upload | Lock the UI with no escape during upload |
| Keep the file list below the zone / button | Move the file list above the upload control |
| Use `multiple` for multi-file forms | Add your own multiple-file logic around the component |
| Let the component draw its own upload button | Slot or wrap an extra `<ads-button>` around the component to open the picker |
