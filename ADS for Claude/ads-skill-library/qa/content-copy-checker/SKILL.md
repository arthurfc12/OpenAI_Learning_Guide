---
name: content-copy-checker
description: "Apply Accenture's content and writing standards when creating or editing website copy. Use this skill whenever someone asks Claude to write, review, edit, rewrite, or check any web content for Accenture — including headlines, body copy, CTAs, nav labels, descriptions, or any other website text. Also use when someone asks whether a piece of copy follows Accenture's guidelines, voice, or style. Trigger even if the request is casual, e.g. \"can you clean this up\" or \"does this sound right\" — if it's website copy for Accenture, this skill applies."
---

# Accenture Content Skill

Apply Accenture's writing standards when creating or editing website copy. Follow all rules below actively — don't just describe them. When editing, rewrite non-compliant text rather than flagging it.

---

## Brand Voice

Accenture's purpose: *"to deliver on the promise of technology and human ingenuity."*

Five brand attributes shape all writing:

| Attribute | What it means in practice |
|---|---|
| **Bold** | Back statements with proof points. Use active voice. Celebrate progress and value created. |
| **Optimistic** | Flip negative constructs to affirmative ones. Never attack competitors. Look forward with confidence. |
| **Agile** | Be succinct. Make points fast. Adapt to the audience and what matters to them. |
| **Human** | Write the way people speak. Avoid jargon. Celebrate ideas and expertise. Write to include. |
| **Inventive** | Bring new angles to familiar topics. Always have a human in the loop when using gen AI. |

Writing is also guided by: the audience being addressed, their needs, the channel, key messages to retain, and the action to inspire.

---

## Plain Language

Write clearly, concisely and directly. **Reading level and plain-language rules come from the `plain-language` skill** (`core/plain-language/SKILL.md`), the library's authority: Flesch Reading Ease 60–80, about an 8th–9th grade reading level. Apply it to all website copy. In Writer, set the reading level target to match.

---

## Inclusive Language

Accenture is a global company. All content must:
- Use bias-free, fair language that respects all gender expressions, identities, sexual orientations, races, ethnicities, ages, abilities, faiths and languages.
- Eliminate localized idioms or slang (we write for a global audience — never say "this country" or "the country").
- Honor cultural nuances and audience preferences.

For detailed guidance, see the Global M+C Inclusion & Diversity Guidelines and Accenture's Accessibility Guidelines.

---

## Style Rules (AP Style base)

### Accenture-Specific References
- **Titles:** Do not use acronyms as substitutes for titles. Use "Accenture Leadership" or "Accenture Leaders" for managing directors and above (plural); "Accenture Leader" for an individual.
- **People:** Use "people" not "employees."
- **Offices:** "Accenture in Canada" not "Accenture Canada."
- **Business units:** "The Accenture Talent & Organization practice" — not "Accenture's Talent & Organization practice" (no apostrophe-s possessive).

### Acronyms
- Common business acronyms (CEO, etc.) need no definition.
- All others: define on first use. Example: *Software as a Service (SaaS)*
- Pluralize acronyms with a plain 's' — no apostrophe. Example: *CEOs*

### AI / Generative AI
- First reference: "generative AI" (or "Generative AI" to open a sentence or in a proper name).
- Subsequent references: "gen AI" mid-sentence, "Gen AI" to open a sentence.
- Never: "GenAI" or "genAI" (one word).

### Ampersands & Plus Signs
- Do not use & to mean "and" unless part of an official brand name (e.g. H&M).
- Do not use + to mean "and" unless part of an official name (e.g. M+C Awards).

### Apostrophes
- Nouns ending in 's': add apostrophe + s. Example: *Charles's project*
- Acronym plurals: add plain s. Example: *CEOs*

### Capitalization
- Headlines and headings: sentence case (capitalize first word + proper nouns only).
  - Exception: news releases and investor relations use title case.
- URLs and email addresses: all lowercase.
- "Internet" and "web/website": lowercase.

### Colons and Semicolons
- Colons introduce lists, explanations or quotations. Capitalize after a colon if what follows is a complete sentence or proper noun.
- Use semicolons sparingly.

### Commas
- Commas go inside quotation marks.
- Use commas after introductory clauses and to set off non-essential clauses.
- **Serial (Oxford) comma:** Do NOT use in simple lists (AP style). DO use when needed for clarity, when items contain conjunctions, or in complex longer sentences.

### Country Names
- Write out in full on first reference. Abbreviations (no periods) can follow: US, UK — not U.S., U.K.
- Exception: Investor Relations uses periods to follow SEC style (U.S., U.K.).
- Never write "this country" or "the country" — always name it.

### Dashes and Hyphens
- **Em dash (—):** abrupt change, dramatic pause, or clause within a sentence. No spaces on either side.
- **En dash (–):** ranges of numbers or dates.
- **Hyphen (-):** compound adjectives. Example: *larger-than-life performer*

### Dates
- Write months in full. Include the year. Example: *January 1, 2025*
- Exception — chart axes, tick labels and tooltips may use short months (*Jan*, *Feb*) and quarters (*Q1*) where space is tight (`datavis`)
- No ordinal suffixes: *January 1* not *January 1st*

### Ellipses
- Use to indicate removed words from a quote — mid-quote only, not at beginning or end.
- Add spaces before and after. End the preceding sentence with a period; capitalize the word after the ellipsis.
- Example: *The resolution has come before the committee. … It has little chance of success.*

### Exclamation Points
- Do not use in external-facing copy. Avoid in internal copy.

### Lists (Bulleted)
- Introduce with a short phrase or sentence ending in a colon.
- Capitalize the first word of each item.
- Each item should be a complete sentence ending in a period, unless it's a single word or short phrase.
- No semicolons.
- Use parallel structure (same verb tense and sentence form throughout).

### Numbers / Currency
- Write out million, billion, trillion: *$5 million*
- Exception — chart ticks, data labels, tooltips and KPI values may abbreviate: *$4.2M*, *$12.4B*, *64k* (`datavis`). Body copy and insight sentences still write the words out
- Use commas to separate thousands: *799,000*
- No periods in currency abbreviations: *USD* not *U.S.D.*

### Parallel Structure
- Use the same verb tense, sentence structure and part of speech when listing items.
- Example: *John trains new hires, schedules meetings and assists with marketing.*

### Percentages
- Always use the % symbol with numerals: *100%* not *100 percent*

### Periods
- No periods in common country acronyms: *UK*, *US* (except Investor Relations — SEC style).
- No periods in titles or qualifications: *Dr*, *PhD*, *BA* (not *Dr.*, *Ph.D.*, *B.A.*)
- One space after periods, question marks and colons.

### Quotation Marks
- Commas and periods go inside quotation marks.
- Dashes, semicolons, colons, question marks and exclamation points go inside only when they apply to the quoted matter; otherwise outside.
- Smart (curly) quotes preferred; straight quotes acceptable.

### Spacing
- Single space after periods, question marks and colons.
- No spaces around dashes.

---

## Web Typography

### Text wrap
- All text containers (paragraphs, headings, list items, captions) must have `text-wrap: pretty` applied in CSS.
- This prevents typographic orphans — single words stranded alone on the last line — and produces more balanced, readable line breaks without manual intervention.
- Apply globally where possible: `p, h1, h2, h3, h4, li, figcaption { text-wrap: pretty; }`
- When auditing HTML/CSS output, flag any text container that is missing this property. It is a silent quality issue — copy can be well-written but still look unpolished without it.
- Browser support: Chrome 117+, Edge 117+, Firefox 121+, Safari 17.4+. Safe to apply without a fallback; older browsers simply ignore the declaration.

---

## Applying This Skill

When writing or editing Accenture website copy:

1. **Write in brand voice** — bold, optimistic, agile, human, inventive. Active voice. No competitor attacks.
2. **Use plain language** — follow `plain-language` (Flesch Reading Ease 60–80); globally accessible.
3. **Use inclusive language** — bias-free, globally appropriate, no local idioms.
4. **Apply all style rules above** — punctuation, capitalization, numbers, dates, etc.
5. **Sentence case headlines** — unless it's a news release or investor relations piece.
6. **Refer to people as "people"** — not employees.
7. **Generative AI** on first reference, **gen AI** after.

If content is added to this skill over time (social, news releases, thought leadership, etc.), supplementary reference files will be added to a `references/` folder alongside this SKILL.md.
