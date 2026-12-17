/**
 * ADS Button Group — <ads-button-group>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * Native Custom Element implementing the ADS Button Group: a row of 2–4
 * Brand buttons joined edge to edge that bunches together similar actions.
 * One or several buttons can be selected; a selected button keeps the
 * Button "Selected" (pressed) colours until it is deselected.
 *
 * Figma: ADS Core Library 3.2 → Buttons → "Button Group" (node 44010:78210).
 * Variant axes there: Size (LG | MD | SM) × Type (Secondary | Tertiary |
 * Ghost) × Container (False | True) × Layout (Horizontal | Stacked) — 36
 * variants — with "Button 3" / "Button 4" booleans,
 * so a group holds 2–4 buttons. Every button is a nested Button instance
 * (Brand palette), so this component reads the same --button-* Brand tokens
 * as <ads-button> — dark-mode values live in spec-tokens.css.
 *
 * No ES module imports or external dependencies. Load with a plain
 * <script src="ads-spec-button-group.js"></script> tag. Works from the
 * file:// protocol used in this prototype environment.
 *
 * All CSS custom properties fall back to light-mode Figma values so the
 * component renders even if spec-tokens.css is absent. Integer sizing
 * tokens are used directly — var(--X, Npx).
 *
 * Properties / Attributes:
 *   variant    {string}   "secondary" | "tertiary" | "ghost"
 *              Default: "secondary" (the Figma default Type).
 *              Brand palette only — Button Group has no Primary, Inverse
 *              or Destructive types in the library.
 *
 *   size       {string}   "sm" | "md" | "lg"
 *              Default: "md" (SM 32px · MD 40px · LG 52px — Button sizes).
 *              MD matches the rest of the Button family and is the Figma
 *              set's default variant (top-left).
 *
 *   container  {boolean}  Wraps the buttons in a 16px-padded
 *              --global-background-surface-secondary panel (Figma Container=True).
 *
 *   selection  {string}   "single" | "multiple"
 *              Default: "single". single — clicking a button selects it
 *              and deselects the others (clicking the selected one keeps it
 *              selected). multiple — each click toggles that button.
 *
 *   label      {string}   Accessible name for the group (aria-label on the
 *              role="group" wrapper). Strongly recommended.
 *
 *   disabled   {boolean}  Disables every button in the group.
 *
 *   layout     {string}   "horizontal" | "stacked" | "auto"
 *              Default: "horizontal" (Figma Layout=Horizontal — one joined row).
 *              stacked — (Figma Layout=Stacked) buttons in one column, joined with the same -1px
 *                        overlap (top/bottom borders collapse), each button
 *                        stretched to the full width of the group. The host
 *                        becomes a block, so the group fills its container —
 *                        for mobile layouts and narrow panels.
 *              auto    — horizontal while the row fits the host's width,
 *                        stacked when it doesn't. The host is a block that
 *                        fills its container; a ResizeObserver re-checks on
 *                        every width change.
 *              The resolved layout is reflected on the host as the
 *              read-only "stacked" property (true / false).
 *
 * Items (light DOM children):
 *   Each button is declared as a child element with data-group-item:
 *     <div data-group-item data-value="week" data-selected>Week</div>
 *   data-value     Value reported in events (falls back to the label text).
 *   data-selected  Present = selected. The component keeps this attribute
 *                  in sync when the user clicks, so it is the state source.
 *   data-disabled  Present = this button is disabled.
 *   Text content is the button label (plain text only).
 *   The library component holds at most 4 buttons; more still render but
 *   log a console warning, as the guidelines advise against it.
 *
 * Events:
 *   ads-button-group-change  Fired after a user click changes selection.
 *     detail: { value, selected, values }
 *       value    — data-value of the clicked button
 *       selected — whether that button is now selected
 *       values   — array of every selected value, in DOM order
 *     Bubbles and is composed.
 *
 * Read-only properties:
 *   values   {string[]}  Selected values, in DOM order.
 *   stacked  {boolean}   Whether the buttons currently render stacked
 *                        (always true for layout="stacked"; measured for "auto").
 *
 * CSS Parts:
 *   base    The role="group" wrapper (the container panel when container is set).
 *   button  Each inner <button>.
 *
 * Shadow DOM structure:
 *   <div class="bgrp bgrp--{variant} bgrp--{size} [bgrp--container] [bgrp--stacked]"
 *        part="base" role="group" aria-label="{label}">
 *     <button class="bgrp__btn [bgrp__btn--selected]" part="button"
 *             type="button" aria-pressed="true|false" [disabled]>
 *       <span class="bgrp__label">{label}</span>
 *     </button>
 *     …
 *   </div>
 *
 * Usage:
 *   <script src="ads-spec-button-group.js"></script>
 *
 *   <ads-button-group label="Time range" variant="tertiary" size="md">
 *     <div data-group-item data-value="day" data-selected>Day</div>
 *     <div data-group-item data-value="week">Week</div>
 *     <div data-group-item data-value="month">Month</div>
 *   </ads-button-group>
 *
 *   <!-- Multiple selection inside the grey container -->
 *   <ads-button-group label="Filters" selection="multiple" container>
 *     <div data-group-item data-value="open" data-selected>Open</div>
 *     <div data-group-item data-value="closed">Closed</div>
 *   </ads-button-group>
 *
 *   <!-- Stacks only when the row is wider than its container -->
 *   <ads-button-group label="Sort by" layout="auto">…</ads-button-group>
 *
 * Accessibility:
 *   The wrapper is role="group" with aria-label from the label attribute.
 *   Each button is a native <button> toggle with aria-pressed, so it is in
 *   the Tab order and toggles with Enter / Space. Focus shows the Figma
 *   Focus Block (box-shadow) and lifts the button above its neighbours.
 */

class AdsButtonGroup extends HTMLElement {

  // ─── Observed attributes ──────────────────────────────────────────────────

  static get observedAttributes() {
    return ['variant', 'size', 'container', 'selection', 'label', 'disabled', 'layout'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    // Signature of the last full render (labels, values, disabled flags).
    // When only selection changes, buttons are patched in place instead of
    // re-rendered, so keyboard focus stays on the clicked button.
    this._renderedKey = null;
  }

  // ─── Attribute accessors ──────────────────────────────────────────────────

  get variant() {
    const v = this.getAttribute('variant');
    return ['secondary', 'tertiary', 'ghost'].includes(v) ? v : 'secondary';
  }

  get size() {
    const v = this.getAttribute('size');
    return ['sm', 'md', 'lg'].includes(v) ? v : 'md';
  }

  get selection() {
    return this.getAttribute('selection') === 'multiple' ? 'multiple' : 'single';
  }

  get container() { return this.hasAttribute('container'); }
  get disabled()  { return this.hasAttribute('disabled'); }
  set disabled(val) { val ? this.setAttribute('disabled', '') : this.removeAttribute('disabled'); }

  get label() { return this.getAttribute('label') || ''; }

  get layout() {
    const v = this.getAttribute('layout');
    return ['horizontal', 'stacked', 'auto'].includes(v) ? v : 'horizontal';
  }

  /** Whether the buttons currently render stacked (resolved from layout). */
  get stacked() {
    const base = this.shadowRoot.querySelector('.bgrp');
    return !!(base && base.classList.contains('bgrp--stacked'));
  }

  /** Selected values, in DOM order. */
  get values() {
    return this._items().filter(i => i.selected).map(i => i.value);
  }

  // ─── Lifecycle ────────────────────────────────────────────────────────────

  connectedCallback() {
    this._update(true);
    // Re-sync when items are added, removed, relabelled or re-flagged.
    this._observer = new MutationObserver(() => this._update(false));
    this._observer.observe(this, {
      childList: true, subtree: true, characterData: true,
      attributes: true, attributeFilter: ['data-selected', 'data-disabled', 'data-value']
    });
  }

  disconnectedCallback() {
    if (this._observer) this._observer.disconnect();
    this._unwatchWidth();
  }

  attributeChangedCallback() {
    if (this.isConnected) this._update(true);
  }

  // ─── Item model ───────────────────────────────────────────────────────────

  // Reads the light-DOM [data-group-item] children into a plain model.
  _items() {
    return Array.from(this.querySelectorAll(':scope > [data-group-item]')).map(el => {
      const text = el.textContent.trim();
      return {
        el,
        label:    text,
        value:    el.getAttribute('data-value') || text,
        selected: el.hasAttribute('data-selected'),
        disabled: el.hasAttribute('data-disabled')
      };
    });
  }

  // ─── Rendering ───────────────────────────────────────────────────────────

  // force = true re-renders everything (attribute change / first connect).
  // Otherwise a full render only happens when the item structure changed;
  // a selection-only change patches aria-pressed and classes in place.
  _update(force) {
    const items = this._items();
    const key = items.map(i => i.value + '\u0000' + i.label + '\u0000' + i.disabled).join('\u0001');

    if (items.length > 4 && !this._warned) {
      this._warned = true;
      console.warn('<ads-button-group>: the ADS Button Group holds at most 4 buttons; ' +
                   items.length + ' were given. Consider fewer, or a different pattern.');
    }

    if (force || key !== this._renderedKey) {
      this._renderedKey = key;
      this._render(items);
    } else {
      this._syncSelection(items);
    }
  }

  _render(items) {
    this.shadowRoot.innerHTML = '<style>' + this._css() + '</style>' + this._html(items);
    this.shadowRoot.querySelectorAll('.bgrp__btn').forEach((btn, index) => {
      btn.addEventListener('click', () => this._onClick(index));
    });
    this._applyLayout();
  }

  // ─── Layout ───────────────────────────────────────────────────────────────

  // Sets bgrp--stacked from the layout attribute. "auto" measures whether
  // the horizontal row fits the host and keeps watching the host's width.
  _applyLayout() {
    const base = this.shadowRoot.querySelector('.bgrp');
    if (!base) return;
    if (this.layout === 'auto') {
      this._fitAuto(base);
      this._watchWidth();
    } else {
      this._unwatchWidth();
      base.classList.toggle('bgrp--stacked', this.layout === 'stacked');
    }
  }

  // Measures the row's natural width with the stacked class removed, then
  // stacks if it's wider than the host. Runs synchronously (no paint in
  // between), so the row never flashes at the wrong layout.
  _fitAuto(base) {
    base.classList.remove('bgrp--stacked');
    const available = this.getBoundingClientRect().width;
    const needed    = base.getBoundingClientRect().width;
    // available is 0 while the host is hidden (e.g. an inactive tab) —
    // stay horizontal until there is a real width to compare against.
    base.classList.toggle('bgrp--stacked', available > 0 && needed > available + 0.5);
  }

  // The host is display:block in auto mode, so its width tracks its
  // container and never depends on the layout chosen — no resize loop.
  _watchWidth() {
    if (this._resizeObserver || typeof ResizeObserver === 'undefined') return;
    this._resizeObserver = new ResizeObserver(() => {
      const base = this.shadowRoot.querySelector('.bgrp');
      if (base && this.layout === 'auto') this._fitAuto(base);
    });
    this._resizeObserver.observe(this);
  }

  _unwatchWidth() {
    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
      this._resizeObserver = null;
    }
  }

  // Patches the rendered buttons to match the items' data-selected flags.
  _syncSelection(items) {
    this.shadowRoot.querySelectorAll('.bgrp__btn').forEach((btn, index) => {
      const selected = !!(items[index] && items[index].selected);
      btn.setAttribute('aria-pressed', selected ? 'true' : 'false');
      btn.classList.toggle('bgrp__btn--selected', selected);
    });
  }

  _html(items) {
    const classes = [
      'bgrp',
      'bgrp--' + this.variant,
      'bgrp--' + this.size,
      this.container ? 'bgrp--container' : ''
    ].filter(Boolean).join(' ');

    const buttons = items.map(item => {
      const isDisabled = this.disabled || item.disabled;
      return (
        '<button class="bgrp__btn' + (item.selected ? ' bgrp__btn--selected' : '') + '"' +
          ' part="button" type="button"' +
          ' aria-pressed="' + (item.selected ? 'true' : 'false') + '"' +
          (isDisabled ? ' disabled' : '') + '>' +
          '<span class="bgrp__label">' + this._escape(item.label) + '</span>' +
        '</button>'
      );
    }).join('');

    const aria = this.label ? ' aria-label="' + this._escape(this.label) + '"' : '';
    return '<div class="' + classes + '" part="base" role="group"' + aria + '>' + buttons + '</div>';
  }

  // ─── Interaction ──────────────────────────────────────────────────────────

  _onClick(index) {
    const items = this._items();
    const item = items[index];
    if (!item || this.disabled || item.disabled) return;

    if (this.selection === 'single') {
      // Single: the clicked button becomes the only selected one. Clicking
      // the already-selected button changes nothing and fires no event.
      if (item.selected) return;
      items.forEach(i => i.el.toggleAttribute('data-selected', i === item));
      items.forEach(i => { i.selected = (i === item); });
    } else {
      // Multiple: toggle only the clicked button.
      item.selected = !item.selected;
      item.el.toggleAttribute('data-selected', item.selected);
    }

    // Patch now (the MutationObserver callback is async) so the pressed
    // state shows on this frame; the observer then finds nothing to change.
    this._syncSelection(items);

    this.dispatchEvent(new CustomEvent('ads-button-group-change', {
      bubbles:  true,
      composed: true,
      detail: {
        value:    item.value,
        selected: item.selected,
        values:   items.filter(i => i.selected).map(i => i.value)
      }
    }));
  }

  _css() {
    // CRITICAL: no backtick characters are permitted anywhere inside this
    // string — a backtick would terminate the template literal silently.
    return `
      :host {
        display: inline-block;
        vertical-align: middle;
      }
      /* Stacked and auto fill the container's width (mobile, narrow panels) */
      :host([layout="stacked"]),
      :host([layout="auto"]) {
        display: block;
      }

      /* ── Group wrapper ───────────────────────────────────────────────────────
         Buttons sit in a row with a -1px gap (Figma Button Group/Gap), so
         neighbouring 1px borders overlap into one line. CSS gap cannot be
         negative, so each button after the first gets a negative margin. */
      .bgrp {
        display:     inline-flex;
        align-items: stretch;
      }

      /* Container=True — 16px padded panel on the secondary background.
         Padding reads Global/Icon/Height/XS, the variable Figma binds. */
      .bgrp--container {
        padding:    var(--global-icon-height-xs, 16px);
        background: var(--global-background-surface-secondary, #F1F1EF);
      }

      /* ── Button ──────────────────────────────────────────────────────────────
         Same structure as ads-button: state rules read the --bgrp-* cascade
         variables, which each .bgrp--{variant} block sets from the Brand
         tokens. Selected is a persistent state (aria-pressed="true"). */
      .bgrp__btn {
        --bgrp-bg:              transparent;
        --bgrp-bg-hover:        transparent;
        --bgrp-bg-selected:     transparent;
        --bgrp-bg-inactive:     var(--color-neutral-200, #CFCFCF);
        --bgrp-border:          transparent;
        --bgrp-border-hover:    transparent;
        --bgrp-border-selected: transparent;
        --bgrp-border-inactive: var(--global-border-color-contrast, #000000);
        --bgrp-text:            currentColor;
        --bgrp-text-hover:      currentColor;
        --bgrp-text-selected:   currentColor;
        --bgrp-text-inactive:   var(--color-neutral-400, #555555);

        display:         inline-flex;
        align-items:     center;
        justify-content: center;
        box-sizing:      border-box;
        position:        relative;
        margin:          0;

        height:    var(--button-general-height-md, 40px);
        min-width: var(--button-general-min-width-md, 80px);
        padding:   0 var(--button-general-padding-horizontal, 24px);

        border-style:  solid;
        border-width:  var(--button-general-border-width, 1px);
        border-radius: var(--button-general-corners, 0px);

        font-family:    var(--font-brand, 'Graphik', Arial, sans-serif);
        font-size:      var(--button-general-text-md-size, 16px);
        font-weight:    var(--button-general-text-font-weight, 400);
        letter-spacing: var(--button-general-text-letter-spacing, -0.16px);
        line-height:    var(--button-general-text-md-size, 16px);
        white-space:    nowrap;

        background-color: var(--bgrp-bg);
        border-color:     var(--bgrp-border);
        color:            var(--bgrp-text);

        transition:
          background-color var(--duration-fast, 150ms) var(--easing-standard, ease),
          border-color     var(--duration-fast, 150ms) var(--easing-standard, ease),
          color            var(--duration-fast, 150ms) var(--easing-standard, ease);

        cursor: pointer;
        -webkit-appearance: none;
        appearance: none;
      }

      /* -1px overlap between neighbours (Button Group/Gap) */
      .bgrp__btn + .bgrp__btn {
        margin-inline-start: var(--button-group-gap, -1px);
      }

      /* ── Stacked layout ──────────────────────────────────────────────────────
         One column at full width; the same -1px overlap, now between the
         bottom and top borders. Labels stay centred, as in Button. */
      .bgrp--stacked {
        display:        flex;
        flex-direction: column;
        align-items:    stretch;
      }
      .bgrp--stacked .bgrp__btn {
        width:     100%;
        min-width: 0;
      }
      .bgrp--stacked .bgrp__btn + .bgrp__btn {
        margin-inline-start: 0;
        margin-block-start:  var(--button-group-gap, -1px);
      }

      /* Hover — only unselected buttons change; selected keeps its colours */
      .bgrp__btn:hover:not(:disabled):not(.bgrp__btn--selected) {
        background-color: var(--bgrp-bg-hover);
        border-color:     var(--bgrp-border-hover);
        color:            var(--bgrp-text-hover);
        z-index: 1; /* hover border draws over the overlapped neighbour */
      }

      /* Selected (aria-pressed="true") and the momentary press */
      .bgrp__btn--selected:not(:disabled),
      .bgrp__btn:active:not(:disabled) {
        background-color: var(--bgrp-bg-selected);
        border-color:     var(--bgrp-border-selected);
        color:            var(--bgrp-text-selected);
        z-index: 1;
      }

      /* Disabled — Button inactive tokens */
      .bgrp__btn:disabled {
        background-color: var(--bgrp-bg-inactive);
        border-color:     var(--bgrp-border-inactive);
        color:            var(--bgrp-text-inactive);
        cursor:           not-allowed;
      }

      /* Focus — the Figma Focus Block, as ads-button: 2px white inner band and
         a 2px brand band outside it. Raised above neighbours so it isn't clipped. */
      .bgrp__btn:focus-visible {
        outline: none;
        z-index: 2;
        box-shadow:
          var(--focusblock-glow, 0 0 1px 2px rgba(161, 0, 255, 0.25)),
          0 0 0 var(--focusblock-outline-inner-border, 2px) var(--focusblock-outline-inner-color, #FFFFFF),
          0 0 0 var(--focusblock-outline-outer-spread, 4px) var(--focusblock-outline-outer-color-brand, #A100FF);
      }

      /* ── Sizes — Button SM / MD / LG ─────────────────────────────────────── */
      .bgrp--sm .bgrp__btn {
        height:      var(--button-general-height-sm, 32px);
        min-width:   var(--button-general-min-width-sm, 40px);
        font-size:   var(--button-general-text-sm-size, 14px);
        line-height: var(--button-general-text-sm-size, 14px);
      }
      .bgrp--lg .bgrp__btn {
        height:      var(--button-general-height-lg, 52px);
        min-width:   var(--button-general-min-width-lg, 120px);
        font-size:   var(--button-general-text-lg-size, 18px);
        line-height: var(--button-general-text-lg-size, 18px);
      }

      /* ── Label underline (the Figma label Accent) ─────────────────────────
         Shows on Hover and Selected, as ads-button. */
      .bgrp__label {
        position: relative;
        display:  inline-block;
      }
      .bgrp__label::after {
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
      .bgrp__btn:hover:not(:disabled) .bgrp__label::after,
      .bgrp__btn--selected:not(:disabled) .bgrp__label::after,
      .bgrp__btn:active:not(:disabled) .bgrp__label::after {
        transform: scaleX(1);
      }

      /* ── Types — Brand palette tokens (dark values live in spec-tokens.css) ─ */

      /* Secondary — black fill, white text (neutral 100 fill, black text in dark);
         hover core purple 300; selected core purple 400. */
      .bgrp--secondary .bgrp__btn {
        --bgrp-bg:              var(--button-secondary-background-brand-rested,   #000000);
        --bgrp-bg-hover:        var(--button-secondary-background-brand-hover,    #A100FF);
        --bgrp-bg-selected:     var(--button-secondary-background-brand-selected, #7500C0);
        --bgrp-bg-inactive:     var(--button-secondary-background-brand-inactive, #CFCFCF);
        --bgrp-border:          var(--button-secondary-border-brand-rested,       transparent);
        --bgrp-border-hover:    var(--button-secondary-border-brand-hover,        transparent);
        --bgrp-border-selected: var(--button-secondary-border-brand-selected,     transparent);
        --bgrp-border-inactive: var(--button-secondary-border-brand-inactive,     #000000);
        --bgrp-text:            var(--button-secondary-text-brand-rested,         #FFFFFF);
        --bgrp-text-hover:      var(--button-secondary-text-brand-hover,          #FFFFFF);
        --bgrp-text-selected:   var(--button-secondary-text-brand-selected,       #FFFFFF);
        --bgrp-text-inactive:   var(--button-secondary-text-brand-inactive,       #555555);
      }

      /* Tertiary — outlined: black border (white in dark), brand text;
         selected core purple 400 fill, white text. */
      .bgrp--tertiary .bgrp__btn {
        --bgrp-bg:              var(--button-tertiary-background-brand-rested,   transparent);
        --bgrp-bg-hover:        var(--button-tertiary-background-brand-hover,    #E6DCFF);
        --bgrp-bg-selected:     var(--button-tertiary-background-brand-selected, #7500C0);
        --bgrp-bg-inactive:     var(--button-tertiary-background-brand-inactive, #CFCFCF);
        --bgrp-border:          var(--button-tertiary-border-brand-rested,       #000000);
        --bgrp-border-hover:    var(--button-tertiary-border-brand-hover,        #7500C0);
        --bgrp-border-selected: var(--button-tertiary-border-brand-selected,     #7500C0);
        --bgrp-border-inactive: var(--button-tertiary-border-brand-inactive,     #000000);
        --bgrp-text:            var(--button-tertiary-text-brand-rested,         #A100FF);
        --bgrp-text-hover:      var(--button-tertiary-text-brand-hover,          #7500C0);
        --bgrp-text-selected:   var(--button-tertiary-text-brand-selected,       #FFFFFF);
        --bgrp-text-inactive:   var(--button-tertiary-text-brand-inactive,       #555555);
      }

      /* Ghost — no container, brand text; selected core purple 100 fill with a
         core purple 400 border. */
      .bgrp--ghost .bgrp__btn {
        --bgrp-bg:              var(--button-ghost-background-brand-rested,   transparent);
        --bgrp-bg-hover:        var(--button-ghost-background-brand-hover,    #E6DCFF);
        --bgrp-bg-selected:     var(--button-ghost-background-brand-selected, #E6DCFF);
        --bgrp-bg-inactive:     var(--button-ghost-background-brand-inactive, #CFCFCF);
        --bgrp-border:          var(--button-ghost-border-brand-rested,       transparent);
        --bgrp-border-hover:    var(--button-ghost-border-brand-hover,        transparent);
        --bgrp-border-selected: var(--button-ghost-border-brand-selected,     #7500C0);
        --bgrp-border-inactive: var(--button-ghost-border-brand-inactive,     #000000);
        --bgrp-text:            var(--button-ghost-text-brand-rested,         #A100FF);
        --bgrp-text-hover:      var(--button-ghost-text-brand-hover,          #7500C0);
        --bgrp-text-selected:   var(--button-ghost-text-brand-selected,       #7500C0);
        --bgrp-text-inactive:   var(--button-ghost-text-brand-inactive,       #555555);
      }
    `;
  }

  /** HTML-escapes text values to prevent injection via attributes or labels. */
  _escape(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}

customElements.define('ads-button-group', AdsButtonGroup);
