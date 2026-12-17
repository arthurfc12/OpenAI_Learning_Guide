/**
 * ADS Select — <ads-select>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 * Native Custom Element, shadow DOM. A styled form select field that
 * opens an ads-dropdown-compatible panel of slotted options.
 *
 * The trigger is a styled <button> that mirrors the text-field input
 * tokens (same borders, heights, and type ramp). The panel is an
 * absolutely-positioned listbox that animates in below the trigger.
 * Slotted items are light DOM — consumers mark them with
 * [data-dropdown-item] and [data-value] exactly as they would for
 * <ads-dropdown>.
 *
 * Attributes:
 *   label           {string}  Label text above the field.
 *   label-appendix  {string}  Secondary label text — "(Optional)" etc.
 *   placeholder     {string}  Text shown when no option is selected.
 *                             Default: "Select an option".
 *   value           {string}  data-value of the pre-selected option.
 *                             Resolved to display text on slotchange.
 *   name            {string}  Form field name (exposed on the host for
 *                             form association — not wired to a hidden input
 *                             in this prototype build).
 *   input-id        {string}  id for the internal trigger. Auto-generated
 *                             if not set.
 *   size            "sm"|"md"|"lg"  Default: "md".
 *   disabled        {boolean}
 *   required        {boolean} Adds red asterisk and aria-required.
 *   critical        {boolean} Error / invalid state.
 *   error-text      {string}  Error message shown when critical.
 *   hint-text       {string}  Persistent helper text below the field.
 *   open            {boolean} Force the panel permanently open — for
 *                             anatomy diagrams and static specimens.
 *                             hide() is a no-op while this is set.
 *   multiple        {boolean} Multi-select. Each option toggles on click /
 *                             Enter / Space and the panel stays open; the
 *                             listbox is aria-multiselectable. Put an
 *                             <ads-checkbox> inside each option to show its
 *                             state — the select keeps its `checked` in sync
 *                             (clicks pass through to the option). `value`
 *                             is a comma-separated list of data-values. The
 *                             trigger shows the placeholder (none), the
 *                             option's label (one) or "N selected" (two+).
 *
 * Slots:
 *   (default)  Panel options. Mark each selectable option with
 *              [data-dropdown-item] and [data-value]. Add tabindex="-1"
 *              so items are focusable via JS but not in the tab order
 *              when the panel is closed.
 *
 * Events (bubble: true, composed: true):
 *   ads-select-change  Fired when the user selects an option.
 *                      detail: { value: string, label: string, item: HTMLElement }
 *                      With `multiple`: fired on every toggle, and detail
 *                      also carries values: string[] and labels: string[]
 *                      (value / label are the comma-joined lists).
 *
 * Public methods:
 *   open()   Open the panel programmatically.
 *   close()  Close the panel. No-op when the open attribute is set.
 *
 * Usage:
 *   <ads-select label="Country" placeholder="Select a country" name="country">
 *     <div data-dropdown-item data-value="us" tabindex="-1">United States</div>
 *     <div data-dropdown-item data-value="uk" tabindex="-1">United Kingdom</div>
 *     <div data-dropdown-item data-value="ca" tabindex="-1">Canada</div>
 *   </ads-select>
 *
 *   // Pre-selected value — resolved once slotted items connect
 *   <ads-select label="Region" value="eu">
 *     <div data-dropdown-item data-value="eu" tabindex="-1">Europe</div>
 *   </ads-select>
 *
 *   // Keyboard: ↑/↓ navigate options, Enter selects, Escape closes.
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


class AdsSelect extends HTMLElement {

  static get observedAttributes() {
    return [
      'label', 'label-appendix', 'placeholder',
      'value', 'name', 'input-id', 'size',
      'disabled', 'required', 'critical',
      'error-text', 'hint-text', 'open', 'multiple'
    ];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._uid = 'ads-sl-' + Math.random().toString(36).slice(2, 9);

    // Runtime state — not reflected back to attributes
    this._isOpen       = false;
    this._selectedValue = null;
    this._selectedLabel = null; // null → placeholder is shown
    this._selectedValues = [];  // multiple mode — data-values in option order

    // Global listener refs for clean removal
    this._onClickOutside = null;
    this._onKeydown      = null;
  }

  // ─── Attribute accessors ──────────────────────────────────────────────────

  get isForced()  { return this.hasAttribute('open'); }
  get isMultiple() { return this.hasAttribute('multiple'); }

  _bool(name)          { return this.hasAttribute(name); }
  _attr(name, def = '') {
    const v = this.getAttribute(name);
    return v !== null ? v : def;
  }

  // ─── Lifecycle ────────────────────────────────────────────────────────────

  connectedCallback() {
    if (window.adsTheme) window.adsTheme.watch(this);
    this._render();
    this._hookItemClicks();
    this._hookSlotChange();
    if (this.isForced) this._setOpen(true);
    // After first paint, lock the host to its initial pixel width so that
    // choosing a shorter or longer option never resizes the component.
    // The guard prevents overwriting a consumer-supplied inline width.
    requestAnimationFrame(() => {
      if (!this.style.width && this.offsetWidth > 0) {
        this.style.width = this.offsetWidth + 'px';
      }
    });
  }

  disconnectedCallback() {
    if (window.adsTheme) window.adsTheme.unwatch(this);
    this._detachGlobalListeners();
  }

  attributeChangedCallback(name, old, val) {
    if (!this.isConnected) return;
    if (old === val) return;

    if (name === 'open') {
      this._setOpen(this.hasAttribute('open'));
      return;
    }
    // For all other attribute changes: re-render, then re-apply open state.
    this._render();
    if (this._isOpen) this._setOpen(true);
  }

  // ─── Public API ───────────────────────────────────────────────────────────

  open()  { this._setOpen(true); }
  close() { if (this.isForced) return; this._setOpen(false); }

  // ─── Slot change — syncs value attribute to a pre-selected item label ─────
  // Runs once options are stamped into the DOM; finds the item whose
  // data-value matches the value attribute and sets the display label.

  _hookSlotChange() {
    const slot = this.shadowRoot.querySelector('slot');
    if (!slot) return;
    slot.addEventListener('slotchange', () => this._syncValueFromAttr());
  }

  _syncValueFromAttr() {
    const attrValue = this.getAttribute('value');
    if (this.isMultiple) {
      // Comma-separated list; an absent / empty value means nothing selected.
      const wanted = (attrValue || '').split(',').map(v => v.trim()).filter(Boolean);
      this._selectedValues = this._getItems()
        .map(i => i.getAttribute('data-value'))
        .filter(v => wanted.includes(v));
      this._syncMultipleItems();
      this._updateTriggerDisplay();
      return;
    }
    if (attrValue === null) return;
    const items = this._getItems();
    const match = items.find(i => i.getAttribute('data-value') === attrValue);
    if (!match) return;

    this._selectedValue = attrValue;
    this._selectedLabel = match.textContent.trim();
    items.forEach(i => {
      i.classList.toggle('sl-option--selected', i === match);
      i.setAttribute('aria-selected', i === match ? 'true' : 'false');
    });
    this._updateTriggerDisplay();
  }

  // ─── Item click delegation ────────────────────────────────────────────────
  // Slotted items are in the light DOM; their clicks bubble to the host.
  // Keyboard Enter routes through item.click() so this is the single path.

  _hookItemClicks() {
    this.addEventListener('click', (e) => {
      if (!this._isOpen) return;
      const item = e.target.closest('[data-dropdown-item]');
      if (item && this.contains(item)) {
        this._selectItem(item);
      }
    });
  }

  // ─── Trigger wiring ───────────────────────────────────────────────────────
  // Called after every _render() since the shadow DOM is rebuilt from scratch.

  _hookTrigger() {
    const trigger = this.shadowRoot.querySelector('.sl-trigger');
    if (!trigger) return;
    trigger.addEventListener('click', () => {
      if (this._bool('disabled')) return;
      this._toggle();
    });
  }

  _toggle() { this._isOpen ? this._setOpen(false) : this._setOpen(true); }

  // ─── Panel visibility ─────────────────────────────────────────────────────

  _setOpen(open) {
    this._isOpen = open;

    const fieldWrap = this.shadowRoot.querySelector('.sl-field-wrap');
    const trigger   = this.shadowRoot.querySelector('.sl-trigger');
    const panel     = this.shadowRoot.querySelector('.sl-panel');

    if (!panel) return;

    panel.classList.toggle('sl-panel--open', open);
    fieldWrap?.classList.toggle('sl-field-wrap--open', open);
    trigger?.classList.toggle('sl-trigger--open', open);
    trigger?.setAttribute('aria-expanded', open ? 'true' : 'false');

    if (open) {
      this._attachGlobalListeners(trigger);
      // Defer focus so CSS transition has started before items receive focus.
      setTimeout(() => {
        const selected = this._getItems().find(i => i.classList.contains('sl-option--selected'));
        const idx = selected ? this._getItems().indexOf(selected) : 0;
        this._focusItem(idx);
      }, 10);
    } else {
      this._detachGlobalListeners();
    }
  }

  // ─── Option selection ─────────────────────────────────────────────────────

  _selectItem(item) {
    if (this.isMultiple) { this._toggleItem(item); return; }
    this._selectedValue = item.getAttribute('data-value') ?? item.textContent.trim();
    this._selectedLabel = item.textContent.trim();

    // Mark selected item; clear all others.
    this._getItems().forEach(i => {
      i.classList.toggle('sl-option--selected', i === item);
      i.setAttribute('aria-selected', i === item ? 'true' : 'false');
    });

    this._updateTriggerDisplay();
    this._setOpen(false);
    this.shadowRoot.querySelector('.sl-trigger')?.focus();

    this.dispatchEvent(new CustomEvent('ads-select-change', {
      bubbles:  true,
      composed: true,
      detail: {
        value: this._selectedValue,
        label: this._selectedLabel,
        item,
      }
    }));
  }

  // ─── Multiple mode ────────────────────────────────────────────────────────

  // Toggle one option on / off. The panel stays open so several options
  // can be chosen in one pass; focus stays on the toggled option.
  _toggleItem(item) {
    const value = item.getAttribute('data-value') ?? item.textContent.trim();
    const on    = !this._selectedValues.includes(value);
    const order = this._getItems().map(i => i.getAttribute('data-value') ?? i.textContent.trim());
    this._selectedValues = order.filter(v =>
      v === value ? on : this._selectedValues.includes(v));
    this._syncMultipleItems();
    this._updateTriggerDisplay();
    item.focus();

    const labels = this._getItems()
      .filter(i => this._selectedValues.includes(i.getAttribute('data-value') ?? i.textContent.trim()))
      .map(i => i.textContent.trim());
    this.dispatchEvent(new CustomEvent('ads-select-change', {
      bubbles:  true,
      composed: true,
      detail: {
        value:  this._selectedValues.join(','),
        label:  labels.join(', '),
        values: this._selectedValues.slice(),
        labels,
        item,
      }
    }));
  }

  // Reflect the selection onto each option: aria-selected, the selected
  // class, and the `checked` state of an <ads-checkbox> inside the option.
  // The checkbox ignores pointer events so a click always lands on the
  // option (one toggle path, no double-toggle).
  _syncMultipleItems() {
    this._getItems().forEach(i => {
      const on = this._selectedValues.includes(i.getAttribute('data-value') ?? i.textContent.trim());
      i.classList.toggle('sl-option--selected', on);
      i.setAttribute('aria-selected', on ? 'true' : 'false');
      const box = i.querySelector('ads-checkbox');
      if (box) {
        box.toggleAttribute('checked', on);
        box.style.pointerEvents = 'none';
      }
    });
  }

  // Trigger text: placeholder when nothing is chosen. In multiple mode, one
  // choice shows its label and two or more show "N selected".
  _displayText() {
    const placeholder = this._attr('placeholder', 'Select an option');
    if (this.isMultiple) {
      const n = this._selectedValues.length;
      if (n === 0) return { text: placeholder, empty: true };
      if (n === 1) {
        const item = this._getItems().find(i =>
          (i.getAttribute('data-value') ?? i.textContent.trim()) === this._selectedValues[0]);
        return { text: item ? item.textContent.trim() : this._selectedValues[0], empty: false };
      }
      return { text: n + ' selected', empty: false };
    }
    return this._selectedLabel
      ? { text: this._selectedLabel, empty: false }
      : { text: placeholder, empty: true };
  }

  // Update only the trigger's value span without a full re-render.
  _updateTriggerDisplay() {
    const valueEl = this.shadowRoot.querySelector('.sl-value');
    if (!valueEl) return;
    const d = this._displayText();
    valueEl.textContent = d.text;
    valueEl.classList.toggle('sl-value--placeholder', d.empty);
  }

  // ─── Item navigation ──────────────────────────────────────────────────────
  // Collects [data-dropdown-item] elements from the default slot.

  _getItems() {
    const slot = this.shadowRoot.querySelector('slot');
    if (!slot) return [];
    const items = [];
    slot.assignedElements({ flatten: true }).forEach(el => {
      if (el.hasAttribute('data-dropdown-item')) items.push(el);
      el.querySelectorAll('[data-dropdown-item]').forEach(c => items.push(c));
    });
    return items.filter(i =>
      !i.hasAttribute('disabled') && !i.classList.contains('sl-option--disabled')
    );
  }

  _focusItem(index) {
    const items = this._getItems();
    if (items[index]) items[index].focus();
  }

  _moveFocus(dir) {
    const items = this._getItems();
    if (!items.length) return;
    const cur  = items.indexOf(document.activeElement);
    const next = (cur + dir + items.length) % items.length;
    items[next]?.focus();
  }

  // ─── Global event listeners (attached while panel is open) ───────────────

  _attachGlobalListeners(trigger) {
    this._onClickOutside = (e) => {
      // Close when clicking outside the host's light + shadow DOM.
      if (!this.contains(e.target) && e.target !== this) {
        this.close();
      }
    };

    this._onKeydown = (e) => {
      switch (e.key) {
        case 'Escape':
          e.preventDefault();
          this.close();
          trigger?.focus();
          break;
        case 'ArrowDown':
          e.preventDefault();
          this._moveFocus(1);
          break;
        case 'ArrowUp':
          e.preventDefault();
          this._moveFocus(-1);
          break;
        case 'Tab':
          this.close();
          break;
        case ' ':
          // Space toggles an option in multiple mode (Enter works in both modes).
          if (!this.isMultiple) break;
          // falls through
        case 'Enter':
          // Programmatic click routes back through the host's delegation handler.
          if (document.activeElement?.hasAttribute('data-dropdown-item')) {
            e.preventDefault();
            document.activeElement.click();
          }
          break;
      }
    };

    // setTimeout prevents the trigger's own opening click from immediately
    // re-closing the panel via the outside-click handler.
    setTimeout(() => {
      document.addEventListener('click',   this._onClickOutside, true);
      document.addEventListener('keydown', this._onKeydown,      true);
    }, 0);
  }

  _detachGlobalListeners() {
    if (this._onClickOutside) {
      document.removeEventListener('click',   this._onClickOutside, true);
      this._onClickOutside = null;
    }
    if (this._onKeydown) {
      document.removeEventListener('keydown', this._onKeydown, true);
      this._onKeydown      = null;
    }
  }

  // ─── Shadow DOM construction ───────────────────────────────────────────────

  _render() {
    const label      = this._attr('label');
    const appendix   = this._attr('label-appendix');
    const placeholder= this._attr('placeholder', 'Select an option');
    const size       = this._attr('size', 'md');
    const disabled   = this._bool('disabled');
    const required   = this._bool('required');
    const critical   = this._bool('critical');
    const errorText  = this._attr('error-text');
    const hintText   = this._attr('hint-text');
    const uid        = this._attr('input-id') || this._uid;

    const display      = this._displayText();
    const displayLabel = display.text;
    const hasValue     = !display.empty;

    const errorId    = uid + '-error';
    const hintId     = uid + '-hint';
    const describedBy = [
      errorText ? errorId : '',
      hintText  ? hintId  : ''
    ].filter(Boolean).join(' ');

    const labelContent = [
      required ? '<span class="sl-required" aria-hidden="true">*</span>' : '',
      label,
      appendix ? `<span class="sl-appendix">${appendix}</span>` : ''
    ].join('');

    // CSS state classes on the trigger
    const triggerClasses = [
      'sl-trigger',
      `sl-trigger--${size}`,
      critical ? 'sl-trigger--critical' : '',
      this._isOpen ? 'sl-trigger--open' : '',
    ].filter(Boolean).join(' ');

    this.shadowRoot.innerHTML = `
      ${this._css()}

      <div class="sl-wrapper">

        ${label ? `
        <label class="sl-label sl-label--${size}" id="${uid}-label"
               for="${uid}">${labelContent}</label>
        ` : ''}

        <!-- Field wrap — positioning context for the absolute panel -->
        <div class="sl-field-wrap${this._isOpen ? ' sl-field-wrap--open' : ''}">

          <!-- Trigger: styled as a text-field input; acts as combobox -->
          <button
            class="${triggerClasses}"
            type="button"
            id="${uid}"
            role="combobox"
            aria-haspopup="listbox"
            aria-expanded="${this._isOpen ? 'true' : 'false'}"
            aria-controls="${uid}-panel"
            ${label ? `aria-labelledby="${uid}-label"` : ''}
            ${describedBy ? `aria-describedby="${describedBy}"` : ''}
            ${required ? 'aria-required="true"' : ''}
            ${disabled ? 'disabled' : ''}
          >
            <span class="sl-value${hasValue ? '' : ' sl-value--placeholder'}">${displayLabel}</span>
            <!-- Chevron — rotates 180° via .sl-field-wrap--open .sl-chevron CSS rule -->
            <svg class="sl-chevron" width="20" height="20" viewBox="0 0 24 24"
                 fill="none" stroke="currentColor" stroke-width="1.5"
                 aria-hidden="true">
              <path d="M6 9l6 6 6-6" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>

          <!-- Panel — listbox positioned below the trigger -->
          <div
            class="sl-panel${this._isOpen ? ' sl-panel--open' : ''}"
            id="${uid}-panel"
            role="listbox"
            aria-label="${label || 'Options'}"
            ${this.isMultiple ? 'aria-multiselectable="true"' : ''}
          >
            <!-- Consumer supplies [data-dropdown-item] divs here -->
            <slot></slot>
          </div>

        </div><!-- /.sl-field-wrap -->

        ${errorText ? `
        <span class="sl-feedback sl-feedback--error" id="${errorId}" role="alert">
          <svg class="sl-feedback-icon" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
          </svg>${errorText}
        </span>` : ''}

        ${hintText ? `
        <span class="sl-feedback sl-feedback--hint" id="${hintId}">${hintText}</span>
        ` : ''}

      </div><!-- /.sl-wrapper -->
    `;

    // Attach trigger click after every render since shadow DOM is rebuilt.
    this._hookTrigger();
    // Re-attach slot change listener (slot element is new after re-render).
    this._hookSlotChange();
  }

  // ─── Styles ───────────────────────────────────────────────────────────────
  // ADS tokens are px lengths — use var(...) directly.
  // CSS custom properties cascade through the shadow boundary automatically.

  _css() {
    return `<style>
      /* ── Host ─────────────────────────────────────────────────────────── */
      :host {
        display: block;
      }

      /* ── Outer wrapper — vertical stack: label / field-wrap / feedback ── */
      .sl-wrapper {
        display: flex;
        flex-direction: column;
        max-width: var(--form-input-max-width, 848px);
        width: 100%;
      }

      /* ── Label ─────────────────────────────────────────────────────────── */
      .sl-label {
        display: block;
        font-family:    var(--font-brand, 'Graphik', Arial, sans-serif);
        font-size:      var(--form-label-text-sm-font-size, 14px);
        line-height:    var(--form-label-text-sm-line-height, 20px);
        letter-spacing: var(--form-label-text-sm-letter-spacing, -0.16px);
        font-weight:    var(--form-label-text-font-weight, 600);
        color:          var(--form-label-text-color-primary, #000);
        margin-bottom:  var(--form-label-spacing, 12px);
        cursor: default;
      }

      .sl-required {
        font-size:   var(--form-label-requiredmark-font-size, 16px);
        color:       var(--form-label-requiredmark-color, #d60d0d);
        font-weight: var(--form-label-requiredmark-font-weight, 600);
        margin-right: 2px;
      }

      .sl-appendix {
        color:       var(--form-label-text-color-optional, #555);
        font-weight: var(--font-weight-regular, 400);
        margin-left: 4px;
      }

      /* ── Field wrap — positioning context for the absolute panel ──────── */
      .sl-field-wrap {
        position: relative;
        width: 100%;
      }

      /* ── Trigger — the styled "select field" ──────────────────────────── */
      .sl-trigger {
        display:         flex;
        align-items:     center;
        justify-content: space-between;
        gap:             8px;
        width:           100%;
        /* Padding mirrors text-field: 12px horizontal, 8px vertical */
        padding: var(--form-input-padding-vertical, 8px)
                 var(--form-input-padding-horizontal, 12px);
        font-family:    var(--font-brand, 'Graphik', Arial, sans-serif);
        font-size:      var(--typeramp-body-md-font-size, 16px);
        line-height:    var(--typeramp-body-md-line-height, 24px);
        letter-spacing: var(--typeramp-body-md-letter-spacing, -0.16px);
        font-weight:    var(--font-weight-regular, 400);
        /* Rested: lighter top/side borders, darker bottom (matches text-field) */
        border:              var(--form-input-border, 1px) solid
                             var(--global-border-color-200, #cfcfcf);
        border-bottom-color: var(--form-input-border-rested, #555);
        border-radius:       var(--form-input-corners, 0px);
        background-color: var(--form-input-background-rested, #fff);
        color:            var(--form-input-text-color-rested, #555);
        text-align:  left;
        cursor:      pointer;
        outline:     none;
        box-sizing:  border-box;
        -webkit-appearance: none;
        appearance:         none;
        /* Motion: --duration-* tokens already resolve to a time (e.g. 150ms) in
           spec-tokens.css, so they are used directly. Wrapping them in
           calc(... * 1ms) multiplies time by time, which is invalid CSS and
           silently drops the whole transition (focus ring/hover would snap). */
        transition:
          border-color     var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0,0,0.58,1)),
          background-color var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0,0,0.58,1)),
          box-shadow       var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0,0,0.58,1));
      }

      /* Size heights — identical to text-field */
      .sl-trigger--sm { height: var(--form-input-textfield-height-sm, 32px); }
      .sl-trigger--md { height: var(--form-input-textfield-height-md, 40px); }
      .sl-trigger--lg {
        height:         var(--form-input-textfield-height-lg, 52px);
        font-size:      var(--typeramp-body-lg-font-size, 18px);
        line-height:    var(--typeramp-body-lg-line-height, 28px);
        letter-spacing: var(--typeramp-body-lg-letter-spacing, -0.18px);
      }

      /* Hover — full border shifts to brand-400. Not while open or focused:
         those keep the Rested colours (see below). :where() keeps the
         original specificity so the Critical rules still win. */
      .sl-trigger:hover:not(:disabled):not(.sl-trigger--open):where(:not(:focus-visible)) {
        background-color: var(--form-input-background-hover, #f1f1ef);
        border-color:     var(--form-input-border-hover, #7500c0);
      }

      /* Open / keyboard-focus — Rested colours (the base .sl-trigger fill and
         borders hold) + the ADS two-layer focus ring. The Figma Select's
         Opened=True variants nest the Text Field Focus state, which uses the
         rested colours; only the Focus Block ring signals focus. */
      .sl-trigger--open,
      .sl-trigger:focus-visible:not(:disabled) {
        box-shadow:
          var(--focusblock-glow, 0 0 1px 2px rgba(161, 0, 255, 0.25)),
          0 0 0 var(--focusblock-outline-inner-border, 2px)
            var(--focusblock-outline-inner-color, #fff),
          0 0 0 var(--focusblock-outline-outer-spread, 4px)
            var(--focusblock-outline-outer-color-brand, #a100ff);
      }

      /* Critical — matches ads-text-field: rested background, and only the
         bottom border carries the status colour; top / left / right keep the
         Rested colour (--global-border-color-200), as the Figma Select's nested
         Text Field Critical state does. It holds when open and on keyboard
         focus — the selectors match those rules' specificity and come later,
         so they win; the focus ring (box-shadow) still shows. Hover gets the
         full critical border (rule below). */
      .sl-trigger.sl-trigger--critical,
      .sl-trigger.sl-trigger--critical:hover:not(:disabled):not(.sl-trigger--open),
      .sl-trigger.sl-trigger--critical.sl-trigger--open,
      .sl-trigger.sl-trigger--critical:focus-visible:not(:disabled) {
        background-color:    var(--form-input-background-rested, #fff);
        border-color:        var(--global-border-color-200, #cfcfcf);
        border-bottom-color: var(--form-input-border-critical, #d60d0d);
      }
      /* Critical Hover — no tint, and the whole border takes the critical
         bottom-line colour, as the Figma Text Field Critical Hover variant
         (which the Figma Select nests). Not while open: the open panel keeps
         the rested-sides treatment above. */
      .sl-trigger.sl-trigger--critical:hover:not(:disabled):not(.sl-trigger--open):not(:focus-visible) {
        border-color: var(--form-input-border-critical, #d60d0d);
      }

      /* Disabled */
      .sl-trigger:disabled {
        background-color: var(--form-input-background-inactive, #f1f1ef);
        color:            var(--form-input-text-color-inactive, #555);
        border-color:     var(--form-input-border-inactive, #cfcfcf);
        cursor:           not-allowed;
      }

      /* ── Value text ─────────────────────────────────────────────────────── */
      .sl-value {
        flex:          1;
        min-width:     0; /* Allows overflow: hidden + ellipsis to work inside flex */
        overflow:      hidden;
        text-overflow: ellipsis;
        white-space:   nowrap;
        color: var(--form-input-text-color-typing, #000);
      }

      /* Placeholder color is the rested (muted) text color */
      .sl-value--placeholder {
        color: var(--form-input-text-color-rested, #555);
      }

      .sl-trigger:disabled .sl-value {
        color: var(--form-input-text-color-inactive, #555);
      }

      /* ── Chevron — rotates 180° when the panel is open ─────────────────── */
      .sl-chevron {
        width:      20px;
        height:     20px;
        flex-shrink: 0;
        color: var(--form-input-icon-search-inactive, #000);
        transition: transform var(--duration-fast, 150ms)
                    var(--easing-standard, cubic-bezier(0,0,0.58,1));
      }

      /* LG field — the chevron steps up to 24px (icon rule: 20px SM / MD, 24px LG) */
      .sl-trigger--lg .sl-chevron {
        width:  24px;
        height: 24px;
      }

      .sl-field-wrap--open .sl-chevron {
        transform: rotate(180deg);
      }

      /* Dark mode — the inactive icon token doesn't flip, so map to icon inverse */
      :host([data-ads-theme="dark"]) .sl-chevron {
        color: var(--global-icon-color-inverse, #FFFFFF);
      }

      .sl-trigger:disabled .sl-chevron {
        opacity: 0.4;
      }

      /* ── Panel ─────────────────────────────────────────────────────────── */
      /* Same visual treatment as ads-dropdown's .dd-panel.
         Offset below the field by --select-gap (Global/Gap/SM, 16px) — the
         same menu offset Dropdown Button and Split Button use. */
      .sl-panel {
        position:     absolute;
        top:          calc(100% + var(--select-gap, 16px));
        left:         0;
        right:        0;
        z-index:      1000;
        background:   var(--utilitydropdown-container-background-rested, #fff);
        border:       1px solid var(--utilitydropdown-container-border-rested, transparent);
        border-radius: var(--utilitydropdown-corners, 0px);
        box-shadow:
          var(--global-shadows-md-a-x, 0px)
          var(--global-shadows-md-a-y, 4px)
          var(--global-shadows-md-a-blur, 8px)
          var(--global-shadows-md-a-spread, 3px)
          var(--global-shadows-md-a-color, rgba(0,0,0,0.15)),
          var(--global-shadows-md-b-x, 0px)
          var(--global-shadows-md-b-y, 1px)
          var(--global-shadows-md-b-blur, 3px)
          var(--global-shadows-md-b-spread, 0px)
          var(--global-shadows-md-b-color, rgba(0,0,0,0.30));
        /* Long lists: cap height and scroll rather than overflowing the viewport */
        max-height:   320px;
        overflow-y:   auto;
        /* ADS scrollbar — neutral variant, md size; mirrors ads-scrollbar web
           component (::-webkit-scrollbar rules below; Firefox fallback in the
           @supports block after them). */
        /* No inner padding — Figma's Dropdown container is flush (items
           carry their own 8px / 16px padding). */
        padding:      0;
        /* Closed — invisible, non-interactive */
        opacity:        0;
        transform:      translateY(-6px);
        pointer-events: none;
        visibility:     hidden;
        transition:
          opacity   var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0,0,0.58,1)),
          transform var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0,0,0.58,1)),
          visibility var(--duration-fast, 150ms) step-end;
      }

      /* Open state */
      .sl-panel--open {
        opacity:        1;
        transform:      translateY(0);
        pointer-events: auto;
        visibility:     visible;
        transition:
          opacity   var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0,0,0.58,1)),
          transform var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0,0,0.58,1)),
          visibility 0ms;
      }

      /* ── ADS scrollbar — webkit pseudo-elements for the overflow panel ──── */
      .sl-panel::-webkit-scrollbar {
        width: var(--scrollbar-slider-width, 8px);
      }
      .sl-panel::-webkit-scrollbar-track {
        background:    var(--scrollbar-background);
        border-radius: 0;
      }
      .sl-panel::-webkit-scrollbar-thumb {
        background:    var(--scrollbar-slider-background-neutral-rested);
        border-radius: 0;
        border:        0;
        min-height:    var(--scrollbar-slider-height-md, 48px);
      }
      .sl-panel::-webkit-scrollbar-thumb:hover {
        background: var(--scrollbar-slider-background-neutral-hover);
      }
      .sl-panel::-webkit-scrollbar-thumb:active {
        background: var(--scrollbar-slider-background-neutral-selected);
      }
      .sl-panel::-webkit-scrollbar-corner {
        background: var(--scrollbar-background);
      }
      /* Firefox only: when scrollbar-width / scrollbar-color are set, current
           Chrome/Edge use them INSTEAD of the ::-webkit-scrollbar rules below,
           which rendered a native rounded scrollbar instead of the ADS one. */
      @supports not selector(::-webkit-scrollbar) {
        .sl-panel {
          scrollbar-width: thin;
          scrollbar-color: var(--scrollbar-slider-background-neutral-rested)
                           var(--scrollbar-background);
        }
      }

      /* ── Slotted group headers — non-interactive category labels ───────── */
      /* Use <div data-select-group> for optgroup-style section headings.
         No data-dropdown-item attr = not clickable; pointer-events: none. */
      /* Figma Dropdown _Base/Heading: UI Text/SM Semibold, sentence case
         (no uppercase / tracking), item text colour, 12px top / 4px bottom /
         16px side padding so it lines up with the items' text.
         !important on padding: the document-level * { padding: 0 } reset
         otherwise wins over ::slotted (that left the heading flush left). */
      ::slotted([data-select-group]) {
        display:         block;
        padding-top:     var(--global-gap-xs, 12px) !important;
        padding-right:   var(--utilitydropdown-item-padding-right, 16px) !important;
        padding-bottom:  var(--global-gap-2xs, 4px) !important;
        padding-left:    var(--utilitydropdown-item-padding-left, 16px) !important;
        font-family:     var(--font-brand, 'Graphik', Arial, sans-serif);
        font-size:       var(--typeramp-uitext-sm-font-size, 14px);
        line-height:     var(--typeramp-uitext-sm-line-height, 16px);
        letter-spacing:  0;
        font-weight:     var(--font-weight-semibold, 600);
        color:           var(--utilitydropdown-item-text-rested, #202020);
        cursor:          default;
        pointer-events:  none;
        user-select:     none;
      }

      /* ── Slotted option items ────────────────────────────────────────────── */
      /* Mirrors ads-dropdown's ::slotted([data-dropdown-item]) rules */
      ::slotted([data-dropdown-item]) {
        display:        flex;
        align-items:    center;
        height:         var(--utilitydropdown-item-height, 48px);
        /* !important overrides the document-level * { padding: 0 } reset.
           Shadow ::slotted rules sit below document author rules in the
           normal cascade, so the reset wins without !important. */
        padding-top:    var(--utilitydropdown-item-padding-top, 8px) !important;
        padding-bottom: var(--utilitydropdown-item-padding-bottom, 8px) !important;
        padding-left:   var(--utilitydropdown-item-padding-left, 16px) !important;
        padding-right:  var(--utilitydropdown-item-padding-right, 16px) !important;
        font-family:    var(--font-brand, 'Graphik', Arial, sans-serif);
        /* Figma _Base/Item: UI Text/MD Regular */
        font-size:      var(--typeramp-uitext-md-font-size, 16px);
        line-height:    var(--typeramp-uitext-md-line-height, 24px);
        letter-spacing: var(--typeramp-uitext-md-letter-spacing, -0.16px);
        color:          var(--utilitydropdown-item-text-rested, #202020);
        background:     var(--utilitydropdown-container-background-rested, #fff);
        cursor:         pointer;
        outline:        none;
        border:         none;
        width:          100%;
        box-sizing:     border-box;
        user-select:    none;
        border-left:    var(--utilitydropdown-item-border-width, 0px)
                        solid transparent;
      }

      /* SM size — Figma Dropdown Size=SM: 32px rows, UI Text/SM */
      :host([size="sm"]) ::slotted([data-dropdown-item]) {
        height:         var(--utilitydropdown-item-height-sm, 32px);
        font-size:      var(--typeramp-uitext-sm-font-size, 14px);
        line-height:    var(--typeramp-uitext-sm-line-height, 16px);
        letter-spacing: var(--typeramp-uitext-sm-letter-spacing, 0px);
      }

      ::slotted([data-dropdown-item]:hover) {
        background: var(--utilitydropdown-container-background-hover, #f1f1ef);
        color:      var(--utilitydropdown-item-text-hover, #555);
      }

      /* Hover highlight on any focus — mouse or keyboard */
      ::slotted([data-dropdown-item]:focus) {
        background: var(--utilitydropdown-container-background-hover, #f1f1ef);
        color:      var(--utilitydropdown-item-text-hover, #555);
        outline:    none;
      }

      /* ADS focus ring only for keyboard navigation (:focus-visible).
         Programmatic focus from mouse-open does not trigger :focus-visible,
         so the ring stays invisible until the user presses arrow keys. */
      ::slotted([data-dropdown-item]:focus-visible) {
        box-shadow:
          var(--focusblock-glow-inset, inset 0 0 1px 2px rgba(161, 0, 255, 0.25)),
          inset 0 0 0 var(--focusblock-outline-inner-border, 2px)
            var(--focusblock-outline-inner-color, #fff),
          inset 0 0 0 calc(
            (var(--focusblock-outline-inner-border, 2px) + var(--focusblock-outline-outer-spread, 4px)))
            var(--focusblock-outline-outer-color-brand, #a100ff);
      }

      /* Selected option — semibold weight, matches the trigger's displayed value */
      ::slotted(.sl-option--selected) {
        font-weight: var(--font-weight-semibold, 600);
      }
      /* Multiple mode — the option's checkbox shows its state, so the label
         keeps its regular weight. */
      :host([multiple]) ::slotted(.sl-option--selected) {
        font-weight: inherit;
      }

      /* ── Error / hint feedback ──────────────────────────────────────────── */
      .sl-feedback {
        display:     flex;
        align-items: center;
        gap:         4px;
        margin-top:  4px;
        font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
        font-size:      var(--typeramp-body-sm-font-size, 14px);
        line-height:    var(--typeramp-body-sm-line-height, 22px);
        font-weight:    var(--font-weight-regular, 400);
      }

      /* ADS status colour rule: the message text stays neutral (body text colour,
         flips in dark mode); only the icon carries the critical red. */
      .sl-feedback--error { color: var(--global-text-body-color-primary, #000); }
      .sl-feedback--hint  { color: var(--form-input-text-color-rested, #555); }

      /* Icon uses fill="currentColor"; the critical colour is set here so the
         message text can stay neutral — matches ads-text-field. */
      .sl-feedback-icon {
        width:      16px;
        height:     16px;
        flex-shrink: 0;
        /* critical-300 light, critical-200 dark (via the token) */
        color: var(--global-icon-color-critical, #D60D0D);
      }

      /* ── Inverse mode ────────────────────────────────────────────────────── */
      /* Triggered by data-mode="inverse" on any ancestor. Mirrors text-field
         inverse pattern exactly: transparent background, semi-transparent T/L/R
         borders, full-white bottom border, white text throughout. */
      :host-context([data-mode="inverse"]) .sl-label {
        color: var(--global-text-body-color-inverse);
      }
      :host-context([data-mode="inverse"]) .sl-appendix {
        color: rgba(255, 255, 255, 0.55);
      }
      :host-context([data-mode="inverse"]) .sl-required {
        color: rgba(255, 180, 180, 0.9);
      }
      :host-context([data-mode="inverse"]) .sl-trigger {
        background-color:    transparent;
        border-top-color:    rgba(255, 255, 255, 0.4);
        border-left-color:   rgba(255, 255, 255, 0.4);
        border-right-color:  rgba(255, 255, 255, 0.4);
        border-bottom-color: var(--global-border-color-inverse, white);
        color: var(--global-text-body-color-inverse, white);
      }
      :host-context([data-mode="inverse"]) .sl-chevron {
        color: var(--global-text-body-color-inverse, white);
      }
      /* Inverse value text — .sl-value sets its own colour (typing black /
         rested placeholder), so it must be flipped here too or the selected
         value stays black on the dark surface. Matches ads-text-field
         inverse: white value, 50% white placeholder, 40% white disabled. */
      :host-context([data-mode="inverse"]) .sl-value {
        color: var(--global-text-body-color-inverse, white);
      }
      :host-context([data-mode="inverse"]) .sl-value--placeholder {
        color: rgba(255, 255, 255, 0.5);
      }
      :host-context([data-mode="inverse"]) .sl-trigger:disabled .sl-value {
        color: rgba(255, 255, 255, 0.4);
      }
      /* Inverse hover — not while open or focused; open / focus keep the
         inverse Rested frame + ring. */
      :host-context([data-mode="inverse"]) .sl-trigger:hover:not(:disabled):not(.sl-trigger--open):where(:not(:focus-visible)) {
        background-color: rgba(255, 255, 255, 0.08);
        border-color:     var(--global-border-color-inverse, white);
      }
      :host-context([data-mode="inverse"]) .sl-trigger:focus-visible:not(:disabled) {
        box-shadow:
          0 0 0 var(--focusblock-outline-inner-border, 2px) rgba(255, 255, 255, 0.3),
          0 0 0 var(--focusblock-outline-outer-spread, 4px) rgba(255, 255, 255, 0.7);
      }
      /* Inverse Critical — dark red fill; top / left / right 40% white and a
         white bottom, as inverse Rested (matches ads-text-field).
         :host-context adds specificity, so this beats the light Critical rules. */
      :host-context([data-mode="inverse"]) .sl-trigger.sl-trigger--critical,
      :host-context([data-mode="inverse"]) .sl-trigger.sl-trigger--critical:hover:not(:disabled):not(.sl-trigger--open),
      :host-context([data-mode="inverse"]) .sl-trigger.sl-trigger--critical.sl-trigger--open,
      :host-context([data-mode="inverse"]) .sl-trigger.sl-trigger--critical:focus-visible:not(:disabled) {
        background-color:    var(--color-status-critical-400, #991B1B);
        border-color:        rgba(255, 255, 255, 0.4);
        border-bottom-color: var(--global-border-color-inverse, white);
      }
      /* Inverse Critical Hover — whole border white (the inverse bottom colour) */
      :host-context([data-mode="inverse"]) .sl-trigger.sl-trigger--critical:hover:not(:disabled):not(.sl-trigger--open):not(:focus-visible) {
        border-color: var(--global-border-color-inverse, white);
      }
      :host-context([data-mode="inverse"]) .sl-trigger:disabled {
        background-color: rgba(255, 255, 255, 0.08);
        border-color:     rgba(255, 255, 255, 0.3);
        color:            rgba(255, 255, 255, 0.4);
      }
      :host-context([data-mode="inverse"]) .sl-feedback--error {
        color: var(--global-text-body-color-inverse, white);
      }
      /* Lighter critical icon so it keeps 3:1 contrast on dark / gradient surfaces. */
      :host-context([data-mode="inverse"]) .sl-feedback-icon {
        color: var(--color-status-critical-200, #F87171);
      }
      :host-context([data-mode="inverse"]) .sl-feedback--hint {
        color: rgba(255, 255, 255, 0.6);
      }

      /* ── Reduced motion ─────────────────────────────────────────────────── */
      @media (prefers-reduced-motion: reduce) {
        .sl-trigger { transition-duration: 0.01ms !important; }
        .sl-chevron  { transition-duration: 0.01ms !important; }
        .sl-panel    { transition-duration: 0.01ms !important; }
      }
    </style>`;
  }
}

// Guard against duplicate registration (e.g. script loaded twice).
if (!customElements.get('ads-select')) {
  customElements.define('ads-select', AdsSelect);
}
