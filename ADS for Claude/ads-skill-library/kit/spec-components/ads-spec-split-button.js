/**
 * ADS Split Button — <ads-split-button>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * Native Custom Element implementing the ADS Split Button spec.
 * A hybrid control that pairs a primary action button (left half) with a
 * chevron trigger (right half) that opens a floating panel of related actions.
 * The two halves are separated by a 1px transparent gap.
 *
 * This component delegates all dropdown panel behaviour to <ads-dropdown>:
 * panel appearance, elevation, outside-click-to-close, keyboard navigation
 * (ArrowUp / ArrowDown / Escape), and scroll behaviour are all provided by
 * the ads-dropdown component. Load ads-spec-scrollbar.js and ads-spec-dropdown.js
 * BEFORE this script.
 *
 * Attributes:
 *   label      {string}   Main button text. Default: "Button"
 *   size       {string}   "lg" | "md" | "sm". Default: "md"
 *   variant    {string}   "primary" | "secondary" | "tertiary" | "ghost" | "inverse"
 *              | "inverse-secondary" | "inverse-tertiary" | "inverse-ghost"
 *              | "destructive" | "destructive-secondary" | "destructive-ghost".
 *              Default: "primary". Controls the visual hierarchy of both halves.
 *              primary               = brand-filled, white text (most prominent)
 *              secondary             = black-filled, white text
 *              tertiary              = brand-outlined, brand text
 *              ghost                 = transparent, brand text, subtle fill on hover
 *              inverse               = purple-filled, for dark surfaces
 *              inverse-secondary     = white-filled, black text, for dark surfaces
 *              inverse-tertiary      = neutral-400 outline, white text, for dark surfaces
 *              inverse-ghost         = transparent, brand-core-100 text, for dark surfaces
 *              destructive           = red-filled, white text
 *              destructive-secondary = red-outlined, red text; pressed fills critical-400
 *              destructive-ghost     = transparent, red text; pressed fills critical-400
 *   direction  {string}   "down" | "up" — which way the panel opens.
 *              Default: "down". Use "up" when the component is near the
 *              bottom of the viewport to prevent the panel clipping offscreen.
 *   disabled   {boolean}  Disables both the action button and the trigger.
 *
 * Slots:
 *   (default)  Dropdown items. Mark each navigable item with the
 *              data-dropdown-item attribute and tabindex="-1" so ads-dropdown's
 *              keyboard navigation (ArrowUp / ArrowDown) can move focus through them.
 *
 *              Example:
 *              <ads-split-button label="Export">
 *                <div data-dropdown-item data-value="pdf" tabindex="-1">Export as PDF</div>
 *                <div data-dropdown-item data-value="csv" tabindex="-1">Export as CSV</div>
 *              </ads-split-button>
 *
 * CSS Parts:
 *   button    The left action button. Target with ads-split-button::part(button) { }.
 *   trigger   The right chevron button. Target with ads-split-button::part(trigger) { }.
 *
 * Events (bubble: true, composed: true — cross shadow boundaries):
 *   ads-split-button-action   Left button clicked. No detail payload.
 *   ads-split-button-select   Item activated from the dropdown.
 *                             detail: { item: HTMLElement, value: string | null }
 *                             value is the data-value attribute of the clicked item.
 *   ads-open                  Fires when the panel opens (re-broadcast from ads-dropdown).
 *   ads-close                 Fires when the panel closes (re-broadcast from ads-dropdown).
 *
 * Open/close state:
 *   The host element receives the CSS class "sb--open" when the panel is visible.
 *   CSS selectors (:host(.sb--open)) react to this class for icon rotation and
 *   trigger colour. aria-expanded on the trigger button is kept in sync.
 *
 * Keyboard:
 *   Escape        Close panel and return focus to the trigger (handled by ads-dropdown).
 *   ArrowDown     Move focus to the next [data-dropdown-item] (handled by ads-dropdown).
 *   ArrowUp       Move focus to the previous [data-dropdown-item] (handled by ads-dropdown).
 *   Click outside Close the panel (handled by ads-dropdown).
 *
 * Dark mode:
 *   Set data-theme="dark" on any ancestor element. Brand button colours
 *   remain constant in dark mode; the dropdown panel and its items adapt.
 *
 * Dependencies (load before this script):
 *   ads-spec-scrollbar.js
 *   ads-spec-dropdown.js
 *
 * Usage:
 *   <script src="ads-spec-scrollbar.js"></script>
 *   <script src="ads-spec-dropdown.js"></script>
 *   <script src="ads-spec-split-button.js"></script>
 *
 *   <!-- Default (md) -->
 *   <ads-split-button label="Export">
 *     <div data-dropdown-item data-value="pdf" tabindex="-1">Export as PDF</div>
 *     <div data-dropdown-item data-value="csv" tabindex="-1">Export as CSV</div>
 *   </ads-split-button>
 *
 *   <!-- Large, panel opens upward -->
 *   <ads-split-button label="Save" size="lg" direction="up">
 *     <div data-dropdown-item data-value="draft" tabindex="-1">Save as Draft</div>
 *     <div data-dropdown-item data-value="template" tabindex="-1">Save as Template</div>
 *   </ads-split-button>
 *
 *   <!-- Disabled -->
 *   <ads-split-button label="Submit" disabled></ads-split-button>
 *
 *   <!-- Listening for events -->
 *   <script>
 *     document.querySelector('ads-split-button').addEventListener('ads-split-button-action', () => {
 *       console.log('Primary action triggered');
 *     });
 *     document.querySelector('ads-split-button').addEventListener('ads-split-button-select', e => {
 *       console.log('Selected:', e.detail.value, e.detail.item);
 *     });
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


class AdsSplitButton extends HTMLElement {

  // ─── Observed attributes ──────────────────────────────────────────────────

  static get observedAttributes() {
    return ['label', 'size', 'variant', 'direction', 'disabled'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });

    // Reference to the internal ads-dropdown element — set each time _render() runs.
    this._dd = null;
  }

  // ─── Attribute accessors ──────────────────────────────────────────────────

  /** Main button label text. Falls back to "Button" if the attribute is absent. */
  get label() { return this.getAttribute('label') || 'Button'; }

  /** "lg" | "md" (default) | "sm" */
  get size() {
    const v = this.getAttribute('size');
    return ['lg', 'md', 'sm'].includes(v) ? v : 'md';
  }

  /** "primary" (default) | "secondary" | "tertiary" | "ghost" | "inverse"
   *  | "inverse-secondary" | "inverse-tertiary" | "inverse-ghost"
   *  | "destructive" | "destructive-secondary" | "destructive-ghost" */
  get variant() {
    const v = this.getAttribute('variant');
    return ['primary', 'secondary', 'tertiary', 'ghost',
            'inverse', 'inverse-secondary', 'inverse-tertiary', 'inverse-ghost',
            'destructive', 'destructive-secondary', 'destructive-ghost'].includes(v) ? v : 'primary';
  }

  /** "down" (default) | "up" — which direction the panel opens. */
  get direction() {
    const v = this.getAttribute('direction');
    return ['down', 'up'].includes(v) ? v : 'down';
  }

  /** Boolean attribute — disables both halves of the control. */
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
    // We just null out our reference so any post-removal calls are no-ops.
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
   * Slot items remain in ads-split-button's light DOM throughout — they are
   * not moved; the <slot> re-distributes them into ads-dropdown on each render.
   * ads-dropdown uses slot.assignedElements({ flatten: true }) internally, which
   * follows through the re-slotted content to find [data-dropdown-item] elements
   * for keyboard navigation.
   */
  _render() {
    this.shadowRoot.innerHTML = '<style>' + this._css() + '</style>' + this._html();

    // Cache the ads-dropdown reference for show/hide calls.
    this._dd = this.shadowRoot.querySelector('.sb__dd');

    // ── Left action button ──────────────────────────────────────────────────
    // Fires ads-split-button-action. Does NOT open the dropdown — that is the
    // trigger's responsibility only.
    const btn = this.shadowRoot.querySelector('.sb__btn');
    if (btn) {
      btn.addEventListener('click', () => {
        if (this.disabled) return;
        this.dispatchEvent(new CustomEvent('ads-split-button-action', {
          bubbles:  true,
          composed: true
        }));
      });
    }

    // ── Right chevron trigger ───────────────────────────────────────────────
    // ads-dropdown's outside-click handler runs in capture phase (addEventListener
    // with useCapture:true), which fires BEFORE stopPropagation() in the trigger's
    // bubble-phase handler. This causes a race when clicking the trigger while the
    // panel is open: capture-phase hides the panel (_visible → false), then the
    // click handler fires toggle() → sees _visible===false → re-opens the panel.
    //
    // Fix: snapshot _dd._visible on mousedown, which fires before the click event
    // chain begins. The click handler then uses that snapshot to decide whether
    // to open (was closed) or do nothing (was open — the capture handler already
    // closed it correctly).
    const trigger = this.shadowRoot.querySelector('.sb__trigger');
    if (trigger) {
      let _wasPanelOpen = false;
      trigger.addEventListener('mousedown', () => {
        _wasPanelOpen = !!(this._dd && this._dd._visible);
      });
      trigger.addEventListener('click', (e) => {
        if (this.disabled || !this._dd) return;
        e.stopPropagation();
        if (_wasPanelOpen) {
          // Panel was open — the capture-phase outside-click handler already
          // closed it. Nothing more to do; the button returns to rested state.
          return;
        }
        this._dd.show();
      });
    }

    // ── Slot click delegation ───────────────────────────────────────────────
    // Listens on the <slot> element (inside ads-dropdown, inside this shadow).
    // This listener sees the real item target before shadow retargeting, so
    // closest('[data-dropdown-item]') works correctly on double-slotted items.
    const slot = this.shadowRoot.querySelector('slot');
    if (slot) {
      slot.addEventListener('click', (e) => {
        const item = e.target.closest('[data-dropdown-item]');
        if (!item) return;
        this.dispatchEvent(new CustomEvent('ads-split-button-select', {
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

    // ── Sync UI state with ads-dropdown lifecycle ───────────────────────────
    // ads-dropdown fires ads-open / ads-close with composed:true, so they
    // propagate to external listeners automatically. We intercept them here
    // only to update the visual open state (.sb--open class + aria-expanded).
    if (this._dd) {
      this._dd.addEventListener('ads-open', () => {
        this.classList.add('sb--open');
        const t = this.shadowRoot.querySelector('.sb__trigger');
        if (t) t.setAttribute('aria-expanded', 'true');
      });

      this._dd.addEventListener('ads-close', () => {
        this.classList.remove('sb--open');
        const t = this.shadowRoot.querySelector('.sb__trigger');
        if (t) {
          t.setAttribute('aria-expanded', 'false');
          // Return keyboard focus to the trigger if an item held it when the
          // panel closed (e.g. the user pressed Escape from an item).
          if (this.contains(document.activeElement)) t.focus();
        }
      });
    }
  }

  // ─── Shadow DOM HTML ──────────────────────────────────────────────────────

  _html() {
    const d         = this.disabled;
    const placement = this.direction === 'up' ? 'top' : 'bottom';

    return `
      <div class="sb sb--${this._escape(this.size)} sb--${this._escape(this.variant)}">

        <!-- Left action button: click fires ads-split-button-action, never opens panel -->
        <button
          class="sb__btn"
          part="button"
          type="button"
          ${d ? 'disabled' : ''}
        >
          <span class="sb__label">${this._escape(this.label)}</span>
        </button>

        <!-- Right trigger: click delegates to ads-dropdown.toggle() -->
        <button
          class="sb__trigger"
          part="trigger"
          type="button"
          aria-haspopup="listbox"
          aria-expanded="false"
          aria-label="Show options"
          ${d ? 'disabled' : ''}
        >
          <!-- expand_more — Material Icons Sharp, filled, 24px viewBox -->
          <svg class="sb__icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M16.59 8.59L12 13.17 7.41 8.59 6 10l6 6 6-6z"/>
          </svg>
        </button>

      </div>

      <!-- ads-dropdown owns: panel shadow, elevation, outside-click, keyboard nav.
           placement mirrors the direction attribute (up→top, down→bottom).
           .sb__dd CSS positions it at zero intrinsic size at the correct edge of
           :host so the panel anchors directly below (or above) the button group. -->
      <ads-dropdown class="sb__dd" width="240" placement="${placement}">
        <slot></slot>
      </ads-dropdown>
    `;
  }

  // ─── Shadow DOM CSS ───────────────────────────────────────────────────────

  _css() {
    // CRITICAL: no backtick characters inside this string — a backtick would
    // terminate the template literal, causing a silent parse error.
    //
    // CSS uses a cascade-variable architecture:
    //   1. .sb__btn / .sb__trigger define --sb-* variables with neutral defaults.
    //   2. State rules (hover, active, disabled) READ from those variables —
    //      written once, not repeated per variant.
    //   3. .sb--{variant} blocks OVERRIDE only the variables they need.
    // This mirrors the pattern in ads-button.js and ads-icon-button.js.
    return `
      /* ── Host ────────────────────────────────────────────────────────────── */
      /* inline-block puts the component in text flow; position:relative is the
         containing block for the absolutely-positioned .sb__dd anchor point.  */
      :host {
        display:        inline-block;
        position:       relative;
        vertical-align: middle;
      }

      /* ── Wrapper ─────────────────────────────────────────────────────────── */
      /* gap:0 — halves are flush. The trigger uses margin-left:-1px to overlap
         the action button's right border by 1px so the two 1px borders merge
         into a single hairline rather than doubling to 2px.                   */
      .sb {
        display:     inline-flex;
        align-items: stretch;
        gap:         0;
      }

      /* Overlap trigger 1px left so shared border collapses to a single line */
      .sb__trigger {
        margin-left: -1px;
      }

      /* ── Shared button base ──────────────────────────────────────────────── */
      /* Cascade variables — overridden per-variant by .sb--{variant} blocks.
         State rules below READ from these variables; they are not repeated
         per-variant. This mirrors ads-button.js and ads-icon-button.js.      */
      .sb__btn,
      .sb__trigger {
        display:          inline-flex;
        align-items:      center;
        justify-content:  center;
        box-sizing:       border-box;
        /* 1px border — transparent at rest, coloured by variant on interaction */
        border:           var(--button-general-border-width, 1px) solid transparent;
        border-radius:    0;
        cursor:           pointer;
        -webkit-appearance: none;
        appearance:       none;
        font-family:      var(--font-brand, 'Graphik', Arial, sans-serif);
        white-space:      nowrap;
        position:         relative;

        /* Cascade variables — defaults; overridden by .sb--{variant} rules below */
        --sb-bg:              transparent;
        --sb-bg-hover:        transparent;
        --sb-bg-active:       transparent;
        --sb-bg-inactive:     var(--color-neutral-200, #CFCFCF);
        --sb-border:          transparent;
        --sb-border-hover:    transparent;
        --sb-border-active:   transparent;
        /* Same as ads-button: every disabled half carries a 1px contrast border
           (black in light mode, white in dark) unless a variant opts out. */
        --sb-border-inactive: var(--global-border-color-contrast);
        --sb-text:            inherit;
        --sb-text-hover:      inherit;
        --sb-text-active:     inherit;
        --sb-text-inactive:   var(--color-neutral-400, #555555);

        background-color: var(--sb-bg);
        border-color:     var(--sb-border);
        color:            var(--sb-text);

        transition:
          background-color 150ms cubic-bezier(0,0,0.58,1),
          border-color     150ms cubic-bezier(0,0,0.58,1),
          color            150ms cubic-bezier(0,0,0.58,1);
      }

      /* ── Hover — both halves ─────────────────────────────────────────────── */
      .sb__btn:hover:not(:disabled),
      .sb__trigger:hover:not(:disabled) {
        background-color: var(--sb-bg-hover);
        border-color:     var(--sb-border-hover);
        color:            var(--sb-text-hover);
      }

      /* ── Active / pressed — left button only ─────────────────────────────── */
      .sb__btn:active:not(:disabled) {
        background-color: var(--sb-bg-active);
        border-color:     var(--sb-border-active);
        color:            var(--sb-text-active);
      }

      /* ── Open state — right trigger only ────────────────────────────────── */
      /* .sb--open is added to :host when ads-dropdown fires ads-open.         */
      :host(.sb--open) .sb__trigger {
        background-color: var(--sb-bg-active);
        border-color:     var(--sb-border-active);
        color:            var(--sb-text-active);
      }

      /* ── Disabled — both halves ──────────────────────────────────────────── */
      .sb__btn:disabled,
      .sb__trigger:disabled {
        background-color: var(--sb-bg-inactive);
        border-color:     var(--sb-border-inactive);
        color:            var(--sb-text-inactive);
        cursor:           not-allowed;
      }

      /* ── Focus — the Figma Focus Block ─────────────────────────────────── */
      /* 2px white inner band + 2px brand band outside it (box-shadow), on the
         focused half only. Inverse types use a white outer band. z-index:1
         lifts the ring above the adjacent half of the split button. */
      .sb__btn:focus-visible,
      .sb__trigger:focus-visible {
        outline: none;
        z-index: 1;
        box-shadow:
          var(--focusblock-glow, 0 0 1px 2px rgba(161, 0, 255, 0.25)),
          0 0 0 var(--focusblock-outline-inner-border, 2px) var(--focusblock-outline-inner-color, #FFFFFF),
          0 0 0 var(--focusblock-outline-outer-spread, 4px) var(--focusblock-outline-outer-color-brand, #A100FF);
      }
      .sb--inverse .sb__btn:focus-visible,           .sb--inverse .sb__trigger:focus-visible,
      .sb--inverse-secondary .sb__btn:focus-visible, .sb--inverse-secondary .sb__trigger:focus-visible,
      .sb--inverse-tertiary .sb__btn:focus-visible,  .sb--inverse-tertiary .sb__trigger:focus-visible,
      .sb--inverse-ghost .sb__btn:focus-visible,     .sb--inverse-ghost .sb__trigger:focus-visible {
        box-shadow:
          0 0 0 var(--focusblock-outline-inner-border, 2px) var(--focusblock-outline-inner-color, #FFFFFF),
          0 0 0 var(--focusblock-outline-outer-spread, 4px) var(--global-border-color-inverse, #FFFFFF);
      }

      /* ── Label text ──────────────────────────────────────────────────────── */
      /* position:relative creates the stacking context for the ::after underline. */
      .sb__label {
        position:       relative;
        display:        inline-block;
        pointer-events: none; /* prevent text from intercepting click events */
      }

      /* Animated underline — identical to the ads-button.js pattern.
         Scales from left on hover (scaleX 0→1) using fast motion timing.
         Appears on .sb__btn hover only — the trigger has no label to underline. */
      .sb__label::after {
        content:          '';
        position:         absolute;
        left:             0;
        bottom:           -4px;
        width:            100%;
        height:           1px;
        background:       currentColor;
        transform:        scaleX(0);
        transform-origin: left;
        transition:       transform var(--duration-fast, 150ms) var(--easing-standard, ease);
      }
      .sb__btn:hover:not(:disabled) .sb__label::after,
      .sb__btn:active:not(:disabled) .sb__label::after {
        transform: scaleX(1);
      }

      /* ── Size variants ───────────────────────────────────────────────────── */
      /* Heights match ads-button exactly: SM=32px, MD=48px, LG=64px.
         Trigger (chevron) width is a square at the same height so the
         divider and chevron are vertically centered within the component. */

      /* LG: 64px height, 120px min-width left, 64px right width, 18px */
      .sb--lg .sb__btn {
        height:      var(--button-general-height-lg, 52px);
        min-width:   var(--button-general-min-width-lg, 120px);
        padding:     0 var(--button-general-padding-horizontal-icon, 12px);
        font-size:   var(--button-general-text-lg-size, 18px);
        font-weight: var(--button-general-text-font-weight, 400);
        line-height: 1;
      }
      .sb--lg .sb__trigger {
        width:       var(--button-general-height-lg, 52px);
        height:      var(--button-general-height-lg, 52px);
        flex-shrink: 0;
      }
      .sb--lg .sb__icon {
        /* ads-button icon scale: SM 16 · MD 20 · LG 24 */
        width:  var(--button-general-icon-width-lg, 24px);
        height: var(--button-general-icon-height-lg, 24px);
      }

      /* MD: 48px height, 80px min-width left, 48px right width, 16px */
      .sb--md .sb__btn {
        height:      var(--button-general-height-md, 40px);
        min-width:   var(--button-general-min-width-md, 80px);
        padding:     0 var(--button-general-padding-horizontal-icon, 12px);
        font-size:   var(--button-general-text-md-size, 16px);
        font-weight: var(--button-general-text-font-weight, 400);
        line-height: 1;
      }
      .sb--md .sb__trigger {
        width:       var(--button-general-height-md, 40px);
        height:      var(--button-general-height-md, 40px);
        flex-shrink: 0;
      }
      .sb--md .sb__icon {
        /* ads-button icon scale: SM 16 · MD 20 · LG 24 */
        width:  var(--button-general-icon-width-md, 20px);
        height: var(--button-general-icon-height-md, 20px);
      }

      /* SM: 32px height, 40px min-width left, 32px right width, 14px/600 */
      .sb--sm .sb__btn {
        height:      var(--button-general-height-sm, 32px);
        min-width:   var(--button-general-min-width-sm, 40px);
        padding:     0 var(--button-general-padding-horizontal-icon, 12px);
        font-size:   var(--button-general-text-sm-size, 14px);
        font-weight: var(--button-general-text-font-weight, 400);
        line-height: 1;
      }
      .sb--sm .sb__trigger {
        width:       var(--button-general-height-sm, 32px);
        height:      var(--button-general-height-sm, 32px);
        flex-shrink: 0;
      }
      .sb--sm .sb__icon {
        /* ads-button icon scale: SM 16 · MD 20 · LG 24 */
        width:  var(--button-general-icon-width-sm, 16px);
        height: var(--button-general-icon-height-sm, 16px);
      }

      /* ── Chevron icon ────────────────────────────────────────────────────── */
      /* Rotation logic:
           direction="down" closed  → 0deg   (chevron ∨ pointing down)
           direction="down" open    → 180deg (chevron ∧ pointing up)
           direction="up"   closed  → 180deg (chevron ∧ pointing up)
           direction="up"   open    → 0deg   (chevron ∨ pointing down)        */
      .sb__icon {
        display:    block;
        flex-shrink: 0;
        transition: transform var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1));
        transform:  rotate(0deg); /* default: direction="down", closed */
      }
      /* direction="up" at rest: pre-rotated to point up */
      :host([direction="up"]) .sb__icon {
        transform: rotate(180deg);
      }
      /* direction="down" + open: flip to point up */
      :host(.sb--open) .sb__icon {
        transform: rotate(180deg);
      }
      /* direction="up" + open: flip back to point down (cancels the 180 above) */
      :host(.sb--open[direction="up"]) .sb__icon {
        transform: rotate(0deg);
      }

      /* ── Embedded ads-dropdown anchor ───────────────────────────────────── */
      /* .sb__dd is positioned with zero intrinsic size at the correct edge of
         :host so ads-dropdown's absolute panel anchors flush to the button group.
         direction="down" → below the button; "up" → above it. Both sit
         --global-gap-sm (16px) away from the button so the two mirror exactly.
         External author CSS wins over shadow :host rules — setting width/height:0
         here suppresses ads-dropdown's inline-block flow without !important.
         display:flex stops ads-dropdown's inline-block wrapper sitting on a text
         baseline; otherwise it drops ~one line-height (17px on hub pages), which
         made the gap font-dependent and pushed an "up" panel over the button. */
      .sb__dd {
        position: absolute;
        display:  flex;
        top:      calc(100% + var(--global-gap-sm, 16px));
        left:     0;
        width:    0;
        height:   0;
      }
      :host([direction="up"]) .sb__dd {
        top:    auto;
        bottom: calc(100% + var(--global-gap-sm, 16px));
      }

      /* ── Slotted dropdown items ───────────────────────────────────────────── */
      /* Items are supplied as slotted light DOM by the consumer and distributed
         through ads-split-button's <slot> → ads-dropdown's <slot> (double-slot).
         ads-dropdown's ::slotted CSS cannot reach double-slotted items (::slotted
         only selects directly slotted elements, not re-slotted ones). These rules
         in ads-split-button's shadow DO apply because items are directly assigned
         to ads-split-button's <slot>.
         !important overrides document-level * { padding: 0 } resets — shadow
         ::slotted rules sit below document author rules in the cascade.        */
      ::slotted([data-dropdown-item]) {
        display:        flex;
        align-items:    center;
        /* MD base — matches ads-button MD height */
        height:         var(--button-general-height-md, 40px);
        box-sizing:     border-box;
        padding-top:    8px !important;
        padding-bottom: 8px !important;
        padding-left:   16px !important;
        padding-right:  16px !important;
        font-family:    var(--font-brand, 'Graphik', Arial, sans-serif);
        font-size:      var(--button-general-text-md-size, 16px);
        font-weight:    400;
        color:          var(--color-neutral-500, #202020);
        cursor:         pointer;
        white-space:    nowrap;
        outline:        none;
      }
      /* LG size — 64px height, 18px type, matching ads-button LG */
      :host([size="lg"]) ::slotted([data-dropdown-item]) {
        height:    var(--button-general-height-lg, 52px);
        font-size: var(--button-general-text-lg-size, 18px);
      }
      /* SM size — 32px height, 14px type, matching ads-button SM */
      :host([size="sm"]) ::slotted([data-dropdown-item]) {
        height:    var(--button-general-height-sm, 32px);
        font-size: var(--button-general-text-sm-size, 14px);
      }
      ::slotted([data-dropdown-item]:hover) {
        background: var(--global-background-surface-secondary, #F1F1EF);
      }
      ::slotted([data-dropdown-item]:focus) {
        outline:    none;
        background: var(--global-background-surface-secondary, #F1F1EF);
      }

      /* ══ Palette + Variant token overrides. One block per Figma Type: every state reads the
         matching --button-{type}-{part}-{palette}-{state} token (Destructive:
         --button-destructive-{type}-{part}-{state}), the same variables the Figma
         library binds. Light / dark values live in spec-tokens.css, so there are no
         dark-mode override blocks and Inverse no longer hard-codes primitives. */

      /* Brand Primary — core purple 300 fill, white text; selected core purple 400. */
      .sb--primary .sb__btn,
      .sb--primary .sb__trigger {
        --sb-bg:                var(--button-primary-background-brand-rested, #A100FF);
        --sb-bg-hover:          var(--button-primary-background-brand-hover, #A100FF);
        --sb-bg-active:         var(--button-primary-background-brand-selected, #7500C0);
        --sb-bg-inactive:       var(--button-primary-background-brand-inactive, #CFCFCF);
        --sb-border:            var(--button-primary-border-brand-rested, transparent);
        --sb-border-hover:      var(--button-primary-border-brand-hover, transparent);
        --sb-border-active:     var(--button-primary-border-brand-selected, #7500C0);
        --sb-border-inactive:   var(--button-primary-border-brand-inactive, #000000);
        --sb-text:              var(--button-primary-text-brand-rested, #FFFFFF);
        --sb-text-hover:        var(--button-primary-text-brand-hover, #FFFFFF);
        --sb-text-active:       var(--button-primary-text-brand-selected, #FFFFFF);
        --sb-text-inactive:     var(--button-primary-text-brand-inactive, #555555);
      }

      /* Brand Secondary — black fill, white text (neutral 100 fill, black text in dark mode); selected core purple 400. */
      .sb--secondary .sb__btn,
      .sb--secondary .sb__trigger {
        --sb-bg:                var(--button-secondary-background-brand-rested, #000000);
        --sb-bg-hover:          var(--button-secondary-background-brand-hover, #A100FF);
        --sb-bg-active:         var(--button-secondary-background-brand-selected, #7500C0);
        --sb-bg-inactive:       var(--button-secondary-background-brand-inactive, #CFCFCF);
        --sb-border:            var(--button-secondary-border-brand-rested, transparent);
        --sb-border-hover:      var(--button-secondary-border-brand-hover, transparent);
        --sb-border-active:     var(--button-secondary-border-brand-selected, transparent);
        --sb-border-inactive:   var(--button-secondary-border-brand-inactive, #000000);
        --sb-text:              var(--button-secondary-text-brand-rested, #FFFFFF);
        --sb-text-hover:        var(--button-secondary-text-brand-hover, #FFFFFF);
        --sb-text-active:       var(--button-secondary-text-brand-selected, #FFFFFF);
        --sb-text-inactive:     var(--button-secondary-text-brand-inactive, #555555);
      }

      /* Brand Tertiary — outlined: black border (white in dark), brand text; selected core purple 400 fill. */
      .sb--tertiary .sb__btn,
      .sb--tertiary .sb__trigger {
        --sb-bg:                var(--button-tertiary-background-brand-rested, transparent);
        --sb-bg-hover:          var(--button-tertiary-background-brand-hover, #E6DCFF);
        --sb-bg-active:         var(--button-tertiary-background-brand-selected, #7500C0);
        --sb-bg-inactive:       var(--button-tertiary-background-brand-inactive, #CFCFCF);
        --sb-border:            var(--button-tertiary-border-brand-rested, #000000);
        --sb-border-hover:      var(--button-tertiary-border-brand-hover, #7500C0);
        --sb-border-active:     var(--button-tertiary-border-brand-selected, #7500C0);
        --sb-border-inactive:   var(--button-tertiary-border-brand-inactive, #000000);
        --sb-text:              var(--button-tertiary-text-brand-rested, #A100FF);
        --sb-text-hover:        var(--button-tertiary-text-brand-hover, #7500C0);
        --sb-text-active:       var(--button-tertiary-text-brand-selected, #FFFFFF);
        --sb-text-inactive:     var(--button-tertiary-text-brand-inactive, #555555);
      }

      /* Brand Ghost — no container; core purple 100 hover fill; selected adds a border. */
      .sb--ghost .sb__btn,
      .sb--ghost .sb__trigger {
        --sb-bg:                var(--button-ghost-background-brand-rested, transparent);
        --sb-bg-hover:          var(--button-ghost-background-brand-hover, #E6DCFF);
        --sb-bg-active:         var(--button-ghost-background-brand-selected, #E6DCFF);
        --sb-bg-inactive:       var(--button-ghost-background-brand-inactive, #CFCFCF);
        --sb-border:            var(--button-ghost-border-brand-rested, transparent);
        --sb-border-hover:      var(--button-ghost-border-brand-hover, transparent);
        --sb-border-active:     var(--button-ghost-border-brand-selected, #7500C0);
        --sb-border-inactive:   var(--button-ghost-border-brand-inactive, #000000);
        --sb-text:              var(--button-ghost-text-brand-rested, #A100FF);
        --sb-text-hover:        var(--button-ghost-text-brand-hover, #7500C0);
        --sb-text-active:       var(--button-ghost-text-brand-selected, #7500C0);
        --sb-text-inactive:     var(--button-ghost-text-brand-inactive, #555555);
      }

      /* Inverse Primary — core purple 300 fill, white text; selected core purple 400 with a white border. */
      .sb--inverse .sb__btn,
      .sb--inverse .sb__trigger {
        --sb-bg:                var(--button-primary-background-inverse-rested, #A100FF);
        --sb-bg-hover:          var(--button-primary-background-inverse-hover, #A100FF);
        --sb-bg-active:         var(--button-primary-background-inverse-selected, #7500C0);
        --sb-bg-inactive:       var(--button-primary-background-inverse-inactive, #CFCFCF);
        --sb-border:            var(--button-primary-border-inverse-rested, transparent);
        --sb-border-hover:      var(--button-primary-border-inverse-hover, transparent);
        --sb-border-active:     var(--button-primary-border-inverse-selected, #FFFFFF);
        --sb-border-inactive:   var(--button-primary-border-inverse-inactive, #000000);
        --sb-text:              var(--button-primary-text-inverse-rested, #FFFFFF);
        --sb-text-hover:        var(--button-primary-text-inverse-hover, #FFFFFF);
        --sb-text-active:       var(--button-primary-text-inverse-selected, #FFFFFF);
        --sb-text-inactive:     var(--button-primary-text-inverse-inactive, #555555);
      }

      /* Inverse Secondary — black fill, white text; hover / selected core purple 400 (selected adds a white border). */
      .sb--inverse-secondary .sb__btn,
      .sb--inverse-secondary .sb__trigger {
        --sb-bg:                var(--button-secondary-background-inverse-rested, #000000);
        --sb-bg-hover:          var(--button-secondary-background-inverse-hover, #7500C0);
        --sb-bg-active:         var(--button-secondary-background-inverse-selected, #7500C0);
        --sb-bg-inactive:       var(--button-secondary-background-inverse-inactive, #CFCFCF);
        --sb-border:            var(--button-secondary-border-inverse-rested, transparent);
        --sb-border-hover:      var(--button-secondary-border-inverse-hover, transparent);
        --sb-border-active:     var(--button-secondary-border-inverse-selected, #FFFFFF);
        --sb-border-inactive:   var(--button-secondary-border-inverse-inactive, #000000);
        --sb-text:              var(--button-secondary-text-inverse-rested, #FFFFFF);
        --sb-text-hover:        var(--button-secondary-text-inverse-hover, #FFFFFF);
        --sb-text-active:       var(--button-secondary-text-inverse-selected, #FFFFFF);
        --sb-text-inactive:     var(--button-secondary-text-inverse-inactive, #555555);
      }

      /* Inverse Tertiary — white outline, white text; hover / selected core purple 400. */
      .sb--inverse-tertiary .sb__btn,
      .sb--inverse-tertiary .sb__trigger {
        --sb-bg:                var(--button-tertiary-background-inverse-rested, transparent);
        --sb-bg-hover:          var(--button-tertiary-background-inverse-hover, #7500C0);
        --sb-bg-active:         var(--button-tertiary-background-inverse-selected, #7500C0);
        --sb-bg-inactive:       var(--button-tertiary-background-inverse-inactive, #CFCFCF);
        --sb-border:            var(--button-tertiary-border-inverse-rested, #FFFFFF);
        --sb-border-hover:      var(--button-tertiary-border-inverse-hover, #7500C0);
        --sb-border-active:     var(--button-tertiary-border-inverse-selected, #FFFFFF);
        --sb-border-inactive:   var(--button-tertiary-border-inverse-inactive, #000000);
        --sb-text:              var(--button-tertiary-text-inverse-rested, #FFFFFF);
        --sb-text-hover:        var(--button-tertiary-text-inverse-hover, #FFFFFF);
        --sb-text-active:       var(--button-tertiary-text-inverse-selected, #FFFFFF);
        --sb-text-inactive:     var(--button-tertiary-text-inverse-inactive, #555555);
      }

      /* Inverse Ghost — no container, core purple 100 text; selected core purple 500 fill with a core purple 200 border. */
      .sb--inverse-ghost .sb__btn,
      .sb--inverse-ghost .sb__trigger {
        --sb-bg:                var(--button-ghost-background-inverse-rested, transparent);
        --sb-bg-hover:          var(--button-ghost-background-inverse-hover, transparent);
        --sb-bg-active:         var(--button-ghost-background-inverse-selected, #460073);
        --sb-bg-inactive:       var(--button-ghost-background-inverse-inactive, #CFCFCF);
        --sb-border:            var(--button-ghost-border-inverse-rested, transparent);
        --sb-border-hover:      var(--button-ghost-border-inverse-hover, transparent);
        --sb-border-active:     var(--button-ghost-border-inverse-selected, #C2A3FF);
        --sb-border-inactive:   var(--button-ghost-border-inverse-inactive, #000000);
        --sb-text:              var(--button-ghost-text-inverse-rested, #E6DCFF);
        --sb-text-hover:        var(--button-ghost-text-inverse-hover, #C2A3FF);
        --sb-text-active:       var(--button-ghost-text-inverse-selected, #C2A3FF);
        --sb-text-inactive:     var(--button-ghost-text-inverse-inactive, #555555);
      }

      /* Destructive Primary — critical 300 fill, white text; hover adds a critical border; selected critical 400. */
      .sb--destructive .sb__btn,
      .sb--destructive .sb__trigger {
        --sb-bg:                var(--button-destructive-primary-background-rested, #D60D0D);
        --sb-bg-hover:          var(--button-destructive-primary-background-hover, #D60D0D);
        --sb-bg-active:         var(--button-destructive-primary-background-selected, #991B1B);
        --sb-bg-inactive:       var(--button-destructive-primary-background-inactive, #CFCFCF);
        --sb-border:            var(--button-destructive-primary-border-rested, transparent);
        --sb-border-hover:      var(--button-destructive-primary-border-hover, #D60D0D);
        --sb-border-active:     var(--button-destructive-primary-border-selected, #991B1B);
        --sb-border-inactive:   var(--button-destructive-primary-border-inactive, #000000);
        --sb-text:              var(--button-destructive-primary-text-rested, #FFFFFF);
        --sb-text-hover:        var(--button-destructive-primary-text-hover, #FFFFFF);
        --sb-text-active:       var(--button-destructive-primary-text-selected, #FFFFFF);
        --sb-text-inactive:     var(--button-destructive-primary-text-inactive, #555555);
      }

      /* Destructive Secondary — critical outline and text (white text in dark); selected critical 400 fill. */
      .sb--destructive-secondary .sb__btn,
      .sb--destructive-secondary .sb__trigger {
        --sb-bg:                var(--button-destructive-secondary-background-rested, transparent);
        --sb-bg-hover:          var(--button-destructive-secondary-background-hover, transparent);
        --sb-bg-active:         var(--button-destructive-secondary-background-selected, #991B1B);
        --sb-bg-inactive:       var(--button-destructive-secondary-background-inactive, #CFCFCF);
        --sb-border:            var(--button-destructive-secondary-border-rested, #D60D0D);
        --sb-border-hover:      var(--button-destructive-secondary-border-hover, #991B1B);
        --sb-border-active:     var(--button-destructive-secondary-border-selected, #991B1B);
        --sb-border-inactive:   var(--button-destructive-secondary-border-inactive, #000000);
        --sb-text:              var(--button-destructive-secondary-text-rested, #D60D0D);
        --sb-text-hover:        var(--button-destructive-secondary-text-hover, #D60D0D);
        --sb-text-active:       var(--button-destructive-secondary-text-selected, #FFFFFF);
        --sb-text-inactive:     var(--button-destructive-secondary-text-inactive, #555555);
      }

      /* Destructive Ghost — no container, critical text; selected critical 400 fill with white text. */
      .sb--destructive-ghost .sb__btn,
      .sb--destructive-ghost .sb__trigger {
        --sb-bg:                var(--button-destructive-ghost-background-rested, transparent);
        --sb-bg-hover:          var(--button-destructive-ghost-background-hover, transparent);
        --sb-bg-active:         var(--button-destructive-ghost-background-selected, #991B1B);
        --sb-bg-inactive:       var(--button-destructive-ghost-background-inactive, #CFCFCF);
        --sb-border:            var(--button-destructive-ghost-border-rested, transparent);
        --sb-border-hover:      var(--button-destructive-ghost-border-hover, transparent);
        --sb-border-active:     var(--button-destructive-ghost-border-selected, transparent);
        --sb-border-inactive:   var(--button-destructive-ghost-border-inactive, #000000);
        --sb-text:              var(--button-destructive-ghost-text-rested, #D60D0D);
        --sb-text-hover:        var(--button-destructive-ghost-text-hover, #D60D0D);
        --sb-text-active:       var(--button-destructive-ghost-text-selected, #FFFFFF);
        --sb-text-inactive:     var(--button-destructive-ghost-text-inactive, #555555);
      }

      /* ── Dark mode — dropdown items only ─────────────────────────────────── */
      /* Brand button colours (all variants) remain constant in dark mode.
         The ads-dropdown panel background adapts via its own dark mode rules.
         These ::slotted overrides handle item text and hover colour only.     */
      :host([data-ads-theme="dark"]) ::slotted([data-dropdown-item]) {
        color: var(--color-neutral-white, #ffffff);
      }
      :host([data-ads-theme="dark"]) ::slotted([data-dropdown-item]:hover),
      :host([data-ads-theme="dark"]) ::slotted([data-dropdown-item]:focus) {
        background: var(--color-neutral-400, #555555);
      }
    `;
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

customElements.define('ads-split-button', AdsSplitButton);
