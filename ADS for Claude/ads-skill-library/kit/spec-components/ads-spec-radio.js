/**
 * ADS Radio — <ads-radio>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 * ADS Radio Group — <ads-radio-group>
 *
 * Two cooperating native Custom Elements:
 *   ads-radio       — a single radio button with label, size, and state variants.
 *   ads-radio-group — a fieldset wrapper supplying group label, hint text, and
 *                     error text for a set of ads-radio buttons.
 *
 * Both use Shadow DOM and load with a plain <script src="ads-spec-radio.js"> tag.
 * No ES module imports; no external dependencies; works from file://.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * <ads-radio> Attributes
 * ─────────────────────────────────────────────────────────────────────────────
 *   label        {string}  — visible label text; required for accessibility
 *   size         {string}  — "sm" | "md" (default) | "lg"
 *   checked      {boolean} — presence = initially checked
 *   disabled     {boolean} — presence = non-interactive
 *   critical     {boolean} — presence = validation-error state (red ring)
 *   helper-text  {string}  — hint beneath the label: UI Text XS, --form-selector-helper-text,
 *                            Global/Gap/2XS below the label; the ring then aligns to the top.
 *                            Figma: Helper boolean + _Base/HelperText (same as Checkbox).
 *   hide-label   {boolean} — presence = visually hides label (still accessible)
 *   name         {string}  — forwarded to the native <input name>
 *   value        {string}  — forwarded to the native <input value>
 *   radio-id     {string}  — id applied to the inner <input>; auto-generated if omitted
 *   data-theme   {string}  — "dark" on the host element applies dark-mode tokens
 *
 * <ads-radio> Methods
 *   select()   — marks this radio as checked; fires ads-radio-change
 *   deselect() — marks this radio as unchecked (use only programmatically)
 *
 * <ads-radio> Events (bubble + composed)
 *   ads-radio-change — fired on user interaction or select() call
 *                      detail: { checked: boolean, value: string }
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * <ads-radio-group> Attributes
 * ─────────────────────────────────────────────────────────────────────────────
 *   label            {string}  — group label text (renders as <legend>)
 *   label-appendix   {string}  — supplementary text after the label (e.g. "(Optional)")
 *   hint-text        {string}  — helper copy beneath the group
 *   error-text       {string}  — validation error message beneath the group
 *   required         {boolean} — adds a * required indicator to the label
 *   orientation      {string}  — "vertical" (default) | "wrap" (horizontal wrap)
 *   size             {string}  — "sm" | "md" (default) | "lg". Figma Radio Group Size=.
 *                                Sets the same size on every child <ads-radio> and sizes
 *                                the group label like <ads-input-label size="…">.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * Usage
 * ─────────────────────────────────────────────────────────────────────────────
 *   <link rel="stylesheet" href="spec-tokens.css" />
 *   <script src="ads-spec-radio.js"></script>
 *
 *   <!-- Standalone radio -->
 *   <ads-radio label="Option A" name="choice" value="a"></ads-radio>
 *
 *   <!-- Grouped radios -->
 *   <ads-radio-group label="Select a choice" required hint-text="Pick one">
 *     <ads-radio label="Option A" name="choice" value="a" checked></ads-radio>
 *     <ads-radio label="Option B" name="choice" value="b"></ads-radio>
 *     <ads-radio label="Option C" name="choice" value="c" disabled></ads-radio>
 *   </ads-radio-group>
 *
 *   <!-- Listen for selection changes -->
 *   <ads-radio-group id="grp" label="Preference" ...>...</ads-radio-group>
 *   <script>
 *     document.getElementById('grp').addEventListener('ads-radio-change', e => {
 *       console.log('selected value:', e.detail.value);
 *     });
 *   </script>
 *
 *   <!-- Dark mode — set data-theme="dark" on any ancestor -->
 *   <div data-theme="dark">
 *     <ads-radio-group ...>...</ads-radio-group>
 *   </div>
 */

// ══════════════════════════════════════════════════════════════════════════════
// ADS RADIO — single radio button
// ══════════════════════════════════════════════════════════════════════════════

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


class AdsRadio extends HTMLElement {

  // ─── Observed attributes ───────────────────────────────────────────────────

  static get observedAttributes() {
    return [
      'label', 'size', 'checked', 'disabled', 'critical',
      'helper-text', 'hide-label', 'name', 'value', 'radio-id',
    ];
  }

  disconnectedCallback() { if (window.adsTheme) window.adsTheme.unwatch(this); }

  connectedCallback() {
    if (window.adsTheme) window.adsTheme.watch(this);
    if (!this.shadowRoot) {
      this.attachShadow({ mode: 'open' });
    }
    this._buildShadow();
  }

  attributeChangedCallback() {
    if (this.shadowRoot) this._buildShadow();
  }

  // ─── Shadow DOM construction ───────────────────────────────────────────────

  _buildShadow() {
    const label      = this.getAttribute('label') || '';
    const size       = this.getAttribute('size') || 'md';
    const isChecked  = this.hasAttribute('checked');
    const isDisabled = this.hasAttribute('disabled');
    const isCritical = this.hasAttribute('critical');
    const helperText = this.getAttribute('helper-text') || '';
    const hideLabel  = this.hasAttribute('hide-label');
    const name       = this.getAttribute('name') || '';
    const value      = this.getAttribute('value') || '';

    // Generate a stable unique ID if none provided — needed for <label> for=
    const radioId = this.getAttribute('radio-id')
      || (this._uid ? this._uid : (this._uid = `ads-radio-${Math.random().toString(36).slice(2, 7)}`));

    const wrapperClasses = [
      'radio',
      `radio--${size}`,
      isCritical ? 'radio--critical' : '',
    ].filter(Boolean).join(' ');

    this.shadowRoot.innerHTML = `
      <style>
        /* ── Host ─────────────────────────────────────────────────────────── */
        :host {
          display: inline-block;
        }

        /* ── Wrapper (<label>) ────────────────────────────────────────────── */
        /* Same gap model as ads-checkbox (Figma): Global/Gap/2XS (4px) to the
           label for SM and MD, Global/Gap/1XS (8px) for LG. The ring aligns to
           the top; the text column (below) is at least as tall as the ring, so
           a label on its own stays centred and, with helper text, the label
           sits at the top beside it.                                         */
        .radio {
          display: inline-flex;
          align-items: flex-start;
          gap: var(--global-gap-2xs, 4px);
          cursor: pointer;
          user-select: none;
        }
        .radio--lg { gap: var(--global-gap-1xs, 8px); }

        /* Disabled wrapper: suppress pointer events on everything */
        .radio:has(.radio__input:disabled) {
          cursor: not-allowed;
          pointer-events: none;
        }

        /* ── Control column (overlaid native input + visual ring) ─────────── */
        .radio__control {
          position: relative;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        /* The real input is invisible but occupies the same space.
           Its :checked / :disabled pseudo-classes drive all visual states. */
        .radio__input {
          position: absolute;
          inset: 0;
          opacity: 0;
          margin: 0;
          cursor: pointer;
          z-index: 1;
        }

        .radio__input:disabled {
          cursor: not-allowed;
        }

        /* ── Visual ring (the circular selector) ──────────────────────────── */
        /* ── Radio icon — the Material "radio_button" glyph ─────────────────
           An inline 24-unit SVG: the radio_button_unchecked ring plus the
           r=5 centre dot of radio_button_checked, so it draws the same icon
           as Figma's Material/Radio. The ring and dot take currentColor and
           fill from the state rules below. Size: Form/Selector/Control
           (20 / 24 / 32px), centred in the 24 / 32 / 40px touch area.      */
        .radio__selector {
          position: relative;
          display: block;
          border-radius: 50%;            /* shapes the focus ring */
          color: var(--form-selector-color-unselected-rested, #555555);
          transition: color var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1));
        }
        .radio__ring { fill: currentColor; }

        /* ── Size variants: touch area (control) vs visible icon (selector) ── */
        .radio--sm .radio__control { width: var(--form-selector-width-sm, 24px); height: var(--form-selector-height-sm, 24px); }
        .radio--md .radio__control { width: var(--form-selector-width-md, 32px); height: var(--form-selector-height-md, 32px); }
        .radio--lg .radio__control { width: var(--form-selector-width-lg, 40px); height: var(--form-selector-height-lg, 40px); }
        .radio--sm .radio__selector { width: var(--form-selector-control-sm, 20px); height: var(--form-selector-control-sm, 20px); }
        .radio--md .radio__selector { width: var(--form-selector-control-md, 24px); height: var(--form-selector-control-md, 24px); }
        .radio--lg .radio__selector { width: var(--form-selector-control-lg, 32px); height: var(--form-selector-control-lg, 32px); }

        /* ── Inner dot — animates in from centre when :checked ───────────────
           The glyph's r=5 circle. scale(0) collapses it to the centre; the
           @keyframes animation opens it with a spring on selection, and the
           transition handles the fast exit on deselect.                     */
        @keyframes ads-radio-dot-in {
          from { transform: scale(0); }
          to   { transform: scale(1); }
        }

        .radio__dot {
          fill: var(--form-selector-color-selected-rested, #7500C0);
          transform-box: fill-box;
          transform-origin: center;
          transform: scale(0);
          transition: transform var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1)), fill var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1));
        }

        /* ── State: hover / focus-visible (unchecked) ─────────────────────── */
        .radio__input:not(:disabled):hover ~ .radio__selector,
        .radio__input:not(:disabled):focus-visible ~ .radio__selector {
          color: var(--form-selector-color-unselected-hover, #A100FF);
        }

        /* Focus ring — two-layer shadow to provide a white gap around the ring */
        .radio__input:focus-visible ~ .radio__selector {
          box-shadow:
            var(--focusblock-glow, 0 0 1px 2px rgba(161, 0, 255, 0.25)),
            0 0 0 var(--focusblock-outline-inner-border, 2px) var(--focusblock-outline-inner-color, #FFFFFF),
            0 0 0 var(--focusblock-outline-outer-spread, 4px) var(--focusblock-outline-outer-color-brand, #A100FF);
        }

        /* ── State: checked ───────────────────────────────────────────────── */
        .radio__input:checked ~ .radio__selector {
          color: var(--form-selector-color-selected-rested, #A100FF);
        }

        /* ADS MD motion (--motion-medium-duration = 300ms) + spring easing.
           cubic-bezier(0.34, 1.2, 0.64, 1) overshoots to ~1.2× before
           settling at 1× — a subtle bounce that signals the selection landed.
           'forwards' fill keeps the dot at scale(1) after the animation ends. */
        .radio__input:checked ~ .radio__selector .radio__dot {
          animation: ads-radio-dot-in calc(var(--motion-medium-duration, 300) * 1ms)
                     cubic-bezier(0.34, 1.2, 0.64, 1) forwards;
        }

        /* ── State: checked hover ─────────────────────────────────────────── */
        .radio__input:checked:not(:disabled):hover ~ .radio__selector,
        .radio__input:checked:not(:disabled):focus-visible ~ .radio__selector {
          color: var(--form-selector-color-selected-hover, #7500BE);
        }

        .radio__input:checked:not(:disabled):hover ~ .radio__selector .radio__dot,
        .radio__input:checked:not(:disabled):focus-visible ~ .radio__selector .radio__dot {
          fill: var(--form-selector-color-selected-hover, #7500BE);
        }

        /* ── State: disabled unchecked ────────────────────────────────────── */
        .radio__input:disabled ~ .radio__selector {
          color: var(--form-selector-color-unselected-inactive, #CFCFCF);
        }

        /* ── State: disabled checked ──────────────────────────────────────── */
        .radio__input:checked:disabled ~ .radio__selector {
          color: var(--form-selector-color-selected-inactive, #CFCFCF);
        }

        .radio__input:checked:disabled ~ .radio__selector .radio__dot {
          /* Disabled: skip animation, show dot at full scale immediately */
          animation: none;
          transform: scale(1);
          fill: var(--form-selector-color-selected-inactive, #CFCFCF);
        }

        /* ── State: critical (border highlight for validation error) ──────── */
        /* Applied on unchecked + non-disabled. Once the user selects an option
           the critical state resolves and the group's error-text can be cleared. */
        .radio--critical .radio__input:not(:checked):not(:disabled) ~ .radio__selector {
          color: var(--form-selector-color-unselected-critical, #E02020);
        }

        .radio--critical .radio__input:not(:checked):not(:disabled):hover ~ .radio__selector,
        .radio--critical .radio__input:not(:checked):not(:disabled):focus-visible ~ .radio__selector {
          color: var(--form-selector-color-unselected-critical-hover, #B50000);
        }

        /* ── State: critical selected — red ring and dot (Figma Selected Critical) */
        .radio--critical .radio__input:checked:not(:disabled) ~ .radio__selector {
          color: var(--form-selector-color-selected-critical, #D60D0D);
        }
        .radio--critical .radio__input:checked:not(:disabled) ~ .radio__selector .radio__dot {
          fill: var(--form-selector-color-selected-critical, #D60D0D);
        }

        /* ── Label column — label, then helper text Global/Gap/2XS below ──
           min-height = ring height + centred content (Figma "Text" frame).  */
        .radio__text {
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: var(--global-gap-2xs, 4px);
        }
        .radio--sm .radio__text { min-height: var(--form-selector-height-sm, 24px); }
        .radio--md .radio__text { min-height: var(--form-selector-height-md, 32px); }
        .radio--lg .radio__text { min-height: var(--form-selector-height-lg, 40px); }

        /* Visually hidden but still accessible to screen readers */
        .radio__text--hidden {
          position: absolute;
          width: 1px;
          height: 1px;
          margin: -1px;
          overflow: hidden;
          clip: rect(0 0 0 0);
          white-space: nowrap;
        }

        .radio__label {
          font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
          font-weight: var(--font-weight-regular, 400);
          color: var(--form-selector-text, #000000);
          cursor: pointer;
        }

        /* Per-size label font using UI Text tokens (px lengths) */
        .radio--sm .radio__label {
          font-size: var(--typeramp-uitext-sm-font-size, 14px);
          line-height: var(--typeramp-uitext-sm-line-height, 16px);
          letter-spacing: var(--typeramp-uitext-sm-letter-spacing, 0px);
        }

        .radio--md .radio__label {
          font-size: var(--typeramp-uitext-md-font-size, 16px);
          line-height: var(--typeramp-uitext-md-line-height, 24px);
          letter-spacing: var(--typeramp-uitext-md-letter-spacing, -0.16px);
        }

        .radio--lg .radio__label {
          font-size: var(--typeramp-uitext-lg-font-size, 18px);
          line-height: var(--typeramp-uitext-lg-line-height, 22px);
          letter-spacing: var(--typeramp-uitext-lg-letter-spacing, -0.18px);
        }

        /* Dim label text when input is disabled */
        .radio:has(.radio__input:disabled) .radio__label {
          color: var(--color-neutral-400, #808080);
          cursor: not-allowed;
        }

        /* Helper text — UI Text XS (Figma _Base/HelperText), same as ads-checkbox. */
        .radio__helper {
          font-family:    var(--font-brand, 'Graphik', Arial, sans-serif);
          font-weight:    var(--font-weight-regular, 400);
          font-size:      var(--typeramp-uitext-xs-font-size, 12px);
          line-height:    var(--typeramp-uitext-xs-line-height, 16px);
          letter-spacing: var(--typeramp-uitext-xs-letter-spacing, 0px);
          color:          var(--form-selector-helper-text, #555555);
        }

        /* ── Dark mode ────────────────────────────────────────────────────── */
        /* :host-context reads a data-theme="dark" on any ancestor element.
           The form-selector tokens already have dark-mode overrides in
           spec-tokens.css, so those resolve automatically via the cascade.
           Only the label colour (--form-selector-text) needs a direct
           white-overwrite since it doesn't change via a dark-mode token. */
        :host([data-ads-theme="dark"]) .radio__label {
          color: var(--form-selector-text, #ffffff);
        }

        /* ── Inverse mode ─────────────────────────────────────────────────── */
        /* Triggered by data-mode="inverse" on any ancestor — used when radios
           are placed on a brand gradient or dark surface. Ring, dot, and label
           all shift to white; disabled states use semi-transparent white. */

        /* Label and helper text → white / dimmed white */
        :host-context([data-mode="inverse"]) .radio__label {
          color: #ffffff;
        }
        :host-context([data-mode="inverse"]) .radio__helper {
          color: rgba(255, 255, 255, 0.65);
        }

        /* Disabled label → dimmed */
        :host-context([data-mode="inverse"]) .radio:has(.radio__input:disabled) .radio__label {
          color: rgba(255, 255, 255, 0.4);
        }

        /* Ring rested → 80% white so it reads as a circle without being harsh */
        :host-context([data-mode="inverse"]) .radio__selector {
          color: rgba(255, 255, 255, 0.8);
        }

        /* Ring hover / focus → full white */
        :host-context([data-mode="inverse"]) .radio__input:not(:disabled):hover ~ .radio__selector,
        :host-context([data-mode="inverse"]) .radio__input:not(:disabled):focus-visible ~ .radio__selector {
          color: #ffffff;
        }

        /* Ring checked → white */
        :host-context([data-mode="inverse"]) .radio__input:checked ~ .radio__selector {
          color: #ffffff;
        }

        /* Dot checked → white */
        :host-context([data-mode="inverse"]) .radio__input:checked ~ .radio__selector .radio__dot {
          fill: #ffffff;
        }

        /* Ring + dot checked hover → slightly dimmed white */
        :host-context([data-mode="inverse"]) .radio__input:checked:not(:disabled):hover ~ .radio__selector,
        :host-context([data-mode="inverse"]) .radio__input:checked:not(:disabled):focus-visible ~ .radio__selector {
          color: rgba(255, 255, 255, 0.85);
        }
        :host-context([data-mode="inverse"]) .radio__input:checked:not(:disabled):hover ~ .radio__selector .radio__dot,
        :host-context([data-mode="inverse"]) .radio__input:checked:not(:disabled):focus-visible ~ .radio__selector .radio__dot {
          fill: rgba(255, 255, 255, 0.85);
        }

        /* Ring disabled → 35% white (clearly inactive but still visible) */
        :host-context([data-mode="inverse"]) .radio__input:disabled ~ .radio__selector,
        :host-context([data-mode="inverse"]) .radio__input:checked:disabled ~ .radio__selector {
          color: rgba(255, 255, 255, 0.35);
        }

        /* Dot disabled → 35% white; skip animation, show immediately */
        :host-context([data-mode="inverse"]) .radio__input:checked:disabled ~ .radio__selector .radio__dot {
          animation: none;
          transform: scale(1);
          fill: rgba(255, 255, 255, 0.35);
        }

        /* Focus ring → white on inverse surface */
        :host-context([data-mode="inverse"]) .radio__input:focus-visible ~ .radio__selector {
          box-shadow:
            0 0 0 var(--focusblock-outline-inner-border, 2px) var(--focusblock-outline-inner-color, #FFFFFF),
            0 0 0 var(--focusblock-outline-outer-spread, 4px) rgba(255, 255, 255, 0.9);
        }
      </style>

      <label class="${wrapperClasses}">
        <div class="radio__control">
          <input
            type="radio"
            class="radio__input"
            id="${radioId}"
            ${name     ? `name="${name}"`     : ''}
            ${value    ? `value="${value}"`   : ''}
            ${isChecked  ? 'checked'  : ''}
            ${isDisabled ? 'disabled' : ''}
            aria-label="${label}"
          />
          <!-- Material radio_button glyph: unchecked ring + checked centre dot -->
          <svg class="radio__selector" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path class="radio__ring" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8z"/>
            <circle class="radio__dot" cx="12" cy="12" r="5"/>
          </svg>
        </div>

        <div class="radio__text${hideLabel ? ' radio__text--hidden' : ''}">
          <span class="radio__label">${label}</span>
          ${helperText ? `<span class="radio__helper">${helperText}</span>` : ''}
        </div>
      </label>
    `;

    // Emit ads-radio-change when user interacts with the input
    const input = this.shadowRoot.querySelector('.radio__input');
    input.addEventListener('change', () => {
      this.dispatchEvent(new CustomEvent('ads-radio-change', {
        bubbles:  true,
        composed: true,
        detail: {
          checked: input.checked,
          value:   input.value,
        },
      }));
    });
  }

  // ── Public API ─────────────────────────────────────────────────────────────

  select() {
    const input = this.shadowRoot?.querySelector('.radio__input');
    if (!input || input.disabled || input.checked) return;
    input.checked = true;
    this.dispatchEvent(new CustomEvent('ads-radio-change', {
      bubbles:  true,
      composed: true,
      detail: { checked: true, value: input.value },
    }));
  }

  deselect() {
    const input = this.shadowRoot?.querySelector('.radio__input');
    if (!input || input.disabled) return;
    input.checked = false;
  }
}

customElements.define('ads-radio', AdsRadio);


// ══════════════════════════════════════════════════════════════════════════════
// ADS RADIO GROUP — fieldset wrapper for a set of ads-radio buttons
// ══════════════════════════════════════════════════════════════════════════════

class AdsRadioGroup extends HTMLElement {

  // ─── Observed attributes ───────────────────────────────────────────────────

  static get observedAttributes() {
    return [
      'label', 'label-appendix', 'hint-text',
      'error-text', 'required', 'orientation', 'size',
    ];
  }

  disconnectedCallback() { if (window.adsTheme) window.adsTheme.unwatch(this); }

  /** Group size: "sm" | "md" (default) | "lg". */
  get _size() {
    const s = this.getAttribute('size');
    return s === 'sm' || s === 'lg' ? s : 'md';
  }

  connectedCallback() {
    if (window.adsTheme) window.adsTheme.watch(this);
    if (!this.shadowRoot) {
      this.attachShadow({ mode: 'open' });
    }
    this._buildShadow();
  }

  attributeChangedCallback() {
    if (this.shadowRoot) this._buildShadow();
  }

  // A sized group holds radios of that size (Figma: LG group = all LG radios).
  // Only applies when the group has a size attribute, so existing groups keep
  // whatever size their radios set themselves.
  _syncChildSizes() {
    if (!this.hasAttribute('size')) return;
    this.querySelectorAll(':scope > ads-radio').forEach(r => {
      if (r.getAttribute('size') !== this._size) r.setAttribute('size', this._size);
    });
  }

  // ─── Shadow DOM construction ───────────────────────────────────────────────

  _buildShadow() {
    const label         = this.getAttribute('label') || '';
    const labelAppendix = this.getAttribute('label-appendix') || '';
    const hintText      = this.getAttribute('hint-text') || '';
    const errorText     = this.getAttribute('error-text') || '';
    const isRequired    = this.hasAttribute('required');
    // orientation: "vertical" stacks items; "wrap" lays them out horizontally
    const orientation   = this.getAttribute('orientation') || 'vertical';

    this.shadowRoot.innerHTML = `
      <style>
        /* ── Host ─────────────────────────────────────────────────────────── */
        :host {
          display: block;
        }

        /* ── Fieldset — removes default browser chrome ────────────────────── */
        .rg {
          border: none;
          margin: 0;
          padding: 0;
        }

        /* ── Legend (group label) ─────────────────────────────────────────────
           Same typography as <ads-input-label> at the group's size, matching
           the Input Label instance in Figma: SM and MD use the 14px label
           tokens, LG the 16px ones. Gap to the first radio: Form/Label/Gap/SM. */
        .rg__legend {
          font-family:    var(--font-brand, 'Graphik', Arial, sans-serif);
          font-size:      var(--form-label-text-sm-font-size, 14px);
          line-height:    var(--form-label-text-sm-line-height, 20px);
          letter-spacing: var(--form-label-text-sm-letter-spacing, -0.16px);
          font-weight:    var(--form-label-text-font-weight, 400);
          color: var(--form-label-text-color-primary, #000000);
          margin-bottom: var(--global-gap-1xs, 8px);
          padding: 0;
          display: flex;
          align-items: baseline;
          gap: 4px;
          flex-wrap: wrap;
        }

        .rg--lg .rg__legend {
          font-size:      var(--form-label-text-lg-font-size, 16px);
          line-height:    var(--form-label-text-lg-line-height, 28px);
          letter-spacing: var(--form-label-text-lg-letter-spacing, -0.16px);
        }

        /* Dark-mode label colour */
        :host([data-ads-theme="dark"]) .rg__legend {
          color: var(--color-neutral-white, #ffffff);
        }

        .rg__required {
          color: var(--form-label-requiredmark-color, #D60D0D);
        }

        .rg__appendix {
          font-weight: var(--font-weight-regular, 400);
          color: var(--color-neutral-400, #808080);
          font-size: var(--typeramp-body-sm-font-size, 14px);
        }

        /* ── Radio item container ─────────────────────────────────────────── */
        /* Vertical: items stack with a gap. Wrap: items flow into rows. */
        .rg__group {
          display: flex;
          gap: 12px;
        }

        .rg--vertical .rg__group {
          flex-direction: column;
        }

        .rg--wrap .rg__group {
          flex-direction: row;
          flex-wrap: wrap;
        }

        /* ── Error and hint text ──────────────────────────────────────────── */
        .rg__meta {
          margin-top: 8px;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .rg__error {
          font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
          font-size: var(--typeramp-body-sm-font-size, 14px);
          font-weight: 400;
          /* ADS status colour rule: neutral message text; the icon carries the red. */
          color: var(--global-text-body-color-primary, #000000);
          display: flex;
          align-items: center;
          gap: 4px;
          line-height: 1.4;
        }

        /* Error icon: a small inline circle-X built entirely from SVG */
        .rg__error-icon {
          flex-shrink: 0;
          color: var(--form-erroricon-color, #D60D0D);
          width: 16px;
          height: 16px;
        }

        .rg__hint {
          font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
          font-size: var(--typeramp-body-sm-font-size, 14px);
          font-weight: 400;
          color: var(--color-neutral-400, #808080);
          line-height: 1.4;
        }

        /* ── Inverse mode ─────────────────────────────────────────────────── */
        /* data-mode="inverse" on an ancestor shifts all group text to white.
           Error text stays red — errors are the same colour on any surface. */
        :host-context([data-mode="inverse"]) .rg__legend {
          color: #ffffff;
        }
        :host-context([data-mode="inverse"]) .rg__appendix {
          color: rgba(255, 255, 255, 0.65);
        }
        /* Inverse: white error text; lighter critical icon for contrast on dark surfaces */
        :host-context([data-mode="inverse"]) .rg__error {
          color: var(--global-text-body-color-inverse, #FFFFFF);
        }
        :host-context([data-mode="inverse"]) .rg__error-icon {
          color: var(--color-status-critical-200, #F87171);
        }
        :host-context([data-mode="inverse"]) .rg__hint {
          color: rgba(255, 255, 255, 0.65);
        }
        /* Required asterisk → softened red so it contrasts on purple/dark */
        :host-context([data-mode="inverse"]) .rg__required {
          color: rgba(255, 160, 160, 0.95);
        }
      </style>

      <fieldset class="rg rg--${orientation} rg--${this._size}">
        ${label ? `
        <legend class="rg__legend">
          ${isRequired ? '<span class="rg__required" aria-hidden="true">*</span>' : ''}
          ${label}
          ${labelAppendix ? `<span class="rg__appendix">${labelAppendix}</span>` : ''}
        </legend>` : ''}

        <div class="rg__group">
          <!-- ads-radio children are projected here via <slot> -->
          <slot></slot>
        </div>

        ${errorText || hintText ? `
        <div class="rg__meta">
          ${errorText ? `
          <span class="rg__error" role="alert">
            <svg class="rg__error-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <circle cx="8" cy="8" r="7" stroke="currentColor" stroke-width="1.5"/>
              <path d="M5.5 5.5L10.5 10.5M10.5 5.5L5.5 10.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
            ${errorText}
          </span>` : ''}
          ${hintText ? `<span class="rg__hint">${hintText}</span>` : ''}
        </div>` : ''}
      </fieldset>
    `;

    // Keep child radios at the group size, now and whenever radios are added.
    this._syncChildSizes();
    this.shadowRoot.querySelector('slot').addEventListener('slotchange', () => this._syncChildSizes());
  }
}

customElements.define('ads-radio-group', AdsRadioGroup);
