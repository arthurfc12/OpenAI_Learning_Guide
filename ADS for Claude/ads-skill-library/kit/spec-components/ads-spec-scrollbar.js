/**
 * ADS Scrollbar — <ads-scrollbar>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * A custom-styled scroll container for use across Accenture products.
 * Wraps any content and applies ADS-compliant scrollbar styling to the
 * scrollable area. Does not replace the standard browser scrollbar on the
 * page — it only styles the scrollbar within the component's content slot.
 *
 * Native Custom Element, shadow DOM. The internal scroll container receives
 * custom webkit scrollbar pseudo-element styling (Chrome/Edge/Safari) and
 * the standardised scrollbar-color/scrollbar-width properties (Firefox).
 *
 * CSS custom properties cascade from spec-tokens.css through the shadow
 * boundary automatically — no extra wiring needed for theming or dark mode.
 *
 * Attributes:
 *   variant  {string}  "brand" | "neutral"
 *            Default: "brand"
 *            "brand" — ADS purple thumb (--color-brand-core-300 rested).
 *            "neutral" — Neutral gray thumb (--color-neutral-400 rested light,
 *            --color-neutral-200 rested dark).
 *
 *   size     {string}  "sm" | "md" | "lg"
 *            Default: "md"
 *            Controls the minimum height (and width, for horizontal) of the
 *            scrollbar thumb/slider:
 *              sm = 16 px  — for very large content areas
 *              md = 48 px  — default
 *              lg = 160 px — for small content areas with light scroll
 *
 * Slots:
 *   (default) — The scrollable content. All direct children are slotted in
 *   and scroll inside the 8 px-wide ADS scrollbar container.
 *
 * Sizing:
 *   The component renders as display:block and fills 100% of the host
 *   element's height. Set the desired viewport height on the <ads-scrollbar>
 *   element from outside:
 *     <ads-scrollbar style="height: 200px;" variant="brand">...</ads-scrollbar>
 *
 * Dark mode:
 *   Add data-theme="dark" to any ancestor element. Token values for the
 *   track background and thumb colors shift automatically:
 *   - Track:  neutral-200 → neutral-400
 *   - Brand thumb rested: brand-core-300 (unchanged)
 *   - Brand thumb hover/active: brand-core-400 → brand-core-200 (lighter)
 *   - Neutral thumb rested: neutral-400 → neutral-200 (lighter)
 *   - Neutral thumb hover/active: neutral-500 → neutral-100 (lighter)
 *
 * Usage:
 *   <!-- Vertical scroll — brand, medium size -->
 *   <ads-scrollbar variant="brand" size="md" style="height: 200px;">
 *     <p>Long content here...</p>
 *   </ads-scrollbar>
 *
 *   <!-- Horizontal scroll — neutral -->
 *   <ads-scrollbar variant="neutral" size="md" style="height: 60px;">
 *     <div style="width: 1200px;">Wide content here...</div>
 *   </ads-scrollbar>
 *
 *   <!-- Dark mode — wrap in any ancestor with data-theme="dark" -->
 *   <div data-theme="dark">
 *     <ads-scrollbar variant="brand" style="height: 200px;">...</ads-scrollbar>
 *   </div>
 */

class AdsScrollbar extends HTMLElement {

  // ─── Observed attributes ──────────────────────────────────────────────────
  static get observedAttributes() {
    return ['variant', 'size'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  // ─── Attribute accessors ──────────────────────────────────────────────────

  /** @returns {"brand"|"neutral"} */
  get variant() { return this.getAttribute('variant') || 'brand'; }

  /** @returns {"sm"|"md"|"lg"} */
  get size() { return this.getAttribute('size') || 'md'; }

  // ─── Lifecycle ────────────────────────────────────────────────────────────

  connectedCallback() {
    this._buildShadow();
  }

  attributeChangedCallback() {
    // Re-render only once connected — avoids a no-op render during construction.
    if (this.isConnected) this._buildShadow();
  }

  // ─── Private — rendering ─────────────────────────────────────────────────

  /** Replaces the entire shadow DOM with fresh CSS + HTML. */
  _buildShadow() {
    this.shadowRoot.innerHTML = `<style>${this._css()}</style>${this._html()}`;
  }

  /** The scrollable wrapper that receives all slot content. */
  _html() {
    return `<div class="scrollbar-wrap"><slot></slot></div>`;
  }

  _css() {
    const { variant, size } = this;

    return `
      /* Host fills the height set by the consumer (e.g. style="height: 200px;"). */
      :host {
        display: block;
        overflow: hidden;
      }

      /* ── Scroll container ────────────────────────────────────────────────── */
      /* overflow:auto shows scrollbars only when content overflows.            */
      /* height/width:100% fills whatever dimensions the host provides.         */

      .scrollbar-wrap {
        overflow: auto;
        height: 100%;
        width:  100%;

      }

      /* ── Firefox (scrollbar-color standard) ──────────────────────────── */
      /* Two-value: thumb-color track-color. No hover/active state support.
         Applied only where ::-webkit-scrollbar is unsupported: when these
         two properties are set, current Chrome/Edge use them INSTEAD of the
         ::-webkit-scrollbar rules below and render a native rounded thumb. */
      @supports not selector(::-webkit-scrollbar) {
        .scrollbar-wrap {
          scrollbar-width: thin;
          scrollbar-color: var(--scrollbar-slider-background-${variant}-rested)
                           var(--scrollbar-background);
        }
      }

      /* ── Webkit scrollbar (Chrome / Edge / Safari) ─────────────────────── */
      /* All --scrollbar-* sizing tokens are px lengths; wrap in px. */

      /* Track width / height */
      .scrollbar-wrap::-webkit-scrollbar {
        width:  var(--scrollbar-slider-width, 8px);  /* 8px for vertical   */
        height: var(--scrollbar-slider-width, 8px);  /* 8px for horizontal */
      }

      /* Track background rail */
      .scrollbar-wrap::-webkit-scrollbar-track {
        background:    var(--scrollbar-background);
        border-radius: 0; /* ADS scrollbar is always square — no token rounding */
      }

      /* Thumb (draggable handle) — rested state */
      .scrollbar-wrap::-webkit-scrollbar-thumb {
        background:    var(--scrollbar-slider-background-${variant}-rested);
        border-radius: 0; /* ADS scrollbar is always square — no token rounding */
        border:        0; /* removes the implicit transparent border Chrome adds,
                             which would otherwise prevent the thumb from filling
                             the full track width edge-to-edge */

        /* min-height/min-width prevent the thumb from collapsing to nothing     */
        /* on very large content. The size attribute picks the right token.       */
        min-height: var(--scrollbar-slider-height-${size}, 48px);
        min-width:  var(--scrollbar-slider-height-${size}, 48px);
      }

      /* Thumb — hover state */
      .scrollbar-wrap::-webkit-scrollbar-thumb:hover {
        background: var(--scrollbar-slider-background-${variant}-hover);
      }

      /* Thumb — active/selected state (mousedown on thumb) */
      .scrollbar-wrap::-webkit-scrollbar-thumb:active {
        background: var(--scrollbar-slider-background-${variant}-selected);
      }

      /* Corner where vertical and horizontal scrollbars meet */
      .scrollbar-wrap::-webkit-scrollbar-corner {
        background: var(--scrollbar-background);
      }
    `;
  }
}

customElements.define('ads-scrollbar', AdsScrollbar);
