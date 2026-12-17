/**
 * ads-divider — ADS Divider web component
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * Built as a native Custom Element, following the same component structure
 * as the Lit-based components in storybook-sample/assets/ (class extends
 * LitElement → class extends HTMLElement, @property decorators →
 * observedAttributes + getters, html`` template → innerHTML, static styles
 * → shadow DOM <style> injection).
 *
 * All visual values are sourced from CSS custom properties defined in
 * spec-tokens.css — they cascade through the shadow boundary automatically,
 * so no token values are hard-coded here.
 *
 * Attributes:
 *   orientation  "horizontal" | "vertical"         default: "horizontal"
 *   weight       "xs" | "sm" | "md" | "lg"         default: "sm"
 *   color        "100" | "200" | "300" | "400"     default: "200"
 *   mode         "default" | "inverse"              default: "default"
 *
 *   Weight → stroke width only:
 *     xs  --divider-width-xs (1px)
 *     sm  --divider-width-sm (2px)  ← default
 *     md  --divider-width-md (4px)
 *     lg  --divider-width-lg (8px)
 *
 *   Color → background color (independent of weight):
 *     100  --global-border-color-100  (lightest)
 *     200  --global-border-color-200  ← default
 *     300  --global-border-color-300
 *     400  --global-border-color-400  (darkest)
 *
 * Usage:
 *   <!-- Horizontal, weight sm (default) -->
 *   <ads-divider></ads-divider>
 *
 *   <!-- Vertical, weight md -->
 *   <ads-divider orientation="vertical" weight="md"></ads-divider>
 *
 *   <!-- Inverse (brand / gradient surface) -->
 *   <ads-divider mode="inverse"></ads-divider>
 */

class AdsDivider extends HTMLElement {

  // ─── Observed attributes ─────────────────────────────────────────────
  // Mirrors @property() declarations in a Lit component. Any change to
  // these attributes triggers attributeChangedCallback → re-render.

  static get observedAttributes() {
    return ['orientation', 'weight', 'color', 'mode'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  // ─── Typed attribute getters ─────────────────────────────────────────

  get _orientation() { return this.getAttribute('orientation') || 'horizontal'; }
  get _weight()      { return this.getAttribute('weight')      || 'sm'; }
  get _color()       { return this.getAttribute('color')       || '200'; }
  get _mode()        { return this.getAttribute('mode')        || 'default'; }

  // ─── Lifecycle ───────────────────────────────────────────────────────

  connectedCallback() {
    this._render();
  }

  attributeChangedCallback() {
    if (this.shadowRoot.childElementCount) {
      this._render();
    }
  }

  // ─── Render ──────────────────────────────────────────────────────────
  // The component renders a single <div> inside the shadow root. The
  // class combination mirrors the .divider .divider--{orientation}
  // .divider--{weight} (+ .divider--inverse) pattern from spec-tokens.css.

  _render() {
    const isVertical = this._orientation === 'vertical';
    const isInverse  = this._mode === 'inverse';

    // Build the class list — matches the host-page class pattern exactly.
    const dividerClasses = [
      'divider',
      `divider--${this._orientation}`,
      `divider--${this._weight}`,
      `divider--color-${this._color}`,
      isInverse ? 'divider--inverse' : ''
    ].filter(Boolean).join(' ');

    this.shadowRoot.innerHTML = `
      <style>${this._styles()}</style>
      <div class="${dividerClasses}"
           role="separator"
           aria-orientation="${this._orientation}"></div>
    `;
  }

  // ─── Styles ──────────────────────────────────────────────────────────
  // Mirrors static styles = [...] in a Lit component. Replicates the
  // .divider* rules from spec-tokens.css (lines ~3752–3801) inside the
  // shadow boundary. All var(--*) references resolve from the host
  // document's spec-tokens.css — CSS custom properties cascade through
  // shadow boundaries automatically.

  _styles() {
    return `
      /* ── Host sizing ────────────────────────────────────────────── */
      /* :host reflects how the element behaves in a flex/grid parent.
         Horizontal: block, fills container width.
         Vertical: inline-block, fills the available height of its
         container (parent must set an explicit height or be a flex row
         with align-items: stretch for this to take effect). */

      :host {
        display: block;
        flex-shrink: 0;
      }

      :host([orientation="vertical"]) {
        display: inline-block;
        height: 100%;
      }

      /* ── Divider base ───────────────────────────────────────────── */

      .divider {
        display: block;
        flex-shrink: 0;
      }

      /* ── Orientation ────────────────────────────────────────────── */

      .divider--horizontal { width: 100%; }
      .divider--vertical   { height: 100%; }

      /* ── Color — by color attribute value ──────────────────────── */
      /* Background is used (not the CSS border property) to match how
         the product-lockup's own divider consumes its colour token.
         Color and weight are independent: color sets the background;
         weight sets the stroke width only. */

      .divider--color-100 { background: var(--global-border-color-100); }
      .divider--color-200 { background: var(--global-border-color-200); }
      .divider--color-300 { background: var(--global-border-color-300); }
      .divider--color-400 { background: var(--global-border-color-400); }

      /* ── Weight — horizontal stroke height ──────────────────────── */

      .divider--xs.divider--horizontal { height: var(--divider-width-xs); }
      .divider--sm.divider--horizontal { height: var(--divider-width-sm); }
      .divider--md.divider--horizontal { height: var(--divider-width-md); }
      .divider--lg.divider--horizontal { height: var(--divider-width-lg); }

      /* ── Weight — vertical stroke width ─────────────────────────── */

      .divider--xs.divider--vertical { width: var(--divider-width-xs); }
      .divider--sm.divider--vertical { width: var(--divider-width-sm); }
      .divider--md.divider--vertical { width: var(--divider-width-md); }
      .divider--lg.divider--vertical { width: var(--divider-width-lg); }

      /* ── Inverse mode ───────────────────────────────────────────── */
      /* Overrides colour only — weight still controls stroke width.
         Fixed white regardless of theme, for brand/gradient surfaces. */

      .divider--inverse {
        background: var(--global-border-color-inverse);
      }
    `;
  }
}

// Register as <ads-divider> — mirrors customElements.define('ads-*', ...)
// from the Storybook component files.
customElements.define('ads-divider', AdsDivider);
