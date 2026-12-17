/**
 * ADS Navbar Link — <ads-navbar-link>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * Native Custom Element implementing the ADS Header Top Nav Link spec.
 * A single navigation item for use inside a top-level header bar.
 * Supports plain links and dropdown triggers, all three surface modes,
 * and a medium-motion left-to-right accent bar reveal on hover.
 *
 * No ES module imports or external dependencies. Load with a plain
 * <script src="ads-spec-navbar-link.js"></script> tag.
 *
 * ── Animation ──────────────────────────────────────────────────────────────
 * The 2px brand-purple accent bar lives at the bottom of the link and
 * uses transform: scaleX(0 → 1) with transform-origin: left center.
 * Duration: --duration-moderate (300ms). Easing: --easing-moderate
 * (cubic-bezier(0, 0, 0.58, 1)). Active state skips the transition — the
 * bar is always fully visible on page load.
 *
 * ── Properties / Attributes ────────────────────────────────────────────────
 *   type      {"text" | "icon"}  Default: "text".
 *             text — the label is visible (optionally with a leading icon).
 *             icon — icon-only: a 48×48 link showing just the icon. The label
 *             is not drawn; it becomes the accessible name (aria-label) and
 *             a cursor-follow tooltip shown on hover. An icon dropdown shows
 *             no dropdown arrow — it stays a 48×48 square; the trigger is
 *             still announced via aria-haspopup / aria-expanded. In the stacked (mobile)
 *             layout an icon link shows its label next to the icon, because
 *             a drawer row of bare icons can't be scanned.
 *
 *   label     {string}   Nav link text (visible for type="text"; tooltip and
 *             aria-label for type="icon"). Default: "Nav link"
 *
 *   dropdown  {boolean}  When present, renders a chevron icon and behaves
 *             as a dropdown trigger (toggles aria-expanded, emits
 *             ads-navlink-toggle, rotates chevron). No href navigation.
 *
 *   inverse   {boolean}  White text variant — for use on dark, brand, or
 *             gradient header backgrounds. Accent bar remains brand purple.
 *
 *   active    {boolean}  Marks this link as the current page. Shows the
 *             accent bar permanently (no animation). Sets aria-current="page".
 *
 *   open      {boolean}  Reflects the open state of an associated dropdown.
 *             Can be set externally. Rotates the chevron.
 *
 *   icon      {string}   When present, renders the icon — before the label
 *             (text type) or on its own (type="icon"). 20px Material Sharp.
 *             The value names the glyph: "home" (default — also used for an
 *             empty or unknown value), "search", "notifications", "settings"
 *             or "apps" (the 3×3 grid menu icon used in the site header).
 *             type="icon" with no icon attribute shows "home".
 *   stacked   {boolean}  Mobile / stacked layout: the link fills the row's
 *             width, the label is left-aligned, a dropdown chevron is pushed
 *             to the right edge, and the accent bar runs down the LEFT edge
 *             (Figma _Base/Link Accent Direction=Left) instead of the bottom.
 *             <ads-nav-top layout="stacked" | "auto"> sets this on its links
 *             automatically; set it by hand only on a standalone link.
 *
 * ── Events ─────────────────────────────────────────────────────────────────
 *   ads-navlink-toggle   Fired when a dropdown nav link is clicked.
 *                        detail: { open: boolean, label: string }
 *                        bubbles: true, composed: true
 *
 * ── CSS Parts ──────────────────────────────────────────────────────────────
 *   base     The inner <button> element. Target with
 *            ads-navbar-link::part(base) { } for one-off overrides.
 *
 * ── Slots ──────────────────────────────────────────────────────────────────
 *   (none) — label text is set via the label attribute.
 *
 * ── Shadow DOM structure ───────────────────────────────────────────────────
 *   <button class="nav-link [--icon-only] [--inverse] [--active] [--dropdown] [--open] [--stacked]"
 *           part="base"
 *           [aria-label="…"]   <!-- type="icon" only -->
 *           [aria-current="page"]
 *           [aria-haspopup="menu" aria-expanded="true|false"]>
 *     <svg class="nav-link__icon">  <!-- when icon is set or type="icon" -->
 *     <span class="nav-link__label">Nav link</span>  <!-- not for type="icon" (unless stacked) -->
 *     <svg class="nav-link__chevron"> <!-- only when dropdown, never for icon-only -->
 *     <span class="nav-link__accent" aria-hidden="true"></span>
 *   </button>
 *   <span class="nav-link__tooltip" aria-hidden="true">Nav link</span>  <!-- type="icon" only -->
 *
 * ── Usage ──────────────────────────────────────────────────────────────────
 *   <script src="ads-spec-navbar-link.js"></script>
 *
 *   <!-- Plain link (light surface) -->
 *   <ads-navbar-link label="Overview"></ads-navbar-link>
 *
 *   <!-- Active / current page -->
 *   <ads-navbar-link label="Overview" active></ads-navbar-link>
 *
 *   <!-- Icon-only (label becomes tooltip + aria-label) -->
 *   <ads-navbar-link type="icon" label="Home"></ads-navbar-link>
 *   <ads-navbar-link type="icon" icon="search" label="Search"></ads-navbar-link>
 *
 *   <!-- Dropdown trigger -->
 *   <ads-navbar-link label="Services" dropdown></ads-navbar-link>
 *
 *   <!-- Inverse — for dark or brand-gradient headers -->
 *   <ads-navbar-link label="Overview" inverse></ads-navbar-link>
 *   <ads-navbar-link label="Services" inverse dropdown></ads-navbar-link>
 *
 *   <!-- Listen for dropdown toggle -->
 *   <ads-navbar-link label="Services" dropdown id="svc-link"></ads-navbar-link>
 *   <script>
 *     document.getElementById('svc-link').addEventListener('ads-navlink-toggle', (e) => {
 *       console.log('open:', e.detail.open);
 *     });
 *   </script>
 */

/* ── Theme resolution ───────────────────────────────────────────────────────
   Shared snippet — identical in every component that styles itself per theme.
   :host-context([data-theme="dark"]) matches ANY dark ancestor, so a light area
   inside a dark page (a demo pinned to Light on a dark hub) would still get dark
   styling. Instead each component sets data-ads-theme="light|dark" on itself from
   its nearest data-theme — itself, then its ancestors (through shadow roots), then
   <html> — and styles :host([data-ads-theme="dark"]). One observer keeps every
   watching component current when any data-theme changes. */
if (!window.adsTheme) {
  const watched = new Set();
  const resolve = (el) => {
    for (let n = el; n; ) {
      if (n.nodeType === 1 && n.hasAttribute('data-theme')) return n.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const root = n.parentElement ? null : n.getRootNode();
      n = n.parentElement || (root && root.host) || null;
    }
    return 'light';
  };
  const apply = (el) => { const t = resolve(el); if (el.getAttribute('data-ads-theme') !== t) el.setAttribute('data-ads-theme', t); };
  let queued = false;
  new MutationObserver(() => {
    if (queued) return;
    queued = true;
    queueMicrotask(() => { queued = false; watched.forEach(apply); });
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'], subtree: true });
  window.adsTheme = {
    resolve,
    watch(el)   { watched.add(el); apply(el); },
    unwatch(el) { watched.delete(el); },
  };
}

class AdsNavbarLink extends HTMLElement {

  // ─── Icon glyphs ──────────────────────────────────────────────────────────
  // Material Sharp paths (24px viewBox) selectable with the icon attribute.
  // "home" is the default. "apps" is the 3×3 grid menu icon from the site
  // header (site-nav.js). Kept on the class so the script adds no globals.
  static get ICONS() {
    return AdsNavbarLink._icons || (AdsNavbarLink._icons = {
      home:          'M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z',                      // action/home
      search:        'M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z', // action/search
      notifications: 'M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V2.5h-3v2.18C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z', // social/notifications
      settings:      'M19.44 12.99l-.01.02c.04-.33.08-.67.08-1.01 0-.34-.03-.66-.07-.99l.01.02 2.44-1.92-2.43-4.22-2.87 1.16.01.01c-.52-.4-1.09-.74-1.71-1h.01L14.44 2H9.57l-.44 3.07h.01c-.62.26-1.19.6-1.71 1l.01-.01-2.88-1.17-2.44 4.22 2.44 1.92.01-.02c-.04.33-.07.65-.07.99 0 .34.03.68.08 1.01l-.01-.02-2.1 1.65-.33.26 2.43 4.2 2.88-1.15-.02-.04c.53.41 1.1.75 1.73 1.01h-.03L9.58 22h4.85s.03-.18.06-.42l.38-2.65h-.01c.62-.26 1.2-.6 1.73-1.01l-.02.04 2.88 1.15 2.43-4.2s-.14-.12-.33-.26l-2.11-1.66zM12 15.5c-1.93 0-3.5-1.57-3.5-3.5s1.57-3.5 3.5-3.5 3.5 1.57 3.5 3.5-1.57 3.5-3.5 3.5z', // action/settings
      apps:          'M6 20C5.45 20 4.98 19.8 4.59 19.41C4.2 19.02 4 18.55 4 18C4 17.45 4.2 16.98 4.59 16.59C4.98 16.2 5.45 16 6 16C6.55 16 7.02 16.2 7.41 16.59C7.8 16.98 8 17.45 8 18C8 18.55 7.8 19.02 7.41 19.41C7.02 19.8 6.55 20 6 20ZM12 20C11.45 20 10.98 19.8 10.59 19.41C10.2 19.02 10 18.55 10 18C10 17.45 10.2 16.98 10.59 16.59C10.98 16.2 11.45 16 12 16C12.55 16 13.02 16.2 13.41 16.59C13.8 16.98 14 17.45 14 18C14 18.55 13.8 19.02 13.41 19.41C13.02 19.8 12.55 20 12 20ZM18 20C17.45 20 16.98 19.8 16.59 19.41C16.2 19.02 16 18.55 16 18C16 17.45 16.2 16.98 16.59 16.59C16.98 16.2 17.45 16 18 16C18.55 16 19.02 16.2 19.41 16.59C19.8 16.98 20 17.45 20 18C20 18.55 19.8 19.02 19.41 19.41C19.02 19.8 18.55 20 18 20ZM6 14C5.45 14 4.98 13.8 4.59 13.41C4.2 13.02 4 12.55 4 12C4 11.45 4.2 10.98 4.59 10.59C4.98 10.2 5.45 10 6 10C6.55 10 7.02 10.2 7.41 10.59C7.8 10.98 8 11.45 8 12C8 12.55 7.8 13.02 7.41 13.41C7.02 13.8 6.55 14 6 14ZM12 14C11.45 14 10.98 13.8 10.59 13.41C10.2 13.02 10 12.55 10 12C10 11.45 10.2 10.98 10.59 10.59C10.98 10.2 11.45 10 12 10C12.55 10 13.02 10.2 13.41 10.59C13.8 10.98 14 11.45 14 12C14 12.55 13.8 13.02 13.41 13.41C13.02 13.8 12.55 14 12 14ZM18 14C17.45 14 16.98 13.8 16.59 13.41C16.2 13.02 16 12.55 16 12C16 11.45 16.2 10.98 16.59 10.59C16.98 10.2 17.45 10 18 10C18.55 10 19.02 10.2 19.41 10.59C19.8 10.98 20 11.45 20 12C20 12.55 19.8 13.02 19.41 13.41C19.02 13.8 18.55 14 18 14ZM6 8C5.45 8 4.98 7.8 4.59 7.41C4.2 7.02 4 6.55 4 6C4 5.45 4.2 4.98 4.59 4.59C4.98 4.2 5.45 4 6 4C6.55 4 7.02 4.2 7.41 4.59C7.8 4.98 8 5.45 8 6C8 6.55 7.8 7.02 7.41 7.41C7.02 7.8 6.55 8 6 8ZM12 8C11.45 8 10.98 7.8 10.59 7.41C10.2 7.02 10 6.55 10 6C10 5.45 10.2 4.98 10.59 4.59C10.98 4.2 11.45 4 12 4C12.55 4 13.02 4.2 13.41 4.59C13.8 4.98 14 5.45 14 6C14 6.55 13.8 7.02 13.41 7.41C13.02 7.8 12.55 8 12 8ZM18 8C17.45 8 16.98 7.8 16.59 7.41C16.2 7.02 16 6.55 16 6C16 5.45 16.2 4.98 16.59 4.59C16.98 4.2 17.45 4 18 4C18.55 4 19.02 4.2 19.41 4.59C19.8 4.98 20 5.45 20 6C20 6.55 19.8 7.02 19.41 7.41C19.02 7.8 18.55 8 18 8Z', // navigation/apps (site header menu icon)
    });
  }

  // ─── Observed attributes ──────────────────────────────────────────────────

  static get observedAttributes() {
    return ['type', 'label', 'dropdown', 'inverse', 'active', 'open', 'icon', 'stacked'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    // Bind click handler so it can be cleanly added and removed across re-renders.
    this._handleClick = this._handleClick.bind(this);
    // Tooltip handlers (type="icon"), bound once for the same reason.
    this._showTip = this._showTip.bind(this);
    this._moveTip = this._moveTip.bind(this);
    this._hideTip = this._hideTip.bind(this);
  }

  // ─── Attribute accessors ──────────────────────────────────────────────────

  /** @returns {"text"|"icon"} Link type — unknown values fall back to "text". */
  get type()     { return this.getAttribute('type') === 'icon' ? 'icon' : 'text'; }

  get label()    { return this.getAttribute('label') || 'Nav link'; }
  get dropdown() { return this.hasAttribute('dropdown'); }
  get inverse()  { return this.hasAttribute('inverse'); }
  get active()   { return this.hasAttribute('active'); }

  get open()     { return this.hasAttribute('open'); }
  set open(val)  { val ? this.setAttribute('open', '') : this.removeAttribute('open'); }

  /** @returns {boolean} True when the icon is drawn — a leading icon, or the icon-only type. */
  get icon()     { return this.hasAttribute('icon') || this.type === 'icon'; }

  /** @returns {string} Glyph name from the icon attribute; unknown or empty → "home". */
  get iconName() {
    const name = this.getAttribute('icon');
    return Object.prototype.hasOwnProperty.call(AdsNavbarLink.ICONS, name) ? name : 'home';
  }

  /** @returns {boolean} True when only the icon is visible (icon type, not stacked). */
  get iconOnly() { return this.type === 'icon' && !this.stacked; }

  /** @returns {boolean} True in the stacked (mobile) layout. */
  get stacked()  { return this.hasAttribute('stacked'); }

  // ─── Lifecycle ────────────────────────────────────────────────────────────

  connectedCallback() {
    if (window.adsTheme) window.adsTheme.watch(this); this._render(); }

  attributeChangedCallback() {
    if (this.isConnected) this._render();
  }

  disconnectedCallback() {
    if (window.adsTheme) window.adsTheme.unwatch(this);
    // Clean up listeners to prevent memory leaks.
    this._unwire();
  }

  // ─── Event handling ───────────────────────────────────────────────────────

  _handleClick() {
    if (!this.dropdown) return;
    const newOpen = !this.open;
    this.open = newOpen;
    // Notify consumers so they can show/hide associated dropdown content.
    this.dispatchEvent(new CustomEvent('ads-navlink-toggle', {
      bubbles: true,
      composed: true,
      detail: { open: newOpen, label: this.label }
    }));
  }

  // ─── Tooltip (type="icon") ──────────────────────────────────────────────
  // Icon-only links have no visible text, so the label shows in a tooltip
  // that follows the cursor — the ads-tooltip formula: centred 16px above
  // the cursor, kept 8px inside the viewport. position:fixed lets it escape
  // the header bar's overflow and stacking context.

  _showTip(e) {
    const tip = this.shadowRoot.querySelector('.nav-link__tooltip');
    if (!tip) return;
    this._moveTip(e);
    tip.classList.add('nav-link__tooltip--visible');
  }

  _moveTip(e) {
    const tip = this.shadowRoot.querySelector('.nav-link__tooltip');
    if (!tip) return;
    const GAP = 16;    // cursor tip → nearest tooltip edge
    const GUARD = 8;   // minimum distance from the viewport edges
    const w = tip.offsetWidth;
    const h = tip.offsetHeight;
    const x = Math.max(GUARD, Math.min(e.clientX - w / 2, window.innerWidth - w - GUARD));
    const y = Math.max(GUARD, Math.min(e.clientY - h - GAP, window.innerHeight - h - GUARD));
    tip.style.left = x + 'px';
    tip.style.top  = y + 'px';
  }

  _hideTip() {
    const tip = this.shadowRoot.querySelector('.nav-link__tooltip');
    if (tip) tip.classList.remove('nav-link__tooltip--visible');
  }

  // ─── Rendering ───────────────────────────────────────────────────────────

  /** Removes the listeners from the current button (before a re-render or on disconnect). */
  _unwire() {
    const btn = this.shadowRoot.querySelector('.nav-link');
    if (!btn) return;
    btn.removeEventListener('click', this._handleClick);
    btn.removeEventListener('mouseenter', this._showTip);
    btn.removeEventListener('mousemove', this._moveTip);
    btn.removeEventListener('mouseleave', this._hideTip);
    btn.removeEventListener('mousedown', this._hideTip);
  }

  _render() {
    // Remove stale listeners before clobbering the shadow DOM.
    this._unwire();

    this.shadowRoot.innerHTML = '<style>' + this._css() + '</style>' + this._html();

    // Attach listeners to the freshly-rendered button.
    const btn = this.shadowRoot.querySelector('.nav-link');
    if (!btn) return;
    btn.addEventListener('click', this._handleClick);
    if (this.iconOnly) {
      btn.addEventListener('mouseenter', this._showTip);
      btn.addEventListener('mousemove', this._moveTip);
      btn.addEventListener('mouseleave', this._hideTip);
      btn.addEventListener('mousedown', this._hideTip); // hide once clicked
    }
  }

  _html() {
    const classes = [
      'nav-link',
      this.iconOnly  ? 'nav-link--icon-only' : '',
      this.inverse   ? 'nav-link--inverse'  : '',
      this.active    ? 'nav-link--active'   : '',
      this.dropdown  ? 'nav-link--dropdown' : '',
      this.open      ? 'nav-link--open'     : '',
      this.stacked   ? 'nav-link--stacked'  : '',
    ].filter(Boolean).join(' ');

    // Dropdown triggers use aria-haspopup + aria-expanded instead of aria-current.
    const ariaAttrs = this.dropdown
      ? `aria-haspopup="menu" aria-expanded="${this.open}"`
      : this.active ? 'aria-current="page"' : '';
    // Icon-only links have no visible text — the label is the accessible name.
    const nameAttr = this.iconOnly ? `aria-label="${this._escape(this.label)}"` : '';

    // Dropdown icon — only rendered for dropdown triggers. Material Sharp
    // arrow_drop_down (the Figma Nav Link uses Material/Dropdown Arrow), 20px
    // per the icon rule for MD rows, fill="currentColor" so it follows the
    // label colour (incl. inverse).
    // Icon-only dropdowns skip it: the square icon button stays 48×48, and
    // aria-haspopup / aria-expanded still mark it as a menu trigger.
    const chevron = (this.dropdown && !this.iconOnly) ? `
      <svg class="nav-link__chevron" width="20" height="20" viewBox="0 0 24 24"
           fill="currentColor" aria-hidden="true">
        <path d="M7 10l5 5 5-5z"/>
      </svg>
    ` : '';

    // Icon — 20px Material Sharp glyph named by the icon attribute (home by
    // default). Leading for text links, the only content for icon links.
    const icon = this.icon ? `
      <svg class="nav-link__icon" width="20" height="20" viewBox="0 0 24 24"
           fill="currentColor" aria-hidden="true">
        <path d="${AdsNavbarLink.ICONS[this.iconName]}"/>
      </svg>
    ` : '';

    // Visible label — omitted for icon-only links, which show it as a tooltip
    // instead (a sibling of the button, so the button's overflow can't clip it).
    const label = this.iconOnly ? '' : `
        <span class="nav-link__label">${this._escape(this.label)}</span>`;
    const tooltip = this.iconOnly ? `
      <span class="nav-link__tooltip" aria-hidden="true">${this._escape(this.label)}</span>` : '';

    return `
      <button class="${classes}" part="base" type="button" ${nameAttr} ${ariaAttrs}>
        ${icon}${label}
        ${chevron}
        <span class="nav-link__accent" aria-hidden="true"></span>
      </button>${tooltip}
    `;
  }

  _css() {
    // NOTE: no backtick characters are permitted inside this string —
    // a stray backtick would terminate the template literal in the caller.
    return `

      /* Host renders as inline-flex so adjacent nav links sit on one row. */
      :host {
        display: inline-flex;
        vertical-align: middle;
      }

      /* ── Base nav link ───────────────────────────────────────────────────────
         Always transparent background — the accent bar carries all visual state.
         16px Regular matches ADS "Component/navigation/link" typography spec.
         overflow: hidden clips the accent bar animation to the link's bounds. */
      .nav-link {
        display:         inline-flex;
        align-items:     center;
        justify-content: center;
        gap:             8px; /* --Header/Nav-link/Gap */
        min-width:       80px;
        height:          48px; /* --Header/Nav-link/Height */
        padding:         16px 8px; /* top/bottom=16px, left/right=8px */
        box-sizing:      border-box;
        position:        relative;
        overflow:        hidden; /* clips the scaleX accent bar animation */

        font-family:     var(--font-brand, 'Graphik', Arial, sans-serif);
        font-size:       16px; /* --typography/body/size/md */
        font-weight:     400;  /* Regular — nav links are never bold */
        line-height:     24px;
        letter-spacing:  0;
        white-space:     nowrap;
        text-align:      center;

        color:           var(--color-neutral-500, #202020); /* near-black on light */
        background:      transparent;
        border:          none;
        border-radius:   0; /* ADS: squares not circles */

        cursor:             pointer;
        appearance:         none;
        -webkit-appearance: none;

        /* Fast colour transition — accent bar uses its own separate transition. */
        transition: color var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0.85, 0, 0, 1));
        outline: none;
      }

      /* ── Inverse mode — white text on dark/brand/gradient surfaces ────────── */
      .nav-link--inverse {
        color: var(--color-white, #FFFFFF);
      }

      /* Automatically apply inverse styling when a dark-theme ancestor is present. */
      :host([data-ads-theme="dark"]) .nav-link {
        color: var(--color-white, #FFFFFF);
      }

      /* ── Hover — accent bar animates in, text stays the same colour ──────── */
      .nav-link:hover {
        color: var(--color-neutral-500, #202020);
      }
      .nav-link--inverse:hover,
      :host([data-ads-theme="dark"]) .nav-link:hover {
        color: var(--color-white, #FFFFFF);
      }
      /* Show the accent bar on hover (scaleX handled by .nav-link__accent rule). */
      .nav-link:hover .nav-link__accent {
        transform: scaleX(1);
      }

      /* ── Active (selected / current page) ────────────────────────────────── */
      .nav-link--active {
        color: var(--color-neutral-500, #202020);
      }
      .nav-link--inverse.nav-link--active,
      :host([data-ads-theme="dark"]) .nav-link.nav-link--active {
        color: var(--color-white, #FFFFFF);
      }

      /* ── Focus ring ──────────────────────────────────────────────────────── */
      .nav-link:focus-visible {
        outline:        2px solid var(--color-brand-300, #A100FF);
        outline-offset: 2px;
      }
      .nav-link--inverse:focus-visible,
      :host([data-ads-theme="dark"]) .nav-link:focus-visible {
        /* White focus ring on dark/brand surfaces for sufficient contrast. */
        outline-color: var(--color-white, #FFFFFF);
      }
      /* Show accent bar when focused via keyboard. */
      .nav-link:focus-visible .nav-link__accent {
        transform: scaleX(1);
      }

      /* ── Leading icon — sits before the label when icon attribute is set ────── */
      .nav-link__icon {
        flex-shrink: 0;
        display:     block;
      }

      /* ── Icon-only type — a 48×48 square (same height as a text link) ──────
         14px padding centres the 20px icon. Icon-only dropdowns render no
         chevron, so they stay square too. */
      .nav-link--icon-only {
        min-width: 48px;
        padding:   14px;
      }

      /* ── Tooltip (icon-only) — cursor-follow, positioned by JS ────────────
         Same bubble as ads-tooltip (its --tooltip-* tokens, body SM type).
         Off-screen and hidden until the pointer enters the link. */
      .nav-link__tooltip {
        position:       fixed;
        left:           -9999px;
        top:            -9999px;
        z-index:        var(--z-tooltip, 700);
        padding:        var(--space-2, 8px) var(--space-3, 12px);
        white-space:    nowrap;
        pointer-events: none;
        background:     var(--tooltip-background, #FFFFFF);
        border:         var(--border-xs, 1px) solid var(--tooltip-border, #CFCFCF);
        border-radius:  var(--tooltip-corners, 0px);
        box-shadow:     var(--shadow-md, none);
        color:          var(--tooltip-text-body, #808080);
        font-family:    var(--font-brand, 'Graphik', Arial, sans-serif);
        font-size:      var(--typeramp-body-sm-font-size, 14px);
        line-height:    var(--typeramp-body-sm-line-height, 22px);
        visibility:     hidden;
      }
      .nav-link__tooltip--visible { visibility: visible; }

      /* ── Label — extra 4px horizontal inner padding per ADS token ─────────── */
      .nav-link__label {
        padding: 0 4px; /* --Header/Nav-link/Label/Padding/Left and /Right */
        display: block;
      }

      /* ── Dropdown chevron ─────────────────────────────────────────────────── */
      .nav-link__chevron {
        flex-shrink: 0;
        /* Rotate from ▼ to ▲ when the dropdown opens. Medium motion. */
        transition: transform var(--duration-moderate, 300ms) var(--easing-moderate, cubic-bezier(0.85, 0, 0, 1));
      }
      .nav-link--open .nav-link__chevron {
        transform: rotate(180deg);
      }

      /* ── Accent bar — the left-to-right reveal on hover ──────────────────────
         scaleX(0) = hidden at left edge.  scaleX(1) = full width.
         transform-origin: left center drives the left-to-right direction.
         Medium motion (300ms) matches component state transitions per ADS spec.
         Active state skips the transition so the bar is already visible on load. */
      .nav-link__accent {
        position:         absolute;
        bottom:           0;
        left:             0;
        right:            0;
        height:           2px; /* --Header/Nav-link/Accent/Height */
        background:       var(--color-brand-300, #A100FF);
        transform:        scaleX(0);
        transform-origin: left center;
        transition:       transform var(--duration-moderate, 300ms) var(--easing-moderate, cubic-bezier(0.85, 0, 0, 1));
        pointer-events:   none;
      }

      /* Active state — accent bar is permanently visible; transition disabled
         so it does not animate in on page load or DOM insertion. */
      .nav-link--active .nav-link__accent {
        transform:  scaleX(1);
        transition: none;
      }

      /* ── Stacked (mobile) layout ─────────────────────────────────────────────
         One link per row: full width, label left-aligned, dropdown icon pushed
         to the right edge. The accent bar moves to the LEFT edge (Figma
         _Base/Link Accent Direction=Left) and reveals top-to-bottom, because a
         full-width bottom bar would read as a row divider. */
      :host([stacked]) {
        display: flex;
        width:   100%;
      }
      .nav-link--stacked {
        display:         flex;
        width:           100%;
        min-width:       0;
        justify-content: flex-start;
        text-align:      left;
      }
      .nav-link--stacked .nav-link__chevron {
        margin-left: auto; /* right-aligned dropdown icon */
      }
      .nav-link--stacked .nav-link__accent {
        top:              0;
        bottom:           0;
        right:            auto;
        width:            2px;
        height:           auto;
        transform:        scaleY(0);
        transform-origin: center top;
      }
      .nav-link--stacked:hover .nav-link__accent,
      .nav-link--stacked:focus-visible .nav-link__accent,
      .nav-link--stacked.nav-link--active .nav-link__accent {
        transform: scaleY(1);
      }
    `;
  }

  /** HTML-escapes attribute values to prevent injection via label text. */
  _escape(str) {
    return String(str)
      .replace(/&/g,  '&amp;')
      .replace(/</g,  '&lt;')
      .replace(/>/g,  '&gt;')
      .replace(/"/g,  '&quot;');
  }
}

customElements.define('ads-navbar-link', AdsNavbarLink);
