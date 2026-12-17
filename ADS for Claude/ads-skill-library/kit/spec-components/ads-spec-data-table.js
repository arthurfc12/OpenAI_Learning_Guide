/**
 * ADS Data Table — ads-spec-data-table.js
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * A full-featured sortable, filterable, paginated data table.
 * Data and column definitions are set via JavaScript properties (.columns, .data).
 * Sub-components (ads-checkbox, ads-pagination, ads-dropdown, ads-button) are rendered
 * into the shadow DOM by this component — load their scripts before this one.
 *
 * Attributes:
 *   density       {string}  'sm' | 'md' | 'lg' — cell padding size. Default: 'md'.
 *   selectable    {boolean} Prepends a checkbox column for row selection.
 *   filterable    {boolean} Shows a text search input in the toolbar.
 *   caption       {string}  Accessible <caption> for the <table> element.
 *   empty-message {string}  Text shown when filter produces 0 rows. Default: 'No results.'
 *   page-size     {number}  Rows per page (0 = all rows, no pagination). Default: 10.
 *
 * JavaScript API:
 *   table.columns = [
 *     { key: 'invoice', label: 'Invoice', sortable: true },
 *     { key: 'amount',  label: 'Amount',  sortable: true, align: 'right' },
 *   ];
 *   table.data = [
 *     { invoice: 'INV-001', amount: '$250.00' },
 *   ];
 *
 * Events (all bubble, composed):
 *   ads-table-sort   — detail: { column: string, direction: 'asc'|'desc'|null }
 *   ads-table-select — detail: { selected: rowObjects[] }
 *   ads-table-filter — detail: { query: string }
 *   ads-table-page   — detail: { page: number }  (0-based)
 *
 * Token dependencies:
 *   --table-text, --table-cell-background-rested, --table-cell-background-hover,
 *   --table-cell-background-highlight-brand-rested, --table-cell-background-highlight-brand-hover,
 *   --table-header-background-rested, --table-header-background-hover,
 *   --table-cell-padding-sm/md/lg, --table-cell-border-rested, --table-cell-border-focus,
 *   --global-text-body-color-secondary, --global-border-color-default,
 *   --duration-fast, --easing-standard, --font-brand,
 *   --typeramp-body-sm-font-size, --typeramp-body-xs-font-size,
 *   --global-corners-square, --global-border-color-200
 *
 * Architectural Decision Records:
 *
 * ADR-001: Full shadow DOM re-render on every state change.
 *   Context: Sort, filter, page, and selection changes all require a significant portion
 *   of the DOM to update simultaneously (rows, headers, footer, checkboxes).
 *   Decision: shadowRoot.innerHTML is rebuilt from scratch on each change via _render().
 *   _wireEvents() re-attaches all event listeners after each render.
 *   Consequence: Safe because no interactive state lives inside the shadow DOM (the
 *   filter input value is tracked in this._filter, not read from the DOM). The
 *   temporary flash between renders is invisible at 150ms transition speeds.
 *
 * ADR-002: Selection tracked by index into original this._data array.
 *   Context: When the user sorts or filters, the visible rows change. Tracking by
 *   visible row index would lose selections across sort/filter changes.
 *   Decision: this._selected is a Set<number> of indices into the original, unsorted
 *   this._data array. Each rendered row carries data-orig-index="N" so the event
 *   handler maps back to the original index reliably.
 *   Consequence: Selections survive sort and filter operations. Calling table.data = newArray
 *   clears selections (a new array means new indices).
 *
 * ADR-003: Client-side filter, sort, and paginate by default.
 *   Context: Keeps the component self-contained for small datasets. Consumers with
 *   server-side pagination can disable or ignore the built-in pipeline.
 *   Decision: The full pipeline (filter → sort → paginate) runs in JavaScript on every
 *   render. Consumers who need server-side behaviour should listen to ads-table-sort,
 *   ads-table-filter, and ads-table-page events, fetch new data, and set table.data = newRows.
 *   They can set page-size="0" to disable built-in pagination.
 *   Consequence: Client-side mode works out-of-the-box for datasets up to ~10,000 rows.
 *   For larger datasets, use event-driven server-side mode.
 *
 * Author: UX Studio — Accenture
 */

class AdsDataTable extends HTMLElement {
  static get observedAttributes() {
    return ['density', 'selectable', 'filterable', 'caption', 'empty-message', 'page-size'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });

    // JS-property state
    this._columns  = [];
    this._data     = [];

    // Interactive state
    this._sortKey       = null;
    this._sortDir       = null;
    this._filter        = '';
    this._filterFocused = false; // true while user is typing in the search box
    this._page          = 0;
    this._selected      = new Set(); // indices into this._data
    this._hiddenCols    = new Set();
  }

  // ─── Attribute accessors ────────────────────────────────────────────────────

  get density()      { return this.getAttribute('density') || 'md'; }
  get selectable()   { return this.hasAttribute('selectable'); }
  get filterable()   { return this.hasAttribute('filterable'); }
  get caption()      { return this.getAttribute('caption') || ''; }
  get emptyMessage() { return this.getAttribute('empty-message') || 'No results.'; }
  get pageSize()     { return Math.max(0, parseInt(this.getAttribute('page-size') ?? '10', 10)); }

  // ─── JS property setters ───────────────────────────────────────────────────

  set columns(cols) {
    this._columns = Array.isArray(cols) ? cols : [];
    // When columns change, clear hidden set (column keys may have changed)
    this._hiddenCols = new Set();
    this._page = 0;
    if (this.shadowRoot) this._render();
  }

  get columns() { return this._columns; }

  set data(rows) {
    this._data = Array.isArray(rows) ? rows : [];
    this._selected = new Set(); // new dataset clears selection (indices are invalid)
    this._page = 0;
    if (this.shadowRoot) this._render();
  }

  get data() { return this._data; }

  // ─── Lifecycle ──────────────────────────────────────────────────────────────

  connectedCallback() { this._render(); }

  attributeChangedCallback() {
    if (this.shadowRoot) {
      this._page = 0;
      this._render();
    }
  }

  // ─── Data pipeline ─────────────────────────────────────────────────────────

  /** Returns columns that are not hidden. */
  _visibleColumns() {
    return this._columns.filter(c => !this._hiddenCols.has(c.key));
  }

  /**
   * Runs filter → sort → paginate and returns:
   *   { filteredWithIndex, pageRows, totalFiltered, totalPages }
   * filteredWithIndex: array of { row, origIndex } after filter + sort
   * pageRows: the slice for the current page
   */
  _computeRows() {
    const visible = this._visibleColumns();
    const query   = this._filter.toLowerCase();

    // 1. Filter
    const filtered = this._data
      .map((row, origIndex) => ({ row, origIndex }))
      .filter(({ row }) => {
        if (!query) return true;
        return visible.some(col => String(row[col.key] ?? '').toLowerCase().includes(query));
      });

    // 2. Sort (stable — map with original position, sort, map back)
    if (this._sortKey && this._sortDir) {
      const dir = this._sortDir === 'asc' ? 1 : -1;
      const key = this._sortKey;
      filtered.sort((a, b) => {
        const va = String(a.row[key] ?? '');
        const vb = String(b.row[key] ?? '');
        return va.localeCompare(vb, undefined, { numeric: true, sensitivity: 'base' }) * dir;
      });
    }

    const totalFiltered = filtered.length;
    const ps = this.pageSize;
    const totalPages = ps > 0 ? Math.max(1, Math.ceil(totalFiltered / ps)) : 1;

    // Clamp page after filter may have reduced total pages
    const page = Math.min(this._page, totalPages - 1);

    // 3. Paginate
    const pageRows = ps > 0 ? filtered.slice(page * ps, (page + 1) * ps) : filtered;

    return { filteredWithIndex: filtered, pageRows, totalFiltered, totalPages, page };
  }

  // ─── Render ─────────────────────────────────────────────────────────────────

  _render() {
    const visible = this._visibleColumns();
    const { pageRows, totalFiltered, totalPages, page } = this._computeRows();
    const isSelectable = this.selectable;
    const isFilterable = this.filterable;
    const density      = this.density;
    const ps           = this.pageSize;

    // Column count for colspan calculations (checkbox col + data cols)
    const colCount = visible.length + (isSelectable ? 1 : 0);

    // How many rows on this page are selected?
    const selectedOnPage = pageRows.filter(({ origIndex }) => this._selected.has(origIndex)).length;
    const allPageSelected = pageRows.length > 0 && selectedOnPage === pageRows.length;
    const somePageSelected = selectedOnPage > 0 && !allPageSelected;

    // Toolbar HTML — ads-search handles its own icon, border, and focus ring;
    // value is restored programmatically in _wireEvents() after each re-render.
    const filterHTML = isFilterable ? `
      <ads-search
        id="dt-search"
        placeholder="Search rows…"
        size="sm"
      ></ads-search>` : '';

    // Column visibility dropdown items
    const colVisItems = this._columns.map(col => {
      const isHidden = this._hiddenCols.has(col.key);
      return `<div class="dt__colvis-item${isHidden ? '' : ' dt__colvis-item--checked'}" data-dropdown-item data-value="${this._escapeAttr(col.key)}" tabindex="-1">
        <svg class="dt__colvis-check" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style="opacity:${isHidden ? '0' : '1'}">
          <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/>
        </svg>
        ${this._esc(col.label)}
      </div>`;
    }).join('');

    const toolbarHTML = `
      <div class="dt__toolbar">
        ${filterHTML}
        <div class="dt__toolbar-right">
          ${this._selected.size > 0 ? `<span class="dt__selected-count">${this._selected.size} row${this._selected.size === 1 ? '' : 's'} selected</span>` : ''}
          <!-- bottom-end: trigger sits at the toolbar's right edge, so a
               left-aligned panel would overflow the table/page width. -->
          <ads-dropdown id="dt-colvis-dd" width="180" placement="bottom-end">
            <ads-button slot="trigger" variant="tertiary" size="sm" label="Columns">
              <svg slot="prefix" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M10 18h5V5h-5v13zm-6 0h5V5H4v13zM16 5v13h5V5h-5z"/>
              </svg>
            </ads-button>
            ${colVisItems}
          </ads-dropdown>
        </div>
      </div>`;

    // Header cells
    const headerCells = visible.map(col => {
      const isSorted = this._sortKey === col.key;
      const dir = isSorted ? this._sortDir : null;
      const sortClass = col.sortable ? ' dt__th--sortable' : '';
      const ariasort = col.sortable ? ` aria-sort="${isSorted ? (dir === 'asc' ? 'ascending' : 'descending') : 'none'}"` : '';
      // Sort icons — Material Sharp: unfold_more (neutral), arrow_upward (asc), arrow_downward (desc)
      const iconPath = !isSorted || dir === null
        ? '<path d="M12 5.83L15.17 9l1.41-1.41L12 3 7.41 7.59 8.83 9 12 5.83zm0 12.34L8.83 15l-1.41 1.41L12 21l4.59-4.59L15.17 15 12 18.17z"/>'  // unfold_more
        : dir === 'asc'
          ? '<path d="M4 12l1.41 1.41L11 7.83V20h2V7.83l5.58 5.59L20 12l-8-8-8 8z"/>'   // arrow_upward
          : '<path d="M20 12l-1.41-1.41L13 16.17V4h-2v12.17l-5.58-5.59L4 12l8 8 8-8z"/>'; // arrow_downward
      const sortIconHTML = col.sortable ? `
        <svg class="dt__sort-icon${isSorted ? ' dt__sort-icon--active' : ''}" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          ${iconPath}
        </svg>` : '';
      const alignClass = col.align === 'right' ? ' dt__th--right' : col.align === 'center' ? ' dt__th--center' : '';
      const cellContent = col.sortable
        ? `<button class="dt__sort-btn" data-sort-key="${this._escapeAttr(col.key)}" type="button">${this._esc(col.label)}${sortIconHTML}</button>`
        : `<span>${this._esc(col.label)}</span>`;
      return `<th class="dt__th${sortClass}${alignClass}" scope="col"${ariasort}>${cellContent}</th>`;
    }).join('');

    const selectAllHTML = isSelectable ? `
      <th class="dt__th dt__th--check" scope="col">
        <ads-checkbox
          id="dt-select-all"
          size="md"
          aria-label="Select all rows on this page"
          ${allPageSelected ? 'checked' : ''}
          ${somePageSelected ? 'indeterminate' : ''}
        ></ads-checkbox>
      </th>` : '';

    // Body rows
    let bodyHTML = '';
    if (pageRows.length === 0) {
      bodyHTML = `<tr class="dt__row dt__row--empty">
        <td colspan="${colCount}" class="dt__empty-cell">${this._esc(this.emptyMessage)}</td>
      </tr>`;
    } else {
      bodyHTML = pageRows.map(({ row, origIndex }) => {
        const isSelected = this._selected.has(origIndex);
        const cells = visible.map(col => {
          const alignClass = col.align === 'right' ? ' dt__td--right' : col.align === 'center' ? ' dt__td--center' : '';
          return `<td class="dt__td${alignClass}">${this._esc(row[col.key] ?? '')}</td>`;
        }).join('');
        const checkCell = isSelectable ? `
          <td class="dt__td dt__td--check">
            <ads-checkbox
              class="dt__row-cb"
              size="md"
              data-orig-index="${origIndex}"
              aria-label="Select row ${origIndex + 1}"
              ${isSelected ? 'checked' : ''}
            ></ads-checkbox>
          </td>` : '';
        return `<tr class="dt__row${isSelected ? ' dt__row--selected' : ''}" data-orig-index="${origIndex}">
          ${checkCell}${cells}
        </tr>`;
      }).join('');
    }

    // Caption
    const captionHTML = this.caption
      ? `<caption class="dt__caption">${this._esc(this.caption)}</caption>`
      : '';

    // Footer / pagination
    const showingStart = this.pageSize > 0 ? page * this.pageSize + 1 : 1;
    const showingEnd   = this.pageSize > 0 ? Math.min((page + 1) * this.pageSize, totalFiltered) : totalFiltered;
    const countText = totalFiltered > 0
      ? `Showing ${showingStart}–${showingEnd} of ${totalFiltered} row${totalFiltered === 1 ? '' : 's'}`
      : '';
    const paginationHTML = ps > 0 && totalFiltered > 0 ? `
      <ads-pagination
        id="dt-pg"
        total-pages="${totalPages}"
        current-page="${page + 1}"
        total-items="${totalFiltered}"
        items-per-page="${ps}"
      ></ads-pagination>` : '';

    const footerHTML = `
      <div class="dt__footer">
        <span class="dt__count">${countText}</span>
        ${paginationHTML}
      </div>`;

    // CSS — all colours via ADS table tokens
    const css = `
      :host {
        display: block;
        font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
        color: var(--table-text, #000);
      }

      /* ── Toolbar ───────────────────────────────────────────────────── */
      .dt__toolbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 12px;
        flex-wrap: wrap;
      }
      .dt__toolbar-right {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-left: auto;
      }
      /* ads-search handles its own layout, border, and focus ring — no custom
         filter input styles needed here. Size="sm" matches toolbar density. */
      .dt__selected-count {
        font-size: var(--typeramp-body-xs-font-size, 12px);
        color: var(--global-text-body-color-secondary, #555);
        white-space: nowrap;
      }
      .dt__colvis-item {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 12px;
        font-size: var(--typeramp-body-sm-font-size, 14px);
        cursor: pointer;
      }
      .dt__colvis-check { flex-shrink: 0; }

      /* ── Table scroll wrapper ─────────────────────────────────────── */
      .dt__scroll {
        overflow-x: auto;
        border: 1px solid var(--table-cell-border-rested, #cfcfcf);
        border-radius: var(--global-corners-square, 0px);
      }

      /* ── Table ────────────────────────────────────────────────────── */
      .dt__table {
        width: 100%;
        border-collapse: collapse;
        table-layout: auto;
      }
      .dt__caption {
        font-size: var(--typeramp-body-xs-font-size, 12px);
        color: var(--global-text-body-color-secondary, #555);
        text-align: left;
        padding: 8px 0;
        caption-side: top;
      }

      /* ── Header ───────────────────────────────────────────────────── */
      thead { background: var(--table-header-background-rested, #f1f1ef); }
      .dt__th {
        /* spacing tokens are px lengths, used directly */
        padding: var(--table-cell-padding-${density}, 16px);
        text-align: left;
        /* UI Text MD semibold — not eyebrow; no uppercase, no wide letter-spacing */
        font-size:      var(--typeramp-uitext-md-font-size, 16px);
        line-height:    var(--typeramp-uitext-md-line-height, 24px);
        letter-spacing: var(--typeramp-uitext-md-letter-spacing, -0.16px);
        font-weight: var(--font-weight-semibold, 600);
        color: var(--global-text-body-color-primary, #000);
        white-space: nowrap;
        border-bottom: 1px solid var(--table-cell-border-rested, #cfcfcf);
        vertical-align: middle;
      }
      .dt__th--check { width: 40px; padding-right: 0; }
      .dt__th--right { text-align: right; }
      /* Flex sort button must also justify right so its content aligns with right-aligned cells. */
      .dt__th--right .dt__sort-btn { justify-content: flex-end; }
      .dt__th--center { text-align: center; }
      .dt__th--center .dt__sort-btn { justify-content: center; }
      .dt__th--sortable:hover { background: var(--table-header-background-hover, #cfcfcf); }

      /* ── Sort button ──────────────────────────────────────────────── */
      .dt__sort-btn {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        font: inherit;
        font-size: inherit;
        font-weight: inherit;
        letter-spacing: inherit;
        text-transform: inherit;
        color: inherit;
        background: none;
        border: none;
        padding: 0;
        cursor: pointer;
        outline: none;
        width: 100%;
        text-align: inherit;
      }
      .dt__sort-btn:focus-visible {
        outline: 2px solid var(--table-cell-border-focus, #A100FF);
        outline-offset: 2px;
        border-radius: var(--global-corners-square, 0px);
      }
      .dt__sort-icon {
        flex-shrink: 0;
        color: var(--global-text-body-color-secondary, #555);
        transition: color var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1));
      }
      .dt__sort-icon--active { color: var(--table-text, #000); }

      /* ── Body rows ───────────────────────────────────────────────── */
      .dt__row { transition: background var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1)); }
      /* Hover is the only row highlight — no separate selected-row tint. */
      .dt__row:hover .dt__td { background: var(--table-cell-background-hover, #f1f1ef); }

      .dt__td {
        padding: var(--table-cell-padding-${density}, 16px);
        font-size: var(--typeramp-body-sm-font-size, 14px);
        background: var(--table-cell-background-rested, #fff);
        border-bottom: 1px solid var(--table-cell-border-rested, #cfcfcf);
        vertical-align: middle;
        transition: background var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1));
      }
      .dt__td--check { width: 40px; padding-right: 0; }
      .dt__td--right { text-align: right; }
      .dt__td--center { text-align: center; }

      /* Last row: no bottom border to avoid double-border with scroll wrapper */
      .dt__row:last-child .dt__td { border-bottom: none; }

      /* ── Empty state ─────────────────────────────────────────────── */
      .dt__empty-cell {
        padding: 40px 20px;
        text-align: center;
        font-size: var(--typeramp-body-sm-font-size, 14px);
        color: var(--global-text-body-color-secondary, #555);
        background: var(--table-cell-background-rested, #fff);
      }

      /* ── Footer ──────────────────────────────────────────────────── */
      .dt__footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-top: 12px;
        gap: 12px;
        flex-wrap: wrap;
      }
      .dt__count {
        font-size: var(--typeramp-body-xs-font-size, 12px);
        color: var(--global-text-body-color-secondary, #555);
      }

      /* ── Reduced motion ──────────────────────────────────────────── */
      @media (prefers-reduced-motion: reduce) {
        .dt__row, .dt__td, .dt__sort-icon, .dt__filter-input, .dt__colvis-btn { transition: none; }
      }
    `;

    this.shadowRoot.innerHTML = `<style>${css}</style>
      <div class="dt" role="region" aria-label="${this._escapeAttr(this.caption || 'Data table')}">
        ${toolbarHTML}
        <div class="dt__scroll">
          <table class="dt__table" role="grid">
            ${captionHTML}
            <thead>
              <tr>
                ${selectAllHTML}
                ${headerCells}
              </tr>
            </thead>
            <tbody>
              ${bodyHTML}
            </tbody>
          </table>
        </div>
        ${footerHTML}
      </div>`;

    this._wireEvents(page);
  }

  // ─── Event wiring ───────────────────────────────────────────────────────────

  _wireEvents(currentPage) {
    const sr = this.shadowRoot;

    // Search — ads-search fires ads-search-input on every keystroke and
    // ads-search-clear when the × is clicked. After each re-render the
    // element is recreated, so we restore the typed value (and refocus
    // if the user was mid-type) by writing directly to its inner input.
    const searchEl = sr.querySelector('#dt-search');
    if (searchEl) {
      // Restore value + focus after DOM rebuild
      const innerInput = searchEl.shadowRoot && searchEl.shadowRoot.querySelector('input');
      if (innerInput && this._filter) {
        innerInput.value = this._filter;
      }
      if (innerInput && this._filterFocused) {
        innerInput.focus();
        innerInput.setSelectionRange(innerInput.value.length, innerInput.value.length);
      }

      searchEl.addEventListener('ads-search-input', e => {
        this._filter      = e.detail.value;
        this._filterFocused = true;
        this._page        = 0;
        this._render();
        this.dispatchEvent(new CustomEvent('ads-table-filter', {
          bubbles: true, composed: true, detail: { query: this._filter }
        }));
      });

      searchEl.addEventListener('ads-search-clear', () => {
        this._filter        = '';
        this._filterFocused = false;
        this._page          = 0;
        this._render();
        this.dispatchEvent(new CustomEvent('ads-table-filter', {
          bubbles: true, composed: true, detail: { query: '' }
        }));
      });
    }

    // Sort buttons
    sr.querySelectorAll('[data-sort-key]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.sortKey;
        if (this._sortKey === key) {
          // Cycle: asc → desc → null
          if (this._sortDir === 'asc')       { this._sortDir = 'desc'; }
          else if (this._sortDir === 'desc') { this._sortKey = null; this._sortDir = null; }
          else                               { this._sortDir = 'asc'; }
        } else {
          this._sortKey = key;
          this._sortDir = 'asc';
        }
        this._page = 0;
        this._render();
        this.dispatchEvent(new CustomEvent('ads-table-sort', {
          bubbles: true, composed: true,
          detail: { column: this._sortKey, direction: this._sortDir }
        }));
      });
    });

    // Select-all checkbox
    const selectAll = sr.querySelector('#dt-select-all');
    if (selectAll) {
      selectAll.addEventListener('ads-checkbox-change', e => {
        const { filteredWithIndex } = this._computeRows();
        // Only affect rows on the current page
        const ps   = this.pageSize;
        const page = Math.min(this._page, Math.max(0, Math.ceil(filteredWithIndex.length / Math.max(ps, 1)) - 1));
        const pageRows = ps > 0 ? filteredWithIndex.slice(page * ps, (page + 1) * ps) : filteredWithIndex;
        if (e.detail.checked) {
          pageRows.forEach(({ origIndex }) => this._selected.add(origIndex));
        } else {
          pageRows.forEach(({ origIndex }) => this._selected.delete(origIndex));
        }
        this._render();
        this._dispatchSelect();
      });
    }

    // Row checkboxes — use _patchSelection() instead of _render() so that
    // already-checked sibling checkboxes are not destroyed and recreated,
    // which would replay their check animation on every selection change.
    sr.querySelectorAll('.dt__row-cb').forEach(cb => {
      cb.addEventListener('ads-checkbox-change', e => {
        const idx = parseInt(cb.dataset.origIndex, 10);
        if (e.detail.checked) { this._selected.add(idx); }
        else                   { this._selected.delete(idx); }
        this._patchSelection(idx);
        this._dispatchSelect();
      });
    });

    // Pagination
    const pg = sr.querySelector('#dt-pg');
    if (pg) {
      pg.addEventListener('ads-page-change', e => {
        this._page = (e.detail.page || e.detail.currentPage || 1) - 1; // pagination is 1-based
        this._render();
        this.dispatchEvent(new CustomEvent('ads-table-page', {
          bubbles: true, composed: true, detail: { page: this._page }
        }));
      });
    }

    // Column visibility dropdown
    const colvisDd = sr.querySelector('#dt-colvis-dd');
    if (colvisDd) {
      colvisDd.addEventListener('ads-select', e => {
        const key = e.detail?.value;
        if (key) {
          if (this._hiddenCols.has(key)) { this._hiddenCols.delete(key); }
          else                            { this._hiddenCols.add(key); }
          this._page = 0;
          this._render();
        }
      });
    }
  }

  // Targeted DOM patch for a single row checkbox change. Updates only:
  //   1. The changed row's dt__row--selected class
  //   2. The select-all checkbox (checked / indeterminate / unchecked)
  //   3. The selected-count label in the toolbar
  // No full re-render — other checkboxes stay in the DOM as-is, preventing
  // their check animation from replaying.
  _patchSelection(changedOrigIndex) {
    const sr = this.shadowRoot;
    const { pageRows } = this._computeRows();

    // 1. Toggle highlight on the changed row
    const changedRow = sr.querySelector(`.dt__row[data-orig-index="${changedOrigIndex}"]`);
    if (changedRow) {
      changedRow.classList.toggle('dt__row--selected', this._selected.has(changedOrigIndex));
    }

    // 2. Update select-all checkbox state
    const selectedOnPage = pageRows.filter(({ origIndex }) => this._selected.has(origIndex)).length;
    const allPageSelected = pageRows.length > 0 && selectedOnPage === pageRows.length;
    const somePageSelected = selectedOnPage > 0 && !allPageSelected;
    const selectAll = sr.querySelector('#dt-select-all');
    if (selectAll) {
      if (allPageSelected) {
        selectAll.setAttribute('checked', '');
        selectAll.removeAttribute('indeterminate');
      } else {
        selectAll.removeAttribute('checked');
        if (somePageSelected) selectAll.setAttribute('indeterminate', '');
        else selectAll.removeAttribute('indeterminate');
      }
    }

    // 3. Update selected-count text without rebuilding toolbar
    const toolbarRight = sr.querySelector('.dt__toolbar-right');
    let countEl = sr.querySelector('.dt__selected-count');
    if (this._selected.size > 0) {
      const text = `${this._selected.size} row${this._selected.size === 1 ? '' : 's'} selected`;
      if (countEl) {
        countEl.textContent = text;
      } else if (toolbarRight) {
        countEl = document.createElement('span');
        countEl.className = 'dt__selected-count';
        countEl.textContent = text;
        toolbarRight.insertBefore(countEl, toolbarRight.firstChild);
      }
    } else if (countEl) {
      countEl.remove();
    }
  }

  _dispatchSelect() {
    const selected = [...this._selected].map(i => this._data[i]).filter(Boolean);
    this.dispatchEvent(new CustomEvent('ads-table-select', {
      bubbles: true, composed: true, detail: { selected }
    }));
  }

  // ─── Utilities ────────────────────────────────────────────────────────────

  /**
   * HTML-escapes a string for safe insertion into element text content (innerHTML).
   * Row data, captions, column labels, and the empty-message are all consumer-
   * or data-supplied — this prevents them from injecting markup/script.
   */
  _esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /** Escapes a string for safe use as an HTML attribute value (double-quoted context). */
  _escapeAttr(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;');
  }
}

customElements.define('ads-data-table', AdsDataTable);
