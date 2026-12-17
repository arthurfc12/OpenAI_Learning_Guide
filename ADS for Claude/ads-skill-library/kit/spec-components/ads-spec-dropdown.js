/**
 * ADS Dropdown — <ads-dropdown>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 * Native Custom Element, shadow DOM. Provides a trigger + floating panel system
 * for displaying a vertical list of selectable options.
 *
 * The panel itself is a shadow DOM container. Items inside it are supplied by
 * the consumer as slotted light DOM — any HTML is valid. Keyboard navigation
 * targets elements marked with [data-dropdown-item] inside the slotted content.
 *
 * Attributes:
 *   open        {boolean}  Presence forces the panel permanently visible — used
 *               for anatomy diagrams and static documentation specimens.
 *               hide() is a no-op while this attribute is set.
 *
 *   width       {number}   Panel width in px. Default: 240.
 *
 *   placement   "bottom" | "top"   Default: "bottom".
 *               Where the panel opens relative to the trigger.
 *
 *   size        "md" | "sm"   Default: "md".
 *               Item size. md: 44px min-height rows, Body/MD text.
 *               sm: compact 32px rows (--utilitydropdown-item-height-sm)
 *               with UI Text/SM — for dense UI such as toolbars and editors.
 *               Matches the Figma Dropdown "Size" property (MD / SM).
 *
 * Slots:
 *   trigger     The element that opens/closes the panel when clicked.
 *               aria-expanded and aria-controls are set on this element automatically.
 *
 *   (default)   Panel content — items, group headings, search bars, etc.
 *               Mark navigable items with data-dropdown-item to enable ↑/↓ movement.
 *               Item inner markup is up to the consumer. Doc-page convention
 *               (Figma _Base/Item): [checkbox] [.dd-item__icon] [.dd-item__leading
 *               slot — avatar, flag, any content] .dd-item__label [.dd-item__trailing].
 *
 * Shadow parts:
 *   panel       The dropdown panel container. Use ::part(panel) to override
 *               positioning or width in anatomy/demo page CSS.
 *
 * Public methods:
 *   show()      Open the panel programmatically.
 *   hide()      Close the panel. No-op when the open attribute is set.
 *   toggle()    Open if closed; close if open.
 *
 * Events (bubble: true, composed: true — cross shadow boundaries):
 *   ads-open    Fired when the panel opens.
 *   ads-close   Fired when the panel closes.
 *   ads-select  Fired when a [data-dropdown-item] is activated (click or Enter).
 *               detail: { item: HTMLElement, value: string | null }
 *
 * Keyboard:
 *   ↑ / ↓       Move focus between [data-dropdown-item] elements in the panel.
 *   Enter       Activate the focused item.
 *   Escape      Close the panel and return focus to the trigger.
 *   Tab         Native tab — moves focus out of the panel (and closes it).
 *
 * Load order:
 *   ads-spec-scrollbar.js must be loaded BEFORE ads-spec-dropdown.js.
 *   The dropdown renders <ads-scrollbar> inside its shadow DOM panel to provide
 *   ADS-styled scrolling when items exceed the 320px height ceiling.
 *
 * Usage:
 *   <ads-dropdown>
 *     <button slot="trigger" type="button">
 *       Options
 *       <svg aria-hidden="true"><!-- chevron --></svg>
 *     </button>
 *     <div data-dropdown-item role="option" tabindex="-1">Selection 1</div>
 *     <div data-dropdown-item role="option" tabindex="-1">Selection 2</div>
 *   </ads-dropdown>
 *
 *   // Dark mode — wrap in any ancestor with data-theme="dark"
 *   <div data-theme="dark">
 *     <ads-dropdown>...</ads-dropdown>
 *   </div>
 */

class AdsDropdown extends HTMLElement {

  static get observedAttributes() {
    return ['open', 'width', 'placement', 'size'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open', delegatesFocus: false });

    // Per-instance unique ID for aria-controls linking.
    this._uid = `ads-dd-${AdsDropdown._seq++}`;

    // Runtime state
    this._visible = false;

    // Bound event listeners stored for removal on disconnect.
    this._onClickOutside = null;
    this._onKeydown = null;
    this._onTriggerClick = null;
  }

  // ─── Attribute accessors ──────────────────────────────────────────────────

  get isForced()   { return this.hasAttribute('open'); }
  get panelWidth() { return parseInt(this.getAttribute('width'), 10) || 240; }
  get placement()  { return this.getAttribute('placement') || 'bottom'; }
  get size()       { return this.getAttribute('size') === 'sm' ? 'sm' : 'md'; }

  // ─── Lifecycle ────────────────────────────────────────────────────────────

  connectedCallback() {
    this._render();
    // Must run after _render(): for attributes present in the initial markup,
    // attributeChangedCallback fires during upgrade *before* connectedCallback,
    // when .dd-panel doesn't exist yet, so its _applyPlacement() call no-ops.
    // Without this, placement="bottom-end" only takes effect after the first
    // open, and the closed (visibility:hidden but still laid out) panel sits
    // left-aligned past the viewport edge, causing a page-wide horizontal
    // scrollbar whenever the trigger is near the right edge.
    this._applyPlacement();
    this._hookTriggerSlot();
    this._hookItemClicks();
    if (this.isForced) this._setVisible(true);
  }

  disconnectedCallback() {
    this._detachGlobalListeners();
  }

  attributeChangedCallback(name, old, newVal) {
    if (!this.isConnected) return;

    if (name === 'open') {
      // Attribute added → force open; removed → close.
      this._setVisible(this.hasAttribute('open'));
    }

    if (name === 'width') {
      const panel = this.shadowRoot.querySelector('.dd-panel');
      if (panel) panel.style.width = `${this.panelWidth}px`;
    }

    if (name === 'placement') {
      this._applyPlacement();
    }

    // Item size is pure CSS (:host([size="sm"])); an open panel re-measures
    // so its height fits the resized rows.
    if (name === 'size' && this._visible) {
      this._setScrollbarHeight();
    }
  }

  // ─── Public API ───────────────────────────────────────────────────────────

  show()   { this._setVisible(true); }
  hide()   { if (this.isForced) return; this._setVisible(false); }
  toggle() { this._visible ? this.hide() : this.show(); }

  // ─── Item click wiring ───────────────────────────────────────────────────
  // Event delegation on the host — catches clicks on any [data-dropdown-item]
  // inside the component regardless of how deep in the slotted tree they sit.
  // Keyboard Enter also routes through item.click() so this is the single path.

  _hookItemClicks() {
    this.addEventListener('click', (e) => {
      if (!this._visible) return;
      const item = e.target.closest('[data-dropdown-item]');
      if (item && this.contains(item)) {
        this._activateItem(item);
      }
    });
  }

  // ─── Trigger slot wiring ──────────────────────────────────────────────────
  // Runs on connectedCallback and on slot change. Picks up the first slotted
  // element, sets ARIA attributes, and wires the click → toggle handler.

  _hookTriggerSlot() {
    const slot = this.shadowRoot.querySelector('slot[name="trigger"]');
    if (!slot) return;

    slot.addEventListener('slotchange', () => {
      const trigger = slot.assignedElements()[0];
      if (!trigger) return;

      // ARIA: link trigger to panel and mark it as a menu control.
      trigger.setAttribute('aria-haspopup', 'listbox');
      trigger.setAttribute('aria-expanded', 'false');
      trigger.setAttribute('aria-controls', `${this._uid}-panel`);

      // Remove any previously attached handler before re-attaching.
      if (this._onTriggerClick) {
        trigger.removeEventListener('click', this._onTriggerClick);
      }
      this._onTriggerClick = () => this.toggle();
      trigger.addEventListener('click', this._onTriggerClick);
    });
  }

  // ─── Panel visibility ─────────────────────────────────────────────────────

  _setVisible(visible) {
    this._visible = visible;
    const panel   = this.shadowRoot.querySelector('.dd-panel');
    const trigger = this._getTrigger();

    if (!panel) return;

    panel.classList.toggle('dd-panel--open', visible);
    if (trigger) {
      trigger.setAttribute('aria-expanded', visible ? 'true' : 'false');
    }

    if (visible) {
      this._applyPlacement();
      this._setScrollbarHeight();
      this._attachGlobalListeners(trigger);
      // Items open in rested state. Focus stays on the trigger;
      // ↓ moves into the list on first keypress.
      this._dispatch('ads-open');
    } else {
      this._detachGlobalListeners();
      this._dispatch('ads-close');
    }
  }

  // ─── Placement ────────────────────────────────────────────────────────────
  //
  // Supported values:
  //   "bottom"      — panel opens below, left-aligned to trigger (default)
  //   "bottom-end"  — panel opens below, right-aligned to trigger
  //   "top"         — panel opens above, left-aligned to trigger
  //   "top-end"     — panel opens above, right-aligned to trigger

  _applyPlacement() {
    const panel = this.shadowRoot.querySelector('.dd-panel');
    if (!panel) return;

    const isTop = this.placement === 'top' || this.placement === 'top-end';
    const isEnd = this.placement === 'bottom-end' || this.placement === 'top-end';

    // Vertical: above or below the trigger
    if (isTop) {
      panel.style.top          = 'auto';
      panel.style.bottom       = '100%';
      panel.style.marginTop    = '0';
      panel.style.marginBottom = '0';
    } else {
      panel.style.top          = '100%';
      panel.style.bottom       = 'auto';
      panel.style.marginTop    = '0';
      panel.style.marginBottom = '0';
    }

    // Horizontal: right-align ("end") or left-align (default)
    // "end" aligns the panel's RIGHT edge to the trigger's RIGHT edge —
    // prevents overflow when the trigger sits at the far right of the header.
    if (isEnd) {
      panel.style.right = '0';
      panel.style.left  = 'auto';
    } else {
      panel.style.left  = '0';
      panel.style.right = 'auto';
    }
  }

  // ─── Scrollbar height ─────────────────────────────────────────────────────
  // Called every time the panel opens. Measures the total height of all slotted
  // items and sets the ads-scrollbar host height to min(content, MAX_PX).
  // This keeps short lists compact (no empty space below the last item) while
  // capping long lists so the ADS scrollbar appears at the ceiling.

  _setScrollbarHeight() {
    const scrollbar = this.shadowRoot.querySelector('.dd-scrollbar');
    if (!scrollbar) return;

    // Panel is opacity:0 / visibility:hidden when closed but still laid out —
    // offsetHeight is valid on slotted elements (they're always in the document).
    const MAX_PX = 320; // ~7 items at the 44px min-height baseline
    const slot   = this.shadowRoot.querySelector('slot:not([name])');
    if (!slot) return;

    let totalHeight = 0;
    slot.assignedElements({ flatten: true }).forEach(el => {
      totalHeight += el.offsetHeight;
    });

    // Fall back to MAX_PX if content height is 0 (e.g. items not yet laid out).
    scrollbar.style.height = Math.min(totalHeight || MAX_PX, MAX_PX) + 'px';
  }

  // ─── Global event listeners ───────────────────────────────────────────────
  // Attached while the panel is open; removed on close or disconnect.

  _attachGlobalListeners(trigger) {
    this._onClickOutside = (e) => {
      // Use composedPath() instead of contains(e.target) — when ads-dropdown is
      // hosted inside another web component's shadow DOM (e.g. ads-prompt-bar),
      // e.target is retargeted to the host element at the document level, making
      // contains() incorrectly treat slotted trigger clicks as "outside" clicks.
      // composedPath() reveals the full event path regardless of shadow boundaries.
      const path = e.composedPath ? e.composedPath() : [];
      if (!path.includes(this)) {
        this.hide();
      }
    };

    this._onKeydown = (e) => {
      switch (e.key) {
        case 'Escape':
          e.preventDefault();
          this.hide();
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
          // Let Tab close the panel naturally as focus leaves.
          this.hide();
          break;

        case 'Enter':
          // Fire a native click — the host-level item handler picks it up,
          // dispatches ads-select, and hides. Anchor items also navigate.
          if (document.activeElement?.hasAttribute('data-dropdown-item')) {
            e.preventDefault();
            document.activeElement.click();
          }
          break;
      }
    };

    // Capture phase catches clicks before any stopPropagation in child trees.
    setTimeout(() => {
      document.addEventListener('click', this._onClickOutside, true);
      document.addEventListener('keydown', this._onKeydown, true);
    }, 0);
  }

  _detachGlobalListeners() {
    if (this._onClickOutside) {
      document.removeEventListener('click', this._onClickOutside, true);
      this._onClickOutside = null;
    }
    if (this._onKeydown) {
      document.removeEventListener('keydown', this._onKeydown, true);
      this._onKeydown = null;
    }
  }

  // ─── Item navigation ──────────────────────────────────────────────────────
  // Collects [data-dropdown-item] elements from the default slot's light DOM.

  _getItems() {
    const slot = this.shadowRoot.querySelector('slot:not([name])');
    if (!slot) return [];

    const items = [];
    slot.assignedElements({ flatten: true }).forEach(el => {
      if (el.hasAttribute('data-dropdown-item')) {
        items.push(el);
      }
      el.querySelectorAll('[data-dropdown-item]').forEach(child => items.push(child));
    });
    return items.filter(item => !item.hasAttribute('disabled') &&
                                !item.classList.contains('dd-item--inactive'));
  }

  _focusItem(index) {
    const items = this._getItems();
    if (!items[index]) return;
    items[index].focus();
    // Scroll the item into view inside the ads-scrollbar container.
    // block:'nearest' prevents jumping when the item is already visible.
    items[index].scrollIntoView({ block: 'nearest' });
  }

  _moveFocus(direction) {
    const items   = this._getItems();
    if (!items.length) return;
    const current = items.indexOf(document.activeElement);
    const next    = (current + direction + items.length) % items.length;
    if (!items[next]) return;
    items[next].focus();
    items[next].scrollIntoView({ block: 'nearest' });
  }

  _activateItem(item) {
    this._dispatch('ads-select', {
      item,
      value: item.getAttribute('data-value') ?? item.textContent.trim() ?? null,
    });
    this.hide();
  }

  // ─── Helpers ──────────────────────────────────────────────────────────────

  _getTrigger() {
    const slot = this.shadowRoot.querySelector('slot[name="trigger"]');
    return slot?.assignedElements()[0] ?? null;
  }

  _dispatch(name, detail = {}) {
    this.dispatchEvent(new CustomEvent(name, {
      bubbles:  true,
      composed: true,
      detail,
    }));
  }

  // ─── Shadow DOM construction ───────────────────────────────────────────────

  _render() {
    this.shadowRoot.innerHTML = `
      <style>${this._css()}</style>

      <!-- Host wrapper keeps trigger + panel in a shared positioning context. -->
      <div class="dd-host">

        <!-- Trigger slot: consumer provides any focusable element.
             aria-expanded + aria-controls are set in JS after slotchange. -->
        <slot name="trigger"></slot>

        <!-- Panel: absolutely positioned below (or above) the trigger.
             role="listbox" marks this as a collection of selectable options.
             part="panel" allows ::part(panel) overrides in anatomy page CSS. -->
        <div
          class="dd-panel"
          id="${this._uid}-panel"
          role="listbox"
          part="panel"
          style="width: ${this.panelWidth}px;"
        >
          <!-- ADS scrollbar wraps the slot. Height is set by _setScrollbarHeight()
               on each open: min(total item height, 320px). Short lists stay compact
               (no gap); long lists get the ADS-styled scrollbar at the 320px ceiling.
               ads-scrollbar.js must be loaded before ads-dropdown.js. -->
          <ads-scrollbar class="dd-scrollbar" variant="neutral">
            <slot></slot>
          </ads-scrollbar>
        </div>

      </div>
    `;
  }

  // ─── Styles ───────────────────────────────────────────────────────────────
  // ADS tokens are px lengths — use var(..., Npx) directly.
  // CSS custom properties cascade through shadow boundaries automatically.

  _css() {
    return `
      /* ── Host ────────────────────────────────────────────────────────────── */
      :host {
        display: inline-block;
        position: relative;
      }

      /* ── Positioning wrapper ─────────────────────────────────────────────── */
      .dd-host {
        position: relative;
        display: inline-block;
      }

      /* ── Panel container ─────────────────────────────────────────────────── */
      /* Positioned absolutely below the trigger. Hidden via opacity + pointer-
         events so screen readers don't see it when closed (the host <div>
         stays in the DOM for smooth transitions). Transitions match ADS fast
         duration token. Square corners per --utilitydropdown-corners.          */
      .dd-panel {
        position:        absolute;
        top:             100%;
        left:            0;
        z-index:         1000;

        background:      var(--utilitydropdown-container-background-rested, #ffffff);
        border:          1px solid var(--utilitydropdown-container-border-rested, transparent);
        border-radius:   var(--utilitydropdown-corners, 0px);

        /* shadow-md — two-layer per ADS elevation spec */
        box-shadow:
          var(--global-shadows-md-a-x, 0px)
          var(--global-shadows-md-a-y, 4px)
          var(--global-shadows-md-a-blur, 8px)
          var(--global-shadows-md-a-spread, 3px)
          var(--global-shadows-md-a-color, rgba(0, 0, 0, 0.15)),
          var(--global-shadows-md-b-x, 0px)
          var(--global-shadows-md-b-y, 1px)
          var(--global-shadows-md-b-blur, 3px)
          var(--global-shadows-md-b-spread, 0px)
          var(--global-shadows-md-b-color, rgba(0, 0, 0, 0.30));

        /* overflow is intentionally not set here — ads-scrollbar's :host
           { overflow: hidden } handles content clipping. Setting it here
           would suppress the scrollbar's own overflow behaviour. */

        /* Closed state — invisible and non-interactive */
        opacity:         0;
        transform:       translateY(-6px);
        pointer-events:  none;
        visibility:      hidden;

        /* Motion: --duration-* tokens already resolve to a time (e.g. 150ms) in
           spec-tokens.css, so they are used directly. Wrapping them in
           calc(... * 1ms) multiplies time by time, which is invalid CSS and
           silently drops the whole transition declaration
           (the menu open/close would snap). */
        transition:
          opacity   var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1)),
          transform var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1)),
          visibility var(--duration-fast, 150ms) step-end;
      }

      /* ── Panel open state ────────────────────────────────────────────────── */
      .dd-panel--open {
        opacity:        1;
        transform:      translateY(0);
        pointer-events: auto;
        visibility:     visible;
        transition:
          opacity   var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1)),
          transform var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1)),
          visibility 0ms;
      }

      /* ── Slotted item base styles ────────────────────────────────────────── */
      /* ::slotted() applies to direct children of the default slot.
         Deeper descendants (grand-children) must be styled by the consumer.  */
      ::slotted([data-dropdown-item]) {
        display:        flex;
        align-items:    flex-start;
        gap:            var(--utilitydropdown-item-gap, 8px);
        /* min-height instead of fixed height so described (multi-line) items
           can grow. 48px = Figma Dropdown/Item/Height (MD). */
        min-height:     var(--utilitydropdown-item-height, 48px);
        /* !important overrides the document-level * { padding: 0 } reset.
           Shadow ::slotted rules sit below document author rules in the
           normal cascade, so the reset wins without !important. */
        padding-top:    var(--utilitydropdown-item-padding-top, 8px) !important;
        padding-bottom: var(--utilitydropdown-item-padding-bottom, 8px) !important;
        padding-left:   var(--utilitydropdown-item-padding-left, 16px) !important;
        padding-right:  var(--utilitydropdown-item-padding-right, 16px) !important;
        background:     var(--utilitydropdown-container-background-rested, #ffffff);
        color:          var(--utilitydropdown-item-text-rested, #202020);
        font-family:    var(--font-brand, 'Graphik', Arial, sans-serif);
        /* Figma _Base/Item: UI Text/MD Regular */
        font-size:      var(--typeramp-uitext-md-font-size, 16px);
        line-height:    var(--typeramp-uitext-md-line-height, 24px);
        letter-spacing: var(--typeramp-uitext-md-letter-spacing, -0.16px);
        cursor:         pointer;
        outline:        none;
        border:         none;
        width:          100%;
        box-sizing:     border-box;
        user-select:    none;
        border-left:    var(--utilitydropdown-item-border-width, 0px)
                        solid var(--utilitydropdown-item-border-color-rested, transparent);
      }

      /* ── SM size ─────────────────────────────────────────────────────────
         size="sm": compact rows — 32px (--utilitydropdown-item-height-sm)
         and UI Text/SM (14px / 16px line height). The 8px top/bottom padding
         is unchanged, so a single line lands exactly on 32px; min-height
         still lets multi-line items grow. Matches Figma Dropdown Size=SM. */
      :host([size="sm"]) ::slotted([data-dropdown-item]) {
        min-height:     var(--utilitydropdown-item-height-sm, 32px);
        font-size:      var(--typeramp-uitext-sm-font-size, 14px);
        line-height:    var(--typeramp-uitext-sm-line-height, 16px);
        letter-spacing: var(--typeramp-uitext-sm-letter-spacing, 0px);
      }

      ::slotted([data-dropdown-item]:hover) {
        background: var(--utilitydropdown-container-background-hover, #f1f1ef);
        color:      var(--utilitydropdown-item-text-hover, #555555);
      }

      /* Any focus (mouse-opened or keyboard) gets the hover colours … */
      ::slotted([data-dropdown-item]:focus) {
        background: var(--utilitydropdown-container-background-hover, #f1f1ef);
        color:      var(--utilitydropdown-item-text-hover, #555555);
        outline:    none;
      }
      /* … and keyboard focus adds Figma's Focus Block (State=Focus): 2px
         inner ring + brand outer ring, inset so it stays inside the panel.
         Same ring as ads-select's options. */
      ::slotted([data-dropdown-item]:focus-visible) {
        box-shadow:
          var(--focusblock-glow-inset, inset 0 0 1px 2px rgba(161, 0, 255, 0.25)),
          inset 0 0 0 var(--focusblock-outline-inner-border, 2px)
            var(--focusblock-outline-inner-color, #fff),
          inset 0 0 0 calc(var(--focusblock-outline-inner-border, 2px) + var(--focusblock-outline-outer-spread, 4px))
            var(--focusblock-outline-outer-color-brand, #a100ff);
      }

      /* ── Selected state ──────────────────────────────────────────────────────
         Items marked aria-selected="true" get a --border-xs (1px) inset ring in
         brand-400 (dark purple). Uses box-shadow instead of border so the
         layout width of the item is not affected by the selection indicator.  */
      ::slotted([data-dropdown-item][aria-selected="true"]) {
        box-shadow: inset 0 0 0 var(--border-xs, 1px) var(--color-brand-400, #7500C0);
      }


      /* ── Scrollbar wrapper ──────────────────────────────────────────────── */
      /* Width fills the panel. Height is set in JS (_setScrollbarHeight) each
         time the panel opens: min(total item height, 320px). This keeps the
         panel compact for short lists and caps long lists at ~6.5 items before
         the ADS scrollbar appears. No height declaration here — JS owns it. */
      .dd-scrollbar {
        display: block;
        width: 100%;
      }

      /* ── Mobile full-width ────────────────────────────────────────────────── */
      /* On narrow viewports (≤ 768px) the dropdown panel expands to fill its
         containing block instead of using the fixed pixel width. This ensures
         items are comfortably tappable and the panel doesn't clip outside the
         sidebar or any other narrow container.
         !important overrides the inline style="width: Xpx" set in _render(). */
      @media (max-width: 768px) {
        :host {
          display: block;
        }
        .dd-host {
          display: block;
          width: 100%;
        }
        .dd-panel {
          width:  100% !important;
          left:   0 !important;
          right:  0 !important;
        }
      }
    `;
  }
}

// Sequence counter for unique IDs across multiple instances on the same page.
AdsDropdown._seq = 0;

// Register as <ads-dropdown>.
customElements.define('ads-dropdown', AdsDropdown);
