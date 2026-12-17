/**
 * ADS Amethyst Logo — <ads-amethyst-logo>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * Native Custom Element, shadow DOM. Renders the official Amethyst logo
 * (logomark or wordmark) in all approved color variants as an inline web
 * component. Wrap-and-forget: drop it on any Amethyst-powered surface and
 * the right asset loads automatically based on attributes.
 *
 * Properties / Attributes:
 *   type     {string}   "logomark" | "wordmark"
 *            Default: "logomark"
 *            logomark — circular gem mark only; use in constrained spaces
 *              (widget triggers, chat headers, notification badges).
 *            wordmark — gem mark + "Amethyst" text; use on first-touch
 *              surfaces where the product name needs establishing.
 *
 *   color    {string}   "default" | "black" | "white"
 *            Default: "default"
 *            default — purple gradient gem (logomark) or purple gem + black
 *              text (wordmark). For light backgrounds.
 *            black   — black-fill gem + white diamond outline. For logomark
 *              on light backgrounds when colour is unavailable.
 *            white   — white-outline gem (logomark) or all-white treatment
 *              (wordmark). For dark, brand, or gradient backgrounds.
 *            CONSTRAINT: wordmark + black is not a supported combination —
 *              no approved asset exists. Falls back to wordmark + default
 *              silently. See ADR-002 in the contract file.
 *
 *   size     {string}   "sm" | "md" | "lg"
 *            Default: "md"
 *            Logomark: sm=32×32px, md=64×64px, lg=96×96px
 *            Wordmark: sm=150×55px, md=300×109px, lg=450×164px
 *
 * CSS Parts:
 *   base   The outer wrapper <div>. Use ads-amethyst-logo::part(base) { }
 *          to override container styles (e.g. margin, display).
 *   img    The <img> element itself. Rarely needed — prefer size attribute.
 *
 * Usage:
 *   <script src="ads-spec-amethyst-logo.js"></script>
 *
 *   <!-- Logomark, default (purple), MD -->
 *   <ads-amethyst-logo></ads-amethyst-logo>
 *
 *   <!-- Logomark, white, for dark backgrounds -->
 *   <ads-amethyst-logo color="white"></ads-amethyst-logo>
 *
 *   <!-- Wordmark, default, large -->
 *   <ads-amethyst-logo type="wordmark" size="lg"></ads-amethyst-logo>
 *
 *   <!-- Wordmark white on dark background -->
 *   <ads-amethyst-logo type="wordmark" color="white"></ads-amethyst-logo>
 *
 * Asset files expected at: ../Assets/Amethyst/ relative to THIS SCRIPT
 * (not the host page), so the component works from any consuming page.
 *   amethyst-logomark-default.svg
 *   amethyst-logomark-black.svg
 *   amethyst-logomark-white.svg
 *   amethyst-wordmark-default.svg
 *   amethyst-wordmark-white.svg   (no wordmark-black — see ADR-002)
 */

// Resolved against this script's own URL (captured at load time) so the logo
// works from any page depth, not only pages one level below the project root.
var AMETHYST_ASSET_BASE = document.currentScript
  ? new URL('../Assets/Amethyst/', document.currentScript.src).href
  : '../Assets/Amethyst/';

class AdsAmethystLogo extends HTMLElement {

  // ─── Observed attributes ──────────────────────────────────────────────────

  static get observedAttributes() {
    return ['type', 'color', 'size'];
  }

  // ─── Lifecycle ────────────────────────────────────────────────────────────

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this._render();
  }

  attributeChangedCallback() {
    // Re-render whenever any observed attribute changes.
    if (this.isConnected) this._render();
  }

  // ─── Prop accessors ───────────────────────────────────────────────────────

  get logoType() {
    var v = this.getAttribute('type');
    return v === 'wordmark' ? 'wordmark' : 'logomark';
  }

  get logoColor() {
    var v = this.getAttribute('color');
    if (v === 'black' || v === 'white') return v;
    return 'default';
  }

  get logoSize() {
    var v = this.getAttribute('size');
    if (v === 'sm' || v === 'lg') return v;
    return 'md';
  }

  // ─── Constraint resolution ────────────────────────────────────────────────
  // wordmark + black has no approved asset file (ADR-002).
  // Resolved color is used for src and alt text; logoColor holds the raw value.

  get _resolvedColor() {
    if (this.logoType === 'wordmark' && this.logoColor === 'black') {
      return 'default';
    }
    return this.logoColor;
  }

  // ─── Dimension lookup ─────────────────────────────────────────────────────

  _dimensions() {
    var type = this.logoType;
    var size = this.logoSize;
    // Logomark sizes: sm=32, md=64, lg=96 (square)
    if (type === 'logomark') {
      var px = size === 'sm' ? 32 : size === 'lg' ? 96 : 64;
      return { w: px, h: px };
    }
    // Wordmark native ratio is 300×109 (~2.75:1).
    // sm=150×55, md=300×109, lg=450×164
    if (size === 'sm') return { w: 150, h: 55 };
    if (size === 'lg') return { w: 450, h: 164 };
    return { w: 300, h: 109 };
  }

  // ─── Rendering ────────────────────────────────────────────────────────────

  _render() {
    var type  = this.logoType;
    var color = this._resolvedColor;
    var size  = this.logoSize;
    var dim   = this._dimensions();

    // Files live in Assets/Amethyst/ (moved from Images/amethyst/ — ADR note).
    var src = AMETHYST_ASSET_BASE + 'amethyst-' + type + '-' + color + '.svg';

    // Alt text describes the asset for screen readers and broken-image states.
    var alt = 'Amethyst ' + type + ' — ' + color;

    this.shadowRoot.innerHTML = (
      '<style>' + this._css() + '</style>' +
      '<div class="al al--' + type + ' al--' + color + ' al--' + size + '" part="base">' +
        '<img class="al__img" src="' + src + '" width="' + dim.w + '" height="' + dim.h + '" alt="' + alt + '" part="img" />' +
      '</div>'
    );
  }

  _css() {
    return (
      ':host {' +
        'display: inline-block;' +
      '}' +
      '.al {' +
        'display: inline-flex;' +
        'align-items: center;' +
        'justify-content: center;' +
      '}' +
      '.al__img {' +
        'display: block;' +
        'max-width: 100%;' +
        'height: auto;' +
      '}'
    );
  }
}

customElements.define('ads-amethyst-logo', AdsAmethystLogo);
