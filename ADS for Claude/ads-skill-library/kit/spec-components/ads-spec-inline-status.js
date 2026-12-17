/**
 * ADS Inline Status — <ads-inline-status>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * A compact inline message component that pairs a status icon with a short
 * descriptive label. Used to communicate critical, warning, success, or
 * informational state directly within a layout — adjacent to form fields,
 * inside cards, below inputs, or anywhere a brief in-context message is needed.
 *
 * Unlike the full Alert banner, Inline Status is embedded in content flow and
 * does not interrupt the page with an overlay or dismissible panel. It is
 * always visible and always tied to a specific piece of content nearby.
 *
 * Native Custom Element, shadow DOM. Mirrors the pattern used by all other
 * ADS components in this prototype (class extends HTMLElement,
 * observedAttributes + getters, innerHTML re-render on attribute change).
 * No external dependencies — no CDN imports, no build step required.
 * Load with a plain <script> tag.
 *
 * All visual values come from CSS custom properties in spec-tokens.css — they
 * cascade through the shadow boundary automatically. Length tokens are px
 * values and are used directly, e.g. var(--X, Npx).
 *
 * Attributes / Properties:
 *   variant  {string}  "critical" | "warning" | "success" | "info"
 *            Default: "info"
 *            Controls the border (dark mode) and icon color for the container.
 *            The container background is transparent for every variant.
 *            Each variant maps to a status semantic: critical = error/failure,
 *            warning = caution/degraded, success = confirmed/complete,
 *            info = neutral informational. Unknown values fall back to "info".
 *
 *   label    {string}  The message text displayed next to the icon.
 *            Default: "" (empty — component still renders, shows no text)
 *            Label text is HTML-escaped before rendering — safe to set from
 *            dynamic or untrusted data.
 *
 * Slots:
 *   default  Accepts a single SVG element (24×24, paths using fill="currentColor").
 *            The SVG is rendered inside the icon wrapper and inherits the icon
 *            tint from the --alertinline-icon-color-{variant} token via the
 *            parent's CSS `color`. If no SVG is slotted, the icon area still
 *            reserves space.
 *
 * CSS Parts:
 *   base   The outer container div (.alertinline) — for external style overrides.
 *   icon   The icon span wrapper (.alertinline__icon).
 *   label  The label span (.alertinline__label).
 *
 * Shadow DOM structure:
 *   <div class="alertinline alertinline--{variant}" part="base">
 *     <span class="alertinline__icon" part="icon"><slot></slot></span>
 *     <span class="alertinline__label" part="label">{label}</span>
 *   </div>
 *
 * Usage:
 *   <!-- Load once per page, after spec-tokens.css -->
 *   <script src="ads-spec-inline-status.js"></script>
 *
 *   <!-- Info variant (default) -->
 *   <ads-inline-status variant="info" label="New features available">
 *     <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
 *       <path fill="currentColor" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>
 *     </svg>
 *   </ads-inline-status>
 *
 *   <!-- Critical variant -->
 *   <ads-inline-status variant="critical" label="Form submission failed">
 *     <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
 *       <path fill="currentColor" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
 *     </svg>
 *   </ads-inline-status>
 *
 *   <!-- Dark mode — set data-theme="dark" on any ancestor element -->
 *   <div data-theme="dark">
 *     <ads-inline-status variant="success" label="Changes saved">
 *       <!-- SVG icon -->
 *     </ads-inline-status>
 *   </div>
 */

class AdsInlineStatus extends HTMLElement {

  // ─── Observed attributes ──────────────────────────────────────────────────
  // Changes to these trigger attributeChangedCallback → re-render.

  static get observedAttributes() {
    return ['variant', 'label'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  // ─── Attribute accessors ──────────────────────────────────────────────────

  /**
   * Validated variant — falls back to 'info' for any unrecognised value.
   * @returns {"critical"|"warning"|"success"|"info"}
   */
  get variant() {
    const v = this.getAttribute('variant');
    return ['critical', 'warning', 'success', 'info'].includes(v) ? v : 'info';
  }

  /** @returns {string} The label text. Empty string when attribute is absent. */
  get label() {
    const val = this.getAttribute('label');
    return val !== null ? val : '';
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

  /** Replaces the entire shadow DOM with fresh CSS + HTML on every state change. */
  _buildShadow() {
    this.shadowRoot.innerHTML = `<style>${this._css()}</style>${this._html()}`;
  }

  _html() {
    const variant = this.variant;
    return `
      <div class="alertinline alertinline--${variant}" part="base">
        <span class="alertinline__icon" part="icon"><slot></slot></span>
        <span class="alertinline__label" part="label">${this._escape(this.label)}</span>
      </div>
    `;
  }

  _css() {
    return `
      /* Host renders as inline-flex so the component sits naturally in text flow. */
      :host {
        display: inline-flex;
      }

      /* ── Container ───────────────────────────────────────────────────────────
         All --alertinline-* sizing tokens are px lengths; wrap each in
         var(--X, fallback) to produce a valid CSS length. The
         fallback values match the ADS spec (padding 8/16/8/8, border 1px). */

      .alertinline {
        display: inline-flex;
        align-items: center;

        /* 8px gap between icon and label. */
        gap: var(--spacing-8, 8px);

        /* Padding: 8px top/bottom, 16px right, 8px left. */
        padding-top:    var(--alertinline-container-padding-top, 8px);
        padding-right:  var(--alertinline-container-padding-right, 16px);
        padding-bottom: var(--alertinline-container-padding-bottom, 8px);
        padding-left:   var(--alertinline-container-padding-left, 8px);

        /* Corners — square (0) in ADS alertinline. */
        border-radius: var(--alertinline-container-corners, 0px);

        /* Border — always 1px solid; color varies by variant. */
        border-style: solid;
        border-width: var(--alertinline-container-border-width, 1px);
      }

      /* ── Per-variant: background + border-color ──────────────────────────────
         Background tokens resolve to transparent for every variant in both
         themes — the status icon carries the color signal. Borders are
         transparent in light mode; in dark mode the token cascade in
         spec-tokens.css sets them to the -300 status primitives. */

      .alertinline--critical {
        background:   var(--alertinline-container-background-critical);
        border-color: var(--alertinline-container-border-color-critical, transparent);
      }

      .alertinline--warning {
        background:   var(--alertinline-container-background-warning);
        border-color: var(--alertinline-container-border-color-warning, transparent);
      }

      .alertinline--success {
        background:   var(--alertinline-container-background-success);
        border-color: var(--alertinline-container-border-color-success, transparent);
      }

      .alertinline--info {
        background:   var(--alertinline-container-background-info);
        border-color: var(--alertinline-container-border-color-info, transparent);
      }

      /* ── Icon wrapper ────────────────────────────────────────────────────────
         flex-shrink: 0 prevents the icon from collapsing when label text is
         long. Variant modifier classes set the icon tint via the CSS color
         property; the slotted SVG uses fill="currentColor" to inherit it. */

      .alertinline__icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        width:  var(--alertinline-icon-width, 24px);
        height: var(--alertinline-icon-height, 24px);
      }

      /* Icon color scoped per variant via the container's modifier class. */
      .alertinline--critical .alertinline__icon { color: var(--alertinline-icon-color-critical); }
      .alertinline--warning  .alertinline__icon { color: var(--alertinline-icon-color-warning); }
      .alertinline--success  .alertinline__icon { color: var(--alertinline-icon-color-success); }
      .alertinline--info     .alertinline__icon { color: var(--alertinline-icon-color-info); }

      /* Scale the slotted SVG to fill the icon wrapper exactly. */
      ::slotted(svg) {
        display: block;
        width: 100%;
        height: 100%;
      }

      /* ── Label ───────────────────────────────────────────────────────────────
         Body SM: 14px / 22px line-height — matches the alertinline text token spec. */

      .alertinline__label {
        color:       var(--alertinline-text-color);
        font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
        font-size:   var(--typeramp-body-sm-font-size, 14px);
        line-height: var(--typeramp-body-sm-line-height, 22px);
        font-weight: var(--font-weight-regular);
      }
    `;
  }

  /** HTML-escapes label text to prevent injection via the attribute. */
  _escape(str) {
    return String(str)
      .replace(/&/g,  '&amp;')
      .replace(/</g,  '&lt;')
      .replace(/>/g,  '&gt;')
      .replace(/"/g,  '&quot;');
  }
}

customElements.define('ads-inline-status', AdsInlineStatus);
