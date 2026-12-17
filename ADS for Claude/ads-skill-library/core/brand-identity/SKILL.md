---
name: brand-identity
description: "Accenture brand identity: brand principles, colour meaning, typography hierarchy, logo and logomark rules, photography, illustration, voice and tone. Use for any ADS UI work, and whenever a task involves brand expression, copy tone, logo usage, or imagery."
---

# Accenture Brand Identity

This skill defines the **visual and expressive layer** of the Accenture brand. It controls how the brand looks, sounds, and feels across all channels — from UI surfaces to presentations, microsites, and marketing assets.

**What this skill controls:** brand expression, color application, typography hierarchy, imagery direction, voice and tone, logo usage, and visual principles.

**What this skill does NOT control:** component structure, layout logic, interaction states, spacing tokens, or accessibility mechanics. Those are owned by `foundation` and the `components:*` skills.

**Relationship to other skills:**
- `brand-identity` sits **above** `foundation`. Foundation translates brand primitives into web tokens. Brand Identity defines those primitives.
- `components:*` skills implement Foundation rules. They are **not changed** by this skill.
- Future skills (`branding:ppt`, `branding:microsites`) will inherit from this skill and from Foundation in parallel.

> This skill is **additive only**. It introduces no breaking changes to existing tokens, components, or implementations. Anything that would require migration is explicitly flagged with ⚠️ **[FUTURE MIGRATION]**.

---

## 1. Brand Principles

These are not design decisions — they are the strategic mandates that all design decisions must serve.

| Principle | Meaning in practice |
|---|---|
| **Purpose-led** | Every output should connect back to "delivering on the promise of technology and human ingenuity." Avoid style for style's sake. |
| **Reinvention partner** | Visual language must project confidence and capability. No tentative layouts, no decorative complexity, no visual noise. |
| **Simple and subtractive** | Remove until only the essential remains. White space is active — it gives hierarchy to what stays. |
| **Squares, not circles** | Angular elements throughout. No rounded image crops, no circular graphic elements. This is a hard rule, not a preference. |
| **Purple with purpose** | Purple marks Accenture's presence and highlights key moments. It is not used for navigation, decoration, or volume fill. |
| **Human-led, AI-assisted** | Brand outputs — copy, imagery, motion — require human editorial control. AI tools are workflow aids, never final arbiters of brand decisions. |

---

## 2. Visual Identity

### 2.1 Brand Aesthetic Rules

Three core principles govern all visual layouts. These apply to UI, presentations, microsites, and print.

**Squares not circles**
- All image crops are rectangular. Never circular or rounded.
- All graphic containers use square or sharp corners (`--radius-square: 0px` in ADS).
- The Greater Than symbol is angular — all visual decisions must harmonize with it.

**Light and dark mode**
- **Light mode is always the default.** Use white backgrounds for text-heavy, content-heavy, or printed material.
- **Dark mode is the second choice.** Reserved primarily for digital-first, ambient, or high-impact storytelling contexts.
- Never mix light and dark modes in the same layout.

**Purple with purpose**
- Purple is used to highlight Accenture's presence and moments of emphasis.
- Purple is complemented by neutrals — not stacked against other saturated colors.
- If everything is purple, nothing is purple. Use sparingly.

---

### 2.2 Color System

#### Brand color primitives (source of truth)

These are the raw brand values from the guidelines. They map to existing ADS tokens without conflict.

| Brand name | HEX | Maps to ADS token | Notes |
|---|---|---|---|
| Core purple | `#A100FF` | `--color-brand-300` | Primary brand color. Default choice for all applications. |
| Dark purple | `#7500C0` | `--color-brand-400` | Hover states, deeper emphasis on light backgrounds. |
| Darkest purple | `#460073` | `--color-brand-500` | Active/pressed states, brand backgrounds. |
| Light purple | `#C2A3FF` | `--color-brand-200` | Light accent, ghost borders, tinted fills. |
| Lightest purple | `#E6DCFF` | `--color-brand-100` | Subtle background tint, hover fills. |
| Black | `#000000` | `--color-black` | Dark-mode footer, dark backgrounds. Light-mode footer uses white (`--global-background-surface-primary`). |
| Dark gray (body) | `#818180` | — | ⚠️ **[CONFLICT — see §2.3]** |
| Medium gray | `#CFCFCF` | `--color-neutral-200` | Borders, dividers. |
| Light gray | `#F1F1EF` | `--color-neutral-100` | Page background, table headers. |
| White | `#FFFFFF` | `--color-white` | Card and modal backgrounds. |

**Secondary colors (infographics only)**

| Brand name | HEX | Maps to ADS token | Permitted in |
|---|---|---|---|
| Pink | `#FF50A0` | `--color-secondary-pink` | Light mode, dark mode |
| Blue | `#224BFF` | `--color-secondary-blue` | Light mode only |
| Aqua | `#05F2DB` | `--color-secondary-aqua` | Dark mode only |

> Secondary colors are for data visualization and infographics **only**. They must never be used for headlines, body text, links, backgrounds, buttons, or any primary UI element. Text links are purple — `<ads-text-link variant="brandalt">`, not the kit's blue/aqua `brand` default (`text-link` §1.5).

#### Color proportion rules

| Mode | Neutrals | Purple spectrum | Secondary / accent |
|---|---|---|---|
| Light mode | 60–70% | 30–40% (lighter end of spectrum) | < 5% |
| Dark mode | 60–70% | 30–40% (darker end of spectrum) | < 5% |

#### Color application rules

| ✅ DO | ❌ DON'T |
|---|---|
| Default to core purple (`--color-brand-300`) as the primary brand color | Use purple for navigation chrome, decorative fills, or background wallpaper |
| Use purple to highlight a key phrase, stat, or moment of emphasis | Highlight multiple elements in the same layout — one highlight per layout |
| Pair purple with generous neutral space so it stands out | Stack purple against other saturated colors |
| Use light purples on dark backgrounds, dark purples on light backgrounds | Use core purple (`#A100FF`) on white text where contrast is insufficient |
| Use secondary colors exclusively for data and infographics | Use pink, blue, or aqua for primary UI elements or headlines |
| Apply color consistently across light/dark mode as separate compositions | Mix light and dark mode treatments in the same layout |
| Default to light mode for text-heavy material | Default to dark mode first |

---

### 2.3 Token Conflict — Dark Gray

**Conflict identified:**

| Brand value | Brand name | HEX |
|---|---|---|
| Branding guidelines body copy gray | Dark gray | `#818180` |
| ADS Foundation body text | `--color-neutral-400` | `#555555` |
| ADS Foundation secondary text | `--color-neutral-400` | `#555555` |

The branding PDF uses `#818180` (Pantone Cool Gray 8C) as its body copy gray for print. ADS uses `#555555` for secondary text on screen.

**Resolution (non-breaking):**
- ADS Foundation tokens are **not changed**. `--color-neutral-400: #555555` remains the UI text token.
- `#818180` is correct for **print, PDF, and PowerPoint** contexts where screen contrast requirements differ.
- ⚠️ **[FUTURE MIGRATION]** If a `branding:ppt` or `branding:print` skill is created, introduce `--brand-gray-print: #818180` as a new non-web token scoped to those contexts only.

---

### 2.4 Highlighted Type

Highlighted type is a brand-specific typographic treatment — not a component. Use it for **one word** in a headline only, and only when it's asked for.

**In UI and web builds, use foundation's headline highlight** — class `.ads-headline-highlight`, with its spec and CSS in `foundation` (Headline word-highlight variant). Don't define another class.

**Brand rules** (these apply in every medium):
- Highlight block color: always `--color-brand-300` (`#A100FF`) — no other color permitted
- Text on highlight: white only
- Used in headlines only — never body copy, captions, or UI labels
- One word, one highlight per layout — never multiple highlights in the same composition
- Do not highlight punctuation
- Do not apply to GT Sectra Fine
- Block must have visual breathing room — never create a highlight so narrow the text is cramped

```html
<!-- Example: one word, purple block, white text -->
<h1>We work at the heart of <mark class="ads-headline-highlight">change</mark></h1>
```

---

## 3. Typography

### 3.1 Typeface System

| Role | Typeface | Weights |
|---|---|---|
| **Primary** | Graphik | Semibold (600), Regular (400) |
| **Secondary / quotes** | GT Sectra Fine | Regular, Bold |
| **Fallback (no Graphik)** | Arial | — |
| **Monospace (code only)** | Courier | — |

**ADS alignment:** `--font-brand` is already mapped to Graphik in Foundation. This is consistent with brand guidelines. No token change required.

**GT Sectra Fine** has a token: `--font-brand-serif` (`'GT Sectra Fine', Palatino, serif`, in `spec-tokens.css` — see `foundation` §2). It is intentionally absent from UI components and is for marketing materials, presentations and editorial moments only. The font files aren't in the kit or the ADS Hub, so `--font-brand-serif` renders in Palatino unless the project supplies GT Sectra Fine itself.

---

### 3.2 Type Hierarchy — Marketing Scale

The brand guidelines define two mathematical type scales for marketing layouts. These are **not for UI components** — they apply to presentations, microsites hero sections, editorial assets, and marketing collateral.

**Golden Ratio scale (1.618×) — preferred for most layouts**

| Level | Role | Typeface | Size |
|---|---|---|---|
| Display / H1 | Campaign headlines | Graphik Semibold | ~80pt / 107px |
| H2 | Supporting headline | Graphik Regular | ~32pt / 43px |
| H3 | Section heading | Graphik Semibold | ~20pt / 27px |
| Body | Paragraph copy | Graphik Regular | ~12pt / 16px |
| Caption / Legal | Footnotes, credits | Graphik Regular | ~8pt / 11px |

**Perfect Fifth scale (1.5×) — for tighter, denser layouts**

| Level | Role | Typeface | Size |
|---|---|---|---|
| Display / H1 | Campaign headlines | Graphik Semibold | ~90pt / 120px |
| H2 | Supporting headline | Graphik Regular | ~40pt / 53px |
| H3 | Section heading | Graphik Semibold | ~27pt / 36px |
| Body | Paragraph copy | Graphik Regular | ~12pt / 16px |
| Caption / Legal | Footnotes, credits | Graphik Regular | ~8pt / 11px |

**ADS alignment:** ADS Foundation uses a screen-optimized type scale in pixels/rem. The above scales are for marketing outputs (print, slides, editorial). They do not replace ADS UI type tokens.

---

### 3.3 Typography Rules

| ✅ DO | ❌ DON'T |
|---|---|
| Use Graphik Semibold for headlines and section headings | Use a Medium or Bold weight — Graphik ships Light (300), Regular (400) and Semibold (600) only |
| Use Graphik Regular for body copy, captions, sub-labels | Use GT Sectra Fine for body copy |
| Use sentence case for all headlines | Use title case for general headlines |
| Left-align all text as the default | Center-align body copy |
| Use Graphik Semibold for body copy on dark backgrounds below 12pt | Use Graphik Regular at 10pt or smaller on dark backgrounds |
| Use GT Sectra Fine only for pull-quotes and call-outs | Use GT Sectra Fine as a primary headline typeface |
| Maintain strong contrast between weight levels | Use adjacent weights (e.g. Light next to Regular) — the contrast disappears |
| Use Arial when Graphik is unavailable | Use any other sans-serif as a Graphik substitute |

---

## 4. Logo & Mark

### 4.1 Overview

The Accenture logo is the **only** logo the brand has. No new logos may be created for any purpose — ERGs, events, sub-brands, offers, or teams.

**Components:**
- **Wordmark** ("Accenture" in Graphik) — cannot appear without the Greater Than symbol
- **Greater Than symbol (>)** — the primary brand mark; always solid, never cropped, never modified

### 4.2 Greater Than Symbol — Colors

| Variant | When to use |
|---|---|
| Core purple `#A100FF` | Default — always. Use over light backgrounds and most photography. |
| White `#FFFFFF` | When purple doesn't provide sufficient contrast against the background. |
| Black `#000000` | When color is unavailable or when white/purple fail contrast requirements. |

**In digital UI:** the purple mark is fine on light surfaces and on plain neutral dark surfaces (black, `--color-neutral-500`). On brand gradients, purple fills and photos the mark is white. Assets and the library exception: `foundation` §9.

Never alter the symbol's color to any other value. Never apply opacity. Never place an image, gradient, or texture inside the symbol.

### 4.3 Logo Placement

| Priority | Position | When |
|---|---|---|
| Primary | One of the four corners | Standard layouts |
| Secondary | Center top or bottom | Center-aligned or extreme vertical layouts |
| Special | Center left or right | Content-heavy or extreme horizontal layouts |

Clear space = use the Greater Than symbol's height/width as the measurement unit. Remove the symbol once spacing is achieved.

### 4.4 Logo vs. Greater Than Symbol

This table is for print, presentations and other external materials. In digital UI —
pages, apps, prototypes — use the Greater Than symbol only, never the full logo
(`design` §6.2; assets and sizes in `foundation` §9).

| Situation | Use |
|---|---|
| First interaction with the brand / external materials | Full Accenture logo (wordmark + mark) |
| Presentation cover slide | Full Accenture logo |
| Subsequent presentation slides | Greater Than symbol |
| Internal materials after brand is established | Greater Than symbol |

### 4.5 Logo Rules

| ✅ DO | ❌ DON'T |
|---|---|
| Always include the Greater Than symbol with the wordmark | Use the wordmark alone without the mark |
| Use the logo in one of the approved corner/center positions | Rotate or reorient the logo |
| Give the logo generous clear space on all sides | Place logos, taglines, or graphics in the clear space zone |
| Use on solid, gradient, or photographic backgrounds with strong contrast | Place the logo inside a box or container |
| Use Greater Than symbol as the secondary identifier after first use | Use the Greater Than symbol as a directional arrow |
| Get all co-branding pre-approved | Create co-branded materials without written approval |

---

### 4.6 Co-Branding & Logo Lockup

Co-branding requires written approval from Brand Management before production. These rules govern how the Accenture logo or Greater Than symbol appears alongside a partner or client logo.

#### Spacing unit

The Greater Than symbol is the spacing measurement unit — the same principle as solo logo clear space (§4.3). Measure with it, then remove it once spacing is correct.

| Zone | Measurement |
|---|---|
| Left margin (Accenture logo) | 3× symbol width |
| Gap between logos (separator zone) | 6× symbol width |
| Top margin from highest logo | 1× symbol height |
| Bottom margin | 1× symbol height |
| Left margin (partner logo) | 3× symbol width |

#### Separator line

A **mandatory vertical separator line** sits between the two logos. The line is:
- Centered vertically between the top of the tallest logo and the bottom of the shortest
- Thin (1px at screen scale) and neutral — use `--color-neutral-200` (`#CFCFCF`) or black/white depending on background
- Never styled, colored, or decorative

#### Layout variants

**Two logos**
Place logos side by side with the separator line centered between them. Vertically align logos to their optical midpoints, not their bounding boxes.

**Three or more logos**
Place a centered separator line between every logo. Maintain equal visual weight and spacing across all logos.

#### Symbol-only lockup

Use the **symbol-only** variant (Greater Than + partner symbol) only as a reinforcement identifier — after the full Accenture logo with wordmark has been introduced (e.g., on a cover slide), then the symbol-only form can be used on subsequent slides or internal sections.

Symbol-only spacing:

| Zone | Measurement |
|---|---|
| Left margin | 1× symbol width |
| Bottom margin from highest symbol | 1× symbol height |
| Right margin | 1× symbol width |
| Separator line | Mandatory, centered vertically between symbols |

#### SVG lockup assets

Pre-approved co-branding SVGs should be stored in the project folder, in an `assets/` subdirectory. Name files descriptively (e.g. `lockup-[partner]-full.svg`, `lockup-[partner]-symbol.svg`). When a project-level `CLAUDE.md` specifies a co-branding partner, check the project `assets/` folder for the approved SVG before implementing the lockup. If no SVG is present, request the approved asset from Brand Management — do not recreate logos from scratch.

| ✅ DO | ❌ DON'T |
|---|---|
| Use the Greater Than symbol height/width as the spacing unit | Eyeball spacing — always measure |
| Always include the mandatory vertical separator line | Use a dash, dot, or decorative element as the separator |
| Vertically align logos to their optical midpoints | Align to bounding boxes — optical alignment is required |
| Use full logo lockup on first appearance; symbol-only for reinforcement | Lead with symbol-only before the full logo has been shown |
| Match logo scale so neither brand dominates | Scale one logo significantly larger than the other |
| Get written approval before production | Produce co-branded material without Brand Management sign-off |

---

## 5. "Let There Be Change"

This is the brand expression — **not a logo**. It is a headline-level typographic element.

- Always set in **Graphik Semibold**, sentence case, single line
- Color: **black or white only** — never purple, never gradient
- Always appears with — but separate from — the core Accenture logo (external) or Greater Than symbol (internal)
- Cannot be used in the same publication as the "Reinvented with Accenture" (RWA) lock-up

| ✅ DO | ❌ DON'T |
|---|---|
| Follow the approved layout variants (left-aligned, center-aligned, opposite corners) | Break it into multiple lines |
| Keep generous distance from the logo to avoid creating a new lock-up | Pair it directly with the logo as if it were a tagline |
| Use only in black or white | Add color, gradients, or brand purple to the expression |
| Use it as an editorial headline in the approved layouts | Use it as a standalone logo or replace the brand logo with it |

---

## 6. Photography

### 6.1 Principles

| Principle | What this means in practice |
|---|---|
| **Motion** | Images should convey direction, momentum, or purpose — not static moments |
| **Contrast** | High contrast, crisp subjects — no soft or low-contrast imagery |
| **Real people, real moments** | Authentic, journalistic — no posed studio shots, no stock-photo-style staging |
| **Neutral palette** | Muted, natural tones that recede so brand purples can stand out |
| **Technology in use** | Show tech being used meaningfully — not tech as prop or decoration |

### 6.2 Photography Rules

| ✅ DO | ❌ DON'T |
|---|---|
| Choose photos with natural, muted color palettes | Apply color overlays, purple filters, or brand color tints to photos |
| Select images with clear motion, depth, or action | Use static, posed, or overly staged shots |
| Ensure genuine diversity of people and settings | Use images that lack diversity or rely on clichés |
| Crop photos in rectangular/square frames only | Crop photos in circular or rounded frames |
| Use photos for simple, real-life, emotional scenes | Use photos to represent complex abstract concepts — use illustration instead |
| Apply gen AI for background editing or format expansion | Use gen AI to generate photorealistic people without thorough human review |

---

## 7. Illustration

### 7.1 Principles

| Principle | What this means in practice |
|---|---|
| **Minimal detail** | Remove visual information until only the essential remains |
| **Limited palette** | Mostly monotone (black or white) with purple used sparingly as the single highlight |
| **Imaginative but structured** | Semi-abstract, geometric, flat 2D — not realistic, not 3D, not organic |

### 7.2 Style Rules

| Property | Rule |
|---|---|
| Line thickness | Uniform throughout — black lines on white, white lines on black |
| Shapes | Geometric: squares, triangles, circles. No wavy or organic lines. |
| Dimensionality | Flat 2D only. No perspective, no shadows, no depth gradients. |
| Fills | Solid colors only. No gradient fills inside illustrations. |
| Purple usage | Sparingly — to highlight Accenture's role, not for decoration |
| Skin tones | Approved neutral grays only. Never use purple for skin or hair. |
| Source | Official Accenture Illustration Library only. No custom illustration outside the library. |

| ✅ DO | ❌ DON'T |
|---|---|
| Use illustration for complex ideas, processes, and abstract concepts | Use illustration on top of photography |
| Use illustration as modular interchangeable elements | Create new icons using the illustration style |
| Keep it flat, geometric, and structurally simple | Apply gradients, 3D, or perspective |
| Use purple sparingly to draw attention to Accenture's role | Fill large areas or backgrounds with purple in illustrations |

---

## 8. Iconography

Icons are visual shorthand — they add clarity to ideas already understood. They are not decorative.

**Scope:** these rules cover the official Accenture icon library (Monoicons) in marketing and illustrative work — presentations, editorial, campaign pages, feature moments. Icons in UI components (buttons, inputs, nav, tables) come from Material Symbols Sharp — follow `icons`, which also says when to use each library.

### 8.1 Rules

| ✅ DO | ❌ DON'T |
|---|---|
| In marketing and illustrative work, use icons from the official reduced Accenture icon library only | Create new icons under any circumstances |
| Pair every icon with text or contextual visuals | Use icons without accompanying text |
| Apply Accenture brand colors with sufficient contrast from background | Apply gradients, masks, or textures to icons |
| Center icons vertically above text; center horizontally left of text | Use icons in place of photography or illustration for complex scenes |
| Use icons as visual bullets or entry points into a story | Use icons purely for decoration or as abstract patterns |

**Official icon categories:** Collaboration, Sustainability, Business growth, Digital transformation, Data-driven Insights, Customer centricity, Agility.

---

## 9. Voice & Tone

### 9.1 Five Brand Voice Attributes

| Attribute | Principle | In practice |
|---|---|---|
| **Bold** | Celebrate progress and back it with proof | Active voice. Specific data. No hedging. |
| **Optimistic** | Look forward with confidence | Flip negatives to affirmatives. Never attack competitors. |
| **Agile** | Adapt to what matters to the audience | Short sentences. Lead with the benefit. Use visuals to carry complexity. |
| **Human** | Write the way people speak | Weekend language. No jargon. Inclusive constructions. |
| **Inventive** | Bring new angles to familiar topics | Fresh angles on familiar ideas. Always have a human in the loop when using gen AI. |

### 9.2 Weekend Language

**The test:** Could you say this sentence to someone at a weekend dinner party without them glazing over?

| Instead of | Write |
|---|---|
| "Leveraging cutting-edge technologies and agile methodologies to catalyze paradigm shifts" | "We work at the heart of change." |
| "Acknowledged for synergistic value through collaborative cross-functional initiatives" | "We're recognized for the value we create together." |
| "Facilitating clients' digital reinvention and operational excellence" | "We work every day to be our clients' reinvention partner of choice." |
| "Machine learning algorithms" | "Teaching computers to learn on their own." |

### 9.3 Audience-First Headlines

Transform inside-out headlines (what we do) into outside-in headlines (what the reader gains):

| Inside-out | Outside-in |
|---|---|
| "Charting aviation's path to reinvention" | "Why air travel will never be the same again" |
| "Safeguard against AI-powered attacks" | "Gen AI is being weaponized — here's what businesses can do about it" |

### 9.4 Data Storytelling

Don't dump data. Extract the single most important insight and make supporting data scannable:

```
Lead with the insight:    "80% of organizations say change is in their long-term vision —
                           but only 30% feel confident in their ability to execute."

Supporting data (small):  • 95% have undergone 2+ transformations in three years
                          • 96% of C-suite leaders are investing >5% of revenue in change
```

### 9.5 Content Rules

| ✅ DO | ❌ DON'T |
|---|---|
| Use active voice whenever possible | Use passive constructions as the default |
| Lead headlines with what the reader gains | Lead with Accenture's capabilities |
| Use sentence case for all headlines | Use title case for general headlines |
| Keep body copy conversational and specific | Use industry jargon or abstract business-speak |
| Include a human in the loop when using gen AI to write | Publish AI-generated copy without human editorial review |
| Attribute data to credible sources | State statistics without provenance |

---

## 10. Motion

> This section applies to animation, video, and motion-design contexts. It does not apply to current ADS component micro-interactions unless explicitly adopted by the `foundation` skill.

### 10.1 Principles

Expanded from the brand guidelines slide with the purpose statement and "How to?"
guidance for each. Visual examples of all three are on the ADS Hub's Motion page
(Hub only — not shipped with this plugin).

| Principle | Purpose | How to? |
|---|---|---|
| **Consistent** | Create consistency in the speed and movements in your animations to improve clarity and satisfaction. | Matching movement speeds; refining acceleration curves. |
| **Dynamic** | Create dynamic scenes with multiple elements and avoid stillness to keep viewers engaged. | Offsetting movements; action and reaction; synchronizing movements; adding depth between the elements. |
| **Refined** | Create refined animations by removing distractions. Prioritize elegant, smooth and simple results. | Minimizing range of movements; emphasizing main elements; eliminating bounces, anticipations and motion distortions. |

### 10.2 Motion Rules

| ✅ DO | ❌ DON'T |
|---|---|
| Start with subtle, purpose-driven movement | Use motion for decorative effect |
| Use the defined easing curves as the starting point | Invent new curves for each animation |
| Reveal type in a way that supports legibility | Use outdated kinetic typography treatments (Reverberating or Percussive — both retired) |
| Always include captions on video content (WCAG accessibility) | Ship video without caption support |
| Use living gradients as background elements and ambient screens | Combine gradients with photography in the same layer |

---

## 11. Living Gradient Artwork

Accenture's gradient library is a set of fixed, pre-approved artworks. They are not CSS constructs — they are licensed image assets with specific color relationships and tonal structures. Only the approved artworks may be used.

### 11.1 What they are

The current gradient library is three deep-purple radial gradient artworks that shift from `#A100FF` through `#7500C0` to `#460073`. They are "living" in the sense that they are intended to feel ambient and atmospheric — not static fills or decorative borders.

In code, follow `foundation` §8: use the shared gradient image (`kit/images/Gradient.png`) for large surfaces such as heroes and standout tiles, and the native CSS `radial-gradient()` presets (brand purple tokens) only for small component-level accents. Never use `linear-gradient` for the gradient artworks.

### 11.2 Usage

| ✅ DO | ❌ DON'T |
|---|---|
| Use as full-bleed background elements on hero sections and ambient screens | Combine gradients with photography in the same layer |
| Crop into any portion of the gradient artwork for tonal variety | Alter the gradient colors or add new colors |
| Place white text on the darker regions of the gradient | Place light text over the lighter parts of the gradient |
| Use the gradient at any scale — full-page or cropped tile | Create new or modified gradients |
| Treat gradient as a standalone visual layer | Layer another gradient on top of, or beside, a different gradient |
| — | Apply effects (glow, blur, lens flare) to the gradient artwork |
| — | Lighten or darken the gradients |
| — | Use the retired set: light, medium, dark, or sustainability gradients |

### 11.3 Asset files

The approved gradient image ships in the kit at `kit/images/Gradient.png` (`design` §2b) — copy it into the project and apply it as `foundation` §8 shows. Use the CSS presets in `foundation` §8 only for small accents, or as the fallback colour while the image loads. Do not invent new gradient compositions.

---

## 12. "Reinvented with Accenture" Campaign

Use the RWA framework for client-facing communications where Accenture's reinvention work is demonstrated with named clients.

### 12.1 Headline Formula

> "Together, we reinvented [plain-language description of what was reinvented]."

| ✅ Good | ❌ Avoid |
|---|---|
| "Together, we reinvented proposals." | "Together, we reinvented our approach to proposal excellence." |
| "Together, we reinvented the diamond industry." | "Together, we transformed the diamond industry's paradigm." |
| "Together, we reinvented diamond buying." | Client name in the headline |

**Last line constraint:** 9–19 characters maximum. State what was reinvented — not the result.

### 12.2 Body Copy Formula

> "By [one-sentence explanation of how it was done]."

Conversational. Digestible. Cutting-edge in substance, not in vocabulary.

### 12.3 Tagline Rules

| Tagline | When to use |
|---|---|
| **"Reinvented with Accenture"** | Primary — always the default for completed client stories |
| **"Reinventing"** | When client name or results data cannot be included |
| **"Reinvent"** | For forthcoming initiatives or new acquisitions |

Never use "Reinvent with Accenture" or "Reinventing with Accenture" — only the exact forms above.

---

## 13. Generative AI Standards

These standards apply to all AI-assisted brand output regardless of tool.

| Standard | Rule |
|---|---|
| **Human-led** | All AI-generated content requires human editorial review before use. AI is a workflow tool, not the decision-maker. |
| **On-brand is not automatic** | Approved tools don't guarantee on-brand output. A human must critically evaluate accuracy, authenticity, and alignment. |
| **Bias vigilance** | Actively check AI outputs for bias, clichés, lack of diversity, and accessibility failures. |
| **Label AI content** | Work created with gen AI should be labeled as AI-generated. |
| **Consent for likenesses** | Never create or use an individual's AI-generated likeness without their explicit consent. |
| **Voice ownership** | Brand voice is always in human control. AI can draft; humans decide. |

---

## 14. Integration with Existing Components

### 14.1 What is already aligned

The following ADS Foundation and component choices are already consistent with the brand guidelines. No changes required:

| ADS token / rule | Brand guideline alignment |
|---|---|
| `--color-brand-300: #A100FF` | Core purple — exact match |
| `--color-brand-400: #7500C0` | Dark purple — exact match |
| `--color-brand-500: #460073` | Darkest purple — exact match |
| `--color-brand-200: #C2A3FF` | Light purple — exact match |
| `--color-brand-100: #E6DCFF` | Lightest purple — exact match |
| `--color-neutral-200: #CFCFCF` | Medium gray — exact match |
| `--color-neutral-100: #F1F1EF` | Light gray — exact match |
| `--font-brand` → Graphik | Primary typeface — exact match |
| `--radius-square: 0px` | Squares not circles principle — exact match |
| Secondary palette (pink, blue, aqua) | Data vis tokens — exact match |

### 14.2 Recommended future enhancements

These are optional, non-breaking additions that future work should adopt. **Do not retrofit current components.**

| Enhancement | Rationale | Token to introduce |
|---|---|---|
| GT Sectra Fine font files for marketing pull-quotes | The token exists (`--font-brand-serif`), but the font files aren't distributed with the kit | None — supply the font files with the project |
| Print-safe body gray | `#818180` is the Pantone-specified body text for print | `--color-neutral-print: #818180` |
| Highlighted type utility | Brand-specific treatment for marketing layouts | Done — use `.ads-headline-highlight` from `foundation` (Headline word-highlight variant), one word only. Don't add a separate `.brand-highlight` class |

### 14.3 Rules for future component work

All components built after the adoption of this skill must:

- Use `--radius-square` (0px) on all containers — no rounded corners on marketing surfaces
- Apply purple (`--color-brand-300`) exclusively for emphasis, CTAs, and brand moments — never for structural chrome
- Default to light mode compositions — dark mode is a deliberate choice, not a fallback
- Pair GT Sectra Fine only with pull-quote or testimonial components — never as a UI label or nav element
- Never introduce a secondary color (pink, blue, aqua) outside a data visualization context

---

## 15. Constraints & Guardrails

| ✅ DO | ❌ DON'T |
|---|---|
| Treat core purple as the default brand color | Use purple for every element — it loses meaning |
| Default to light mode | Default to dark mode or mix modes in a single layout |
| Use square corners on all graphic elements | Use rounded corners, circular crops, or pill shapes |
| Use Graphik Semibold for headlines, Regular for body | Mix weights without strong size contrast between them |
| Write in weekend language — the way people speak | Use jargon, passive voice, or abstract business-speak |
| Use GT Sectra Fine for quotes only | Use GT Sectra Fine as a primary headline or body typeface |
| Keep photography muted and natural | Apply color filters, purple overlays, or brand tints to photos |
| Use only the official icon library | Create new icons or modify existing ones |
| Apply one highlight per layout maximum — one word (`foundation`, `.ads-headline-highlight`) | Highlight multiple words or phrases in a single composition |
| Keep layouts simple and subtractive | Pack layouts with competing visual elements |
| Always put a human in editorial control of AI output | Publish AI-generated copy or imagery without review |
| Use "Let there be change" only with the brand logo | Use it as a standalone logo or in the same publication as RWA |
| Create co-branded materials only after approval | Co-brand without written permission from Brand Management |
| Use a proper SVG chevron icon for directional UI indicators and navigation labels | Use the `>` character as a decorative arrow, label prefix, or brand accent in UI, copy, or CSS `content` — the Greater Than symbol is a logo mark, not a UI element |

---

> ⚠️ **Assumption log** — areas where the PDF is silent or incomplete:
> - GT Sectra Fine licensing status for digital/web use is not specified. Assumed print/slides only until confirmed.
> - The `#818180` dark gray is specified for print. Its use in digital contexts is not addressed. Assumed screen tokens (`--color-neutral-400: #555555`) take precedence for UI.
> - Icon library asset files and illustration library files are referenced but not distributed in this skill. Teams should obtain them from Brand Management.
> - Motion easing curves are described qualitatively but not specified numerically beyond the ADS Foundation values. Assumed `--easing-standard` is consistent unless a separate motion token set is issued.
