/**
 * ADS Input Label — <ads-input-label>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * Renders an accessible <label> element with optional Required / Optional
 * indicators and an optional tooltip trigger button for inline contextual help.
 *
 * LIGHT DOM — no shadow root.
 * The HTML spec requires a <label for="…"> and its target <input id="…"> to
 * share the same document tree (or the same shadow root). Shadow DOM breaks
 * this link — a label inside a shadow root cannot reference an input outside
 * it via the `for` attribute. This component therefore renders directly into
 * the host element's light DOM so the association always works, regardless of
 * where the associated input lives on the page.
 *
 * All visual styles come from --form-label-* CSS custom properties in
 * spec-tokens.css. Load with a plain <script src> tag — no build step,
 * no dependencies.
 *
 * Note: Lit 3.x is ESM-only and cannot be loaded via a plain <script src>
 * tag under the file:// protocol (Chrome blocks cross-origin ES module
 * imports between file:// URLs). This component uses the same vanilla
 * custom-element pattern as every other ADS component in this prototype
 * so it works without a local server or bundler.
 *
 * Attributes:
 *   label        {string}   Visible label text — always required for a
 *                           meaningful label. HTML-escaped before rendering.
 *   for          {string}   The `id` of the associated <input>. Maps directly
 *                           to the rendered <label for="…"> attribute.
 *   size         {string}   "sm" | "md" (default) | "lg"
 *                           SM = 14px / Regular — pairs with SM input height (32px).
 *                           MD = 14px / Regular — pairs with SM and MD input heights (default).
 *                           LG = 16px / Regular — pairs with LG input height (52px).
 *   required     {boolean}  Shows a red asterisk (*) required indicator.
 *                           Mutually exclusive with `optional` — if both are
 *                           set, `required` wins.
 *   optional     {boolean}  Shows "(Optional)" in muted neutral-400. Ignored
 *                           when `required` is also present.
 *   tooltip-text {string}   If non-empty, renders an info-icon trigger button
 *                           (Material Sharp action/info — 16px at SM / MD, 20px at
 *                           LG) at the far left of
 *                           the label, wrapped in <ads-tooltip>: hovering or
 *                           keyboard-focusing it shows this text in the ADS
 *                           cursor-following tooltip. Text is HTML-escaped.
 *                           Load ads-spec-tooltip.js on the page; without it the
 *                           icon still renders, with aria-label only.
 *   inverse      {boolean}  Inverse surface (brand / gradient / dark image):
 *                           label, "(Optional)", required asterisk and tooltip
 *                           icon all turn white (--form-label-*-inverse tokens).
 *                           Also applied automatically when the label sits
 *                           inside any [data-mode="inverse"] ancestor — the
 *                           same trigger ads-text-field uses. CSS-only: the
 *                           rules live with the .form-label styles in
 *                           style.css, so the attribute needs no re-render.
 *
 * Usage:
 *   <!-- Load once per page, after spec-tokens.css -->
 *   <script src="ads-spec-input-label.js"></script>
 *
 *   <!-- Label only (mandatory minimum) -->
 *   <ads-input-label label="Email address" for="email"></ads-input-label>
 *
 *   <!-- Required field -->
 *   <ads-input-label label="Full name" for="name" required></ads-input-label>
 *
 *   <!-- Optional field -->
 *   <ads-input-label label="Phone number" for="phone" optional></ads-input-label>
 *
 *   <!-- With inline help tooltip -->
 *   <ads-input-label
 *     label="Team name"
 *     for="team"
 *     required
 *     tooltip-text="Your team name appears on all shared reports.">
 *   </ads-input-label>
 *
 *   <!-- On an inverse surface (or inside [data-mode="inverse"]) -->
 *   <ads-input-label label="Full name" for="name" required inverse></ads-input-label>
 *
 *   <!-- Large size — pair with LG input height (64px) -->
 *   <ads-input-label label="Search" for="search" size="lg"></ads-input-label>
 */

(function () {
  // Guard: skip registration if already defined (e.g., script loaded twice).
  if (customElements.get('ads-input-label')) return;

  class AdsInputLabel extends HTMLElement {

    // ── Observed attributes ─────────────────────────────────────────────────
    // Changes to any of these trigger attributeChangedCallback → re-render.

    static get observedAttributes() {
      return ['label', 'for', 'size', 'required', 'optional', 'tooltip-text'];
    }

    // ── Attribute accessors ─────────────────────────────────────────────────

    /** Visible label text. Returns empty string when absent. */
    get label() {
      return this.getAttribute('label') || '';
    }

    /** The `id` of the associated input element. */
    get forAttr() {
      return this.getAttribute('for') || '';
    }

    /** Label size. Returns "lg", "sm", or "md" (default). */
    get size() {
      const s = this.getAttribute('size');
      return s === 'lg' ? 'lg' : s === 'sm' ? 'sm' : 'md';
    }

    /** True when the `required` boolean attribute is present. */
    get required() {
      return this.hasAttribute('required');
    }

    /**
     * True when `optional` is present AND `required` is absent.
     * required takes priority — if both are set, optional is suppressed.
     */
    get optional() {
      return !this.required && this.hasAttribute('optional');
    }

    /** Tooltip popover text. Returns empty string when absent. */
    get tooltipText() {
      return this.getAttribute('tooltip-text') || '';
    }

    // ── Lifecycle ───────────────────────────────────────────────────────────

    connectedCallback() {
      this._render();
    }

    attributeChangedCallback(name, oldVal, newVal) {
      // Avoid a no-op render during initial attribute setup before connection.
      if (this.isConnected && oldVal !== newVal) this._render();
    }

    // ── Private — rendering ─────────────────────────────────────────────────

    /**
     * Writes the full label HTML into the host element's inner DOM.
     * Called on connection and on every observed attribute change.
     * Re-wires the tooltip toggle after each render.
     */
    _render() {
      // CSS class — form-label--lg shifts to 16px/28lh; form-label--sm aliases the 14px base.
      const labelClass = this.size === 'lg'
        ? 'form-label form-label--lg'
        : this.size === 'sm'
        ? 'form-label form-label--sm'
        : 'form-label';

      // Tooltip trigger — an info icon button wrapped in <ads-tooltip>, which
      // owns the hover / focus reveal, cursor following and aria-describedby.
      // It sits OUTSIDE the <label> (as the row's first item) so the tooltip
      // text never becomes part of the label's accessible name, and so a click
      // on it doesn't also activate the labelled input.
      const tooltipBtn = this.tooltipText
        ? '<ads-tooltip class="form-label__tooltip" placement="top"'
          + ' tooltip-text="' + this._escape(this.tooltipText) + '">'
          + '<button slot="anchor" class="form-label__tooltip-btn" type="button"'
          + ' aria-label="More information">'
          // Material Sharp: action/info
          + '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">'
          + '<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>'
          + '</svg></button></ads-tooltip>'
        : '';

      // Required asterisk — aria-hidden because aria-required on the <input>
      // is the accessible signal; the asterisk is purely visual.
      const requiredMark = this.required
        ? '<span class="form-label__required" aria-hidden="true">*</span>'
        : '';

      // Optional indicator — only rendered when required is absent.
      const optionalMark = this.optional
        ? '<span class="form-label__optional">(Optional)</span>'
        : '';

      const forAttrHTML = this.forAttr ? ' for="' + this.forAttr + '"' : '';

      const labelHTML =
        '<label class="' + labelClass + '"' + forAttrHTML + '>'
          + requiredMark
          + this._escape(this.label)
          + optionalMark
        + '</label>';

      // Write into light DOM — no shadow root. With a tooltip, the icon and
      // the label share a flex row: [info icon] [*] Label (Optional).
      // form-label__row--lg steps the icon up one size (16px → 20px) to sit
      // with the 16px LG label text.
      const rowClass = 'form-label__row' + (this.size === 'lg' ? ' form-label__row--lg' : '');
      this.innerHTML = tooltipBtn
        ? '<span class="' + rowClass + '">' + tooltipBtn + labelHTML + '</span>'
        : labelHTML;
    }

    /**
     * HTML-escapes a string before inserting it into innerHTML.
     * Prevents injection via `label` or `tooltip-text` attributes.
     * @param {string} str
     * @returns {string}
     */
    _escape(str) {
      return String(str)
        .replace(/&/g,  '&amp;')
        .replace(/</g,  '&lt;')
        .replace(/>/g,  '&gt;')
        .replace(/"/g,  '&quot;');
    }
  }

  customElements.define('ads-input-label', AdsInputLabel);
})();
