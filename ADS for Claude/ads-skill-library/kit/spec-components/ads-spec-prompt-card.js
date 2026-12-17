/**
 * ADS Prompt Card — <ads-prompt-card>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * Prompt Cards serve as conversation starters and help users discover the capabilities
 * of the AI assistant. They are displayed on the landing page to guide users toward
 * common or useful actions. Clicking a card starts a related conversation in the chat.
 *
 * Built from the Figma "Prompt card" component set in the Accenture Agentic Gen AI
 * Library (node 1:8790): Device (Desktop / Mobile) × Type (Compact / Descriptive) ×
 * State (Rested / Hover / Focus) × Highlight (Yes / No), with Badge, Show Icon, Icon,
 * Content, Headline and Description properties. Native Custom Element, shadow DOM,
 * one <button>.
 *
 * All visual values come from the --promptcard-* custom properties in spec-tokens.css,
 * which resolve per theme; nothing is hard-coded here except the few values Figma
 * leaves unbound (noted where used). Length tokens are px values and are used
 * directly, e.g. var(--X, Npx).
 *
 * Attributes:
 *   device       {string}  "desktop" | "mobile"            Default: "desktop"    (Figma: Device)
 *   type         {string}  "compact" | "descriptive"       Default: "compact"    (Figma: Type)
 *   highlight    {boolean} Highlighted (brand-filled) card. Absent = No; present, or
 *                          highlight="true" = Yes; highlight="false" = No.        (Figma: Highlight)
 *   content      {string}  Compact and mobile text. The default slot overrides it. (Figma: Content)
 *   headline     {string}  Descriptive title.                                      (Figma: Headline)
 *   description  {string}  Descriptive body text.                                  (Figma: Description)
 *   show-icon    {boolean} Descriptive icon badge. On by default; show-icon="false" hides it.
 *                                                                                  (Figma: Show Icon)
 *   icon         {string}  "write" | "image" | "chart" | "wand" | "sparkle" | "prompts" | "support"
 *                          Default: "write"                                        (Figma: Icon)
 *   icon-style   {string}  "brand" | "neutral"              Default: "brand"
 *   badge        {boolean} Compact, non-highlighted cards show a tag at the top left. On by
 *                          default; badge="false" hides it.                         (Figma: Badge)
 *   badge-label  {string}  The tag text.                    Default: "New"
 *
 * Slots:
 *   icon      Replaces the built-in icon glyph in a descriptive card (16 × 16 box; use
 *             fill="currentColor" so it follows the icon colour).
 *   (default) The compact / mobile text. Falls back to the content attribute.
 *
 * Events (all bubble: true, composed: true):
 *   ads-click   Fired when the card is clicked.          detail: { originalEvent }
 *   ads-focus   Fired when the card receives focus.      detail: { originalEvent }
 *   ads-blur    Fired when the card loses focus.         detail: { originalEvent }
 *
 * Shadow parts (for external CSS targeting via ::part()):
 *   base         The <button>
 *   badge        The tag
 *   icon         The icon badge (descriptive)
 *   headline     The headline (descriptive)
 *   description  The description (descriptive)
 *   content      The compact / mobile text
 *   arrow        The arrow shown on hover of a highlighted card
 *
 * States (from the Figma State property):
 *   Rested  — standard: grey fill, 1px grey border. Highlight: brand fill, white text, no border.
 *   Hover   — :hover. A 2px brand border (drawn outside the card), and the hover fill; a highlighted
 *             card darkens to core purple 400 and shows an arrow under its text.
 *   Focus   — :focus-visible. The hover look plus the ADS Focus Block, starting just outside the
 *             2px border: a 2px white ring and a 2px brand ring, with the 25% brand glow.
 *   Figma draws no disabled or selected state, so none is built. Figma draws Mobile only at
 *   rest; the hub gives it the same hover and focus look so it stays usable.
 *
 * Sizing (Figma):
 *   Compact     — 184px wide by default, 152px tall (min) to 184px (max); padding 32 16 16 16; gap 32.
 *   Descriptive — 240px wide by default, 184px (min) to 320px (max) tall; padding 24 24 16 24; gap 16.
 *   Mobile      — 320px wide by default, 64px (min) to 72px (max) tall; padding 20 16 20 16; gap 8.
 *   Width is 184px minimum and 720px maximum. Override the default width with CSS on the host,
 *   e.g. <ads-prompt-card style="width:100%">.
 *
 * Usage:
 *   <script src="ads-spec-prompt-card.js"></script>
 *
 *   <ads-prompt-card content="Summarise this document"></ads-prompt-card>
 *   <ads-prompt-card type="descriptive" headline="Draft an email" description="Write a first draft from a few notes."></ads-prompt-card>
 *   <ads-prompt-card highlight content="Prompt Name"></ads-prompt-card>
 *   <ads-prompt-card device="mobile" content="Prompt Name"></ads-prompt-card>
 *
 *   <!-- Dark mode — data-theme="dark" on any ancestor re-resolves the tokens -->
 *   <div data-theme="dark"><ads-prompt-card content="Prompt Name"></ads-prompt-card></div>
 */

(function () {
  'use strict';

  if (customElements.get('ads-prompt-card')) return;

  const DEVICES = ['desktop', 'mobile'];
  const TYPES   = ['compact', 'descriptive'];
  const STYLES  = ['brand', 'neutral'];

  // Figma "_Base/Prompt Card/Icon" glyphs, drawn in a 32 × 32 box at the offsets Figma places
  // them (the icon badge). Each is a single filled path in currentColor.
  const ICONS = {
    write:   { x: 8,   y: 8,    d: 'M1.56 16C1.13 16 0.76 15.85 0.46 15.54C0.15 15.24 0 14.87 0 14.44L0 3.53C0 3.1 0.15 2.73 0.46 2.43C0.76 2.12 1.13 1.97 1.56 1.97L8.53 1.97L6.97 3.53L1.56 3.53L1.56 14.44L12.49 14.44L12.49 9.02L14.05 7.46L14.05 14.44C14.05 14.87 13.9 15.24 13.59 15.54C13.28 15.85 12.92 16 12.49 16L1.56 16ZM10.28 2.42L11.4 3.51L6.24 8.65L6.24 9.76L7.34 9.76L12.51 4.6L13.62 5.69L8 11.32L4.68 11.32L4.68 8.01L10.28 2.42ZM13.62 5.69L10.28 2.42L12.23 0.47C12.55 0.16 12.92 0 13.36 0C13.79 0 14.16 0.16 14.46 0.47L15.55 1.58C15.85 1.88 16 2.24 16 2.67C16 3.1 15.85 3.46 15.55 3.76L13.62 5.69Z' },
    image:   { x: 8,   y: 8,    d: 'M9.78 0L9.78 1.78L1.78 1.78L1.78 14.22L14.22 14.22L14.22 6.22L16 6.22L16 14.22C16 14.71 15.83 15.13 15.48 15.48C15.13 15.83 14.71 16 14.22 16L1.78 16C1.29 16 0.87 15.83 0.52 15.48C0.17 15.13 0 14.71 0 14.22L0 1.78C0 1.29 0.17 0.87 0.52 0.52C0.87 0.17 1.29 0 1.78 0L9.78 0ZM14.22 0L14.22 1.78L16 1.78L16 3.56L14.22 3.56L14.22 5.33L12.44 5.33L12.44 3.56L10.67 3.56L10.67 1.78L12.44 1.78L12.44 0L14.22 0ZM2.67 12.44L13.33 12.44L10 8L7.33 11.56L5.33 8.89L2.67 12.44Z' },
    chart:   { x: 8,   y: 8.43, d: 'M10.69 6.5L9 5.73L10.69 4.96L11.45 3.27L12.22 4.96L13.91 5.73L12.22 6.5L11.45 8.18L10.69 6.5ZM2.45 9.82L3.22 8.13L4.91 7.36L3.22 6.59L2.45 4.91L1.69 6.59L0 7.36L1.69 8.13L2.45 9.82ZM6.14 5.73L7.03 3.76L9 2.86L7.03 1.97L6.14 0L5.24 1.97L3.27 2.86L5.24 3.76L6.14 5.73ZM2.86 15.14L7.77 10.22L11.05 13.49L18 5.67L16.85 4.52L11.05 11.04L7.77 7.76L1.64 13.91L2.86 15.14Z' },
    wand:    { x: 8,   y: 8,    d: 'M13.71 4.57L12.99 3.01L11.43 2.29L12.99 1.56L13.71 0L14.44 1.56L16 2.29L14.44 3.01L13.71 4.57ZM4.95 4.57L4.23 3.01L2.67 2.29L4.23 1.56L4.95 0L5.68 1.56L7.24 2.29L5.68 3.01L4.95 4.57ZM13.71 13.33L12.99 11.77L11.43 11.05L12.99 10.32L13.71 8.76L14.44 10.32L16 11.05L14.44 11.77L13.71 13.33ZM2.36 15.77L0.23 13.64C0.08 13.49 0 13.3 0 13.09C0 12.87 0.08 12.69 0.23 12.53L8.72 4.04C8.88 3.89 9.06 3.81 9.28 3.81C9.49 3.81 9.68 3.89 9.83 4.04L11.96 6.17C12.11 6.32 12.19 6.51 12.19 6.72C12.19 6.94 12.11 7.12 11.96 7.28L3.47 15.77C3.31 15.92 3.13 16 2.91 16C2.7 16 2.51 15.92 2.36 15.77ZM2.93 14.17L8.38 8.69L7.31 7.62L1.83 13.07L2.93 14.17Z' },
    sparkle: { x: 8,   y: 8.8,  d: 'M6.4 12.8L4.4 8.4L0 6.4L4.4 4.4L6.4 0L8.4 4.4L12.8 6.4L8.4 8.4L6.4 12.8ZM12.8 14.4L11.8 12.2L9.6 11.2L11.8 10.2L12.8 8L13.8 10.2L16 11.2L13.8 12.2L12.8 14.4Z' },
    prompts: { x: 9.6, y: 8,    d: 'M2.8 16C2.03 16 1.37 15.73 0.82 15.18C0.27 14.63 0 13.97 0 13.2L0 2.8C0 2.03 0.27 1.37 0.82 0.82C1.37 0.27 2.03 0 2.8 0L12.8 0L12.8 12C12.47 12 12.18 12.12 11.95 12.35C11.72 12.58 11.6 12.87 11.6 13.2C11.6 13.53 11.72 13.82 11.95 14.05C12.18 14.28 12.47 14.4 12.8 14.4L12.8 16L2.8 16ZM1.6 10.66C1.79 10.57 1.98 10.5 2.18 10.46C2.38 10.42 2.59 10.4 2.8 10.4L3.2 10.4L3.2 1.6L2.8 1.6C2.47 1.6 2.18 1.72 1.95 1.95C1.72 2.18 1.6 2.47 1.6 2.8L1.6 10.66ZM4.8 10.4L11.2 10.4L11.2 1.6L4.8 1.6L4.8 10.4ZM2.8 14.4L10.26 14.4C10.18 14.21 10.12 14.02 10.07 13.83C10.02 13.64 10 13.43 10 13.2C10 12.99 10.02 12.78 10.06 12.58C10.1 12.38 10.17 12.19 10.26 12L2.8 12C2.45 12 2.17 12.12 1.94 12.35C1.71 12.58 1.6 12.87 1.6 13.2C1.6 13.55 1.71 13.83 1.94 14.06C2.17 14.29 2.45 14.4 2.8 14.4Z' },
    support: { x: 8.5, y: 8.5,  d: 'M7.46 12C7.72 12 7.95 11.91 8.13 11.73C8.31 11.55 8.4 11.32 8.4 11.06C8.4 10.8 8.31 10.58 8.13 10.4C7.95 10.22 7.72 10.13 7.46 10.13C7.2 10.13 6.98 10.22 6.8 10.4C6.62 10.58 6.52 10.8 6.52 11.06C6.52 11.32 6.62 11.55 6.8 11.73C6.98 11.91 7.2 12 7.46 12ZM6.79 9.11L8.18 9.11C8.18 8.7 8.22 8.38 8.32 8.14C8.41 7.9 8.68 7.58 9.11 7.16C9.44 6.84 9.69 6.53 9.88 6.23C10.07 5.94 10.16 5.59 10.16 5.18C10.16 4.48 9.91 3.94 9.39 3.56C8.88 3.19 8.28 3 7.58 3C6.86 3 6.28 3.19 5.84 3.56C5.4 3.94 5.09 4.39 4.91 4.91L6.15 5.4C6.21 5.18 6.35 4.93 6.57 4.67C6.79 4.41 7.13 4.28 7.58 4.28C7.98 4.28 8.28 4.38 8.48 4.6C8.68 4.82 8.77 5.06 8.77 5.32C8.77 5.57 8.7 5.81 8.55 6.03C8.4 6.25 8.21 6.45 7.99 6.64C7.44 7.13 7.1 7.49 6.98 7.74C6.85 7.99 6.79 8.45 6.79 9.11ZM7.5 15C6.46 15 5.49 14.8 4.57 14.41C3.66 14.02 2.87 13.48 2.19 12.81C1.52 12.13 0.98 11.34 0.59 10.43C0.2 9.51 0 8.54 0 7.5C0 6.46 0.2 5.49 0.59 4.57C0.98 3.66 1.52 2.87 2.19 2.19C2.87 1.52 3.66 0.98 4.57 0.59C5.49 0.2 6.46 0 7.5 0C8.54 0 9.51 0.2 10.43 0.59C11.34 0.98 12.13 1.52 12.81 2.19C13.48 2.87 14.02 3.66 14.41 4.57C14.8 5.49 15 6.46 15 7.5C15 8.54 14.8 9.51 14.41 10.43C14.02 11.34 13.48 12.13 12.81 12.81C12.13 13.48 11.34 14.02 10.43 14.41C9.51 14.8 8.54 15 7.5 15ZM7.5 13.5C9.18 13.5 10.59 12.92 11.76 11.76C12.92 10.59 13.5 9.18 13.5 7.5C13.5 5.82 12.92 4.41 11.76 3.24C10.59 2.08 9.18 1.5 7.5 1.5C5.82 1.5 4.41 2.08 3.24 3.24C2.08 4.41 1.5 5.82 1.5 7.5C1.5 9.18 2.08 10.59 3.24 11.76C4.41 12.92 5.82 13.5 7.5 13.5Z' }
  };

  // Figma "icon-arrow-right": a 14.41 × 14.74 arrow at (7.21, 7.37) in a 28.82 × 29.49 box.
  const ARROW_PATH = 'M7.21 0L5.94 1.3L10.96 6.45L0 6.45L0 8.29L10.96 8.29L5.94 13.45L7.21 14.74L14.41 7.37L7.21 0Z';

  class AdsPromptCard extends HTMLElement {

    static get observedAttributes() {
      return ['device', 'type', 'highlight', 'content', 'headline', 'description',
              'show-icon', 'icon', 'icon-style', 'badge', 'badge-label'];
    }

    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
    }

    // ─── Attribute accessors ────────────────────────────────────────────────

    /** @returns {"desktop"|"mobile"} */
    get device() {
      const v = this.getAttribute('device');
      return DEVICES.includes(v) ? v : 'desktop';
    }

    /** @returns {"compact"|"descriptive"} */
    get type() {
      const v = this.getAttribute('type');
      return TYPES.includes(v) ? v : 'compact';
    }

    /** @returns {boolean} True when the attribute is present and not "false". Off by default. */
    get highlight() {
      const v = this.getAttribute('highlight');
      return v !== null && v !== 'false';
    }

    get content()     { return this.getAttribute('content') || ''; }
    get headline()    { return this.getAttribute('headline') || ''; }
    get description() { return this.getAttribute('description') || ''; }

    /** @returns {boolean} True unless show-icon="false". On by default, as Figma's Show Icon. */
    get showIcon() { return this.getAttribute('show-icon') !== 'false'; }

    /** @returns {string} One of the ICONS keys; "write" when unknown. */
    get icon() {
      const v = this.getAttribute('icon');
      return Object.prototype.hasOwnProperty.call(ICONS, v) ? v : 'write';
    }

    /** @returns {"brand"|"neutral"} */
    get iconStyle() {
      const v = this.getAttribute('icon-style');
      return STYLES.includes(v) ? v : 'brand';
    }

    /** @returns {boolean} True unless badge="false". On by default, as Figma's Badge. */
    get badge() { return this.getAttribute('badge') !== 'false'; }

    get badgeLabel() { return this.getAttribute('badge-label') || 'New'; }

    // ─── Lifecycle ──────────────────────────────────────────────────────────

    connectedCallback() { this._buildShadow(); }

    attributeChangedCallback() {
      if (this.isConnected) this._buildShadow();
    }

    // ─── Private — rendering ───────────────────────────────────────────────

    _escape(str) {
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    _arrow() {
      return `
        <span class="card__arrow" part="arrow" aria-hidden="true">
          <svg viewBox="0 0 28.82 29.49" width="100%" height="100%" fill="currentColor" focusable="false">
            <path transform="translate(7.21 7.37)" d="${ARROW_PATH}"/>
          </svg>
        </span>`;
    }

    _buildShadow() {
      const { device, type, highlight, content, headline, description, showIcon } = this;
      // Mobile is one line of text whatever the Type; Figma draws it as a single label.
      const layout = device === 'mobile' ? 'mobile' : type;

      let body;
      if (layout === 'descriptive') {
        const g = ICONS[this.icon];
        const icon = showIcon ? `
            <span class="card__icon card__icon--${this.iconStyle}" part="icon">
              <slot name="icon">
                <svg viewBox="0 0 32 32" width="100%" height="100%" fill="currentColor" aria-hidden="true" focusable="false">
                  <path transform="translate(${g.x} ${g.y})" d="${g.d}"/>
                </svg>
              </slot>
            </span>` : '';
        body = `
          <span class="card__body">
            <span class="card__headline-row">${icon}
              <span class="card__headline" part="headline">${this._escape(headline)}</span>
            </span>
            <span class="card__description" part="description">${this._escape(description)}</span>
          </span>
          ${highlight ? this._arrow() : ''}`;
      } else {
        const badge = (layout === 'compact' && !highlight && this.badge)
          ? `<span class="card__badge" part="badge">${this._escape(this.badgeLabel)}</span>` : '';
        const text = content || (layout === 'mobile' ? headline : '');
        body = `
          ${badge}
          <span class="card__content">
            <span class="card__text" part="content"><slot>${this._escape(text)}</slot></span>
          </span>
          ${highlight && layout === 'compact' ? this._arrow() : ''}`;
      }

      this.shadowRoot.innerHTML = `
        <style>${this._css()}</style>
        <button class="card card--${layout}${highlight ? ' card--highlight' : ''}" part="base" type="button">
          ${body}
        </button>
      `;

      const btn = this.shadowRoot.querySelector('button');
      btn.addEventListener('click', (e) => this._emit('ads-click', e));
      btn.addEventListener('focus', (e) => this._emit('ads-focus', e));
      btn.addEventListener('blur',  (e) => this._emit('ads-blur',  e));
    }

    _emit(name, originalEvent) {
      this.dispatchEvent(new CustomEvent(name, {
        bubbles: true, composed: true, detail: { originalEvent }
      }));
    }

    // ─── Private — CSS ─────────────────────────────────────────────────────

    _css() {
      return `
      /* Default widths are the Figma frame widths; CSS on the host overrides them. */
      :host {
        display: inline-block;
        width: 184px;
        min-width: var(--promptcard-min-width, 184px);
        max-width: var(--promptcard-max-width, 720px);
        vertical-align: top;
      }
      :host([type="descriptive"]) { width: 240px; }
      :host([device="mobile"])    { width: 320px; }

      /* ── Card ─────────────────────────────────────────────────────────────
         Figma draws the border OUTSIDE the frame, so it is an outer ring
         (box-shadow) and never changes the card's box. */
      .card {
        position: relative;
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        align-items: stretch;
        justify-content: flex-start;
        width: 100%;
        margin: 0;
        border: 0;
        border-radius: var(--promptcard-corners, 0px);
        font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
        text-align: left;
        color: var(--promptcard-text-standard, #202020);
        background-color: var(--promptcard-background-standard-rested);
        box-shadow: 0 0 0 var(--promptcard-border-width, 1px) var(--promptcard-border-color-standard-rested);
        cursor: pointer;
        outline: none;
        transition:
          background-color var(--duration-fast, 150ms) var(--easing-standard, ease),
          box-shadow       var(--duration-fast, 150ms) var(--easing-standard, ease);
      }

      /* ── Types (Figma Type / Device) ─────────────────────────────────────── */
      .card--compact {
        gap: var(--promptcard-gap-compact, 32px);
        padding: var(--promptcard-padding-compact-top, 32px)
                 var(--promptcard-padding-compact-right, 16px)
                 var(--promptcard-padding-compact-bottom, 16px)
                 var(--promptcard-padding-compact-left, 16px);
        min-height: var(--promptcard-min-height-compact, 152px);
        max-height: var(--promptcard-max-height-compact, 184px);
      }
      .card--descriptive {
        gap: var(--promptcard-gap-descriptive, 16px);
        padding: var(--promptcard-padding-descriptive-top, 24px)
                 var(--promptcard-padding-descriptive-right, 24px)
                 var(--promptcard-padding-descriptive-bottom, 16px)
                 var(--promptcard-padding-descriptive-left, 24px);
        min-height: var(--promptcard-min-height-descriptive, 184px);
        max-height: var(--promptcard-max-height-descriptive, 320px);
      }
      .card--mobile {
        flex-direction: row;
        align-items: center;
        gap: var(--promptcard-gap-mobile, 8px);
        padding: var(--promptcard-padding-mobile-top, 20px)
                 var(--promptcard-padding-mobile-right, 16px)
                 var(--promptcard-padding-mobile-bottom, 20px)
                 var(--promptcard-padding-mobile-left, 16px);
        min-height: var(--promptcard-min-height-mobile, 64px);
        max-height: var(--promptcard-max-height-mobile, 72px);
      }

      /* ── Highlight ───────────────────────────────────────────────────────── */
      .card--highlight {
        color: var(--promptcard-text-highlight, #FFFFFF);
        background-color: var(--promptcard-background-highlight-rested);
        box-shadow: 0 0 0 var(--promptcard-border-width, 1px) var(--promptcard-border-color-highlight-rested);
      }

      /* ── Hover and focus: 2px brand border, hover fill ───────────────────── */
      .card:hover,
      .card:focus-visible {
        background-color: var(--promptcard-background-standard-hover);
        box-shadow: 0 0 0 calc(var(--promptcard-border-width, 1px) * 2) var(--promptcard-border-color-standard-hover);
      }
      .card--highlight:hover,
      .card--highlight:focus-visible {
        background-color: var(--promptcard-background-highlight-hover);
      }

      /* ── Focus ring — the Figma Focus Block ───────────────────────────────
         Figma lays the Focus Block over the card, 2px outside its edge (just beyond the 2px
         border), so each layer is pushed out by that 2px. Top to bottom:
           0. The 2px hover border.
           1. Glow  — brand colour at 25%, 1px blur (--focusblock-outline-glow-*).
           2. Inner — white ring (--focusblock-outline-inner-*).
           3. Outer — brand ring (--focusblock-outline-outer-*). */
      .card:focus-visible {
        --pc-ring-offset: calc(var(--promptcard-border-width, 1px) * 2);
        box-shadow:
          0 0 0 var(--pc-ring-offset) var(--promptcard-border-color-standard-hover),
          0 0 var(--focusblock-outline-glow-blur, 1px) calc(var(--pc-ring-offset) + var(--focusblock-outline-inner-border, 2px)) var(--focusblock-outline-glow-color, rgba(161, 0, 255, 0.25)),
          0 0 0 calc(var(--pc-ring-offset) + var(--focusblock-outline-inner-border, 2px)) var(--focusblock-outline-inner-color, #FFFFFF),
          0 0 0 calc(var(--pc-ring-offset) + var(--focusblock-outline-outer-spread, 4px)) var(--focusblock-outline-outer-color-brand, #A100FF);
      }

      /* ── Compact and mobile text ──────────────────────────────────────────
         Body/MD, regular (semibold when highlighted). The text area takes the
         space left over, so the hover arrow sits at the bottom edge and long
         text is cut with an ellipsis. */
      .card__content {
        flex: 1 1 auto;
        min-width: 0;
        min-height: 0;
        overflow: hidden;
      }
      .card__text {
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 5;
        overflow: hidden;
        font-size:      var(--typeramp-body-md-font-size, 16px);
        line-height:    var(--typeramp-body-md-line-height, 24px);
        letter-spacing: var(--typeramp-body-md-letter-spacing, -0.16px);
        font-weight:    var(--font-weight-regular, 400);
        overflow-wrap: anywhere;
      }
      .card--mobile .card__text { -webkit-line-clamp: 1; }
      .card--highlight .card__text { font-weight: var(--font-weight-semibold, 600); }

      /* ── Descriptive ──────────────────────────────────────────────────────
         Headline row (icon badge + Body/LG semibold), then Body/MD description.
         Figma leaves the 15px gap between them unbound. The body hugs its content, so the
         hover arrow follows it (Figma) instead of sitting on the bottom edge. */
      .card__body {
        flex: 0 1 auto;
        min-height: 0;
        display: flex;
        flex-direction: column;
        gap: 15px;
        overflow: hidden;
      }
      .card__headline-row {
        display: flex;
        align-items: center;
        gap: var(--global-gap-1xs, 8px);
      }
      .card__headline {
        flex: 1 1 auto;
        min-width: 0;
        font-size:      var(--typeramp-body-lg-font-size, 18px);
        line-height:    var(--typeramp-body-lg-line-height, 28px);
        letter-spacing: var(--typeramp-body-lg-letter-spacing, -0.18px);
        font-weight:    var(--font-weight-semibold, 600);
        overflow-wrap: anywhere;
      }
      .card__description {
        font-size:      var(--typeramp-body-md-font-size, 16px);
        line-height:    var(--typeramp-body-md-line-height, 24px);
        letter-spacing: var(--typeramp-body-md-letter-spacing, -0.16px);
        font-weight:    var(--font-weight-regular, 400);
        overflow-wrap: anywhere;
      }

      /* ── Icon badge ─────────────────────────────────────────────────────── */
      .card__icon {
        flex: 0 0 auto;
        box-sizing: border-box;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width:  var(--promptcard-icon-container-width, 32px);
        height: var(--promptcard-icon-container-height, 32px);
        border-radius: var(--promptcard-icon-container-corners, 999px);
        background-color: var(--promptcard-icon-container-background-brand);
        color: var(--promptcard-icon-item-color-brand);
      }
      .card__icon--neutral {
        background-color: var(--promptcard-icon-container-background-neutral);
        color: var(--promptcard-icon-item-color-neutral);
      }
      .card__icon svg { display: block; width: 100%; height: 100%; }
      ::slotted([slot="icon"]) {
        display: block;
        width:  var(--promptcard-icon-item-width, 16px);
        height: var(--promptcard-icon-item-height, 16px);
      }

      /* ── Tag (Figma Label Badge, XS, Brand) ───────────────────────────────
         Top left, 17px / 15px from the card's corner. Eyebrow/XS: 12px, semibold,
         uppercase, no tracking in Figma. */
      .card__badge {
        position: absolute;
        top: 15px;
        left: 17px;
        padding: var(--badge-label-padding-top-xs, 0px) var(--badge-label-padding-right-xs, 0px)
                 var(--badge-label-padding-bottom-xs, 0px) var(--badge-label-padding-left-xs, 0px);
        border-radius: var(--badge-label-corners, 0px);
        background-color: var(--badge-label-background-brand);
        color: var(--badge-label-color-brand);
        font-size:   var(--typeramp-eyebrow-xs-font-size, 12px);
        line-height: var(--typeramp-eyebrow-xs-line-height, 12px);
        font-weight: var(--font-weight-semibold, 600);
        letter-spacing: 0;
        text-transform: uppercase;
        white-space: nowrap;
      }

      /* ── Hover arrow (highlighted cards only) ─────────────────────────────
         Figma icon-arrow-right: a 28.82 × 29.49 box, white, under the text. */
      .card__arrow {
        display: none;
        flex: 0 0 auto;
        width: 28.82px;
        height: 29.49px;
        color: var(--promptcard-text-highlight, #FFFFFF);
      }
      .card__arrow svg { display: block; }
      .card--highlight:hover .card__arrow { display: block; }
    `;
    }
  }

  customElements.define('ads-prompt-card', AdsPromptCard);
})();
