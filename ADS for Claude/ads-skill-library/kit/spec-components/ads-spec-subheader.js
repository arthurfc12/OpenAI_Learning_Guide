/**
 * ADS Subheader — <ads-subheader>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * Secondary navigation bar displayed immediately beneath the application header.
 * Provides a section title and/or local navigation tabs for the current app area.
 * Composes ads-navbar-link for slotted tab navigation.
 *
 * The subheader automatically propagates the `inverse` attribute to all slotted
 * ads-navbar-link children when variant is "dark" or "inverse", so consumers only
 * need to set the subheader's variant — not each tab link individually.
 *
 * No ES module imports or external dependencies. Load with plain <script> tags.
 * Ensure ads-spec-navbar-link.js is loaded before ads-spec-subheader.js.
 *
 * ── Overflow / max-links ──────────────────────────────────────────────────────
 *   Maximum 6 links are shown inline in the tab bar at any time.
 *   When more than 6 ads-navbar-link elements are slotted, links 7+ are hidden
 *   from the tab bar and collected into a "More" dropdown that appears at the
 *   far right of the subheader.
 *
 * ── Mobile / tablet condensed navigation (≤ 1024px) ─────────────────────────
 *   Below 1024px the full tab row is hidden and replaced by:
 *     • A compact button showing the label of the currently active link.
 *       Tapping it opens a full-width dropdown panel listing links 1–6.
 *     • A "More" button (only when total links > 6) that opens a compact
 *       dropdown containing links 7+.
 *   Tapping any link in either panel updates the active state and closes
 *   the panel. Clicking anywhere outside closes all open panels.
 *
 * ── Sizes ─────────────────────────────────────────────────────────────────────
 *   md       64px height, 40px horizontal padding (default)
 *   sm       48px height, 40px horizontal padding
 *   mobile   48px height, 24px horizontal padding (kept for API compatibility;
 *            the condensed nav now activates automatically at ≤1024px regardless)
 *
 * ── Attributes ────────────────────────────────────────────────────────────────
 *   title          {string}                          default: ""
 *                  Section title shown on the left. Empty = no title rendered.
 *
 *   variant        "light" | "dark" | "inverse"      default: "light"
 *                  Surface variant.
 *                  light   -- neutral-100 fill (#F1F1EF), dark text.
 *                  dark    -- neutral-500 fill (#202020), white text, inverse tabs.
 *                  inverse -- transparent bg (caller supplies dark/gradient surface),
 *                             white text, inverse tabs.
 *
 *   size           "md" | "sm" | "mobile"            default: "md"
 *                  Height and horizontal padding variant.
 *
 *   border         {boolean}                         default: absent
 *                  1px bottom border. Color adapts to variant.
 *
 *   mobile-label   {string}                          default: "Open"
 *                  Fallback label for the condensed nav button when no link
 *                  is active. Replaces the old Open/Close button label.
 *
 *   layout         "fluid" | "fixed-wide"                   optional
 *                  Lines the content row up with the page's grid type
 *                  (Foundations/Space.html › Choosing a grid type) — same
 *                  values and behaviour as ads-header's layout attribute.
 *                  Background stays full-bleed. Side padding = page margin
 *                  (--container-fluid-margin → 16 / 24 / 40 / 80px at
 *                  720 / 1280 / 1920px), replacing the size's padding;
 *                  cap = no cap / 1280px, padding included. Omit for the
 *                  original 1920px cap with 40px (24px mobile) padding.
 *                  On Fixed-narrow pages use fixed-wide.
 *
 * ── Slots ─────────────────────────────────────────────────────────────────────
 *   tabs       ads-navbar-link elements. Max 6 shown inline; overflow goes
 *              to the "More" dropdown. The subheader propagates "inverse"
 *              automatically for dark/inverse variants.
 *
 *   leading    Optional content before the title (icon button, back arrow, etc.)
 *
 *   trailing   Optional content after the tabs area (actions, secondary controls)
 *
 * ── Events ────────────────────────────────────────────────────────────────────
 *   ads-subheader-nav-change   A navigation link was selected (via tab click,
 *                              mobile panel, or More panel).
 *                              detail: { index: number, label: string }
 *                              bubbles: true, composed: true
 *
 *   ads-subheader-mobile-open  Mobile condensed button was clicked (toggle).
 *                              detail: { open: boolean }
 *                              bubbles: true, composed: true
 *
 * ── CSS Parts ─────────────────────────────────────────────────────────────────
 *   inner        Inner max-width flex row.
 *   title        Section title span.
 *   tabs         Desktop tabs container (wraps the "tabs" slot).
 *   mobile-nav   Mobile/tablet condensed nav wrapper.
 *   mobile-btn   Mobile condensed trigger button.
 *   more-btn     "More" overflow button.
 *   trailing     Trailing slot container.
 *
 * ── Shadow DOM layout ─────────────────────────────────────────────────────────
 *   <header class="subheader subheader--{size} subheader--{variant} [subheader--border]">
 *     <div class="subheader__inner" part="inner">
 *       <slot name="leading"></slot>
 *       <span class="subheader__title" part="title">...</span>       (when title set)
 *       <div class="subheader__tabs" part="tabs">                    (desktop, flex:1)
 *         <slot name="tabs"></slot>
 *       </div>
 *       <div class="subheader__mobile-nav" part="mobile-nav">        (tablet/mobile)
 *         <button class="subheader__mobile-btn" part="mobile-btn">   (active label ▼)
 *         <div class="subheader__mobile-panel">...</div>             (links 1–6)
 *       </div>
 *       <div class="subheader__more">                                (when links > 6)
 *         <button class="subheader__more-btn" part="more-btn">More ▼</button>
 *         <div class="subheader__more-panel">...</div>               (links 7+)
 *       </div>
 *       <div class="subheader__trailing" part="trailing">
 *         <slot name="trailing"></slot>
 *       </div>
 *     </div>
 *   </header>
 */

class AdsSubheader extends HTMLElement {

  // ─── Observed attributes ──────────────────────────────────────────────────

  static get observedAttributes() {
    return ['title', 'variant', 'size', 'border', 'mobile-label', 'layout'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });

    // Bound handlers stored so they can be added and removed cleanly.
    this._handleMobileNavClick   = this._handleMobileNavClick.bind(this);
    this._handleMobilePanelClick = this._handleMobilePanelClick.bind(this);
    this._handleMoreBtnClick     = this._handleMoreBtnClick.bind(this);
    this._handleMorePanelClick   = this._handleMorePanelClick.bind(this);
    this._handleSlotChange       = this._handleSlotChange.bind(this);
    this._handleScroll           = this._handleScroll.bind(this);
    this._handleClickOutside     = this._handleClickOutside.bind(this);

    this._mobileOpen            = false;
    this._moreOpen              = false;
    this._scrollFadeActive      = false;
    this._scrollRafPending      = false;
  }

  // ─── Attribute accessors ──────────────────────────────────────────────────

  get title()        { return this.getAttribute('title') || ''; }
  get variant() {
    var v = this.getAttribute('variant');
    return ['light', 'dark', 'inverse'].includes(v) ? v : 'light';
  }
  get size() {
    var s = this.getAttribute('size');
    return ['md', 'sm', 'mobile'].includes(s) ? s : 'md';
  }
  get border()       { return this.hasAttribute('border'); }
  // "fluid" | "fixed-wide" — page grid type for the inner
  // row. null (absent or unknown) keeps the original 1920px layout.
  get layout() {
    var l = this.getAttribute('layout');
    return ['fluid', 'fixed-wide'].includes(l) ? l : null;
  }
  get mobileLabel()  { return this.getAttribute('mobile-label') || 'Open'; }
  get _isInverse()   { return this.variant === 'dark' || this.variant === 'inverse'; }

  // ─── Lifecycle ────────────────────────────────────────────────────────────

  connectedCallback() {
    this._render();
    this._wireListeners();
    this._setupScrollFade();
    document.addEventListener('click', this._handleClickOutside, true);
  }

  attributeChangedCallback() {
    if (this.isConnected) {
      this._render();
      this._wireListeners();
      this._setupScrollFade();
    }
  }

  disconnectedCallback() {
    var slot = this.shadowRoot.querySelector('slot[name="tabs"]');
    if (slot) slot.removeEventListener('slotchange', this._handleSlotChange);
    document.removeEventListener('click', this._handleClickOutside, true);
    this._teardownScrollFade();
  }

  // ─── Read slotted link data ───────────────────────────────────────────────

  // Returns an array of plain objects describing each slotted ads-navbar-link.
  // The el reference lets callers update attributes directly on the source element.
  _getLinks() {
    var slot = this.shadowRoot ? this.shadowRoot.querySelector('slot[name="tabs"]') : null;
    if (!slot) return [];
    return slot.assignedElements()
      .filter(function(el) {
        return el.tagName && el.tagName.toLowerCase() === 'ads-navbar-link';
      })
      .map(function(el, i) {
        return {
          el:     el,
          label:  el.getAttribute('label') || '',
          active: el.hasAttribute('active'),
          index:  i
        };
      });
  }

  // ─── Sync: inverse propagation + overflow management + panel content ──────

  // Called after render, on slotchange, and after any link activation.
  // Handles: inverse propagation, overflow hiding, More panel, mobile label + panel.
  _syncAll() {
    var links     = this._getLinks();
    var isInverse = this._isInverse;
    var MAX       = 6; // maximum links shown inline in the tab bar

    // Propagate inverse and hide overflow links from the slot area.
    links.forEach(function(link, i) {
      if (isInverse) { link.el.setAttribute('inverse', ''); }
      else           { link.el.removeAttribute('inverse'); }

      // Links beyond MAX are hidden so they don't appear in the desktop tab bar.
      // They are still in the DOM and accessible via the More dropdown.
      link.el.style.display = i >= MAX ? 'none' : '';
    });

    // Show or hide the More overflow container based on whether there are
    // any links beyond the MAX threshold.
    var moreContainer = this.shadowRoot.querySelector('.subheader__more');
    if (moreContainer) {
      var overflowLinks = links.slice(MAX);
      if (overflowLinks.length > 0) {
        moreContainer.style.display = 'flex';
        this._buildMorePanel(overflowLinks);
      } else {
        moreContainer.style.display = 'none';
      }
    }

    // Update the mobile condensed nav.
    this._updateMobileLabel(links);
    this._buildMobilePanel(links.slice(0, MAX));
  }

  // Update the label in the mobile trigger button to show the active link name.
  _updateMobileLabel(links) {
    var labelEl = this.shadowRoot.querySelector('.subheader__mobile-label');
    if (!labelEl) return;
    var active = links.find(function(l) { return l.active; });
    // Fall back to fallback label if no link is active yet.
    labelEl.textContent = active ? active.label : this.mobileLabel;
  }

  // Build the mobile dropdown panel (links 1–MAX).
  _buildMobilePanel(links) {
    var panel = this.shadowRoot.querySelector('.subheader__mobile-panel');
    if (!panel) return;
    var self = this;
    panel.innerHTML = links.map(function(link) {
      var cls = 'subheader__mobile-item'
        + (link.active ? ' subheader__mobile-item--active' : '');
      return '<button class="' + cls + '" type="button" data-index="' + link.index + '">'
        + self._escapeHTML(link.label)
        + '</button>';
    }).join('');
  }

  // Build the More dropdown panel (links MAX+1 onwards).
  _buildMorePanel(overflowLinks) {
    var panel = this.shadowRoot.querySelector('.subheader__more-panel');
    if (!panel) return;
    var self = this;
    panel.innerHTML = overflowLinks.map(function(link) {
      var cls = 'subheader__more-item'
        + (link.active ? ' subheader__more-item--active' : '');
      return '<button class="' + cls + '" type="button" data-index="' + link.index + '">'
        + self._escapeHTML(link.label)
        + '</button>';
    }).join('');
  }

  // ─── Event handlers ───────────────────────────────────────────────────────

  // Mobile condensed trigger — toggles the full-width link panel.
  _handleMobileNavClick() {
    this._mobileOpen = !this._mobileOpen;
    if (this._moreOpen) {
      this._moreOpen = false;
      this._applyMoreState();
    }
    this._applyMobileState();

    this.dispatchEvent(new CustomEvent('ads-subheader-mobile-open', {
      bubbles: true, composed: true, detail: { open: this._mobileOpen }
    }));
  }

  // A link was tapped inside the mobile condensed panel.
  _handleMobilePanelClick(e) {
    var item = e.target.closest('.subheader__mobile-item');
    if (!item) return;
    var idx = parseInt(item.dataset.index, 10);
    this._activateLink(idx);
    this._closeAll();
  }

  // More button — toggles the overflow dropdown.
  _handleMoreBtnClick() {
    this._moreOpen = !this._moreOpen;
    if (this._mobileOpen) {
      this._mobileOpen = false;
      this._applyMobileState();
    }
    this._applyMoreState();
  }

  // A link was clicked inside the More dropdown.
  _handleMorePanelClick(e) {
    var item = e.target.closest('.subheader__more-item');
    if (!item) return;
    var idx = parseInt(item.dataset.index, 10);
    this._activateLink(idx);
    this._closeAll();
  }

  // Slot contents changed — re-sync everything.
  _handleSlotChange() {
    this._syncAll();
  }

  // Clicking outside the component closes all open panels.
  _handleClickOutside(e) {
    // composedPath includes shadow DOM elements — use it to detect clicks
    // outside the entire ads-subheader host element.
    if (!e.composedPath().includes(this)) {
      this._closeAll();
    }
  }

  // ─── Active link management ───────────────────────────────────────────────

  // Set the link at `idx` as active; remove active from all others.
  _activateLink(idx) {
    var slot = this.shadowRoot.querySelector('slot[name="tabs"]');
    if (!slot) return;
    var label = '';
    slot.assignedElements().forEach(function(el, i) {
      if (!el.tagName || el.tagName.toLowerCase() !== 'ads-navbar-link') return;
      if (i === idx) {
        el.setAttribute('active', '');
        label = el.getAttribute('label') || '';
      } else {
        el.removeAttribute('active');
      }
    });
    this._syncAll();
    this.dispatchEvent(new CustomEvent('ads-subheader-nav-change', {
      bubbles: true, composed: true, detail: { index: idx, label: label }
    }));
  }

  // ─── Panel open/close state ───────────────────────────────────────────────

  _applyMobileState() {
    var btn   = this.shadowRoot.querySelector('.subheader__mobile-btn');
    var panel = this.shadowRoot.querySelector('.subheader__mobile-panel');
    if (btn)   {
      btn.setAttribute('aria-expanded', String(this._mobileOpen));
      btn.classList.toggle('subheader__mobile-btn--open', this._mobileOpen);
    }
    if (panel) panel.classList.toggle('subheader__mobile-panel--open', this._mobileOpen);
  }

  _applyMoreState() {
    var btn   = this.shadowRoot.querySelector('.subheader__more-btn');
    var panel = this.shadowRoot.querySelector('.subheader__more-panel');
    if (btn)   {
      btn.setAttribute('aria-expanded', String(this._moreOpen));
      btn.classList.toggle('subheader__more-btn--open', this._moreOpen);
    }
    if (panel) panel.classList.toggle('subheader__more-panel--open', this._moreOpen);
  }

  _closeAll() {
    this._mobileOpen = false;
    this._moreOpen   = false;
    this._applyMobileState();
    this._applyMoreState();
  }

  // ─── Scroll-fade ──────────────────────────────────────────────────────────

  _setupScrollFade() {
    var self = this;
    this._teardownScrollFade();
    requestAnimationFrame(function() {
      var pos = getComputedStyle(self).position;
      if (pos === 'fixed' && self.variant === 'inverse') {
        self._scrollFadeActive = true;
        window.addEventListener('scroll', self._handleScroll, { passive: true });
        self._updateScrollFade();
      }
    });
  }

  _teardownScrollFade() {
    if (this._scrollFadeActive) {
      window.removeEventListener('scroll', this._handleScroll);
      var inner = this.shadowRoot.querySelector('.subheader');
      if (inner) inner.classList.remove('subheader--scrolled-bg');
      this._scrollFadeActive = false;
    }
  }

  _handleScroll() {
    if (this._scrollRafPending) return;
    this._scrollRafPending = true;
    var self = this;
    requestAnimationFrame(function() {
      self._scrollRafPending = false;
      self._updateScrollFade();
    });
  }

  _updateScrollFade() {
    var inner = this.shadowRoot.querySelector('.subheader');
    if (!inner) return;
    var scrolled = (window.pageYOffset || document.documentElement.scrollTop) > 10;
    inner.classList.toggle('subheader--scrolled-bg', scrolled);
  }

  // ─── Rendering ───────────────────────────────────────────────────────────

  _render() {
    this._mobileOpen = false;
    this._moreOpen   = false;
    this.shadowRoot.innerHTML = '<style>' + this._css() + '</style>' + this._html();
    this._syncAll();
  }

  _wireListeners() {
    var slot       = this.shadowRoot.querySelector('slot[name="tabs"]');
    var mobileBtn  = this.shadowRoot.querySelector('.subheader__mobile-btn');
    var mobilePanel = this.shadowRoot.querySelector('.subheader__mobile-panel');
    var moreBtn    = this.shadowRoot.querySelector('.subheader__more-btn');
    var morePanel  = this.shadowRoot.querySelector('.subheader__more-panel');

    if (slot)        slot.addEventListener('slotchange', this._handleSlotChange);
    if (mobileBtn)   mobileBtn.addEventListener('click', this._handleMobileNavClick);
    if (mobilePanel) mobilePanel.addEventListener('click', this._handleMobilePanelClick);
    if (moreBtn)     moreBtn.addEventListener('click', this._handleMoreBtnClick);
    if (morePanel)   morePanel.addEventListener('click', this._handleMorePanelClick);
  }

  _html() {
    var size    = this._escape(this.size);
    var variant = this._escape(this.variant);

    var classes = 'subheader subheader--' + size + ' subheader--' + variant
      + (this.border ? ' subheader--border' : '')
      // subheader--layout-{type} — inner row follows the page grid tokens
      + (this.layout ? ' subheader--layout-' + this.layout : '');

    var titleHtml = this.title
      ? '<span class="subheader__title" part="title">' + this._escape(this.title) + '</span>'
      : '';

    // Chevron SVG — reused in both mobile trigger and More button.
    var chevronSvg = '<svg class="subheader__chevron" width="14" height="14" viewBox="0 0 24 24"'
      + ' fill="none" stroke="currentColor" stroke-width="1.5"'
      + ' stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
      + '<path d="M6 9l6 6 6-6"/></svg>';

    return '\n'
      + '      <header class="' + classes + '" role="banner">\n'
      + '        <div class="subheader__inner" part="inner">\n'

      // Leading slot
      + '          <slot name="leading"></slot>\n'

      // Section title (omitted when empty)
      + '          ' + titleHtml + '\n'

      // Desktop tab area — hidden below 1024px via CSS
      + '          <div class="subheader__tabs" part="tabs">\n'
      + '            <slot name="tabs"></slot>\n'
      + '          </div>\n'

      // Mobile / tablet condensed nav — hidden above 1024px via CSS
      + '          <div class="subheader__mobile-nav" part="mobile-nav">\n'
      + '            <button class="subheader__mobile-btn" part="mobile-btn"\n'
      + '                    type="button" aria-expanded="false" aria-haspopup="menu">\n'
      + '              <span class="subheader__mobile-label"></span>\n'  // populated by _syncAll
      + '              ' + chevronSvg + '\n'
      + '            </button>\n'
      + '            <div class="subheader__mobile-panel" role="menu" aria-label="Navigation">\n'
      + '              <!-- populated by _buildMobilePanel -->\n'
      + '            </div>\n'
      + '          </div>\n'

      // More overflow container — hidden by default; JS shows it when links > 6
      + '          <div class="subheader__more" style="display:none">\n'
      + '            <button class="subheader__more-btn" part="more-btn"\n'
      + '                    type="button" aria-expanded="false" aria-haspopup="menu">\n'
      + '              More\n'
      + '              ' + chevronSvg + '\n'
      + '            </button>\n'
      + '            <div class="subheader__more-panel" role="menu" aria-label="More navigation">\n'
      + '              <!-- populated by _buildMorePanel -->\n'
      + '            </div>\n'
      + '          </div>\n'

      // Trailing slot
      + '          <div class="subheader__trailing" part="trailing">\n'
      + '            <slot name="trailing"></slot>\n'
      + '          </div>\n'

      + '        </div>\n'
      + '      </header>\n';
  }

  _css() {
    // NOTE: no backtick characters inside this string — they would terminate
    // the template literal in the method that calls _css().
    return '\n'

      // ── Host ──────────────────────────────────────────────────────────────
      // position:relative makes the mobile panel (position:absolute, top:100%)
      // drop below the full subheader bar rather than the nearest positioned ancestor.
      + '      :host {\n'
      + '        display:  block;\n'
      + '        width:    100%;\n'
      + '        position: relative;\n'
      + '      }\n'

      // ── Subheader shell ───────────────────────────────────────────────────
      + '      .subheader {\n'
      + '        width:      100%;\n'
      + '        box-sizing: border-box;\n'
      + '      }\n'

      // ── Surface variants ──────────────────────────────────────────────────
      + '      .subheader--light   { background: var(--color-neutral-100, #F1F1EF); }\n'
      + '      .subheader--dark    { background: var(--color-neutral-500, #202020); }\n'
      + '      .subheader--inverse { background: transparent; }\n'

      // ── Bottom border ─────────────────────────────────────────────────────
      + '      .subheader--light.subheader--border   { border-bottom: 1px solid var(--color-neutral-200, #CFCFCF); }\n'
      + '      .subheader--dark.subheader--border    { border-bottom: 1px solid rgba(255,255,255,0.15); }\n'
      + '      .subheader--inverse.subheader--border { border-bottom: 1px solid rgba(255,255,255,0.20); }\n'

      // ── Inner row ─────────────────────────────────────────────────────────
      // Flex row containing all parts. 1920px max-width matches other ADS bars.
      + '      .subheader__inner {\n'
      + '        display:     flex;\n'
      + '        align-items: center;\n'
      + '        width:       100%;\n'
      + '        max-width:   1920px;\n'
      + '        margin:      0 auto;\n'
      + '        padding:     0 40px;\n'
      + '        box-sizing:  border-box;\n'
      + '      }\n'

      // ── Heights ───────────────────────────────────────────────────────────
      + '      .subheader--md .subheader__inner     { height: 64px; }\n'
      + '      .subheader--sm .subheader__inner     { height: 48px; }\n'
      + '      .subheader--mobile .subheader__inner { height: 48px; padding: 0 24px; }\n'

      // ── Section title ─────────────────────────────────────────────────────
      + '      .subheader__title {\n'
      + '        font-family:  var(--font-brand, "Graphik", Arial, sans-serif);\n'
      + '        font-size:    16px;\n'
      + '        font-weight:  600;\n'
      + '        line-height:  24px;\n'
      + '        white-space:  nowrap;\n'
      + '        flex-shrink:  0;\n'
      + '        margin-right: 16px;\n'
      + '      }\n'
      + '      .subheader--light .subheader__title           { color: var(--color-neutral-black, #000000); }\n'
      + '      .subheader--dark .subheader__title,\n'
      + '      .subheader--inverse .subheader__title         { color: var(--color-neutral-white, #FFFFFF); }\n'

      // ── Desktop tabs container ────────────────────────────────────────────
      // flex:1 absorbs all available horizontal space.
      // The slot holds up to MAX_INLINE (6) ads-navbar-link elements — JS hides the rest.
      + '      .subheader__tabs {\n'
      + '        display:         flex;\n'
      + '        align-items:     center;\n'
      + '        justify-content: flex-end;\n'
      + '        flex:            1;\n'
      + '      }\n'

      // ── Mobile / tablet condensed nav ─────────────────────────────────────
      // Hidden on desktop (>1024px); takes flex:1 on mobile.
      // The mobile-panel drops down from the :host (position:relative above).
      + '      .subheader__mobile-nav {\n'
      + '        display:     none;\n'
      + '        align-items: center;\n'
      + '        flex:        1;\n'
      + '        position:    relative;\n'
      + '      }\n'

      // ── Mobile trigger button ─────────────────────────────────────────────
      + '      .subheader__mobile-btn {\n'
      + '        display:         flex;\n'
      + '        align-items:     center;\n'
      + '        gap:             6px;\n'
      + '        height:          40px;\n'
      + '        padding:         0 12px 0 0;\n'
      + '        background:      transparent;\n'
      + '        border:          none;\n'
      + '        border-radius:   0;\n'
      + '        cursor:          pointer;\n'
      + '        font-family:     var(--font-brand, "Graphik", Arial, sans-serif);\n'
      + '        font-size:       14px;\n'
      + '        font-weight:     600;\n'
      + '        white-space:     nowrap;\n'
      + '        transition:      color var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1));\n'
      + '        outline:         none;\n'
      + '        -webkit-appearance: none;\n'
      + '        appearance:         none;\n'
      + '      }\n'
      + '      .subheader--light .subheader__mobile-btn           { color: var(--color-brand-300, #A100FF); }\n'
      + '      .subheader--dark .subheader__mobile-btn,\n'
      + '      .subheader--inverse .subheader__mobile-btn         { color: var(--color-neutral-white, #FFFFFF); }\n'
      + '      .subheader__mobile-btn:focus-visible {\n'
      + '        outline:        2px solid var(--color-brand-300, #A100FF);\n'
      + '        outline-offset: 2px;\n'
      + '      }\n'
      + '      .subheader--dark .subheader__mobile-btn:focus-visible,\n'
      + '      .subheader--inverse .subheader__mobile-btn:focus-visible { outline-color: #FFFFFF; }\n'

      // ── Chevron icon ──────────────────────────────────────────────────────
      // Shared by both the mobile trigger and the More button.
      // Rotates 180deg when the --open modifier is active on the parent button.
      + '      .subheader__chevron {\n'
      + '        flex-shrink: 0;\n'
      + '        transition:  transform var(--duration-moderate, 300ms) var(--easing-moderate, cubic-bezier(0, 0, 0.58, 1));\n'
      + '      }\n'
      + '      .subheader__mobile-btn--open .subheader__chevron,\n'
      + '      .subheader__more-btn--open   .subheader__chevron { transform: rotate(180deg); }\n'

      // ── Mobile dropdown panel ─────────────────────────────────────────────
      // Full-width panel anchored to the :host bottom edge.
      // Background matches subheader variant. Hidden until --open is applied.
      + '      .subheader__mobile-panel {\n'
      + '        display:        none;\n'
      + '        position:       absolute;\n'
      + '        top:            100%;\n'
      + '        left:           -40px;\n'    /* extend to the inner row's left edge */
      + '        right:          -40px;\n'   /* extend to the inner row's right edge */
      + '        z-index:        var(--z-nav, 100);\n'
      + '        flex-direction: column;\n'
      + '        padding:        var(--spacing-8, 8px) 0;\n'
      + '      }\n'
      // mobile size uses tighter horizontal padding — offset must match
      + '      .subheader--mobile .subheader__mobile-panel {\n'
      + '        left:  -24px;\n'
      + '        right: -24px;\n'
      + '      }\n'
      + '      .subheader__mobile-panel--open { display: flex; }\n'

      // Panel backgrounds per variant
      + '      .subheader--light .subheader__mobile-panel {\n'
      + '        background:  var(--color-neutral-white, #FFFFFF);\n'
      + '        border-top:  1px solid var(--color-neutral-200, #CFCFCF);\n'
      + '        box-shadow:  var(--shadow-md, 0 4px 12px rgba(0,0,0,0.12));\n'
      + '      }\n'
      + '      .subheader--dark .subheader__mobile-panel {\n'
      + '        background:  var(--color-neutral-500, #202020);\n'
      + '        border-top:  1px solid rgba(255,255,255,0.12);\n'
      + '        box-shadow:  0 4px 12px rgba(0,0,0,0.4);\n'
      + '      }\n'
      + '      .subheader--inverse .subheader__mobile-panel {\n'
      + '        background:  rgba(38, 0, 70, 0.97);\n'
      + '        border-top:  1px solid rgba(255,255,255,0.15);\n'
      + '        box-shadow:  0 4px 12px rgba(0,0,0,0.4);\n'
      + '      }\n'

      // ── Mobile panel link items ───────────────────────────────────────────
      // Full-width buttons with a 48px touch target. Active item gets a left
      // accent bar (brand-300 on light; white on dark/inverse).
      + '      .subheader__mobile-item {\n'
      + '        display:         flex;\n'
      + '        align-items:     center;\n'
      + '        width:           100%;\n'
      + '        min-height:      var(--spacing-48, 48px);\n'
      + '        padding:         0 var(--spacing-24, 24px);\n'
      + '        background:      transparent;\n'
      + '        border:          none;\n'
      + '        border-radius:   0;\n'
      + '        text-align:      left;\n'
      + '        cursor:          pointer;\n'
      + '        font-family:     var(--font-brand, "Graphik", Arial, sans-serif);\n'
      + '        font-size:       var(--typeramp-body-md-font-size, 16px);\n'
      + '        font-weight:     400;\n'
      + '        line-height:     1.5;\n'
      + '        border-left:     3px solid transparent;\n'
      + '        transition:      background var(--duration-fast, 150ms), color var(--duration-fast, 150ms);\n'
      + '        outline:         none;\n'
      + '      }\n'
      // Light variant item colors
      + '      .subheader--light .subheader__mobile-item              { color: var(--color-neutral-500, #202020); }\n'
      + '      .subheader--light .subheader__mobile-item:hover        { background: var(--color-neutral-100, #F1F1EF); }\n'
      + '      .subheader--light .subheader__mobile-item--active      { color: var(--color-brand-400, #7500C0); border-left-color: var(--color-brand-300, #A100FF); font-weight: 600; }\n'
      // Dark variant item colors
      + '      .subheader--dark .subheader__mobile-item               { color: var(--color-neutral-white, #FFFFFF); }\n'
      + '      .subheader--dark .subheader__mobile-item:hover         { background: rgba(255,255,255,0.08); }\n'
      + '      .subheader--dark .subheader__mobile-item--active       { color: #FFFFFF; border-left-color: var(--color-brand-300, #A100FF); font-weight: 600; }\n'
      // Inverse variant item colors
      + '      .subheader--inverse .subheader__mobile-item            { color: rgba(255,255,255,0.85); }\n'
      + '      .subheader--inverse .subheader__mobile-item:hover      { background: rgba(255,255,255,0.08); }\n'
      + '      .subheader--inverse .subheader__mobile-item--active    { color: #FFFFFF; border-left-color: #FFFFFF; font-weight: 600; }\n'
      // Focus ring
      + '      .subheader__mobile-item:focus-visible { outline: 2px solid var(--color-brand-300, #A100FF); outline-offset: -2px; }\n'

      // ── More overflow button ──────────────────────────────────────────────
      // Always at the far right of the inner row (flex-shrink:0 after the tab/mobile flex:1 areas).
      // Shown/hidden by JS depending on link count.
      + '      .subheader__more {\n'
      + '        position:    relative;\n'
      + '        align-items: center;\n'
      + '        flex-shrink: 0;\n'
      + '        margin-left: 4px;\n'
      + '      }\n'
      + '      .subheader__more-btn {\n'
      + '        display:         flex;\n'
      + '        align-items:     center;\n'
      + '        gap:             4px;\n'
      + '        height:          40px;\n'
      + '        padding:         0 12px;\n'
      + '        background:      transparent;\n'
      + '        border:          none;\n'
      + '        border-radius:   0;\n'
      + '        cursor:          pointer;\n'
      + '        font-family:     var(--font-brand, "Graphik", Arial, sans-serif);\n'
      + '        font-size:       14px;\n'
      + '        font-weight:     400;\n'
      + '        white-space:     nowrap;\n'
      + '        transition:      color var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1));\n'
      + '        outline:         none;\n'
      + '        -webkit-appearance: none;\n'
      + '        appearance:         none;\n'
      + '      }\n'
      + '      .subheader--light .subheader__more-btn           { color: var(--color-neutral-400, #555555); }\n'
      + '      .subheader--light .subheader__more-btn:hover     { color: var(--color-brand-400, #7500C0); }\n'
      + '      .subheader--dark .subheader__more-btn,\n'
      + '      .subheader--inverse .subheader__more-btn         { color: rgba(255,255,255,0.7); }\n'
      + '      .subheader--dark .subheader__more-btn:hover,\n'
      + '      .subheader--inverse .subheader__more-btn:hover   { color: #FFFFFF; }\n'
      // Active indicator: if any overflow link is active, the More button highlights
      + '      .subheader__more-btn--has-active {\n'
      + '        color:       var(--color-brand-300, #A100FF) !important;\n'
      + '        font-weight: 600;\n'
      + '      }\n'
      + '      .subheader__more-btn:focus-visible {\n'
      + '        outline:        2px solid var(--color-brand-300, #A100FF);\n'
      + '        outline-offset: 2px;\n'
      + '      }\n'

      // ── More dropdown panel ───────────────────────────────────────────────
      // Compact floating dropdown below the More button.
      // Always white background with shadow — it floats over page content.
      + '      .subheader__more-panel {\n'
      + '        display:        none;\n'
      + '        position:       absolute;\n'
      + '        top:            calc(100% + 4px);\n'
      + '        right:          0;\n'
      + '        min-width:      200px;\n'
      + '        z-index:        var(--z-nav, 100);\n'
      + '        flex-direction: column;\n'
      + '        background:     var(--color-neutral-white, #FFFFFF);\n'
      + '        border:         1px solid var(--color-neutral-200, #CFCFCF);\n'
      + '        box-shadow:     var(--shadow-md, 0 4px 16px rgba(0,0,0,0.14));\n'
      + '        padding:        var(--spacing-8, 8px) 0;\n'
      + '      }\n'
      + '      .subheader__more-panel--open { display: flex; }\n'

      // ── More panel items ──────────────────────────────────────────────────
      + '      .subheader__more-item {\n'
      + '        display:     flex;\n'
      + '        align-items: center;\n'
      + '        width:       100%;\n'
      + '        min-height:  40px;\n'
      + '        padding:     0 var(--spacing-16, 16px);\n'
      + '        background:  transparent;\n'
      + '        border:      none;\n'
      + '        border-left: 3px solid transparent;\n'
      + '        text-align:  left;\n'
      + '        cursor:      pointer;\n'
      + '        font-family: var(--font-brand, "Graphik", Arial, sans-serif);\n'
      + '        font-size:   14px;\n'
      + '        font-weight: 400;\n'
      + '        color:       var(--color-neutral-500, #202020);\n'
      + '        transition:  background var(--duration-fast, 150ms);\n'
      + '        outline:     none;\n'
      + '      }\n'
      + '      .subheader__more-item:hover        { background: var(--color-neutral-100, #F1F1EF); }\n'
      + '      .subheader__more-item--active      { color: var(--color-brand-400, #7500C0); border-left-color: var(--color-brand-300, #A100FF); font-weight: 600; }\n'
      + '      .subheader__more-item:focus-visible { outline: 2px solid var(--color-brand-300, #A100FF); outline-offset: -2px; }\n'

      // ── Trailing slot ─────────────────────────────────────────────────────
      + '      .subheader__trailing {\n'
      + '        display:     flex;\n'
      + '        align-items: center;\n'
      + '        flex-shrink: 0;\n'
      + '        margin-left: 8px;\n'
      + '      }\n'

      // ── Breakpoint: tablet / mobile (≤ 1024px) ───────────────────────────
      // Below 1024px: hide the desktop tab row, show the condensed mobile nav.
      // The More overflow button remains visible at all breakpoints.
      + '      @media (max-width: 1024px) {\n'
      + '        .subheader__tabs       { display: none; }\n'
      + '        .subheader__mobile-nav { display: flex; }\n'
      // On mobile the More panel should be full-width like the mobile panel
      + '        .subheader__more-panel {\n'
      + '          left:      0;\n'
      + '          right:     0;\n'
      + '          min-width: unset;\n'
      + '        }\n'
      + '        .subheader__more-item { font-size: 16px; min-height: 48px; padding: 0 24px; }\n'
      + '      }\n'

      // ── Scroll-fade background (inverse + fixed position only) ────────────
      + '      .subheader--inverse {\n'
      + '        transition: background var(--duration-moderate, 300ms) var(--easing-moderate, cubic-bezier(0, 0, 0.58, 1));\n'
      + '      }\n'
      + '      .subheader--inverse.subheader--scrolled-bg {\n'
      + '        background: rgba(70, 0, 115, 0.95);\n'
      + '      }\n'

      // ── Layout (layout attribute) — same rules as ads-header ─────────────
      // Side padding = page margin token (16 / 24 / 40 / 80px, switching at
      // 720 / 1280 / 1920px); cap = the grid type's max width, padding
      // included. Declared last so it beats the size rules above
      // (.subheader--mobile has the same specificity). The mobile panel's
      // negative offset tracks the padding so it still reaches the row edge.
      + '      .subheader--layout-fluid .subheader__inner,\n'
      + '      .subheader--layout-fixed-wide .subheader__inner {\n'
      + '        padding-inline: var(--container-fluid-margin, 40px);\n'
      + '      }\n'
      + '      .subheader--layout-fluid .subheader__mobile-panel,\n'
      + '      .subheader--layout-fixed-wide .subheader__mobile-panel {\n'
      + '        left:  calc(var(--container-fluid-margin, 40px) * -1);\n'
      + '        right: calc(var(--container-fluid-margin, 40px) * -1);\n'
      + '      }\n'
      + '      .subheader--layout-fluid .subheader__inner      { max-width: var(--container-fluid-max-width, 9999px); }\n'
      + '      .subheader--layout-fixed-wide .subheader__inner { max-width: var(--container-fixed-wide-max-width, 1280px); }\n';
  }

  // ─── Utilities ───────────────────────────────────────────────────────────

  // Escape for attribute values (double-quotes).
  _escape(str) {
    return String(str)
      .replace(/&/g,  '&amp;')
      .replace(/</g,  '&lt;')
      .replace(/>/g,  '&gt;')
      .replace(/"/g,  '&quot;');
  }

  // Escape for innerHTML content (angle brackets only needed here).
  _escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }
}

customElements.define('ads-subheader', AdsSubheader);
