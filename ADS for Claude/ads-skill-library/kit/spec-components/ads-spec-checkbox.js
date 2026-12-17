/**
 * ads-checkbox — Accenture Design System checkbox web component.
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * Attributes:
 *   label        {string}  — visible label text (required for accessibility)
 *   size         {string}  — "sm" | "md" (default) | "lg"
 *   checked      {boolean} — presence = checked state on initial render
 *   indeterminate{boolean} — presence = indeterminate state (overrides checked visually)
 *   disabled     {boolean} — presence = non-interactive
 *   critical     {boolean} — presence = critical/error state: red border unchecked,
 *                            red filled box when checked or indeterminate
 *   helper-text  {string}  — hint below the label (UI Text XS, --form-selector-helper-text,
 *                            Global/Gap/2XS below the label; the box then aligns to the top).
 *                            Figma: Helper boolean + _Base/HelperText.
 *   hide-label   {boolean} — presence = visually hides label (still accessible)
 *   name         {string}  — native input name attribute
 *   value        {string}  — native input value attribute
 *   checkbox-id  {string}  — id applied to the inner <input>; auto-generated if omitted
 *   data-theme   {string}  — "dark" on the host element switches to dark-mode tokens
 *
 * Methods:
 *   check()   — marks the checkbox as checked; clears indeterminate
 *   uncheck() — marks the checkbox as unchecked; clears indeterminate
 *   toggle()  — toggles between checked and unchecked; clears indeterminate
 *
 * Events (bubble + composed):
 *   ads-checkbox-change — fired on user interaction; detail: { checked, indeterminate }
 */
class AdsCheckbox extends HTMLElement {
  static get observedAttributes() {
    return [
      'label', 'size', 'checked', 'indeterminate',
      'disabled', 'critical', 'helper-text', 'hide-label',
      'name', 'value', 'checkbox-id',
    ];
  }

  connectedCallback() {
    if (!this.shadowRoot) {
      this.attachShadow({ mode: 'open' });
    }
    this._buildShadow();
  }

  attributeChangedCallback() {
    if (this.shadowRoot) this._buildShadow();
  }

  // ── Shadow DOM construction ────────────────────────────────────────────────

  _buildShadow() {
    const label       = this.getAttribute('label') || '';
    const size        = this.getAttribute('size') || 'md';
    const isChecked   = this.hasAttribute('checked');
    const isIndet     = this.hasAttribute('indeterminate');
    const isDisabled  = this.hasAttribute('disabled');
    const isCritical  = this.hasAttribute('critical');
    const helperText  = this.getAttribute('helper-text') || '';
    const hideLabel   = this.hasAttribute('hide-label');
    const name        = this.getAttribute('name') || '';
    const value       = this.getAttribute('value') || '';
    // Generate a stable unique ID if none provided
    const checkboxId  = this.getAttribute('checkbox-id')
      || (this._uid ? this._uid : (this._uid = `ads-cb-${Math.random().toString(36).slice(2, 7)}`));

    // Build CSS class list for the root wrapper
    const wrapperClasses = [
      'checkbox',
      `checkbox--${size}`,
      isCritical ? 'checkbox--critical' : '',
    ].filter(Boolean).join(' ');

    this.shadowRoot.innerHTML = `
      <style>
        /* ── Host ─────────────────────────────────────────────────────────── */
        /* Tick/dash colour: --form-selector-color-check (white in both modes).
           The selected fill is Core 400 in light and dark, so white always
           contrasts. Figma draws the same white under the glyph's cut-out. */
        :host {
          display: inline-block;
          --_icon-stroke: var(--form-selector-color-check, #FFFFFF);
        }

        /* ── Wrapper (outer <label>) ──────────────────────────────────────── */
        /* Gap to label matches Figma: Global/Gap/2XS (4px) for SM and MD,
           Global/Gap/1XS (8px) for LG. Right padding Global/Gap/2XS.
           The box aligns to the top; the text column (below) is at least as
           tall as the box, so a label on its own stays centred on the box and
           with helper text the label sits at the top beside it.             */
        .checkbox {
          display: inline-flex;
          align-items: flex-start;
          gap: var(--global-gap-2xs, 4px);
          padding-right: var(--global-gap-2xs, 4px);
          cursor: pointer;
          user-select: none;
        }
        .checkbox--lg { gap: var(--global-gap-1xs, 8px); }

        .checkbox--disabled,
        .checkbox:has(.checkbox__input:disabled) {
          cursor: not-allowed;
          pointer-events: none;
        }

        /* ── Control column (native input + visual selector) ─────────────── */
        .checkbox__control {
          position: relative;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        /* The real input sits on top (z-index), transparent — drives :checked  */
        /* and :disabled pseudo-class state, keyboard focus, click handling.     */
        .checkbox__input {
          position: absolute;
          inset: 0;
          opacity: 0;
          margin: 0;
          cursor: pointer;
          z-index: 1;
        }

        .checkbox__input:disabled {
          cursor: not-allowed;
        }

        /* ── Visual selector (the visible checkbox box) ───────────────────── */
        .checkbox__selector {
          position: relative; /* containing block for absolutely-positioned icons */
          /* Visible box — 20 / 24 / 32px (Form/Selector/Control), Figma "Box". */
          border: var(--form-selector-border-width, 2px) solid var(--form-selector-color-unselected-rested, #555555);
          border-radius: var(--form-selector-corners, 0px);
          background: transparent;
          box-sizing: border-box;
          transition:
            border-color     calc(var(--motion-medium-duration, 300) * 1ms) cubic-bezier(0.85, 0, 0, 1),
            background-color calc(var(--motion-medium-duration, 300) * 1ms) cubic-bezier(0.85, 0, 0, 1);
        }

        /* ── Size variants: touch area (control) vs visible box (selector) ──
           The control keeps the 24 / 32 / 40px touch area (Form/Selector/
           Width|Height); the box is Form/Selector/Control (20 / 24 / 32px),
           centred in it — the same as Figma's "Touch Area" + "Box".         */
        .checkbox--sm .checkbox__control { width: var(--form-selector-width-sm, 24px); height: var(--form-selector-height-sm, 24px); }
        .checkbox--md .checkbox__control { width: var(--form-selector-width-md, 32px); height: var(--form-selector-height-md, 32px); }
        .checkbox--lg .checkbox__control { width: var(--form-selector-width-lg, 40px); height: var(--form-selector-height-lg, 40px); }
        .checkbox--sm .checkbox__selector { width: var(--form-selector-control-sm, 20px); height: var(--form-selector-control-sm, 20px); }
        .checkbox--md .checkbox__selector { width: var(--form-selector-control-md, 24px); height: var(--form-selector-control-md, 24px); }
        .checkbox--lg .checkbox__selector { width: var(--form-selector-control-lg, 32px); height: var(--form-selector-control-lg, 32px); }

        /* ── Checkmark / dash icons ───────────────────────────────────────── */
        /* Icons are always in the DOM (position:absolute, no layout impact).
           Visibility is controlled by stroke-dashoffset rather than display,
           so CSS animations can run on the stroke path as soon as :checked fires. */
        .checkbox__icon {
          pointer-events: none;
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 65%;
          height: 65%;
          overflow: visible;
        }

        /* Polyline total length ≈ 22.6 units in a 24×24 viewBox.
           Starting at dashoffset = 24 keeps the stroke fully off-screen. */
        .checkbox__icon--check polyline {
          stroke-dasharray: 24;
          stroke-dashoffset: 24;
        }

        /* Dash line length = 14 units (x1=5 → x2=19). */
        .checkbox__icon--dash line {
          stroke-dasharray: 14;
          stroke-dashoffset: 14;
        }

        /* ADS Medium motion: --motion-medium-duration (300ms) + --easing-standard.
           cubic-bezier() does not accept CSS variables, so the curve is
           hardcoded from the recorded ADS spec: cubic-bezier(0.85, 0, 0, 1). */
        @keyframes ads-cb-check {
          from { stroke-dashoffset: 24; }
          to   { stroke-dashoffset: 0; }
        }

        @keyframes ads-cb-dash {
          from { stroke-dashoffset: 14; }
          to   { stroke-dashoffset: 0; }
        }

        /* ── State: hover (unchecked) ─────────────────────────────────────── */
        .checkbox__input:not(:disabled):hover ~ .checkbox__selector,
        .checkbox__input:not(:disabled):focus-visible ~ .checkbox__selector {
          border-color: var(--form-selector-color-unselected-hover, #A100FF);
        }

        /* ── State: focus-visible — the Figma Focus Block ─────────────────
           Soft brand glow + 2px white inner band + brand band to 4px, around
           the box. The box itself takes the hover colour (rules above/below). */
        .checkbox__input:focus-visible ~ .checkbox__selector {
          box-shadow:
            var(--focusblock-glow, 0 0 1px 2px rgba(161, 0, 255, 0.25)),
            0 0 0 var(--focusblock-outline-inner-border, 2px) var(--focusblock-outline-inner-color, #FFFFFF),
            0 0 0 var(--focusblock-outline-outer-spread, 4px) var(--focusblock-outline-outer-color-brand, #A100FF);
        }

        /* ── State: checked ───────────────────────────────────────────────── */
        .checkbox__input:checked ~ .checkbox__selector {
          border-color: var(--form-selector-color-selected-rested, #A100FF);
          background:   var(--form-selector-color-selected-rested, #A100FF);
        }

        .checkbox__input:checked ~ .checkbox__selector .checkbox__icon--check polyline {
          animation: ads-cb-check calc(var(--motion-medium-duration, 300) * 1ms) cubic-bezier(0.85, 0, 0, 1) forwards;
        }

        /* ── State: checked hover ─────────────────────────────────────────── */
        .checkbox__input:checked:not(:disabled):hover ~ .checkbox__selector,
        .checkbox__input:checked:not(:disabled):focus-visible ~ .checkbox__selector {
          border-color: var(--form-selector-color-selected-hover, #7500BE);
          background:   var(--form-selector-color-selected-hover, #7500BE);
        }

        /* ── State: indeterminate — .is-indeterminate class toggled via JS ── */
        .checkbox__input.is-indeterminate ~ .checkbox__selector {
          border-color: var(--form-selector-color-selected-rested, #A100FF);
          background:   var(--form-selector-color-selected-rested, #A100FF);
        }

        /* Indeterminate takes priority: suppress check animation, draw dash */
        .checkbox__input.is-indeterminate ~ .checkbox__selector .checkbox__icon--check polyline {
          animation: none;
          stroke-dashoffset: 24;
        }

        .checkbox__input.is-indeterminate ~ .checkbox__selector .checkbox__icon--dash line {
          animation: ads-cb-dash calc(var(--motion-medium-duration, 300) * 1ms) cubic-bezier(0.85, 0, 0, 1) forwards;
        }

        .checkbox__input.is-indeterminate:not(:disabled):hover ~ .checkbox__selector,
        .checkbox__input.is-indeterminate:not(:disabled):focus-visible ~ .checkbox__selector {
          border-color: var(--form-selector-color-selected-hover, #7500BE);
          background:   var(--form-selector-color-selected-hover, #7500BE);
        }

        /* ── State: disabled unchecked — grey filled box (Figma Inactive Fill) */
        .checkbox__input:disabled ~ .checkbox__selector {
          border-color: var(--form-selector-color-unselected-inactive, #CFCFCF);
          background:   var(--form-selector-color-unselected-inactive, #CFCFCF);
        }

        /* ── State: disabled checked / indeterminate ──────────────────────── */
        .checkbox__input:checked:disabled ~ .checkbox__selector,
        .checkbox__input.is-indeterminate:disabled ~ .checkbox__selector {
          background:   var(--form-selector-color-selected-inactive, #CFCFCF);
          border-color: var(--form-selector-color-selected-inactive, #CFCFCF);
        }

        /* ── State: critical (unchecked) ──────────────────────────────────── */
        .checkbox--critical .checkbox__input:not(:checked):not(:disabled):not(.is-indeterminate) ~ .checkbox__selector {
          border-color: var(--form-selector-color-unselected-critical, #E02020);
        }

        .checkbox--critical .checkbox__input:not(:checked):not(:disabled):not(.is-indeterminate):hover ~ .checkbox__selector,
        .checkbox--critical .checkbox__input:not(:checked):not(:disabled):not(.is-indeterminate):focus-visible ~ .checkbox__selector {
          border-color: var(--form-selector-color-unselected-critical-hover, #B50000);
        }

        /* ── State: critical checked / indeterminate — red filled box ─────── */
        .checkbox--critical .checkbox__input:checked:not(:disabled) ~ .checkbox__selector,
        .checkbox--critical .checkbox__input.is-indeterminate:not(:disabled) ~ .checkbox__selector {
          border-color: var(--form-selector-color-selected-critical, #D60D0D);
          background:   var(--form-selector-color-selected-critical, #D60D0D);
        }

        .checkbox--critical .checkbox__input:checked:not(:disabled):hover ~ .checkbox__selector,
        .checkbox--critical .checkbox__input:checked:not(:disabled):focus-visible ~ .checkbox__selector,
        .checkbox--critical .checkbox__input.is-indeterminate:not(:disabled):hover ~ .checkbox__selector,
        .checkbox--critical .checkbox__input.is-indeterminate:not(:disabled):focus-visible ~ .checkbox__selector {
          border-color: var(--form-selector-color-selected-critical-hover, #F87171);
          background:   var(--form-selector-color-selected-critical-hover, #F87171);
        }

        /* ── Label column — label, then helper text Global/Gap/2XS below ──
           min-height = box height + centred content (Figma "Text" frame).   */
        .checkbox__text {
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: var(--global-gap-2xs, 4px);
        }
        .checkbox--sm .checkbox__text { min-height: var(--form-selector-height-sm, 24px); }
        .checkbox--md .checkbox__text { min-height: var(--form-selector-height-md, 32px); }
        .checkbox--lg .checkbox__text { min-height: var(--form-selector-height-lg, 40px); }

        .checkbox__text--hidden {
          position: absolute;
          width: 1px;
          height: 1px;
          margin: -1px;
          overflow: hidden;
          clip: rect(0 0 0 0);
          white-space: nowrap;
        }

        .checkbox__label {
          font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
          font-weight: var(--font-weight-regular, 400);
          color: var(--form-selector-text, #000000);
          cursor: pointer;
        }

        /* Per-size label font using UI Text tokens (px lengths) */
        .checkbox--sm .checkbox__label {
          font-size: var(--typeramp-uitext-sm-font-size, 14px);
          line-height: var(--typeramp-uitext-sm-line-height, 16px);
          letter-spacing: var(--typeramp-uitext-sm-letter-spacing, 0px);
        }

        .checkbox--md .checkbox__label {
          font-size: var(--typeramp-uitext-md-font-size, 16px);
          line-height: var(--typeramp-uitext-md-line-height, 24px);
          letter-spacing: var(--typeramp-uitext-md-letter-spacing, -0.16px);
        }

        .checkbox--lg .checkbox__label {
          font-size: var(--typeramp-uitext-lg-font-size, 18px);
          line-height: var(--typeramp-uitext-lg-line-height, 22px);
          letter-spacing: var(--typeramp-uitext-lg-letter-spacing, -0.18px);
        }

        /* Disabled label keeps the normal label colour (as in Figma); the
           grey box carries the disabled state.                              */
        .checkbox:has(.checkbox__input:disabled) .checkbox__label {
          cursor: not-allowed;
        }

        /* Helper text — UI Text XS (Figma _Base/HelperText, UI Text/XS/Regular). */
        .checkbox__helper {
          font-family:    var(--font-brand, 'Graphik', Arial, sans-serif);
          font-weight:    var(--font-weight-regular, 400);
          font-size:      var(--typeramp-uitext-xs-font-size, 12px);
          line-height:    var(--typeramp-uitext-xs-line-height, 16px);
          letter-spacing: var(--typeramp-uitext-xs-letter-spacing, 0px);
          color:          var(--form-selector-helper-text, #555555);
        }
      </style>

      <label class="${wrapperClasses}">
        <div class="checkbox__control">
          <input
            type="checkbox"
            class="checkbox__input${isIndet ? ' is-indeterminate' : ''}"
            id="${checkboxId}"
            ${name    ? `name="${name}"`   : ''}
            ${value   ? `value="${value}"` : ''}
            ${isChecked  ? 'checked'  : ''}
            ${isDisabled ? 'disabled' : ''}
            aria-label="${label}"
          />
          <div class="checkbox__selector">
            <!-- Checkmark icon — visible when :checked and not indeterminate -->
            <svg class="checkbox__icon checkbox__icon--check" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <polyline
                points="4,13 9,18 20,7"
                stroke="var(--_icon-stroke, white)"
                stroke-width="2.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
            <!-- Dash icon — visible in indeterminate state -->
            <svg class="checkbox__icon checkbox__icon--dash" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <line
                x1="5" y1="12" x2="19" y2="12"
                stroke="var(--_icon-stroke, white)"
                stroke-width="2.5"
                stroke-linecap="round"
              />
            </svg>
          </div>
        </div>

        <div class="checkbox__text${hideLabel ? ' checkbox__text--hidden' : ''}">
          <span class="checkbox__label">${label}</span>
          ${helperText ? `<span class="checkbox__helper">${helperText}</span>` : ''}
        </div>
      </label>
    `;

    // Set the indeterminate DOM property — cannot be set via HTML attribute
    const input = this.shadowRoot.querySelector('.checkbox__input');
    if (isIndet) input.indeterminate = true;

    // Emit ads-checkbox-change on user interaction
    input.addEventListener('change', () => {
      // Changing from indeterminate clears that visual class
      input.classList.remove('is-indeterminate');
      input.indeterminate = false;

      this.dispatchEvent(new CustomEvent('ads-checkbox-change', {
        bubbles:  true,
        composed: true,
        detail: {
          checked:       input.checked,
          indeterminate: input.indeterminate,
        },
      }));
    });
  }

  // ── Public API ─────────────────────────────────────────────────────────────

  check() {
    const input = this.shadowRoot?.querySelector('.checkbox__input');
    if (!input || input.disabled) return;
    input.checked = true;
    input.indeterminate = false;
    input.classList.remove('is-indeterminate');
  }

  uncheck() {
    const input = this.shadowRoot?.querySelector('.checkbox__input');
    if (!input || input.disabled) return;
    input.checked = false;
    input.indeterminate = false;
    input.classList.remove('is-indeterminate');
  }

  toggle() {
    const input = this.shadowRoot?.querySelector('.checkbox__input');
    if (!input || input.disabled) return;
    input.checked ? this.uncheck() : this.check();
  }
}

customElements.define('ads-checkbox', AdsCheckbox);
