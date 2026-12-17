/**
 * ADS Button — <ads-button>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * Native Custom Element implementing the full ADS Button spec.
 * Replaces the Lit 3 version — same attribute API and visual output,
 * but no ES module import or external dependency. Load with a plain
 * <script src="ads-spec-button.js"></script> tag. Works identically from
 * the file:// protocol used in this prototype.
 *
 * All --button-* CSS custom properties cascade through the shadow
 * boundary automatically. Length tokens are px values and are used
 * directly, e.g. var(--X, Npx).
 *
 * Properties / Attributes:
 *   palette   {string}   "brand" | "neutral" | "inverse" | "destructive"
 *             Default: "brand"
 *
 *   variant   {string}   "primary" | "secondary" | "tertiary" | "ghost"
 *             Default: "primary"
 *             Brand Secondary = black filled (was Neutral Primary).
 *             Brand Tertiary  = outlined brand (was Brand Secondary).
 *             Destructive + ghost is unsupported — falls back to primary.
 *
 *   size      {string}   "sm" | "md" | "lg"
 *             Default: "md"
 *
 *   label     {string}   Visible button text. Default: ""
 *
 *   disabled  {boolean}  Sets the native disabled attribute.
 *
 *   loading   {boolean}  Shows a CSS spinner, sets disabled + aria-busy.
 *             The button shows its selected (pressed) colours while loading —
 *             not the inactive/greyed appearance. Can also be set as a JS property:
 *             btn.loading = true / false.
 *
 *   type      {string}   "button" | "submit" | "reset". Default: "button"
 *
 * Slots:
 *   prefix   Leading icon (SVG with viewBox="0 0 24 24", fill="currentColor",
 *            aria-hidden="true"). Rendered at the size-matched icon size:
 *            SM → 16px (XS icon) · MD → 20px (SM icon) · LG → 24px (MD icon).
 *   suffix   Trailing icon, same sizing. Use one or the other — not both.
 *
 * CSS Parts:
 *   base     The inner <button>. Target with ads-button::part(base) { }.
 *
 * Shadow DOM structure:
 *   <button class="btn btn--{palette} btn--{variant} btn--{size} [btn--loading]"
 *           part="base" type="{type}" [disabled] aria-busy="true|false">
 *     <slot name="prefix"></slot>
 *     <span class="btn__label">{label}</span>
 *     <slot name="suffix"></slot>
 *     [<span class="btn__spinner" aria-hidden="true"></span>]
 *   </button>
 *
 * Usage:
 *   <script src="ads-spec-button.js"></script>
 *
 *   <ads-button label="Submit"></ads-button>
 *   <ads-button palette="brand" variant="tertiary" label="Cancel"></ads-button>
 *   <ads-button palette="brand" variant="primary" label="Continue" loading></ads-button>
 *   <ads-button palette="inverse" variant="tertiary" label="Learn more"></ads-button>
 *   <ads-button palette="brand" variant="secondary" label="Add item">
 *     <svg slot="prefix" viewBox="0 0 24 24" aria-hidden="true">...</svg>
 *   </ads-button>
 */

class AdsButton extends HTMLElement {

  // ─── Observed attributes ──────────────────────────────────────────────────

  static get observedAttributes() {
    return ['palette', 'variant', 'size', 'label', 'disabled', 'loading', 'type'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  // ─── Attribute accessors ──────────────────────────────────────────────────

  get palette() {
    const v = this.getAttribute('palette');
    return ['brand', 'neutral', 'inverse', 'destructive'].includes(v) ? v : 'brand';
  }

  get variant() {
    const v = this.getAttribute('variant');
    return ['primary', 'secondary', 'tertiary', 'ghost'].includes(v) ? v : 'primary';
  }

  get size() {
    const v = this.getAttribute('size');
    return ['sm', 'md', 'lg'].includes(v) ? v : 'md';
  }

  get label() {
    return this.getAttribute('label') || '';
  }

  get type() {
    const v = this.getAttribute('type');
    return ['button', 'submit', 'reset'].includes(v) ? v : 'button';
  }

  // Boolean attributes — also expose as JS properties so external code can do
  // btn.loading = true without going through setAttribute.
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(val) { val ? this.setAttribute('disabled', '') : this.removeAttribute('disabled'); }

  get loading() { return this.hasAttribute('loading'); }
  set loading(val) { val ? this.setAttribute('loading', '') : this.removeAttribute('loading'); }

  get _safeVariant() {
    return this.variant;
  }

  // Maps the current palette+variant to the <ads-loader> variant that reads on
  // the button's loading colours. Loading uses the selected (pressed) state, and
  // every selected state is light text on a filled background — except Brand
  // Ghost, which presses to a light brand tint with brand-core-400 text.
  //   inverse = white rings — light text on a filled selected background
  //   brand   = purple rings — Brand Ghost's brand-text selected state
  get _loaderVariant() {
    if (this.palette === 'brand' && this._safeVariant === 'ghost') return 'brand';
    return 'inverse';
  }

  // ─── Lifecycle ────────────────────────────────────────────────────────────

  connectedCallback() { this._render(); }

  attributeChangedCallback(name) {
    if (!this.isConnected) return;
    // Loading changes run a two-phase animation (see _animateLoadingChange).
    // All other attribute changes re-render immediately (no size jump occurs).
    if (name === 'loading') {
      this._animateLoadingChange();
    } else {
      this._render();
    }
  }

  // ─── Rendering ───────────────────────────────────────────────────────────

  _render() {
    this.shadowRoot.innerHTML = '<style>' + this._css() + '</style>' + this._html();
  }

  // Loading enter / exit choreography — resize and fade never overlap:
  //   loading on : grow the loader slot from 0 to the loader's width → fade loader in
  //   loading off: fade loader out → shrink the slot back to 0 → re-render without it
  // The button itself stays width:auto, so it grows and shrinks frame by frame
  // with the slot and the label glides instead of jumping. (Pinning the button
  // width while inserting a full-size loader made the centred label jump.)
  // Each toggle bumps _loadingSeq; pending steps from an older toggle see a
  // stale number and stop, so rapid on/off/on never leaves a half state.
  _animateLoadingChange() {
    const seq      = this._loadingSeq = (this._loadingSeq || 0) + 1;
    const isStale  = () => seq !== this._loadingSeq;
    const resizeMs = this._motionMs('--motion-medium-duration', 300);
    const fadeMs   = this._motionMs('--motion-fast-duration', 150);

    if (this.loading) {
      // Entry is quicker than exit: the whole start sequence fits inside one
      // MD motion duration (--motion-medium-duration, 300ms) — half to grow the
      // slot, half to fade the loader in — so feedback to the click is immediate.
      const entryStepMs = resizeMs / 2;
      this._render();
      const slot   = this.shadowRoot.querySelector('.btn__loader-slot');
      const loader = slot && slot.querySelector('ads-loader');
      if (!slot || !loader) return;
      loader.style.opacity = '0';
      this._resizeSlot(slot, true, entryStepMs, () => {
        if (!isStale()) this._fadeLoader(loader, 1, entryStepMs);
      });
    } else {
      // The shadow DOM keeps showing the loading state (spinner, disabled) until
      // both steps finish, so the button stays non-interactive throughout.
      const slot   = this.shadowRoot.querySelector('.btn__loader-slot');
      const loader = slot && slot.querySelector('ads-loader');
      if (!slot || !loader) { this._render(); return; }
      this._fadeLoader(loader, 0, fadeMs, () => {
        if (isStale()) return;
        this._resizeSlot(slot, false, resizeMs, () => {
          if (!isStale()) this._render();
        });
      });
    }
  }

  // Motion token (unitless ms) for this button; 0 when the user prefers reduced motion.
  _motionMs(token, fallback) {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 0;
    const ms = parseFloat(getComputedStyle(this).getPropertyValue(token));
    return isNaN(ms) ? fallback : ms;
  }

  // Animates the loader slot open (0 → loader width) or closed (→ 0).
  // Closed = width 0 plus a negative inline-start margin equal to the flex gap,
  // so the slot and its gap together take up no space at all.
  _resizeSlot(slot, open, ms, done) {
    const loaderWidth = slot.firstElementChild ? slot.firstElementChild.offsetWidth : 0;
    const closed = { width: '0px', marginInlineStart: 'calc(var(--button-general-icon-spacing, 8px) * -1)' };
    const opened = { width: loaderWidth + 'px', marginInlineStart: '0px' };
    const from = open ? closed : opened;
    const to   = open ? opened : closed;

    slot.style.transition = 'none';
    Object.assign(slot.style, from);
    void slot.offsetWidth; // deliberate reflow — commits the starting size
    if (ms > 0) {
      const curve = ' ' + ms + 'ms var(--easing-standard, cubic-bezier(0, 0, 0.58, 1))';
      slot.style.transition = 'width' + curve + ', margin-inline-start' + curve;
    }
    Object.assign(slot.style, to);

    // A timer rather than transitionend: transitionend never fires if the
    // element is hidden or removed mid-animation, which would stall the sequence.
    setTimeout(() => {
      if (open) {
        // Fully open — drop the inline sizes so the slot sizes naturally again.
        slot.style.width = slot.style.marginInlineStart = slot.style.transition = '';
      }
      if (done) done();
    }, ms);
  }

  // Fades the loader to opacity 0 or 1, then calls done. Inline styles are
  // cleared after a fade-in so later re-renders show the loader normally.
  _fadeLoader(loader, to, ms, done) {
    loader.style.transition = ms > 0
      ? 'opacity ' + ms + 'ms var(--easing-standard, cubic-bezier(0, 0, 0.58, 1))'
      : 'none';
    void loader.offsetWidth; // commit the starting opacity before changing it
    loader.style.opacity = String(to);
    setTimeout(() => {
      if (to === 1) {
        loader.style.opacity    = '';
        loader.style.transition = '';
      }
      if (done) done();
    }, ms);
  }

  _html() {
    const variant = this._safeVariant;
    const classes = [
      'btn',
      'btn--' + this.palette,
      'btn--' + variant,
      'btn--' + this.size,
      this.loading ? 'btn--loading' : ''
    ].filter(Boolean).join(' ');

    const isDisabled = this.disabled || this.loading;

    return `
      <button
        class="${classes}"
        part="base"
        type="${this._escape(this.type)}"
        ${isDisabled ? 'disabled' : ''}
        aria-busy="${this.loading ? 'true' : 'false'}"
      >
        <slot name="prefix"></slot>
        <span class="btn__label">${this._escape(this.label)}</span>
        <slot name="suffix"></slot>
        ${this.loading ? '<span class="btn__loader-slot"><ads-loader size="' + (this.size === 'lg' ? 'xs' : 'xxs') + '" variant="' + this._loaderVariant + '" aria-hidden="true"></ads-loader></span>' : ''}
      </button>
    `;
  }

  _css() {
    // CRITICAL: no backtick characters are permitted anywhere inside this
    // string. A backtick would terminate the template literal in the caller
    // and cause a silent parse failure.
    return `
      /* Host renders as inline-flex so the element sits in flow like a native button. */
      :host {
        display: inline-flex;
        vertical-align: middle;
      }

      /* ── Base button ─────────────────────────────────────────────────────────
         Defines CSS custom properties with transparent/neutral fallback defaults.
         Each .btn--{palette}.btn--{variant} block overrides the relevant
         variables. State rules (hover, active, disabled) read from the variables
         only — the state logic is written once here, not once per variant. */
      .btn {

        /* Color cascade variables — overridden by palette+variant selectors below */
        --btn-bg:              transparent;
        --btn-bg-hover:        transparent;
        --btn-bg-active:       transparent;
        --btn-bg-inactive:     var(--color-neutral-200);
        --btn-border:          transparent;
        --btn-border-hover:    transparent;
        --btn-border-active:   transparent;
        --btn-border-inactive: var(--global-border-color-contrast);
        --btn-text:            currentColor;
        --btn-text-hover:      currentColor;
        --btn-text-active:     currentColor;
        --btn-text-inactive:   var(--color-neutral-400);

        /* Structural layout */
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: var(--button-general-icon-spacing, 8px);
        box-sizing: border-box;
        position: relative;

        /* Default sizing — md tier (overridden by .btn--sm, .btn--lg) */
        height:    var(--button-general-height-md, 40px);
        min-width: var(--button-general-min-width-md, 80px);
        padding: 0 var(--button-general-padding-horizontal, 24px);

        /* Border — always solid 1px, ADS square corners */
        border-style:  solid;
        border-width:  var(--button-general-border-width, 1px);
        border-radius: var(--button-general-corners, 0px);

        /* Typography */
        font-family:    var(--font-brand, 'Graphik', Arial, sans-serif);
        font-size:      var(--button-general-text-md-size, 16px);
        font-weight:    var(--button-general-text-font-weight, 400);
        letter-spacing: var(--button-general-text-letter-spacing, -0.16px);
        line-height:    var(--button-general-text-md-size, 16px);
        white-space:    nowrap;

        /* Applied token colours — read from the cascade variables above */
        background-color: var(--btn-bg);
        border-color:     var(--btn-border);
        color:            var(--btn-text);

        /* Transitions */
        transition:
          background-color var(--duration-fast, 150ms) var(--easing-standard, ease),
          border-color     var(--duration-fast, 150ms) var(--easing-standard, ease),
          color            var(--duration-fast, 150ms) var(--easing-standard, ease);

        cursor: pointer;
        -webkit-appearance: none;
        appearance: none;
      }

      /* Hover */
      .btn:hover:not(:disabled):not(.btn--loading) {
        background-color: var(--btn-bg-hover);
        border-color:     var(--btn-border-hover);
        color:            var(--btn-text-hover);
      }

      /* Active / pressed */
      .btn:active:not(:disabled):not(.btn--loading) {
        background-color: var(--btn-bg-active);
        border-color:     var(--btn-border-active);
        color:            var(--btn-text-active);
      }

      /* Disabled — :not(.btn--loading) so loading keeps its own (selected) colours */
      .btn:disabled:not(.btn--loading) {
        background-color: var(--btn-bg-inactive);
        border-color:     var(--btn-border-inactive);
        color:            var(--btn-text-inactive);
        cursor:           not-allowed;
      }

      /* Loading — holds the selected (pressed) colours for the whole async op,
         so the button reads as "pressed and working" straight from the click. */
      .btn--loading {
        cursor:           wait;
        background-color: var(--btn-bg-active);
        border-color:     var(--btn-border-active);
        color:            var(--btn-text-active);
      }

      /* Focus — the Figma Focus Block: 2px white inner band and a 2px brand band
         outside it (box-shadow, so it follows the button edge with no gap).
         Inverse types use a white outer band (Global/Border/Color/Inverse). */
      .btn:focus-visible {
        outline: none;
        box-shadow:
          var(--focusblock-glow, 0 0 1px 2px rgba(161, 0, 255, 0.25)),
          0 0 0 var(--focusblock-outline-inner-border, 2px) var(--focusblock-outline-inner-color, #FFFFFF),
          0 0 0 var(--focusblock-outline-outer-spread, 4px) var(--focusblock-outline-outer-color-brand, #A100FF);
      }
      .btn--inverse:focus-visible {
        box-shadow:
          0 0 0 var(--focusblock-outline-inner-border, 2px) var(--focusblock-outline-inner-color, #FFFFFF),
          0 0 0 var(--focusblock-outline-outer-spread, 4px) var(--global-border-color-inverse, #FFFFFF);
      }

      /* ── Sizes ───────────────────────────────────────────────────────────────
         All size tokens are px lengths — multiply by 1px.
         Horizontal padding is shared (24px all sizes). */
      .btn--sm {
        height:      var(--button-general-height-sm, 32px);
        min-width:   var(--button-general-min-width-sm, 40px);
        font-size:   var(--button-general-text-sm-size, 14px);
        line-height: var(--button-general-text-sm-size, 14px);
      }
      .btn--md {
        height:      var(--button-general-height-md, 40px);
        min-width:   var(--button-general-min-width-md, 80px);
        font-size:   var(--button-general-text-md-size, 16px);
        line-height: var(--button-general-text-md-size, 16px);
      }
      .btn--lg {
        height:      var(--button-general-height-lg, 52px);
        min-width:   var(--button-general-min-width-lg, 120px);
        font-size:   var(--button-general-text-lg-size, 18px);
        line-height: var(--button-general-text-lg-size, 18px);
      }

      /* ── Hover underline on label ─────────────────────────────────────────── */
      .btn__label {
        position: relative;
        display:  inline-block;
      }
      .btn__label::after {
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
      /* Underline on Hover and Selected (pressed), as the Figma label Accent */
      .btn:hover:not(:disabled) .btn__label::after,
      .btn:active:not(:disabled):not(.btn--loading) .btn__label::after {
        transform: scaleX(1);
      }

      /* ── Slotted icons ────────────────────────────────────────────────────── */
      /* Icon size scales with the button size, one step below it on the ADS
         icon scale (Foundations → Iconography):
           SM button → XS icon (16px) · MD → SM icon (20px) · LG → MD icon (24px)
         via --button-general-icon-width/height-{size} (→ --global-icon-*). */
      ::slotted(svg) {
        flex-shrink: 0;
        display:     block;
        width:       var(--button-general-icon-width-md, 20px);
        height:      var(--button-general-icon-height-md, 20px);
      }
      .btn--sm ::slotted(svg) {
        width:  var(--button-general-icon-width-sm, 16px);
        height: var(--button-general-icon-height-sm, 16px);
      }
      .btn--lg ::slotted(svg) {
        width:  var(--button-general-icon-width-lg, 24px);
        height: var(--button-general-icon-height-lg, 24px);
      }

      /* ── Loading spinner ──────────────────────────────────────────────────── */
      /* <ads-loader> renders inline; flex-shrink:0 prevents it from collapsing
         when label text is also visible. Shadow DOM encapsulates all animation. */
      ads-loader {
        flex-shrink: 0;
      }
      /* Wrapper the loading sequence resizes; overflow:hidden clips the loader
         while the slot is narrower than it, so nothing spills over the label. */
      .btn__loader-slot {
        display: inline-flex;
        align-items: center;
        flex-shrink: 0;
        overflow: hidden;
      }

      /* ══ Palette + Variant token overrides. One block per Figma Type: every state reads the
         matching --button-{type}-{part}-{palette}-{state} token (Destructive:
         --button-destructive-{type}-{part}-{state}), the same variables the Figma
         library binds. Light / dark values live in spec-tokens.css, so there are no
         dark-mode override blocks and Inverse no longer hard-codes primitives. */

      /* Brand Primary — core purple 300 fill, white text; selected core purple 400. */
      .btn--brand.btn--primary {
        --btn-bg:               var(--button-primary-background-brand-rested);
        --btn-bg-hover:         var(--button-primary-background-brand-hover);
        --btn-bg-active:        var(--button-primary-background-brand-selected);
        --btn-bg-inactive:      var(--button-primary-background-brand-inactive);
        --btn-border:           var(--button-primary-border-brand-rested);
        --btn-border-hover:     var(--button-primary-border-brand-hover);
        --btn-border-active:    var(--button-primary-border-brand-selected);
        --btn-border-inactive:  var(--button-primary-border-brand-inactive);
        --btn-text:             var(--button-primary-text-brand-rested);
        --btn-text-hover:       var(--button-primary-text-brand-hover);
        --btn-text-active:      var(--button-primary-text-brand-selected);
        --btn-text-inactive:    var(--button-primary-text-brand-inactive);
      }

      /* Brand Secondary — black fill, white text (neutral 100 fill, black text in dark mode).
         Hover: light keeps the black fill (only the label underline shows); dark core purple 300.
         Selected core purple 400. */
      .btn--brand.btn--secondary {
        --btn-bg:               var(--button-secondary-background-brand-rested);
        --btn-bg-hover:         var(--button-secondary-background-brand-hover);
        --btn-bg-active:        var(--button-secondary-background-brand-selected);
        --btn-bg-inactive:      var(--button-secondary-background-brand-inactive);
        --btn-border:           var(--button-secondary-border-brand-rested);
        --btn-border-hover:     var(--button-secondary-border-brand-hover);
        --btn-border-active:    var(--button-secondary-border-brand-selected);
        --btn-border-inactive:  var(--button-secondary-border-brand-inactive);
        --btn-text:             var(--button-secondary-text-brand-rested);
        --btn-text-hover:       var(--button-secondary-text-brand-hover);
        --btn-text-active:      var(--button-secondary-text-brand-selected);
        --btn-text-inactive:    var(--button-secondary-text-brand-inactive);
      }

      /* Brand Tertiary — outlined: black border (white in dark), brand text; selected core purple 400 fill. */
      .btn--brand.btn--tertiary {
        --btn-bg:               var(--button-tertiary-background-brand-rested);
        --btn-bg-hover:         var(--button-tertiary-background-brand-hover);
        --btn-bg-active:        var(--button-tertiary-background-brand-selected);
        --btn-bg-inactive:      var(--button-tertiary-background-brand-inactive);
        --btn-border:           var(--button-tertiary-border-brand-rested);
        --btn-border-hover:     var(--button-tertiary-border-brand-hover);
        --btn-border-active:    var(--button-tertiary-border-brand-selected);
        --btn-border-inactive:  var(--button-tertiary-border-brand-inactive);
        --btn-text:             var(--button-tertiary-text-brand-rested);
        --btn-text-hover:       var(--button-tertiary-text-brand-hover);
        --btn-text-active:      var(--button-tertiary-text-brand-selected);
        --btn-text-inactive:    var(--button-tertiary-text-brand-inactive);
      }

      /* Brand Ghost — no container; core purple 100 hover fill; selected adds a border. */
      .btn--brand.btn--ghost {
        --btn-bg:               var(--button-ghost-background-brand-rested);
        --btn-bg-hover:         var(--button-ghost-background-brand-hover);
        --btn-bg-active:        var(--button-ghost-background-brand-selected);
        --btn-bg-inactive:      var(--button-ghost-background-brand-inactive);
        --btn-border:           var(--button-ghost-border-brand-rested);
        --btn-border-hover:     var(--button-ghost-border-brand-hover);
        --btn-border-active:    var(--button-ghost-border-brand-selected);
        --btn-border-inactive:  var(--button-ghost-border-brand-inactive);
        --btn-text:             var(--button-ghost-text-brand-rested);
        --btn-text-hover:       var(--button-ghost-text-brand-hover);
        --btn-text-active:      var(--button-ghost-text-brand-selected);
        --btn-text-inactive:    var(--button-ghost-text-brand-inactive);
      }

      /* Inverse Primary — core purple 300 fill, white text; selected core purple 400 with a white border. */
      .btn--inverse.btn--primary {
        --btn-bg:               var(--button-primary-background-inverse-rested);
        --btn-bg-hover:         var(--button-primary-background-inverse-hover);
        --btn-bg-active:        var(--button-primary-background-inverse-selected);
        --btn-bg-inactive:      var(--button-primary-background-inverse-inactive);
        --btn-border:           var(--button-primary-border-inverse-rested);
        --btn-border-hover:     var(--button-primary-border-inverse-hover);
        --btn-border-active:    var(--button-primary-border-inverse-selected);
        --btn-border-inactive:  var(--button-primary-border-inverse-inactive);
        --btn-text:             var(--button-primary-text-inverse-rested);
        --btn-text-hover:       var(--button-primary-text-inverse-hover);
        --btn-text-active:      var(--button-primary-text-inverse-selected);
        --btn-text-inactive:    var(--button-primary-text-inverse-inactive);
      }

      /* Inverse Secondary — black fill, white text; hover / selected core purple 400 (selected adds a white border). */
      .btn--inverse.btn--secondary {
        --btn-bg:               var(--button-secondary-background-inverse-rested);
        --btn-bg-hover:         var(--button-secondary-background-inverse-hover);
        --btn-bg-active:        var(--button-secondary-background-inverse-selected);
        --btn-bg-inactive:      var(--button-secondary-background-inverse-inactive);
        --btn-border:           var(--button-secondary-border-inverse-rested);
        --btn-border-hover:     var(--button-secondary-border-inverse-hover);
        --btn-border-active:    var(--button-secondary-border-inverse-selected);
        --btn-border-inactive:  var(--button-secondary-border-inverse-inactive);
        --btn-text:             var(--button-secondary-text-inverse-rested);
        --btn-text-hover:       var(--button-secondary-text-inverse-hover);
        --btn-text-active:      var(--button-secondary-text-inverse-selected);
        --btn-text-inactive:    var(--button-secondary-text-inverse-inactive);
      }

      /* Inverse Tertiary — white outline, white text; hover / selected core purple 400. */
      .btn--inverse.btn--tertiary {
        --btn-bg:               var(--button-tertiary-background-inverse-rested);
        --btn-bg-hover:         var(--button-tertiary-background-inverse-hover);
        --btn-bg-active:        var(--button-tertiary-background-inverse-selected);
        --btn-bg-inactive:      var(--button-tertiary-background-inverse-inactive);
        --btn-border:           var(--button-tertiary-border-inverse-rested);
        --btn-border-hover:     var(--button-tertiary-border-inverse-hover);
        --btn-border-active:    var(--button-tertiary-border-inverse-selected);
        --btn-border-inactive:  var(--button-tertiary-border-inverse-inactive);
        --btn-text:             var(--button-tertiary-text-inverse-rested);
        --btn-text-hover:       var(--button-tertiary-text-inverse-hover);
        --btn-text-active:      var(--button-tertiary-text-inverse-selected);
        --btn-text-inactive:    var(--button-tertiary-text-inverse-inactive);
      }

      /* Inverse Ghost — no container, core purple 100 text; selected core purple 500 fill with a core purple 200 border. */
      .btn--inverse.btn--ghost {
        --btn-bg:               var(--button-ghost-background-inverse-rested);
        --btn-bg-hover:         var(--button-ghost-background-inverse-hover);
        --btn-bg-active:        var(--button-ghost-background-inverse-selected);
        --btn-bg-inactive:      var(--button-ghost-background-inverse-inactive);
        --btn-border:           var(--button-ghost-border-inverse-rested);
        --btn-border-hover:     var(--button-ghost-border-inverse-hover);
        --btn-border-active:    var(--button-ghost-border-inverse-selected);
        --btn-border-inactive:  var(--button-ghost-border-inverse-inactive);
        --btn-text:             var(--button-ghost-text-inverse-rested);
        --btn-text-hover:       var(--button-ghost-text-inverse-hover);
        --btn-text-active:      var(--button-ghost-text-inverse-selected);
        --btn-text-inactive:    var(--button-ghost-text-inverse-inactive);
      }

      /* Destructive Primary — critical 300 fill, white text; hover adds a critical border; selected critical 400. */
      .btn--destructive.btn--primary {
        --btn-bg:               var(--button-destructive-primary-background-rested);
        --btn-bg-hover:         var(--button-destructive-primary-background-hover);
        --btn-bg-active:        var(--button-destructive-primary-background-selected);
        --btn-bg-inactive:      var(--button-destructive-primary-background-inactive);
        --btn-border:           var(--button-destructive-primary-border-rested);
        --btn-border-hover:     var(--button-destructive-primary-border-hover);
        --btn-border-active:    var(--button-destructive-primary-border-selected);
        --btn-border-inactive:  var(--button-destructive-primary-border-inactive);
        --btn-text:             var(--button-destructive-primary-text-rested);
        --btn-text-hover:       var(--button-destructive-primary-text-hover);
        --btn-text-active:      var(--button-destructive-primary-text-selected);
        --btn-text-inactive:    var(--button-destructive-primary-text-inactive);
      }

      /* Destructive Secondary — critical outline and text (white text in dark); selected critical 400 fill. */
      .btn--destructive.btn--secondary {
        --btn-bg:               var(--button-destructive-secondary-background-rested);
        --btn-bg-hover:         var(--button-destructive-secondary-background-hover);
        --btn-bg-active:        var(--button-destructive-secondary-background-selected);
        --btn-bg-inactive:      var(--button-destructive-secondary-background-inactive);
        --btn-border:           var(--button-destructive-secondary-border-rested);
        --btn-border-hover:     var(--button-destructive-secondary-border-hover);
        --btn-border-active:    var(--button-destructive-secondary-border-selected);
        --btn-border-inactive:  var(--button-destructive-secondary-border-inactive);
        --btn-text:             var(--button-destructive-secondary-text-rested);
        --btn-text-hover:       var(--button-destructive-secondary-text-hover);
        --btn-text-active:      var(--button-destructive-secondary-text-selected);
        --btn-text-inactive:    var(--button-destructive-secondary-text-inactive);
      }

      /* Destructive Ghost — no container, critical text; selected critical 400 fill with white text. */
      .btn--destructive.btn--ghost {
        --btn-bg:               var(--button-destructive-ghost-background-rested);
        --btn-bg-hover:         var(--button-destructive-ghost-background-hover);
        --btn-bg-active:        var(--button-destructive-ghost-background-selected);
        --btn-bg-inactive:      var(--button-destructive-ghost-background-inactive);
        --btn-border:           var(--button-destructive-ghost-border-rested);
        --btn-border-hover:     var(--button-destructive-ghost-border-hover);
        --btn-border-active:    var(--button-destructive-ghost-border-selected);
        --btn-border-inactive:  var(--button-destructive-ghost-border-inactive);
        --btn-text:             var(--button-destructive-ghost-text-rested);
        --btn-text-hover:       var(--button-destructive-ghost-text-hover);
        --btn-text-active:      var(--button-destructive-ghost-text-selected);
        --btn-text-inactive:    var(--button-destructive-ghost-text-inactive);
      }
    `;
  }

  /** HTML-escapes text values to prevent injection via attributes. */
  _escape(str) {
    return String(str)
      .replace(/&/g,  '&amp;')
      .replace(/</g,  '&lt;')
      .replace(/>/g,  '&gt;')
      .replace(/"/g,  '&quot;');
  }
}

customElements.define('ads-button', AdsButton);
