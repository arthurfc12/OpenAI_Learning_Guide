/**
 * ADS Back to Top Button — <ads-back-to-top>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * Native Custom Element implementing the ADS Back to Top floating action button.
 * Appears at the bottom-right of the viewport after the user scrolls past a
 * configurable threshold, then scrolls the page back to the top when clicked.
 *
 * No ES module imports or external dependencies. Load with a plain
 * <script src="ads-spec-back-to-top.js"></script> tag. Works from the
 * file:// protocol used in this prototype environment.
 *
 * All CSS custom properties fall back to raw Figma spec values so the component
 * renders correctly even if spec-tokens.css is absent. Integer sizing tokens
 * are used directly — var(--X, Npx).
 *
 * Properties / Attributes:
 *   variant     {string}   "default" | "icon"
 *               "default" — icon + "Back to top" label, button height (MD 40px / LG 52px).
 *               "icon"    — icon only, square (MD 40px / LG 52px — matches icon-button),
 *                           cursor-follow tooltip "Back to top" on hover.
 *               Default: "default"
 *
 *   threshold   {number}   Scroll distance in pixels before the button appears.
 *               Default: 300
 *
 *   size        {string}   "md" | "lg"
 *               Default: "md"
 *               md — icon variant --button-icon-width/height-md square (40px),
 *                    20px icon; default variant --button-general-height-md.
 *               lg — icon variant --button-icon-width/height-lg square (52px),
 *                    24px icon (--button-general-icon-width-lg); default
 *                    variant --button-general-height-lg, 18px label.
 *               Invalid or absent values fall back to "md".
 *
 *   tooltip-placement {string}  Icon variant only. Where the "Back to top"
 *               tooltip bubble sits relative to the cursor/button — any
 *               ads-tooltip placement: "top" | "bottom" | "left" | "right" |
 *               "top-left" | "top-right" | "bottom-left" | "bottom-right" |
 *               "bottom-start". Invalid or absent values fall back to "top".
 *               Use "left" when the button is stacked in a corner with other
 *               floating actions so the bubble opens away from the edge.
 *               Default: "top"
 *
 * Appearance:
 *   Styled as the ADS secondary button (black bg, white text, light mode;
 *   white bg, dark text in dark mode). Heights match ads-button and
 *   ads-icon-button (MD 40px, LG 52px). Hover underline, focus ring and
 *   pressed colours match ads-button Secondary; an elevation shadow
 *   (--shadow-md) lifts it above page content except while pressed.
 *
 * Placement:
 *   Fixed bottom-right — position: fixed; bottom: 24px; right: 24px.
 *   z-index uses --z-toast (600) to float above most page content.
 *
 * Visibility behavior:
 *   Hidden by default (opacity: 0; pointer-events: none; translateY(8px)).
 *   The .btt--visible class is added when window.scrollY > threshold.
 *   Entry transition: opacity + translateY(8px → none) over 150ms cubic-bezier(0,0,0.58,1).
 *   The visible state uses transform: none — never a resting transform on the
 *   host, which would offset the icon variant's position:fixed tooltip.
 *
 * Click behavior:
 *   window.scrollTo({ top: 0, behavior: 'smooth' }) on button click.
 *
 * Tooltip (icon variant only):
 *   Uses the <ads-tooltip> web component (ads-spec-tooltip.js must be loaded before
 *   this file). The button is slotted as slot="anchor" — ads-tooltip handles
 *   cursor-follow, show/hide, and theming automatically via CSS tokens.
 *   Tooltip appearance adapts to light/dark mode via token inheritance.
 *
 * CSS Parts:
 *   base   The inner <button>. Target with ads-back-to-top::part(base) { }.
 *
 * Shadow DOM structure — default variant:
 *   <button class="btt btt--{size}" part="base" type="button" aria-label="Back to top">
 *     <svg class="btt__icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">...</svg>
 *     <span class="btt__label">Back to top</span>
 *   </button>
 *
 * Shadow DOM structure — icon variant:
 *   <ads-tooltip tooltip-text="Back to top" placement="{tooltip-placement}">
 *     <button slot="anchor" class="btt btt--{size} btt--icon" part="base" type="button" aria-label="Back to top">
 *       <svg class="btt__icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">...</svg>
 *     </button>
 *   </ads-tooltip>
 *
 * Usage:
 *   <script src="ads-spec-tooltip.js"></script>
 *   <script src="ads-spec-back-to-top.js"></script>
 *
 *   <!-- Default — icon + label, secondary button style, 48px height -->
 *   <ads-back-to-top></ads-back-to-top>
 *
 *   <!-- Icon only — 48×48 square, tooltip on hover -->
 *   <ads-back-to-top variant="icon"></ads-back-to-top>
 *
 *   <!-- Custom scroll threshold -->
 *   <ads-back-to-top threshold="200"></ads-back-to-top>
 *
 *   <!-- Dark mode — add data-theme="dark" to any ancestor -->
 *   <div data-theme="dark">
 *     <ads-back-to-top></ads-back-to-top>
 *   </div>
 *
 * Accessibility:
 *   The inner button always has aria-label="Back to top". The icon is
 *   aria-hidden="true". In the icon variant the tooltip is aria-hidden
 *   (decorative — the button label is the accessible name). Always pair
 *   with a scroll-position check: hide the button when scrollY === 0.
 */

class AdsBackToTop extends HTMLElement {

  // ─── Observed attributes ──────────────────────────────────────────────────

  static get observedAttributes() {
    return ['variant', 'threshold', 'tooltip-placement', 'size'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  // ─── Attribute accessors ──────────────────────────────────────────────────

  get variant() {
    var v = this.getAttribute('variant');
    return v === 'icon' ? 'icon' : 'default';
  }

  // Tooltip placement for the icon variant — restricted to the placements
  // ads-tooltip supports; anything else falls back to the original "top".
  get tooltipPlacement() {
    var allowed = ['top', 'bottom', 'left', 'right', 'top-left', 'top-right',
                   'bottom-left', 'bottom-right', 'bottom-start'];
    var v = this.getAttribute('tooltip-placement');
    return allowed.indexOf(v) !== -1 ? v : 'top';
  }

  get size() {
    return this.getAttribute('size') === 'lg' ? 'lg' : 'md';
  }

  get threshold() {
    var v = parseInt(this.getAttribute('threshold'), 10);
    return isNaN(v) ? 300 : v;
  }

  // ─── Lifecycle ────────────────────────────────────────────────────────────

  connectedCallback() {
    this._render();

    this._handleScroll = this._onScroll.bind(this);
    window.addEventListener('scroll', this._handleScroll, { passive: true });
    this._onScroll();
  }

  disconnectedCallback() {
    if (this._handleScroll) {
      window.removeEventListener('scroll', this._handleScroll);
    }
  }

  attributeChangedCallback() {
    if (this.isConnected) this._render();
  }

  // ─── Scroll handler ───────────────────────────────────────────────────────

  _onScroll() {
    if (window.scrollY > this.threshold) {
      this.classList.add('btt--visible');
    } else {
      this.classList.remove('btt--visible');
    }
  }

  // ─── Rendering ───────────────────────────────────────────────────────────

  _render() {
    this.shadowRoot.innerHTML = '<style>' + this._css() + '</style>' + this._html();

    // Smooth scroll to top on click.
    var btn = this.shadowRoot.querySelector('.btt');
    if (btn) {
      btn.addEventListener('click', function() {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

  }

  _html() {
    var isIcon = this.variant === 'icon';
    var classes = 'btt btt--' + this.size + (isIcon ? ' btt--icon' : '');

    // Material Sharp arrow_upward (24px, fill path)
    var icon = (
      '<svg class="btt__icon" viewBox="0 0 24 24" fill="currentColor"' +
        ' aria-hidden="true" xmlns="http://www.w3.org/2000/svg">' +
        '<path d="M4 12l1.41 1.41L11 7.83V20h2V7.83l5.58 5.59L20 12l-8-8-8 8z"/>' +
      '</svg>'
    );

    var label = isIcon ? '' : '<span class="btt__label">Back to top</span>';

    var btn = (
      '<button class="' + classes + '" part="base" type="button" aria-label="Back to top"' +
        (isIcon ? ' slot="anchor"' : '') + '>' +
        icon + label +
      '</button>'
    );

    // Icon variant: wrap the button in <ads-tooltip> so the real ADS tooltip
    // component handles show/hide, cursor-follow, and theming via tokens.
    // placement defaults to "top" — the live component sits bottom-right, so
    // the tooltip appears above the button rather than overlapping the
    // viewport edge. tooltip-placement overrides it (e.g. "left" when stacked
    // with other floating actions). The value is whitelisted by the getter.
    if (isIcon) {
      return '<ads-tooltip tooltip-text="Back to top" placement="' + this.tooltipPlacement + '">' + btn + '</ads-tooltip>';
    }
    return btn;
  }

  _css() {
    // CRITICAL: no backtick characters inside this string — a backtick
    // inside a template literal's content terminates the string silently.
    return `
      /* ── :host — fixed-position anchor ──────────────────────────────────────
         Host is invisible by default; .btt--visible drives the entrance
         transition via opacity + translateY. pointer-events: none prevents
         phantom click areas when the button is hidden.                       */
      :host {
        position:       fixed;
        bottom:         24px;
        right:          24px;
        display:        block;
        z-index:        var(--z-toast, 600);

        opacity:        0;
        pointer-events: none;
        transform:      translateY(8px);

        transition:
          opacity   var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1)),
          transform var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1));
      }

      /* transform: none (not translateY(0)) — any non-none transform makes
         the host the containing block for position:fixed descendants, which
         offset the cursor-following ads-tooltip bubble by the host's own
         viewport position (it rendered off-screen). none still animates
         from translateY(8px) identically. */
      :host(.btt--visible) {
        opacity:        1;
        pointer-events: auto;
        transform:      none;
      }

      /* ── Base button — Brand Secondary (rested) ─────────────────────────────
         ADS secondary button: black fill, white text (neutral 100 fill, black text
         in dark mode, from the token values), no border.
         Shadow provides elevation above page content.                        */
      .btt {
        display:         inline-flex;
        align-items:     center;
        justify-content: center;
        gap:             8px;
        box-sizing:      border-box;
        padding:         0 var(--button-general-padding-horizontal, 16px);

        border-style:  solid;
        border-width:  var(--button-general-border-width, 1px);
        border-radius: 0;

        /* Secondary button colors — black fill, white text. Uses --button-secondary-*-brand-* tokens. */
        background-color: var(--button-secondary-background-brand-rested, #000000);
        border-color:     var(--button-secondary-border-brand-rested, transparent);
        color:            var(--button-secondary-text-brand-rested, #ffffff);

        box-shadow: var(--shadow-md,
          0 4px 8px 3px rgba(0, 0, 0, 0.15),
          0 1px 3px 0   rgba(0, 0, 0, 0.15));

        font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
        font-size:   var(--button-general-text-md-size, 16px);
        font-weight: var(--button-general-text-font-weight, 400);
        white-space: nowrap;
        line-height: 1;

        cursor:             pointer;
        -webkit-appearance: none;
        appearance:         none;

        transition:
          background-color var(--duration-fast, 150ms) cubic-bezier(0, 0, 0.58, 1),
          border-color     var(--duration-fast, 150ms) cubic-bezier(0, 0, 0.58, 1),
          color            var(--duration-fast, 150ms) cubic-bezier(0, 0, 0.58, 1),
          box-shadow       var(--duration-fast, 150ms) cubic-bezier(0, 0, 0.58, 1);
      }

      /* ── MD size — default variant (icon + label) ────────────────────────── */
      /* Height 40px matches ads-button MD and ads-icon-button MD.             */
      .btt--md {
        height:    var(--button-general-height-md, 40px);
        min-width: var(--button-general-min-width-md, 80px);
      }

      /* ── Icon variant — 40×40 square, no label ───────────────────────────── */
      /* Matches ads-icon-button MD (buttonicon-width-md / buttonicon-height-md). */
      .btt--icon.btt--md {
        width:     var(--button-icon-width-md, 40px);
        height:    var(--button-icon-height-md, 40px);
        min-width: 0;
        padding:   0;
      }

      /* ── LG size ─────────────────────────────────────────────────────────────
         Matches ads-button LG / ads-icon-button LG: 52px height/square,
         18px label, 24px icon (--button-general-icon-width-lg).             */
      .btt--lg {
        height:    var(--button-general-height-lg, 52px);
        min-width: var(--button-general-min-width-lg, 120px);
        font-size: var(--button-general-text-lg-size, 18px);
      }
      .btt--icon.btt--lg {
        width:     var(--button-icon-width-lg, 52px);
        height:    var(--button-icon-height-lg, 52px);
        min-width: 0;
        padding:   0;
      }
      .btt--lg .btt__icon {
        width:  var(--button-general-icon-width-lg, 24px);
        height: var(--button-general-icon-width-lg, 24px);
      }

      /* ── Interactive states ───────────────────────────────────────────────
         Every state reads the Brand Secondary tokens, as the Figma Back to Top
         Button does; their dark values (neutral 100 fill, black text) live in
         spec-tokens.css, so no dark-mode block is needed. The elevation shadow
         (Shadow/MD) stays on every state except Icon Selected. */

      /* Hover — fill from --button-secondary-background-brand-hover (light: black,
         same as rested; dark: core purple 300), white text; shadow retained */
      .btt:hover:not(:disabled) {
        background-color: var(--button-secondary-background-brand-hover, #A100FF);
        border-color:     var(--button-secondary-border-brand-hover, transparent);
        color:            var(--button-secondary-text-brand-hover, #FFFFFF);
      }
      /* Icon type: hover border from the Figma Button Icon/Secondary/Border/Brand/Hover
         variable (core purple 400 in both modes), as ads-icon-button */
      .btt.btt--icon:hover:not(:disabled) {
        border-color: var(--button-icon-secondary-border-brand-hover, #7500C0);
      }

      /* Focus — the Figma Focus Block (2px white inner band + 2px brand band
         outside it) layered over the elevation shadow; rested colours. */
      .btt:focus-visible {
        outline: none;
        box-shadow:
          var(--focusblock-glow, 0 0 1px 2px rgba(161, 0, 255, 0.25)),
          0 0 0 var(--focusblock-outline-inner-border, 2px) var(--focusblock-outline-inner-color, #FFFFFF),
          0 0 0 var(--focusblock-outline-outer-spread, 4px) var(--focusblock-outline-outer-color-brand, #A100FF),
          var(--shadow-md,
          0 4px 8px 3px rgba(0, 0, 0, 0.15),
          0 1px 3px 0   rgba(0, 0, 0, 0.15));
      }

      /* Selected / pressed — core purple 400 fill, white text. The Default type
         keeps its shadow (as in Figma); the Icon type drops it. */
      .btt:active:not(:disabled) {
        background-color: var(--button-secondary-background-brand-selected, #7500C0);
        border-color:     var(--button-secondary-border-brand-selected, transparent);
        color:            var(--button-secondary-text-brand-selected, #FFFFFF);
      }
      .btt.btt--icon:active:not(:disabled) {
        box-shadow: none;
      }

      /* ── Icon ────────────────────────────────────────────────────────────── */

      .btt__icon {
        width:       20px;
        height:      20px;
        flex-shrink: 0;
      }

      /* ── Label + animated underline (default variant only) ───────────────── */

      .btt__label {
        display:     inline-block;
        flex-shrink: 0;
        position:    relative;
      }

      /* Underline slides in from left on hover — matches standard button pattern */
      .btt__label::after {
        content:          '';
        position:         absolute;
        bottom:           -4px; /* 4px below the label, as in ads-button */
        left:             0;
        width:            100%;
        height:           1px;
        background:       currentColor;
        transform:        scaleX(0);
        transform-origin: left center;
        transition: transform var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1));
      }

      /* Underline on Hover and Selected (pressed), as the Figma label Accent */
      .btt:hover:not(:disabled) .btt__label::after,
      .btt:active:not(:disabled) .btt__label::after {
        transform: scaleX(1);
      }

      /* ── Icon variant — <ads-tooltip> theming override ─────────────────────
         ads-tooltip's ::slotted([slot="anchor"]) resets background, color,
         and padding on slotted buttons. The doubled-class selector (.btt.btt--icon)
         has specificity (0,2,0) — higher than the ::slotted attribute selector
         (0,1,0) — ensuring the secondary-button appearance is preserved.      */

      .btt.btt--icon {
        background-color: var(--button-secondary-background-brand-rested, #000000);
        color:            var(--button-secondary-text-brand-rested, #ffffff);
        border:           var(--button-general-border-width, 1px) solid var(--button-secondary-border-brand-rested, transparent);
        padding:          0;
      }
    `;
  }

  /** HTML-escapes text values to prevent injection via attributes. */
  _escape(str) {
    return String(str)
      .replace(/&/g,  '&amp;')
      .replace(/</g,  '&lt;')
      .replace(/>/g,  '&gt;')
      .replace(/"/g,  '&quot;');
  }
}

customElements.define('ads-back-to-top', AdsBackToTop);
