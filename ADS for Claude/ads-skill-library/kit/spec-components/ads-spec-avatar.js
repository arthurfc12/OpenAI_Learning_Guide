/**
 * ADS Avatar — <ads-avatar>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * Avatar component with circle (default) and square shape variants for user
 * identification inside headers, cards, chat threads, and other surfaces.
 * Displays a photo when `src` is provided; renders initials on a brand-purple
 * background when `has-initials` is set (or when no image is available).
 *
 * Portrait images live in Assets/Portraits/ (Type=1.png … Type=20.png).
 * Use the `random-portrait` + `portrait-base` attributes to auto-select one
 * per instance without writing JS on the consuming page. Pass the path
 * relative to the consuming HTML file, e.g. portrait-base="../Assets/Portraits/".
 *
 * No ES module imports or external dependencies. Load with a plain
 * <script src="ads-spec-avatar.js"></script> tag.
 *
 * ── Attributes ────────────────────────────────────────────────────────────
 *   src             {string}                        Image URL. When set and
 *                                                   has-initials is absent, the
 *                                                   avatar renders a photo.
 *                                                   Overridden by random-portrait.
 *   initials        {string}                        1–2 character fallback label
 *                                                   ("TL"). Default: "?"
 *   size            {"xs"|"sm"|"md"|"lg"|"xl"|"1xl"} Avatar dimensions,
 *                                                   named as in Figma (Size=).
 *                                                   xs=16px / sm=24px / md=32px
 *                                                   (default) / lg=48px /
 *                                                   xl=64px / 1xl=80px.
 *                                                   "xxl" is still accepted as
 *                                                   a legacy alias for "1xl".
 *   alt-text        {string}                        Accessible label for the
 *                                                   avatar image. Defaults to
 *                                                   the initials value.
 *   alt             {string}                        Alias for alt-text (legacy).
 *                                                   alt-text takes priority.
 *   has-initials    {boolean}                       Forces initials display mode
 *                                                   regardless of whether src
 *                                                   is also set. Use for all
 *                                                   initials avatars.
 *   square          {boolean}                       Square shape variant
 *                                                   (Figma Rounded=False).
 *                                                   Corners come from
 *                                                   --avatar-corners, which
 *                                                   aliases --global-corners-square.
 *                                                   Default (absent) = circle.
 *   actionable      {boolean}                       The avatar is clickable on
 *                                                   its own (e.g. opens a profile
 *                                                   menu). Makes it focusable
 *                                                   (tabindex="0", role="button",
 *                                                   Enter/Space click) and turns
 *                                                   on the Hover border and the
 *                                                   Focus state (focus border +
 *                                                   Focus Block ring). Without it
 *                                                   the avatar is display-only:
 *                                                   no hover, no focus. Don't set
 *                                                   it when the avatar sits inside
 *                                                   a <button> or <a> — that
 *                                                   wrapper is the control.
 *   selected        {boolean}                       Selected state of an
 *                                                   actionable avatar: border
 *                                                   color
 *                                                   (--avatar-border-color-selected)
 *                                                   and aria-current="true".
 *                                                   Ignored without actionable —
 *                                                   a display-only avatar's
 *                                                   border stays transparent.
 *   random-portrait {boolean}                       Picks one portrait at random
 *                                                   from Assets/Portraits/ on
 *                                                   first connect. Stable for
 *                                                   the element's lifetime.
 *   portrait-base   {string}                        Directory path for portraits.
 *                                                   Must end with "/". Relative
 *                                                   to the consuming page.
 *
 * ── CSS Parts ─────────────────────────────────────────────────────────────
 *   base       Outer wrapper (div.avatar). Carries shape, size, border, bg.
 *   image      <img> element (only when src is set and has-initials absent).
 *   initials   <span> initials text (when has-initials is set or no src).
 *
 * ── Shadow DOM structure ──────────────────────────────────────────────────
 *   <div class="avatar avatar--{size} [avatar--square] [avatar--actionable]
 *               [avatar--selected]" part="base">
 *     <img class="avatar__image" part="image">               ← photo mode
 *     <span class="avatar__initials" part="initials">TL</span> ← initials mode
 *   </div>
 *
 * ── Usage ─────────────────────────────────────────────────────────────────
 *   <script src="ads-spec-avatar.js"></script>
 *
 *   <!-- Initials — circle (default) -->
 *   <ads-avatar has-initials initials="TL" size="md"></ads-avatar>
 *
 *   <!-- Initials — square variant -->
 *   <ads-avatar has-initials initials="TL" size="md" square></ads-avatar>
 *
 *   <!-- Explicit photo -->
 *   <ads-avatar src="path/photo.jpg" alt-text="John Smith" size="lg"></ads-avatar>
 *
 *   <!-- Random portrait -->
 *   <ads-avatar random-portrait portrait-base="../Assets/Portraits/"
 *               alt-text="User profile" size="md"></ads-avatar>
 *
 *   <!-- Actionable — hover border, keyboard focus ring, Enter/Space click -->
 *   <ads-avatar has-initials initials="JS" size="md" actionable></ads-avatar>
 *
 *   <!-- Selected state (e.g., the active user in a list of actionable avatars) -->
 *   <ads-avatar has-initials initials="JS" size="md" actionable selected></ads-avatar>
 */

class AdsAvatar extends HTMLElement {

  // ─── Observed attributes ──────────────────────────────────────────────────

  static get observedAttributes() {
    return [
      'src', 'initials', 'size', 'alt', 'alt-text',
      'random-portrait', 'portrait-base', 'square', 'has-initials', 'selected',
      'actionable',
    ];
  }

  // Total number of portrait files in Assets/Portraits/ (Type=1.png … Type=N.png).
  static get PORTRAIT_COUNT() { return 20; }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });

    // Stores the chosen portrait path — assigned once and never re-rolled so
    // the same face persists across attribute changes and re-renders.
    this._chosenPortrait = null;

    // True when this component (not the page) added tabindex="0" for the
    // actionable state, so it knows it may remove it again.
    this._ownsTabindex = false;

    // Actionable avatars behave like a button: Enter (on keydown) and Space
    // (on keyup, like a native button) fire a click the page can listen for.
    this._onKeydown = this._onKeydown.bind(this);
    this._onKeyup   = this._onKeyup.bind(this);
  }

  // ─── Attribute accessors ──────────────────────────────────────────────────

  get _src() {
    // random-portrait wins over the explicit src attribute.
    if (this._useRandomPortrait) return this._chosenPortrait || '';
    return this.getAttribute('src') || '';
  }

  get _initials() {
    // Limit to 2 uppercase characters for visual consistency.
    return (this.getAttribute('initials') || '?').slice(0, 2).toUpperCase();
  }

  get _size() {
    var s = this.getAttribute('size');
    // "1xl" matches the Figma size name; "xxl" is the legacy spelling of it.
    if (s === 'xxl') return '1xl';
    return ['xs', 'sm', 'md', 'lg', 'xl', '1xl'].includes(s) ? s : 'md';
  }

  // alt-text takes priority; falls back to legacy alt, then to initials.
  get _alt() {
    return this.getAttribute('alt-text') || this.getAttribute('alt') || this._initials;
  }

  get _square()      { return this.hasAttribute('square'); }
  get _selected()    { return this.hasAttribute('selected'); }
  get _actionable()  { return this.hasAttribute('actionable'); }
  get _hasInitials() { return this.hasAttribute('has-initials'); }

  get _useRandomPortrait() { return this.hasAttribute('random-portrait'); }

  get _portraitBase() {
    // Caller supplies the path relative to their HTML file's location.
    return this.getAttribute('portrait-base') || '';
  }

  // ─── Lifecycle ────────────────────────────────────────────────────────────

  connectedCallback() {
    this._assignPortrait();
    this.addEventListener('keydown', this._onKeydown);
    this.addEventListener('keyup',   this._onKeyup);
    this._render();
  }

  disconnectedCallback() {
    this.removeEventListener('keydown', this._onKeydown);
    this.removeEventListener('keyup',   this._onKeyup);
  }

  // ─── Keyboard activation (actionable only) ───────────────────────────────

  _onKeydown(e) {
    if (!this._actionable) return;
    if (e.key === 'Enter') { e.preventDefault(); this.click(); }
    if (e.key === ' ')     { e.preventDefault(); }   // stop the page scrolling; click fires on keyup
  }

  _onKeyup(e) {
    if (this._actionable && e.key === ' ') { e.preventDefault(); this.click(); }
  }

  // ─── Host semantics ──────────────────────────────────────────────────────
  // An actionable avatar is the control itself, so the host carries the
  // button role, the accessible name and the tab stop. A display-only avatar
  // leaves the host alone and the inner div carries role="img".

  _syncHost() {
    if (this._actionable) {
      if (!this.hasAttribute('tabindex')) {
        this.setAttribute('tabindex', '0');
        this._ownsTabindex = true;
      }
      this.setAttribute('role', 'button');
      this.setAttribute('aria-label', this._alt);
      if (this._selected) this.setAttribute('aria-current', 'true');
      else this.removeAttribute('aria-current');
    } else {
      if (this._ownsTabindex) { this.removeAttribute('tabindex'); this._ownsTabindex = false; }
      if (this.getAttribute('role') === 'button') this.removeAttribute('role');
      this.removeAttribute('aria-current');
      // Only remove the label this component set — a page-set label stays.
      if (this.getAttribute('aria-label') === this._lastHostLabel) this.removeAttribute('aria-label');
    }
    this._lastHostLabel = this._actionable ? this._alt : null;
  }

  attributeChangedCallback(name) {
    // If random-portrait is being added programmatically after connect,
    // assign a portrait now (it won't have been assigned in connectedCallback).
    if (name === 'random-portrait') this._assignPortrait();
    if (this.isConnected) this._render();
  }

  // ─── Portrait assignment ─────────────────────────────────────────────────

  _assignPortrait() {
    // Only assign once — stable portrait for the element's lifetime.
    if (!this._useRandomPortrait || this._chosenPortrait) return;

    var n = Math.floor(Math.random() * AdsAvatar.PORTRAIT_COUNT) + 1;
    this._chosenPortrait = this._portraitBase + 'Type=' + n + '.png';
  }

  // ─── Rendering ───────────────────────────────────────────────────────────

  _render() {
    this._syncHost();
    this.shadowRoot.innerHTML = '<style>' + this._css() + '</style>' + this._html();
  }

  _html() {
    var classes = ['avatar', 'avatar--' + this._size];
    if (this._square)     classes.push('avatar--square');
    if (this._actionable) classes.push('avatar--actionable');
    // Selected is an interactive state — only actionable avatars show it.
    if (this._actionable && this._selected) classes.push('avatar--selected');

    // has-initials forces initials mode regardless of whether src is also set.
    var showInitials = this._hasInitials || !this._src;
    var inner = showInitials
      ? '<span class="avatar__initials" part="initials" aria-hidden="true">' +
        this._escape(this._initials) + '</span>'
      : '<img class="avatar__image" part="image" src="' + this._escapeAttr(this._src) +
        '" alt="' + this._escapeAttr(this._alt) + '" draggable="false">';

    // Display-only: the inner div is the image. Actionable: the host is the
    // named button, so the inner div needs no role of its own.
    var a11y = this._actionable
      ? ''
      : ' role="img" aria-label="' + this._escapeAttr(this._alt) + '"';

    return '<div class="' + classes.join(' ') + '" part="base"' + a11y + '>' + inner + '</div>';
  }

  _css() {
    return `
      /* Host — inline-flex so the avatar sits naturally in flow content.
         border-radius + overflow: hidden ensure the outermost shell clips
         correctly. Circle is the default shape (Figma Rounded=True);
         the square variant overrides via :host([square]).                 */
      :host {
        display:        inline-flex;
        flex-shrink:    0;
        vertical-align: middle;
        border-radius:  var(--global-corners-rounded, 999px);
        overflow:       hidden;
      }
      :host([square]) {
        border-radius: var(--avatar-corners, 0px);
      }

      /* Actionable — the host is the control (tabindex="0", role="button"). */
      :host([actionable]) { cursor: pointer; }
      :host([actionable]:focus) { outline: none; }

      /* Focus state — the Figma Focus Block: a 2px white inner band and a
         brand band outside it, plus the soft brand glow. Drawn on the host so
         it follows the circle/square shape; a box-shadow is not clipped by
         the host's own overflow: hidden.                                     */
      :host([actionable]:focus-visible) {
        box-shadow:
          var(--focusblock-glow, 0 0 1px 2px rgba(161, 0, 255, 0.25)),
          0 0 0 var(--focusblock-outline-inner-border, 2px) var(--focusblock-outline-inner-color, #FFFFFF),
          0 0 0 var(--focusblock-outline-outer-spread, 4px) var(--focusblock-outline-outer-color-brand, #A100FF);
      }

      /* ── Avatar container ──────────────────────────────────────────────── */
      .avatar {
        display:         flex;
        align-items:     center;
        justify-content: center;
        border-radius:   var(--global-corners-rounded, 999px);
        overflow:        hidden;
        flex-shrink:     0;
        box-sizing:      border-box;
        position:        relative;   /* anchors the ::after border overlay */

        background: var(--avatar-background-brand-rested, #460073);
        color:      var(--avatar-text-color, #FFFFFF);
      }

      /* Border — drawn as an overlay on top of the photo/initials, like
         Figma's inside stroke on the mask. A real CSS border would inset the
         photo and let the purple background show through a "transparent"
         border as a dark ring. The overlay fills the whole avatar, so a
         transparent border shows nothing and states never shift layout.
         Width comes from the size class via --_avatar-border-width.          */
      .avatar::after {
        content:        '';
        position:       absolute;
        inset:          0;
        border-radius:  inherit;
        box-sizing:     border-box;
        border:         var(--_avatar-border-width, 2px) solid var(--avatar-border-color-rested, transparent);
        pointer-events: none;
        transition:     border-color var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0.85, 0, 0, 1));
      }

      /* ── Sizes — width and height read separate tokens, as in Figma
         (Avatar/Width/* and Avatar/Height/*). Figma's variables call the
         1XL step "XXL", so the 1xl size reads the -xxl tokens.            */
      .avatar--xs  { width: var(--avatar-width-xs, 16px);  height: var(--avatar-height-xs, 16px);  --_avatar-border-width: var(--avatar-border-width-xs, 1px); }
      .avatar--sm  { width: var(--avatar-width-sm, 24px);  height: var(--avatar-height-sm, 24px);  --_avatar-border-width: var(--avatar-border-width-sm, 1px); }
      .avatar--md  { width: var(--avatar-width-md, 32px);  height: var(--avatar-height-md, 32px);  --_avatar-border-width: var(--avatar-border-width-md, 2px); }
      .avatar--lg  { width: var(--avatar-width-lg, 48px);  height: var(--avatar-height-lg, 48px);  --_avatar-border-width: var(--avatar-border-width-lg, 2px); }
      .avatar--xl  { width: var(--avatar-width-xl, 64px);  height: var(--avatar-height-xl, 64px);  --_avatar-border-width: var(--avatar-border-width-xl, 4px); }
      .avatar--1xl { width: var(--avatar-width-xxl, 80px); height: var(--avatar-height-xxl, 80px); --_avatar-border-width: var(--avatar-border-width-xxl, 4px); }

      /* ── Square shape (Figma Rounded=False) — --avatar-corners aliases
         --global-corners-square.                                          */
      .avatar--square { border-radius: var(--avatar-corners, 0px); }

      /* ── States (Figma State=Hover / Focus / Selected) ─────────────────────
         All three apply only to actionable avatars; a display-only avatar's
         border is always transparent (--avatar-border-color-rested).
         Selected keeps its own border colour through hover and focus — the
         focus ring still shows.                                              */
      .avatar--actionable:not(.avatar--selected):hover::after {
        border-color: var(--avatar-border-color-hover, #A100FF);
      }
      :host(:focus-visible) .avatar--actionable:not(.avatar--selected)::after {
        border-color: var(--avatar-border-color-focus, #A100FF);
      }
      .avatar--selected::after {
        border-color: var(--avatar-border-color-selected, #7500C0);
      }

      /* ── Photo ─────────────────────────────────────────────────────────── */
      .avatar__image {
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
      .avatar--square .avatar__image { border-radius: var(--avatar-corners, 0px); }

      /* ── Initials — Semibold (600), matching Figma Avatar/Text/Font-weight ── */
      .avatar__initials {
        font-family:    var(--font-brand, 'Graphik', Arial, sans-serif);
        font-weight:    var(--avatar-text-font-weight, 600);
        line-height:    1;
        user-select:    none;
        pointer-events: none;
      }

      /* Scale initials text per size (Avatar/Text/Size/*).                 */
      .avatar--xs  .avatar__initials { font-size: var(--avatar-text-size-xs, 4px); }
      .avatar--sm  .avatar__initials { font-size: var(--avatar-text-size-sm, 8px); }
      .avatar--md  .avatar__initials { font-size: var(--avatar-text-size-md, 12px); }
      .avatar--lg  .avatar__initials { font-size: var(--avatar-text-size-lg, 16px); }
      .avatar--xl  .avatar__initials { font-size: var(--avatar-text-size-xl, 20px); }
      .avatar--1xl .avatar__initials { font-size: var(--avatar-text-size-1xl, 24px); }
    `;
  }

  // ─── Utilities ───────────────────────────────────────────────────────────

  _escape(str) {
    return String(str)
      .replace(/&/g,  '&amp;')
      .replace(/</g,  '&lt;')
      .replace(/>/g,  '&gt;')
      .replace(/"/g,  '&quot;');
  }

  _escapeAttr(str) {
    return String(str).replace(/"/g, '&quot;');
  }
}

customElements.define('ads-avatar', AdsAvatar);
