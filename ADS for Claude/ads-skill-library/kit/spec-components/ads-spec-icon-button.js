/**
 * ADS Icon Button — <ads-icon-button>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * Native Custom Element implementing the ADS Icon Button spec.
 * A square, icon-only button variant — no visible text label.
 * Accessibility is maintained via a required aria-label attribute.
 *
 * No ES module imports or external dependencies. Load with a plain
 * <script src="ads-spec-icon-button.js"></script> tag. Works from the
 * file:// protocol used in this prototype environment.
 *
 * All --button-* and --button-icon-* CSS custom properties cascade
 * through the shadow boundary from spec-tokens.css. Px length
 * tokens are used directly — var(--X, Npx).
 *
 * Properties / Attributes:
 *   palette     {string}   "brand" | "inverse" | "destructive"
 *               Default: "brand"
 *               "neutral" is accepted for API compatibility but maps to "brand"
 *               (no separate neutral palette — brand secondary fills that role).
 *
 *   variant     {string}   "primary" | "secondary" | "tertiary" | "ghost"
 *               Default: "primary"
 *               Destructive supports "primary", "secondary" and "ghost" —
 *               "tertiary" falls back to "primary" (no tertiary destructive style).
 *
 *   size        {string}   "sm" | "md" | "lg"
 *               Default: "md"
 *               sm = 32×32px  |  md = 48×48px  |  lg = 64×64px
 *
 *   aria-label  {string}   Accessible name. Required — icon buttons have no
 *               visible text. Fallback: "icon button". Always set explicitly.
 *
 *   disabled    {boolean}  Sets the native disabled attribute.
 *
 *   type        {string}   "button" | "submit" | "reset". Default: "button"
 *
 * Slots:
 *   icon         The SVG icon content (rested state). Automatically sized to
 *                match the active size tier — the same icon scale as ads-button:
 *                SM 16×16px · MD 20×20px · LG 24×24px.
 *                Set aria-hidden="true" on the SVG — the aria-label carries the meaning.
 *
 *   icon-filled  Optional. The filled/solid version of the same icon. When provided,
 *                this slot replaces the "icon" slot on hover and active states.
 *                ADS icon guideline: if the rested icon is outlined, provide the filled
 *                equivalent here — the component swaps automatically on interaction.
 *                If no filled variant exists, omit this slot and the outlined icon
 *                remains in all states.
 *
 * CSS Parts:
 *   base   The inner <button>. Target with ads-icon-button::part(base) { }.
 *
 * Shadow DOM structure:
 *   <button class="btn btn-icon btn--{palette} [btn--{variant}] btn--{size}"
 *           part="base" type="{type}" [disabled] aria-label="{aria-label}">
 *     <slot name="icon"        class="btn-icon__slot btn-icon__slot--{size}"></slot>
 *     <slot name="icon-filled" class="btn-icon__slot btn-icon__slot--{size}"></slot>
 *   </button>
 *
 * Usage:
 *   <script src="ads-spec-icon-button.js"></script>
 *
 *   <!-- Brand primary (default) -->
 *   <ads-icon-button aria-label="Add item">
 *     <svg slot="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none">
 *       <path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
 *     </svg>
 *   </ads-icon-button>
 *
 *   <!-- Inverse ghost — for use on dark or branded surfaces -->
 *   <ads-icon-button palette="inverse" variant="ghost" aria-label="Settings">
 *     <svg slot="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none">
 *       <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2"/>
 *       <path d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2"
 *             stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
 *     </svg>
 *   </ads-icon-button>
 *
 *   <!-- Large size -->
 *   <ads-icon-button size="lg" aria-label="Close panel">
 *     <svg slot="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none">
 *       <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
 *     </svg>
 *   </ads-icon-button>
 *
 *   <!-- Brand tertiary — outlined brand, transparent background -->
 *   <ads-icon-button variant="tertiary" aria-label="Edit">
 *     <svg slot="icon" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
 *       <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
 *     </svg>
 *   </ads-icon-button>
 *
 *   <!-- Outlined → filled icon swap: bookmark outline at rest, filled on hover/active -->
 *   <ads-icon-button aria-label="Save bookmark">
 *     <svg slot="icon"        width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
 *       <path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2zm0 15l-5-2.18L7 18V5h10v13z"/>
 *     </svg>
 *     <svg slot="icon-filled" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
 *       <path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2z"/>
 *     </svg>
 *   </ads-icon-button>
 *
 *   <!-- Disabled state -->
 *   <ads-icon-button disabled aria-label="Delete (unavailable)">
 *     <svg slot="icon" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
 *       <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
 *     </svg>
 *   </ads-icon-button>
 */

class AdsIconButton extends HTMLElement {

  // ─── Observed attributes ──────────────────────────────────────────────────

  static get observedAttributes() {
    return ['palette', 'variant', 'size', 'aria-label', 'disabled', 'type'];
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

  // Neutral maps to brand — no separate neutral palette in the shipped icon button spec.
  get _safePalette() {
    return this.palette === 'neutral' ? 'brand' : this.palette;
  }

  get variant() {
    const v = this.getAttribute('variant');
    return ['primary', 'secondary', 'tertiary', 'ghost'].includes(v) ? v : 'primary';
  }

  // Destructive supports primary, secondary and ghost. Tertiary falls back to
  // primary — no tertiary destructive token exists in the spec.
  get _safeVariant() {
    if (this._safePalette === 'destructive' && this.variant === 'tertiary') {
      return 'primary';
    }
    return this.variant;
  }

  get size() {
    const v = this.getAttribute('size');
    return ['sm', 'md', 'lg'].includes(v) ? v : 'md';
  }

  get ariaLabel() {
    // Fallback guarantees screen readers always receive a useful label even when
    // the attribute is accidentally omitted — but it should always be set explicitly.
    return this.getAttribute('aria-label') || 'icon button';
  }

  get type() {
    const v = this.getAttribute('type');
    return ['button', 'submit', 'reset'].includes(v) ? v : 'button';
  }

  // Boolean attribute — also exposed as a JS property for external code:
  //   btn.disabled = true / false
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(val) { val ? this.setAttribute('disabled', '') : this.removeAttribute('disabled'); }

  // ─── Lifecycle ────────────────────────────────────────────────────────────

  connectedCallback() { this._render(); }

  attributeChangedCallback() {
    // Re-render on any attribute change. Unlike ads-button, there is no loading
    // state transition to manage, so all changes rebuild immediately.
    if (this.isConnected) this._render();
  }

  // ─── Rendering ───────────────────────────────────────────────────────────

  _render() {
    this.shadowRoot.innerHTML = '<style>' + this._css() + '</style>' + this._html();
    this._initFilledIcon();
  }

  // Watches the icon-filled slot. If the consumer provides a filled icon, adds
  // 'has-filled-icon' to the inner button so the CSS swap rules activate on hover/active.
  // Without this class the slot is hidden at all times — no swap occurs.
  _initFilledIcon() {
    const filledSlot = this.shadowRoot.querySelector('slot[name="icon-filled"]');
    if (!filledSlot) return;
    const btn = this.shadowRoot.querySelector('.btn');
    const update = () => {
      btn.classList.toggle('has-filled-icon', filledSlot.assignedElements().length > 0);
    };
    filledSlot.addEventListener('slotchange', update);
    update(); // assignedElements() is populated synchronously after innerHTML is set
  }

  _html() {
    // _safePalette maps neutral → brand; _safeVariant maps destructive+tertiary → primary.
    const classes = ['btn', 'btn-icon', 'btn--' + this._safePalette, 'btn--' + this._safeVariant, 'btn--' + this.size]
      .join(' ');
    const sz = this._escape(this.size);

    return `
      <button
        class="${classes}"
        part="base"
        type="${this._escape(this.type)}"
        ${this.disabled ? 'disabled' : ''}
        aria-label="${this._escape(this.ariaLabel)}"
      >
        <slot name="icon"        class="btn-icon__slot btn-icon__slot--${sz}"></slot>
        <slot name="icon-filled" class="btn-icon__slot btn-icon__slot--${sz}"></slot>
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
         Defines CSS cascade variables with neutral fallback defaults.
         Each .btn--{palette}.btn--{variant} block below overrides only the
         variables it needs. State rules (hover, active, disabled) are written
         here once — they read from the variables, not from per-variant rules. */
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

        /* Structural layout — center the single icon */
        display:         inline-flex;
        align-items:     center;
        justify-content: center;
        box-sizing:      border-box;

        /* Default sizing: md tier square (overridden by .btn-icon.btn--{size} rules below).
           Defined here so :host always has a usable size even before the size class resolves. */
        width:   var(--button-icon-width-md, 40px);
        height:  var(--button-icon-height-md, 40px);
        padding: var(--button-icon-padding-vertical, 4px)
                 var(--button-icon-padding-horizontal, 4px);

        /* Border — always solid 1px, ADS square corners */
        border-style:  solid;
        border-width:  var(--button-general-border-width, 1px);
        border-radius: var(--button-general-corners, 0px);

        /* Applied token colours — read from cascade variables */
        background-color: var(--btn-bg);
        border-color:     var(--btn-border);
        color:            var(--btn-text);

        /* Transitions */
        transition:
          background-color var(--duration-fast, 150ms) var(--easing-standard, ease),
          border-color     var(--duration-fast, 150ms) var(--easing-standard, ease),
          color            var(--duration-fast, 150ms) var(--easing-standard, ease);

        cursor:             pointer;
        -webkit-appearance: none;
        appearance:         none;
      }

      /* Hover */
      .btn:hover:not(:disabled) {
        background-color: var(--btn-bg-hover);
        border-color:     var(--btn-border-hover);
        color:            var(--btn-text-hover);
      }

      /* Active / pressed */
      .btn:active:not(:disabled) {
        background-color: var(--btn-bg-active);
        border-color:     var(--btn-border-active);
        color:            var(--btn-text-active);
      }

      /* Disabled */
      .btn:disabled {
        background-color: var(--btn-bg-inactive);
        border-color:     var(--btn-border-inactive);
        color:            var(--btn-text-inactive);
        cursor:           not-allowed;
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

      /* ── Square sizes ────────────────────────────────────────────────────────
         All --button-icon-* tokens are px lengths — multiply by 1px.
         Width === height (square). Padding is 4px on all sides across all tiers. */
      .btn-icon.btn--sm {
        width:   var(--button-icon-width-sm, 32px);
        height:  var(--button-icon-height-sm, 32px);
        padding: var(--button-icon-padding-vertical, 4px)
                 var(--button-icon-padding-horizontal, 4px);
      }
      .btn-icon.btn--md {
        width:   var(--button-icon-width-md, 40px);
        height:  var(--button-icon-height-md, 40px);
        padding: var(--button-icon-padding-vertical, 4px)
                 var(--button-icon-padding-horizontal, 4px);
      }
      .btn-icon.btn--lg {
        width:   var(--button-icon-width-lg, 52px);
        height:  var(--button-icon-height-lg, 52px);
        padding: var(--button-icon-padding-vertical, 4px)
                 var(--button-icon-padding-horizontal, 4px);
      }

      /* ── Icon slot sizing ────────────────────────────────────────────────────
         The <slot> element is a flex container that constrains the projected SVG
         to the correct icon tier dimensions, independent of what the author passes.
         Matches ads-button's icon scale (one step below the button size on the
         ADS icon scale): SM → XS icon (16px) · MD → SM icon (20px) · LG → MD icon
         (24px), via --button-general-icon-width/height-{size}.
         ::slotted(svg) makes the icon fill the slot box exactly. */
      .btn-icon__slot {
        display:         flex;
        align-items:     center;
        justify-content: center;
        flex-shrink:     0;
      }
      .btn-icon__slot--sm {
        width:  var(--button-general-icon-width-sm, 16px);
        height: var(--button-general-icon-height-sm, 16px);
      }
      .btn-icon__slot--md {
        width:  var(--button-general-icon-width-md, 20px);
        height: var(--button-general-icon-height-md, 20px);
      }
      .btn-icon__slot--lg {
        width:  var(--button-general-icon-width-lg, 24px);
        height: var(--button-general-icon-height-lg, 24px);
      }
      /* Force slotted SVG to fill the slot container exactly */
      ::slotted(svg) {
        display:     block;
        width:       100%;
        height:      100%;
        flex-shrink: 0;
      }

      /* ── Outlined → Filled icon swap ─────────────────────────────────────────
         icon-filled slot is always hidden at rest. When _initFilledIcon() detects
         a filled icon in the slot, it adds 'has-filled-icon' to the button, enabling
         the swap: outlined shows at rest, filled replaces it on hover and active. */
      slot[name="icon-filled"] { display: none; }

      .has-filled-icon:hover:not(:disabled) slot[name="icon"]        { display: none; }
      .has-filled-icon:hover:not(:disabled) slot[name="icon-filled"]  { display: flex; align-items: center; justify-content: center; }
      .has-filled-icon:active:not(:disabled) slot[name="icon"]        { display: none; }
      .has-filled-icon:active:not(:disabled) slot[name="icon-filled"] { display: flex; align-items: center; justify-content: center; }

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
        --btn-border-hover:     var(--button-icon-primary-border-brand-hover);
        --btn-border-active:    var(--button-primary-border-brand-selected);
        --btn-border-inactive:  var(--button-primary-border-brand-inactive);
        --btn-text:             var(--button-primary-text-brand-rested);
        --btn-text-hover:       var(--button-primary-text-brand-hover);
        --btn-text-active:      var(--button-primary-text-brand-selected);
        --btn-text-inactive:    var(--button-primary-text-brand-inactive);
      }

      /* Brand Secondary — black fill, white text (neutral 100 fill, black text in dark mode); selected core purple 400. */
      .btn--brand.btn--secondary {
        --btn-bg:               var(--button-secondary-background-brand-rested);
        --btn-bg-hover:         var(--button-secondary-background-brand-hover);
        --btn-bg-active:        var(--button-secondary-background-brand-selected);
        --btn-bg-inactive:      var(--button-secondary-background-brand-inactive);
        --btn-border:           var(--button-secondary-border-brand-rested);
        --btn-border-hover:     var(--button-icon-secondary-border-brand-hover);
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
        --btn-border-hover:     var(--button-icon-primary-border-inverse-hover);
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
        --btn-border-hover:     var(--button-icon-secondary-border-inverse-hover);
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
        --btn-border-hover:     var(--button-icon-primary-border-destructive-hover);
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
        --btn-border-hover:     var(--button-icon-secondary-border-destructive-hover);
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

customElements.define('ads-icon-button', AdsIconButton);
