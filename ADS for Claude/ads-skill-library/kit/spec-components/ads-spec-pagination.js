/**
 * ADS Pagination — <ads-pagination>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * Native Custom Element implementing the ADS Pagination spec.
 * Divides large data sets into discrete, navigable pages.
 * Three display types: Default (numbered list), Mini (prev/label/next),
 * and Jumper (direct page-number input field).
 *
 * No ES module imports or external dependencies. Load with a plain
 * <script src="ads-spec-pagination.js"></script> tag. Works from file://.
 *
 * ── Types ──────────────────────────────────────────────────────────────────
 *   default   Numbered page buttons with optional first/last buttons,
 *             items-indicator, and items-per-page dropdown.
 *   mini      Prev + "Page X of Y" label + Next — for compact spaces.
 *   jumper    Prev + numeric text input + "/" + total + Next — for quick
 *             jumping to any page number.
 *
 * ── Attributes ─────────────────────────────────────────────────────────────
 *   size              {string}  "sm"|"md"|"lg" — default "md"
 *   type              {string}  "default"|"mini"|"jumper" — default "default"
 *   total-pages       {number}  Total page count — default 10. Ignored when
 *                               total-items is set (the count is derived).
 *   current-page      {number}  1-based current page — default 1
 *   total-items       {number}  Raw item count. When set, the page count is
 *                               ceil(total-items / items-per-page), so it
 *                               follows items-per-page changes.
 *   items-per-page    {number}  Items per page (used in indicator + selector).
 *                               Changing it keeps the first visible item on
 *                               screen (current-page is recalculated).
 *   show-first-last   {boolean} Show ⏮ and ⏭ first/last page buttons
 *   show-items-indicator {boolean} Show "X–Y of Z items" text (Default only)
 *   show-items-per-page  {boolean} Show items-per-page dropdown (Default only)
 *
 * ── Events ─────────────────────────────────────────────────────────────────
 *   ads-page-change           bubbles: true, composed: true
 *                             detail: { page: number }
 *                             Fired when the active page changes for any reason.
 *
 *   ads-items-per-page-change bubbles: true, composed: true
 *                             detail: { itemsPerPage: number }
 *                             Fired when the user changes the items-per-page select.
 *
 * ── CSS Parts ──────────────────────────────────────────────────────────────
 *   base    The root <div> — target with ads-pagination::part(base) { }
 *
 * ── Usage ──────────────────────────────────────────────────────────────────
 *   <link rel="stylesheet" href="spec-tokens.css" />
 *   <script src="ads-spec-pagination.js"></script>
 *
 *   <!-- Default MD (numbered pages) -->
 *   <ads-pagination total-pages="20" current-page="1"></ads-pagination>
 *
 *   <!-- Mini — compact prev/label/next -->
 *   <ads-pagination type="mini" total-pages="10" current-page="3"></ads-pagination>
 *
 *   <!-- Jumper — direct page input, LG size -->
 *   <ads-pagination type="jumper" size="lg" total-pages="50"></ads-pagination>
 *
 *   <!-- Full-featured: first/last, indicator, items-per-page -->
 *   <ads-pagination
 *     total-pages="40" current-page="2"
 *     total-items="400" items-per-page="10"
 *     show-first-last show-items-indicator show-items-per-page>
 *   </ads-pagination>
 *
 *   <!-- Listen for navigation events -->
 *   <ads-pagination id="pg" total-pages="20"></ads-pagination>
 *   <script>
 *     document.getElementById('pg').addEventListener('ads-page-change', (e) => {
 *       console.log('navigated to page', e.detail.page);
 *     });
 *   </script>
 *
 *   <!-- Dark mode — set data-theme="dark" on any ancestor -->
 *   <div data-theme="dark">
 *     <ads-pagination total-pages="10"></ads-pagination>
 *   </div>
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


class AdsPagination extends HTMLElement {

  // ─── Observed attributes ──────────────────────────────────────────────────

  static get observedAttributes() {
    return [
      'size', 'type', 'total-pages', 'current-page',
      'total-items', 'items-per-page',
      'show-first-last', 'show-items-indicator', 'show-items-per-page'
    ];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    // Pre-bind all handlers so they can be added and removed across re-renders.
    this._onPrevClick   = this._onPrevClick.bind(this);
    this._onNextClick   = this._onNextClick.bind(this);
    this._onFirstClick  = this._onFirstClick.bind(this);
    this._onLastClick   = this._onLastClick.bind(this);
    this._onPageClick   = this._onPageClick.bind(this);
    this._onJumperKeydown = this._onJumperKeydown.bind(this);
    this._onJumperGoClick = this._onJumperGoClick.bind(this);
    this._onIppChange   = this._onIppChange.bind(this);
  }

  // ─── Attribute accessors ──────────────────────────────────────────────────

  get size()         { return this.getAttribute('size') || 'md'; }
  get type()         { return this.getAttribute('type') || 'default'; }
  get totalItems()   { return parseInt(this.getAttribute('total-items'),   10) || 0; }
  get itemsPerPage() { return Math.max(1, parseInt(this.getAttribute('items-per-page'), 10) || 10); }

  /**
   * Page count. Derived from total-items / items-per-page when an item count
   * is given — so it can never disagree with the items indicator (e.g.
   * "951–400 of 400 items") after items-per-page changes. Otherwise the
   * total-pages attribute (default 10).
   */
  get totalPages() {
    if (this.totalItems > 0) return Math.max(1, Math.ceil(this.totalItems / this.itemsPerPage));
    return Math.max(1, parseInt(this.getAttribute('total-pages'), 10) || 10);
  }

  get currentPage() {
    const raw = parseInt(this.getAttribute('current-page'), 10) || 1;
    // Clamp to valid range on read — the stored value might be stale after totalPages changes.
    return Math.min(Math.max(raw, 1), this.totalPages);
  }
  set currentPage(val) {
    this.setAttribute('current-page', String(Math.min(Math.max(val, 1), this.totalPages)));
  }

  get showFirstLast()       { return this.hasAttribute('show-first-last'); }
  get showItemsIndicator()  { return this.hasAttribute('show-items-indicator'); }
  get showItemsPerPage()    { return this.hasAttribute('show-items-per-page'); }

  // ─── Lifecycle ────────────────────────────────────────────────────────────

  connectedCallback()    {
    if (window.adsTheme) window.adsTheme.watch(this); this._render(); }
  disconnectedCallback() {
    if (window.adsTheme) window.adsTheme.unwatch(this); this._removeListeners(); }

  attributeChangedCallback(name, oldVal, newVal) {
    // Avoid re-render loops when we're setting current-page ourselves in _goTo.
    if (this.isConnected) this._render();
  }

  // ─── Page window algorithm ────────────────────────────────────────────────
  //
  // Builds the ordered list of page numbers (and 'gap' sentinels) to display.
  // When near either edge, show a continuous run of pages. In the middle,
  // show a window around current with gaps toward both edges.
  //
  // Examples for total=20:
  //   current=1  → [1, 2, 3, 4, 5, 6, 'gap', 20]
  //   current=10 → [1, 'gap', 8, 9, 10, 11, 12, 'gap', 20]
  //   current=18 → [1, 'gap', 14, 15, 16, 17, 18, 19, 20]

  _buildPageWindow(current, total) {
    // No ellipsis needed for small totals.
    if (total <= 9) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }

    const EDGE = 4;  // pages from each edge before switching to ellipsis mode

    if (current <= EDGE + 1) {
      // Near start — show a run from 1 to EDGE+2, then gap, then last page.
      const run = Array.from({ length: EDGE + 2 }, (_, i) => i + 1);
      return [...run, 'gap', total];
    }

    if (current >= total - EDGE) {
      // Near end — show first page, gap, then a run from total-EDGE-1 to total.
      const runStart = total - EDGE - 1;
      const run = Array.from({ length: EDGE + 2 }, (_, i) => runStart + i);
      return [1, 'gap', ...run];
    }

    // Middle — show first, gap, current±2, gap, last.
    const mid = [current - 2, current - 1, current, current + 1, current + 2];
    return [1, 'gap', ...mid, 'gap', total];
  }

  // ─── Event handlers ───────────────────────────────────────────────────────

  _onPrevClick()   { this._goTo(this.currentPage - 1); }
  _onNextClick()   { this._goTo(this.currentPage + 1); }
  _onFirstClick()  { this._goTo(1); }
  _onLastClick()   { this._goTo(this.totalPages); }

  _onPageClick(e) {
    const page = parseInt(e.currentTarget.dataset.page, 10);
    if (!isNaN(page)) this._goTo(page);
  }

  _onJumperKeydown(e) {
    if (e.key === 'Enter') this._jumperCommit();
  }

  _onJumperGoClick() {
    this._jumperCommit();
  }

  _jumperCommit() {
    const input = this.shadowRoot.querySelector('.pg__jumper-input');
    if (!input) return;
    const page = parseInt(input.value, 10);
    if (!isNaN(page)) this._goTo(page);
  }

  _onIppChange(e) {
    const val = parseInt(e.target.value, 10);
    if (isNaN(val) || val < 1) return;
    // Keep the first item of the current page on screen: item N lands on
    // page floor((N - 1) / newSize) + 1. Computed before items-per-page
    // changes, while currentPage still reflects the old page size.
    const firstItem = (this.currentPage - 1) * this.itemsPerPage + 1;
    const prevPage  = this.currentPage;
    this.setAttribute('items-per-page', String(val));
    // Clamped by the currentPage setter to the (possibly new) page count
    this.currentPage = Math.floor((firstItem - 1) / val) + 1;
    this.dispatchEvent(new CustomEvent('ads-items-per-page-change', {
      bubbles: true, composed: true, detail: { itemsPerPage: val }
    }));
    if (this.currentPage !== prevPage) {
      this.dispatchEvent(new CustomEvent('ads-page-change', {
        bubbles: true, composed: true, detail: { page: this.currentPage }
      }));
    }
  }

  // Navigate to a specific page, fire ads-page-change, and re-render.
  _goTo(page) {
    const clamped = Math.min(Math.max(page, 1), this.totalPages);
    if (clamped === this.currentPage) return;
    // Setting the attribute triggers attributeChangedCallback → _render.
    this.setAttribute('current-page', String(clamped));
    this.dispatchEvent(new CustomEvent('ads-page-change', {
      bubbles: true, composed: true, detail: { page: clamped }
    }));
  }

  // ─── Listener management ──────────────────────────────────────────────────

  _removeListeners() {
    const r = this.shadowRoot;
    r.querySelector('.pg__prev')?.removeEventListener('click', this._onPrevClick);
    r.querySelector('.pg__next')?.removeEventListener('click', this._onNextClick);
    r.querySelector('.pg__first')?.removeEventListener('click', this._onFirstClick);
    r.querySelector('.pg__last')?.removeEventListener('click', this._onLastClick);
    r.querySelectorAll('.pg__item').forEach(b =>
      b.removeEventListener('click', this._onPageClick));
    r.querySelector('.pg__jumper-input')?.removeEventListener('keydown', this._onJumperKeydown);
    r.querySelector('.pg__jumper-go')?.removeEventListener('click', this._onJumperGoClick);
    r.querySelector('.pg__ipp-select')?.removeEventListener('change', this._onIppChange);
  }

  _attachListeners() {
    const r = this.shadowRoot;
    r.querySelector('.pg__prev')?.addEventListener('click', this._onPrevClick);
    r.querySelector('.pg__next')?.addEventListener('click', this._onNextClick);
    r.querySelector('.pg__first')?.addEventListener('click', this._onFirstClick);
    r.querySelector('.pg__last')?.addEventListener('click', this._onLastClick);
    r.querySelectorAll('.pg__item').forEach(b =>
      b.addEventListener('click', this._onPageClick));
    r.querySelector('.pg__jumper-input')?.addEventListener('keydown', this._onJumperKeydown);
    r.querySelector('.pg__jumper-go')?.addEventListener('click', this._onJumperGoClick);
    r.querySelector('.pg__ipp-select')?.addEventListener('change', this._onIppChange);
  }

  // ─── Inline SVG icons ─────────────────────────────────────────────────────
  //
  // All icons are hand-coded SVG paths in the ADS stroke style (1.5px, round caps).
  // No external assets — the component is self-contained.

  _svgPrev(px) {
    return `<svg width="${px}" height="${px}" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" stroke-width="1.5" stroke-linecap="round"
      stroke-linejoin="round" aria-hidden="true">
      <polyline points="15 18 9 12 15 6"/>
    </svg>`;
  }

  _svgNext(px) {
    return `<svg width="${px}" height="${px}" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" stroke-width="1.5" stroke-linecap="round"
      stroke-linejoin="round" aria-hidden="true">
      <polyline points="9 18 15 12 9 6"/>
    </svg>`;
  }

  // First/last page: vertical bar + chevron (ADS skip-first / skip-last pattern).
  _svgFirst(px) {
    return `<svg width="${px}" height="${px}" viewBox="0 0 20 20" fill="none"
      stroke="currentColor" stroke-width="1.5" stroke-linecap="round"
      stroke-linejoin="round" aria-hidden="true">
      <line x1="4" y1="3" x2="4" y2="17"/>
      <polyline points="16 3 8 10 16 17"/>
    </svg>`;
  }

  _svgLast(px) {
    return `<svg width="${px}" height="${px}" viewBox="0 0 20 20" fill="none"
      stroke="currentColor" stroke-width="1.5" stroke-linecap="round"
      stroke-linejoin="round" aria-hidden="true">
      <line x1="16" y1="3" x2="16" y2="17"/>
      <polyline points="4 3 12 10 4 17"/>
    </svg>`;
  }

  // ─── HTML builders ────────────────────────────────────────────────────────

  _html() {
    const { size, type, currentPage, totalPages, totalItems, itemsPerPage,
            showFirstLast, showItemsIndicator, showItemsPerPage } = this;

    const atFirst  = currentPage === 1;
    const atLast   = currentPage === totalPages;
    const iconSize = size === 'lg' ? 24 : 20;           // icon px for nav buttons
    const iconFirst = size === 'lg' ? 20 : 16;          // icon px for first/last

    if (type === 'mini')   return this._htmlMini(atFirst, atLast, iconSize);
    if (type === 'jumper') return this._htmlJumper(atFirst, atLast, iconSize);
    return this._htmlDefault(atFirst, atLast, iconSize, iconFirst,
                             currentPage, totalPages, totalItems, itemsPerPage,
                             showFirstLast, showItemsIndicator, showItemsPerPage);
  }

  _htmlMini(atFirst, atLast, iconSize) {
    const { currentPage, totalPages } = this;
    return `
      <div class="pg pg--mini" part="base" role="navigation" aria-label="Pagination">
        <button class="pg__nav-btn pg__prev" aria-label="Previous page"
                ${atFirst ? 'disabled aria-disabled="true"' : ''}>
          ${this._svgPrev(iconSize)}
        </button>
        <span class="pg__mini-label" aria-live="polite">
          Page ${currentPage} of ${totalPages}
        </span>
        <button class="pg__nav-btn pg__next" aria-label="Next page"
                ${atLast ? 'disabled aria-disabled="true"' : ''}>
          ${this._svgNext(iconSize)}
        </button>
      </div>
    `;
  }

  _htmlJumper(atFirst, atLast, iconSize) {
    const { currentPage, totalPages } = this;
    return `
      <div class="pg pg--jumper" part="base" role="navigation" aria-label="Pagination">
        <button class="pg__nav-btn pg__prev" aria-label="Previous page"
                ${atFirst ? 'disabled aria-disabled="true"' : ''}>
          ${this._svgPrev(iconSize)}
        </button>
        <input class="pg__jumper-input" type="number"
               min="1" max="${totalPages}" value="${currentPage}"
               aria-label="Go to page (press Enter to navigate)" />
        <span class="pg__jumper-sep" aria-hidden="true">/</span>
        <span class="pg__jumper-total">${totalPages}</span>
        <button class="pg__nav-btn pg__next pg__jumper-go" aria-label="Next page"
                ${atLast ? 'disabled aria-disabled="true"' : ''}>
          ${this._svgNext(iconSize)}
        </button>
      </div>
    `;
  }

  _htmlDefault(atFirst, atLast, iconSize, iconFirst,
               current, total, totalItems, ipp,
               showFirstLast, showIndicator, showIpp) {

    // Build page-number buttons.
    const pageWindow = this._buildPageWindow(current, total);
    const pageButtons = pageWindow.map(p => {
      if (p === 'gap') {
        return `<span class="pg__gap" aria-hidden="true">&#8230;</span>`;
      }
      const active = p === current;
      return `
        <button class="pg__item${active ? ' pg__item--selected' : ''}"
                data-page="${p}"
                aria-label="Page ${p}${active ? ', current page' : ''}"
                ${active ? 'aria-current="page"' : ''}>
          ${p}
        </button>
      `;
    }).join('');

    // Items-indicator text: "10–20 of 100 items" or "Page X of Y" if no total-items.
    let indicatorHTML = '';
    if (showIndicator) {
      let text;
      if (totalItems > 0) {
        const start = (current - 1) * ipp + 1;
        const end   = Math.min(current * ipp, totalItems);
        text = `${start}–${end} of ${totalItems} items`;
      } else {
        text = `Page ${current} of ${total}`;
      }
      indicatorHTML = `<span class="pg__indicator" aria-live="polite">${text}</span>`;
    }

    // Items-per-page dropdown.
    let ippHTML = '';
    if (showIpp) {
      const opts = [5, 10, 20, 50].map(v =>
        `<option value="${v}"${v === ipp ? ' selected' : ''}>${v}</option>`
      ).join('');
      ippHTML = `
        <span class="pg__ipp">
          <label class="pg__ipp-label" for="pg-ipp-select">Items per page</label>
          <select class="pg__ipp-select" id="pg-ipp-select" aria-label="Items per page">
            ${opts}
          </select>
        </span>
      `;
    }

    return `
      <div class="pg pg--default" part="base" role="navigation" aria-label="Pagination">
        ${indicatorHTML}
        <div class="pg__wrapper">
          ${showFirstLast ? `
            <button class="pg__nav-btn pg__first" aria-label="First page"
                    ${atFirst ? 'disabled aria-disabled="true"' : ''}>
              ${this._svgFirst(iconFirst)}
            </button>
          ` : ''}
          <button class="pg__nav-btn pg__prev" aria-label="Previous page"
                  ${atFirst ? 'disabled aria-disabled="true"' : ''}>
            ${this._svgPrev(iconSize)}
          </button>
          ${pageButtons}
          <button class="pg__nav-btn pg__next" aria-label="Next page"
                  ${atLast ? 'disabled aria-disabled="true"' : ''}>
            ${this._svgNext(iconSize)}
          </button>
          ${showFirstLast ? `
            <button class="pg__nav-btn pg__last" aria-label="Last page"
                    ${atLast ? 'disabled aria-disabled="true"' : ''}>
              ${this._svgLast(iconFirst)}
            </button>
          ` : ''}
        </div>
        ${ippHTML}
      </div>
    `;
  }

  // ─── CSS ──────────────────────────────────────────────────────────────────

  _css() {
    return `
      :host { display: inline-block; }

      /* ── Component-level token cascade ────────────────────────────────────────
         Every visual property in this component is expressed as a custom property
         set here. All values reference existing semantic tokens from spec-tokens.css
         so the component responds automatically to theme overrides.

         Token mappings:
           pg-btn-bg-rest    → button-ghost-background-neutral-rested (transparent)
           pg-btn-bg-hover   → button-ghost-background-neutral-hover  (#CFCFCF)
           pg-btn-color      → button-ghost-text-neutral-rested (#555 — icon colour)
           pg-btn-hover      → button-ghost-text-neutral-hover  (#202020)
           pg-text           → color-neutral-500 (#202020 — page number text)
           pg-text-muted     → color-neutral-400 (#555555 — indicator text)
           pg-accent         → global-border-color-focus → color-brand-core-300 (#A100FF)
           pg-input-border   → form-input-border-rested → color-neutral-400
           pg-input-bg       → form-input-background-rested → color-neutral-white
      ───────────────────────────────────────────────────────────────────────── */
      .pg {
        --pg-btn-bg-rest:   var(--button-ghost-background-neutral-rested,  transparent);
        --pg-btn-bg-hover:  var(--button-ghost-background-neutral-hover,   #CFCFCF);
        --pg-btn-color:     var(--button-ghost-text-neutral-rested,  var(--color-neutral-400, #555555));
        --pg-btn-hover:     var(--button-ghost-text-neutral-hover,   var(--color-neutral-500, #202020));
        --pg-text:          var(--color-neutral-500, #202020);
        --pg-text-muted:    var(--color-neutral-400, #555555);
        --pg-accent:        var(--global-border-color-focus, var(--color-brand-core-300, #A100FF));
        --pg-focus-ring:    var(--global-border-color-focus, #A100FF);
        --pg-input-border:  var(--form-input-border-rested,  var(--color-neutral-400, #555555));
        --pg-input-bg:      var(--form-input-background-rested, #FFFFFF);
        --pg-input-text:    var(--color-neutral-500, #202020);

        display:     flex;
        align-items: center;
        gap:         var(--spacing-16, 16px);
        font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
        font-weight: 400;
        color:       var(--pg-text);
        flex-wrap:   wrap;
      }

      /* ── Size variants ────────────────────────────────────────────────────── */
      /* These drive button/item dimensions and font sizing for all child elements. */

      /* SM — 32px buttons, 14px text */
      :host([size="sm"]) .pg,
      .pg--mini:not([size]),
      :host(:not([size])) .pg { /* fallback handled below */ }

      :host([size="sm"]) .pg {
        --pg-btn-size:  var(--button-icon-width-sm, 32px);
        --pg-item-size: 32px;
        --pg-icon-size: 20px;
        --pg-font-size: var(--typeramp-body-sm-font-size, 14px);
        --pg-line-h:    var(--typeramp-body-sm-line-height, 22px);
        --pg-input-w:   var(--button-icon-width-sm, 32px);
        gap: var(--spacing-8, 8px);
      }

      /* MD — 40px buttons, 16px text (default size) */
      :host(:not([size])) .pg,
      :host([size="md"]) .pg {
        --pg-btn-size:  var(--button-icon-width-md, 40px);
        --pg-item-size: 40px;
        --pg-icon-size: 20px;
        --pg-font-size: var(--typeramp-body-md-font-size, 16px);
        --pg-line-h:    var(--typeramp-body-md-line-height, 24px);
        --pg-input-w:   var(--button-icon-width-md, 40px);
        gap: var(--spacing-16, 16px);
      }

      /* LG — 52px nav buttons, 48px page items, 18px text */
      :host([size="lg"]) .pg {
        --pg-btn-size:  var(--button-icon-width-lg, 52px);
        --pg-item-size: 48px;  /* page items are 48px; nav buttons are 52px */
        --pg-icon-size: 24px;
        --pg-font-size: var(--typeramp-body-lg-font-size, 18px);
        --pg-line-h:    var(--typeramp-body-lg-line-height, 28px);
        --pg-input-w:   var(--button-icon-width-lg, 52px);
        gap: var(--spacing-24, 24px);
      }

      /* ── Dark mode ────────────────────────────────────────────────────────── */
      /* Responds automatically to data-theme="dark" on any ancestor element.
         Flips text to white and lightens muted values. */
      :host([data-ads-theme="dark"]) .pg {
        --pg-text:         var(--color-neutral-white, #FFFFFF);
        --pg-text-muted:   var(--color-neutral-200,   #CFCFCF);
        --pg-btn-color:    var(--color-neutral-200,   #CFCFCF);
        --pg-btn-hover:    var(--color-neutral-white, #FFFFFF);
        --pg-btn-bg-hover: rgba(255, 255, 255, 0.12);
        --pg-input-bg:     rgba(255, 255, 255, 0.08);
        --pg-input-border: var(--color-neutral-200, #CFCFCF);
        --pg-input-text:   var(--color-neutral-white, #FFFFFF);
      }

      /* ── Wrapper — contains all page-item buttons ─────────────────────────── */
      .pg__wrapper {
        display:     flex;
        align-items: center;
        gap:         0;
      }

      /* ── Nav buttons: prev, next, first, last ─────────────────────────────── */
      /* Ghost neutral style: transparent bg, neutral icon, hover fills to neutral-200. */
      .pg__nav-btn {
        display:         flex;
        align-items:     center;
        justify-content: center;
        flex-shrink:     0;
        width:        var(--pg-btn-size);
        height:       var(--pg-btn-size);
        padding:      4px;
        background:   var(--pg-btn-bg-rest);
        border:       var(--global-border-width-xs, 1px) solid transparent;
        border-radius: 0;
        color:        var(--pg-btn-color);
        cursor:       pointer;
        transition:   background var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1)), color var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1));
        appearance:   none;
        -webkit-appearance: none;
        outline:      none;
      }
      .pg__nav-btn svg {
        width:  var(--pg-icon-size);
        height: var(--pg-icon-size);
        flex-shrink: 0;
      }
      .pg__nav-btn:hover:not(:disabled) { background: var(--pg-btn-bg-hover); color: var(--pg-btn-hover); }
      .pg__nav-btn:focus-visible        { outline: 2px solid var(--pg-focus-ring); outline-offset: 2px; }
      .pg__nav-btn:disabled             { opacity: 0.38; cursor: not-allowed; }

      /* ── Page number item buttons ─────────────────────────────────────────── */
      /* Reserve 2px at the bottom for the brand underline — avoids layout shift. */
      .pg__item {
        display:         flex;
        align-items:     center;
        justify-content: center;
        flex-shrink:     0;
        width:        var(--pg-item-size);
        height:       var(--pg-item-size);
        padding:      0;
        background:   var(--pg-btn-bg-rest);
        border:       none;
        border-bottom: 2px solid transparent; /* reserved space; only used when selected */
        border-radius: 0;
        font-family:  inherit;
        font-size:    var(--pg-font-size);
        line-height:  var(--pg-line-h);
        font-weight:  400;
        color:        var(--pg-text);
        cursor:       pointer;
        flex-shrink:  0;
        transition:   background var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1));
        outline:      none;
        appearance:   none;
        -webkit-appearance: none;
      }
      .pg__item:hover:not(.pg__item--selected) { background: var(--pg-btn-bg-hover); }
      .pg__item:focus-visible                  { outline: 2px solid var(--pg-focus-ring); outline-offset: 2px; }

      /* Selected — brand purple underline + slightly heavier weight. */
      .pg__item--selected {
        font-weight:   600;
        border-bottom: 2px solid var(--pg-accent);
        cursor:        default;
      }

      /* ── Overflow / ellipsis ──────────────────────────────────────────────── */
      .pg__gap {
        display:         flex;
        align-items:     center;
        justify-content: center;
        flex-shrink:     0;
        width:        var(--pg-item-size);
        height:       var(--pg-item-size);
        font-size:    var(--pg-font-size);
        color:        var(--pg-text);
        user-select:  none;
        pointer-events: none;
      }

      /* ── Items indicator ─────────────────────────────────────────────────── */
      /* Italic, muted — sits to the left of the page wrapper (Default type). */
      .pg__indicator {
        font-size:   var(--pg-font-size);
        line-height: var(--pg-line-h);
        font-style:  italic;
        color:       var(--pg-text-muted);
        white-space: nowrap;
        padding: 0 var(--spacing-8, 8px);
      }

      /* ── Items per page ───────────────────────────────────────────────────── */
      /* Sits to the right of the page wrapper (Default type). */
      .pg__ipp {
        display:     flex;
        align-items: center;
        gap:         var(--spacing-8, 8px);
        flex-shrink: 0;
      }
      .pg__ipp-label {
        font-size:   var(--pg-font-size);
        line-height: var(--pg-line-h);
        color:       var(--pg-text);
        white-space: nowrap;
      }
      .pg__ipp-select {
        height:     40px;
        min-width:  64px;
        padding:    0 var(--spacing-8, 8px);
        background: var(--pg-input-bg);
        border:     1px solid var(--pg-input-border);
        border-radius: 0;
        font-family: inherit;
        font-size:   var(--pg-font-size);
        color:       var(--pg-input-text);
        cursor:      pointer;
        appearance:  none;
        -webkit-appearance: none;
        outline: none;
      }
      .pg__ipp-select:focus-visible { outline: 2px solid var(--pg-focus-ring); outline-offset: 2px; }

      /* ── Mini type ────────────────────────────────────────────────────────── */
      /* Compact: prev + text label + next. Gap between elements scales with size. */
      .pg--mini { gap: 0; }
      .pg__mini-label {
        font-size:   var(--pg-font-size);
        line-height: var(--pg-line-h);
        color:       var(--pg-text);
        white-space: nowrap;
        padding: 0 var(--spacing-4, 4px);
      }

      /* ── Jumper type ──────────────────────────────────────────────────────── */
      /* Prev + [text input] + "/" + total + Next. */
      .pg--jumper { gap: 0; }

      .pg__jumper-input {
        /* Square input sized to match the nav button. */
        width:   var(--pg-input-w);
        height:  var(--pg-btn-size);
        padding: 0 var(--spacing-4, 4px);
        background:   var(--pg-input-bg);
        border:  2px solid var(--pg-input-border);
        border-radius: 0;
        font-family: inherit;
        font-size:   var(--pg-font-size);
        color:       var(--pg-input-text);
        text-align:  center;
        outline:     none;
        /* Remove native number spinners */
        -moz-appearance: textfield;
        appearance:      none;
        -webkit-appearance: none;
      }
      .pg__jumper-input::-webkit-outer-spin-button,
      .pg__jumper-input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
      .pg__jumper-input:focus-visible { outline: 2px solid var(--pg-focus-ring); outline-offset: 2px; }

      .pg__jumper-sep,
      .pg__jumper-total {
        font-size:   var(--pg-font-size);
        line-height: var(--pg-line-h);
        color:       var(--pg-text);
        padding:     0 var(--spacing-4, 4px);
        white-space: nowrap;
      }
    `;
  }

  // ─── Render ───────────────────────────────────────────────────────────────

  _render() {
    this._removeListeners();
    this.shadowRoot.innerHTML = '<style>' + this._css() + '</style>' + this._html();
    this._attachListeners();
  }
}

customElements.define('ads-pagination', AdsPagination);
