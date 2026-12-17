/**
 * ADS Structured List — <ads-structured-list> + child elements
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * Four cooperating custom elements in one file:
 *
 *   ads-structured-list  — Container. Reads the light DOM children and renders
 *                          a fully-formed <table> in its shadow DOM. Uses a
 *                          MutationObserver to stay in sync if children change.
 *
 *   ads-sl-head          — Header row data carrier. Contains ads-sl-cell children
 *                          that define the column labels. No shadow DOM — it is a
 *                          transparent data node read by the parent.
 *
 *   ads-sl-row           — Data row carrier. Contains ads-sl-cell children.
 *                          Supports selected and disabled boolean attributes, and
 *                          an optional value attribute used in selection events.
 *                          No shadow DOM.
 *
 *   ads-sl-cell          — Individual cell. Text content becomes the cell value.
 *                          Optional sublabel attribute adds a helper text line.
 *                          No shadow DOM.
 *
 * The parent re-renders its full shadow DOM whenever the MutationObserver detects
 * a light DOM change. The _rendering flag prevents re-entrant re-renders during
 * programmatic attribute updates from _handleSelection.
 *
 * ─── ads-structured-list ───────────────────────────────────────────────────
 *
 * Attributes:
 *   selectable        {boolean}  Enables row selection. Default: false.
 *   selectable-type   {string}   "radio" | "checkbox". Default: "radio".
 *   size              {string}   "sm" | "md" | "lg". Default: "md".
 *
 * Events:
 *   ads-structured-list-change — Fires when a row is selected or deselected.
 *     detail: { selectedIndices: number[], selectedValues: string[] }
 *     bubbles: true, composed: true
 *
 * ─── ads-sl-head ────────────────────────────────────────────────────────────
 *   No attributes. Contains <ads-sl-cell> children for column headers.
 *
 * ─── ads-sl-row ─────────────────────────────────────────────────────────────
 * Attributes:
 *   selected   {boolean}  Row is in selected state.
 *   disabled   {boolean}  Row is non-interactive and visually muted.
 *   value      {string}   Value reported in selection events. Default: row index.
 *
 * ─── ads-sl-cell ────────────────────────────────────────────────────────────
 * Attributes:
 *   sublabel   {string}   Secondary helper text rendered below the main content.
 *
 * Usage:
 *   <script src="ads-spec-structured-list.js"></script>
 *
 *   <!-- Standard (read-only) -->
 *   <ads-structured-list size="md">
 *     <ads-sl-head>
 *       <ads-sl-cell>Name</ads-sl-cell>
 *       <ads-sl-cell>Role</ads-sl-cell>
 *       <ads-sl-cell>Location</ads-sl-cell>
 *     </ads-sl-head>
 *     <ads-sl-row>
 *       <ads-sl-cell sublabel="Senior level">Alice Johnson</ads-sl-cell>
 *       <ads-sl-cell>UX Designer</ads-sl-cell>
 *       <ads-sl-cell>Chicago, IL</ads-sl-cell>
 *     </ads-sl-row>
 *   </ads-structured-list>
 *
 *   <!-- Selectable with radio (single-select) -->
 *   <ads-structured-list selectable selectable-type="radio">
 *     <ads-sl-head>
 *       <ads-sl-cell>Plan</ads-sl-cell>
 *       <ads-sl-cell>Price</ads-sl-cell>
 *     </ads-sl-head>
 *     <ads-sl-row value="starter">
 *       <ads-sl-cell>Starter</ads-sl-cell>
 *       <ads-sl-cell>$0/mo</ads-sl-cell>
 *     </ads-sl-row>
 *     <ads-sl-row value="pro" selected>
 *       <ads-sl-cell>Pro</ads-sl-cell>
 *       <ads-sl-cell>$49/mo</ads-sl-cell>
 *     </ads-sl-row>
 *   </ads-structured-list>
 *
 * Dependencies:
 *   spec-tokens.css — provides --structured-list-* and semantic tokens.
 */

/* Unique counter used to generate a stable radio-group name per instance. */
let _instanceCounter = 0;


/* ═══════════════════════════════════════════════════════════════════════════
   ads-structured-list — container + table renderer
═══════════════════════════════════════════════════════════════════════════ */
class AdsStructuredList extends HTMLElement {

  static get observedAttributes() {
    return ['selectable', 'selectable-type', 'size'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    // Stable name used for radio input grouping across re-renders.
    this._radioName = `ads-sl-${++_instanceCounter}`;
    // Guards against MutationObserver re-entrance during programmatic changes.
    this._rendering = false;
    this._observer  = null;
  }

  // ─── Attribute accessors ────────────────────────────────────────────────

  get selectable()     { return this.hasAttribute('selectable'); }
  get selectableType() {
    const v = this.getAttribute('selectable-type');
    return v === 'checkbox' ? 'checkbox' : 'radio';
  }
  get size() {
    const v = this.getAttribute('size');
    return ['sm', 'md', 'lg'].includes(v) ? v : 'md';
  }

  // ─── Lifecycle ──────────────────────────────────────────────────────────

  connectedCallback() {
    this._render();
    this._startObserver();
  }

  disconnectedCallback() {
    if (this._observer) {
      this._observer.disconnect();
      this._observer = null;
    }
  }

  attributeChangedCallback() {
    if (this.isConnected) this._render();
  }

  // ─── MutationObserver ───────────────────────────────────────────────────

  _startObserver() {
    this._observer = new MutationObserver(() => {
      // Skip re-renders triggered by our own setAttribute calls in _handleSelection.
      if (this._rendering) return;
      this._render();
    });
    this._observer.observe(this, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      // Only watch meaningful row/cell attributes, not our own internal ones.
      attributeFilter: ['selected', 'disabled', 'value', 'sublabel', 'group-header'],
    });
  }

  // ─── Rendering ──────────────────────────────────────────────────────────

  _render() {
    this._rendering = true;

    const headEl     = this.querySelector('ads-sl-head');
    // innerHTML is used so header cells can contain inline SVG icons.
    // textContent is stored separately for mobile data-label attributes.
    const headerCellEls = headEl ? Array.from(headEl.querySelectorAll(':scope > ads-sl-cell')) : [];
    const headerCells   = headerCellEls.map(c => c.textContent.trim());
    const headerHtml    = headerCellEls.map(c => c.innerHTML.trim());
    const rows       = Array.from(this.querySelectorAll(':scope > ads-sl-row'));
    const selectable = this.selectable;
    const selType    = this.selectableType;
    const size       = this.size;

    this.shadowRoot.innerHTML =
      '<style>' + this._css() + '</style>' +
      this._buildTable(headerCells, headerHtml, rows, size, selectable, selType);

    // Wire interaction after DOM is ready.
    if (selectable) this._wireInteraction(rows);

    this._rendering = false;
  }

  // Constructs the full <table> HTML string from the light DOM data.
  _buildTable(headerCells, headerHtml, rows, size, selectable, selType) {
    const tableClass = [
      'sl-table',
      selectable ? 'sl-table--selectable' : '',
    ].filter(Boolean).join(' ');

    return (
      '<div class="sl-wrapper sl--' + size + '">' +
        '<table class="' + tableClass + '" role="grid">' +
          this._buildHead(headerCells, headerHtml, selectable) +
          this._buildBody(headerCells, rows, selectable, selType) +
        '</table>' +
      '</div>'
    );
  }

  _buildHead(headerCells, headerHtml, selectable) {
    if (!headerCells.length) return '';

    let ths = '';
    if (selectable) {
      // Blank selector column — no visible header text.
      ths += '<th class="sl-th sl-th--selector" scope="col" aria-label="Select"></th>';
    }
    // headerHtml is rendered as raw HTML so SVG icons in ads-sl-cell are preserved.
    // headerCells (textContent) is used for data-label in body rows.
    headerHtml.forEach(html => {
      ths += '<th class="sl-th" scope="col">' + html + '</th>';
    });

    return '<thead><tr class="sl-head-row">' + ths + '</tr></thead>';
  }

  _buildBody(headerCells, rows, selectable, selType) {
    // Total column count drives colspan on group-header rows.
    const colCount = headerCells.length + (selectable ? 1 : 0);
    let trs = '';
    rows.forEach((rowEl, idx) => {
      // Group-header rows span all columns and act as section labels.
      if (rowEl.hasAttribute('group-header')) {
        const cells    = Array.from(rowEl.querySelectorAll(':scope > ads-sl-cell'));
        const labelTxt = this._esc(cells.length ? cells[0].textContent.trim() : '');
        trs += '<tr class="sl-group-row">' +
          '<td class="sl-group-cell" colspan="' + (colCount || 1) + '">' + labelTxt + '</td>' +
          '</tr>';
        return;
      }

      const isSelected = rowEl.hasAttribute('selected');
      const isDisabled = rowEl.hasAttribute('disabled');
      const value      = this._esc(rowEl.getAttribute('value') || String(idx));
      const cells      = Array.from(rowEl.querySelectorAll(':scope > ads-sl-cell'));

      const trClass = [
        'sl-row',
        isSelected ? 'sl-row--selected' : '',
        isDisabled ? 'sl-row--disabled' : '',
      ].filter(Boolean).join(' ');

      trs += '<tr class="' + trClass + '" data-idx="' + idx + '"' +
        (isDisabled ? ' aria-disabled="true"' : '') + '>';

      // Selector cell (ads-radio or ads-checkbox web component).
      if (selectable) {
        const inputName    = selType === 'radio' ? this._radioName : this._radioName + '-' + idx;
        const checkedAttr  = isSelected ? ' checked' : '';
        const disabledAttr = isDisabled ? ' disabled' : '';
        const sizeAttr     = ' size="' + this.size + '"';
        const wcTag        = selType === 'radio' ? 'ads-radio' : 'ads-checkbox';
        trs += (
          '<td class="sl-td sl-td--selector">' +
            '<' + wcTag +
              ' hide-label' +
              ' label="Select row ' + (idx + 1) + '"' +
              ' name="' + inputName + '"' +
              ' value="' + value + '"' +
              sizeAttr +
              checkedAttr + disabledAttr + '>' +
            '</' + wcTag + '>' +
          '</td>'
        );
      }

      // Data cells.
      cells.forEach((cellEl, cIdx) => {
        const mainText   = cellEl.textContent.trim();
        const helperText = cellEl.getAttribute('sublabel') || '';
        // data-label drives the mobile ::before label in stacked layout.
        const dataLabel  = headerCells[cIdx] ? ' data-label="' + this._esc(headerCells[cIdx]) + '"' : '';

        trs += '<td class="sl-td"' + dataLabel + '>' +
          '<span class="sl-cell-main">' + this._esc(mainText) + '</span>' +
          (helperText ? '<span class="sl-cell-helper">' + this._esc(helperText) + '</span>' : '') +
        '</td>';
      });

      trs += '</tr>';
    });

    return '<tbody>' + trs + '</tbody>';
  }

  // ─── Interaction wiring ─────────────────────────────────────────────────

  _wireInteraction(rows) {
    // `rows` is the full light-DOM <ads-sl-row> list (including group-header rows).
    // Only non-group-header rows render a web component selector, so filter to that
    // subset here — mapping each control to its exact light-DOM row element.
    const selectableRows = rows.filter(r => !r.hasAttribute('group-header'));

    // Wire ads-radio-change / ads-checkbox-change on each selector web component.
    this.shadowRoot.querySelectorAll('ads-radio, ads-checkbox').forEach((ctrl, idx) => {
      const rowEl  = selectableRows[idx];
      const evtName = ctrl.tagName.toLowerCase() === 'ads-radio' ? 'ads-radio-change' : 'ads-checkbox-change';
      const type    = ctrl.tagName.toLowerCase() === 'ads-radio' ? 'radio' : 'checkbox';
      ctrl.addEventListener(evtName, () => this._handleSelection(rowEl, type));
    });

    // Wire row click so clicking anywhere on the row (outside the web component)
    // also triggers selection — matching Carbon's full-row tap target.
    const allRows = Array.from(this.querySelectorAll(':scope > ads-sl-row'));
    this.shadowRoot.querySelectorAll('.sl-row:not(.sl-row--disabled)').forEach(tr => {
      tr.addEventListener('click', e => {
        // Web component handles its own click; ads-radio-change / ads-checkbox-change
        // will call _handleSelection — skip here to avoid double-firing.
        const tag = e.target.tagName ? e.target.tagName.toLowerCase() : '';
        if (tag === 'ads-radio' || tag === 'ads-checkbox') return;
        const idx    = parseInt(tr.getAttribute('data-idx') || '0', 10);
        const rowEl  = allRows[idx];
        const ctrl   = tr.querySelector('ads-radio, ads-checkbox');
        const type   = ctrl && ctrl.tagName.toLowerCase() === 'ads-radio' ? 'radio' : 'checkbox';
        if (rowEl) this._handleSelection(rowEl, type);
      });
    });
  }

  _handleSelection(clickedRow, type) {
    // Suppress observer during bulk attribute changes to avoid multiple re-renders.
    this._rendering = true;

    const rows = Array.from(this.querySelectorAll(':scope > ads-sl-row'));
    if (type === 'radio') {
      // Single-select: clear all, then set the clicked row.
      rows.forEach(row => {
        if (row === clickedRow) row.setAttribute('selected', '');
        else                    row.removeAttribute('selected');
      });
    } else {
      // Multi-select: toggle the clicked row.
      if (clickedRow) {
        if (clickedRow.hasAttribute('selected')) clickedRow.removeAttribute('selected');
        else                                      clickedRow.setAttribute('selected', '');
      }
    }

    this._rendering = false;
    // Single re-render after all attribute changes are applied.
    this._render();

    // Report current selection to consumers.
    const updated      = Array.from(this.querySelectorAll(':scope > ads-sl-row'));
    const selectedRows = updated.filter(r => r.hasAttribute('selected'));
    this.dispatchEvent(new CustomEvent('ads-structured-list-change', {
      detail: {
        selectedIndices: selectedRows.map(r => updated.indexOf(r)),
        selectedValues:  selectedRows.map(r => r.getAttribute('value') || ''),
      },
      bubbles:  true,
      composed: true,
    }));
  }

  // ─── CSS ────────────────────────────────────────────────────────────────

  _css() {
    return `
      :host {
        display: block;
        font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
      }

      /* ── Wrapper ─────────────────────────────────────────────────────────── */

      .sl-wrapper {
        width: 100%;
        border: none;
        overflow: hidden;
        /* No outer border — only internal row dividers are visible */
      }

      .sl-table {
        width: 100%;
        border-collapse: collapse;
        /* fixed layout distributes columns equally when no explicit widths are set,
           so all structured-list instances with the same column count align perfectly. */
        table-layout: fixed;
      }

      /* ── Header row ─────────────────────────────────────────────────────── */

      .sl-head-row {
        background: transparent;
      }

      .sl-th {
        padding-left:  var(--structured-list-padding-horizontal, var(--spacing-16, 16px));
        padding-right: var(--structured-list-padding-horizontal, var(--spacing-16, 16px));
        text-align: left;
        font-weight: var(--structured-list-header-font-weight, 600);
        color: var(--structured-list-header-text-color, var(--global-text-body-color-primary, #000));
        border-bottom: 1px solid var(--structured-list-border-divider, var(--global-border-color-200, #E0E0E0));
      }

      /* Selector column — narrower, no text */
      .sl-th--selector {
        width: 48px;
        padding-right: 8px;
      }

      /* ── Body rows ──────────────────────────────────────────────────────── */

      .sl-row {
        background: var(--structured-list-bg-rested, var(--global-background-surface-primary, #FFF));
        transition: background 120ms ease;
      }

      /* Remove bottom border from last row to avoid double-border with wrapper */
      .sl-row:last-child .sl-td {
        border-bottom: none;
      }

      /* Hover — show pointer only when the table is in selectable mode */
      .sl-table--selectable .sl-row:not(.sl-row--disabled):hover {
        background: var(--structured-list-bg-hover, var(--color-neutral-100, #F1F1EF));
        cursor: pointer;
      }

      /* Selected row */
      .sl-row--selected {
        background: var(--structured-list-bg-selected, var(--color-brand-core-100, #E6DCFF)) !important;
      }

      .sl-table--selectable .sl-row--selected:hover {
        background: var(--structured-list-bg-selected-hover, var(--color-brand-core-100, #E6DCFF)) !important;
      }

      /* Disabled row */
      .sl-row--disabled {
        opacity: 0.4;
        pointer-events: none;
      }

      /* ── Cells ──────────────────────────────────────────────────────────── */

      .sl-td {
        padding-left:  var(--structured-list-padding-horizontal, var(--spacing-16, 16px));
        padding-right: var(--structured-list-padding-horizontal, var(--spacing-16, 16px));
        border-bottom: 1px solid var(--structured-list-border-divider, var(--global-border-color-200, #E0E0E0));
        color: var(--structured-list-cell-text-color, var(--global-text-body-color-primary, #000));
        vertical-align: top;
      }

      .sl-td--selector {
        width: 48px;
        padding-right: 8px;
        vertical-align: middle;
      }

      .sl-cell-main {
        display: block;
      }

      .sl-cell-helper {
        display: block;
        margin-top: 2px;
        color: var(--structured-list-helper-text-color, var(--global-text-body-color-secondary, #555));
      }

      /* ── Group-header rows ──────────────────────────────────────────────── */
      /* Rows with <ads-sl-row group-header> render as a full-width section label. */

      .sl-group-row .sl-group-cell {
        background: var(--global-background-surface-secondary, #F1F1EF);
        font-size: 11px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: var(--global-text-body-color-secondary, #202020);
        padding-top: 8px;
        padding-bottom: 8px;
        padding-left: var(--structured-list-padding-horizontal, var(--spacing-16, 16px));
        padding-right: var(--structured-list-padding-horizontal, var(--spacing-16, 16px));
        border-bottom: 1px solid var(--structured-list-border-divider, var(--global-border-color-200, #E0E0E0));
      }

      /* Group rows must remain full-width in mobile stacked layout. */
      @media (max-width: 639px) {
        .sl-group-row               { display: table-row !important; }
        .sl-group-row .sl-group-cell { display: table-cell !important; }
      }

      /* ── Size modifiers ─────────────────────────────────────────────────── */
      /* Each size applies vertical padding + the matching UI Text ramp. */

      .sl--sm .sl-th,
      .sl--sm .sl-td {
        padding-top:    var(--structured-list-padding-vertical-sm, var(--spacing-16, 16px));
        padding-bottom: var(--structured-list-padding-vertical-sm, var(--spacing-16, 16px));
        font-size:      var(--typeramp-uitext-sm-font-size, 14px);
        line-height:    var(--typeramp-uitext-sm-line-height, 16px);
        letter-spacing: var(--typeramp-uitext-sm-letter-spacing, 0px);
      }

      .sl--md .sl-th,
      .sl--md .sl-td {
        padding-top:    var(--structured-list-padding-vertical-md, var(--spacing-24, 24px));
        padding-bottom: var(--structured-list-padding-vertical-md, var(--spacing-24, 24px));
        font-size:      var(--typeramp-uitext-md-font-size, 16px);
        line-height:    var(--typeramp-uitext-md-line-height, 24px);
        letter-spacing: var(--typeramp-uitext-md-letter-spacing, -0.16px);
      }

      .sl--lg .sl-th,
      .sl--lg .sl-td {
        padding-top:    var(--structured-list-padding-vertical-lg, var(--spacing-32, 32px));
        padding-bottom: var(--structured-list-padding-vertical-lg, var(--spacing-32, 32px));
        font-size:      var(--typeramp-uitext-lg-font-size, 18px);
        line-height:    var(--typeramp-uitext-lg-line-height, 22px);
        letter-spacing: var(--typeramp-uitext-lg-letter-spacing, -0.18px);
      }

      /* Helper text is always one size step below the cell font. */
      .sl--sm .sl-cell-helper { font-size: var(--typeramp-uitext-xs-font-size, 12px); }
      .sl--md .sl-cell-helper { font-size: var(--typeramp-uitext-sm-font-size, 14px); }
      .sl--lg .sl-cell-helper { font-size: var(--typeramp-uitext-md-font-size, 16px); }

      /* ── Selector (ads-radio / ads-checkbox) ────────────────────────────── */
      /* ads-radio and ads-checkbox web components render their own visual states.
         No custom CSS is needed here — the .sl-td--selector cell contains the
         web component directly. */

      /* ── Mobile stacking — ≤ 639px ──────────────────────────────────────── */
      /*
       * Switches from table layout to a stacked card-per-row layout.
       * Column labels surface as eyebrow text above each value via ::before,
       * pulled from the data-label attribute set during _buildBody().
       * --structured-list-border-divider drives all card borders (the outer
       * wrapper has no border, so we use the divider token here).
       */
      @media (max-width: 639px) {
        .sl-table,
        .sl-table thead,
        .sl-table tbody,
        .sl-table th,
        .sl-table td,
        .sl-table tr {
          display: block;
        }

        /* Hide the header row — column labels surface inline per cell. */
        .sl-table thead tr {
          display: none;
        }

        /* Each row becomes a card separated by a visible gap. */
        .sl-row {
          border: 1px solid var(--structured-list-border-divider, var(--global-border-color-200, #E0E0E0));
          margin-bottom: 12px;
          overflow: hidden;
        }

        /* Restore divider between cells inside each card. */
        .sl-row:last-child .sl-td {
          border-bottom: 1px solid var(--structured-list-border-divider, var(--global-border-color-200, #E0E0E0));
        }

        .sl-td {
          display: flex;
          flex-direction: column;
          padding-top: 10px;
          padding-bottom: 10px;
        }

        /* Column label eyebrow — uppercase, muted, above the value. */
        .sl-td[data-label]::before {
          content: attr(data-label);
          display: block;
          font-size: 10px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.07em;
          color: var(--structured-list-header-text-color, var(--global-text-body-color-primary, #000));
          margin-bottom: 3px;
          opacity: 0.5;
        }

        /* Selector cell — full-width tap target, bordered below content cells. */
        .sl-td--selector {
          width: 100%;
          padding: 12px var(--structured-list-padding-horizontal, 16px);
          border-bottom: 1px solid var(--structured-list-border-divider, var(--global-border-color-200, #E0E0E0));
          flex-direction: row;
          align-items: center;
          gap: 10px;
        }
      }
    `;
  }

  // ─── Utility ────────────────────────────────────────────────────────────

  _esc(str) {
    return String(str)
      .replace(/&/g,  '&amp;')
      .replace(/</g,  '&lt;')
      .replace(/>/g,  '&gt;')
      .replace(/"/g,  '&quot;')
      .replace(/'/g,  '&#39;');
  }
}

customElements.define('ads-structured-list', AdsStructuredList);


/* ═══════════════════════════════════════════════════════════════════════════
   ads-sl-head — header row data carrier (no shadow DOM)
   Transparent element. Contains ads-sl-cell children that the parent reads.
═══════════════════════════════════════════════════════════════════════════ */
class AdsSlHead extends HTMLElement {
  connectedCallback() {
    // Hidden from layout — the parent renders it into the shadow DOM table.
    this.style.display = 'none';
  }
}

if (!customElements.get('ads-sl-head')) {
  customElements.define('ads-sl-head', AdsSlHead);
}


/* ═══════════════════════════════════════════════════════════════════════════
   ads-sl-row — data row carrier (no shadow DOM)
   Observed attributes allow the parent MutationObserver to detect changes.
═══════════════════════════════════════════════════════════════════════════ */
class AdsSlRow extends HTMLElement {
  connectedCallback() {
    this.style.display = 'none';
  }
}

if (!customElements.get('ads-sl-row')) {
  customElements.define('ads-sl-row', AdsSlRow);
}


/* ═══════════════════════════════════════════════════════════════════════════
   ads-sl-cell — cell carrier (no shadow DOM)
   Text content and sublabel attribute are read by the parent renderer.
═══════════════════════════════════════════════════════════════════════════ */
class AdsSlCell extends HTMLElement {
  connectedCallback() {
    this.style.display = 'none';
  }
}

if (!customElements.get('ads-sl-cell')) {
  customElements.define('ads-sl-cell', AdsSlCell);
}
