---
name: design
description: "Entry point and router for the Accenture Design System (ADS) skill library. Use first for any request to build, generate, or review ADS UI — pages, prototypes, components, charts, Gen AI interfaces. Says which core, component, and content skills to load, in what order, and which wins when they disagree."
---

# ADS Design — Visual Language Orchestrator

This is the entry point for the whole Accenture Design System skill set. It does not
define any tokens, components, or patterns itself — everything it says is a pointer to
where that content actually lives. Its only job is routing: given a task, say which
skill files to load, in what order, and when to stop.

> Load this file first, before any other ADS skill. It tells you what to load next.

**How skills are named.** Every skill is a folder holding a `SKILL.md`, and the folder
name is the skill name (`components/buttons/SKILL.md` is the `buttons` skill). File
paths in this skill are relative to the library root — the folder that holds `core/`,
`components/`, `qa/` and `kit/`.

How you reach the other skills depends on how the library was installed:
- **As one folder in the personal skills folder** (`~/.claude/skills/ads-skill-library/`,
  the way the README describes): only the front-door skill `ads-skill-library` is listed.
  Read the other skills as files by their path from the library root.
- **As the `ads` plugin** (maintainers): each skill is also listed on its own, namespaced
  `ads:<name>` — e.g. `/ads:foundation`.

---

## 1. The Skill Hierarchy

Skills are layered. Each layer implements the one above it — never the reverse.

```
brand-identity         →  defines the brand: voice, principles, colour meaning, imagery, logo rules
        ↓
foundation             →  translates brand primitives into web tokens: colour, type,
                          spacing, motion, elevation, borders, gradients, CTA hierarchy
        ↓
icons                  →  the icon system (which library, which size) — sits beside
                          Foundation, not under it; every component consumes it directly
        ↓
component skills       →  one skill per component (buttons, header, modal, …;
                          full list in §3) — each implements Foundation + Icons
                          for one component. Never contradicts a layer above it — a
                          documented, explicit exception is the only way a component
                          skill overrides a Foundation rule (see §5).
```

Page-level patterns (a bento grid, a landing layout) have no skill of their own yet.
Compose them from the component skills, never invent a new component or token for
them, and flag the pattern in your summary.

If a task only touches one layer, only load that layer plus everything above it —
never load a layer's siblings or the layers below it.

---

## 2. Always Load (Core)

For **any** UI work, regardless of what's being built:

| Skill | File | Loads for |
|---|---|---|
| `brand-identity` | `core/brand-identity/SKILL.md` | Colour meaning, typography hierarchy, voice/tone, logo rules, imagery direction |
| `foundation` | `core/foundation/SKILL.md` | Every token: colour, type, spacing, motion, elevation, borders/radius, gradients, CTA hierarchy, accessibility contrast rules |
| `icons` | `core/icons/SKILL.md` | Icon library resolution order and sizing |
| `accessibility` | `core/accessibility/SKILL.md` | WCAG 2.2 AA requirements: colour contrast, text size, keyboard navigation, focus management, alt text, ARIA — mandatory for every build |

Load these four before writing a single line of markup or CSS. Accessibility is not a QA step — it is a build requirement enforced from the start. Do not load component or template skills yet — wait until the task's actual component is known.

### 2a. Copy and content — any build with user-facing text

Almost every build has text: headlines, body copy, button and link labels, form labels, helper and error text, empty states, toasts, alt text. Write it to Accenture's standards while building — not as a clean-up step after.

| When the build has... | Also load |
|---|---|
| Any user-facing text | `qa/content-copy-checker/SKILL.md` (`content-copy-checker`) — brand voice, inclusive language, AP-based style rules |
| Any user-facing text | `core/plain-language/SKILL.md` (`plain-language`) — the authority on reading level (Flesch Reading Ease 60–80) and plain-language writing |
| A page whose job is to persuade or tell a story (landing page, campaign page, case study, pitch) | `core/storytelling-persuasion/SKILL.md` (`storytelling-persuasion`) — narrative structure and headline sequence. Load it with `content-copy-checker`, not instead of it: the story structure comes from `storytelling-persuasion`, the line-by-line web copy rules from `content-copy-checker` |

Copy guidance never lives in a component skill. A component skill may set length limits or slot rules (e.g. "max 3 links"); the words themselves follow the skills above.

### 2b. Set up the page with the ADS kit

The skills describe ADS. The **kit** holds the files that make a page actually render
it. It lives at the library root, in `kit/` (from this skill's folder: `../../kit/`),
and is an unmodified copy of the ADS Hub's own files — `kit/README.md` says which Hub
version it came from.

| File | What it is |
|---|---|
| `kit/spec-tokens.css` | Every ADS token — colour, type, spacing, motion, grid, component tokens — light and dark |
| `kit/spec-components/ads-spec-*.js` | The ADS web components. Each file defines one or more `<ads-*>` tags. Plain JavaScript, no build step, no dependencies, works from `file://` |
| `kit/images/Gradient.png` | The shared brand gradient image (see `foundation`, Gradients) |
| `kit/fonts/` | Graphik, the brand typeface (Light 300, Regular 400, Semibold 600) and `graphik.css`, which loads it |

**Every build:**

1. Copy `kit/spec-tokens.css` into the project, next to the HTML file. Copy the
   `kit/fonts/` folder next to it too, keeping its four files together.
2. Copy only the `ads-spec-*.js` files for the components you use, next to the HTML
   file. Each component skill names its file and any files it depends on (for example
   the header also needs `ads-spec-navbar-link.js`). Code examples in the skills assume
   these files sit next to the page; adjust the paths if you put them in a subfolder.
3. In the page: `<html lang="en" data-theme="light">` (or `"dark"`) — the light and dark
   tokens only apply under a `data-theme` attribute. In the `<head>`, link
   `fonts/graphik.css` and `spec-tokens.css`, before any component script. Also link the
   **Material Symbols Sharp** stylesheet from `icons` and use the `material-symbols-sharp`
   class — several components draw their icons with it, and without it the icon's name
   shows as text instead. The header also needs the older Material Icons font (see
   `header` §1.11).
4. Use the `<ads-*>` component whenever the kit has one. Don't rebuild a component by
   hand from its skill's description when its `ads-spec-*.js` file is in the kit.
5. **Check that every component loaded.** Components often render other components
   inside themselves (the header renders `<ads-logo>`, the modal renders
   `<ads-close-button>`), and a missing script fails silently — that part of the page is
   just blank. While building, keep this at the end of the page (remove it before
   handoff) and check the browser console:

   ```js
   // Logs every <ads-*> tag on the page (including inside components) with no script loaded.
   // Runs on 'load' so it doesn't report components whose scripts are still loading.
   window.addEventListener('load', () => {
     const missing = new Set();
     (function scan(root) {
       root.querySelectorAll('*').forEach(el => {
         const tag = el.tagName.toLowerCase();
         if (tag.startsWith('ads-') && !customElements.get(tag)) missing.add(tag);
         if (el.shadowRoot) scan(el.shadowRoot);
       });
     })(document);
     console.log(missing.size ? 'Missing ADS scripts for: ' + [...missing].join(', ') : 'All ADS components loaded');
   });
   ```

   For a missing tag, load the file with the same name before the script that uses it
   (missing `<ads-logo>` → load `ads-spec-logo.js`). Child
   tags (such as `<ads-tab-item>`) are defined in their parent's file (`ads-spec-tab.js`).
   Some kit files also list their dependencies in the comment at the top of the file.

**Never edit kit files.** If a build needs something the kit doesn't do, write it in the
page's own CSS and flag it in your summary.

**Prototype grade.** The kit components are the ADS Hub's reference implementations.
They're right for prototypes. Production code should use the official ADS component
package where the team has access to it.

**Font.** Graphik is the approved brand typeface and ships in `kit/fonts/`. The tokens
already ask for it (`--font-brand`), so linking `fonts/graphik.css` is all a page needs.
If the font files are missing, text falls back to Arial — the page still works, but
it isn't on brand, so always include them.

---

## 3. Load Conditionally — Component Map

Load **only** the row(s) that match the task. A page that only needs a button doesn't
need `table` loaded alongside it.

| Task mentions... | Load |
|---|---|
| Button, CTA, icon button, dropdown button, split button | `components/buttons/SKILL.md` (`buttons`) — plus `dropdown` for a dropdown or split button, which draws its panel |
| Text link, inline or standalone link, link list, link group | `components/text-link/SKILL.md` (`text-link`) — plus `buttons` §4 for a text link group |
| Button group, segmented control, joined toggle buttons | `components/button-group/SKILL.md` (`button-group`) — in addition to `buttons`, not instead of it |
| Back to top button | `components/back-to-top/SKILL.md` (`back-to-top`) |
| Close button (dismiss affordance inside modals, drawers, toasts) | `components/close-button/SKILL.md` (`close-button`) |
| Media play button, video or audio play control | `components/media-play/SKILL.md` (`media-play`) |
| Header, app top bar, avatar | `components/header/SKILL.md` (`header`) — plus `navbar-link` and `product-lockup`, which the header is built from, plus `drawer` when using `nav-drawer` |
| Navigation links inside a header or subheader | `components/navbar-link/SKILL.md` (`navbar-link`) |
| Subheader, section navigation below the header | `components/subheader/SKILL.md` (`subheader`) — plus `navbar-link` |
| Menu bar, navigation inside a content area or panel | `components/menu-bar/SKILL.md` (`menu-bar`) — see §3a for menu bar vs subheader |
| Tabs | `components/tabs/SKILL.md` (`tabs`) |
| Breadcrumb | `components/breadcrumb/SKILL.md` (`breadcrumb`) |
| Pagination, page controls for tables, lists or search results | `components/pagination/SKILL.md` (`pagination`) |
| Footer | `components/footer/SKILL.md` (`footer`) |
| Drawer, side sheet, slide-out panel | `components/drawer/SKILL.md` (`drawer`) |
| Divider, horizontal or vertical rule | `components/divider/SKILL.md` (`divider`) |
| Custom scrollbar on a scrollable panel, list or dropdown | `components/scrollbar/SKILL.md` (`scrollbar`) |
| Product Lockup (logomark + product title, inline/stacked "way back" control) | `components/product-lockup/SKILL.md` (`product-lockup`) |
| Any form or form field (load with the field's own skill below) | `components/form-rules/SKILL.md` (`form-rules`) — shared label, helper/error, spacing, responsive and accessibility rules |
| Input label | `components/input-label/SKILL.md` (`input-label`) |
| Text field | `components/text-field/SKILL.md` (`text-field`) |
| Text area | `components/text-area/SKILL.md` (`text-area`) |
| Select, single-choice dropdown field, checkbox multi-select | `components/select/SKILL.md` (`select`) — plus `dropdown`, which draws its options panel |
| Dropdown panel, menu list, any control that opens a floating options panel | `components/dropdown/SKILL.md` (`dropdown`) |
| Date picker, calendar picker, start/end date range | `components/date-picker/SKILL.md` (`date-picker`) |
| Range slider, slider input | `components/range-slider/SKILL.md` (`range-slider`) |
| Checkbox | `components/checkbox/SKILL.md` (`checkbox`) |
| Radio buttons | `components/radio/SKILL.md` (`radio`) |
| Toggle, switch | `components/toggle/SKILL.md` (`toggle`) |
| Chip, filter chip | `components/chip/SKILL.md` (`chip`) |
| Search field | `components/search/SKILL.md` (`search`) |
| File upload | `components/file-upload/SKILL.md` (`file-upload`) |
| Table, data table | `components/table/SKILL.md` (`table`) |
| Card, card grid, clickable card, card actions | `components/card/SKILL.md` (`card`) |
| Tag, category or keyword label, metadata tag | `components/tag/SKILL.md` (`tag`) |
| Badge, count indicator, small status dot | `components/badge/SKILL.md` (`badge`) |
| Accordion, expandable section | `components/accordion/SKILL.md` (`accordion`) |
| Contained list, list rows inside a container | `components/contained-list/SKILL.md` (`contained-list`) |
| Modal, dialog | `components/modal/SKILL.md` (`modal`) |
| Popover | `components/popover/SKILL.md` (`popover`) |
| Tooltip | `components/tooltip/SKILL.md` (`tooltip`) |
| Toast, temporary notification | `components/toast/SKILL.md` (`toast`) |
| Alert, page-level banner, system message | `components/alert/SKILL.md` (`alert`) |
| Inline status | `components/inline-status/SKILL.md` (`inline-status`) |
| Progress bar or ring, loading spinner, skeleton placeholder, busy state | `components/progress/SKILL.md` (`progress`) |
| Charts, KPI cards, insights, legends, data-vis status indicators | `components/datavis/SKILL.md` (`datavis`) — plus `chip` for chart filter chips, `select` / `tabs` for other chart filters |
| Prompt bar, chat composer | `components/prompt-bar/SKILL.md` (`prompt-bar`) |
| Chat messages, conversation thread, agent chip, chat avatar | `components/chat-messages/SKILL.md` (`chat-messages`) |
| Message actions (copy / regenerate / feedback toolbar under an AI reply) | `components/message-actions/SKILL.md` (`message-actions`) |
| Show thinking, AI reasoning / sources disclosure | `components/show-thinking/SKILL.md` (`show-thinking`) |
| Prompt chips, prompt cards, suggested prompts | `components/prompt-suggestions/SKILL.md` (`prompt-suggestions`) |
| Gen AI sidebar, conversation history | `components/genai-sidebar/SKILL.md` (`genai-sidebar`) |
| Gen AI canvas, agent workspace panel | `components/canvas/SKILL.md` (`canvas`) |
| Resizable panel divider, drag handle, split-pane resize | `components/resize-handle/SKILL.md` (`resize-handle`) |

If a task spans more than one row, load all of them — but still nothing outside what's
actually needed.

### 3b. Kit components with no skill yet

The kit has a few components the library doesn't cover yet. Use them when the task
needs them — don't hand-build a replacement — but there is no skill to follow:

| Component | Kit file | What it is |
|---|---|---|
| `<ads-stepper>` | `ads-spec-stepper.js` | Step indicator for ordered, multi-step flows (`tabs` §1.3 points here instead of tabs) |
| `<ads-treenav>`, `<ads-treenav-item>` | `ads-spec-treenav.js` | Tree navigation for nested sections |
| `<ads-structured-list>` (+ `<ads-sl-head>`, `<ads-sl-row>`, `<ads-sl-cell>`) | `ads-spec-structured-list.js` | Structured list — rows of label/value data lighter than a table |
| `<ads-carousel-controls>` | `ads-spec-carousel-controls.js` | Previous / next / position controls for a carousel |
| `<ads-input-rating>` | `ads-spec-input-rating.js` | Star-style rating input |
| `<ads-list>` | `ads-spec-list.js` | Plain bulleted or numbered list for running text (not `contained-list`) |

**How to use one:** read the comment at the top of its kit file — it lists the
attributes, slots, events and dependencies. Apply the core skills (`foundation`,
`accessibility`, copy) as usual, check the result against §6.2, and say in your summary
that the component has no library skill, so its usage wasn't checked against one.

### 3a. Which navigation component to use

| Need | Component |
|---|---|
| Global app structure, primary sections | `header` — `ads-navbar-link` items in `slot="nav"` |
| Section navigation directly under the header | `subheader` — navbar links in `slot="tabs"` |
| Navigation inside a content area or panel (not directly under the header) | `menu-bar` |
| Switching between views of the same data in one screen area | `tabs` |
| Showing location within a page hierarchy (2+ levels) | `breadcrumb` |
| Inline references within body copy | `text-link` |
| Legal, compliance, and supplementary links | `footer` |
| Logomark + product title on a page with no header or side-nav | `product-lockup` |

**Page stacking order** — top to bottom:

```
[ Header ]        ← always topmost; sticky at top: 0; z-index: var(--z-nav)
[ Subheader ]     ← optional; position: relative — pin it below the header with page CSS
                    only when a long section needs it (never sticky by default)
[ Breadcrumb ]    ← optional; inside the page content area
[ Page content ]
[ Footer ]        ← always last; position: static — never sticky or fixed;
                    variant="default" on light and dark pages,
                    variant="inverse" only with an inverse header.
                    Not on Gen AI app screens (§6.2)
```

**Gen AI app screens** (chat, conversation, agent workspace) have no footer. The
conversation fills a full-height column: header, then the thread
(`flex: 1; overflow-y: auto`), then the prompt bar docked in-flow at the bottom of the
same 768px column — not `position: fixed`. Details: `chat-messages` and `prompt-bar`.

**Footer variant pairing.** The kit footer has two variants only: `default` and
`inverse`. There is no dark variant.

| Page / header | Footer |
|---|---|
| Light page (`light` header) | `variant="default"` — white, from theme tokens |
| Dark page (`dark` header, `data-theme="dark"`) | `variant="default"` — its tokens turn it black with white text |
| Footer on a brand gradient or dark image (`inverse` header) | `variant="inverse"` — transparent, so the surface behind it shows through |

Only the Header is sticky by default. One header per page, at most one subheader per section.

---

## 4. The Pre-build Checklist Gate

Every component and template skill says the same thing before its own guidance
begins: **run the Pre-build Checklist from `foundation` (§18) before finalising
anything.** That instruction is not repeated here — it is not optional, and it applies
regardless of which row in §3 was loaded. Skipping it is the single most common way a
build drifts from the token system.

---

## 5. Precedence — When Layers Disagree

- **A component skill overriding Foundation is only valid if it's an explicit,
  documented exception** — e.g. the Button label using Regular (400) instead of
  Foundation's general Semibold-for-UI-text default (`buttons` §1.8). An
  undocumented deviation is a bug, not an override.
- **Brand Identity vs. shipped tokens:** where `brand-identity` and
  `spec-tokens.css` genuinely disagree (a primitive that doesn't match the brand
  spec), document the token as currently implemented and flag it for design review —
  never silently "correct" a shipped token to match brand guidance, and never silently
  ship brand guidance that contradicts the real token. See `foundation`'s several
  "Known discrepancy" callouts for the established pattern.
- **The kit vs. a skill:** `kit/spec-tokens.css` and `kit/spec-components/` come straight
  from the ADS Hub, the source of truth. If a skill names a token or value the kit
  doesn't have, follow the kit and flag the skill as out of date.
- **A page-level pattern never introduces its own token or component variant.** If a
  bento tile needs something a component skill doesn't already support, that's a gap
  to raise, not a reason to invent one-off CSS.
- **Library exceptions are labelled.** Where the library deliberately differs from the
  ADS Hub (for example the white Inverse Secondary hero CTA, `buttons` §1.2a), the skill
  says so in a "Known discrepancy" or "Library exception" callout. Follow the callout.
- **Hub pages are references, not dependencies.** Some skills name the ADS Hub page a
  component is documented on (`Components/*.html`). Those pages are only in the Hub —
  never link to or load them from a build.

---

## 6. Build Standards and Hard Rules

### 6.1 How to build

- **Every prototype proves something** — an interaction model, a technical approach, a
  design pattern. If the goal hasn't been stated, ask before building.
- **Default stack: vanilla HTML/CSS/JS** — fast to generate, easy to review, no tooling.
  Use Angular only when the prototype needs routing between several views, reusable
  component architecture or services, or the receiving engineering team works in Angular.
  If you choose Angular, say why in the summary.
- **Code is commented and self-documenting.** Prototypes are handed to stakeholders and
  engineers who weren't in the session: comment non-obvious logic, name things clearly,
  and order files so they read top to bottom.
- **ADS compliance is a deliverable, not polish.** Don't invent design patterns. If a
  component isn't covered by these skills, build the closest thing from existing
  components and flag it in the summary.
- **Make reasonable calls.** If a decision is ambiguous, choose sensibly and note it in
  the summary. Only stop to ask when the choice would mean significant rework to undo.
- **Finish with a short summary:** what was built, why key decisions were made, and
  anything ADS didn't cover. Enough to evaluate and redirect — not a line-by-line tour.
- **Reuse, don't retype.** When a new page shares a header or footer with an existing
  page in the same project, copy that markup and change only what must change (title,
  active link) — never rebuild it from memory.

### 6.2 Hard rules — check every one before finishing

These are confirmed recurring violations. Treat each as a hard constraint.

**Logo / product lockup**
- Logomark only — the ">" symbol at 28×31px. Never the full "accenture" wordmark.
- Purple mark on light surfaces. On plain neutral dark surfaces (black,
  `--color-neutral-500`) the purple mark is allowed (`lockup-mode="inverse-brand"`). On
  brand gradients, purple fills and photos the mark is white
  (`lockup-mode="inverse-contrast"`). Library exception — `foundation` §9.
- The logomark and the product title are two separate links.

**CTA hierarchy**
- One Brand Primary button per screen. No exceptions.
- Secondary actions beside it use Brand Secondary, Brand Tertiary or Brand Ghost (on
  light surfaces) or Inverse Tertiary / Inverse Ghost (on gradient or dark surfaces).
- Cards never get a Primary button (`card` §1.13). Form fields and supporting sections
  never get one if the page already has one.

**Hero gradient CTA**
- On any gradient or dark hero — a section whose background is a `radial-gradient`,
  `linear-gradient`, the gradient image or a `--color-brand-*` fill — the main CTA is
  **Inverse Secondary with a white fill and black text**. Never Brand Primary: a purple
  button dissolves into a purple background.
- `<ads-button>` renders Inverse Secondary black (the Hub default), so the page **must**
  add the token override from `buttons` §1.2a. This is a documented library exception.
- Supporting actions on the hero use Inverse Tertiary or Inverse Ghost — never the Brand
  variants, which are for light surfaces.

**Border radius**
- `--radius-square` (0px) on every interactive element — buttons, inputs, cards, modals,
  selects, text areas. `--radius-rounded` is for loading spinners and avatars only.
- Documented exception: the radio selector ring is a circle (`border-radius: 50%`),
  because a square radio reads as a checkbox (`radio` §1.6).

**Card accent bar**
- 4px `--color-brand-300` bar on the **bottom** edge only. Never top, left or right.
- Fixed 4px height, `transform-origin: bottom`. Animate `transform: scaleY(0)` at rest →
  `scaleY(1)` on hover — never animate `height`.

**Eyebrows**
- Only when the user explicitly asks for one — never by default. At most one per page.
  Sentence case ("What we do"), never ALL CAPS, never `text-transform: uppercase`
  (`foundation`, Eyebrow).

**Footer**
- Light and dark pages → `variant="default"`: 1px `--global-border-color-200` top
  border, links hover to `--color-brand-300`. Its theme tokens make it white with dark
  text on a light page and black with white text on a dark page. A black footer is for
  dark mode only.
- `variant="inverse"` (transparent) only where the footer sits on a brand gradient or
  dark image, with an inverse header. The kit has no dark variant (§3a).
- `<ads-footer>` ships with no top border and neutral link hovers, so the page **must**
  add the CSS block from `footer` §1.12. This is a documented library exception.
- **Gen AI app screens have no footer** (chat, conversation, agent workspace).

> **Library exception — no footer on Gen AI app screens.** The footer rule above is for
> pages. A Gen AI app screen is a full-height tool: the conversation fills the screen
> down to the docked prompt bar (§3a), so it has no `<ads-footer>`.

**Charts**
- Native Canvas 2D with the chart kit in `datavis` §0 — never Recharts or any chart
  library or CDN script. Light and dark mode, animated, with a hidden data table.
- Bar hover shows the tooltip only. Never change the fill or opacity of other bars; the
  `mouseleave` handler only hides the tooltip.

**Accessibility**
- WCAG 2.2 AA throughout — contrast, visible focus, keyboard navigation, alt text, ARIA
  (`accessibility`).

---

## 7. Orchestrator Rules

| ✅ DO | ❌ DON'T |
|---|---|
| Load all four Core skills (§2) for any UI task, before anything else | Jump straight to a component skill without Foundation, Brand Identity, or Accessibility loaded |
| Set up every page with the kit (§2b): `spec-tokens.css`, `data-theme`, and the `ads-spec-*.js` files it uses | Recreate tokens or components by hand when the kit has them |
| Load only the component skill(s) the task actually touches (§3) | Load every component skill "just in case" |
| Write user-facing text with `content-copy-checker` and `plain-language` loaded (§2a) | Treat UI copy as placeholder text to fix later |
| Run the Pre-build Checklist before finalising any build | Treat the checklist as optional or skip it under time pressure |
| Check every hard rule (§6.2) before finishing | Ship without checking the logo, CTA hierarchy, hero CTA, radius, accent bar, eyebrow and footer rules |
| Treat an undocumented component/Foundation mismatch as a bug to flag | Silently patch around a token/spec disagreement without noting it anywhere |
| Treat `kit/` as read-only — copy files from it into the project | Edit a kit file |
