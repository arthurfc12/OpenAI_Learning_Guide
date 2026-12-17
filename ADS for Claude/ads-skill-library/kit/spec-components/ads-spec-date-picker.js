// ads-spec-date-picker.js
//
// ⚠️  This is a spec/prototype implementation for documentation and design
//     review purposes only. It is NOT the production web component.
//
//     If a Lit + TypeScript implementation exists in the ADS package
//     (@accenture/ads-web-components), use that instead — it is the
//     authoritative, tested, and supported version for production use.
// Native web component for <ads-date-picker>.
// Combines an ads-text-field-style input and a calendar popup panel, styled
// to the Accenture Design System. All tokens map through the --form-input-*,
// --form-label-*, --focusblock-*, and --color-brand-core-* token layers.
//
// Registers one custom element: ads-date-picker.
//
// Usage:
//   <ads-date-picker label="Start date"></ads-date-picker>
//   <ads-date-picker label="Appointment" value="08/15/2026" required></ads-date-picker>
//   <ads-date-picker label="From" min="2026-01-01" max="2026-12-31"></ads-date-picker>
//   <ads-date-picker label="Due date" hint-text="Select a future date" required></ads-date-picker>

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

(function () {
  if (customElements.get('ads-date-picker')) return;

  // Static display data — not locale-sensitive (always en-US for ADS prototypes)
  const MONTHS   = ['January','February','March','April','May','June',
                    'July','August','September','October','November','December'];
  const WK_SHORT = ['Su','Mo','Tu','We','Th','Fr','Sa'];
  const WK_FULL  = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

  class AdsDatePicker extends HTMLElement {

    // ── Observed attributes ───────────────────────────────────────────────
    static get observedAttributes() {
      return [
        'label',          // Label text above the input
        'label-appendix', // Supplementary label — "(Optional)" etc.
        'required',       // Boolean — adds * and aria-required
        'disabled',       // Boolean — inactive state
        'value',          // Initial date — MM/DD/YYYY or YYYY-MM-DD
        'name',           // Form field name
        'input-id',       // id for <input>; auto-generated if omitted
        'placeholder',    // Defaults to "MM/DD/YYYY"
        'min',            // Minimum selectable date — YYYY-MM-DD
        'max',            // Maximum selectable date — YYYY-MM-DD
        'hint-text',      // Helper text below the field
      ];
    }

    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
      // Stable unique id for label-input association even when input-id is omitted
      this._uid   = 'ads-dp-' + Math.random().toString(36).slice(2, 9);

      // Mutable state
      this._isOpen       = false;
      this._selectedDate = null;   // Date | null
      this._displayYear  = null;   // calendar view year
      this._displayMonth = null;   // calendar view month (0–11)
      this._focusedDate  = null;   // keyboard-navigated date inside the grid

      // Bind so the same function reference can be removed on disconnect
      this._onDocClick   = this._onDocClick.bind(this);
      this._onDocKeydown = this._onDocKeydown.bind(this);
    }

    connectedCallback() {
      if (window.adsTheme) window.adsTheme.watch(this);
      this._render();
      document.addEventListener('click',   this._onDocClick);
      document.addEventListener('keydown', this._onDocKeydown);
    }

    disconnectedCallback() {
      if (window.adsTheme) window.adsTheme.unwatch(this);
      document.removeEventListener('click',   this._onDocClick);
      document.removeEventListener('keydown', this._onDocKeydown);
    }

    attributeChangedCallback(name, old, val) {
      if (!this.shadowRoot.innerHTML || old === val) return;
      // Value changes sync input + grid without a full shadow re-render
      if (name === 'value') {
        const parsed = this._parseDate(val);
        this._selectedDate = parsed || null;
        if (parsed) {
          this._displayYear  = parsed.getFullYear();
          this._displayMonth = parsed.getMonth();
        }
        this._syncInput();
        return;
      }
      this._render();
    }

    // ── Attribute helpers ────────────────────────────────────────────────
    _bool(n)      { return this.hasAttribute(n); }
    _attr(n, d='') { const v = this.getAttribute(n); return v !== null ? v : d; }

    // ── Full shadow DOM render ───────────────────────────────────────────
    _render() {
      const label    = this._attr('label');
      const appendix = this._attr('label-appendix');
      const required = this._bool('required');
      const disabled = this._bool('disabled');
      const name     = this._attr('name');
      // Escaped once at the source — inputId is only ever used as an attribute
      // value below (id/for/aria-*), and panelId/hintId are derived from it.
      const inputId  = this._escapeAttr(this._attr('input-id') || this._uid);
      const ph       = this._attr('placeholder', 'MM/DD/YYYY');
      const hint     = this._attr('hint-text');
      const panelId  = 'dp-panel-' + inputId;
      const hintId   = inputId + '-hint';

      // Parse initial value on first render only (state is preserved on re-render)
      if (!this._selectedDate && this.hasAttribute('value')) {
        this._selectedDate = this._parseDate(this.getAttribute('value'));
      }
      // Default calendar view
      if (this._displayYear === null) {
        const ref = this._selectedDate || new Date();
        this._displayYear  = ref.getFullYear();
        this._displayMonth = ref.getMonth();
      }

      const inputVal   = this._selectedDate ? this._formatDate(this._selectedDate) : '';
      const labelInner = [
        required ? '<span class="dp__req" aria-hidden="true">*</span>' : '',
        this._esc(label),
        appendix ? `<span class="dp__appendix">${this._esc(appendix)}</span>` : '',
      ].join('');

      this.shadowRoot.innerHTML = `
        ${this._css()}
        <div class="dp">

          ${label ? `<label class="dp__label" for="${inputId}">${labelInner}</label>` : ''}

          <div class="dp__field">
            <input
              class="dp__input"
              id="${inputId}"
              type="text"
              placeholder="${this._escapeAttr(ph)}"
              value="${this._escapeAttr(inputVal)}"
              autocomplete="off"
              ${name     ? `name="${this._escapeAttr(name)}"` : ''}
              ${required ? 'required aria-required="true"' : ''}
              ${disabled ? 'disabled' : ''}
              ${hint     ? `aria-describedby="${hintId}"` : ''}
            />
            <button
              class="dp__trigger"
              type="button"
              aria-label="Choose date"
              aria-haspopup="dialog"
              aria-expanded="${this._isOpen}"
              aria-controls="${panelId}"
              ${disabled ? 'disabled' : ''}
            >${this._calIcon()}</button>
            <div
              class="dp__panel${this._isOpen ? ' dp__panel--open' : ''}"
              id="${panelId}"
              role="dialog"
              aria-label="Choose date"
              aria-modal="false"
            >${this._panelHTML()}</div>
          </div>

          ${hint ? `<span class="dp__hint" id="${hintId}">${this._esc(hint)}</span>` : ''}

        </div>
      `;

      this._wire();
    }

    // ── Calendar panel HTML (regenerated on month navigation) ────────────
    _panelHTML() {
      const title = `${MONTHS[this._displayMonth]} ${this._displayYear}`;
      const wkHeaders = WK_SHORT.map(
        (d, i) => `<span class="dp__wkday" aria-label="${WK_FULL[i]}">${d}</span>`
      ).join('');

      return `
        <div class="dp__phead">
          <button class="dp__nav dp__nav--prev" type="button" aria-label="Previous month">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M15 18l-6-6 6-6" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
          <span class="dp__ptitle" aria-live="polite">${title}</span>
          <button class="dp__nav dp__nav--next" type="button" aria-label="Next month">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M9 18l6-6-6-6" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
        </div>
        <div class="dp__wkdays" aria-hidden="true">${wkHeaders}</div>
        <div class="dp__grid" role="grid">${this._gridHTML()}</div>
      `;
    }

    // ── Day grid for a given display year/month ──────────────────────────
    _gridHTML() {
      const todayISO = this._toISO(new Date());
      const selISO   = this._selectedDate ? this._toISO(this._selectedDate) : null;
      const focISO   = this._focusedDate  ? this._toISO(this._focusedDate)  : null;
      const minDate  = this._parseISODate(this._attr('min'));
      const maxDate  = this._parseISODate(this._attr('max'));

      const y = this._displayYear, m = this._displayMonth;
      const firstDOW      = new Date(y, m, 1).getDay();            // 0 = Sunday
      const daysInMonth   = new Date(y, m + 1, 0).getDate();
      const daysInPrevMo  = new Date(y, m, 0).getDate();

      const cells = [];

      // Leading previous-month fill
      for (let i = firstDOW - 1; i >= 0; i--) {
        cells.push({ date: new Date(y, m - 1, daysInPrevMo - i), other: true });
      }
      // Current month
      for (let d = 1; d <= daysInMonth; d++) {
        cells.push({ date: new Date(y, m, d), other: false });
      }
      // Trailing fill — complete final row (always a multiple of 7)
      const rowCount = Math.ceil(cells.length / 7);
      for (let d = 1; cells.length < rowCount * 7; d++) {
        cells.push({ date: new Date(y, m + 1, d), other: true });
      }

      return cells.map(({ date, other }) => {
        const iso     = this._toISO(date);
        const isToday = iso === todayISO;
        const isSel   = iso === selISO;
        const isFoc   = iso === focISO;

        const dis = (minDate && date < minDate) || (maxDate && date > maxDate);

        const cls = ['dp__day',
          other   && 'dp__day--other',
          isToday && 'dp__day--today',
          isSel   && 'dp__day--sel',
          isFoc   && 'dp__day--focused',
        ].filter(Boolean).join(' ');

        const ariaLabel = date.toLocaleDateString('en-US', {
          weekday:'long', year:'numeric', month:'long', day:'numeric'
        });

        return `<button
          class="${cls}"
          type="button"
          role="gridcell"
          data-date="${iso}"
          aria-label="${ariaLabel}"
          aria-pressed="${isSel}"
          tabindex="${isFoc ? '0' : '-1'}"
          ${dis ? 'disabled' : ''}
        >${date.getDate()}</button>`;
      }).join('');
    }

    // ── Wire all interactive events after a full render ──────────────────
    _wire() {
      const sr      = this.shadowRoot;
      const input   = sr.querySelector('.dp__input');
      const trigger = sr.querySelector('.dp__trigger');

      trigger?.addEventListener('click', e => {
        e.stopPropagation();
        this._isOpen ? this._close() : this._open();
      });

      // Parse typed date on blur
      input?.addEventListener('blur', e => {
        const parsed = this._parseDate(e.target.value);
        if (parsed) {
          this._selectedDate = parsed;
          this._displayYear  = parsed.getFullYear();
          this._displayMonth = parsed.getMonth();
          this._dispatch();
        } else if (!e.target.value.trim()) {
          this._selectedDate = null;
        }
      });

      // ArrowDown on the input opens the calendar
      input?.addEventListener('keydown', e => {
        if (e.key === 'ArrowDown' && !this._isOpen) {
          e.preventDefault();
          this._open();
        }
        if (e.key === 'Enter') {
          const parsed = this._parseDate(e.target.value);
          if (parsed) {
            this._selectedDate = parsed;
            this._displayYear  = parsed.getFullYear();
            this._displayMonth = parsed.getMonth();
            this._close();
            this._dispatch();
          }
        }
      });

      input?.addEventListener('input', e => {
        this.dispatchEvent(new CustomEvent('ads-date-picker-input', {
          bubbles: true, composed: true, detail: { value: e.target.value }
        }));
      });

      this._wirePanel();
    }

    // ── Wire panel-only events (called after panel content refreshes) ────
    _wirePanel() {
      const panel = this.shadowRoot.querySelector('.dp__panel');
      if (!panel) return;

      panel.querySelector('.dp__nav--prev')?.addEventListener('click', e => {
        e.stopPropagation();
        this._displayMonth--;
        if (this._displayMonth < 0) { this._displayMonth = 11; this._displayYear--; }
        this._clampFocusedToMonth();
        this._refreshPanel(true);
      });

      panel.querySelector('.dp__nav--next')?.addEventListener('click', e => {
        e.stopPropagation();
        this._displayMonth++;
        if (this._displayMonth > 11) { this._displayMonth = 0; this._displayYear++; }
        this._clampFocusedToMonth();
        this._refreshPanel(true);
      });

      panel.querySelectorAll('.dp__day:not([disabled])').forEach(btn => {
        btn.addEventListener('click', e => {
          e.stopPropagation();
          this._select(this._parseISODate(btn.dataset.date));
        });
      });
    }

    // ── Open / close ─────────────────────────────────────────────────────
    _open() {
      if (this._bool('disabled')) return;
      this._isOpen = true;
      // Start keyboard focus on the selected date or today
      this._focusedDate  = this._selectedDate ? new Date(this._selectedDate) : new Date();
      this._displayYear  = this._focusedDate.getFullYear();
      this._displayMonth = this._focusedDate.getMonth();
      this._refreshPanel(true);
    }

    _close() {
      if (!this._isOpen) return;
      this._isOpen = false;
      const panel   = this.shadowRoot.querySelector('.dp__panel');
      const trigger = this.shadowRoot.querySelector('.dp__trigger');
      panel?.classList.remove('dp__panel--open');
      trigger?.setAttribute('aria-expanded', 'false');
    }

    // ── Refresh panel content without a full shadow re-render ────────────
    // Preserves typed text in the input and avoids losing focus on navigation.
    _refreshPanel(focusFocused = false) {
      const panel   = this.shadowRoot.querySelector('.dp__panel');
      const trigger = this.shadowRoot.querySelector('.dp__trigger');
      if (!panel) return;

      panel.innerHTML = this._panelHTML();
      panel.classList.toggle('dp__panel--open', this._isOpen);
      trigger?.setAttribute('aria-expanded', String(this._isOpen));

      this._wirePanel();

      if (focusFocused && this._isOpen) {
        requestAnimationFrame(() => {
          const iso = this._focusedDate ? this._toISO(this._focusedDate) : null;
          const btn = iso ? panel.querySelector(`[data-date="${iso}"]`) : null;
          // Fall back to the first enabled day if the exact date is disabled/absent
          (btn || panel.querySelector('.dp__day:not([disabled])')).focus?.();
        });
      }
    }

    // ── Select a date from the grid ──────────────────────────────────────
    _select(date) {
      if (!date) return;
      this._selectedDate = date;
      this._close();
      this._syncInput();
      this._dispatch();
      // Return focus to the trigger button after selection
      requestAnimationFrame(() => this.shadowRoot.querySelector('.dp__trigger')?.focus());
    }

    // ── Sync the input element's value to _selectedDate ──────────────────
    _syncInput() {
      const input = this.shadowRoot.querySelector('.dp__input');
      if (input) input.value = this._selectedDate ? this._formatDate(this._selectedDate) : '';
    }

    // ── Dispatch the public change event ─────────────────────────────────
    _dispatch() {
      this.dispatchEvent(new CustomEvent('ads-date-picker-change', {
        bubbles: true, composed: true,
        detail: {
          value: this._selectedDate ? this._formatDate(this._selectedDate) : '',
          iso  : this._selectedDate ? this._toISO(this._selectedDate) : '',
          date : this._selectedDate || null
        }
      }));
    }

    // ── Keyboard navigation (document-level, filtered to this component) ─
    _onDocKeydown(e) {
      if (!this._isOpen) return;
      // composedPath() includes the host element when the event originates
      // from inside this component's shadow DOM
      if (!e.composedPath().includes(this)) return;

      const onGrid = () => {
        const a = this.shadowRoot.activeElement;
        return a && a.classList.contains('dp__day');
      };

      switch (e.key) {
        case 'Escape':
          e.preventDefault();
          this._close();
          this.shadowRoot.querySelector('.dp__trigger')?.focus();
          break;

        case 'Tab':
          // Tab out naturally closes the panel
          this._close();
          break;

        case 'ArrowLeft':
          if (onGrid()) { e.preventDefault(); this._moveFocus(-1); }
          break;

        case 'ArrowRight':
          if (onGrid()) { e.preventDefault(); this._moveFocus(1); }
          break;

        case 'ArrowUp':
          if (onGrid()) { e.preventDefault(); this._moveFocus(-7); }
          break;

        case 'ArrowDown':
          if (onGrid()) { e.preventDefault(); this._moveFocus(7); }
          break;

        case 'PageUp':
          if (onGrid()) {
            e.preventDefault();
            this._displayMonth--;
            if (this._displayMonth < 0) { this._displayMonth = 11; this._displayYear--; }
            this._clampFocusedToMonth();
            this._refreshPanel(true);
          }
          break;

        case 'PageDown':
          if (onGrid()) {
            e.preventDefault();
            this._displayMonth++;
            if (this._displayMonth > 11) { this._displayMonth = 0; this._displayYear++; }
            this._clampFocusedToMonth();
            this._refreshPanel(true);
          }
          break;

        case 'Home':
          if (onGrid() && this._focusedDate) {
            e.preventDefault();
            const d = new Date(this._focusedDate);
            d.setDate(d.getDate() - d.getDay()); // → Sunday of the current week
            this._navToDate(d);
          }
          break;

        case 'End':
          if (onGrid() && this._focusedDate) {
            e.preventDefault();
            const d = new Date(this._focusedDate);
            d.setDate(d.getDate() + (6 - d.getDay())); // → Saturday of the current week
            this._navToDate(d);
          }
          break;

        case 'Enter':
        case ' ':
          if (onGrid() && this._focusedDate) {
            e.preventDefault();
            this._select(new Date(this._focusedDate));
          }
          break;
      }
    }

    _moveFocus(delta) {
      if (!this._focusedDate) return;
      const next = new Date(this._focusedDate);
      next.setDate(next.getDate() + delta);
      this._navToDate(next);
    }

    _navToDate(date) {
      this._focusedDate = date;
      // Auto-navigate to the right month if the date moves outside the current view
      if (date.getMonth() !== this._displayMonth || date.getFullYear() !== this._displayYear) {
        this._displayYear  = date.getFullYear();
        this._displayMonth = date.getMonth();
      }
      this._refreshPanel(true);
    }

    // Keep _focusedDate within the current display month when navigating months
    _clampFocusedToMonth() {
      if (!this._focusedDate) return;
      const daysInNewMonth = new Date(this._displayYear, this._displayMonth + 1, 0).getDate();
      const clampedDay     = Math.min(this._focusedDate.getDate(), daysInNewMonth);
      this._focusedDate    = new Date(this._displayYear, this._displayMonth, clampedDay);
    }

    // ── Close on outside click ───────────────────────────────────────────
    _onDocClick(e) {
      if (this._isOpen && !e.composedPath().includes(this)) this._close();
    }

    // ── Date utilities ───────────────────────────────────────────────────
    _formatDate(d) {
      return `${String(d.getMonth()+1).padStart(2,'0')}/${String(d.getDate()).padStart(2,'0')}/${d.getFullYear()}`;
    }

    // Accepts MM/DD/YYYY or YYYY-MM-DD
    _parseDate(str) {
      if (!str) return null;
      str = str.trim();
      // MM/DD/YYYY
      if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(str)) {
        const [mo, dy, yr] = str.split('/').map(Number);
        const dt = new Date(yr, mo - 1, dy);
        if (!isNaN(dt) && dt.getMonth() === mo - 1 && dt.getDate() === dy) return dt;
      }
      // YYYY-MM-DD (ISO)
      if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return this._parseISODate(str);
      return null;
    }

    _parseISODate(str) {
      if (!str) return null;
      const p = str.split('-').map(Number);
      if (p.length !== 3 || p.some(isNaN)) return null;
      const dt = new Date(p[0], p[1] - 1, p[2]);
      return isNaN(dt) ? null : dt;
    }

    _toISO(d) {
      return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    }

    // ── Calendar SVG icon (Material Icons "event" outlined) ─────────────
    _calIcon() {
      return `<svg class="dp__cal-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M0 0h24v24H0V0z" fill="none"/>
        <path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zm0-12H5V6h14v2zm-7 5h5v5h-5z"/>
      </svg>`;
    }

    // ── Shadow DOM styles ─────────────────────────────────────────────────
    // All token values use var(--token, fallback) because ADS
    // tokens are stored as px lengths in spec-tokens.css. CSS custom
    // properties cascade through the shadow boundary automatically, so
    // --form-input-*, --form-label-*, --focusblock-*, and --color-brand-*
    // all resolve here without extra wiring.
    _css() {
      return `<style>

        /* ── Host ──────────────────────────────────────────────────────── */
        :host {
          display: block;
          position: relative;
        }

        /* ── Outer wrapper ─────────────────────────────────────────────── */
        .dp {
          display: flex;
          flex-direction: column;
          max-width: var(--form-input-max-width, 848px);
          width: 100%;
        }

        /* ── Label — mirrors ads-text-field .ads-form-label ────────────── */
        .dp__label {
          display: block;
          font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
          font-size: var(--form-label-text-sm-font-size, 14px);
          line-height: var(--form-label-text-sm-line-height, 20px);
          letter-spacing: var(--form-label-text-sm-letter-spacing, -0.16px);
          font-weight: var(--form-label-text-font-weight, 400);
          color: var(--form-label-text-color-primary, #000);
          margin-bottom: var(--form-label-spacing, 12px);
        }

        .dp__req {
          font-size: var(--form-label-requiredmark-font-size, 16px);
          color: var(--form-label-requiredmark-color, #d60d0d);
          font-weight: var(--form-label-requiredmark-font-weight, 600);
          margin-right: 2px;
        }

        .dp__appendix {
          color: var(--form-label-text-color-optional, #555);
          font-weight: var(--font-weight-regular, 400);
          margin-left: 4px;
        }

        /* ── Field row — positioning context for trigger + panel ────────── */
        .dp__field {
          position: relative;
          width: 100%;
        }

        /* ── Text input — mirrors ads-text-field .ads-form-control ──────── */
        .dp__input {
          display: block;
          width: 100%;
          font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
          font-size: var(--typeramp-body-md-font-size, 16px);
          line-height: var(--typeramp-body-md-line-height, 24px);
          letter-spacing: var(--typeramp-body-md-letter-spacing, -0.16px);
          font-weight: var(--font-weight-regular, 400);
          color: var(--form-input-text-color-typing, #000);
          min-height: var(--form-input-textfield-height-md, 40px);
          /* Right padding: 48px keeps typed text clear of the trigger button */
          padding: var(--form-input-padding-vertical, 8px)
                   48px
                   var(--form-input-padding-vertical, 8px)
                   var(--form-input-padding-horizontal, 12px);
          border-radius: var(--form-input-corners, 0px);
          border: var(--form-input-border, 1px) solid var(--global-border-color-200, #CFCFCF);
          border-bottom-color: var(--form-input-border-rested, #555555);
          background-color: var(--form-input-background-rested, #FFF);
          -webkit-appearance: none;
          appearance: none;
          outline: none;
          box-sizing: border-box;
          /* Motion: --duration-* tokens already resolve to a time (e.g. 150ms) in
             spec-tokens.css, so they are used directly. Wrapping them in
             calc(... * 1ms) multiplies time by time, which is invalid CSS and
             silently drops the whole transition (focus ring/hover would snap). */
          transition:
            border-color     var(--duration-fast, 150ms) var(--easing-standard, ease),
            background-color var(--duration-fast, 150ms) var(--easing-standard, ease),
            box-shadow       var(--duration-fast, 150ms) var(--easing-standard, ease);
        }

        .dp__input::placeholder {
          color: var(--form-input-text-color-rested, #555);
        }

        /* Hover — not while focused: Focus keeps the Rested colours and only the
           Focus Block ring signals focus (as ads-text-field and the Figma Date
           Picker, whose Open state keeps the Closed colours). :where() keeps
           the plain :hover specificity. */
        .dp__input:hover:not(:disabled):where(:not(:focus)) {
          background-color: var(--form-input-background-hover, #F1F1EF);
          border-color: var(--form-input-border-hover, #7500C0);
        }

        /* Two-layer focus ring via box-shadow — same as ads-text-field */
        .dp__input:focus-visible:not(:disabled) {
          box-shadow:
            var(--focusblock-glow, 0 0 1px 2px rgba(161, 0, 255, 0.25)),
            0 0 0 var(--focusblock-outline-inner-border, 2px) var(--focusblock-outline-inner-color, #FFF),
            0 0 0 var(--focusblock-outline-outer-spread, 4px) var(--focusblock-outline-outer-color-brand, #A100FF);
        }

        .dp__input:disabled {
          background-color: var(--form-input-background-inactive, #CFCFCF);
          color: var(--form-input-text-color-inactive, #202020);
          border-color: var(--form-input-border-inactive, #CFCFCF);
          cursor: not-allowed;
        }

        /* ── Calendar trigger button ─────────────────────────────────────── */
        /* Positioned inside .dp__field, right-aligned; same height as input */
        .dp__trigger {
          position: absolute;
          right: 0;
          top: 0;
          bottom: 0;
          width: 48px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: none;
          border: none;
          padding: 0;
          margin: 0;
          cursor: pointer;
          color: var(--global-text-body-color-secondary, #555);
          outline: none;
          transition: color var(--duration-fast, 150ms) var(--easing-standard, ease);
        }

        .dp__trigger:hover:not(:disabled) {
          color: var(--color-brand-core-400, #7500C0);
        }

        .dp__trigger:focus-visible {
          box-shadow:
            var(--focusblock-glow-inset, inset 0 0 1px 2px rgba(161, 0, 255, 0.25)),
            inset 0 0 0 var(--focusblock-outline-inner-border, 2px) var(--focusblock-outline-inner-color, #FFF),
            inset 0 0 0 var(--focusblock-outline-outer-spread, 4px) var(--focusblock-outline-outer-color-brand, #A100FF);
        }

        .dp__trigger:disabled {
          color: var(--form-input-text-color-inactive, #808080);
          cursor: not-allowed;
        }

        .dp__cal-icon {
          width: 20px;
          height: 20px;
          display: block;
        }

        /* ── Calendar panel ──────────────────────────────────────────────── */
        /* Enters: opacity 0 → 1, translateY(-6px) → 0 over --duration-moderate */
        .dp__panel {
          position: absolute;
          top: calc(100% + 4px);
          left: 0;
          z-index: 200;
          width: 308px;
          background: var(--global-background-surface-primary, #FFF);
          border: 1px solid var(--global-border-color-200, #CFCFCF);
          border-radius: var(--form-input-corners, 0px);
          box-shadow: var(--shadow-md, 0 4px 12px rgba(0,0,0,.1));
          opacity: 0;
          transform: translateY(-6px);
          pointer-events: none;
          overflow: hidden;
          transition:
            opacity   var(--duration-moderate, 300ms) var(--easing-moderate, ease),
            transform var(--duration-moderate, 300ms) var(--easing-moderate, ease);
        }

        .dp__panel--open {
          opacity: 1;
          transform: translateY(0);
          pointer-events: auto;
        }

        /* ── Panel header ─────────────────────────────────────────────────── */
        .dp__phead {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 12px 8px;
          border-bottom: 1px solid var(--global-border-color-200, #CFCFCF);
        }

        .dp__ptitle {
          flex: 1;
          text-align: center;
          font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
          font-size: var(--typeramp-body-md-font-size, 16px);
          font-weight: var(--font-weight-semibold, 600);
          color: var(--global-text-body-color-primary, #000);
        }

        /* ── Month navigation arrows ─────────────────────────────────────── */
        .dp__nav {
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: none;
          border: none;
          padding: 0;
          cursor: pointer;
          color: var(--global-text-body-color-secondary, #555);
          border-radius: var(--global-corners-xs, 4px);
          outline: none;
          flex-shrink: 0;
          transition:
            color            var(--duration-fast, 150ms) var(--easing-standard, ease),
            background-color var(--duration-fast, 150ms) var(--easing-standard, ease);
        }

        .dp__nav svg { width: 16px; height: 16px; }

        .dp__nav:hover {
          color: var(--global-text-body-color-primary, #000);
          background-color: var(--form-input-background-hover, #F1F1EF);
        }

        .dp__nav:focus-visible {
          box-shadow: inset 0 0 0 2px var(--color-brand-core-300, #A100FF);
        }

        /* ── Weekday header row ────────────────────────────────────────────── */
        .dp__wkdays {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          padding: 8px 12px 4px;
        }

        .dp__wkday {
          font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
          font-size: var(--typeramp-body-xs-font-size, 12px);
          font-weight: var(--font-weight-semibold, 600);
          color: var(--global-text-body-color-secondary, #555);
          text-align: center;
          padding: 2px 0;
        }

        /* ── Day grid ─────────────────────────────────────────────────────── */
        .dp__grid {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          padding: 4px 12px 12px;
          gap: 2px 0;
        }

        /* ── Day button ───────────────────────────────────────────────────── */
        .dp__day {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          margin: 0 auto;
          font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
          font-size: var(--typeramp-body-sm-font-size, 14px);
          font-weight: var(--font-weight-regular, 400);
          color: var(--global-text-body-color-primary, #000);
          background: none;
          border: 1px solid transparent;
          border-radius: var(--form-input-corners, 0px);
          padding: 0;
          cursor: pointer;
          outline: none;
          transition:
            background-color var(--duration-fast, 150ms) var(--easing-standard, ease),
            color            var(--duration-fast, 150ms) var(--easing-standard, ease),
            border-color     var(--duration-fast, 150ms) var(--easing-standard, ease);
        }

        .dp__day:hover:not([disabled]) {
          background-color: var(--form-input-background-hover, #F1F1EF);
        }

        .dp__day:focus-visible {
          box-shadow: inset 0 0 0 2px var(--color-brand-core-300, #A100FF);
        }

        /* Other-month days — dimmed but still visible */
        .dp__day--other {
          color: var(--global-text-body-color-tertiary, #808080);
        }

        /* Today — brand-purple ring + semibold */
        .dp__day--today {
          border-color: var(--color-brand-core-300, #A100FF);
          color: var(--color-brand-core-400, #7500C0);
          font-weight: var(--font-weight-semibold, 600);
        }

        /* Selected — filled brand purple */
        .dp__day--sel {
          background-color: var(--color-brand-core-400, #7500C0);
          color: var(--color-neutral-white, #FFF);
          font-weight: var(--font-weight-semibold, 600);
          border-color: transparent;
        }

        .dp__day--sel:hover {
          background-color: var(--color-brand-core-300, #A100FF);
        }

        /* Disabled */
        .dp__day[disabled] {
          color: var(--global-text-body-color-tertiary, #808080);
          opacity: 0.5;
          cursor: not-allowed;
        }

        /* ── Hint text ──────────────────────────────────────────────────── */
        .dp__hint {
          margin-top: 4px;
          font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
          font-size: var(--typeramp-body-sm-font-size, 14px);
          line-height: var(--typeramp-body-sm-line-height, 22px);
          color: var(--form-input-text-color-rested, #555);
        }

        /* ── Dark mode ─────────────────────────────────────────────────── */
        :host([data-ads-theme="dark"]) .dp__label {
          color: var(--color-neutral-white, #FFF);
        }

        :host([data-ads-theme="dark"]) .dp__appendix {
          color: rgba(255,255,255,0.5);
        }

        :host([data-ads-theme="dark"]) .dp__input {
          background-color: rgba(255,255,255,0.06);
          border-color: rgba(255,255,255,0.18);
          border-bottom-color: rgba(255,255,255,0.35);
          color: var(--color-neutral-white, #FFF);
        }

        :host([data-ads-theme="dark"]) .dp__input::placeholder {
          color: rgba(255,255,255,0.4);
        }

        :host([data-ads-theme="dark"]) .dp__input:hover:not(:disabled):where(:not(:focus)) {
          background-color: rgba(255,255,255,0.1);
          border-color: var(--color-brand-core-200, #C2A3FF);
        }

        /* Dark mode focus ring — the same Focus Block as light mode (the base
           :focus-visible rule), as ads-text-field; no dark override. */

        :host([data-ads-theme="dark"]) .dp__trigger {
          color: rgba(255,255,255,0.6);
        }

        :host([data-ads-theme="dark"]) .dp__trigger:hover:not(:disabled) {
          color: var(--color-brand-core-200, #C2A3FF);
        }

        :host([data-ads-theme="dark"]) .dp__panel {
          background: var(--color-neutral-500, #202020);
          border-color: rgba(255,255,255,0.12);
          box-shadow: 0 8px 24px rgba(0,0,0,.5);
        }

        :host([data-ads-theme="dark"]) .dp__phead {
          border-bottom-color: rgba(255,255,255,0.12);
        }

        :host([data-ads-theme="dark"]) .dp__ptitle {
          color: var(--color-neutral-white, #FFF);
        }

        :host([data-ads-theme="dark"]) .dp__nav {
          color: rgba(255,255,255,0.55);
        }

        :host([data-ads-theme="dark"]) .dp__nav:hover {
          color: var(--color-neutral-white, #FFF);
          background-color: rgba(255,255,255,0.08);
        }

        :host([data-ads-theme="dark"]) .dp__nav:focus-visible {
          box-shadow: inset 0 0 0 2px var(--color-brand-core-200, #C2A3FF);
        }

        :host([data-ads-theme="dark"]) .dp__wkday {
          color: rgba(255,255,255,0.45);
        }

        :host([data-ads-theme="dark"]) .dp__day {
          color: var(--color-neutral-white, #FFF);
        }

        :host([data-ads-theme="dark"]) .dp__day:hover:not([disabled]) {
          background-color: rgba(255,255,255,0.08);
        }

        :host([data-ads-theme="dark"]) .dp__day--other {
          color: rgba(255,255,255,0.3);
        }

        :host([data-ads-theme="dark"]) .dp__day--today {
          border-color: var(--color-brand-core-200, #C2A3FF);
          color: var(--color-brand-core-200, #C2A3FF);
        }

        :host([data-ads-theme="dark"]) .dp__day--sel {
          background-color: var(--color-brand-core-300, #A100FF);
          color: var(--color-neutral-white, #FFF);
        }

        :host([data-ads-theme="dark"]) .dp__day--sel:hover {
          background-color: var(--color-brand-core-200, #C2A3FF);
          color: var(--color-neutral-500, #202020);
        }

        :host([data-ads-theme="dark"]) .dp__day[disabled] {
          color: rgba(255,255,255,0.2);
        }

        :host([data-ads-theme="dark"]) .dp__hint {
          color: rgba(255,255,255,0.45);
        }

        /* ── Inverse mode ────────────────────────────────────────────── */
        /* Triggered by data-mode="inverse" on any ancestor. Input, label, and
           hint invert to white. The calendar panel stays dark — it is a
           floating surface above the inverse background, not part of it. */
        :host-context([data-mode="inverse"]) .dp__label {
          color: var(--global-text-body-color-inverse, white);
        }
        :host-context([data-mode="inverse"]) .dp__appendix {
          color: rgba(255, 255, 255, 0.55);
        }
        :host-context([data-mode="inverse"]) .dp__input {
          background-color:    transparent;
          border-top-color:    rgba(255, 255, 255, 0.4);
          border-left-color:   rgba(255, 255, 255, 0.4);
          border-right-color:  rgba(255, 255, 255, 0.4);
          border-bottom-color: var(--global-border-color-inverse, white);
          color: var(--global-text-body-color-inverse, white);
        }
        :host-context([data-mode="inverse"]) .dp__input::placeholder {
          color: rgba(255, 255, 255, 0.5);
        }
        :host-context([data-mode="inverse"]) .dp__input:hover:not(:disabled):where(:not(:focus)) {
          background-color: rgba(255, 255, 255, 0.08);
          border-color:     var(--global-border-color-inverse, white);
        }
        :host-context([data-mode="inverse"]) .dp__input:focus-visible:not(:disabled) {
          box-shadow:
            0 0 0 2px rgba(255, 255, 255, 0.3),
            0 0 0 4px rgba(255, 255, 255, 0.7);
        }
        :host-context([data-mode="inverse"]) .dp__input:disabled {
          background-color: rgba(255, 255, 255, 0.08);
          border-color:     rgba(255, 255, 255, 0.3);
          color:            rgba(255, 255, 255, 0.4);
        }
        :host-context([data-mode="inverse"]) .dp__trigger {
          color: rgba(255, 255, 255, 0.7);
        }
        :host-context([data-mode="inverse"]) .dp__trigger:hover:not(:disabled) {
          color: var(--global-text-body-color-inverse, white);
        }
        :host-context([data-mode="inverse"]) .dp__hint {
          color: rgba(255, 255, 255, 0.6);
        }
        /* Panel stays dark — floating surface, not part of the inverse field */
        :host-context([data-mode="inverse"]) .dp__panel {
          background:   var(--color-neutral-500, #202020);
          border-color: rgba(255, 255, 255, 0.12);
          box-shadow:   0 8px 24px rgba(0, 0, 0, 0.5);
        }
        :host-context([data-mode="inverse"]) .dp__phead {
          border-bottom-color: rgba(255, 255, 255, 0.12);
        }
        :host-context([data-mode="inverse"]) .dp__ptitle {
          color: var(--color-neutral-white, #FFF);
        }
        :host-context([data-mode="inverse"]) .dp__nav {
          color: rgba(255, 255, 255, 0.55);
        }
        :host-context([data-mode="inverse"]) .dp__nav:hover {
          color: var(--color-neutral-white, #FFF);
          background-color: rgba(255, 255, 255, 0.08);
        }
        :host-context([data-mode="inverse"]) .dp__nav:focus-visible {
          box-shadow: inset 0 0 0 2px var(--color-brand-core-200, #C2A3FF);
        }
        :host-context([data-mode="inverse"]) .dp__wkday {
          color: rgba(255, 255, 255, 0.45);
        }
        :host-context([data-mode="inverse"]) .dp__day {
          color: var(--color-neutral-white, #FFF);
        }
        :host-context([data-mode="inverse"]) .dp__day:hover:not([disabled]) {
          background-color: rgba(255, 255, 255, 0.08);
        }
        :host-context([data-mode="inverse"]) .dp__day--other {
          color: rgba(255, 255, 255, 0.3);
        }
        :host-context([data-mode="inverse"]) .dp__day--today {
          border-color: var(--color-brand-core-200, #C2A3FF);
          color:        var(--color-brand-core-200, #C2A3FF);
        }
        :host-context([data-mode="inverse"]) .dp__day--sel {
          background-color: var(--color-brand-core-300, #A100FF);
          color:            var(--color-neutral-white, #FFF);
        }
        :host-context([data-mode="inverse"]) .dp__day--sel:hover {
          background-color: var(--color-brand-core-200, #C2A3FF);
          color:            var(--color-neutral-500, #202020);
        }
        :host-context([data-mode="inverse"]) .dp__day[disabled] {
          color: rgba(255, 255, 255, 0.2);
        }

        /* ── Reduced motion ────────────────────────────────────────────── */
        @media (prefers-reduced-motion: reduce) {
          .dp__input, .dp__trigger, .dp__panel, .dp__nav, .dp__day {
            transition-duration: 0.01ms !important;
          }
        }

      </style>`;
    }

    // ── Utilities ─────────────────────────────────────────────────────────

    /** HTML-escapes a string for safe insertion into element text content. */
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

  customElements.define('ads-date-picker', AdsDatePicker);
})();
