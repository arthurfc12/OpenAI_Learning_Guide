/**
 * ads-spec-product-lockup — ADS Product Lockup SPEC component
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * Built as a native Custom Element (no framework dependencies) so it can
 * be loaded directly in static HTML pages without a build step. Shadow DOM
 * is constructed once on first connect; subsequent attribute changes update
 * only the affected DOM nodes.
 *
 * Dependencies (must load before this script):
 *   ads-spec-tooltip.js  — wraps the portal link with a hover bubble
 *   ads-spec-logo.js     — renders the Accenture GT mark
 *
 * Attributes:
 *   layout         "inline" | "stacked"                              default: "inline"
 *   mode           "default" | "inverse-contrast" | "inverse-brand"  default: "default"
 *   product-title  string                                            default: "Product title"
 *   portal-href    string   URL for the Accenture GT mark link.        default: "#"
 *                  Always opens in a new tab (target="_blank", rel="noopener noreferrer") —
 *                  the portal is an external destination; the user's app session must be preserved.
 *   product-href   string   URL for the product title link.           default: "#"
 *                  Navigates in the current tab — this is an in-app "go home" control, not an
 *                  external link. Do not add target="_blank" here.
 *   alignment      "left" | "centered"  (stacked only)              default: "left"
 *   compact        boolean — forces mark-only display (no divider or title)
 *   logo           "gt" | "wordmark"                                 default: "gt"
 *                  gt       — Accenture ">" mark only (28px, shrinks on hover).
 *                  wordmark — full "accenture" wordmark (94px, no hover shrink).
 *                             Colour follows mode: default → black-purple,
 *                             inverse-brand → white-purple, inverse-contrast → white.
 *
 * Events: none (navigation via native <a> elements)
 *
 * Usage:
 *   <script src="ads-tooltip.js"></script>
 *   <script src="ads-logo.js"></script>
 *   <script src="ads-product-lockup.js"></script>
 *
 *   <ads-product-lockup
 *     product-title="My Product"
 *     portal-href="https://..."
 *     product-href="https://...">
 *   </ads-product-lockup>
 */

class AdsProductLockup extends HTMLElement {

  static get observedAttributes() {
    return ['layout', 'mode', 'product-title', 'portal-href', 'product-href', 'alignment', 'compact', 'logo'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  // ── Attribute accessors ────────────────────────────────────────────────

  get _layout()       { return this.getAttribute('layout')        || 'inline'; }
  get _mode()         { return this.getAttribute('mode')          || 'default'; }
  get _productTitle() { return this.getAttribute('product-title') || 'Product title'; }
  get _portalHref()   { return this.getAttribute('portal-href')   || '#'; }
  get _productHref()  { return this.getAttribute('product-href')  || '#'; }
  get _alignment()    { return this.getAttribute('alignment')     || 'left'; }
  get _logo()         { return this.getAttribute('logo') === 'wordmark' ? 'wordmark' : 'gt'; }

  // ── Lifecycle ──────────────────────────────────────────────────────────

  connectedCallback() {
    if (this.shadowRoot.childElementCount === 0) {
      this._buildDOM();
    }
    // Apply all current attribute values whenever the element enters the DOM.
    // This covers both the initial connect and any reconnect after removal.
    this._applyAll();
  }

  attributeChangedCallback(name) {
    // Guard: DOM isn't built until connectedCallback runs.
    if (this.shadowRoot.childElementCount === 0) return;

    switch (name) {
      case 'product-title':
        this._productLinkEl.textContent = this._productTitle;
        break;
      case 'portal-href':
        this._portalLinkEl.href = this._portalHref;
        break;
      case 'product-href':
        this._productLinkEl.href = this._productHref;
        break;
      case 'layout':
        this._applyClasses();
        this._applyTooltipPlacement();
        break;
      case 'mode':
        this._applyClasses();
        this._applyLogoColor();
        break;
      case 'alignment':
        this._applyClasses();
        break;
      case 'compact':
        // Handled entirely by :host([compact]) CSS — no JS needed.
        break;
      case 'logo':
        this._applyClasses();
        this._applyLogoType();
        this._applyLogoColor();
        break;
    }
  }

  // ── DOM construction (runs once) ──────────────────────────────────────
  // Creates and stores references to every mutable node so attributeChangedCallback
  // can update them directly without querying the shadow DOM.

  _buildDOM() {
    const style = document.createElement('style');
    style.textContent = this._css();
    this.shadowRoot.appendChild(style);

    // ads-tooltip wraps the portal link so hovering the GT mark shows the bubble.
    // no-caret + no-follow: bubble is anchored to a fixed edge, not cursor-tracked.
    this._tooltipEl = document.createElement('ads-tooltip');
    this._tooltipEl.setAttribute('tooltip-text', 'Go to Accenture Portal');
    this._tooltipEl.setAttribute('no-caret', '');
    this._tooltipEl.setAttribute('no-follow', '');

    // Portal link — the clickable hit target that surrounds the GT mark.
    this._portalLinkEl = document.createElement('a');
    this._portalLinkEl.slot = 'anchor';
    this._portalLinkEl.className = 'lockup-link';
    this._portalLinkEl.target = '_blank';
    this._portalLinkEl.rel = 'noopener noreferrer';
    this._portalLinkEl.setAttribute('aria-label', 'Go to Accenture Portal (opens in new tab)');

    // GT mark — ads-logo renders the SVG in its own shadow DOM.
    // aria-hidden: the mark is decorative; the accessible name is on the parent <a>.
    this._logoEl = document.createElement('ads-logo');
    this._logoEl.className = 'lockup-mark';
    this._logoEl.setAttribute('aria-hidden', 'true');

    this._portalLinkEl.appendChild(this._logoEl);
    this._tooltipEl.appendChild(this._portalLinkEl);

    // Divider — always in DOM; CSS shows it only for inline layout above 720px.
    this._dividerEl = document.createElement('div');
    this._dividerEl.className = 'lockup-divider';
    this._dividerEl.setAttribute('role', 'separator');
    this._dividerEl.setAttribute('aria-orientation', 'vertical');
    this._dividerEl.setAttribute('aria-hidden', 'true');

    // Product title link.
    this._productLinkEl = document.createElement('a');
    this._productLinkEl.className = 'lockup-title';
    this._productLinkEl.setAttribute('aria-label', 'Go to product home');

    // Lockup wrapper holds all three children.
    this._lockupEl = document.createElement('div');
    this._lockupEl.appendChild(this._tooltipEl);
    this._lockupEl.appendChild(this._dividerEl);
    this._lockupEl.appendChild(this._productLinkEl);

    this.shadowRoot.appendChild(this._lockupEl);
  }

  // ── Apply helpers ──────────────────────────────────────────────────────

  _applyAll() {
    this._applyClasses();
    this._applyLogoType();
    this._applyLogoColor();
    this._applyTooltipPlacement();
    this._portalLinkEl.href = this._portalHref;
    this._productLinkEl.href = this._productHref;
    this._productLinkEl.textContent = this._productTitle;
  }

  _applyClasses() {
    const isStacked  = this._layout === 'stacked';
    const isCentered = this._alignment === 'centered';

    this._lockupEl.className = [
      'lockup',
      isStacked ? 'lockup--stacked' : 'lockup--inline',
      `lockup--${this._mode}`,
      isStacked && isCentered ? 'lockup--centered' : '',
      this._logo === 'wordmark' ? 'lockup--wordmark' : ''
    ].filter(Boolean).join(' ');
  }

  _applyLogoType() {
    this._logoEl.setAttribute('type', this._logo);
  }

  _applyLogoColor() {
    if (this._logo === 'wordmark') {
      // Wordmark text must flip with the surface; the GT stays purple except
      // on inverse-contrast (brand gradient), where the whole wordmark is white
      // because a purple GT disappears on purple (ads-logo surface mapping).
      const wordmarkColor = {
        'default':          'black-purple',
        'inverse-brand':    'white-purple',
        'inverse-contrast': 'white'
      }[this._mode] || 'black-purple';
      this._logoEl.setAttribute('color', wordmarkColor);
      return;
    }
    // inverse-contrast surfaces use a white mark (light gradient background).
    // All other modes — including inverse-brand (dark surface) — keep the purple mark.
    this._logoEl.setAttribute('color', this._mode === 'inverse-contrast' ? 'white' : 'purple');
  }

  _applyTooltipPlacement() {
    // bottom-start anchors the bubble to the left edge of the mark in inline layout.
    // right opens the panel beside the mark in stacked layout (e.g. sidebar nav).
    this._tooltipEl.setAttribute('placement', this._layout === 'inline' ? 'bottom-start' : 'right');
  }

  // ── Styles ────────────────────────────────────────────────────────────
  // Injected once. All var(--*) references cascade from the host document's
  // spec-tokens.css through the shadow boundary automatically.

  _css() {
    return `
      :host {
        display: inline-flex;
        box-sizing: border-box;
      }

      *, *::before, *::after { box-sizing: inherit; }

      /* ── Lockup wrapper ─────────────────────────────────────────── */

      .lockup {
        display: flex;
        align-items: center;
        flex-shrink: 0;
        gap: var(--product-lockup-gap);
        min-height: var(--product-lockup-min-height);
      }

      .lockup--stacked {
        flex-direction: column;
        align-items: flex-start;
        gap: var(--space-1);
        min-height: 0;
      }

      .lockup--stacked.lockup--centered {
        align-items: center;
        text-align: center;
      }

      /* ── Portal link (hit target around the GT mark) ────────────── */

      .lockup-link {
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
        min-width: var(--product-lockup-logocontainer-min-width);
        min-height: var(--product-lockup-logocontainer-min-width);
        text-decoration: none;
        outline: none;
      }

      .lockup-link:focus-visible {
        outline: var(--border-sm) solid var(--global-border-color-focus);
        outline-offset: 2px;
        border-radius: 2px;
      }

      /* ── Accenture mark (<ads-logo> host) ───────────────────────── */
      /* Width drives GT mark size; height is omitted so ads-logo's inner
         SVG (width:100%; height:auto) self-sizes by its 36×40 aspect ratio. */

      .lockup-mark {
        width: var(--product-lockup-logo-width-rested);
        transition: transform var(--duration-fast) var(--easing-standard);
        flex-shrink: 0;
      }

      /* Mark shrinks slightly on hover/focus — 18/28 ≈ 0.643. */
      .lockup-link:hover .lockup-mark,
      .lockup-link:focus-visible .lockup-mark {
        transform: scale(0.643);
      }

      /* Wordmark variant — 94px natural width (ads-logo minimum legibility
         is 80px), and no hover shrink: scaling a wordmark below its minimum
         size would make it illegible. The portal tooltip still signals the link. */
      .lockup--wordmark .lockup-mark {
        width: var(--product-lockup-wordmark-width);
        /* Optical alignment: centring the 94×24 wordmark puts its letters
           ~6px below the product title's baseline. Lift it so the bottom of
           "accenture" sits flush with the title baseline. */
        position: relative;
        top: -6px;
      }

      /* Matching gaps either side of the divider: the title gets 8px gap +
         8px left padding (--global-gap-1xs), so the wordmark link adds the
         same 8px on its right to make both sides 16px. */
      .lockup--wordmark .lockup-link {
        margin-right: var(--global-gap-1xs);
      }
      .lockup--wordmark .lockup-link:hover .lockup-mark,
      .lockup--wordmark .lockup-link:focus-visible .lockup-mark {
        transform: none;
      }

      /* ── Divider (inline layout only) ──────────────────────────── */

      .lockup-divider {
        display: none;
        flex-shrink: 0;
        width: var(--product-lockup-divider-width);
        height: var(--product-lockup-divider-height);
        background: var(--product-lockup-divider-color);
      }

      /* Both inverse modes use a white divider on their dark/gradient surfaces. */
      .lockup--inverse-contrast .lockup-divider,
      .lockup--inverse-brand    .lockup-divider {
        background: var(--global-border-color-inverse);
      }

      /* ── Product title ──────────────────────────────────────────── */

      .lockup-title {
        display: none;
        position: relative;
        flex-shrink: 0;
        max-width: var(--product-lockup-title-max-width);
        overflow-wrap: break-word;
        text-decoration: none;
        font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
        font-size: var(--product-lockup-title-font-size);
        font-weight: var(--product-lockup-title-font-weight);
        letter-spacing: var(--product-lockup-title-letter-spacing);
        padding: var(--global-gap-2xs)
                 var(--global-gap-2xs)
                 var(--global-gap-2xs)
                 var(--global-gap-1xs);
        color: var(--product-lockup-title-color-default);
        outline: none;
      }

      /* Both inverse modes fix the title to white — theme-independent. */
      .lockup--inverse-contrast .lockup-title,
      .lockup--inverse-brand    .lockup-title {
        color: var(--product-lockup-title-color-inverse);
      }

      .lockup-title:focus-visible {
        outline: var(--border-sm) solid var(--global-border-color-focus);
        outline-offset: 2px;
      }

      /* Underline reveal on hover/focus — scaleX(0→1), currentColor keeps
         it matched to the title text without a separate token. */
      .lockup-title::after {
        content: '';
        position: absolute;
        left: var(--global-gap-1xs);
        right: var(--global-gap-2xs);
        bottom: calc(var(--global-gap-2xs) * -1);
        height: var(--border-xs);
        background: currentColor;
        transform: scaleX(0);
        transform-origin: left;
        transition: transform var(--duration-fast) var(--easing-standard);
      }

      .lockup-title:hover::after,
      .lockup-title:focus-visible::after { transform: scaleX(1); }

      /* ── Responsive ─────────────────────────────────────────────── */
      /* Below 720px: mark only. Above 720px: divider and title are shown.
         The divider selector scopes to .lockup--inline so stacked layout
         never needs an override. */

      @media screen and (min-width: 720px) {
        .lockup--inline .lockup-divider { display: block; }
        .lockup-title                   { display: inline-block; }
      }

      /* ── Compact mode ───────────────────────────────────────────── */
      /* Forces mark-only display regardless of viewport — used by ads-header
         when the breakpoint is "tablet" or "mobile". */
      :host([compact]) .lockup-divider,
      :host([compact]) .lockup-title { display: none !important; }
    `;
  }
}

customElements.define('ads-product-lockup', AdsProductLockup);
