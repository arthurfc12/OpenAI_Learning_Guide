/**
 * ads-loader — ADS Loading Indicator web component
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * Built as a native Custom Element, following the same component structure
 * as ads-spec-product-lockup.js (class extends HTMLElement, attachShadow, observedAttributes,
 * connectedCallback, attributeChangedCallback, _render(), _styles(), _escapeHtml()).
 *
 * Renders a double-ring spinner: an outer ring that rotates clockwise at 1s and an
 * inner ring that rotates counter-clockwise at 0.5s. This two-ring contra-rotation
 * is the ADS Loading Indicator pattern from Storybook.
 *
 * RENDERING APPROACH — conic-gradient + radial-gradient mask:
 * Each ring is a full circle element whose background is a conic-gradient
 * (one hard colour stop followed by transparent). A radial-gradient mask
 * carves a hole through the centre, leaving a coloured annulus. The
 * conic-gradient hard stop creates a radial cut — a line from the element
 * centre to its edge — which reads as a sharp, angled arc end. This differs
 * from the earlier border approach, which produced flat (tangential) ends.
 *
 * WHY SIBLING ELEMENTS (not ::after):
 * CSS mask applied to a parent clips all descendants including ::after.
 * The outer ring's mask (which cuts out the centre) would make the inner
 * ring invisible if the inner ring were an ::after pseudo-element. Using
 * sibling .loader__outer and .loader__inner elements inside a .loader__rings
 * wrapper gives each ring an independent mask with no interference.
 *
 * MOTION — ADS slow bezier curve:
 * Both rings use cubic-bezier(0.77, 0, 0.18, 1), which maps to the ADS
 * --motion-slow-bezier-a/b/c/d tokens. cubic-bezier() does not accept
 * CSS custom properties at parse time, so the values are hardcoded and
 * annotated. This curve starts each revolution slowly, accelerates sharply
 * through the midpoint, and arrives with deliberate momentum. With the two
 * rings running at different durations (1s outer, 0.5s inner), they
 * produce a phase-offset rhythm that feels weighted and organic.
 *
 * All visual values (ring dimensions, colours, typography, gap) are sourced
 * from CSS custom properties defined in spec-tokens.css — they cascade
 * through the shadow boundary automatically.
 *
 * Attributes:
 *   label       string                              default: "Loading"
 *               The accessible label text. Always present in the DOM for screen readers;
 *               visual visibility is controlled by the `show-label` attribute.
 *
 *   size        "xxs" | "xs" | "sm" | "md" | "lg"  default: "md"
 *               Controls ring dimensions and label typography via size-specific tokens.
 *               Note: xxs and xs share the xs type ramp, matching the Storybook spec.
 *
 *   variant     "brand" | "neutral" | "inverse"     default: "brand"
 *               Controls ring colours via variant-specific tokens. Use "inverse" on
 *               dark/brand-colour surfaces.
 *
 *   show-label  boolean attribute (presence = true)  default: absent
 *               When present, the label text is visible alongside the spinner.
 *               When absent, the label is visually hidden but remains in the DOM for
 *               screen readers (using the standard sr-only clip technique).
 *
 * Usage:
 *   <!-- Minimal — spinner only, screen-reader label "Loading" -->
 *   <ads-loader></ads-loader>
 *
 *   <!-- Large brand spinner with visible label -->
 *   <ads-loader size="lg" variant="brand" show-label label="Saving…"></ads-loader>
 *
 *   <!-- Inverse on a dark background -->
 *   <ads-loader variant="inverse" show-label label="Please wait"></ads-loader>
 */

class AdsLoader extends HTMLElement {

  // ─── Observed attributes ─────────────────────────────────────────────
  // Mirrors @property() declarations in a Lit component. Any change to
  // these attributes triggers attributeChangedCallback → re-render.

  static get observedAttributes() {
    return ['label', 'size', 'variant', 'show-label'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  // ─── Typed attribute getters ─────────────────────────────────────────
  // Equivalent to @property() with type coercion in Lit.

  get _label()     { return this.getAttribute('label')   || 'Loading'; }
  get _size()      { return this.getAttribute('size')    || 'md'; }
  get _variant()   { return this.getAttribute('variant') || 'brand'; }

  // Boolean attribute: present in the DOM = true, absent = false.
  // This matches the HTML spec pattern used by attributes like `disabled` and `hidden`.
  get _showLabel() { return this.hasAttribute('show-label'); }

  // ─── Lifecycle ───────────────────────────────────────────────────────

  connectedCallback() {
    this._render();
  }

  attributeChangedCallback() {
    // Guard: only update after the first render has run.
    if (this.shadowRoot.childElementCount) {
      this._render();
    }
  }

  // ─── Render ──────────────────────────────────────────────────────────
  // Mirrors Lit's render() method. Rebuilds the full shadow DOM on each
  // attribute change — safe here because the component is purely visual
  // (no interaction state, event listeners, or timers to preserve).

  _render() {
    // Validate size and variant against allowed values; fall back to defaults
    // so an invalid attribute never produces a broken or unstyled component.
    const VALID_SIZES    = ['xxs', 'xs', 'sm', 'md', 'lg'];
    const VALID_VARIANTS = ['brand', 'neutral', 'inverse'];

    const size    = VALID_SIZES.includes(this._size)       ? this._size    : 'md';
    const variant = VALID_VARIANTS.includes(this._variant) ? this._variant : 'brand';

    // Label visibility: when show-label is absent the text is visually hidden
    // but still present in the DOM so screen readers announce it.
    const labelClass = this._showLabel
      ? 'loader__label'
      : 'loader__label loader__label--hidden';

    this.shadowRoot.innerHTML = `
      <style>${this._styles()}</style>

      <div class="loader loader--${variant} loader--${size}"
           part="base"
           role="status"
           aria-live="polite"
           aria-busy="true">

        <!--
          .loader__rings wraps both ring elements so each can have an
          independent mask. Using sibling spans instead of ::after prevents
          the outer ring's mask from clipping the inner ring (CSS mask
          applies to all descendants, which would hide the inner ring inside
          the outer ring's transparent centre hole).
        -->
        <span class="loader__rings" aria-hidden="true">
          <span class="loader__outer"></span>
          <span class="loader__inner"></span>
        </span>

        <!-- Always in the DOM; .loader__label--hidden clips it visually when show-label is absent -->
        <span class="${labelClass}">${this._escapeHtml(this._label)}</span>

      </div>
    `;
  }

  // ─── Styles ──────────────────────────────────────────────────────────
  // Mirrors static styles = [...] in a Lit component. All var(--*) references
  // resolve from the host document's spec-tokens.css — CSS custom properties
  // cascade through shadow boundaries automatically.
  //
  // Ring rendering: conic-gradient (colour arc) + radial-gradient mask (ring shape).
  // Each ring element is a circle with a conic-gradient background. The mask
  // cuts a hole through the centre, leaving a coloured annulus. The conic hard
  // stop produces a radial cut = sharp, angled arc ends.
  //
  // Motion: cubic-bezier(0.77, 0, 0.18, 1) = --motion-slow-bezier-a/b/c/d.
  // Cannot use var() inside cubic-bezier() at parse time — values hardcoded.
  //
  // Structure:
  //   .loader__rings  — flex wrapper; sized to outer ring dimensions per size.
  //   .loader__outer  — absolute-fill (inset:0); outer arc, clockwise 1s.
  //   .loader__inner  — flex-centred sibling; inner arc, counter-clockwise 0.5s.

  _styles() {
    return `
      :host {
        display: inline-flex;
        box-sizing: border-box;
      }

      *, *::before, *::after { box-sizing: inherit; }

      .loader {
        display: inline-flex;
        align-items: center;
        font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
        font-weight: var(--font-weight-regular);
        white-space: nowrap;
        vertical-align: baseline;
        color: var(--global-text-body-color-primary);
      }

      /* ── Rings wrapper ──────────────────────────────────────────── */
      /* flex centres .loader__inner; position:relative anchors .loader__outer. */

      .loader__rings {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }

      /* ── Outer ring ─────────────────────────────────────────────── */
      /* Fills the wrapper via inset:0. conic-gradient arc starts at 0° (top)
         and sweeps 210°. Mask carves a centre hole using --loader-outer-border
         (set on .loader--{size} and cascaded down). */

      .loader__outer {
        position: absolute;
        inset: 0;
        border-radius: 50%;
        animation: loader-rotation 1s linear infinite;
        /* linear + sinusoidal keyframes = smooth speed variation, no dead stop */
        -webkit-mask: radial-gradient(farthest-side,
          transparent calc(100% - var(--loader-outer-border)),
          #000        calc(100% - var(--loader-outer-border) + 0.5px));
        mask: radial-gradient(farthest-side,
          transparent calc(100% - var(--loader-outer-border)),
          #000        calc(100% - var(--loader-outer-border) + 0.5px));
      }

      /* ── Inner ring ─────────────────────────────────────────────── */
      /* Centred by parent flexbox. Arc starts at 180° offset (bottom) so
         the two arcs are visually separated at t=0. 150° arc vs outer 210°.
         Runs counter-clockwise at half the duration. */

      .loader__inner {
        border-radius: 50%;
        flex-shrink: 0;
        animation: loader-rotation-back 0.5s linear infinite;
        -webkit-mask: radial-gradient(farthest-side,
          transparent calc(100% - var(--loader-inner-border)),
          #000        calc(100% - var(--loader-inner-border) + 0.5px));
        mask: radial-gradient(farthest-side,
          transparent calc(100% - var(--loader-inner-border)),
          #000        calc(100% - var(--loader-inner-border) + 0.5px));
      }

      /* ── Label — visually hidden (sr-only) state ───────────────── */

      .loader__label--hidden {
        position: absolute;
        width: 1px; height: 1px;
        margin: -1px; padding: 0; border: 0;
        clip: rect(0, 0, 0, 0);
        overflow: hidden; white-space: nowrap;
      }

      /* ── Keyframes — sinusoidal speed modulation ───────────────── */
      /* θ(t) = 360 × (t − 0.25/(2π)·sin(2πt)); speed ±25%, never stops.
         Speed at loop boundary = 75% of avg → seamless loop transition.
         Values: 0° → 76° → 180° → 284° → 360° */

      @keyframes loader-rotation {
        0%   { transform: rotate(0deg); }
        25%  { transform: rotate(76deg); }
        50%  { transform: rotate(180deg); }
        75%  { transform: rotate(284deg); }
        100% { transform: rotate(360deg); }
      }

      @keyframes loader-rotation-back {
        0%   { transform: rotate(0deg); }
        25%  { transform: rotate(-76deg); }
        50%  { transform: rotate(-180deg); }
        75%  { transform: rotate(-284deg); }
        100% { transform: rotate(-360deg); }
      }

      /* ── Sizes ──────────────────────────────────────────────────── */
      /* --loader-outer-border and --loader-inner-border are set on the
         size modifier so they cascade to both ring children for masking.
         xxs shares gap-xs (no xxs gap token exists). */

      .loader--xxs { gap: var(--loadingindicator-gap-xs); font-size: var(--typeramp-body-xs-font-size); line-height: var(--typeramp-body-xs-line-height); --loader-outer-border: var(--loadingindicator-outer-border-xxs); --loader-inner-border: var(--loadingindicator-inner-border-xxs); }
      .loader--xs  { gap: var(--loadingindicator-gap-xs); font-size: var(--typeramp-body-xs-font-size); line-height: var(--typeramp-body-xs-line-height); --loader-outer-border: var(--loadingindicator-outer-border-xs); --loader-inner-border: var(--loadingindicator-inner-border-xs); }
      .loader--sm  { gap: var(--loadingindicator-gap-sm); font-size: var(--typeramp-body-sm-font-size); line-height: var(--typeramp-body-sm-line-height); --loader-outer-border: var(--loadingindicator-outer-border-sm); --loader-inner-border: var(--loadingindicator-inner-border-sm); }
      .loader--md  { gap: var(--loadingindicator-gap-md); font-size: var(--typeramp-body-md-font-size); line-height: var(--typeramp-body-md-line-height); --loader-outer-border: var(--loadingindicator-outer-border-md); --loader-inner-border: var(--loadingindicator-inner-border-md); }
      .loader--lg  { gap: var(--loadingindicator-gap-lg); font-size: var(--typeramp-body-lg-font-size); line-height: var(--typeramp-body-lg-line-height); --loader-outer-border: var(--loadingindicator-outer-border-lg); --loader-inner-border: var(--loadingindicator-inner-border-lg); }

      /* Rings wrapper — sized to outer ring dimensions */
      .loader--xxs .loader__rings { width: var(--loadingindicator-outer-width-xxs); height: var(--loadingindicator-outer-height-xxs); }
      .loader--xs  .loader__rings { width: var(--loadingindicator-outer-width-xs); height: var(--loadingindicator-outer-height-xs); }
      .loader--sm  .loader__rings { width: var(--loadingindicator-outer-width-sm); height: var(--loadingindicator-outer-height-sm); }
      .loader--md  .loader__rings { width: var(--loadingindicator-outer-width-md); height: var(--loadingindicator-outer-height-md); }
      .loader--lg  .loader__rings { width: var(--loadingindicator-outer-width-lg); height: var(--loadingindicator-outer-height-lg); }

      /* Inner ring — sized to inner ring dimensions */
      .loader--xxs .loader__inner { width: var(--loadingindicator-inner-width-xxs); height: var(--loadingindicator-inner-height-xxs); }
      .loader--xs  .loader__inner { width: var(--loadingindicator-inner-width-xs); height: var(--loadingindicator-inner-height-xs); }
      .loader--sm  .loader__inner { width: var(--loadingindicator-inner-width-sm); height: var(--loadingindicator-inner-height-sm); }
      .loader--md  .loader__inner { width: var(--loadingindicator-inner-width-md); height: var(--loadingindicator-inner-height-md); }
      .loader--lg  .loader__inner { width: var(--loadingindicator-inner-width-lg); height: var(--loadingindicator-inner-height-lg); }

      /* ── Variants — conic-gradient arcs with tapered ends ──────── */
      /* 4-stop gradients fade transparent→color→color→transparent.
         Combined with the thin ring mask, each arc appears to taper to
         a fine point at both tips rather than having flat/hard ends.
         Outer: 210° arc, 25° taper each end → 160° solid body.
         Inner: 150° arc, 20° taper each end → 110° solid body.
         Token source: --loadingindicator-color-{variant}-{outer|inner} */

      .loader--brand .loader__outer   { background: conic-gradient(transparent 0deg, var(--loadingindicator-color-brand-outer) 25deg, var(--loadingindicator-color-brand-outer) 185deg, transparent 210deg); }
      .loader--brand .loader__inner   { background: conic-gradient(from 180deg, transparent 0deg, var(--loadingindicator-color-brand-inner) 20deg, var(--loadingindicator-color-brand-inner) 130deg, transparent 150deg); }

      .loader--neutral .loader__outer { background: conic-gradient(transparent 0deg, var(--loadingindicator-color-neutral-outer) 25deg, var(--loadingindicator-color-neutral-outer) 185deg, transparent 210deg); }
      .loader--neutral .loader__inner { background: conic-gradient(from 180deg, transparent 0deg, var(--loadingindicator-color-neutral-inner) 20deg, var(--loadingindicator-color-neutral-inner) 130deg, transparent 150deg); }

      /* Inverse label text is also white — this variant is for dark/brand surfaces. */
      .loader--inverse { color: var(--color-neutral-white); }
      .loader--inverse .loader__outer { background: conic-gradient(transparent 0deg, var(--loadingindicator-color-inverse-outer) 25deg, var(--loadingindicator-color-inverse-outer) 185deg, transparent 210deg); }
      .loader--inverse .loader__inner { background: conic-gradient(from 180deg, transparent 0deg, var(--loadingindicator-color-inverse-inner) 20deg, var(--loadingindicator-color-inverse-inner) 130deg, transparent 150deg); }
    `;
  }

  // ─── Utilities ───────────────────────────────────────────────────────

  // Escapes user-supplied strings before injecting them into innerHTML.
  // Prevents XSS if label text ever comes from dynamic/external data.
  _escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }
}

// Register as <ads-loader> — mirrors customElements.define('ads-*', ...)
// from the Storybook component files.
customElements.define('ads-loader', AdsLoader);
