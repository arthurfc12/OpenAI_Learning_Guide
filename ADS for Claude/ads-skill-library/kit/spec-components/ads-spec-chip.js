/**
 * ADS Chip — <ads-chip>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 * Native Custom Element, shadow DOM. Mirrors the Lit-based ads-chip in
 * storybook-sample/assets/ (class extends LitElement → class extends HTMLElement,
 * @property decorators → observedAttributes + getters, html`` → innerHTML,
 * static styles → shadow DOM <style> injection).
 *
 * Chips help people enter information, make selections, filter content, or
 * trigger actions. Use chips dynamically (in groups of multiple interactive
 * elements), not as replacement for standalone buttons.
 *
 * All visual values come from CSS custom properties in spec-tokens.css —
 * they cascade through the shadow boundary automatically, so nothing is
 * hard-coded here. Length tokens are px values and are used directly,
 * e.g. var(--X, Npx).
 *
 * Attributes:
 *   variant     {string}  "brand" | "neutral" | "success" | "warning" | "critical" | "info" | "inverse"
 *               Default: "brand"
 *               Sets the background and border color family. Use semantic
 *               variants (success/warning/critical/info) for status/category
 *               chips; brand and neutral for general use. Inverse uses a
 *               transparent fill with white border and text — for use on
 *               dark, brand, or gradient surfaces (the surface shows through).
 *
 *   size        {string}  "sm" | "md" | "lg"
 *               Default: "md"
 *               Controls height, padding, and font size.
 *
 *   label       {string}  The visible text content of the chip. Required.
 *
 *   actionable  {boolean} Presence attribute. When set, renders a dismiss
 *               button (×) so the user can remove the chip.
 *               Set as attribute: <ads-chip actionable>
 *               The attribute value "false" explicitly disables it.
 *
 *   selected    {boolean} Presence attribute. When set, applies the selected
 *               visual state: an SM (2px, --chips-border-width-selected) edge
 *               drawn as the 1px border plus a 1px inset box-shadow, in
 *               --chips-border-{variant}-selectable (core purple
 *               for brand/neutral; status variants use their hover colour in dark).
 *               Toggle this attribute from JavaScript in response to user
 *               interaction; the component does not manage selection state
 *               internally (it is stateless regarding selection).
 *
 * Slots:
 *   avatar  Optional leading avatar element (e.g. <ads-avatar>).
 *           Appears before the icon slot.
 *   icon    Optional leading icon element (e.g. <svg>).
 *           Appears before the label.
 *
 * Events (all bubble: true, composed: true — cross shadow boundaries):
 *   ads-close   Fired when the dismiss button is clicked (actionable chips only).
 *               detail: { originalEvent: MouseEvent }
 *   ads-focus   Fired when the dismiss button receives focus.
 *               detail: { originalEvent: FocusEvent }
 *   ads-blur    Fired when the dismiss button loses focus.
 *               detail: { originalEvent: FocusEvent }
 *
 * Usage:
 *   <!-- Basic chip -->
 *   <ads-chip variant="brand" size="md" label="Label"></ads-chip>
 *
 *   <!-- Actionable chip with dismiss -->
 *   <ads-chip variant="neutral" label="Removable" actionable></ads-chip>
 *
 *   <!-- Chip with leading icon (navigation/check sharp) -->
 *   <ads-chip variant="success" label="Active">
 *     <svg slot="icon" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
 *       <path d="M0 0h24v24H0V0z" fill="none"/>
 *       <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/>
 *     </svg>
 *   </ads-chip>
 *
 *   <!-- Dark mode — wrap in any ancestor with data-theme="dark" -->
 *   <div data-theme="dark">
 *     <ads-chip variant="brand" label="Dark chip"></ads-chip>
 *   </div>
 *
 *   <!-- Listening for dismiss -->
 *   document.querySelector('ads-chip').addEventListener('ads-close', e => {
 *     e.target.remove(); // or hide, or update state
 *   });
 */

class AdsChip extends HTMLElement {

  // ─── Observed attributes ──────────────────────────────────────────────────
  // Changes to these trigger attributeChangedCallback, which re-renders the
  // shadow DOM to reflect the new value.

  static get observedAttributes() {
    return ['variant', 'size', 'label', 'actionable', 'selected'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });

    // Bind event handlers once so removeEventListener can reference the same fn.
    this._handleDismiss = this._handleDismiss.bind(this);
    this._handleFocus   = this._handleFocus.bind(this);
    this._handleBlur    = this._handleBlur.bind(this);
  }

  // ─── Attribute accessors ──────────────────────────────────────────────────

  /** @returns {"brand"|"neutral"|"success"|"warning"|"critical"|"info"|"inverse"} */
  get variant() { return this.getAttribute('variant') || 'brand'; }

  /** @returns {"sm"|"md"|"lg"} */
  get size() { return this.getAttribute('size') || 'md'; }

  /** @returns {string} The chip's visible label text */
  get label() { return this.getAttribute('label') || ''; }

  /**
   * @returns {boolean} True when the chip should render a dismiss button.
   * Treats the attribute's presence as true; explicit "false" value disables it
   * (mirrors how the Storybook's LitElement handles Boolean @property binding).
   */
  get actionable() {
    const val = this.getAttribute('actionable');
    return val !== null && val !== 'false';
  }

  /**
   * @returns {boolean} True when the chip is in its selected visual state.
   * The selected state applies a --chips-border-{variant}-selectable border and
   * a matching 1px inner shadow. The component is stateless — callers toggle
   * this attribute directly in response to user interaction.
   */
  get selected() {
    return this.hasAttribute('selected');
  }

  // ─── Lifecycle ────────────────────────────────────────────────────────────

  connectedCallback() {
    this._buildShadow();
  }

  attributeChangedCallback() {
    // Re-render only once connected — avoids a no-op render during construction.
    if (this.isConnected) this._buildShadow();
  }

  // ─── Private — rendering ─────────────────────────────────────────────────

  /**
   * Replaces the entire shadow DOM with fresh CSS + HTML, then re-wires
   * the event listeners on the new dismiss button (if actionable).
   * Full replacement is safe here because chips have no persistent internal
   * state that would be lost; the dismiss button is always recreated.
   */
  _buildShadow() {
    this.shadowRoot.innerHTML = `<style>${this._css()}</style>${this._renderHTML()}`;
    this._wireEvents();
  }

  /** Attach click/focus/blur listeners to the dismiss button when present. */
  _wireEvents() {
    const btn = this.shadowRoot.querySelector('.action-btn');
    if (!btn) return;
    btn.addEventListener('click', this._handleDismiss);
    btn.addEventListener('focus', this._handleFocus);
    btn.addEventListener('blur',  this._handleBlur);
  }

  /** Build the chip's inner HTML. Non-actionable chips omit the dismiss button. */
  _renderHTML() {
    const { variant, size, label, actionable, selected } = this;

    // Class list mirrors the Storybook: ads-chip + size class + variant class
    // + optional ads-chip-action for actionable state
    // + optional ads-chip-selected for the selected visual state.
    const classes = [
      'ads-chip',
      `ads-chip-${size}`,
      `ads-chip-${variant}`,
      actionable ? 'ads-chip-action' : '',
      selected   ? 'ads-chip-selected' : ''
    ].filter(Boolean).join(' ');

    const dismissBtn = actionable ? `
      <button class="action-btn" aria-label="Dismiss">
        <!-- navigation/close sharp — 24×24 viewBox, scaled to 16px by ::slotted CSS -->
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M0 0h24v24H0V0z" fill="none"/>
          <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z"/>
        </svg>
      </button>` : '';

    return `
      <span role="status" class="${classes}">
        <slot name="avatar"></slot>
        <slot name="icon"></slot>
        <span class="chip-label">${this._escape(label)}</span>
        ${dismissBtn}
      </span>
    `;
  }

  /** HTML-escapes a string to prevent injection via the label attribute. */
  _escape(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ─── Private — event handlers ─────────────────────────────────────────────

  _handleDismiss(e) {
    this.dispatchEvent(new CustomEvent('ads-close', {
      bubbles: true, composed: true,
      detail: { originalEvent: e }
    }));
  }

  _handleFocus(e) {
    this.dispatchEvent(new CustomEvent('ads-focus', {
      bubbles: true, composed: true,
      detail: { originalEvent: e }
    }));
  }

  _handleBlur(e) {
    this.dispatchEvent(new CustomEvent('ads-blur', {
      bubbles: true, composed: true,
      detail: { originalEvent: e }
    }));
  }

  // ─── Private — CSS ────────────────────────────────────────────────────────

  /**
   * All sizing tokens are px lengths in spec-tokens.css (ADS convention).
   * they are used directly — var(--X, Npx).
   * Color and font-family tokens resolve directly without calc.
   */
  _css() {
    return `
      :host {
        display: inline-flex;
      }

      /* ── Base chip layout ─────────────────────────────────────────────── */
      /* Label type is the UI Text ramp (Figma UI Text/SM|MD|LG/Regular) — the
         compact line height suited to labels inside fixed-height controls.
         md sizing is applied here as the default; sm/lg classes override below.
         Each size sets a fixed height (--chips-height-*); the min/max bounds
         below come from the Figma Chip frame constraints. */
      .ads-chip {
        font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
        font-weight: var(--chips-text-font-weight, 400);
        display: inline-flex;
        align-items: center;
        gap: var(--global-gap-1xs, 4px);
        text-align: center;
        white-space: nowrap;
        vertical-align: baseline;
        border-radius: var(--chips-corners, 0px);
        border: var(--chips-border-width, 1px) solid transparent;

        /* border-box so the size height token is the chip's full outer height
           (padding + border included), matching Figma's fixed-height frames. */
        box-sizing: border-box;
        /* Label stays centred when the chip is stretched to its min-width. */
        justify-content: center;

        /* Figma size bounds (Chips/Min-width, Max-width, Min-height, Max-height).
           Labels longer than the max-width truncate with an ellipsis (.chip-label). */
        min-width:  var(--chips-min-width, 80px);
        max-width:  var(--chips-max-width, 640px);
        min-height: var(--chips-min-height, 24px);
        max-height: var(--chips-max-height, 80px);

        /* SM motion — ADS fast duration + standard easing for hover/focus micro-interactions */
        transition:
          border-color     var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1)),
          background-color var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1)),
          box-shadow       var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1));

        /* md defaults — overridden by size classes below */
        font-size:      var(--typeramp-uitext-md-font-size, 16px);
        line-height:    var(--typeramp-uitext-md-line-height, 24px);
        letter-spacing: var(--typeramp-uitext-md-letter-spacing, -0.16px);
        height:     var(--chips-height-md, 40px);
        padding:    var(--chips-padding-top-md, 4px) var(--chips-padding-right-md, 12px)
                    var(--chips-padding-bottom-md, 4px) var(--chips-padding-left-md, 12px);
      }

      /* ── Size variants ────────────────────────────────────────────────── */

      .ads-chip-sm {
        font-size:      var(--typeramp-uitext-sm-font-size, 14px);
        line-height:    var(--typeramp-uitext-sm-line-height, 16px);
        letter-spacing: var(--typeramp-uitext-sm-letter-spacing, 0px);
        height:     var(--chips-height-sm, 32px);
        padding:    var(--chips-padding-top-sm, 4px) var(--chips-padding-right-sm, 8px)
                    var(--chips-padding-bottom-sm, 4px) var(--chips-padding-left-sm, 8px);
      }

      .ads-chip-md {
        font-size:      var(--typeramp-uitext-md-font-size, 16px);
        line-height:    var(--typeramp-uitext-md-line-height, 24px);
        letter-spacing: var(--typeramp-uitext-md-letter-spacing, -0.16px);
        height:     var(--chips-height-md, 40px);
        padding:    var(--chips-padding-top-md, 4px) var(--chips-padding-right-md, 12px)
                    var(--chips-padding-bottom-md, 4px) var(--chips-padding-left-md, 12px);
      }

      .ads-chip-lg {
        font-size:      var(--typeramp-uitext-lg-font-size, 18px);
        line-height:    var(--typeramp-uitext-lg-line-height, 22px);
        letter-spacing: var(--typeramp-uitext-lg-letter-spacing, -0.18px);
        height:     var(--chips-height-lg, 52px);
        padding:    var(--chips-padding-top-lg, 4px) var(--chips-padding-right-lg, 16px)
                    var(--chips-padding-bottom-lg, 4px) var(--chips-padding-left-lg, 16px);
      }

      /* ── Variant backgrounds and rested borders ───────────────────────── */
      /* Text color uses the per-variant token; in light mode all resolve to
         --color-neutral-black. Dark mode overrides cascade from spec-tokens.css. */

      .ads-chip-brand {
        background-color: var(--chips-background-brand-rested);
        border-color:     var(--chips-border-brand-rested);
        color:            var(--chips-text-brand);
      }
      .ads-chip-neutral {
        background-color: var(--chips-background-neutral-rested);
        border-color:     var(--chips-border-neutral-rested);
        color:            var(--chips-text-neutral);
      }
      .ads-chip-success {
        background-color: var(--chips-background-success-rested);
        border-color:     var(--chips-border-success-rested);
        color:            var(--chips-text-success);
      }
      .ads-chip-warning {
        background-color: var(--chips-background-warning-rested);
        border-color:     var(--chips-border-warning-rested);
        color:            var(--chips-text-warning);
      }
      .ads-chip-critical {
        background-color: var(--chips-background-critical-rested);
        border-color:     var(--chips-border-critical-rested);
        color:            var(--chips-text-critical);
      }
      .ads-chip-info {
        background-color: var(--chips-background-info-rested);
        border-color:     var(--chips-border-info-rested);
        color:            var(--chips-text-info);
      }
      /* Inverse — transparent fill, white border and text.
         Designed for use on dark/brand/gradient surfaces: the surface shows
         through, and the white border and text carry legibility.
         Figma: Type=Inverse (the Chips Background, Border and Text Inverse variables). */
      .ads-chip-inverse {
        background-color: var(--chips-background-inverse-rested);
        border-color:     var(--chips-border-inverse-rested);
        color:            var(--chips-text-inverse);
      }

      /* ── Selected state ──────────────────────────────────────────────────── */
      /* Applied when <ads-chip selected> is set. Overrides the variant border
         with the --chips-border-{variant}-selectable colour. The edge is SM
         (2px, --chips-border-width-selected = Figma Chips/Border/Width/Selected).
         Figma draws one 2px inside stroke; here the 1px border stays (so the
         chip's size doesn't shift) and an inset shadow adds the remainder:
         --chips-border-width-selected minus --chips-border-width.
         Brand and neutral resolve to core purple (brand-core-400) in both modes.
         Background is variant-specific — in light mode the -selected token
         matches rested (no visible change); in dark mode each variant resolves
         to a distinct dark surface (see spec-tokens.css dark block).
         Inverse has its own rule below: a white border + inner shadow, since
         the brand purple would not read on dark/brand surfaces. */

      .ads-chip-selected {
        border-color: var(--chips-border-brand-selectable, #7500C0) !important;
        box-shadow: inset 0 0 0
          calc(var(--chips-border-width-selected, 2px) - var(--chips-border-width, 1px))
          var(--chips-border-brand-selectable, #7500C0);
      }

      .ads-chip-brand.ads-chip-selected    { background-color: var(--chips-background-brand-selected); }
      .ads-chip-neutral.ads-chip-selected {
        background-color: var(--chips-background-neutral-selected);
        border-color: var(--chips-border-neutral-selectable, #7500C0) !important;
        box-shadow: inset 0 0 0
          calc(var(--chips-border-width-selected, 2px) - var(--chips-border-width, 1px))
          var(--chips-border-neutral-selectable, #7500C0);
      }

      /* Status variants — border and inner shadow use --chips-border-{variant}-selectable,
         which resolves to --color-brand-core-400 in light mode and the variant hover
         border color in dark mode. Background uses the variant selected token. */
      .ads-chip-success.ads-chip-selected {
        background-color: var(--chips-background-success-selected);
        border-color: var(--chips-border-success-selectable) !important;
        box-shadow: inset 0 0 0
          calc(var(--chips-border-width-selected, 2px) - var(--chips-border-width, 1px))
          var(--chips-border-success-selectable);
      }
      .ads-chip-warning.ads-chip-selected {
        background-color: var(--chips-background-warning-selected);
        border-color: var(--chips-border-warning-selectable) !important;
        box-shadow: inset 0 0 0
          calc(var(--chips-border-width-selected, 2px) - var(--chips-border-width, 1px))
          var(--chips-border-warning-selectable);
      }
      .ads-chip-critical.ads-chip-selected {
        background-color: var(--chips-background-critical-selected);
        border-color: var(--chips-border-critical-selectable) !important;
        box-shadow: inset 0 0 0
          calc(var(--chips-border-width-selected, 2px) - var(--chips-border-width, 1px))
          var(--chips-border-critical-selectable);
      }
      /* Inverse — core purple 400 fill + white SM (2px) edge (Figma
         Type=Inverse, State=Selected: Chips/Background/Inverse/Selected,
         Chips/Border/Inverse/Selectable, Chips/Border/Width/Selected).
         Same 1px border + inset remainder as the other variants. */
      .ads-chip-inverse.ads-chip-selected {
        background-color: var(--chips-background-inverse-selected, #7500C0);
        border-color: var(--chips-border-inverse-selectable, #FFFFFF) !important;
        box-shadow: inset 0 0 0
          calc(var(--chips-border-width-selected, 2px) - var(--chips-border-width, 1px))
          var(--chips-border-inverse-selectable, #FFFFFF);
      }
      .ads-chip-info.ads-chip-selected {
        background-color: var(--chips-background-info-selected);
        border-color: var(--chips-border-info-selectable) !important;
        box-shadow: inset 0 0 0
          calc(var(--chips-border-width-selected, 2px) - var(--chips-border-width, 1px))
          var(--chips-border-info-selectable);
      }

      /* ── Selectable chip — hover border per variant ───────────────────── */
      /* :host(.chip--selectable) scopes these rules to when the host element
         carries the chip--selectable class (set by the demo or consumer JS).
         Uses the same hover token as the destructive (actionable) hover state
         so both interaction modes feel visually consistent. */

      :host(.chip--selectable) .ads-chip-brand:hover       { border-color: var(--chips-border-brand-hover); }
      :host(.chip--selectable) .ads-chip-neutral:hover     { border-color: var(--chips-border-neutral-hover); }
      :host(.chip--selectable) .ads-chip-success:hover     { border-color: var(--chips-border-success-hover); }
      :host(.chip--selectable) .ads-chip-warning:hover     { border-color: var(--chips-border-warning-hover); }
      :host(.chip--selectable) .ads-chip-critical:hover    { border-color: var(--chips-border-critical-hover); }
      :host(.chip--selectable) .ads-chip-info:hover        { border-color: var(--chips-border-info-hover); }
      :host(.chip--selectable) .ads-chip-inverse:hover     {
        background-color: var(--chips-background-inverse-hover);
        border-color:     var(--chips-border-inverse-hover);
      }

      /* ── Actionable (destructive) chip — hover/focus border per variant ── */
      /* Hover activates only when the cursor is over the dismiss button itself
         (:has(.action-btn:hover)), not the chip body. This distinguishes the
         destructive intent from casual chip inspection.
         Focus-within fires when the dismiss button receives keyboard focus —
         the dismiss button is the only focusable child, so this is equivalent
         to "dismiss button focused". */

      .ads-chip-brand.ads-chip-action:has(.action-btn:hover),
      .ads-chip-brand.ads-chip-action:focus-within {
        border-color: var(--chips-border-brand-hover);
      }
      .ads-chip-neutral.ads-chip-action:has(.action-btn:hover),
      .ads-chip-neutral.ads-chip-action:focus-within {
        border-color: var(--chips-border-neutral-hover);
      }
      .ads-chip-success.ads-chip-action:has(.action-btn:hover),
      .ads-chip-success.ads-chip-action:focus-within {
        border-color: var(--chips-border-success-hover);
      }
      .ads-chip-warning.ads-chip-action:has(.action-btn:hover),
      .ads-chip-warning.ads-chip-action:focus-within {
        border-color: var(--chips-border-warning-hover);
      }
      .ads-chip-critical.ads-chip-action:has(.action-btn:hover),
      .ads-chip-critical.ads-chip-action:focus-within {
        border-color: var(--chips-border-critical-hover);
      }
      .ads-chip-info.ads-chip-action:has(.action-btn:hover),
      .ads-chip-info.ads-chip-action:focus-within {
        border-color: var(--chips-border-info-hover);
      }
      .ads-chip-inverse.ads-chip-action:has(.action-btn:hover),
      .ads-chip-inverse.ads-chip-action:focus-within {
        background-color: var(--chips-background-inverse-hover);
        border-color:     var(--chips-border-inverse-hover);
      }


      /* ── Label ─────────────────────────────────────────────────────────── */
      /* min-width: 0 lets the label shrink inside the flex row so a label
         wider than --chips-max-width truncates instead of overflowing. */
      .chip-label {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      /* ── Dismiss button ───────────────────────────────────────────────── */

      /* Figma: _Base/Close Icon — State = Rested / Hover / Focus, Inverse.
         A 16px square (Chips/Icon/Width/MD and Height/MD) with square corners
         (--global-corners-square). The chip's border also takes its hover
         colour while the button is hovered or focused (rules above).         */
      .action-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width:  var(--chips-icon-width-md, 16px);
        height: var(--chips-icon-height-md, 16px);
        padding: 0;
        background: transparent;
        border: none;
        border-radius: var(--global-corners-square, 0px);
        cursor: pointer;
        color: inherit;
        line-height: 1;
        flex-shrink: 0;   /* never squeezed by a long, truncating label */
        transition:
          background-color var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1)),
          box-shadow       var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1));
      }

      /* Hover — a light square behind the × (Chips/Close/Background/Hover). */
      .action-btn:hover {
        background-color: var(--chips-close-background-hover, rgba(0, 0, 0, 0.1));
      }
      .ads-chip-inverse .action-btn:hover {
        background-color: var(--chips-close-background-inverse-hover, rgba(255, 255, 255, 0.2));
      }

      /* Focus — the Figma "Action/Focus Outline Brand" effect on the button
         itself (it is the focused element): glow, white inner ring, brand
         outer ring (box-shadow lists the top layer first).                  */
      .action-btn:focus-visible {
        outline: none;
        box-shadow:
          var(--focusblock-glow, 0 0 1px 2px rgba(161, 0, 255, 0.25)),
          0 0 0 var(--focusblock-outline-inner-border, 2px) var(--focusblock-outline-inner-color, #FFFFFF),
          0 0 0 var(--focusblock-outline-outer-spread, 4px) var(--focusblock-outline-outer-color-brand, #A100FF);
      }

      /* ── Slotted avatar / icon ────────────────────────────────────────── */
      /* All three sizes share the same 16px icon size per the token spec. */

      ::slotted([slot="icon"]) {
        width:  var(--chips-icon-width-md, 16px);
        height: var(--chips-icon-height-md, 16px);
        display: inline-flex;
        align-items: center;
        flex-shrink: 0;
      }

      ::slotted([slot="avatar"]) {
        display: inline-flex;
        align-items: center;
        flex-shrink: 0;
      }
    `;
  }
}

customElements.define('ads-chip', AdsChip);
