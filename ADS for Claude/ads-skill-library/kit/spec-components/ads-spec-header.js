/**
 * ADS Header — <ads-header>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * Top-level application header bar implementing the ADS Header spec.
 * Composes four sub-components:
 *   - ads-product-lockup  (left: Accenture mark + divider + app name)
 *   - ads-navbar-link     (slotted nav links in the center-right cluster)
 *   - ads-header-icon     (icon buttons in the right action cluster — search is built-in)
 *   - ads-avatar          (slotted avatar at the far right of the action cluster)
 *
 * The header automatically propagates the correct `inverse` attribute to all
 * slotted ads-navbar-link and ads-header-icon children when variant is "dark"
 * or "inverse", so consumers only need to set the header's variant — not each
 * child individually.
 *
 * On screens narrower than 1024px, the desktop nav and action cluster are hidden
 * and a "Menu" hamburger trigger is shown instead. Clicking it toggles the nav
 * links into a vertical drawer below the header bar. A slotted <ads-nav-top>
 * is switched to layout="stacked" while the drawer is open (its previous
 * layout is restored on close), so the links stack full-width with left-aligned
 * labels and right-aligned dropdown icons.
 *
 * No ES module imports or external dependencies. Load with plain <script> tags.
 * Ensure sub-component scripts are loaded before ads-spec-header.js.
 *
 * ── Attributes ────────────────────────────────────────────────────────────
 *   nav-drawer     boolean (presence)                 default: absent
 *                  When present, renders a hamburger Menu button at the far
 *                  left of the header bar — before the product lockup. Clicking
 *                  it fires the ads-header-nav-drawer event so the consuming
 *                  page can open a left-side <ads-drawer>. The button is always
 *                  visible at all breakpoints; it is independent of the existing
 *                  mobile hamburger (which toggles an inline nav drop-down).
 *
 *   nav-drawer-position  "start" | "end"             default: "start"
 *                  Where the nav-drawer Menu button sits. start = far left,
 *                  before the lockup. end = far right, after the actions
 *                  cluster (pushed right with margin-left: auto) — e.g. on
 *                  compact screens where the actions cluster is hidden.
 *
 *   search-position  "center" | "right"                default: "center"
 *                  Controls where the search bar appears when search-bar is set.
 *                  center  Search bar replaces the nav cluster in the middle column
 *                          (fluid width). Nav slot and hamburger are hidden.
 *                  right   Search bar (280px, container border) is placed inside
 *                          the right actions cluster. Nav links remain visible.
 *                          The mobile hamburger is still rendered so nav is
 *                          accessible at tablet/mobile breakpoints.
 *
 *   variant        "light" | "dark" | "inverse"      default: "light"
 *                  Controls background, text color, and product-lockup mode.
 *                  Also forwarded to <ads-search> as its variant when search-bar
 *                  is active, so dark/inverse surfaces get matching search styling.
 *
 *                  light   — white bg, dark text. Standard app header.
 *                  dark    — transparent bg on a dark wrapper, white text.
 *                  inverse — transparent bg on a brand gradient, white text.
 *
 *   lockup-mode    "default" | "inverse-brand" | "inverse-contrast"   optional
 *                  Overrides the lockup mode that would otherwise be derived
 *                  from variant. Useful when the surface context calls for a
 *                  different mark colour — e.g. variant="inverse" with a dark
 *                  photo background needs inverse-brand (purple mark) rather
 *                  than the default inverse-contrast (white mark).
 *
 *                  Omit to use the automatic mapping:
 *                    light   → default         (dark title, purple mark)
 *                    dark    → inverse-brand   (white title, purple mark)
 *                    inverse → inverse-contrast (white title, white mark)
 *
 *   lockup-logo    "gt" | "wordmark"                 default: "gt"
 *                  Forwarded to the product lockup's logo attribute. "wordmark"
 *                  shows the full "accenture" wordmark instead of the GT mark;
 *                  its colour follows the lockup mode automatically.
 *
 *   height         "sm" | "md" | "lg"                default: "md"
 *                  Sets the header bar height: 56px / 72px / 88px.
 *
 *   layout         "fluid" | "fixed-wide"                   optional
 *                  Lines the content row up with the page's grid type
 *                  (Foundations/Space.html › Choosing a grid type). The
 *                  background always stays full-bleed; only the inner row
 *                  changes. Use the same value on ads-header, ads-subheader
 *                  and ads-footer so all three line up with the page.
 *                  fluid         no cap (--container-fluid-max-width)
 *                  fixed-wide    1280px cap (--container-fixed-wide-max-width)
 *                  On Fixed-narrow pages use fixed-wide — the 640px reading
 *                  column sits centred under the bars.
 *                  With any value, side padding is the page margin
 *                  (--container-fluid-margin → 16 / 24 / 40 / 80px, switching
 *                  at 720 / 1280 / 1920px). The cap includes that padding.
 *                  Omit for the original layout: 1920px cap, 40 / 24 / 16px
 *                  padding. A forced breakpoint still sets its own padding.
 *
 *   product-title  {string}                           default: "Product title"
 *                  The application name shown in the product lockup.
 *
 *   portal-href    {string}                           default: "#"
 *                  Href on the Accenture mark (portal link).
 *
 *   product-href   {string}                           default: "#"
 *                  Href on the product title link.
 *
 * ── Slots ─────────────────────────────────────────────────────────────────
 *   nav      Place <ads-nav-top> (recommended) or <ads-navbar-link> elements
 *            here. The header propagates the `inverse` attribute automatically
 *            based on variant. When an <ads-nav-top> is slotted, inverse is
 *            set on the container and ads-nav-top propagates it to its children.
 *            Legacy: direct <ads-navbar-link> elements are still supported.
 *
 *   icons    Place <ads-header-icon> elements here (max 6 total including
 *            the built-in search icon). The header propagates `inverse`
 *            automatically. Icons are hidden on mobile (< 1024px).
 *            When the search-bar attribute is active, additional icons in
 *            this slot remain visible; only the built-in search icon is hidden.
 *
 *   avatar   Place an <ads-avatar> (or any element) here. Rendered at the
 *            far right of the action cluster. Omit to hide the avatar area.
 *            For initials-mode avatars, use the has-initials attribute:
 *            <ads-avatar slot="avatar" has-initials initials="TL"></ads-avatar>
 *            For photo or square variants, see ads-spec-avatar.js for the full API.
 *
 * ── Events ────────────────────────────────────────────────────────────────
 *   ads-header-nav-drawer    Fires when the nav-drawer trigger button is clicked.
 *                            Use this to call openDrawer() on your left drawer.
 *                            bubbles: true, composed: true
 *
 *   ads-header-search        Fires when the built-in search icon is clicked
 *                            (only in standard mode — not in search-bar mode).
 *                            bubbles: true, composed: true
 *
 *   ads-header-menu-toggle   Fires when the mobile Menu button is clicked.
 *                            detail: { open: boolean }
 *                            bubbles: true, composed: true
 *
 * ── Scroll-fade ────────────────────────────────────────────────────────────
 *   When position:fixed is applied to this element (e.g. by external CSS) AND
 *   the variant has a transparent background (dark or inverse), the component
 *   automatically sets up a scroll listener. Background fades in once the user
 *   scrolls past 10px and fades back out when they return to the top.
 *   No attribute is needed — position is read from getComputedStyle on connect.
 *   For sticky or relative positioning (the default), the behavior is inactive.
 *
 * ── CSS Parts ─────────────────────────────────────────────────────────────
 *   inner    Inner max-width container.
 *   left     Left cluster (product lockup).
 *   nav      Nav links container.
 *   actions  Right action cluster (built-in search icon + slot="icons" + slot="avatar").
 *   menu     Mobile menu trigger button.
 *
 * ── Usage ─────────────────────────────────────────────────────────────────
 *   <!-- Load order: sub-components before ads-header.
 *        ads-spec-tooltip.js and ads-spec-search.js are required when search-bar is used. -->
 *   <script src="ads-spec-tooltip.js"></script>
 *   <script src="ads-spec-search.js"></script>
 *   <script src="ads-spec-logo.js"></script>
 *   <script src="ads-spec-header-icon.js"></script>
 *   <script src="ads-spec-product-lockup.js"></script>
 *   <script src="ads-spec-navbar-link.js"></script>
 *   <script src="ads-spec-nav-top.js"></script>
 *   <script src="ads-spec-avatar.js"></script>
 *   <script src="ads-spec-header.js"></script>
 *
 *   <!-- Light (default) — using ads-nav-top (recommended) -->
 *   <ads-header variant="light" height="md" product-title="My App">
 *     <ads-nav-top slot="nav">
 *       <ads-navbar-link label="Overview" active></ads-navbar-link>
 *       <ads-navbar-link label="Services" dropdown></ads-navbar-link>
 *       <ads-navbar-link label="About"></ads-navbar-link>
 *     </ads-nav-top>
 *     <ads-avatar slot="avatar" has-initials initials="TL"></ads-avatar>
 *   </ads-header>
 *
 *   <!-- With additional icon buttons (max 5 additional; 6 total including search) -->
 *   <ads-header variant="light" height="md" product-title="My App">
 *     <ads-nav-top slot="nav">
 *       <ads-navbar-link label="Overview" active></ads-navbar-link>
 *     </ads-nav-top>
 *     <ads-header-icon slot="icons" label="Notifications" badge>
 *       <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
 *         <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/>
 *       </svg>
 *     </ads-header-icon>
 *     <ads-avatar slot="avatar" has-initials initials="TL"></ads-avatar>
 *   </ads-header>
 *
 *   <!-- Dark — wrap in a dark-background container -->
 *   <div style="background: #202020; min-height: 200px;">
 *     <ads-header variant="dark" product-title="My App">
 *       <ads-navbar-link slot="nav" label="Overview" active></ads-navbar-link>
 *       <ads-avatar slot="avatar" has-initials initials="TL"></ads-avatar>
 *     </ads-header>
 *   </div>
 *
 *   <!-- Inverse — wrap in a brand gradient container -->
 *   <div style="background: radial-gradient(ellipse at 70% 25%, #A100FF 0%, #7500C0 40%, #460073 75%);">
 *     <ads-header variant="inverse" product-title="My App">
 *       <ads-navbar-link slot="nav" label="Overview" active></ads-navbar-link>
 *       <ads-avatar slot="avatar" has-initials initials="TL"></ads-avatar>
 *     </ads-header>
 *   </div>
 */

class AdsHeader extends HTMLElement {

  // ─── Observed attributes ──────────────────────────────────────────────────

  static get observedAttributes() {
    return ['variant', 'height', 'product-title', 'portal-href', 'product-href', 'breakpoint',
            'search-bar', 'search-position', 'lockup-mode', 'lockup-logo', 'nav-drawer',
            'nav-drawer-position', 'layout'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    // Bound handlers — stored so they can be cleanly removed on disconnect.
    this._handleMenuClick          = this._handleMenuClick.bind(this);
    this._handleNavDrawerClick     = this._handleNavDrawerClick.bind(this);
    this._handleSlotChange         = this._handleSlotChange.bind(this);
    this._handleIconsSlotChange    = this._handleIconsSlotChange.bind(this);
    this._handleScroll             = this._handleScroll.bind(this);
    this._handleSearchIconActivate = this._handleSearchIconActivate.bind(this);
    // Track mobile menu open state.
    this._menuOpen          = false;
    // Scroll-fade state — activated when position:fixed + transparent variant.
    this._scrollFadeActive  = false;
    this._scrollRafPending  = false;
  }

  // ─── Attribute accessors ──────────────────────────────────────────────────

  get variant() {
    var v = this.getAttribute('variant');
    return ['light', 'dark', 'inverse'].includes(v) ? v : 'light';
  }

  get height() {
    var h = this.getAttribute('height');
    return ['sm', 'md', 'lg'].includes(h) ? h : 'md';
  }

  // "fluid" | "fixed-wide" — page grid type for the inner
  // row. null (attribute absent or unknown) keeps the original 1920px layout.
  get layout() {
    var l = this.getAttribute('layout');
    return ['fluid', 'fixed-wide'].includes(l) ? l : null;
  }

  get productTitle() { return this.getAttribute('product-title') || 'Product title'; }
  get portalHref()   { return this.getAttribute('portal-href')   || '#'; }
  get productHref()  { return this.getAttribute('product-href')  || '#'; }

  // Optional override for the product-lockup mode. When set, bypasses the
  // automatic variant → mode mapping below. Allows e.g. variant="inverse" with
  // a dark photo background to use inverse-brand (purple mark) instead of the
  // default inverse-contrast (white mark).
  // Lockup logo type — "wordmark" or the default "gt" mark.
  get lockupLogo() {
    return this.getAttribute('lockup-logo') === 'wordmark' ? 'wordmark' : 'gt';
  }

  get lockupModeOverride() {
    var v = this.getAttribute('lockup-mode');
    return ['default', 'inverse-brand', 'inverse-contrast'].includes(v) ? v : null;
  }

  // True when the nav-drawer attribute is present — renders the far-left hamburger trigger.
  get navDrawer() { return this.hasAttribute('nav-drawer'); }
  // "end" moves the nav-drawer trigger to the far right; anything else = "start".
  get navDrawerPosition() { return this.getAttribute('nav-drawer-position') === 'end' ? 'end' : 'start'; }

  // "center" | "right" — only meaningful when the search-bar attribute is set.
  //   center  Search bar replaces the nav link cluster in the middle column (default).
  //   right   Search bar is placed inside the right actions cluster; nav links remain visible.
  get searchPosition() {
    var v = this.getAttribute('search-position');
    return v === 'right' ? 'right' : 'center';
  }

  // "desktop" | "tablet" | "mobile" — forces a layout state, overriding media queries.
  // Default "auto" respects the real viewport width via CSS media queries.
  get breakpoint() {
    var b = this.getAttribute('breakpoint');
    return ['desktop', 'tablet', 'mobile'].includes(b) ? b : 'auto';
  }

  // Map header variant to the product-lockup mode attribute.
  // Explicit lockup-mode attribute takes priority over the automatic mapping.
  // light:   default          — dark title text, purple mark on white bg
  // dark:    inverse-brand    — white title text, purple mark on dark bg
  // inverse: inverse-contrast — white title text, white mark on brand gradient
  get _lockupMode() {
    if (this.lockupModeOverride) return this.lockupModeOverride;
    if (this.variant === 'inverse') return 'inverse-contrast';
    if (this.variant === 'dark')    return 'inverse-brand';
    return 'default';
  }

  // Nav links need the inverse attribute when the header surface is dark or brand-colored.
  get _navInverse() {
    return this.variant === 'dark' || this.variant === 'inverse';
  }

  // ─── Lifecycle ────────────────────────────────────────────────────────────

  connectedCallback() {
    this._render();
    this._wireListeners();
    this._setupScrollFade();
  }

  attributeChangedCallback() {
    if (this.isConnected) {
      this._render();
      this._wireListeners();
      this._setupScrollFade();
    }
  }

  disconnectedCallback() {
    // Clean up listeners attached to shadow DOM elements.
    var btn = this.shadowRoot.querySelector('.header__menu-trigger');
    if (btn) btn.removeEventListener('click', this._handleMenuClick);
    var navDrawerBtn = this.shadowRoot.querySelector('.header__nav-drawer-trigger');
    if (navDrawerBtn) navDrawerBtn.removeEventListener('click', this._handleNavDrawerClick);
    var navSlot = this.shadowRoot.querySelector('slot[name="nav"]');
    if (navSlot) navSlot.removeEventListener('slotchange', this._handleSlotChange);
    var iconsSlot = this.shadowRoot.querySelector('slot[name="icons"]');
    if (iconsSlot) iconsSlot.removeEventListener('slotchange', this._handleIconsSlotChange);
    this._teardownScrollFade();
  }

  // ─── Event handling ───────────────────────────────────────────────────────

  _handleNavDrawerClick() {
    // Fire an event so the consuming page can call openDrawer() on its left drawer.
    // The drawer lifecycle (open/close, focus trap, overlay, Escape key) is managed
    // entirely by the consumer — the header only signals intent.
    this.dispatchEvent(new CustomEvent('ads-header-nav-drawer', {
      bubbles:  true,
      composed: true
    }));
  }

  _handleMenuClick() {
    this._menuOpen = !this._menuOpen;

    // Toggle the open class on the nav container.
    var nav = this.shadowRoot.querySelector('.header__nav');
    if (nav) nav.classList.toggle('header__nav--mobile-open', this._menuOpen);

    // Stack a slotted ads-nav-top while the drawer is open.
    this._syncNavTopLayout();

    // Update aria-expanded on the trigger.
    var btn = this.shadowRoot.querySelector('.header__menu-trigger');
    if (btn) btn.setAttribute('aria-expanded', String(this._menuOpen));

    // Notify consumers of the toggle.
    this.dispatchEvent(new CustomEvent('ads-header-menu-toggle', {
      bubbles:  true,
      composed: true,
      detail:   { open: this._menuOpen }
    }));
  }

  _handleSlotChange() {
    // Re-propagate inverse attribute whenever slotted nav links change.
    this._syncNavLinks();
    this._syncNavTopLayout();
  }

  // Mobile drawer → stacked nav. While the drawer is open, every slotted
  // ads-nav-top gets layout="stacked" (one link per row, left-aligned labels,
  // right-aligned dropdown icons). Its own layout attribute is remembered and
  // restored when the drawer closes, so a consumer's layout="auto" survives.
  // Legacy direct ads-navbar-link children get the stacked attribute directly.
  _syncNavTopLayout() {
    var slot = this.shadowRoot && this.shadowRoot.querySelector('slot[name="nav"]');
    if (!slot) return;
    var open = this._menuOpen;
    slot.assignedElements().forEach(function(el) {
      var tag = el.tagName && el.tagName.toLowerCase();
      if (tag === 'ads-nav-top') {
        if (open) {
          if (!el.hasAttribute('data-header-stacked')) {
            el.setAttribute('data-header-stacked', el.getAttribute('layout') || '');
          }
          el.setAttribute('layout', 'stacked');
        } else if (el.hasAttribute('data-header-stacked')) {
          var prev = el.getAttribute('data-header-stacked');
          if (prev) el.setAttribute('layout', prev); else el.removeAttribute('layout');
          el.removeAttribute('data-header-stacked');
        }
      } else if (tag === 'ads-navbar-link') {
        el.toggleAttribute('stacked', open);
      }
    });
  }

  // ─── Nav link sync ────────────────────────────────────────────────────────

  _syncNavLinks() {
    // Propagate the `inverse` attribute to slotted nav elements.
    // Supports two patterns:
    //   1. ads-nav-top — set inverse on the container; it propagates to its children (ADR-002).
    //   2. ads-navbar-link (legacy) — set inverse directly on each link.
    var slot = this.shadowRoot.querySelector('slot[name="nav"]');
    if (!slot) return;

    var shouldInvert = this._navInverse;
    slot.assignedElements().forEach(function(el) {
      var tag = el.tagName && el.tagName.toLowerCase();
      if (tag === 'ads-nav-top') {
        // ads-nav-top handles propagation to its children internally.
        if (shouldInvert) {
          el.setAttribute('inverse', '');
        } else {
          el.removeAttribute('inverse');
        }
      } else if (tag === 'ads-navbar-link') {
        // Legacy: direct navbar-link in the nav slot (still supported).
        if (shouldInvert) {
          el.setAttribute('inverse', '');
        } else {
          el.removeAttribute('inverse');
        }
      }
    });
  }

  _syncIcons() {
    // Propagate the `inverse` attribute to every slotted ads-header-icon
    // so consumers only need to set the header variant — not each icon.
    var slot = this.shadowRoot.querySelector('slot[name="icons"]');
    if (!slot) return;

    var shouldInvert = this._navInverse;
    slot.assignedElements().forEach(function(el) {
      if (el.tagName && el.tagName.toLowerCase() === 'ads-header-icon') {
        if (shouldInvert) {
          el.setAttribute('inverse', '');
        } else {
          el.removeAttribute('inverse');
        }
      }
    });
  }

  _handleIconsSlotChange() {
    // Re-propagate inverse attribute whenever slotted icons change.
    this._syncIcons();
  }

  _handleSearchIconActivate() {
    // Relay the built-in search icon click as a named header event so consumers
    // can listen on the header without wiring directly to ads-header-icon.
    this.dispatchEvent(new CustomEvent('ads-header-search', {
      bubbles:  true,
      composed: true
    }));
  }

  // ─── Scroll-fade ──────────────────────────────────────────────────────────
  //
  // RULE: When this element has position:fixed AND a transparent background
  // (variant="dark" or variant="inverse"), the background must fade in as the
  // user scrolls and fade back out when they return to the top of the page.
  //
  // Activation is automatic — no attribute required. Position is read via
  // getComputedStyle so any external CSS that sets position:fixed triggers it.
  // For sticky or relative positioning (the default), nothing happens.

  _setupScrollFade() {
    var self = this;
    this._teardownScrollFade();
    // Defer one frame so external stylesheets are applied before reading styles.
    requestAnimationFrame(function() {
      var pos = getComputedStyle(self).position;
      // dark and inverse both have transparent backgrounds in their CSS rules.
      var hasTransparentBg = self.variant === 'dark' || self.variant === 'inverse';
      if (pos === 'fixed' && hasTransparentBg) {
        self._scrollFadeActive = true;
        window.addEventListener('scroll', self._handleScroll, { passive: true });
        // Apply the correct initial state (handles pages that load mid-scroll).
        self._updateScrollFade();
      }
    });
  }

  _teardownScrollFade() {
    if (this._scrollFadeActive) {
      window.removeEventListener('scroll', this._handleScroll);
      // Remove the class so the background resets when the fade is torn down.
      var inner = this.shadowRoot.querySelector('.header');
      if (inner) inner.classList.remove('header--scrolled-bg');
      this._scrollFadeActive = false;
    }
  }

  _handleScroll() {
    // Throttle updates to one per animation frame to avoid layout thrashing.
    if (this._scrollRafPending) return;
    this._scrollRafPending = true;
    var self = this;
    requestAnimationFrame(function() {
      self._scrollRafPending = false;
      self._updateScrollFade();
    });
  }

  _updateScrollFade() {
    var inner = this.shadowRoot.querySelector('.header');
    if (!inner) return;
    // Engage past 10px — enough to feel intentional without a delay.
    var isScrolled = (window.pageYOffset || document.documentElement.scrollTop) > 10;
    inner.classList.toggle('header--scrolled-bg', isScrolled);
  }

  // ─── Rendering ───────────────────────────────────────────────────────────

  _render() {
    // Close the mobile menu whenever the component re-renders (e.g. variant change).
    this._menuOpen = false;
    this.shadowRoot.innerHTML = '<style>' + this._css() + '</style>' + this._html();
    this._syncNavLinks();
    this._syncNavTopLayout(); // menu closed → restore any stacked ads-nav-top
    this._syncIcons();
  }

  _wireListeners() {
    // Nav-drawer trigger — always-visible hamburger button (nav-drawer mode), far left or far right.
    var navDrawerBtn = this.shadowRoot.querySelector('.header__nav-drawer-trigger');
    if (navDrawerBtn) navDrawerBtn.addEventListener('click', this._handleNavDrawerClick);

    var menuBtn = this.shadowRoot.querySelector('.header__menu-trigger');
    if (menuBtn) menuBtn.addEventListener('click', this._handleMenuClick);

    var navSlot = this.shadowRoot.querySelector('slot[name="nav"]');
    if (navSlot) navSlot.addEventListener('slotchange', this._handleSlotChange);

    // Icons slot — re-propagates inverse when icons are added/removed.
    var iconsSlot = this.shadowRoot.querySelector('slot[name="icons"]');
    if (iconsSlot) iconsSlot.addEventListener('slotchange', this._handleIconsSlotChange);

    // Built-in search icon (standard mode only) — relay click as ads-header-search.
    var searchIcon = this.shadowRoot.querySelector('.header__search-icon');
    if (searchIcon) {
      searchIcon.addEventListener('ads-header-icon-click', this._handleSearchIconActivate);
    }

    // Compact search icon (search-bar mode, tablet/mobile only) — same event.
    // CSS hides this on desktop; visible when the search bar collapses to an icon.
    var searchIconCompact = this.shadowRoot.querySelector('.header__search-icon-compact');
    if (searchIconCompact) {
      searchIconCompact.addEventListener('ads-header-icon-click', this._handleSearchIconActivate);
    }

  }

  _html() {
    var variant      = this._escape(this.variant);
    var height       = this._escape(this.height);
    var hasSearchBar = this.hasAttribute('search-bar');
    // search-position controls WHERE the search bar appears when search-bar is set.
    //   center (default) — search replaces the nav cluster in the middle column.
    //   right            — search lives in the right actions cluster; nav stays.
    var searchCenter = hasSearchBar && this.searchPosition !== 'right';
    var searchRight  = hasSearchBar && this.searchPosition === 'right';

    // When the header surface is dark/inverse, the built-in search icon needs
    // the inverse attribute so it renders white. Slotted icons are updated via
    // _syncIcons(); the built-in one is set directly in the HTML template.
    var inverseAttr  = this._navInverse ? ' inverse' : '';

    var bpClass = this.breakpoint !== 'auto' ? ' header--breakpoint-' + this.breakpoint : '';
    // CSS class modifiers for each search layout mode:
    //   header--search-bar   — center mode (original): no nav slot, fluid center field.
    //   header--search-right — right mode: nav slot present, search field in actions.
    var sbClass = searchCenter ? ' header--search-bar' : (searchRight ? ' header--search-right' : '');
    // header--drawer-end — nav-drawer trigger reordered to the far right.
    var drawerEnd   = this.navDrawerPosition === 'end';
    var drawerClass = this.navDrawer && drawerEnd ? ' header--drawer-end' : '';

    // Nav drawer trigger — hamburger + "Menu". Fires ads-header-nav-drawer;
    // the consumer opens its drawer. Rendered first (before the lockup) or,
    // with nav-drawer-position="end", last (after the actions), so the
    // keyboard focus order always matches the visual order.
    var navDrawerHtml = `
          <button class="header__nav-drawer-trigger" type="button"
                  aria-label="Open navigation drawer"
                  aria-haspopup="dialog">
            <!-- Material Sharp: menu (hamburger) — ui-icons/navigation/menu/materialiconssharp/24px.svg -->
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/>
            </svg>
            <span class="header__nav-drawer-trigger-label">Menu</span>
          </button>`;
    // header--layout-{type} — inner row follows the page grid tokens.
    var layoutClass = this.layout ? ' header--layout-' + this.layout : '';
    var headerClasses = 'header header--' + variant + ' header--' + height + bpClass + sbClass + drawerClass + layoutClass;

    // Compact lockup (mark only) when the forced breakpoint is tablet or mobile.
    var lockupCompact = (this.breakpoint === 'tablet' || this.breakpoint === 'mobile') ? 'compact' : '';

    return `
      <header class="${headerClasses}" role="banner">
        <div class="header__inner" part="inner">

          ${this.navDrawer && !drawerEnd ? navDrawerHtml : ''}

          <!-- ── Left: product lockup ──────────────────────────────────── -->
          <!-- "compact" hides the divider and title at forced narrow breakpoints. -->
          <div class="header__left" part="left">
            <ads-product-lockup
              layout="inline"
              mode="${this._escape(this._lockupMode)}"
              logo="${this.lockupLogo}"
              product-title="${this._escapeAttr(this.productTitle)}"
              portal-href="${this._escapeAttr(this.portalHref)}"
              product-href="${this._escapeAttr(this.productHref)}"
              ${lockupCompact}>
            </ads-product-lockup>
          </div>

          ${searchCenter ? `
          <!-- ── Center: ads-search component (search-position="center") ─────── -->
          <!-- Replaces the nav slot. Fluid — fills the center column between     -->
          <!-- lockup and actions. border="bottom" = 2px underline only, no box. -->
          <!-- size="sm" = 40px height, fits within md/lg header heights.        -->
          <!-- variant is forwarded so the field matches the header surface.      -->
          <div class="header__search-bar" part="search-bar" role="search">
            <ads-search
              border="bottom"
              size="sm"
              variant="${variant}">
            </ads-search>
          </div>
          ` : `
          <!-- ── Center: nav links ──────────────────────────────────────────── -->
          <!-- Present in standard mode AND in search-position="right" mode.     -->
          <!-- Nav link inverse attribute is propagated via _syncNavLinks().     -->
          <nav class="header__nav" part="nav" aria-label="Primary navigation">
            <slot name="nav"></slot>
          </nav>
          `}

          <!-- ── Right: icon buttons + avatar ──────────────────────────── -->
          <!-- Three modes:
               Standard (no search-bar): built-in search icon + icons + avatar.
               Center search-bar:        compact search icon (tablet/mobile only)
                                         + icons + avatar.
               Right search-bar:         ads-search field (280px, container border)
                                         + compact icon (tablet/mobile only)
                                         + icons + avatar.
               inverse is forwarded to built-in icons; consumer icons are
               synced via _syncIcons().                                          -->
          <div class="header__actions" part="actions">
            ${searchRight ? `
            <!-- Right-positioned search field — fixed 280px in actions cluster.   -->
            <!-- On desktop: full ads-search visible. On tablet/mobile: hidden,    -->
            <!-- compact icon below appears instead (CSS display controls this).   -->
            <!-- border="container" gives the field a full border to visually      -->
            <!-- distinguish it from adjacent nav links.                           -->
            <div class="header__search-right-bar" role="search">
              <ads-search
                border="container"
                size="sm"
                variant="${variant}">
              </ads-search>
            </div>
            <!-- Compact icon: hidden on desktop, shown on tablet/mobile. -->
            <ads-header-icon
              class="header__search-icon-compact"
              label="Search"${inverseAttr}>
              <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true">
                <path d="M0 0h24v24H0z" fill="none"/>
                <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
              </svg>
            </ads-header-icon>
            ` : !hasSearchBar ? `
            <!-- Built-in search icon — ads-header-icon with full ADS state machine.
                 inverse attribute matches the header variant automatically.    -->
            <ads-header-icon
              class="header__search-icon"
              label="Search"${inverseAttr}>
              <!-- ui-icons/action/search/materialiconssharp/24px.svg -->
              <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true">
                <path d="M0 0h24v24H0z" fill="none"/>
                <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
              </svg>
            </ads-header-icon>
            ` : `
            <!-- Compact search icon — visible only on tablet/mobile (≤1023px) in
                 center search-bar mode. CSS hides this on desktop. Fires the
                 ads-header-search event so consumers can open a search overlay.-->
            <ads-header-icon
              class="header__search-icon-compact"
              label="Search"${inverseAttr}>
              <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true">
                <path d="M0 0h24v24H0z" fill="none"/>
                <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
              </svg>
            </ads-header-icon>
            `}
            <!-- Consumer-supplied icon buttons. inverse is auto-propagated. -->
            <slot name="icons"></slot>
            <slot name="avatar"></slot>
          </div>

          ${(!hasSearchBar || searchRight) ? `
          <!-- ── Mobile: hamburger trigger ─────────────────────────────── -->
          <!-- Hidden on desktop (≥1024px) via CSS. Rendered in standard mode -->
          <!-- and in search-position="right" mode (nav links still present). -->
          <!-- NOT rendered in center search-bar mode — no nav to toggle.     -->
          <button class="header__menu-trigger" part="menu" type="button"
                  aria-expanded="false" aria-label="Toggle navigation">
            <span class="material-icons material-icons--nav" aria-hidden="true">menu</span>
            <span class="header__menu-label">Menu</span>
          </button>
          ` : ''}

          ${this.navDrawer && drawerEnd ? navDrawerHtml : ''}

        </div>
      </header>
    `;
  }

  _css() {
    return `

      /* ── Material Icons ────────────────────────────────────────────────────
         The Google Fonts @font-face for 'Material Icons' is loaded by the
         consuming page's <head> link; @font-face rules pierce shadow DOM so
         the font is accessible here. We restate the class properties because
         the light-DOM .material-icons stylesheet does not pierce shadow DOM. */
      .material-icons {
        font-family:    'Material Icons';
        font-weight:    normal;
        font-style:     normal;
        font-size:      24px;   /* matches the 24×24 ads-header-icon slot spec */
        line-height:    1;
        display:        inline-block;
        text-transform: none;
        letter-spacing: normal;
        word-wrap:      normal;
        white-space:    nowrap;
        direction:      ltr;
        -webkit-font-feature-settings: 'liga';
        font-feature-settings: 'liga';
        -webkit-font-smoothing: antialiased;
      }

      /* Hamburger icon is rendered outside ads-header-icon; size it to 24px
         to match the original SVG spec and feel proportional next to "Menu". */
      .material-icons--nav {
        font-size: 24px;
      }

      /* ── Host ───────────────────────────────────────────────────────────────
         Sticky — always fixed to top: 0; sits above page content.
         display: block is required for position: sticky to take effect.    */
      :host {
        display:  block;
        position: sticky;
        top:      0;
        z-index:  var(--z-nav, 100);
        width:    100%;
      }

      /* ── Header wrapper ─────────────────────────────────────────────────────
         position: relative provides the containing block for the mobile
         nav drawer (position: absolute; top: 100%).                        */
      .header {
        position: relative;
        width:    100%;
      }

      /* ── Surface variants ───────────────────────────────────────────────────
         light   — white, bottom divider line.
         dark    — transparent (sits inside a caller-supplied dark wrapper).
         inverse — transparent (sits on a caller-supplied brand gradient).  */
      .header--light {
        background:  var(--color-white, #FFFFFF);
        box-shadow:  0 1px 0 0 var(--color-neutral-200, #CFCFCF);
      }
      .header--dark {
        background:  transparent;
        box-shadow:  none;
      }
      .header--inverse {
        background:  transparent;
        box-shadow:  none;
      }

      /* ── Inner row ──────────────────────────────────────────────────────────
         Max-width constraint matches Figma spec (1920px).
         Horizontal padding: 40px desktop / 24px tablet / 16px mobile.     */
      .header__inner {
        display:         flex;
        align-items:     center;
        max-width:       1920px;
        margin:          0 auto;
        padding:         0 40px;
        gap:             0;
        box-sizing:      border-box;
      }

      /* ── Heights ────────────────────────────────────────────────────────── */
      .header--sm .header__inner { height: 56px; }
      .header--md .header__inner { height: 72px; }
      .header--lg .header__inner { height: 88px; }

      /* ── Left cluster ───────────────────────────────────────────────────────
         margin-right: auto pushes the nav + action clusters to the far right. */
      .header__left {
        display:     flex;
        align-items: center;
        flex-shrink: 0;
        margin-right: auto;
      }

      /* ── Nav cluster (desktop) ──────────────────────────────────────────────
         ads-navbar-link elements sit side by side; each manages its own padding. */
      .header__nav {
        display:     flex;
        align-items: center;
        flex-shrink: 0;
      }

      /* ── Action cluster (search + avatar) ───────────────────────────────────
         gap: 8px matches the Figma icon-link gap spec.
         margin-left: 16px — --Header/Navigation/Gap between nav and actions. */
      .header__actions {
        display:     flex;
        align-items: center;
        gap:         8px;
        flex-shrink: 0;
        margin-left: 16px;
      }

      /* ── Mobile menu trigger ────────────────────────────────────────────────
         Hidden on desktop. Shown only on tablet/mobile. Matches icon-btn sizing.
         Text label "Menu" sits beside the hamburger icon.                  */
      .header__menu-trigger {
        display:         none;
        align-items:     center;
        justify-content: center;
        gap:             8px;
        height:          48px;
        padding:         0 12px;
        margin-left:     8px;
        flex-shrink:     0;
        background:      transparent;
        border:          none;
        border-radius:   0;
        cursor:          pointer;
        color:           var(--color-neutral-500, #202020);
        font-family:     var(--font-brand, 'Graphik', Arial, sans-serif);
        font-size:       14px;
        font-weight:     400;
        white-space:     nowrap;
        transition:      background var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0.85, 0, 0, 1));
        outline:         none;
        appearance:      none;
        -webkit-appearance: none;
      }
      .header__menu-trigger:hover {
        background: rgba(0, 0, 0, 0.06);
      }
      .header__menu-trigger:focus-visible {
        outline:        2px solid var(--color-brand-300, #A100FF);
        outline-offset: 2px;
      }

      .header--dark .header__menu-trigger,
      .header--inverse .header__menu-trigger {
        color: var(--color-neutral-white, #FFFFFF);
      }
      .header--dark .header__menu-trigger:hover,
      .header--inverse .header__menu-trigger:hover {
        background: rgba(255, 255, 255, 0.12);
      }
      .header--dark .header__menu-trigger:focus-visible,
      .header--inverse .header__menu-trigger:focus-visible {
        outline-color: var(--color-neutral-white, #FFFFFF);
      }

      /* ── Mobile nav drawer ──────────────────────────────────────────────────
         By default the mobile nav is hidden even when the open class is added,
         because the class only takes effect at mobile breakpoints.          */
      .header__nav--mobile-open {
        display:    flex;
        flex-direction: column;
        position:   absolute;
        top:        100%;
        left:       0;
        right:      0;
        padding:    8px 0 16px;
        z-index:    50;
      }

      /* Mobile drawer background must match the header surface variant. */
      .header--light .header__nav--mobile-open {
        background:  var(--color-white, #FFFFFF);
        box-shadow:  0 4px 8px 3px rgba(0, 0, 0, 0.15), 0 1px 3px rgba(0, 0, 0, 0.30);
      }
      .header--dark .header__nav--mobile-open {
        background:  var(--color-neutral-500, #202020);
        box-shadow:  0 4px 8px 3px rgba(0, 0, 0, 0.40);
      }
      .header--inverse .header__nav--mobile-open {
        background:  var(--color-brand-500, #460073);
        box-shadow:  0 4px 8px 3px rgba(0, 0, 0, 0.40);
      }

      /* Slotted nav links in the mobile drawer: stack full-width with a
         48px min touch target and horizontal padding aligned to the
         mobile header inner edge (--spacing-16 = 16px). */
      .header__nav--mobile-open ::slotted(ads-navbar-link) {
        width:      100%;
        min-height: var(--spacing-48, 48px);
        padding-left:  var(--spacing-16, 16px);
        padding-right: var(--spacing-16, 16px);
      }
      /* A slotted ads-nav-top (stacked while the drawer is open) spans the
         drawer, with the same 16px inset as direct links. */
      .header__nav--mobile-open ::slotted(ads-nav-top) {
        width:         100%;
        box-sizing:    border-box;
        padding-left:  var(--spacing-16, 16px);
        padding-right: var(--spacing-16, 16px);
      }

      /* ── Responsive breakpoints ─────────────────────────────────────────────
         < 1024px (tablet): hide nav + actions, show hamburger.
         < 768px  (mobile): reduce horizontal padding.                      */

      @media (max-width: 1023px) {
        .header__inner  { padding: 0 24px; }
        .header__nav:not(.header__nav--mobile-open) { display: none; }
        .header__actions { display: none; }
        .header__menu-trigger { display: flex; }
      }

      @media (max-width: 767px) {
        .header__inner { padding: 0 16px; }
      }

      /* ── Layout (layout attribute) ──────────────────────────────────────────
         Page grid types from Foundations/Space.html. Side padding becomes the
         page margin token (16 / 24 / 40 / 80px — it switches at the grid's own
         720 / 1280 / 1920px breakpoints via :root @media in spec-tokens.css),
         and the row is capped at the grid type's max width. The cap includes
         the padding (box-sizing: border-box), as on the page container.
         Two-class selectors beat the single-class @media rules above; the
         forced breakpoint rules below still win (!important).               */
      .header--layout-fluid .header__inner,
      .header--layout-fixed-wide .header__inner {
        padding-inline: var(--container-fluid-margin, 40px);
      }
      .header--layout-fluid .header__inner      { max-width: var(--container-fluid-max-width, 9999px); }
      .header--layout-fixed-wide .header__inner { max-width: var(--container-fixed-wide-max-width, 1280px); }

      /* ── Forced breakpoint overrides ────────────────────────────────────────
         Set via the "breakpoint" attribute ("desktop" | "tablet" | "mobile").
         These override the media-query rules above, allowing the component to
         render any layout state regardless of actual viewport width — useful
         for documentation demos and embedded/constrained contexts.
         Placed after the @media blocks so they win in the cascade.          */

      /* Tablet forced — 24px padding, hide nav/actions, show hamburger. */
      .header--breakpoint-tablet .header__inner { padding: 0 24px !important; }
      .header--breakpoint-tablet .header__nav:not(.header__nav--mobile-open) { display: none !important; }
      .header--breakpoint-tablet .header__actions { display: none !important; }
      .header--breakpoint-tablet .header__menu-trigger { display: flex !important; }

      /* Mobile forced — 16px padding, hide nav/actions, show hamburger. */
      .header--breakpoint-mobile .header__inner { padding: 0 16px !important; }
      .header--breakpoint-mobile .header__nav:not(.header__nav--mobile-open) { display: none !important; }
      .header--breakpoint-mobile .header__actions { display: none !important; }
      .header--breakpoint-mobile .header__menu-trigger { display: flex !important; }

      /* Desktop forced — 40px padding, show nav/actions, hide hamburger.
         Overrides any active media query that may have fired on a narrow page. */
      .header--breakpoint-desktop .header__inner { padding: 0 40px !important; }
      .header--breakpoint-desktop .header__nav { display: flex !important; }
      .header--breakpoint-desktop .header__actions { display: flex !important; }
      .header--breakpoint-desktop .header__menu-trigger { display: none !important; }

      /* ── Scroll-fade background ─────────────────────────────────────────────
         RULE: When position:fixed, this element must have a background.
         dark and inverse start transparent — .header--scrolled-bg is toggled
         by the scroll listener above.
         The transition lives on the base variant classes so both the fade-in
         (class added) and fade-out (class removed) animate smoothly.        */
      .header--dark,
      .header--inverse {
        transition: background var(--duration-moderate, 300ms) var(--easing-moderate, cubic-bezier(0.85, 0, 0, 1));
      }
      .header--dark.header--scrolled-bg    { background: var(--color-neutral-500, #202020); }
      .header--inverse.header--scrolled-bg { background: rgba(70, 0, 115, 0.95); }

      /* ── Search bar mode (center layout) ───────────────────────────────────
         Desktop (≥1024px):
           [lockup | flex:1 search field (fluid) | actions: avatar etc.]
         Tablet/mobile (≤1023px):
           [lockup | margin→ | actions: compact search icon + avatar]
         The compact search icon is the same ads-header-icon as the desktop
         search icon, but controlled via CSS display to only appear at narrow
         breakpoints. All field-level styling lives inside <ads-search>.      */

      /* Remove left margin-right:auto so the search field fills the center. */
      .header--search-bar .header__left {
        margin-right: 0;
      }

      /* Center wrapper — takes all remaining space between lockup and actions. */
      .header__search-bar {
        flex:            1;
        display:         flex;
        align-items:     center;
        justify-content: center;
        padding:         0 24px;
        min-width:       0; /* prevents flex overflow blowout */
      }

      /* ads-search fills the wrapper fully — resizes fluidly with the browser. */
      .header__search-bar ads-search {
        width:     100%;
        min-width: 0;
      }

      /* Compact search icon: hidden on desktop, shown at tablet/mobile below. */
      .header__search-icon-compact {
        display: none;
      }

      /* ── Tablet/mobile: swap search bar for compact search icon (≤1023px) ── */
      @media (max-width: 1023px) {
        /* Hide the center search bar. */
        .header--search-bar .header__search-bar         { display: none; }
        /* Restore auto margin so the right cluster stays at the far right. */
        .header--search-bar .header__left               { margin-right: auto; }
        /* Override the standard breakpoint rule that hides actions — in
           search-bar mode the actions area holds the compact search icon. */
        .header--search-bar .header__actions            { display: flex; }
        /* Reveal the compact search icon. */
        .header--search-bar .header__search-icon-compact { display: flex; }
      }

      /* ── Forced breakpoint overrides — search-bar mode ─────────────────────
         The standard forced-breakpoint rules (.header--breakpoint-tablet etc.)
         hide .header__actions unconditionally. Override them here so that
         search-bar mode shows the compact icon on forced tablet/mobile states. */

      /* Forced tablet in search-bar mode: hide bar, show compact icon. */
      .header--search-bar.header--breakpoint-tablet .header__search-bar          { display: none !important; }
      .header--search-bar.header--breakpoint-tablet .header__left                { margin-right: auto !important; }
      .header--search-bar.header--breakpoint-tablet .header__actions             { display: flex !important; }
      .header--search-bar.header--breakpoint-tablet .header__search-icon-compact { display: flex !important; }

      /* Forced mobile in search-bar mode: same behaviour as tablet. */
      .header--search-bar.header--breakpoint-mobile .header__search-bar          { display: none !important; }
      .header--search-bar.header--breakpoint-mobile .header__left                { margin-right: auto !important; }
      .header--search-bar.header--breakpoint-mobile .header__actions             { display: flex !important; }
      .header--search-bar.header--breakpoint-mobile .header__search-icon-compact { display: flex !important; }

      /* Forced desktop in search-bar mode: show bar, hide compact icon. */
      .header--search-bar.header--breakpoint-desktop .header__search-bar          { display: flex !important; }
      .header--search-bar.header--breakpoint-desktop .header__left                { margin-right: 0 !important; }
      .header--search-bar.header--breakpoint-desktop .header__actions             { display: flex !important; }
      .header--search-bar.header--breakpoint-desktop .header__search-icon-compact { display: none !important; }

      /* ── Search bar mode — right position (search-position="right") ──────────
         Desktop (≥1024px):
           [lockup | auto → | nav | 280px search | icons | avatar]
         Tablet/mobile (≤1023px):
           [lockup | auto → | actions: compact-icon + icons + avatar] + hamburger
         The search field is fixed-width (280px) so it doesn't compress nav links.
         border="container" gives it a full border — visually distinct from nav.    */

      /* Search field wrapper in the actions cluster. */
      .header__search-right-bar {
        display:      flex;
        align-items:  center;
        width:        280px;
        flex-shrink:  0;
        margin-right: 4px; /* small gap to the avatar / icon cluster */
      }
      .header__search-right-bar ads-search {
        width:     100%;
        min-width: 0;
      }

      /* Tablet/mobile: hide the full field, show compact icon and hamburger. */
      @media (max-width: 1023px) {
        /* Override the standard rule that hides all actions — keep them visible
           so the compact search icon and avatar are accessible.               */
        .header--search-right .header__actions            { display: flex; }
        /* Hide the 280px field — too wide for narrow viewports.              */
        .header--search-right .header__search-right-bar  { display: none; }
        /* Reveal the compact icon (hidden on desktop by the rule below).     */
        .header--search-right .header__search-icon-compact { display: flex; }
      }

      /* Forced breakpoint overrides — search-right mode. */
      /* Forced tablet: hide field, show compact icon, keep actions visible.  */
      .header--search-right.header--breakpoint-tablet .header__actions            { display: flex !important; }
      .header--search-right.header--breakpoint-tablet .header__search-right-bar  { display: none !important; }
      .header--search-right.header--breakpoint-tablet .header__search-icon-compact { display: flex !important; }

      /* Forced mobile: same as tablet.                                       */
      .header--search-right.header--breakpoint-mobile .header__actions            { display: flex !important; }
      .header--search-right.header--breakpoint-mobile .header__search-right-bar  { display: none !important; }
      .header--search-right.header--breakpoint-mobile .header__search-icon-compact { display: flex !important; }

      /* Forced desktop: show field, hide compact icon, keep actions visible. */
      .header--search-right.header--breakpoint-desktop .header__actions            { display: flex !important; }
      .header--search-right.header--breakpoint-desktop .header__search-right-bar  { display: flex !important; }
      .header--search-right.header--breakpoint-desktop .header__search-icon-compact { display: none !important; }

      /* ── Nav drawer trigger (nav-drawer attribute) ──────────────────────────
         Rendered at the far left of the header bar, before the product lockup.
         Always visible at all breakpoints — independent of the mobile-only
         .header__menu-trigger hamburger.
         margin-right creates the visual gap to the product lockup.           */
      .header__nav-drawer-trigger {
        display:         flex;
        align-items:     center;
        gap:             8px;
        height:          48px;
        padding:         0 12px;
        margin-right:    8px;
        flex-shrink:     0;
        background:      transparent;
        border:          none;
        border-radius:   0;
        cursor:          pointer;
        color:           var(--color-neutral-500, #202020);
        font-family:     var(--font-brand, 'Graphik', Arial, sans-serif);
        font-size:       var(--typeramp-body-sm-font-size, 14px);
        font-weight:     400;
        white-space:     nowrap;
        transition:      background var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0.85, 0, 0, 1));
        outline:         none;
        -webkit-appearance: none;
        appearance:      none;
      }
      .header__nav-drawer-trigger:hover {
        background: rgba(0, 0, 0, 0.06);
      }
      /* nav-drawer-position="end": the trigger is rendered last (after the
         actions) and pushed to the right edge. No gap to the lockup needed. */
      .header--drawer-end .header__nav-drawer-trigger {
        margin-left:  auto;
        margin-right: 0;
      }
      .header__nav-drawer-trigger:focus-visible {
        outline:        2px solid var(--color-brand-300, #A100FF);
        outline-offset: 2px;
      }

      /* Dark and inverse surfaces: white text + icon */
      .header--dark .header__nav-drawer-trigger,
      .header--inverse .header__nav-drawer-trigger {
        color: var(--color-neutral-white, #FFFFFF);
      }
      .header--dark .header__nav-drawer-trigger:hover,
      .header--inverse .header__nav-drawer-trigger:hover {
        background: rgba(255, 255, 255, 0.12);
      }
      .header--dark .header__nav-drawer-trigger:focus-visible,
      .header--inverse .header__nav-drawer-trigger:focus-visible {
        outline-color: var(--color-neutral-white, #FFFFFF);
      }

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

customElements.define('ads-header', AdsHeader);
