// ads-spec-date-range-picker.js
//
// ⚠️  This is a spec/prototype implementation for documentation and design
//     review purposes only. It is NOT the production web component.
//
//     If a Lit + TypeScript implementation exists in the ADS package
//     (@accenture/ads-web-components), use that instead — it is the
//     authoritative, tested, and supported version for production use.
// Native web component for <ads-date-range-picker>.
// Two side-by-side date inputs sharing a single calendar panel. Days between
// the selected start and end are highlighted with a continuous range tint
// (--color-brand-core-100) that connects the two filled endpoint circles.
//
// Registers one custom element: ads-date-range-picker.
//
// Usage:
//   <ads-date-range-picker></ads-date-range-picker>
//   <ads-date-range-picker start-value="08/01/2026" end-value="08/15/2026"></ads-date-range-picker>
//   <ads-date-range-picker start-label="Check-in" end-label="Check-out" required></ads-date-range-picker>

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
  if (customElements.get('ads-date-range-picker')) return;

  const MONTHS   = ['January','February','March','April','May','June',
                    'July','August','September','October','November','December'];
  const WK_SHORT = ['Su','Mo','Tu','We','Th','Fr','Sa'];
  const WK_FULL  = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

  class AdsDateRangePicker extends HTMLElement {

    static get observedAttributes() {
      return [
        'start-label',  // Label for the start input (default: "Start date")
        'end-label',    // Label for the end input (default: "End date")
        'start-value',  // Initial start date — MM/DD/YYYY or YYYY-MM-DD
        'end-value',    // Initial end date — MM/DD/YYYY or YYYY-MM-DD
        'name',         // Base name; start gets name + "-start", end gets name + "-end"
        'required',     // Boolean — marks both fields required
        'disabled',     // Boolean — inactive state
        'min',          // Minimum selectable date — YYYY-MM-DD
        'max',          // Maximum selectable date — YYYY-MM-DD
      ];
    }

    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
      this._uid = 'ads-drp-' + Math.random().toString(36).slice(2, 9);

      // Date state
      this._startDate = null;   // Date | null
      this._endDate   = null;   // Date | null

      // Calendar view
      this._isOpen       = false;
      this._displayYear  = null;
      this._displayMonth = null;
      this._focusedDate  = null;
      this._hoverDate    = null;  // for range preview on hover

      // 'start' | 'end' — which side the calendar is currently selecting
      this._editMode = 'start';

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
      if (name === 'start-value') {
        this._startDate = this._parseDate(val);
        this._syncInputs();
        return;
      }
      if (name === 'end-value') {
        this._endDate = this._parseDate(val);
        this._syncInputs();
        return;
      }
      this._render();
    }

    // ── Attribute helpers ────────────────────────────────────────────────
    _bool(n)      { return this.hasAttribute(n); }
    _attr(n, d='') { const v = this.getAttribute(n); return v !== null ? v : d; }

    // ── Full render ──────────────────────────────────────────────────────
    _render() {
      const startLabel = this._attr('start-label', 'Start date');
      const endLabel   = this._attr('end-label',   'End date');
      const required   = this._bool('required');
      const disabled   = this._bool('disabled');
      const name       = this._attr('name');
      const startId    = this._uid + '-start';
      const endId      = this._uid + '-end';
      const panelId    = this._uid + '-panel';

      if (!this._startDate && this.hasAttribute('start-value')) {
        this._startDate = this._parseDate(this.getAttribute('start-value'));
      }
      if (!this._endDate && this.hasAttribute('end-value')) {
        this._endDate = this._parseDate(this.getAttribute('end-value'));
      }
      if (this._displayYear === null) {
        const ref = this._startDate || new Date();
        this._displayYear  = ref.getFullYear();
        this._displayMonth = ref.getMonth();
      }

      const startVal = this._startDate ? this._formatDate(this._startDate) : '';
      const endVal   = this._endDate   ? this._formatDate(this._endDate)   : '';

      const reqMark  = required ? '<span class="drp__req" aria-hidden="true">*</span>' : '';
      const startActiveClass = (this._isOpen && this._editMode === 'start') ? ' drp__field--active' : '';
      const endActiveClass   = (this._isOpen && this._editMode === 'end')   ? ' drp__field--active' : '';

      this.shadowRoot.innerHTML = `
        ${this._css()}
        <div class="drp">

          <div class="drp__row">

            <!-- Start field -->
            <div class="drp__field${startActiveClass}">
              <label class="drp__label" for="${startId}">${reqMark}${this._esc(startLabel)}</label>
              <div class="drp__input-wrap">
                <input
                  class="drp__input drp__input--start"
                  id="${startId}"
                  type="text"
                  placeholder="MM/DD/YYYY"
                  value="${this._escapeAttr(startVal)}"
                  autocomplete="off"
                  ${name     ? `name="${this._escapeAttr(name)}-start"` : ''}
                  ${required ? 'required aria-required="true"' : ''}
                  ${disabled ? 'disabled' : ''}
                  aria-label="${this._escapeAttr(startLabel)}"
                  aria-expanded="${this._isOpen && this._editMode === 'start'}"
                  aria-haspopup="dialog"
                  aria-controls="${panelId}"
                />
                <button class="drp__trigger drp__trigger--start" type="button"
                  aria-label="${this._escapeAttr('Choose ' + startLabel.toLowerCase())}"
                  aria-haspopup="dialog"
                  aria-expanded="${this._isOpen && this._editMode === 'start'}"
                  aria-controls="${panelId}"
                  ${disabled ? 'disabled' : ''}
                >${this._calIcon()}</button>
              </div>
            </div>

            <!-- Separator -->
            <span class="drp__sep" aria-hidden="true">→</span>

            <!-- End field -->
            <div class="drp__field${endActiveClass}">
              <label class="drp__label" for="${endId}">${reqMark}${this._esc(endLabel)}</label>
              <div class="drp__input-wrap">
                <input
                  class="drp__input drp__input--end"
                  id="${endId}"
                  type="text"
                  placeholder="MM/DD/YYYY"
                  value="${this._escapeAttr(endVal)}"
                  autocomplete="off"
                  ${name     ? `name="${this._escapeAttr(name)}-end"` : ''}
                  ${required ? 'required aria-required="true"' : ''}
                  ${disabled ? 'disabled' : ''}
                  aria-label="${this._escapeAttr(endLabel)}"
                  aria-expanded="${this._isOpen && this._editMode === 'end'}"
                  aria-haspopup="dialog"
                  aria-controls="${panelId}"
                />
                <button class="drp__trigger drp__trigger--end" type="button"
                  aria-label="${this._escapeAttr('Choose ' + endLabel.toLowerCase())}"
                  aria-haspopup="dialog"
                  aria-expanded="${this._isOpen && this._editMode === 'end'}"
                  aria-controls="${panelId}"
                  ${disabled ? 'disabled' : ''}
                >${this._calIcon()}</button>
              </div>
            </div>

            <!-- Shared calendar panel — positions relative to .drp__row -->
            <div
              class="drp__panel${this._isOpen ? ' drp__panel--open' : ''}"
              id="${panelId}"
              role="dialog"
              aria-label="Choose date range"
              aria-modal="false"
            >${this._panelHTML()}</div>

          </div>

        </div>
      `;

      this._wire();
    }

    // ── Calendar panel HTML ──────────────────────────────────────────────
    _panelHTML() {
      const title = `${MONTHS[this._displayMonth]} ${this._displayYear}`;
      const wkHeaders = WK_SHORT.map(
        (d, i) => `<span class="drp__wkday" aria-label="${WK_FULL[i]}">${d}</span>`
      ).join('');

      // Active-mode label above the grid
      const modeLabel = this._editMode === 'start'
        ? 'Select start date'
        : 'Select end date';

      return `
        <div class="drp__phead">
          <button class="drp__nav drp__nav--prev" type="button" aria-label="Previous month">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M15 18l-6-6 6-6" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
          <div class="drp__phead-center">
            <span class="drp__ptitle" aria-live="polite">${title}</span>
            <span class="drp__pmode">${modeLabel}</span>
          </div>
          <button class="drp__nav drp__nav--next" type="button" aria-label="Next month">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M9 18l6-6-6-6" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
        </div>
        <div class="drp__wkdays" aria-hidden="true">${wkHeaders}</div>
        <div class="drp__grid" role="grid">${this._gridHTML()}</div>
      `;
    }

    // ── Day grid — range-aware ───────────────────────────────────────────
    _gridHTML() {
      const todayISO = this._toISO(new Date());
      const focISO   = this._focusedDate ? this._toISO(this._focusedDate) : null;
      const startISO = this._startDate ? this._toISO(this._startDate) : null;
      const endISO   = this._endDate   ? this._toISO(this._endDate)   : null;
      const minDate  = this._parseISODate(this._attr('min'));
      const maxDate  = this._parseISODate(this._attr('max'));

      const y = this._displayYear, m = this._displayMonth;
      const firstDOW     = new Date(y, m, 1).getDay();
      const daysInMonth  = new Date(y, m + 1, 0).getDate();
      const daysInPrevMo = new Date(y, m, 0).getDate();

      const cells = [];
      for (let i = firstDOW - 1; i >= 0; i--) {
        cells.push({ date: new Date(y, m - 1, daysInPrevMo - i), other: true });
      }
      for (let d = 1; d <= daysInMonth; d++) {
        cells.push({ date: new Date(y, m, d), other: false });
      }
      const rowCount = Math.ceil(cells.length / 7);
      for (let d = 1; cells.length < rowCount * 7; d++) {
        cells.push({ date: new Date(y, m + 1, d), other: true });
      }

      return cells.map(({ date, other }) => {
        const iso     = this._toISO(date);
        const isToday = iso === todayISO;
        const isStart = iso === startISO;
        // Only mark range-end if it's different from start
        const isEnd   = iso === endISO && endISO !== startISO;
        // Same start+end = single day range
        const isSame  = iso === startISO && iso === endISO;
        const inRange = !!(startISO && endISO && iso > startISO && iso < endISO);
        const isFoc   = iso === focISO;

        const dis = (minDate && date < minDate) || (maxDate && date > maxDate);

        const cls = ['drp__day',
          other   && 'drp__day--other',
          isToday && 'drp__day--today',
          isStart && !isSame && 'drp__day--range-start',
          isSame  && 'drp__day--range-single',
          inRange && 'drp__day--in-range',
          isEnd   && 'drp__day--range-end',
          isFoc   && 'drp__day--focused',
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
          aria-pressed="${isStart || isEnd || isSame}"
          tabindex="${isFoc ? '0' : '-1'}"
          ${dis ? 'disabled' : ''}
        ><span class="drp__day-num">${date.getDate()}</span></button>`;
      }).join('');
    }

    // ── Wire all events ──────────────────────────────────────────────────
    _wire() {
      const sr = this.shadowRoot;

      // Start trigger
      sr.querySelector('.drp__trigger--start')?.addEventListener('click', e => {
        e.stopPropagation();
        if (this._isOpen && this._editMode === 'start') {
          this._close();
        } else {
          this._editMode = 'start';
          this._open();
        }
      });

      // End trigger — only opens if a start is already set, else opens in start mode
      sr.querySelector('.drp__trigger--end')?.addEventListener('click', e => {
        e.stopPropagation();
        if (this._isOpen && this._editMode === 'end') {
          this._close();
        } else {
          this._editMode = this._startDate ? 'end' : 'start';
          this._open();
        }
      });

      // Start input: ArrowDown opens, blur parses
      const startInput = sr.querySelector('.drp__input--start');
      startInput?.addEventListener('keydown', e => {
        if (e.key === 'ArrowDown' && !this._isOpen) { e.preventDefault(); this._editMode = 'start'; this._open(); }
        if (e.key === 'Enter') {
          const d = this._parseDate(e.target.value);
          if (d) { this._startDate = d; this._syncInputs(); this._dispatch(); }
        }
      });
      startInput?.addEventListener('blur', e => {
        const d = this._parseDate(e.target.value);
        if (d) { this._startDate = d; this._dispatch(); }
        else if (!e.target.value.trim()) this._startDate = null;
      });

      // End input: ArrowDown opens, blur parses
      const endInput = sr.querySelector('.drp__input--end');
      endInput?.addEventListener('keydown', e => {
        if (e.key === 'ArrowDown' && !this._isOpen) {
          e.preventDefault();
          this._editMode = this._startDate ? 'end' : 'start';
          this._open();
        }
        if (e.key === 'Enter') {
          const d = this._parseDate(e.target.value);
          if (d) { this._endDate = d; this._syncInputs(); this._dispatch(); }
        }
      });
      endInput?.addEventListener('blur', e => {
        const d = this._parseDate(e.target.value);
        if (d) { this._endDate = d; this._dispatch(); }
        else if (!e.target.value.trim()) this._endDate = null;
      });

      this._wirePanel();
    }

    // ── Wire panel-internal events ───────────────────────────────────────
    _wirePanel() {
      const panel = this.shadowRoot.querySelector('.drp__panel');
      if (!panel) return;

      panel.querySelector('.drp__nav--prev')?.addEventListener('click', e => {
        e.stopPropagation();
        this._displayMonth--;
        if (this._displayMonth < 0) { this._displayMonth = 11; this._displayYear--; }
        this._clampFocused();
        this._refreshPanel(true);
      });

      panel.querySelector('.drp__nav--next')?.addEventListener('click', e => {
        e.stopPropagation();
        this._displayMonth++;
        if (this._displayMonth > 11) { this._displayMonth = 0; this._displayYear++; }
        this._clampFocused();
        this._refreshPanel(true);
      });

      // Day selection
      panel.querySelectorAll('.drp__day:not([disabled])').forEach(btn => {
        btn.addEventListener('click', e => {
          e.stopPropagation();
          this._pickDay(this._parseISODate(btn.dataset.date));
        });
      });

      // Hover range preview — only in 'end' mode with a start date set
      const grid = panel.querySelector('.drp__grid');
      grid?.addEventListener('mouseover', e => {
        if (this._editMode !== 'end' || !this._startDate) return;
        const btn = e.target.closest('.drp__day:not([disabled])');
        if (!btn) return;
        const d = this._parseISODate(btn.dataset.date);
        if (d) {
          this._hoverDate = d;
          this._applyRangeClasses();
        }
      });
      grid?.addEventListener('mouseleave', () => {
        if (this._hoverDate) {
          this._hoverDate = null;
          this._applyRangeClasses();
        }
      });
    }

    // ── Day pick logic ───────────────────────────────────────────────────
    _pickDay(date) {
      if (!date) return;

      if (this._editMode === 'start') {
        // Set start, clear end, stay open in 'end' mode
        this._startDate = date;
        this._endDate   = null;
        this._editMode  = 'end';
        this._hoverDate = null;
        this._syncInputs();
        this._refreshPanel(false);
        // Update active-field styling
        this._updateActiveStyling();
      } else {
        // 'end' mode
        if (!this._startDate || date >= this._startDate) {
          this._endDate = date;
          this._hoverDate = null;
          this._syncInputs();
          this._close();
          this._dispatch();
        } else {
          // Picked before start — reset start to this date
          this._startDate = date;
          this._endDate   = null;
          this._hoverDate = null;
          this._syncInputs();
          this._refreshPanel(false);
        }
      }
    }

    // ── Open / close ─────────────────────────────────────────────────────
    _open() {
      if (this._bool('disabled')) return;
      this._isOpen = true;
      // Focus the start or end date in the calendar grid
      const ref = (this._editMode === 'end' && this._endDate)
        ? this._endDate
        : (this._startDate || new Date());
      this._focusedDate  = new Date(ref);
      this._displayYear  = this._focusedDate.getFullYear();
      this._displayMonth = this._focusedDate.getMonth();
      this._refreshPanel(true);
      this._updateActiveStyling();
    }

    _close() {
      if (!this._isOpen) return;
      this._isOpen    = false;
      this._hoverDate = null;
      const panel = this.shadowRoot.querySelector('.drp__panel');
      panel?.classList.remove('drp__panel--open');
      // Reset aria-expanded on both triggers
      this.shadowRoot.querySelectorAll('.drp__trigger, .drp__input').forEach(el => {
        el.setAttribute('aria-expanded', 'false');
      });
      this._updateActiveStyling();
    }

    // ── Refresh only the panel's innerHTML without full shadow re-render ─
    _refreshPanel(focusFocused = false) {
      const panel = this.shadowRoot.querySelector('.drp__panel');
      if (!panel) return;

      panel.innerHTML = this._panelHTML();
      panel.classList.toggle('drp__panel--open', this._isOpen);

      // Update aria-expanded on both triggers
      const startTrigger = this.shadowRoot.querySelector('.drp__trigger--start');
      const endTrigger   = this.shadowRoot.querySelector('.drp__trigger--end');
      startTrigger?.setAttribute('aria-expanded', String(this._isOpen && this._editMode === 'start'));
      endTrigger?.setAttribute('aria-expanded',   String(this._isOpen && this._editMode === 'end'));

      this._wirePanel();

      if (focusFocused && this._isOpen) {
        requestAnimationFrame(() => {
          const iso = this._focusedDate ? this._toISO(this._focusedDate) : null;
          const btn = iso ? panel.querySelector(`[data-date="${iso}"]`) : null;
          (btn || panel.querySelector('.drp__day:not([disabled])')).focus?.();
        });
      }
    }

    // ── Dynamically update range highlight classes without re-rendering ──
    // Called on hover to update the in-range tint preview.
    _applyRangeClasses() {
      const panel = this.shadowRoot.querySelector('.drp__panel');
      if (!panel) return;

      const startISO   = this._startDate ? this._toISO(this._startDate) : null;
      // Use hoverDate as the preview end when in 'end' mode with no confirmed end
      const effectiveEnd = this._endDate || (this._editMode === 'end' ? this._hoverDate : null);
      const endISO       = effectiveEnd ? this._toISO(effectiveEnd) : null;

      // Normalize in case hover is before start
      const lo = (startISO && endISO && endISO < startISO) ? endISO   : startISO;
      const hi = (startISO && endISO && endISO < startISO) ? startISO : endISO;

      const isConfirmedEnd = !!(this._endDate && endISO);
      const isPreviewEnd   = !!(this._hoverDate && !this._endDate && endISO);

      panel.querySelectorAll('.drp__day').forEach(btn => {
        const iso = btn.dataset.date;
        btn.classList.toggle('drp__day--range-start',   iso === startISO && iso !== endISO);
        btn.classList.toggle('drp__day--range-single',  iso === startISO && iso === endISO);
        btn.classList.toggle('drp__day--in-range',      !!(lo && hi && iso > lo && iso < hi));
        btn.classList.toggle('drp__day--range-end',     iso === endISO && iso !== startISO && isConfirmedEnd);
        btn.classList.toggle('drp__day--range-preview', iso === endISO && iso !== startISO && isPreviewEnd);
      });
    }

    // ── Update the active-field border styling ───────────────────────────
    _updateActiveStyling() {
      const startField = this.shadowRoot.querySelector('.drp__field:first-of-type');
      const endField   = this.shadowRoot.querySelector('.drp__field:last-of-type');
      if (!startField || !endField) return;
      startField.classList.toggle('drp__field--active', this._isOpen && this._editMode === 'start');
      endField.classList.toggle('drp__field--active',   this._isOpen && this._editMode === 'end');
    }

    // ── Sync both input values from state ────────────────────────────────
    _syncInputs() {
      const si = this.shadowRoot.querySelector('.drp__input--start');
      const ei = this.shadowRoot.querySelector('.drp__input--end');
      if (si) si.value = this._startDate ? this._formatDate(this._startDate) : '';
      if (ei) ei.value = this._endDate   ? this._formatDate(this._endDate)   : '';
    }

    // ── Dispatch change event ────────────────────────────────────────────
    _dispatch() {
      this.dispatchEvent(new CustomEvent('ads-date-range-change', {
        bubbles: true, composed: true,
        detail: {
          startValue : this._startDate ? this._formatDate(this._startDate) : '',
          startISO   : this._startDate ? this._toISO(this._startDate)      : '',
          startDate  : this._startDate || null,
          endValue   : this._endDate   ? this._formatDate(this._endDate)   : '',
          endISO     : this._endDate   ? this._toISO(this._endDate)        : '',
          endDate    : this._endDate   || null,
        }
      }));
    }

    // ── Keyboard navigation ──────────────────────────────────────────────
    _onDocKeydown(e) {
      if (!this._isOpen) return;
      if (!e.composedPath().includes(this)) return;

      const onGrid = () => {
        const a = this.shadowRoot.activeElement;
        return a && a.classList.contains('drp__day');
      };

      switch (e.key) {
        case 'Escape':
          e.preventDefault();
          this._close();
          const activeTrigger = this.shadowRoot.querySelector(
            this._editMode === 'start' ? '.drp__trigger--start' : '.drp__trigger--end'
          );
          activeTrigger?.focus();
          break;
        case 'Tab':
          this._close();
          break;
        case 'ArrowLeft':  if (onGrid()) { e.preventDefault(); this._moveFocus(-1);  } break;
        case 'ArrowRight': if (onGrid()) { e.preventDefault(); this._moveFocus(1);   } break;
        case 'ArrowUp':    if (onGrid()) { e.preventDefault(); this._moveFocus(-7);  } break;
        case 'ArrowDown':  if (onGrid()) { e.preventDefault(); this._moveFocus(7);   } break;
        case 'PageUp':
          if (onGrid()) {
            e.preventDefault();
            this._displayMonth--;
            if (this._displayMonth < 0) { this._displayMonth = 11; this._displayYear--; }
            this._clampFocused(); this._refreshPanel(true);
          }
          break;
        case 'PageDown':
          if (onGrid()) {
            e.preventDefault();
            this._displayMonth++;
            if (this._displayMonth > 11) { this._displayMonth = 0; this._displayYear++; }
            this._clampFocused(); this._refreshPanel(true);
          }
          break;
        case 'Home':
          if (onGrid() && this._focusedDate) {
            e.preventDefault();
            const d = new Date(this._focusedDate);
            d.setDate(d.getDate() - d.getDay());
            this._navToDate(d);
          }
          break;
        case 'End':
          if (onGrid() && this._focusedDate) {
            e.preventDefault();
            const d = new Date(this._focusedDate);
            d.setDate(d.getDate() + (6 - d.getDay()));
            this._navToDate(d);
          }
          break;
        case 'Enter':
        case ' ':
          if (onGrid() && this._focusedDate) {
            e.preventDefault();
            this._pickDay(new Date(this._focusedDate));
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
      if (date.getMonth() !== this._displayMonth || date.getFullYear() !== this._displayYear) {
        this._displayYear  = date.getFullYear();
        this._displayMonth = date.getMonth();
      }
      this._refreshPanel(true);
    }

    _clampFocused() {
      if (!this._focusedDate) return;
      const max = new Date(this._displayYear, this._displayMonth + 1, 0).getDate();
      this._focusedDate = new Date(this._displayYear, this._displayMonth,
        Math.min(this._focusedDate.getDate(), max));
    }

    _onDocClick(e) {
      if (this._isOpen && !e.composedPath().includes(this)) this._close();
    }

    // ── Date utilities (identical to ads-date-picker) ────────────────────
    _formatDate(d) {
      return `${String(d.getMonth()+1).padStart(2,'0')}/${String(d.getDate()).padStart(2,'0')}/${d.getFullYear()}`;
    }
    _parseDate(str) {
      if (!str) return null;
      str = str.trim();
      if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(str)) {
        const [mo, dy, yr] = str.split('/').map(Number);
        const dt = new Date(yr, mo - 1, dy);
        if (!isNaN(dt) && dt.getMonth() === mo - 1 && dt.getDate() === dy) return dt;
      }
      if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return this._parseISODate(str);
      return null;
    }
    _parseISODate(str) {
      if (!str) return null;
      const p = str.split('-').map(Number);
      if (p.length !== 3 || p.some(isNaN)) return null;
      return new Date(p[0], p[1] - 1, p[2]);
    }
    _toISO(d) {
      return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    }

    _calIcon() {
      return `<svg class="drp__cal-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M0 0h24v24H0V0z" fill="none"/>
        <path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zm0-12H5V6h14v2zm-7 5h5v5h-5z"/>
      </svg>`;
    }

    // ── Shadow styles ────────────────────────────────────────────────────
    // The range grid uses full-width day buttons (width: 100%) so the range
    // tint forms a continuous band across cells. The ::before pseudo-element
    // renders the centered circular/square selection indicator on top of the
    // tint, and .drp__day-num sits above ::before via position: relative z-index: 1.
    _css() {
      return `<style>

        :host { display: block; }

        /* ── Outer wrapper ──────────────────────────────────────────── */
        .drp {
          display: flex;
          flex-direction: column;
          width: 100%;
        }

        /* ── Two-field row ──────────────────────────────────────────── */
        .drp__row {
          display: flex;
          align-items: flex-end;
          gap: 0;
          position: relative; /* calendar panel positions relative to this */
          width: 100%;
        }

        /* ── Separator arrow ────────────────────────────────────────── */
        .drp__sep {
          font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
          font-size: var(--typeramp-body-sm-font-size, 14px);
          color: var(--global-text-body-color-tertiary, #808080);
          padding: 0 8px;
          /* Align to the vertical center of the input height */
          padding-bottom: calc(var(--form-input-textfield-height-md, 40px) * 0.5 - 8px);
          flex-shrink: 0;
          align-self: flex-end;
        }

        /* ── Field (label + input-wrap) ─────────────────────────────── */
        .drp__field {
          display: flex;
          flex-direction: column;
          flex: 1;
          min-width: 0;
        }

        /* ── Label ──────────────────────────────────────────────────── */
        .drp__label {
          display: block;
          font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
          font-size: var(--form-label-text-sm-font-size, 14px);
          line-height: var(--form-label-text-sm-line-height, 20px);
          letter-spacing: var(--form-label-text-sm-letter-spacing, -0.16px);
          font-weight: var(--form-label-text-font-weight, 400);
          color: var(--form-label-text-color-primary, #000);
          margin-bottom: var(--form-label-spacing, 12px);
        }

        .drp__req {
          font-size: var(--form-label-requiredmark-font-size, 16px);
          color: var(--form-label-requiredmark-color, #d60d0d);
          font-weight: var(--form-label-requiredmark-font-weight, 600);
          margin-right: 2px;
        }

        /* ── Input wrapper ──────────────────────────────────────────── */
        .drp__input-wrap {
          position: relative;
          width: 100%;
        }

        /* ── Text input ─────────────────────────────────────────────── */
        .drp__input {
          display: block;
          width: 100%;
          font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
          font-size: var(--typeramp-body-md-font-size, 16px);
          line-height: var(--typeramp-body-md-line-height, 24px);
          font-weight: var(--font-weight-regular, 400);
          color: var(--form-input-text-color-typing, #000);
          min-height: var(--form-input-textfield-height-md, 40px);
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
             silently drops the whole transition declaration
             (focus ring, hover and panel open would snap). */
          transition:
            border-color     var(--duration-fast, 150ms) var(--easing-standard, ease),
            background-color var(--duration-fast, 150ms) var(--easing-standard, ease),
            box-shadow       var(--duration-fast, 150ms) var(--easing-standard, ease);
        }

        .drp__input::placeholder { color: var(--form-input-text-color-rested, #555); }

        /* Hover — not while focused: Focus keeps the Rested colours and only the
           Focus Block ring signals focus (as ads-text-field / ads-date-picker).
           :where() keeps the plain :hover specificity. */
        .drp__input:hover:not(:disabled):where(:not(:focus)) {
          background-color: var(--form-input-background-hover, #F1F1EF);
          border-color: var(--form-input-border-hover, #7500C0);
        }

        .drp__input:focus-visible:not(:disabled) {
          box-shadow:
            var(--focusblock-glow, 0 0 1px 2px rgba(161, 0, 255, 0.25)),
            0 0 0 var(--focusblock-outline-inner-border, 2px) var(--focusblock-outline-inner-color, #FFF),
            0 0 0 var(--focusblock-outline-outer-spread, 4px) var(--focusblock-outline-outer-color-brand, #A100FF);
        }

        .drp__input:disabled {
          background-color: var(--form-input-background-inactive, #CFCFCF);
          color: var(--form-input-text-color-inactive, #202020);
          border-color: var(--form-input-border-inactive, #CFCFCF);
          cursor: not-allowed;
        }

        /* Active-mode input — shows which end is being edited. Rested colours
           + the Focus Block ring, like a focused field (and like ads-select's
           open trigger), instead of the hover look. */
        .drp__field--active .drp__input {
          box-shadow:
            var(--focusblock-glow, 0 0 1px 2px rgba(161, 0, 255, 0.25)),
            0 0 0 var(--focusblock-outline-inner-border, 2px) var(--focusblock-outline-inner-color, #FFF),
            0 0 0 var(--focusblock-outline-outer-spread, 4px) var(--focusblock-outline-outer-color-brand, #A100FF);
        }

        /* ── Calendar trigger ───────────────────────────────────────── */
        .drp__trigger {
          position: absolute;
          right: 0; top: 0; bottom: 0;
          width: 48px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: none;
          border: none;
          padding: 0;
          cursor: pointer;
          color: var(--global-text-body-color-secondary, #555);
          outline: none;
          transition: color var(--duration-fast, 150ms) var(--easing-standard, ease);
        }

        .drp__trigger:hover:not(:disabled) { color: var(--color-brand-core-400, #7500C0); }

        .drp__trigger:focus-visible {
          box-shadow:
            var(--focusblock-glow-inset, inset 0 0 1px 2px rgba(161, 0, 255, 0.25)),
            inset 0 0 0 var(--focusblock-outline-inner-border, 2px) var(--focusblock-outline-inner-color, #FFF),
            inset 0 0 0 var(--focusblock-outline-outer-spread, 4px) var(--focusblock-outline-outer-color-brand, #A100FF);
        }

        .drp__trigger:disabled { color: var(--form-input-text-color-inactive, #808080); cursor: not-allowed; }
        .drp__cal-icon { width: 20px; height: 20px; display: block; }

        /* ── Calendar panel ─────────────────────────────────────────── */
        .drp__panel {
          position: absolute;
          top: calc(100% + 4px);
          left: 0;
          z-index: 200;
          width: 320px;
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

        .drp__panel--open {
          opacity: 1;
          transform: translateY(0);
          pointer-events: auto;
        }

        /* ── Panel header ───────────────────────────────────────────── */
        .drp__phead {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 12px 8px;
          border-bottom: 1px solid var(--global-border-color-200, #CFCFCF);
        }

        .drp__phead-center {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 2px;
        }

        .drp__ptitle {
          font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
          font-size: var(--typeramp-body-md-font-size, 16px);
          font-weight: var(--font-weight-semibold, 600);
          color: var(--global-text-body-color-primary, #000);
        }

        /* Mode label — "Select start date" / "Select end date" */
        .drp__pmode {
          font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
          font-size: var(--typeramp-body-xs-font-size, 12px);
          font-weight: var(--font-weight-regular, 400);
          color: var(--color-brand-core-400, #7500C0);
          letter-spacing: 0.01em;
        }

        /* ── Nav buttons ────────────────────────────────────────────── */
        .drp__nav {
          width: 32px; height: 32px;
          display: flex; align-items: center; justify-content: center;
          background: none; border: none; padding: 0; cursor: pointer;
          color: var(--global-text-body-color-secondary, #555);
          border-radius: var(--global-corners-xs, 4px);
          outline: none; flex-shrink: 0;
          transition:
            color            var(--duration-fast, 150ms) var(--easing-standard, ease),
            background-color var(--duration-fast, 150ms) var(--easing-standard, ease);
        }
        .drp__nav svg { width: 16px; height: 16px; }
        .drp__nav:hover {
          color: var(--global-text-body-color-primary, #000);
          background-color: var(--form-input-background-hover, #F1F1EF);
        }
        .drp__nav:focus-visible { box-shadow: inset 0 0 0 2px var(--color-brand-core-300, #A100FF); }

        /* ── Weekday headers ────────────────────────────────────────── */
        .drp__wkdays {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          padding: 8px 12px 4px;
        }
        .drp__wkday {
          font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
          font-size: var(--typeramp-body-xs-font-size, 12px);
          font-weight: var(--font-weight-semibold, 600);
          color: var(--global-text-body-color-secondary, #555);
          text-align: center;
          padding: 2px 0;
        }

        /* ── Day grid ───────────────────────────────────────────────── */
        .drp__grid {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          padding: 4px 12px 12px;
          gap: 2px 0;
        }

        /* ── Day button — full-width for continuous range tinting ────── */
        /* The ::before pseudo-element provides the centered visual indicator
           (circle/square). The .drp__day-num span renders above it via z-index.
           The element's background provides the range fill (full cell width). */
        .drp__day {
          position: relative;
          isolation: isolate;   /* limits z-index scope to within the button */
          width: 100%;
          height: 36px;
          border-radius: var(--form-input-corners, 0px);
          background: none;
          border: none;
          padding: 0;
          cursor: pointer;
          font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
          font-size: var(--typeramp-body-sm-font-size, 14px);
          font-weight: var(--font-weight-regular, 400);
          color: var(--global-text-body-color-primary, #000);
          outline: none;
          display: flex;
          align-items: center;
          justify-content: center;
          transition:
            background-color var(--duration-fast, 150ms) var(--easing-standard, ease),
            color            var(--duration-fast, 150ms) var(--easing-standard, ease);
        }

        /* Centered indicator (hover bg, selection fill, today ring) */
        .drp__day::before {
          content: '';
          position: absolute;
          top: 1px;
          left: 50%;
          transform: translateX(-50%);
          width: 34px;
          height: 34px;
          border-radius: var(--form-input-corners, 0px);
          z-index: -1;
          transition:
            background-color var(--duration-fast, 150ms) var(--easing-standard, ease),
            border-color     var(--duration-fast, 150ms) var(--easing-standard, ease);
        }

        /* Day number — floated above the ::before via z-index */
        .drp__day-num {
          position: relative;
          z-index: 1;
        }

        /* Hover: light indicator */
        .drp__day:hover:not([disabled])::before {
          background: var(--form-input-background-hover, #F1F1EF);
        }

        /* Keyboard focus ring: full-width inset */
        .drp__day:focus-visible {
          box-shadow: inset 0 0 0 2px var(--color-brand-core-300, #A100FF);
        }

        /* Today: ring on the indicator */
        .drp__day--today::before {
          border: 1px solid var(--color-brand-core-300, #A100FF);
        }
        .drp__day--today { color: var(--color-brand-core-400, #7500C0); font-weight: var(--font-weight-semibold, 600); }

        /* Other-month: dimmed */
        .drp__day--other { color: var(--global-text-body-color-tertiary, #808080); }

        /* ── Range: full range tint fills left half → start circle ──── */
        .drp__day--range-start {
          /* Tint from center rightward; the left half stays clear */
          background: linear-gradient(to right,
            transparent 50%,
            var(--color-brand-core-100, #E6DCFF) 50%
          );
          color: var(--color-neutral-white, #FFF);
          font-weight: var(--font-weight-semibold, 600);
        }
        .drp__day--range-start::before {
          background: var(--color-brand-core-400, #7500C0);
          border: none;
        }

        /* ── Range: in-between days — full-width tint ────────────────── */
        .drp__day--in-range {
          background: var(--color-brand-core-100, #E6DCFF);
        }
        .drp__day--in-range:hover:not([disabled])::before {
          background: rgba(117,0,192,0.1);
        }

        /* ── Range: end → circle with tint on right half cleared ──────── */
        .drp__day--range-end {
          background: linear-gradient(to left,
            transparent 50%,
            var(--color-brand-core-100, #E6DCFF) 50%
          );
          color: var(--color-neutral-white, #FFF);
          font-weight: var(--font-weight-semibold, 600);
        }
        .drp__day--range-end::before {
          background: var(--color-brand-core-400, #7500C0);
          border: none;
        }

        /* ── Range: hover preview of end (ring, not filled) ─────────── */
        .drp__day--range-preview::before {
          border: 2px solid var(--color-brand-core-300, #A100FF);
          background: none;
        }
        .drp__day--range-preview {
          background: linear-gradient(to left,
            transparent 50%,
            var(--color-brand-core-100, #E6DCFF) 50%
          );
          color: var(--color-brand-core-400, #7500C0);
          font-weight: var(--font-weight-semibold, 600);
        }

        /* ── Single-day range (start = end) ─────────────────────────── */
        .drp__day--range-single {
          background: none;
          color: var(--color-neutral-white, #FFF);
          font-weight: var(--font-weight-semibold, 600);
        }
        .drp__day--range-single::before {
          background: var(--color-brand-core-400, #7500C0);
        }

        /* Disabled */
        .drp__day[disabled] {
          color: var(--global-text-body-color-tertiary, #808080);
          opacity: 0.5;
          cursor: not-allowed;
        }

        /* ── Dark mode ───────────────────────────────────────────────── */
        :host([data-ads-theme="dark"]) .drp__label {
          color: var(--color-neutral-white, #FFF);
        }
        :host([data-ads-theme="dark"]) .drp__sep {
          color: rgba(255,255,255,0.3);
        }
        :host([data-ads-theme="dark"]) .drp__input {
          background-color: rgba(255,255,255,0.06);
          border-color: rgba(255,255,255,0.18);
          border-bottom-color: rgba(255,255,255,0.35);
          color: var(--color-neutral-white, #FFF);
        }
        :host([data-ads-theme="dark"]) .drp__input::placeholder { color: rgba(255,255,255,0.4); }
        :host([data-ads-theme="dark"]) .drp__input:hover:not(:disabled):where(:not(:focus)) {
          background-color: rgba(255,255,255,0.1);
          border-color: var(--color-brand-core-200, #C2A3FF);
        }
        /* Dark focus / active — the same Focus Block ring as light mode (base
           rules), on the dark Rested colours; no dark override. */
        :host([data-ads-theme="dark"]) .drp__trigger { color: rgba(255,255,255,0.6); }
        :host([data-ads-theme="dark"]) .drp__trigger:hover:not(:disabled) {
          color: var(--color-brand-core-200, #C2A3FF);
        }
        :host([data-ads-theme="dark"]) .drp__panel {
          background: var(--color-neutral-500, #202020);
          border-color: rgba(255,255,255,0.12);
          box-shadow: 0 8px 24px rgba(0,0,0,.5);
        }
        :host([data-ads-theme="dark"]) .drp__phead {
          border-bottom-color: rgba(255,255,255,0.12);
        }
        :host([data-ads-theme="dark"]) .drp__ptitle { color: var(--color-neutral-white, #FFF); }
        :host([data-ads-theme="dark"]) .drp__pmode  { color: var(--color-brand-core-200, #C2A3FF); }
        :host([data-ads-theme="dark"]) .drp__nav    { color: rgba(255,255,255,0.55); }
        :host([data-ads-theme="dark"]) .drp__nav:hover {
          color: var(--color-neutral-white, #FFF);
          background-color: rgba(255,255,255,0.08);
        }
        :host([data-ads-theme="dark"]) .drp__wkday  { color: rgba(255,255,255,0.45); }
        :host([data-ads-theme="dark"]) .drp__day    { color: var(--color-neutral-white, #FFF); }
        :host([data-ads-theme="dark"]) .drp__day:hover:not([disabled])::before {
          background: rgba(255,255,255,0.08);
        }
        :host([data-ads-theme="dark"]) .drp__day--other { color: rgba(255,255,255,0.3); }
        :host([data-ads-theme="dark"]) .drp__day--today { color: var(--color-brand-core-200, #C2A3FF); }
        :host([data-ads-theme="dark"]) .drp__day--today::before {
          border-color: var(--color-brand-core-200, #C2A3FF);
        }
        :host([data-ads-theme="dark"]) .drp__day--range-start,
        :host([data-ads-theme="dark"]) .drp__day--range-end {
          background-image: none;
        }
        :host([data-ads-theme="dark"]) .drp__day--range-start {
          background: linear-gradient(to right, transparent 50%, rgba(161,0,255,0.25) 50%);
        }
        :host([data-ads-theme="dark"]) .drp__day--range-end {
          background: linear-gradient(to left, transparent 50%, rgba(161,0,255,0.25) 50%);
        }
        :host([data-ads-theme="dark"]) .drp__day--range-start::before,
        :host([data-ads-theme="dark"]) .drp__day--range-end::before {
          background: var(--color-brand-core-300, #A100FF);
        }
        :host([data-ads-theme="dark"]) .drp__day--in-range {
          background: rgba(161,0,255,0.2);
        }
        :host([data-ads-theme="dark"]) .drp__day--range-preview::before {
          border-color: var(--color-brand-core-200, #C2A3FF);
        }
        :host([data-ads-theme="dark"]) .drp__day--range-preview {
          background: linear-gradient(to left, transparent 50%, rgba(161,0,255,0.2) 50%);
          color: var(--color-brand-core-200, #C2A3FF);
        }
        :host([data-ads-theme="dark"]) .drp__day[disabled] { color: rgba(255,255,255,0.2); }

        /* ── Reduced motion ─────────────────────────────────────────── */
        @media (prefers-reduced-motion: reduce) {
          .drp__input, .drp__trigger, .drp__panel, .drp__nav, .drp__day, .drp__day::before {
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

  customElements.define('ads-date-range-picker', AdsDateRangePicker);
})();
