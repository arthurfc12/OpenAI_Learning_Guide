/**
 * ADS Dropdown Button — <ads-dropdown-button>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * Native Custom Element implementing the ADS Dropdown Button spec.
 * A single-trigger button that opens a floating panel of selectable menu items
 * when clicked. Unlike the Split Button, every click targets the dropdown panel —
 * there is no separate primary action. Appropriate when the exact action depends
 * on which menu item the user selects.
 *
 * This component delegates all dropdown panel behaviour to <ads-dropdown>:
 * panel appearance, elevation, outside-click-to-close, keyboard navigation
 * (ArrowUp / ArrowDown / Escape), and scroll behaviour are all provided by
 * the ads-dropdown component. Load ads-spec-scrollbar.js and ads-spec-dropdown.js
 * BEFORE this script.
 *
 * Attributes:
 *   label      {string}   Button text. Default: "Options"
 *
 *   palette    {string}   "brand" | "neutral" | "inverse" | "destructive"
 *              Default: "brand"
 *              brand       = brand-purple filled (primary) or outlined (tertiary)
 *              neutral     = neutral gray treatment
 *              inverse     = for use on dark/gradient surfaces
 *              destructive = red filled — reserved for dangerous actions
 *
 *   variant    {string}   "primary" | "secondary" | "tertiary" | "ghost"
 *              Default: "primary"
 *              primary   = brand-filled, white text (most prominent)
 *              secondary = black-filled (light) / white-filled (dark), inverts
 *              tertiary  = outlined with brand text
 *              ghost     = transparent, brand text, subtle hover fill
 *
 *   size       {string}   "sm" | "md" | "lg". Default: "md"
 *
 *   placement  {string}   "bottom" | "top". Default: "bottom"
 *              Determines whether the panel opens below or above the button.
 *              Use "top" when the button is near the bottom of the viewport.
 *
 *   width      {number}   Panel width in px. Default: 240
 *
 *   disabled   {boolean}  Disables the button and prevents the panel from opening.
 *
 * Unsupported combinations:
 *   destructive + tertiary is not supported — falls back to destructive + primary.
 *   (No ADS token exists for destructive-secondary-background-brand; the visual
 *   distinction would be ambiguous on a dangerous action.)
 *
 * Slots:
 *   (default)  Dropdown items. Mark each navigable item with the
 *              data-dropdown-item attribute and tabindex="-1" so ads-dropdown's
 *              keyboard navigation (ArrowUp / ArrowDown) can move focus.
 *
 *              Example:
 *              <ads-dropdown-button label="Actions">
 *                <div data-dropdown-item data-value="edit" tabindex="-1">Edit</div>
 *                <div data-dropdown-item data-value="delete" tabindex="-1">Delete</div>
 *              </ads-dropdown-button>
 *
 * CSS Parts:
 *   base    The inner <button>. Target with ads-dropdown-button::part(base) { }.
 *
 * Events (bubble: true, composed: true — cross shadow boundaries):
 *   ads-dropdown-button-open    Fires when the panel opens.
 *   ads-dropdown-button-close   Fires when the panel closes.
 *   ads-dropdown-button-select  Fires when a menu item is activated.
 *                               detail: { item: HTMLElement, value: string | null }
 *                               value is the data-value attribute of the clicked item.
 *
 * Open/close state:
 *   The .ddb-wrap div receives the class "ddb--open" when the panel is visible.
 *   This class drives chevron rotation via CSS transition.
 *
 * Keyboard:
 *   Escape        Close panel and return focus to button (handled by ads-dropdown).
 *   ArrowDown     Move focus to next [data-dropdown-item] (handled by ads-dropdown).
 *   ArrowUp       Move focus to previous [data-dropdown-item] (handled by ads-dropdown).
 *   Click outside Close the panel (handled by ads-dropdown).
 *
 * Dark mode:
 *   Set data-theme="dark" on any ancestor element.
 *
 * Dependencies (load before this script):
 *   ads-spec-scrollbar.js
 *   ads-spec-dropdown.js
 *
 * Usage:
 *   <script src="ads-spec-scrollbar.js"></script>
 *   <script src="ads-spec-dropdown.js"></script>
 *   <script src="ads-spec-dropdown-button.js"></script>
 *
 *   <!-- Default — brand primary, MD, opens below -->
 *   <ads-dropdown-button label="Actions">
 *     <div data-dropdown-item data-value="edit"      tabindex="-1">Edit</div>
 *     <div data-dropdown-item data-value="duplicate" tabindex="-1">Duplicate</div>
 *     <div data-dropdown-item data-value="move"      tabindex="-1">Move to…</div>
 *     <div data-dropdown-item data-value="delete"    tabindex="-1">Delete</div>
 *   </ads-dropdown-button>
 *
 *   <!-- Ghost variant, opens above the button -->
 *   <ads-dropdown-button label="More" palette="brand" variant="ghost" placement="top">
 *     <div data-dropdown-item data-value="print"  tabindex="-1">Print</div>
 *     <div data-dropdown-item data-value="export" tabindex="-1">Export</div>
 *   </ads-dropdown-button>
 *
 *   <!-- Destructive — irreversible actions menu -->
 *   <ads-dropdown-button label="Remove" palette="destructive" variant="primary">
 *     <div data-dropdown-item data-value="archive" tabindex="-1">Archive</div>
 *     <div data-dropdown-item data-value="delete"  tabindex="-1">Delete permanently</div>
 *   </ads-dropdown-button>
 *
 *   <!-- Listening for events -->
 *   <script>
 *     document.querySelector('ads-dropdown-button').addEventListener(
 *       'ads-dropdown-button-select', e => console.log('Selected:', e.detail.value)
 *     );
 *   </script>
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


class AdsDropdownButton extends HTMLElement {

  // ─── Observed attributes ──────────────────────────────────────────────────

  static get observedAttributes() {
    return ['label', 'palette', 'variant', 'size', 'placement', 'width', 'disabled'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });

    // Reference to the internal ads-dropdown element — set each time _render() runs.
    this._dd = null;
  }

  // ─── Attribute accessors ──────────────────────────────────────────────────

  /** Button label text. Falls back to "Options" if absent. */
  get label() { return this.getAttribute('label') || 'Options'; }

  /** "brand" (default) | "neutral" | "inverse" | "destructive" */
  get palette() {
    const v = this.getAttribute('palette');
    return ['brand', 'neutral', 'inverse', 'destructive'].includes(v) ? v : 'brand';
  }

  /** "primary" (default) | "secondary" | "tertiary" | "ghost" */
  get variant() {
    const v = this.getAttribute('variant');
    return ['primary', 'secondary', 'tertiary', 'ghost'].includes(v) ? v : 'primary';
  }

  /**
   * Returns the safe (supported) variant for the current palette.
   * destructive + tertiary is unsupported — falls back to destructive + primary.
   */
  get _safeVariant() {
    if (this.palette === 'destructive' && this.variant === 'tertiary') return 'primary';
    return this.variant;
  }

  /** "sm" | "md" (default) | "lg" */
  get size() {
    const v = this.getAttribute('size');
    return ['sm', 'md', 'lg'].includes(v) ? v : 'md';
  }

  /** "bottom" (default) | "top" — panel placement relative to the button. */
  get placement() {
    const v = this.getAttribute('placement');
    return ['bottom', 'top'].includes(v) ? v : 'bottom';
  }

  /** Panel width in px. Default: 240. */
  get panelWidth() {
    const v = parseInt(this.getAttribute('width'), 10);
    return isNaN(v) ? 240 : v;
  }

  /** Boolean — disables the button and prevents the panel from opening. */
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(val) {
    val ? this.setAttribute('disabled', '') : this.removeAttribute('disabled');
  }

  // ─── Lifecycle ────────────────────────────────────────────────────────────

  connectedCallback() {
    if (window.adsTheme) window.adsTheme.watch(this);
    this._render();
  }

  disconnectedCallback() {
    if (window.adsTheme) window.adsTheme.unwatch(this);
    // ads-dropdown removes its own document-level listeners on disconnect.
    // Null out the reference so any post-removal calls are no-ops.
    this._dd = null;
  }

  attributeChangedCallback() {
    // Any attribute change triggers a full re-render. Shadow DOM innerHTML
    // rebuild is cheap; ads-dropdown is re-created and re-wired each time.
    if (this.isConnected) this._render();
  }

  // ─── Rendering ───────────────────────────────────────────────────────────

  /**
   * Rebuilds the entire shadow DOM and re-wires all internal event listeners.
   * Called on first connect and on every attribute change.
   *
   * Slot items remain in ads-dropdown-button's light DOM throughout — they are
   * not moved; the <slot> re-distributes them into ads-dropdown on each render.
   * ads-dropdown uses slot.assignedElements({ flatten: true }) internally, which
   * follows through the re-slotted content to find [data-dropdown-item] elements
   * for keyboard navigation.
   */
  _render() {
    this.shadowRoot.innerHTML = '<style>' + this._css() + '</style>' + this._html();

    // Cache the ads-dropdown reference.
    this._dd = this.shadowRoot.querySelector('.ddb__dd');
    const btn  = this.shadowRoot.querySelector('.ddb');
    const wrap = this.shadowRoot.querySelector('.ddb-wrap');

    if (!btn || !this._dd) return;

    // ── Button click → toggle dropdown ─────────────────────────────────────
    // Uses the same mousedown-snapshot pattern as ads-split-button to avoid
    // the toggle/outside-click race condition. ads-dropdown's outside-click
    // listener runs in capture phase (before the click bubble), which means:
    //   - user clicks trigger while panel is open
    //   - capture phase fires → ads-dropdown hides panel (_visible → false)
    //   - bubble phase fires → without snapshot, toggle() would see _visible===false
    //     and re-open the panel (wrong behavior)
    // Snapshotting on mousedown (before the full click chain) solves the race.
    let _wasPanelOpen = false;
    btn.addEventListener('mousedown', () => {
      _wasPanelOpen = !!(this._dd && this._dd._visible);
    });
    btn.addEventListener('click', (e) => {
      if (this.disabled || !this._dd) return;
      e.stopPropagation();
      if (_wasPanelOpen) {
        // Panel was already open — the capture-phase listener closed it.
        // Nothing more to do; button returns to rested state.
        return;
      }
      this._dd.show();
    });

    // ── Slot click delegation ───────────────────────────────────────────────
    // Listens on the <slot> inside ads-dropdown. This listener sees the real
    // item target before shadow retargeting, so closest('[data-dropdown-item]')
    // works correctly on double-slotted items (light DOM → slot → ads-dropdown slot).
    const slot = this.shadowRoot.querySelector('slot');
    if (slot) {
      slot.addEventListener('click', (e) => {
        const item = e.target.closest('[data-dropdown-item]');
        if (!item) return;
        this.dispatchEvent(new CustomEvent('ads-dropdown-button-select', {
          bubbles:  true,
          composed: true,
          detail: {
            item,
            value: item.dataset.value || null
          }
        }));
        if (this._dd) this._dd.hide();
      });
    }

    // ── Sync visual state with ads-dropdown lifecycle ───────────────────────
    // .ddb--open on the wrap drives chevron rotation via CSS.
    if (this._dd) {
      this._dd.addEventListener('ads-open', () => {
        wrap.classList.add('ddb--open');
        btn.setAttribute('aria-expanded', 'true');
        this.dispatchEvent(new CustomEvent('ads-dropdown-button-open', {
          bubbles: true, composed: true
        }));
      });

      this._dd.addEventListener('ads-close', () => {
        wrap.classList.remove('ddb--open');
        btn.setAttribute('aria-expanded', 'false');
        // Return keyboard focus to the button when an item closes the panel.
        if (this.contains(document.activeElement)) btn.focus();
        this.dispatchEvent(new CustomEvent('ads-dropdown-button-close', {
          bubbles: true, composed: true
        }));
      });
    }
  }

  // ─── Shadow DOM HTML ──────────────────────────────────────────────────────

  _html() {
    const p        = this._escape(this.palette);
    const v        = this._escape(this._safeVariant);
    const s        = this._escape(this.size);
    const d        = this.disabled;

    // Chevron SVG: expand_more — Material Icons Sharp, 24px viewBox.
    // Rendered at the size-matched icon size via CSS: SM 16px · MD 20px · LG 24px.
    const chevron = (
      '<svg class="ddb__chevron" viewBox="0 0 24 24" fill="currentColor"' +
          ' aria-hidden="true" xmlns="http://www.w3.org/2000/svg">' +
        '<path d="M16.59 8.59L12 13.17 7.41 8.59 6 10l6 6 6-6z"/>' +
      '</svg>'
    );

    return (
      // .ddb-wrap is position:relative — the anchor for ads-dropdown's absolute panel.
      '<div class="ddb-wrap">' +

        // The trigger button — click wired in _render() to _dd.toggle().
        '<button' +
            ' class="ddb ddb--' + p + ' ddb--' + v + ' ddb--' + s + '"' +
            ' part="base"' +
            ' type="button"' +
            ' aria-haspopup="listbox"' +
            ' aria-expanded="false"' +
            (d ? ' disabled' : '') +
          '>' +
          '<span class="ddb__label">' + this._escape(this.label) + '</span>' +
          chevron +
        '</button>' +

        // ads-dropdown owns: panel shadow, elevation, outside-click, keyboard nav.
        // placement maps directly from this.placement ("bottom" or "top").
        // <slot> re-distributes light DOM items into ads-dropdown's default slot.
        '<ads-dropdown class="ddb__dd" width="' + this.panelWidth + '" placement="' + this._escape(this.placement) + '">' +
          '<slot></slot>' +
        '</ads-dropdown>' +

      '</div>'
    );
  }

  // ─── Shadow DOM CSS ───────────────────────────────────────────────────────

  _css() {
    // CRITICAL: no backtick characters inside this string — a backtick would
    // terminate the template literal in the caller, causing a silent parse error.
    //
    // CSS uses a cascade-variable architecture (same as ads-button.js):
    //   1. .ddb defines --ddb-* variables with transparent/neutral defaults.
    //   2. State rules (hover, active, disabled) READ from those variables —
    //      written once, not repeated per palette+variant.
    //   3. .ddb--{palette}.ddb--{variant} blocks OVERRIDE only the variables
    //      they need. This mirrors the exact pattern in ads-button.js.
    return (
      '/* ── Host ─────────────────────────────────────────────────────────────── */' +
      ':host {' +
      '  display:        inline-flex;' +
      '  vertical-align: middle;' +
      '  position:       relative;' +
      '}' +

      // .ddb-wrap is the containing block for ads-dropdown's absolute panel.
      '.ddb-wrap {' +
      '  display:  inline-flex;' +
      '  position: relative;' +
      '}' +

      '/* ── Base button ─────────────────────────────────────────────────────────' +
      '   Cascade variables — overridden by palette+variant selectors below.' +
      '   State rules (hover, active, disabled) read from these variables only; */' +
      '.ddb {' +
      '  --ddb-bg:              transparent;' +
      '  --ddb-bg-hover:        transparent;' +
      '  --ddb-bg-active:       transparent;' +
      '  --ddb-bg-inactive:     var(--color-neutral-200);' +
      '  --ddb-border:          transparent;' +
      '  --ddb-border-hover:    transparent;' +
      '  --ddb-border-active:   transparent;' +
      '  --ddb-border-inactive: var(--global-border-color-contrast);' +
      '  --ddb-text:            currentColor;' +
      '  --ddb-text-hover:      currentColor;' +
      '  --ddb-text-active:     currentColor;' +
      '  --ddb-text-inactive:   var(--color-neutral-400);' +

      '  display:          inline-flex;' +
      '  align-items:      center;' +
      '  justify-content:  center;' +
      '  gap:              var(--button-general-icon-spacing, 8px);' +
      '  box-sizing:       border-box;' +
      '  position:         relative;' +

      // Default sizing: md tier (overridden by .ddb--sm / .ddb--lg below)
      '  height:    var(--button-general-height-md, 40px);' +
      '  min-width: var(--button-general-min-width-md, 80px);' +
      '  padding: 0 var(--button-general-padding-horizontal, 24px);' +

      '  border-style:  solid;' +
      '  border-width:  var(--button-general-border-width, 1px);' +
      '  border-radius: var(--button-general-corners, 0px);' +

      '  font-family:    var(--font-brand, "Graphik", Arial, sans-serif);' +
      '  font-size:      var(--button-general-text-md-size, 16px);' +
      '  font-weight:    var(--button-general-text-font-weight, 400);' +
      '  letter-spacing: var(--button-general-text-letter-spacing, -0.16px);' +
      '  line-height:    var(--button-general-text-md-size, 16px);' +
      '  white-space:    nowrap;' +

      '  background-color: var(--ddb-bg);' +
      '  border-color:     var(--ddb-border);' +
      '  color:            var(--ddb-text);' +

      '  transition:' +
      '    background-color var(--duration-fast, 150ms) var(--easing-standard, ease),' +
      '    border-color     var(--duration-fast, 150ms) var(--easing-standard, ease),' +
      '    color            var(--duration-fast, 150ms) var(--easing-standard, ease);' +

      '  cursor: pointer;' +
      '  -webkit-appearance: none;' +
      '  appearance:         none;' +
      '}' +

      '/* Hover */' +
      '.ddb:hover:not(:disabled) {' +
      '  background-color: var(--ddb-bg-hover);' +
      '  border-color:     var(--ddb-border-hover);' +
      '  color:            var(--ddb-text-hover);' +
      '}' +

      '/* Active / pressed */' +
      '.ddb:active:not(:disabled) {' +
      '  background-color: var(--ddb-bg-active);' +
      '  border-color:     var(--ddb-border-active);' +
      '  color:            var(--ddb-text-active);' +
      '}' +

      '/* Open state — panel is visible; button stays visually "pressed" */' +
      '.ddb-wrap.ddb--open .ddb:not(:disabled) {' +
      '  background-color: var(--ddb-bg-active);' +
      '  border-color:     var(--ddb-border-active);' +
      '  color:            var(--ddb-text-active);' +
      '}' +

      '/* Disabled */' +
      '.ddb:disabled {' +
      '  background-color: var(--ddb-bg-inactive);' +
      '  border-color:     var(--ddb-border-inactive);' +
      '  color:            var(--ddb-text-inactive);' +
      '  cursor:           not-allowed;' +
      '}' +

      '/* Focus — the Figma Focus Block: 2px white inner band + 2px brand band outside' +
      '   it (box-shadow). Inverse types use a white outer band. */' +
      '.ddb:focus-visible {' +
      '  outline: none;' +
      '  box-shadow: var(--focusblock-glow, 0 0 1px 2px rgba(161, 0, 255, 0.25)), ' +
      '    0 0 0 var(--focusblock-outline-inner-border, 2px) var(--focusblock-outline-inner-color, #FFFFFF),' +
      '    0 0 0 var(--focusblock-outline-outer-spread, 4px) var(--focusblock-outline-outer-color-brand, #A100FF);' +
      '}' +
      '.ddb--inverse .ddb:focus-visible {' +
      '  box-shadow:' +
      '    0 0 0 var(--focusblock-outline-inner-border, 2px) var(--focusblock-outline-inner-color, #FFFFFF),' +
      '    0 0 0 var(--focusblock-outline-outer-spread, 4px) var(--global-border-color-inverse, #FFFFFF);' +
      '}' +

      '/* ── Label ──────────────────────────────────────────────────────────────── */' +
      '.ddb__label {' +
      '  position: relative;' +
      '  display:  inline-block;' +
      '}' +
      // Animated underline — scales from left on hover, matching ads-button.js
      '.ddb__label::after {' +
      '  content:          "";' +
      '  position:         absolute;' +
      '  left:             0;' +
      '  bottom:           -4px;' +
      '  width:            100%;' +
      '  height:           1px;' +
      '  background:       currentColor;' +
      '  transform:        scaleX(0);' +
      '  transform-origin: left;' +
      '  transition:       transform var(--duration-fast, 150ms) var(--easing-standard, ease);' +
      '}' +
      '.ddb:hover:not(:disabled) .ddb__label::after,' +
      '.ddb-wrap.ddb--open .ddb:not(:disabled) .ddb__label::after {' +
      '  transform: scaleX(1);' +
      '}' +

      '/* ── Chevron icon ────────────────────────────────────────────────────────── */' +
      // Rotates 180° when the panel opens (class added by ads-open event handler)
      // Size-matched icon, same scale as ads-button's slotted icons:
      // SM → XS (16px) · MD → SM (20px) · LG → MD (24px), via
      // --button-general-icon-width/height-{size} (→ --global-icon-*).
      '.ddb__chevron {' +
      '  display:    block;' +
      '  flex-shrink: 0;' +
      '  width:  var(--button-general-icon-width-md, 20px);' +
      '  height: var(--button-general-icon-height-md, 20px);' +
      '  transition: transform var(--duration-fast, 150ms) cubic-bezier(0,0,0.58,1);' +
      '}' +
      '.ddb-wrap.ddb--open .ddb__chevron {' +
      '  transform: rotate(180deg);' +
      '}' +

      '/* ── Sizes ───────────────────────────────────────────────────────────────── */' +
      '.ddb--sm {' +
      '  height:      var(--button-general-height-sm, 32px);' +
      '  min-width:   var(--button-general-min-width-sm, 40px);' +
      '  font-size:   var(--button-general-text-sm-size, 14px);' +
      '  line-height: var(--button-general-text-sm-size, 14px);' +
      '}' +
      '.ddb--md {' +
      '  height:      var(--button-general-height-md, 40px);' +
      '  min-width:   var(--button-general-min-width-md, 80px);' +
      '  font-size:   var(--button-general-text-md-size, 16px);' +
      '  line-height: var(--button-general-text-md-size, 16px);' +
      '}' +
      '.ddb--lg {' +
      '  height:      var(--button-general-height-lg, 52px);' +
      '  min-width:   var(--button-general-min-width-lg, 120px);' +
      '  font-size:   var(--button-general-text-lg-size, 18px);' +
      '  line-height: var(--button-general-text-lg-size, 18px);' +
      '}' +
      '.ddb--sm .ddb__chevron {' +
      '  width:  var(--button-general-icon-width-sm, 16px);' +
      '  height: var(--button-general-icon-height-sm, 16px);' +
      '}' +
      '.ddb--lg .ddb__chevron {' +
      '  width:  var(--button-general-icon-width-lg, 24px);' +
      '  height: var(--button-general-icon-height-lg, 24px);' +
      '}' +

      '/* ── ads-dropdown panel anchor ───────────────────────────────────────────── */' +
      // Zero-size absolute element so the panel anchors to the button edge
      // without adding to the containing block's layout flow.
      // display:flex stops ads-dropdown's inline-block wrapper sitting on a text
      // baseline. Without it the wrapper drops by roughly one line-height (17px
      // on hub pages), which opened a font-dependent gap below the button and
      // pushed an "above" panel down over the button.
      // The gap is explicit instead: --global-gap-sm (16px) in both placements.
      '.ddb__dd {' +
      '  position: absolute;' +
      '  display:  flex;' +
      '  top:      calc(100% + var(--global-gap-sm, 16px));' +
      '  left:     0;' +
      '  width:    0;' +
      '  height:   0;' +
      '}' +
      // placement="top": anchor sits the same gap above the button's TOP edge.
      // ads-dropdown sets the panel to bottom:100% of this anchor, so the panel
      // grows upward and mirrors the "bottom" placement exactly.
      ':host([placement="top"]) .ddb__dd {' +
      '  top:    auto;' +
      '  bottom: calc(100% + var(--global-gap-sm, 16px));' +
      '}' +

      '/* ── Slotted dropdown items ───────────────────────────────────────────────── */' +
      // Items live in light DOM and are re-slotted through ads-dropdown-button
      // into ads-dropdown. ::slotted applies to directly-assigned slot elements.
      '::slotted([data-dropdown-item]) {' +
      '  display:        flex;' +
      '  align-items:    center;' +
      '  height:         var(--button-general-height-md, 40px);' +
      '  box-sizing:     border-box;' +
      '  padding-top:    8px !important;' +
      '  padding-bottom: 8px !important;' +
      '  padding-left:   16px !important;' +
      '  padding-right:  16px !important;' +
      '  font-family:    var(--font-brand, "Graphik", Arial, sans-serif);' +
      '  font-size:      var(--button-general-text-md-size, 16px);' +
      '  font-weight:    400;' +
      '  color:          var(--color-neutral-500, #202020);' +
      '  cursor:         pointer;' +
      '  white-space:    nowrap;' +
      '  outline:        none;' +
      '}' +
      ':host([size="lg"]) ::slotted([data-dropdown-item]) {' +
      '  height:    var(--button-general-height-lg, 52px);' +
      '  font-size: var(--button-general-text-lg-size, 18px);' +
      '}' +
      ':host([size="sm"]) ::slotted([data-dropdown-item]) {' +
      '  height:    var(--button-general-height-sm, 32px);' +
      '  font-size: var(--button-general-text-sm-size, 14px);' +
      '}' +
      '::slotted([data-dropdown-item]:hover),' +
      '::slotted([data-dropdown-item]:focus) {' +
      '  background: var(--global-background-surface-secondary, #F1F1EF);' +
      '}' +

      '/* ══ Palette + Variant token overrides. One block per Figma Type: every state reads the' +
      '   matching --button-{type}-{part}-{palette}-{state} token (Destructive:' +
      '   --button-destructive-{type}-{part}-{state}), the same variables the Figma' +
      '   library binds. Light / dark values live in spec-tokens.css, so there are no' +
      '   dark-mode override blocks and Inverse no longer hard-codes primitives. */' +

      '/* Brand Primary — core purple 300 fill, white text; selected core purple 400. */' +
      '.ddb--brand.ddb--primary {' +
      '  --ddb-bg:               var(--button-primary-background-brand-rested);' +
      '  --ddb-bg-hover:         var(--button-primary-background-brand-hover);' +
      '  --ddb-bg-active:        var(--button-primary-background-brand-selected);' +
      '  --ddb-bg-inactive:      var(--button-primary-background-brand-inactive);' +
      '  --ddb-border:           var(--button-primary-border-brand-rested);' +
      '  --ddb-border-hover:     var(--button-primary-border-brand-hover);' +
      '  --ddb-border-active:    var(--button-primary-border-brand-selected);' +
      '  --ddb-border-inactive:  var(--button-primary-border-brand-inactive);' +
      '  --ddb-text:             var(--button-primary-text-brand-rested);' +
      '  --ddb-text-hover:       var(--button-primary-text-brand-hover);' +
      '  --ddb-text-active:      var(--button-primary-text-brand-selected);' +
      '  --ddb-text-inactive:    var(--button-primary-text-brand-inactive);' +
      '}' +

      '/* Brand Secondary — black fill, white text (neutral 100 fill, black text in dark mode); selected core purple 400. */' +
      '.ddb--brand.ddb--secondary {' +
      '  --ddb-bg:               var(--button-secondary-background-brand-rested);' +
      '  --ddb-bg-hover:         var(--button-secondary-background-brand-hover);' +
      '  --ddb-bg-active:        var(--button-secondary-background-brand-selected);' +
      '  --ddb-bg-inactive:      var(--button-secondary-background-brand-inactive);' +
      '  --ddb-border:           var(--button-secondary-border-brand-rested);' +
      '  --ddb-border-hover:     var(--button-secondary-border-brand-hover);' +
      '  --ddb-border-active:    var(--button-secondary-border-brand-selected);' +
      '  --ddb-border-inactive:  var(--button-secondary-border-brand-inactive);' +
      '  --ddb-text:             var(--button-secondary-text-brand-rested);' +
      '  --ddb-text-hover:       var(--button-secondary-text-brand-hover);' +
      '  --ddb-text-active:      var(--button-secondary-text-brand-selected);' +
      '  --ddb-text-inactive:    var(--button-secondary-text-brand-inactive);' +
      '}' +

      '/* Brand Tertiary — outlined: black border (white in dark), brand text; selected core purple 400 fill. */' +
      '.ddb--brand.ddb--tertiary {' +
      '  --ddb-bg:               var(--button-tertiary-background-brand-rested);' +
      '  --ddb-bg-hover:         var(--button-tertiary-background-brand-hover);' +
      '  --ddb-bg-active:        var(--button-tertiary-background-brand-selected);' +
      '  --ddb-bg-inactive:      var(--button-tertiary-background-brand-inactive);' +
      '  --ddb-border:           var(--button-tertiary-border-brand-rested);' +
      '  --ddb-border-hover:     var(--button-tertiary-border-brand-hover);' +
      '  --ddb-border-active:    var(--button-tertiary-border-brand-selected);' +
      '  --ddb-border-inactive:  var(--button-tertiary-border-brand-inactive);' +
      '  --ddb-text:             var(--button-tertiary-text-brand-rested);' +
      '  --ddb-text-hover:       var(--button-tertiary-text-brand-hover);' +
      '  --ddb-text-active:      var(--button-tertiary-text-brand-selected);' +
      '  --ddb-text-inactive:    var(--button-tertiary-text-brand-inactive);' +
      '}' +

      '/* Brand Ghost — no container; core purple 100 hover fill; selected adds a border. */' +
      '.ddb--brand.ddb--ghost {' +
      '  --ddb-bg:               var(--button-ghost-background-brand-rested);' +
      '  --ddb-bg-hover:         var(--button-ghost-background-brand-hover);' +
      '  --ddb-bg-active:        var(--button-ghost-background-brand-selected);' +
      '  --ddb-bg-inactive:      var(--button-ghost-background-brand-inactive);' +
      '  --ddb-border:           var(--button-ghost-border-brand-rested);' +
      '  --ddb-border-hover:     var(--button-ghost-border-brand-hover);' +
      '  --ddb-border-active:    var(--button-ghost-border-brand-selected);' +
      '  --ddb-border-inactive:  var(--button-ghost-border-brand-inactive);' +
      '  --ddb-text:             var(--button-ghost-text-brand-rested);' +
      '  --ddb-text-hover:       var(--button-ghost-text-brand-hover);' +
      '  --ddb-text-active:      var(--button-ghost-text-brand-selected);' +
      '  --ddb-text-inactive:    var(--button-ghost-text-brand-inactive);' +
      '}' +

      '/* Inverse Primary — core purple 300 fill, white text; selected core purple 400 with a white border. */' +
      '.ddb--inverse.ddb--primary {' +
      '  --ddb-bg:               var(--button-primary-background-inverse-rested);' +
      '  --ddb-bg-hover:         var(--button-primary-background-inverse-hover);' +
      '  --ddb-bg-active:        var(--button-primary-background-inverse-selected);' +
      '  --ddb-bg-inactive:      var(--button-primary-background-inverse-inactive);' +
      '  --ddb-border:           var(--button-primary-border-inverse-rested);' +
      '  --ddb-border-hover:     var(--button-primary-border-inverse-hover);' +
      '  --ddb-border-active:    var(--button-primary-border-inverse-selected);' +
      '  --ddb-border-inactive:  var(--button-primary-border-inverse-inactive);' +
      '  --ddb-text:             var(--button-primary-text-inverse-rested);' +
      '  --ddb-text-hover:       var(--button-primary-text-inverse-hover);' +
      '  --ddb-text-active:      var(--button-primary-text-inverse-selected);' +
      '  --ddb-text-inactive:    var(--button-primary-text-inverse-inactive);' +
      '}' +

      '/* Inverse Secondary — black fill, white text; hover / selected core purple 400 (selected adds a white border). */' +
      '.ddb--inverse.ddb--secondary {' +
      '  --ddb-bg:               var(--button-secondary-background-inverse-rested);' +
      '  --ddb-bg-hover:         var(--button-secondary-background-inverse-hover);' +
      '  --ddb-bg-active:        var(--button-secondary-background-inverse-selected);' +
      '  --ddb-bg-inactive:      var(--button-secondary-background-inverse-inactive);' +
      '  --ddb-border:           var(--button-secondary-border-inverse-rested);' +
      '  --ddb-border-hover:     var(--button-secondary-border-inverse-hover);' +
      '  --ddb-border-active:    var(--button-secondary-border-inverse-selected);' +
      '  --ddb-border-inactive:  var(--button-secondary-border-inverse-inactive);' +
      '  --ddb-text:             var(--button-secondary-text-inverse-rested);' +
      '  --ddb-text-hover:       var(--button-secondary-text-inverse-hover);' +
      '  --ddb-text-active:      var(--button-secondary-text-inverse-selected);' +
      '  --ddb-text-inactive:    var(--button-secondary-text-inverse-inactive);' +
      '}' +

      '/* Inverse Tertiary — white outline, white text; hover / selected core purple 400. */' +
      '.ddb--inverse.ddb--tertiary {' +
      '  --ddb-bg:               var(--button-tertiary-background-inverse-rested);' +
      '  --ddb-bg-hover:         var(--button-tertiary-background-inverse-hover);' +
      '  --ddb-bg-active:        var(--button-tertiary-background-inverse-selected);' +
      '  --ddb-bg-inactive:      var(--button-tertiary-background-inverse-inactive);' +
      '  --ddb-border:           var(--button-tertiary-border-inverse-rested);' +
      '  --ddb-border-hover:     var(--button-tertiary-border-inverse-hover);' +
      '  --ddb-border-active:    var(--button-tertiary-border-inverse-selected);' +
      '  --ddb-border-inactive:  var(--button-tertiary-border-inverse-inactive);' +
      '  --ddb-text:             var(--button-tertiary-text-inverse-rested);' +
      '  --ddb-text-hover:       var(--button-tertiary-text-inverse-hover);' +
      '  --ddb-text-active:      var(--button-tertiary-text-inverse-selected);' +
      '  --ddb-text-inactive:    var(--button-tertiary-text-inverse-inactive);' +
      '}' +

      '/* Inverse Ghost — no container, core purple 100 text; selected core purple 500 fill with a core purple 200 border. */' +
      '.ddb--inverse.ddb--ghost {' +
      '  --ddb-bg:               var(--button-ghost-background-inverse-rested);' +
      '  --ddb-bg-hover:         var(--button-ghost-background-inverse-hover);' +
      '  --ddb-bg-active:        var(--button-ghost-background-inverse-selected);' +
      '  --ddb-bg-inactive:      var(--button-ghost-background-inverse-inactive);' +
      '  --ddb-border:           var(--button-ghost-border-inverse-rested);' +
      '  --ddb-border-hover:     var(--button-ghost-border-inverse-hover);' +
      '  --ddb-border-active:    var(--button-ghost-border-inverse-selected);' +
      '  --ddb-border-inactive:  var(--button-ghost-border-inverse-inactive);' +
      '  --ddb-text:             var(--button-ghost-text-inverse-rested);' +
      '  --ddb-text-hover:       var(--button-ghost-text-inverse-hover);' +
      '  --ddb-text-active:      var(--button-ghost-text-inverse-selected);' +
      '  --ddb-text-inactive:    var(--button-ghost-text-inverse-inactive);' +
      '}' +

      '/* Destructive Primary — critical 300 fill, white text; hover adds a critical border; selected critical 400. */' +
      '.ddb--destructive.ddb--primary {' +
      '  --ddb-bg:               var(--button-destructive-primary-background-rested);' +
      '  --ddb-bg-hover:         var(--button-destructive-primary-background-hover);' +
      '  --ddb-bg-active:        var(--button-destructive-primary-background-selected);' +
      '  --ddb-bg-inactive:      var(--button-destructive-primary-background-inactive);' +
      '  --ddb-border:           var(--button-destructive-primary-border-rested);' +
      '  --ddb-border-hover:     var(--button-destructive-primary-border-hover);' +
      '  --ddb-border-active:    var(--button-destructive-primary-border-selected);' +
      '  --ddb-border-inactive:  var(--button-destructive-primary-border-inactive);' +
      '  --ddb-text:             var(--button-destructive-primary-text-rested);' +
      '  --ddb-text-hover:       var(--button-destructive-primary-text-hover);' +
      '  --ddb-text-active:      var(--button-destructive-primary-text-selected);' +
      '  --ddb-text-inactive:    var(--button-destructive-primary-text-inactive);' +
      '}' +

      '/* Destructive Secondary — critical outline and text (white text in dark); selected critical 400 fill. */' +
      '.ddb--destructive.ddb--secondary {' +
      '  --ddb-bg:               var(--button-destructive-secondary-background-rested);' +
      '  --ddb-bg-hover:         var(--button-destructive-secondary-background-hover);' +
      '  --ddb-bg-active:        var(--button-destructive-secondary-background-selected);' +
      '  --ddb-bg-inactive:      var(--button-destructive-secondary-background-inactive);' +
      '  --ddb-border:           var(--button-destructive-secondary-border-rested);' +
      '  --ddb-border-hover:     var(--button-destructive-secondary-border-hover);' +
      '  --ddb-border-active:    var(--button-destructive-secondary-border-selected);' +
      '  --ddb-border-inactive:  var(--button-destructive-secondary-border-inactive);' +
      '  --ddb-text:             var(--button-destructive-secondary-text-rested);' +
      '  --ddb-text-hover:       var(--button-destructive-secondary-text-hover);' +
      '  --ddb-text-active:      var(--button-destructive-secondary-text-selected);' +
      '  --ddb-text-inactive:    var(--button-destructive-secondary-text-inactive);' +
      '}' +

      '/* Destructive Ghost — no container, critical text; selected critical 400 fill with white text. */' +
      '.ddb--destructive.ddb--ghost {' +
      '  --ddb-bg:               var(--button-destructive-ghost-background-rested);' +
      '  --ddb-bg-hover:         var(--button-destructive-ghost-background-hover);' +
      '  --ddb-bg-active:        var(--button-destructive-ghost-background-selected);' +
      '  --ddb-bg-inactive:      var(--button-destructive-ghost-background-inactive);' +
      '  --ddb-border:           var(--button-destructive-ghost-border-rested);' +
      '  --ddb-border-hover:     var(--button-destructive-ghost-border-hover);' +
      '  --ddb-border-active:    var(--button-destructive-ghost-border-selected);' +
      '  --ddb-border-inactive:  var(--button-destructive-ghost-border-inactive);' +
      '  --ddb-text:             var(--button-destructive-ghost-text-rested);' +
      '  --ddb-text-hover:       var(--button-destructive-ghost-text-hover);' +
      '  --ddb-text-active:      var(--button-destructive-ghost-text-selected);' +
      '  --ddb-text-inactive:    var(--button-destructive-ghost-text-inactive);' +
      '}' +

      '/* ── Dark mode — dropdown items only ────────────────────────────────────── */' +
      // Button palette colours remain constant in dark mode (same as ads-button.js).
      // Only the slotted item text and hover background need dark mode overrides.
      ':host([data-ads-theme="dark"]) ::slotted([data-dropdown-item]) {' +
      '  color: var(--color-neutral-white, #ffffff);' +
      '}' +
      ':host([data-ads-theme="dark"]) ::slotted([data-dropdown-item]:hover),' +
      ':host([data-ads-theme="dark"]) ::slotted([data-dropdown-item]:focus) {' +
      '  background: var(--color-neutral-400, #555555);' +
      '}'
    );
  }

  // ─── Utilities ────────────────────────────────────────────────────────────

  /**
   * Escapes HTML special characters to prevent XSS when attribute values
   * are inserted into innerHTML. Applied to all attribute-sourced strings.
   */
  _escape(str) {
    return String(str)
      .replace(/&/g,  '&amp;')
      .replace(/</g,  '&lt;')
      .replace(/>/g,  '&gt;')
      .replace(/"/g,  '&quot;');
  }

}

customElements.define('ads-dropdown-button', AdsDropdownButton);
