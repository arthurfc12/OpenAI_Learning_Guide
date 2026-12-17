/**
 * ADS Navbar Top — <ads-nav-top>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * Native Custom Element implementing the ADS Navbar Top spec.
 * A horizontal navigation container that groups up to six <ads-navbar-link>
 * elements into a single managed cluster.
 *
 * Designed for use inside <ads-header> (slot="nav") or standalone on a
 * custom surface. When used inside ads-header, the header propagates the
 * correct `inverse` attribute to ads-nav-top, which then propagates it
 * to all slotted ads-navbar-link children automatically.
 *
 * No ES module imports or external dependencies. Load with a plain
 * <script src="ads-spec-nav-top.js"></script> tag. ads-spec-navbar-link.js must
 * load before this file.
 *
 * ── Attributes ────────────────────────────────────────────────────────────
 *   variant   "default" | "brand" | "dark"   default: "default"
 *             Controls background and text mode when ads-nav-top is used
 *             standalone (outside ads-header).
 *             default — transparent background; dark text on light surfaces.
 *             brand   — brand purple gradient background; white (inverse) text.
 *             dark    — solid dark (#202020) background; white (inverse) text.
 *
 *             When used inside ads-header, variant has no visible effect on
 *             background (the header provides the surface). Set it only when
 *             ads-nav-top is used standalone.
 *
 *   inverse   {boolean}   When present, propagates the inverse attribute to
 *             all slotted ads-navbar-link children so they render in white text.
 *             ads-header sets this automatically based on its own variant —
 *             consumers should not need to set it manually when inside a header.
 *
 *   layout    "horizontal" | "stacked" | "auto"   default: "horizontal"
 *             horizontal — one row of links (desktop).
 *             stacked    — the mobile version: one link per row, full width,
 *                          left-aligned labels; a dropdown link's icon sits at
 *                          the right edge, and the accent bar runs down the
 *                          left edge. Sets `stacked` on every slotted
 *                          ads-navbar-link.
 *             auto       — horizontal above 767px, stacked at 767px and below
 *                          (the ads-header mobile breakpoint). Re-checks on
 *                          viewport resize.
 *             Inside ads-header, the header switches its slotted ads-nav-top
 *             to stacked while the mobile menu drawer is open, then restores
 *             the previous layout.
 *
 *   max       {number}    Maximum number of visible nav links. Default: 6.
 *             Links beyond this count are hidden (display: none). The component
 *             never throws for exceeding the limit — excess links are silently
 *             hidden. Content rule: keep to 6 to avoid horizontal overflow on
 *             1280px viewports at MD header height.
 *
 * ── Dropdown links ────────────────────────────────────────────────────────
 *   A dropdown link can be slotted on its own or wrapped in <ads-dropdown>
 *   (link in slot="trigger", panel items as the dropdown's children) — the
 *   documented ads-navbar-link pattern. For a wrapped link, ads-nav-top
 *   applies inverse / stacked to the trigger link, relays its events, and
 *   keeps the link's `open` attribute (chevron) in step with the panel, so
 *   Escape and click-outside close it correctly. Load ads-spec-dropdown.js.
 *
 * ── Events ────────────────────────────────────────────────────────────────
 *   ads-nav-top-change
 *     Fires when any slotted ads-navbar-link emits ads-navlink-toggle OR
 *     when a plain non-dropdown link in the slot is clicked.
 *     detail: { label: string, index: number }
 *     bubbles: true, composed: true
 *
 * ── CSS Parts ─────────────────────────────────────────────────────────────
 *   nav   The inner <nav> element. Target with ads-nav-top::part(nav) { }
 *         to override gap, alignment, or layout.
 *
 * ── Tokens consumed ───────────────────────────────────────────────────────
 *   --header-navigation-gap   Gap between nav link buttons. Maps to
 *                             --global-gap-sm (default 8px).
 *
 * ── Shadow DOM structure ───────────────────────────────────────────────────
 *   <nav class="nav-top nav-top--{variant} [nav-top--stacked]" part="nav"
 *        aria-label="Navigation links">
 *     <slot></slot>   ← ads-navbar-link elements are assigned here
 *   </nav>
 *
 * ── Usage ─────────────────────────────────────────────────────────────────
 *   <!-- Required scripts (load in this order) -->
 *   <script src="ads-spec-navbar-link.js"></script>
 *   <script src="ads-spec-nav-top.js"></script>
 *
 *   <!-- Standalone — default (light) surface -->
 *   <ads-nav-top>
 *     <ads-navbar-link label="Overview" active></ads-navbar-link>
 *     <ads-navbar-link label="Services" dropdown></ads-navbar-link>
 *     <ads-navbar-link label="About"></ads-navbar-link>
 *     <!-- Dropdown link with a menu panel -->
 *     <ads-dropdown placement="bottom-start">
 *       <ads-navbar-link slot="trigger" label="Products" dropdown></ads-navbar-link>
 *       <div data-dropdown-item>Product A</div>
 *       <div data-dropdown-item>Product B</div>
 *     </ads-dropdown>
 *   </ads-nav-top>
 *
 *   <!-- Standalone — dark surface -->
 *   <ads-nav-top variant="dark">
 *     <ads-navbar-link label="Overview" active></ads-navbar-link>
 *     <ads-navbar-link label="Services"></ads-navbar-link>
 *   </ads-nav-top>
 *
 *   <!-- Inside ads-header (recommended usage) -->
 *   <ads-header variant="light" product-title="My App">
 *     <ads-nav-top slot="nav">
 *       <ads-navbar-link label="Overview" active></ads-navbar-link>
 *       <ads-navbar-link label="Services" dropdown></ads-navbar-link>
 *       <ads-navbar-link label="About"></ads-navbar-link>
 *     </ads-nav-top>
 *     <ads-avatar slot="avatar" initials="TL"></ads-avatar>
 *   </ads-header>
 *
 *   <!-- Inside ads-header — dark variant -->
 *   <div style="background:#202020">
 *     <ads-header variant="dark" product-title="My App">
 *       <ads-nav-top slot="nav">
 *         <ads-navbar-link label="Overview" active></ads-navbar-link>
 *         <ads-navbar-link label="Services"></ads-navbar-link>
 *       </ads-nav-top>
 *     </ads-header>
 *   </div>
 *
 * ── ADRs ──────────────────────────────────────────────────────────────────
 *
 *   ADR-001 — max is a soft constraint
 *   Adding more than max links does not throw or warn. Excess links receive
 *   display:none via the slotchange handler. This avoids brittle runtime
 *   errors in CMS-driven nav builds where link counts are dynamic. Authors
 *   are responsible for keeping to 6 — the constraint is documented, not
 *   enforced by the engine.
 *
 *   ADR-002 — Two-level inverse propagation chain
 *   ads-header owns the decision to invert (based on its variant). It sets
 *   `inverse` on ads-nav-top. ads-nav-top then propagates inverse to its
 *   slotted ads-navbar-link children. This keeps each element responsible
 *   for exactly one level of propagation and avoids ads-header needing to
 *   know about the internal structure of ads-nav-top.
 *
 *   ADR-003 — Nested <nav> landmarks are acceptable
 *   When ads-nav-top is slotted into ads-header's nav slot, the shadow DOM
 *   produces nested <nav> elements. The outer nav (ads-header shadow DOM)
 *   has aria-label="Primary navigation"; the inner nav (ads-nav-top shadow DOM)
 *   has aria-label="Navigation links". Per ARIA spec, nested landmark roles
 *   are valid when each carries a unique accessible name. Screen readers surface
 *   both nav regions in the landmark list. This structure is preferred over
 *   flattening (which would require ads-header to import ads-nav-top internals).
 */

class AdsNavTop extends HTMLElement {

  // ─── Observed attributes ──────────────────────────────────────────────────

  static get observedAttributes() {
    return ['variant', 'inverse', 'max', 'layout'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    // Bind slotchange handler so the same reference can be removed on disconnect.
    this._handleSlotChange = this._handleSlotChange.bind(this);
    // layout="auto" — re-sync the links when the mobile breakpoint is crossed.
    this._handleMediaChange = this._syncLinks.bind(this);
    this._mq = window.matchMedia ? window.matchMedia('(max-width: 767px)') : null;
  }

  // ─── Attribute accessors ──────────────────────────────────────────────────

  get variant() {
    var v = this.getAttribute('variant');
    return ['default', 'brand', 'dark'].includes(v) ? v : 'default';
  }

  get inverse() { return this.hasAttribute('inverse'); }

  get layout() {
    var v = this.getAttribute('layout');
    return ['horizontal', 'stacked', 'auto'].includes(v) ? v : 'horizontal';
  }

  // True when the links should render stacked — layout="stacked", or
  // layout="auto" at the mobile breakpoint (<= 767px).
  get _isStacked() {
    return this.layout === 'stacked' || (this.layout === 'auto' && !!(this._mq && this._mq.matches));
  }

  get max() {
    var v = parseInt(this.getAttribute('max'), 10);
    return isNaN(v) || v < 1 ? 6 : v;
  }

  // True when links should render in white text — either explicitly set or
  // implied by a surface variant that carries its own dark background.
  get _shouldInverse() {
    return this.inverse || this.variant === 'brand' || this.variant === 'dark';
  }

  // ─── Lifecycle ────────────────────────────────────────────────────────────

  connectedCallback() {
    this._render();
    this._wireSlotListener();
    // Run an initial sync so pre-slotted children get the correct inverse state.
    this._syncLinks();
    if (this._mq) this._mq.addEventListener('change', this._handleMediaChange);
  }

  disconnectedCallback() {
    var slot = this.shadowRoot && this.shadowRoot.querySelector('slot');
    if (slot) slot.removeEventListener('slotchange', this._handleSlotChange);
    if (this._mq) this._mq.removeEventListener('change', this._handleMediaChange);
  }

  attributeChangedCallback() {
    if (this.isConnected) {
      // Only re-render the shell when variant changes (class name updates).
      // inverse and max changes only need a sync — no full re-render needed.
      this._render();
      this._wireSlotListener();
      this._syncLinks();
    }
  }

  // ─── Slot wiring ──────────────────────────────────────────────────────────

  _wireSlotListener() {
    var slot = this.shadowRoot && this.shadowRoot.querySelector('slot');
    if (!slot) return;
    // Remove then re-add to avoid duplicate listeners after re-renders.
    slot.removeEventListener('slotchange', this._handleSlotChange);
    slot.addEventListener('slotchange', this._handleSlotChange);
  }

  _handleSlotChange() {
    this._syncLinks();
  }

  // ─── Inverse + max sync ───────────────────────────────────────────────────

  _syncLinks() {
    var slot = this.shadowRoot && this.shadowRoot.querySelector('slot');
    if (!slot) return;

    var shouldInverse = this._shouldInverse;
    var stacked       = this._isStacked;
    var maxVisible    = this.max;

    // Reflect the resolved layout on the inner nav so the CSS can stack it
    // (layout="auto" resolves via the media query, not an attribute).
    var nav = this.shadowRoot.querySelector('.nav-top');
    if (nav) nav.classList.toggle('nav-top--stacked', stacked);
    this.toggleAttribute('data-stacked', stacked);
    var self          = this;

    // assignedElements() returns only direct slotted children — not descendants.
    var assigned = slot.assignedElements();

    assigned.forEach(function(el, index) {
      var tag = el.tagName && el.tagName.toLowerCase();

      // ── Max visibility enforcement ────────────────────────────────────────
      // Hide links beyond the max count (ADR-001: soft constraint, no throw).
      if (index >= maxVisible) {
        el.style.display = 'none';
        return;
      } else {
        el.style.display = '';
      }

      // ── Inverse propagation (ADR-002, ADR-005) ────────────────────────────
      // Only propagate to ads-navbar-link — a direct child, or the trigger
      // link of a slotted <ads-dropdown>. Other slotted content is unchanged.
      var link = self._linkFor(el);
      if (link) {
        if (shouldInverse) {
          link.setAttribute('inverse', '');
        } else {
          link.removeAttribute('inverse');
        }
        // Stacked (mobile) layout — the link fills its row, left-aligns its
        // label and right-aligns a dropdown icon.
        link.toggleAttribute('stacked', stacked);
      }
      // A wrapping ads-dropdown is inline-block; in the stacked layout it
      // must fill the row like a bare link does.
      if (tag === 'ads-dropdown') el.style.display = stacked ? 'block' : '';
    });

    // Wire click listeners on ads-navbar-link children so we can fire
    // ads-nav-top-change events from this container element.
    self._wireNavLinkListeners(assigned);
  }

  // ─── Click event relay ────────────────────────────────────────────────────

  _wireNavLinkListeners(elements) {
    var self = this;

    // Store references so we can remove old listeners before re-wiring.
    // _navLinkRefs tracks { el, handler } pairs across renders.
    if (!this._navLinkRefs) this._navLinkRefs = [];

    // Remove all previously-attached listeners.
    this._navLinkRefs.forEach(function(ref) {
      ref.el.removeEventListener('click', ref.handler);
      ref.el.removeEventListener('ads-navlink-toggle', ref.handler);
      if (ref.dropdown) {
        ref.dropdown.removeEventListener('ads-open',  ref.onOpen);
        ref.dropdown.removeEventListener('ads-close', ref.onClose);
      }
    });
    this._navLinkRefs = [];

    elements.forEach(function(wrapper, index) {
      var el = self._linkFor(wrapper);
      if (!el) return;

      // For dropdown links, relay ads-navlink-toggle. For plain links, relay click.
      // Both fire the same ads-nav-top-change event with { label, index }.
      var handler = function() {
        self.dispatchEvent(new CustomEvent('ads-nav-top-change', {
          bubbles:  true,
          composed: true,
          detail:   { label: el.getAttribute('label') || '', index: index }
        }));
      };

      el.addEventListener('ads-navlink-toggle', handler);
      // Also listen to plain clicks (non-dropdown links don't fire ads-navlink-toggle).
      el.addEventListener('click', handler);

      var ref = { el: el, handler: handler };
      // Wrapped dropdown: the panel can close without a link click (Escape,
      // click outside, choosing an item), so mirror its state onto the link's
      // `open` attribute — that drives the chevron rotation.
      if (wrapper !== el) {
        ref.dropdown = wrapper;
        ref.onOpen   = function() { el.setAttribute('open', ''); };
        ref.onClose  = function() { el.removeAttribute('open'); };
        wrapper.addEventListener('ads-open',  ref.onOpen);
        wrapper.addEventListener('ads-close', ref.onClose);
      }
      self._navLinkRefs.push(ref);
    });
  }

  /**
   * Returns the ads-navbar-link a slotted element represents: the element
   * itself, or the slot="trigger" link of a wrapping <ads-dropdown>.
   * Anything else returns null and is left untouched.
   */
  _linkFor(el) {
    var tag = el && el.tagName && el.tagName.toLowerCase();
    if (tag === 'ads-navbar-link') return el;
    if (tag === 'ads-dropdown') return el.querySelector(':scope > ads-navbar-link[slot="trigger"]');
    return null;
  }

  // ─── Rendering ───────────────────────────────────────────────────────────

  _render() {
    this.shadowRoot.innerHTML = '<style>' + this._css() + '</style>' + this._html();
  }

  _html() {
    var variant = this._escape(this.variant);
    return (
      '<nav class="nav-top nav-top--' + variant + '" part="nav" aria-label="Navigation links">' +
        '<slot></slot>' +
      '</nav>'
    );
  }

  _css() {
    return `
      /* Host renders as inline-flex to sit naturally alongside header content.
         display:contents is intentionally avoided — it breaks CSS part targeting. */
      :host {
        display:     inline-flex;
        align-items: stretch;
      }

      /* ── Nav container ───────────────────────────────────────────────────────
         Horizontal row. Gap uses the header navigation token so spacing is
         consistent with the ADS spec (default: --global-gap-sm = 8px).        */
      .nav-top {
        display:     flex;
        align-items: center;
        gap:         var(--header-navigation-gap, 0px);
        list-style:  none;
        margin:      0;
        padding:     0;
      }

      /* ── Stacked (mobile) layout ─────────────────────────────────────────────
         layout="stacked", or layout="auto" at <= 767px. One link per row, full
         width, no gap; each ads-navbar-link gets the stacked attribute (left-
         aligned label, right-aligned dropdown icon, left accent bar).
         data-stacked is set on the host by _syncLinks with the resolved state. */
      :host([data-stacked]) {
        display: flex;
        width:   100%;
      }
      .nav-top--stacked {
        flex-direction: column;
        align-items:    stretch;
        width:          100%;
        gap:            0;
      }
      .nav-top--stacked.nav-top--brand,
      .nav-top--stacked.nav-top--dark {
        padding: 8px 24px;
      }

      /* ── Surface variants (standalone use only) ──────────────────────────────
         When used inside ads-header, the header provides the surface — these
         background rules have no visible effect inside a header.               */

      /* default — transparent; links render dark on light surfaces */
      .nav-top--default {
        background: transparent;
      }

      /* brand — brand gradient; triggers inverse (white) text on links */
      .nav-top--brand {
        background: radial-gradient(
          ellipse at 70% 25%,
          var(--color-brand-core-300, #A100FF) 0%,
          var(--color-brand-core-400, #7500C0) 40%,
          var(--color-brand-core-500, #460073) 75%
        );
        padding: 0 24px;
      }

      /* dark — dark surface; triggers inverse (white) text on links */
      .nav-top--dark {
        background: var(--color-neutral-500, #202020);
        padding: 0 24px;
      }
    `;
  }

  /** HTML-escapes string values to prevent injection via attribute text. */
  _escape(str) {
    return String(str)
      .replace(/&/g,  '&amp;')
      .replace(/</g,  '&lt;')
      .replace(/>/g,  '&gt;')
      .replace(/"/g,  '&quot;');
  }
}

customElements.define('ads-nav-top', AdsNavTop);
