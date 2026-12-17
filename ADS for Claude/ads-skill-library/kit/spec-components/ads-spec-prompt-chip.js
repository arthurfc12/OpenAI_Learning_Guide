/**
 * ADS Prompt Chip — <ads-prompt-chip>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * The prompt chip is a specialized interactive trigger designed to help users
 * overcome "blank page syndrome". It offers pre-written, high-quality prompts that
 * demonstrate the AI's capabilities or guide the user toward specific workflows —
 * the "conversation starters" of the Gen AI world.
 *
 * Built from the Figma "Prompt chip" component set in the Accenture Agentic Gen AI
 * Library (node 1:8865): Type (Brand / Neutral) × Solid (True / False) × Size
 * (MD / SM) × State (Rested / Hover / Focus), with a Leading Icon switch and a Text
 * property. Native Custom Element, shadow DOM, one <button>.
 *
 * All visual values come from the --promptchip-* custom properties in
 * spec-tokens.css, which resolve per theme; nothing is hard-coded here. Length
 * tokens are px values and are used directly, e.g. var(--X, Npx).
 *
 * Attributes:
 *   palette          {string}  "brand" | "neutral"          Default: "brand"   (Figma: Type)
 *   variant          {string}  "solid" | "clear"            Default: "solid"   (Figma: Solid = True | False)
 *   size             {string}  "md" | "sm"                  Default: "md"      (48px | 32px tall)
 *   label            {string}  The chip text. The default slot overrides it.   (Figma: Text)
 *   has-prefix-icon  {boolean} On by default (Figma: Leading Icon = true). Renders the
 *                              Prompt Suggestion arrow before the text; set
 *                              has-prefix-icon="false" to hide it.
 *
 * Slots:
 *   prefix    Replaces the built-in Prompt Suggestion arrow. Sized to the icon box
 *             (24px in md, 16px in sm); use fill="currentColor" so it follows the text colour.
 *   (default) The chip text. Falls back to the label attribute.
 *
 * Events (all bubble: true, composed: true):
 *   ads-click   Fired when the chip is clicked.          detail: { originalEvent }
 *   ads-focus   Fired when the chip receives focus.      detail: { originalEvent }
 *   ads-blur    Fired when the chip loses focus.         detail: { originalEvent }
 *
 * Shadow parts (for external CSS targeting via ::part()):
 *   base    The <button>
 *   icon    The icon box that wraps the prefix slot
 *   label   The text span
 *
 * States (from the Figma State property):
 *   Rested  — the resting colours.
 *   Hover   — :hover. Solid chips take the hover background; every chip takes the hover border,
 *             and the label gains the Button's 1px underline (Figma label Accent).
 *   Focus   — :focus-visible. The hover colours plus the ADS Focus Block: a 4px brand outer
 *             ring, a 2px white inner ring and a 25% brand glow (--focusblock-* tokens).
 *   Figma draws no disabled or selected state, so none is built.
 *
 * Sizing (Figma):
 *   Height is fixed at 48px (md) or 32px (sm); padding 8px 16px; 8px between icon and text;
 *   width hugs the content between 160px and 720px, content left-aligned. Text that does
 *   not fit is truncated with an ellipsis. md also carries a 40px minimum and 56px maximum
 *   height, as bound in Figma.
 *
 * Text and icon colour:
 *   Figma sets the text to Global/Text/Body/Color/Primary in every variant and state, and the
 *   icon is a fixed black. The chip therefore uses --global-text-body-color-primary for the
 *   text and draws the icon in currentColor: identical to Figma in light mode, and legible
 *   (white) in dark mode where Figma's black icon is not. The --promptchip-text-color-* and
 *   --promptchip-icon-color-* tokens exist in Figma and in spec-tokens.css but are not applied.
 *
 * Usage:
 *   <script src="ads-spec-prompt-chip.js"></script>
 *
 *   <ads-prompt-chip label="Prompt or feature"></ads-prompt-chip>
 *   <ads-prompt-chip palette="neutral" variant="clear" size="sm" label="Summarise this page"></ads-prompt-chip>
 *   <ads-prompt-chip has-prefix-icon="false" label="No icon"></ads-prompt-chip>
 *
 *   <!-- Dark mode — data-theme="dark" on any ancestor re-resolves the tokens -->
 *   <div data-theme="dark"><ads-prompt-chip label="Prompt or feature"></ads-prompt-chip></div>
 */

(function () {
  'use strict';

  if (customElements.get('ads-prompt-chip')) return;

  const PALETTES = ['brand', 'neutral'];
  const VARIANTS = ['solid', 'clear'];
  const SIZES    = ['md', 'sm'];

  // Figma "Custom/Prompt Suggestion": a right-angled arrow, 18 × 14 px at (3, 5) in a
  // 24 × 24 box. The icon box scales it: 24px in md, 16px in sm.
  const PROMPT_SUGGESTION_PATH = 'M3.03 5.006C4.032 5.022 5.098 5.005 6.105 5.005L14.011 5.005C14.43 5.004 15.09 4.987 15.49 5.024C15.51 5.281 15.557 6.274 15.47 6.457C15.284 6.503 14.554 6.489 14.331 6.49L7.087 6.491C6.317 6.49 5.332 6.52 4.59 6.488C4.618 6.694 4.606 7.185 4.606 7.407L4.607 12.147C4.607 12.748 4.618 13.393 4.597 13.992C6.985 14.033 9.472 14.002 11.866 14.001L15.825 14.001C16.563 14.001 17.326 14.009 18.062 13.993C17.886 13.775 17.423 13.414 17.187 13.201C16.855 12.912 16.545 12.591 16.238 12.279C16.109 12.148 15.473 11.662 15.453 11.53C15.534 11.333 16.145 10.842 16.341 10.636C16.459 10.704 16.396 10.603 16.532 10.637C16.579 10.626 16.693 10.727 16.733 10.702C16.938 10.883 17.116 11.098 17.318 11.288L19.102 12.948C19.314 13.144 19.624 13.365 19.81 13.563C20.126 13.897 20.756 14.401 21 14.758C20.873 14.992 20.483 15.283 20.273 15.489C20.075 15.667 19.896 15.898 19.694 16.068C18.707 16.903 17.836 17.836 16.848 18.673C16.724 18.778 16.593 18.886 16.481 19C16.269 18.696 15.59 18.294 15.44 17.996C15.505 17.864 15.883 17.551 16.011 17.431L17.193 16.321C17.497 16.041 17.794 15.802 18.064 15.492C17.676 15.457 16.858 15.484 16.446 15.487L7.161 15.485C5.781 15.493 4.402 15.49 3.023 15.475C3.031 14.953 3.009 14.371 3.01 13.837L3.01 8.152C3.01 7.166 2.978 5.975 3.03 5.006Z';

  class AdsPromptChip extends HTMLElement {

    static get observedAttributes() {
      return ['palette', 'variant', 'size', 'label', 'has-prefix-icon'];
    }

    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
    }

    // ─── Attribute accessors ────────────────────────────────────────────────

    /** @returns {"brand"|"neutral"} */
    get palette() {
      const v = this.getAttribute('palette');
      return PALETTES.includes(v) ? v : 'brand';
    }

    /** @returns {"solid"|"clear"} */
    get variant() {
      const v = this.getAttribute('variant');
      return VARIANTS.includes(v) ? v : 'solid';
    }

    /** @returns {"md"|"sm"} */
    get size() {
      const v = this.getAttribute('size');
      return SIZES.includes(v) ? v : 'md';
    }

    get label() { return this.getAttribute('label') || ''; }

    /**
     * @returns {boolean} True unless has-prefix-icon="false". On by default, as in Figma
     * (Leading Icon = true); an absent attribute and a bare has-prefix-icon both show it.
     */
    get hasPrefixIcon() { return this.getAttribute('has-prefix-icon') !== 'false'; }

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

    _buildShadow() {
      const { palette, variant, size, label, hasPrefixIcon } = this;

      const icon = hasPrefixIcon ? `
        <span class="chip__icon" part="icon">
          <slot name="prefix">
            <svg viewBox="0 0 24 24" width="100%" height="100%" fill="currentColor" aria-hidden="true" focusable="false">
              <path d="${PROMPT_SUGGESTION_PATH}"/>
            </svg>
          </slot>
        </span>` : '';

      this.shadowRoot.innerHTML = `
        <style>${this._css()}</style>
        <button class="chip chip--${palette} chip--${variant} chip--${size}" part="base" type="button">
          ${icon}
          <span class="chip__label" part="label"><slot>${this._escape(label)}</slot></span>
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

    /**
     * Palette × variant colour sets. Per the Figma bindings, the Clear variant takes its
     * border from the Solid border variables (same values) and only its background from
     * the Clear ones. Hover and focus share one set of colours.
     */
    _colours() {
      const rule = (palette, variant) => `
      .chip--${palette}.chip--${variant} {
        background-color: var(--promptchip-background-${palette}-${variant}-rested);
        border-color:     var(--promptchip-border-${palette}-solid-rested);
      }
      .chip--${palette}.chip--${variant}:hover,
      .chip--${palette}.chip--${variant}:focus-visible {
        background-color: var(--promptchip-background-${palette}-${variant}-hover);
        border-color:     var(--promptchip-border-${palette}-solid-hover);
      }`;
      return PALETTES.map(p => VARIANTS.map(v => rule(p, v)).join('')).join('');
    }

    _css() {
      return `
      :host {
        display: inline-block;
        /* middle, not baseline: chips of different sizes sitting in one line share a centre line
           instead of stepping up and down with their text baselines. */
        vertical-align: middle;
        max-width: var(--promptchip-max-width, 720px);
      }

      /* ── Chip ─────────────────────────────────────────────────────────────
         border-box so the 1px border sits inside the 48/32px height, like the
         Figma inside stroke. Content is left-aligned and vertically centred. */
      .chip {
        box-sizing: border-box;
        display: inline-flex;
        /* Hugs its content, as every Figma variant does (width: Hug, 160px to 720px). It does not
           stretch when its parent is wider, so a short label never sits in a wide, mostly empty chip;
           the only free space is the right of the text inside the 160px minimum. */
        align-items: center;
        justify-content: flex-start;
        gap: var(--promptchip-gap, 8px);
        min-width: var(--promptchip-min-width, 160px);
        max-width: var(--promptchip-max-width, 720px);
        margin: 0;
        /* Figma draws the 1px border INSIDE the 16px / 8px padding, so the content starts exactly
           16px (8px) from the outer edge. A CSS border takes room of its own, so it is taken off the
           padding: the icon sits at 16px, and a chip is the 2px narrower and the 2px shorter text box
           it was drawn as. */
        padding: calc(var(--promptchip-padding-top, 8px) - var(--promptchip-border-width, 1px))
                 calc(var(--promptchip-padding-right, 16px) - var(--promptchip-border-width, 1px))
                 calc(var(--promptchip-padding-bottom, 8px) - var(--promptchip-border-width, 1px))
                 calc(var(--promptchip-padding-left, 16px) - var(--promptchip-border-width, 1px));
        border: var(--promptchip-border-width, 1px) solid transparent;
        border-radius: var(--promptchip-corners, 0px);
        font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
        font-weight: var(--font-weight-regular, 400);
        text-align: left;
        color: var(--global-text-body-color-primary, #000000);
        cursor: pointer;
        outline: none;
        transition:
          background-color var(--duration-fast, 150ms) var(--easing-standard, ease),
          border-color     var(--duration-fast, 150ms) var(--easing-standard, ease);
      }

      /* ── Sizes (Figma Size) ────────────────────────────────────────────── */
      .chip--md {
        height: var(--promptchip-height-md, 48px);
        min-height: var(--promptchip-min-height, 40px);
        max-height: var(--promptchip-max-height, 56px);
        font-size:      var(--typeramp-body-md-font-size, 16px);
        line-height:    var(--typeramp-body-md-line-height, 24px);
        letter-spacing: var(--typeramp-body-md-letter-spacing, -0.16px);
      }
      .chip--sm {
        height: var(--promptchip-height-sm, 32px);
        font-size:      var(--typeramp-body-sm-font-size, 14px);
        line-height:    var(--typeramp-body-sm-line-height, 22px);
        letter-spacing: var(--typeramp-body-sm-letter-spacing, 0px);
      }

      /* ── Palette × variant, rested and hover/focus ─────────────────────── */
      ${this._colours()}

      /* ── Focus ring — the Figma Focus Block ───────────────────────────────
         Three layers, top to bottom (box-shadow lists the top layer first):
           1. Glow  — brand colour at 25%, 1px blur (--focusblock-glow).
           2. Inner — white ring (--focusblock-outline-inner-*).
           3. Outer — brand ring (--focusblock-outline-outer-*), brand for both palettes. */
      .chip:focus-visible {
        box-shadow:
          var(--focusblock-glow, 0 0 1px 2px rgba(161, 0, 255, 0.25)),
          0 0 0 var(--focusblock-outline-inner-border, 2px) var(--focusblock-outline-inner-color, #FFFFFF),
          0 0 0 var(--focusblock-outline-outer-spread, 4px) var(--focusblock-outline-outer-color-brand, #A100FF);
      }

      /* ── Icon ─────────────────────────────────────────────────────────────
         The box is 24px (md) or 16px (sm); the glyph scales inside it and takes
         the text colour through currentColor. */
      .chip__icon {
        display: inline-flex;
        flex: 0 0 auto;
        align-items: center;
        justify-content: center;
        width:  var(--promptchip-icon-width-md, 24px);
        height: var(--promptchip-icon-height-md, 24px);
      }
      .chip--sm .chip__icon {
        width:  var(--promptchip-icon-width-sm, 16px);
        height: var(--promptchip-icon-height-sm, 16px);
      }
      .chip__icon svg,
      ::slotted([slot="prefix"]) {
        display: block;
        width: 100%;
        height: 100%;
      }

      /* ── Label ────────────────────────────────────────────────────────────
         One line; text that does not fit is cut with an ellipsis (Figma truncation).
         min-width: 0 lets it shrink inside the flex row. */
      .chip__label {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        /* Hover underline, as the Button label Accent: a 1px currentColor line that grows in
           from the left. Drawn as a background (not ::after) so the label's overflow clip
           cannot hide it; it sits on the label's bottom edge and follows its width. */
        background-image: linear-gradient(currentColor, currentColor);
        background-repeat: no-repeat;
        background-position: left bottom;
        background-size: 0 1px;
        transition: background-size var(--duration-fast, 150ms) var(--easing-standard, ease);
      }
      .chip:hover .chip__label {
        background-size: 100% 1px;
      }
    `;
    }
  }

  customElements.define('ads-prompt-chip', AdsPromptChip);
})();
