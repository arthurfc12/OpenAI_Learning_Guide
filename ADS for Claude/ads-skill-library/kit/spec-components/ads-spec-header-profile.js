/**
 * ADS Header Profile — <ads-header-profile>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * Styled profile action button for the header avatar slot. Renders a 32px
 * avatar (portrait photo or initials) with an optional text label. Designed
 * to sit as slot="trigger" inside <ads-dropdown>, which then slots into
 * <ads-header> via slot="avatar".
 *
 * When used as ads-dropdown's trigger, the dropdown automatically sets
 * aria-expanded on this element — the component observes that attribute to
 * drive the selected (open) visual state without any extra JS on the page.
 *
 * Dependencies: none. Load with a plain <script> tag.
 * Must load AFTER ads-spec-dropdown.js and ads-spec-header.js in the load order.
 *
 * ── Attributes ────────────────────────────────────────────────────────────
 *   initials        {string}    1–2 char initials for the avatar fallback.
 *                               Default: "?"
 *   src             {string}    Photo URL. Shown instead of initials.
 *   random-portrait {boolean}   Picks one of 20 portrait images at random on
 *                               first connect. Stable for the element's lifetime.
 *   portrait-base   {string}    Directory path for portrait images, relative to
 *                               the consuming page. E.g. "../Assets/Portraits/".
 *                               Required when random-portrait is set.
 *   alt             {string}    Accessible label for the button.
 *                               Falls back to initials value. Default: "User profile"
 *   label           {string}    Optional text displayed to the left of the avatar.
 *                               When present the button takes on a pill shape.
 *   inverse         {boolean}   White text and ring — for dark/inverse header variants.
 *   selected        {boolean}   Forces the selected/open visual state (deep purple fill).
 *                               Also driven automatically via aria-expanded when used
 *                               as an ads-dropdown trigger.
 *
 * ── States ────────────────────────────────────────────────────────────────
 *   Rested   — transparent background
 *   Hover    — avatar ring (2px brand purple)
 *   Focus    — avatar ring + ADS 3-layer focus ring
 *   Selected — deep purple fill (#7500C0), white label text
 *
 * ── Shadow DOM structure ──────────────────────────────────────────────────
 *   <button class="profile [profile--labeled] [profile--inverse] [profile--selected]">
 *     <span class="profile__label">  ← only if label attr is set
 *     <div  class="profile__avatar">
 *       <img class="profile__avatar-img">  ← if src/random-portrait
 *       <span class="profile__avatar-initials">  ← fallback
 *     </div>
 *   </button>
 *
 * ── Usage ─────────────────────────────────────────────────────────────────
 *   <!-- No-label variant (icon only) -->
 *   <ads-dropdown slot="avatar" placement="bottom">
 *     <ads-header-profile slot="trigger"
 *                         random-portrait portrait-base="../Assets/Portraits/"
 *                         initials="TL" alt="User profile" inverse>
 *     </ads-header-profile>
 *     <div class="dd-item" data-dropdown-item role="option" tabindex="-1">Settings</div>
 *     <div class="dd-item" data-dropdown-item role="option" tabindex="-1">Sign out</div>
 *   </ads-dropdown>
 *
 *   <!-- Label variant -->
 *   <ads-dropdown slot="avatar" placement="bottom">
 *     <ads-header-profile slot="trigger" label="John Smith"
 *                         random-portrait portrait-base="../Assets/Portraits/"
 *                         initials="JS" alt="User profile" inverse>
 *     </ads-header-profile>
 *     <div class="dd-item" data-dropdown-item role="option" tabindex="-1">Settings</div>
 *   </ads-dropdown>
 */

class AdsHeaderProfile extends HTMLElement {

  // ─── Observed attributes ──────────────────────────────────────────────────

  static get observedAttributes() {
    return [
      'initials', 'src', 'random-portrait', 'portrait-base',
      'alt', 'label', 'inverse', 'selected',
      // aria-expanded is set by ads-dropdown when this element is the trigger —
      // observing it lets us drive the selected visual state via CSS without JS.
      'aria-expanded'
    ];
  }

  // 20 portrait images live in Assets/Portraits/Type=1.png … Type=20.png.
  static get PORTRAIT_COUNT() { return 20; }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });

    // Chosen portrait is stable for the element's lifetime — never re-rolled.
    this._chosenPortrait = null;
  }

  // ─── Attribute accessors ──────────────────────────────────────────────────

  get _initials() {
    return (this.getAttribute('initials') || '?').slice(0, 2).toUpperCase();
  }

  get _alt() {
    return this.getAttribute('alt') || this._initials || 'User profile';
  }

  get _label() {
    return this.getAttribute('label') || '';
  }

  get _hasLabel() {
    return this.hasAttribute('label') && this.getAttribute('label').trim() !== '';
  }

  // Truncates the label to 16 characters with an ellipsis if it exceeds the limit.
  // The full value is preserved on the attribute; only the visual display is capped.
  get _displayLabel() {
    var raw = this._label;
    return raw.length > 16 ? raw.slice(0, 16) + '…' : raw;
  }

  get _inverse() { return this.hasAttribute('inverse'); }

  // Selected is true when explicitly set OR when ads-dropdown sets aria-expanded="true".
  get _selected() {
    return this.hasAttribute('selected') || this.getAttribute('aria-expanded') === 'true';
  }

  get _useRandomPortrait() { return this.hasAttribute('random-portrait'); }

  get _portraitBase() {
    return this.getAttribute('portrait-base') || '';
  }

  get _src() {
    if (this._useRandomPortrait) return this._chosenPortrait || '';
    return this.getAttribute('src') || '';
  }

  // ─── Lifecycle ────────────────────────────────────────────────────────────

  connectedCallback() {
    this._assignPortrait();
    this._render();
  }

  attributeChangedCallback(name) {
    if (name === 'random-portrait') this._assignPortrait();
    if (this.isConnected) this._render();
  }

  // ─── Portrait selection ───────────────────────────────────────────────────

  _assignPortrait() {
    if (!this._useRandomPortrait || this._chosenPortrait) return;
    var n = Math.floor(Math.random() * AdsHeaderProfile.PORTRAIT_COUNT) + 1;
    this._chosenPortrait = this._portraitBase + 'Type=' + n + '.png';
  }

  // ─── Rendering ───────────────────────────────────────────────────────────

  _render() {
    this.shadowRoot.innerHTML = '<style>' + this._css() + '</style>' + this._html();
  }

  _html() {
    // Build BEM modifier class list for the button.
    var cls = 'profile';
    if (this._hasLabel)  cls += ' profile--labeled';
    if (this._inverse)   cls += ' profile--inverse';
    if (this._selected)  cls += ' profile--selected';

    // Avatar inner — photo when src available, initials otherwise.
    var avatarContent = this._src
      ? '<img class="profile__avatar-img" src="' + this._escapeAttr(this._src) +
        '" alt="" draggable="false">'
      : '<span class="profile__avatar-initials" aria-hidden="true">' +
        this._escape(this._initials) + '</span>';

    // Label span — only rendered when label attribute is set.
    // _displayLabel applies the 16-char cap; full value stays in aria-label.
    var labelHtml = this._hasLabel
      ? '<span class="profile__label" aria-hidden="true">' +
        this._escape(this._displayLabel) + '</span>'
      : '';

    return (
      '<button class="' + cls + '"' +
      ' aria-label="' + this._escapeAttr(this._alt) + '">' +
      labelHtml +
      '<div class="profile__avatar" aria-hidden="true">' + avatarContent + '</div>' +
      '</button>'
    );
  }

  _css() {
    return `
      /* ── Host ───────────────────────────────────────────────────────────── */
      :host {
        display:        inline-flex;
        flex-shrink:    0;
        vertical-align: middle;
      }

      /* ── Button shell ───────────────────────────────────────────────────── */
      .profile {
        /* Layout */
        display:         inline-flex;
        align-items:     center;
        justify-content: center;
        gap:             8px;         /* between label and avatar */
        height:          48px;
        padding:         0;

        /* Appearance */
        background:      transparent;
        border:          none;
        /* --global-corners-rounded is 999px — a full pill / circle. (It used
           to be a unitless 999; used bare that was invalid CSS and the button
           and avatar rendered square.) */
        border-radius:   var(--global-corners-rounded, 999px);
        cursor:          pointer;
        outline:         none;
        -webkit-tap-highlight-color: transparent;

        /* Text — brand (light) surface default */
        color:           var(--color-neutral-500, #202020);
        font-family:     var(--font-brand, 'Graphik', Arial, sans-serif);
        font-size:       var(--typeramp-body-sm-font-size, 14px);
        font-weight:     var(--font-weight-regular, 400);
        line-height:     var(--typeramp-body-sm-line-height, 22px);
        letter-spacing:  0;
        white-space:     nowrap;
        user-select:     none;
      }

      /* ── Icon-only: fixed 48×48 square ─────────────────────────────────── */
      /* Without a label the button is a perfect square hit target. */
      .profile:not(.profile--labeled) {
        width: 48px;
      }

      /* ── Label variant: pill padding ────────────────────────────────────── */
      /* Matches Figma: pl=12px, pr=8px to snug the avatar against the right edge. */
      .profile--labeled {
        padding-left:  12px;
        padding-right: 8px;
      }

      /* ── Inverse — white text on dark/brand-gradient surfaces ───────────── */
      .profile--inverse {
        color: var(--color-neutral-white, #FFFFFF);
      }

      /* ── Avatar circle ──────────────────────────────────────────────────── */
      /* 32px = ads-avatar sm size. Inherits purple bg from component tokens.  */
      .profile__avatar {
        display:         flex;
        align-items:     center;
        justify-content: center;
        flex-shrink:     0;
        width:           32px;
        height:          32px;
        border-radius:   var(--global-corners-rounded, 999px);   /* circle */
        overflow:        hidden;
        background:      var(--color-brand-300, #A100FF);
        color:           var(--color-neutral-white, #FFFFFF);

        /* Ring: visible on hover/focus; transparent at rest. Transition keeps
           it smooth — matches the header-icon accent bar duration.             */
        box-shadow: 0 0 0 2px transparent;
        /* Motion: --duration-* tokens already resolve to a time (e.g. 150ms) in
           spec-tokens.css, so they are used directly. Wrapping them in
           calc(... * 1ms) multiplies time by time, which is invalid CSS and
           silently drops the whole transition declaration
           (the hover/focus ring would snap). */
        transition: box-shadow var(--duration-fast, 150ms)
                    var(--easing-standard, cubic-bezier(0.85, 0, 0, 1));
      }

      /* ── Avatar photo ───────────────────────────────────────────────────── */
      .profile__avatar-img {
        width:         100%;
        height:        100%;
        object-fit:    cover;
        display:       block;
        flex-shrink:   0;
        /* Explicit border-radius on the <img> itself — overflow: hidden on the
           parent container is not always sufficient to clip replaced elements
           (images) in shadow DOM flex contexts across all browsers.           */
        border-radius: var(--global-corners-rounded, 999px);
      }

      /* ── Avatar initials ────────────────────────────────────────────────── */
      .profile__avatar-initials {
        font-size:      12px;
        font-weight:    600;
        line-height:    1;
        user-select:    none;
        pointer-events: none;
      }

      /* ── Label text ─────────────────────────────────────────────────────── */
      .profile__label {
        flex-shrink: 0;
      }

      /* ── Hover ──────────────────────────────────────────────────────────── */
      /* Background stays transparent; the avatar ring activates.              */
      .profile:hover .profile__avatar {
        box-shadow: 0 0 0 2px var(--color-brand-300, #A100FF);
      }

      /* ── Focus ──────────────────────────────────────────────────────────── */
      /* ADS 3-layer focus ring: glow + white inner + brand-purple outer.
         Applied to the whole button, not just the avatar.                     */
      .profile:focus-visible {
        box-shadow:
          var(--focusblock-glow, 0 0 1px 2px rgba(161, 0, 255, 0.25)),
          0 0 0 var(--focusblock-outline-inner-border, 2px) var(--focusblock-outline-inner-color, #FFFFFF),
          0 0 0 var(--focusblock-outline-outer-spread, 4px) var(--focusblock-outline-outer-color-brand, #A100FF);
      }

      .profile:focus-visible .profile__avatar {
        box-shadow: 0 0 0 2px var(--color-brand-300, #A100FF);
      }

      /* ── Selected / open state ──────────────────────────────────────────── */
      /* Triggered by [selected] attribute OR by aria-expanded="true" (set by
         ads-dropdown on the trigger host element).                             */
      .profile--selected {
        background: var(--color-brand-core-400, #7500C0);
        color:      var(--color-neutral-white, #FFFFFF);
      }

      /* Ring cleared when button fill covers it. */
      .profile--selected .profile__avatar {
        box-shadow: none;
      }
    `;
  }

  // ─── Utilities ───────────────────────────────────────────────────────────

  _escape(str) {
    return String(str)
      .replace(/&/g,  '&amp;')
      .replace(/</g,  '&lt;')
      .replace(/>/g,  '&gt;');
  }

  _escapeAttr(str) {
    return String(str).replace(/"/g, '&quot;');
  }
}

customElements.define('ads-header-profile', AdsHeaderProfile);
