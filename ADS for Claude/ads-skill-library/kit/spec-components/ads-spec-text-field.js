// ads-spec-text-field.js
//
// ⚠️  This is a spec/prototype implementation for documentation and design
//     review purposes only. It is NOT the production web component.
//
//     If a Lit + TypeScript implementation exists in the ADS package
//     (@accenture/ads-web-components), use that instead — it is the
//     authoritative, tested, and supported version for production use.
// Native web component for <ads-text-field> and associated elements.
// Mirrors the Storybook Lit source in text-field.component-Cy39iWRu.js.
// Registers one custom element: ads-text-field.
//
// Usage:
//   <ads-text-field label="Email" placeholder="you@example.com"></ads-text-field>
//   <ads-text-field label="Password" type="password" required></ads-text-field>
//   <ads-text-field label="Username" success hint-text="Name is available"></ads-text-field>
//   <ads-text-field label="Email" critical error-text="Enter a valid address"></ads-text-field>
//   <!-- With icons — pass the SVG path d-string from ui-icons/ (Material Sharp) -->
//   <ads-text-field label="Search" leading-icon="M15.5 14h-.79l-.28-.27A6.5 6.5 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"></ads-text-field>

(function () {
  // Guard: skip if already registered (e.g., script loaded twice)
  if (customElements.get('ads-text-field')) return;

  class AdsTextField extends HTMLElement {

    // Observed attributes trigger attributeChangedCallback when set or removed
    static get observedAttributes() {
      return [
        'label',          // Label text above the input
        'size',           // "sm" | "md" (default) | "lg" — controls input height
        'label-appendix', // Secondary label text — styled as optional/supplementary
        'hint-text',      // Helper text shown below the input
        'error-text',     // Error message shown above hint-text when critical
        'critical',       // Boolean — sets the error/critical validation state
        'success',        // Boolean — sets the success validation state
        'required',       // Boolean — adds required asterisk and aria-required
        'disabled',       // Boolean — sets the inactive (disabled) state
        'placeholder',    // Placeholder text inside the input
        'value',          // Default input value (maps to HTML value attribute)
        'name',           // Form field name attribute
        'input-id',       // id for the <input>; auto-generated if not set
        'type',           // Input type — "text" (default), "password", "email", "number", etc.
        'min',            // Minimum value — forwarded to <input> for type="number"
        'max',            // Maximum value — forwarded to <input> for type="number"
        'step',           // Step value — forwarded to <input> for type="number"
        'leading-icon',   // SVG path d-string for icon rendered before the input
        'trailing-icon'   // SVG path d-string for icon rendered after the input
      ];
    }

    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
      // Generate a unique id for the internal <input> so label[for] always works
      this._uid = 'ads-tf-' + Math.random().toString(36).slice(2, 9);
    }

    connectedCallback() {
      this._render();
    }

    // Re-render when any observed attribute changes
    attributeChangedCallback(name, old, val) {
      if (this.shadowRoot.innerHTML !== '' && old !== val) {
        this._render();
      }
    }

    // ─── Attribute helpers ────────────────────────────────────────────────
    _bool(name) { return this.hasAttribute(name); }
    _attr(name, def = '') {
      const v = this.getAttribute(name);
      return v !== null ? v : def;
    }

    // ─── Main render — builds the full shadow DOM ─────────────────────────
    _render() {
      const label        = this._attr('label');
      const size         = this._attr('size', 'md');
      const appendix     = this._attr('label-appendix');
      const hintText     = this._attr('hint-text');
      const errorText    = this._attr('error-text');
      const critical     = this._bool('critical');
      const success      = this._bool('success');
      const required     = this._bool('required');
      const disabled     = this._bool('disabled');
      const placeholder  = this._attr('placeholder');
      const value        = this._attr('value');
      const name         = this._attr('name');
      const inputId      = this._attr('input-id') || this._uid;
      const type         = this._attr('type', 'text');
      const min          = this._attr('min');
      const max          = this._attr('max');
      const step         = this._attr('step');
      const leadingIcon  = this._attr('leading-icon');
      const trailingIcon = this._attr('trailing-icon');
      // Icon size matches the field size per ADS spec: SM=16px, MD=20px, LG=24px
      const iconSize     = size === 'sm' ? 16 : size === 'lg' ? 24 : 20;

      // Validation state applies a CSS class to the input element.
      // critical takes priority if both are somehow set.
      const stateClass   = critical ? 'ads-error' : (success ? 'ads-success' : '');

      // IDs for the error/hint spans — used in aria-describedby on the input
      const errorId      = inputId + '-error';
      const hintId       = inputId + '-hint';
      const describedBy  = [
        errorText ? errorId : '',
        hintText  ? hintId  : ''
      ].filter(Boolean).join(' ');

      // Build the label inner HTML — required marker + label text + optional appendix.
      // aria-hidden on the asterisk so screen readers use aria-required instead.
      const labelContent = `${required ? '<span class="ads-required-mark" aria-hidden="true">*</span>' : ''}${label}${appendix ? `<span class="ads-label-appendix">${appendix}</span>` : ''}`;

      // Build input attributes string
      const inputAttrs = [
        `class="${['ads-form-control', 'ads-form-control-' + size, stateClass, leadingIcon ? 'ads-has-leading' : '', trailingIcon ? 'ads-has-trailing' : ''].filter(Boolean).join(' ')}"`,
        `id="${inputId}"`,
        `type="${type}"`,
        name        ? `name="${name}"` : '',
        placeholder ? `placeholder="${placeholder}"` : '',
        value       ? `value="${value}"` : '',
        min         ? `min="${min}"` : '',
        max         ? `max="${max}"` : '',
        step        ? `step="${step}"` : '',
        disabled    ? 'disabled' : '',
        required    ? 'required aria-required="true"' : '',
        critical    ? 'aria-invalid="true"' : '',
        describedBy ? `aria-describedby="${describedBy}"` : ''
      ].filter(Boolean).join(' ');

      const renderIcon = (d, pos) =>
        `<span class="ads-icon ads-icon-${pos}" aria-hidden="true">` +
        `<svg width="${iconSize}" height="${iconSize}" viewBox="0 0 24 24" fill="currentColor">` +
        `<path d="${d}"/></svg></span>`;

      this.shadowRoot.innerHTML = `
        ${this._styles()}
        <div class="ads-tf-wrapper">

          <label class="ads-form-label ads-form-label-${size}" for="${inputId}">${labelContent}</label>

          <div class="ads-input-wrapper">
            ${leadingIcon  ? renderIcon(leadingIcon,  'leading')  : ''}
            <input ${inputAttrs} />
            ${trailingIcon ? renderIcon(trailingIcon, 'trailing') : ''}
          </div>

          ${errorText ? `
          <span class="ads-form-error-text" id="${errorId}" role="alert">
            <svg class="ads-error-icon" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
            </svg>${errorText}
          </span>` : ''}

          ${hintText ? `<span class="ads-form-helper" id="${hintId}">${hintText}</span>` : ''}

        </div>
      `;

      // Forward input and change events from the internal <input> to the host element
      // so consuming code can listen directly on <ads-text-field>.
      const input = this.shadowRoot.querySelector('input');
      if (input) {
        input.addEventListener('input', (e) => {
          this.dispatchEvent(new CustomEvent('adsTextFieldInput', {
            bubbles: true, composed: true,
            detail: { value: e.target.value }
          }));
        });
        input.addEventListener('change', (e) => {
          this.dispatchEvent(new CustomEvent('adsTextFieldChange', {
            bubbles: true, composed: true,
            detail: { value: e.target.value }
          }));
        });
      }
    }

    // ─── Shadow DOM styles ─────────────────────────────────────────────────
    // All token values use var(--token) because the ADS token
    // system stores px lengths in spec-tokens.css — border-width: 1,
    // spacing-12: 12, etc. CSS custom properties cascade through shadow
    // boundaries automatically, so all --form-input-*, --form-label-*,
    // --typeramp-*, and --focusblock-* tokens resolve here without any
    // extra wiring.
    _styles() {
      return `<style>
        /* ── Host element ───────────────────────────────────────────── */
        :host {
          display: block;
        }

        /* ── Outer wrapper — vertical stack of label/input/feedback ── */
        .ads-tf-wrapper {
          display: flex;
          flex-direction: column;
          max-width: var(--form-input-max-width);
          width: 100%;
        }

        /* ── Label ──────────────────────────────────────────────────── */
        .ads-form-label {
          display: block;
          font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
          font-size: var(--form-label-text-sm-font-size, 14px);
          line-height: var(--form-label-text-sm-line-height, 20px);
          letter-spacing: var(--form-label-text-sm-letter-spacing, -0.16px);
          font-weight: var(--form-label-text-font-weight);
          color: var(--form-label-text-color-primary);
          /* 12px gap between label and input, from --form-label-spacing */
          margin-bottom: var(--form-label-spacing);
        }

        /* LG size override — applies when size="lg" */
        .ads-form-label-lg {
          font-size: var(--form-label-text-lg-font-size, 16px);
          line-height: var(--form-label-text-lg-line-height, 28px);
          letter-spacing: var(--form-label-text-lg-letter-spacing, -0.16px);
        }

        /* Required asterisk — critical red per ADS 3.2 Figma spec */
        .ads-required-mark {
          font-size: var(--form-label-requiredmark-font-size, 16px);
          color: var(--form-label-requiredmark-color);
          font-weight: var(--form-label-requiredmark-font-weight);
          margin-right: 2px;
        }

        /* Label appendix — "(Optional)" etc., in muted neutral-400 */
        .ads-label-appendix {
          color: var(--form-label-text-color-optional);
          font-weight: var(--font-weight-regular);
          margin-left: 4px;
        }

        /* ── Input wrapper — positions icons around the input ── */
        .ads-input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
          width: 100%;
        }

        /* Icons rendered inside shadow DOM via renderIcon() — absolutely
           positioned at 12px inset (matching horizontal padding) with a
           4px gap compensated by expanding input padding on the icon side. */
        .ads-icon {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          display: flex;
          align-items: center;
          color: var(--form-input-icon-color, var(--global-text-body-color-secondary, #808080));
          pointer-events: none;
        }
        .ads-icon-leading  { left:  var(--form-input-padding-horizontal, 12px); }
        .ads-icon-trailing { right: var(--form-input-padding-horizontal, 12px); }

        /* Expand input padding to keep text clear of the icon (inset + icon size + 4px gap). */
        .ads-has-leading.ads-form-control-sm  { padding-left:  calc(var(--form-input-padding-horizontal, 12px) + 16px + 4px); }
        .ads-has-leading.ads-form-control-md  { padding-left:  calc(var(--form-input-padding-horizontal, 12px) + 20px + 4px); }
        .ads-has-leading.ads-form-control-lg  { padding-left:  calc(var(--form-input-padding-horizontal, 12px) + 24px + 4px); }
        .ads-has-trailing.ads-form-control-sm { padding-right: calc(var(--form-input-padding-horizontal, 12px) + 16px + 4px); }
        .ads-has-trailing.ads-form-control-md { padding-right: calc(var(--form-input-padding-horizontal, 12px) + 20px + 4px); }
        .ads-has-trailing.ads-form-control-lg { padding-right: calc(var(--form-input-padding-horizontal, 12px) + 24px + 4px); }

        /* ── Input element — matches the Storybook .ads-form-control CSS ── */
        .ads-form-control {
          font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
          font-size: var(--typeramp-body-md-font-size);
          line-height: var(--typeramp-body-md-line-height);
          letter-spacing: var(--typeramp-body-md-letter-spacing);
          font-weight: var(--font-weight-regular);
          color: var(--form-input-text-color-rested);
          display: block;
          width: 100%;
          padding: var(--form-input-padding-vertical) var(--form-input-padding-horizontal);
          /* --form-input-corners → var(--global-corners-square) → 0 (square) */
          border-radius: var(--form-input-corners);
          /* Top/left/right: --global-border-color-200 = neutral-200 light / neutral-400 dark.
             Bottom keeps the darker rested token so it reads as a subtle underline
             emphasis in both light and dark mode. */
          border: var(--form-input-border) solid var(--global-border-color-200);
          border-bottom-color: var(--form-input-border-rested);
          background-color: var(--form-input-background-rested);
          background-clip: padding-box;
          -webkit-appearance: none;
          -moz-appearance: none;
          appearance: none;
          transition: border-color var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1)), box-shadow var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1));
          outline: none;
          box-sizing: border-box;
        }

        /* Hide number-input spinner arrows for clean appearance */
        .ads-form-control::-webkit-inner-spin-button,
        .ads-form-control::-webkit-outer-spin-button { -webkit-appearance: none; }
        .ads-form-control[type="number"]             { -moz-appearance: textfield; }

        /* Size variants — fixed height with per-tier vertical padding.
           box-sizing:border-box (set on the base rule) includes the 1px border on
           each edge, so inner area = height - 2px. Padding = (inner - line-height) / 2
           to keep text vertically centered.  SM: (30-20)/2=5  MD: (38-24)/2=7  LG: (50-24)/2=13 */
        .ads-form-control-sm {
          height:         var(--form-input-textfield-height-sm, 32px);
          padding-top:    5px;
          padding-bottom: 5px;
          font-size:      var(--typeramp-body-sm-font-size, 14px);
          line-height:    var(--typeramp-body-sm-line-height, 22px);
          letter-spacing: var(--typeramp-body-sm-letter-spacing, 0px);
        }
        .ads-form-control-md {
          height:         var(--form-input-textfield-height-md, 40px);
          padding-top:    7px;
          padding-bottom: 7px;
        }
        .ads-form-control-lg {
          height:         var(--form-input-textfield-height-lg, 52px);
          padding-top:    13px;
          padding-bottom: 13px;
          font-size:      var(--typeramp-body-lg-font-size);
          line-height:    var(--typeramp-body-lg-line-height);
          letter-spacing: var(--typeramp-body-lg-letter-spacing);
        }

        /* Hover — background + border shift. Not while focused: Focus keeps
           the Rested colours (Figma: every Focus variant uses its rested
           colours, and only the Focus Block ring signals focus).
           :where() keeps the specificity of a plain :hover, so the Critical /
           Success rules below still win over it. */
        .ads-form-control:hover:where(:not(:focus)) {
          background-color: var(--form-input-background-hover);
          border-color: var(--form-input-border-hover);
        }

        /* Focus ring — two-layer box-shadow (white inner, brand outer).
           Applied only on keyboard focus (focus-visible) to avoid showing
           the ring on mouse click. */
        .ads-form-control:focus-visible {
          box-shadow:
            var(--focusblock-glow, 0 0 1px 2px rgba(161, 0, 255, 0.25)),
            0 0 0 var(--focusblock-outline-inner-border) var(--focusblock-outline-inner-color),
            0 0 0 var(--focusblock-outline-outer-spread) var(--focusblock-outline-outer-color-brand);
        }

        /* Success and Critical states — rested background (white in light mode;
           neutral-500 in dark, matching the old dark status fill) with only the
           bottom border carrying the status colour. Top / left / right borders
           use the Rested colour (--global-border-color-200, Figma
           Form/Input/Border/Top/Color/Rested), also on focus, as the
           Figma Critical / Success variants do. This rule comes after :hover,
           so it wins the equal-specificity tie; Hover is handled just below.
           The shared --form-input-background-success/-critical tokens are left
           in spec-tokens.css but no form field reads them now. */
        .ads-form-control.ads-success {
          background-color: var(--form-input-background-rested);
          border-color: var(--global-border-color-200);
          border-bottom-color: var(--form-input-border-success);
          color: var(--form-input-text-color-typing);
        }

        /* Critical/error state — same treatment, critical bottom border */
        .ads-form-control.ads-error {
          background-color: var(--form-input-background-rested);
          border-color: var(--global-border-color-200);
          border-bottom-color: var(--form-input-border-critical);
          color: var(--form-input-text-color-typing);
        }

        /* Critical / Success Hover — no tint (the rested background above
           holds), and the whole border takes the status bottom-line colour,
           as the Figma Critical Hover / Success Hover variants do. :hover
           adds specificity, so this beats the rested-sides rule above. */
        .ads-form-control.ads-error:hover:not(:disabled):not(:focus) {
          border-color: var(--form-input-border-critical);
        }
        .ads-form-control.ads-success:hover:not(:disabled):not(:focus) {
          border-color: var(--form-input-border-success);
        }

        /* Disabled/inactive state */
        .ads-form-control:disabled {
          background-color: var(--form-input-background-inactive);
          color: var(--form-input-text-color-inactive);
          border-color: var(--form-input-border-inactive);
          cursor: not-allowed;
        }

        /* ── Error message — shown above hint-text when critical ──────── */
        .ads-form-error-text {
          display: flex;
          align-items: center;
          gap: 4px;
          margin-top: 4px;
          font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
          font-size: var(--typeramp-body-sm-font-size);
          line-height: var(--typeramp-body-sm-line-height);
          font-weight: var(--font-weight-regular);
          /* ADS status colour rule: the icon carries the status colour, the
             message text stays neutral (body text colour, flips in dark mode). */
          color: var(--global-text-body-color-primary);
        }

        /* Icon uses fill="currentColor"; the critical colour is set here so the
           message text can stay neutral. */
        .ads-error-icon {
          width: 16px;
          height: 16px;
          flex-shrink: 0;
          /* Critical red — critical-300 light, critical-200 dark (via the token). */
          color: var(--global-icon-color-critical, #D60D0D);
        }

        /* ── Hint / helper text ──────────────────────────────────────── */
        .ads-form-helper {
          margin-top: 4px;
          font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
          font-size: var(--typeramp-body-sm-font-size);
          line-height: var(--typeramp-body-sm-line-height);
          font-weight: var(--font-weight-regular);
          color: var(--form-input-text-color-rested);
        }

        /* ── Inverse — triggered when host is inside a [data-mode="inverse"]
           ancestor (gradient or dark surface). Input background is transparent
           so the surface shows through; label, border, and text shift to white.
           Top/left/right borders are 40% white (subtle frame); bottom stays full
           white to preserve the rested-state emphasis line. */
        :host-context([data-mode="inverse"]) .ads-form-label {
          color: var(--global-text-body-color-inverse);
        }
        :host-context([data-mode="inverse"]) .ads-label-appendix {
          color: rgba(255, 255, 255, 0.55);
        }
        :host-context([data-mode="inverse"]) .ads-required-mark {
          color: rgba(255, 180, 180, 0.9);
        }
        :host-context([data-mode="inverse"]) .ads-form-control {
          background-color: transparent;
          border-top-color:    rgba(255, 255, 255, 0.4);
          border-left-color:   rgba(255, 255, 255, 0.4);
          border-right-color:  rgba(255, 255, 255, 0.4);
          border-bottom-color: var(--global-border-color-inverse, white);
          color: var(--global-text-body-color-inverse, white);
        }
        :host-context([data-mode="inverse"]) .ads-form-control::placeholder {
          color: rgba(255, 255, 255, 0.5);
        }
        /* Inverse hover — not while focused; inverse Focus keeps the Rested
           frame (transparent fill, 40% white sides, white bottom) + ring. */
        :host-context([data-mode="inverse"]) .ads-form-control:hover:where(:not(:focus)) {
          background-color: rgba(255, 255, 255, 0.08);
          border-color: var(--global-border-color-inverse, white);
        }
        :host-context([data-mode="inverse"]) .ads-form-control:focus-visible {
          box-shadow:
            0 0 0 var(--focusblock-outline-inner-border) rgba(255, 255, 255, 0.3),
            0 0 0 var(--focusblock-outline-outer-spread) rgba(255, 255, 255, 0.7);
        }
        :host-context([data-mode="inverse"]) .ads-form-control:disabled {
          background-color: rgba(255, 255, 255, 0.08);
          border-color: rgba(255, 255, 255, 0.3);
          color: rgba(255, 255, 255, 0.4);
          cursor: not-allowed;
        }
        /* Critical and Success get a dark tinted background in inverse so the
           validation state reads clearly against the dark/gradient surface.
           Top / left / right borders match inverse Rested (40% white, Figma
           Color/Alpha/White/40); the bottom stays full white. */
        :host-context([data-mode="inverse"]) .ads-form-control.ads-error,
        :host-context([data-mode="inverse"]) .ads-form-control.ads-success {
          border-color:        rgba(255, 255, 255, 0.4);
          border-bottom-color: var(--global-border-color-inverse, white);
        }
        :host-context([data-mode="inverse"]) .ads-form-control.ads-error {
          background-color: var(--color-status-critical-400, #991B1B);
        }
        :host-context([data-mode="inverse"]) .ads-form-control.ads-success {
          background-color: var(--color-status-success-400, #065F46);
        }
        /* Inverse Critical / Success Hover — the whole border takes the inverse
           bottom-line colour (white); the status fill is unchanged. */
        :host-context([data-mode="inverse"]) .ads-form-control.ads-error:hover:not(:disabled):not(:focus),
        :host-context([data-mode="inverse"]) .ads-form-control.ads-success:hover:not(:disabled):not(:focus) {
          border-color: var(--global-border-color-inverse, white);
        }
        :host-context([data-mode="inverse"]) .ads-form-helper {
          color: rgba(255, 255, 255, 0.6);
        }
        /* Inverse: white message text; the icon keeps a lighter critical colour */
        :host-context([data-mode="inverse"]) .ads-form-error-text {
          color: var(--global-text-body-color-inverse, white);
        }
        /* Lighter critical icon so it keeps 3:1 contrast on dark / gradient surfaces. */
        :host-context([data-mode="inverse"]) .ads-error-icon {
          color: var(--color-status-critical-200, #F87171);
        }

        /* ── Reduced motion — instant transitions instead of shorter ── */
        @media (prefers-reduced-motion: reduce) {
          .ads-form-control {
            transition-duration: 0.01ms !important;
          }
        }
      </style>`;
    }
  }

  customElements.define('ads-text-field', AdsTextField);
})();
