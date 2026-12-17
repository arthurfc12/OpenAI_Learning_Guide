/**
 * ADS Text Link — <ads-text-link>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 * Native Custom Element, shadow DOM. Mirrors the Lit-based pattern used by
 * other ADS web components: class extends HTMLElement, observedAttributes + getters
 * instead of @property decorators, innerHTML instead of html``, inline <style>
 * injection instead of static styles.
 *
 * All visual values come from CSS custom properties in spec-tokens.css —
 * they cascade through the shadow boundary automatically, so nothing is
 * hard-coded here.
 *
 * Attributes:
 *   label        Visible link text. Default: ""
 *   href         Link destination. Default: "#". Overridden to
 *                javascript:void(0); when inactive is set.
 *   size         "xs" | "sm" | "md" | "lg" | "xl" | "1xl" | "2xl" | "3xl". Default: "md"
 *   variant      "brand" | "brandalt" | "secondary" | "inverse". Default: "brand"
 *   inactive     Boolean (presence). Applies line-through decoration, sets
 *                aria-disabled="true", removes from tab order.
 *   prefix-icon  Boolean (presence). Prepends an arrow-right icon before the label.
 *   suffix-icon  Boolean (presence). Appends an arrow-right icon after the label.
 *
 * CSS Parts:
 *   base         The inner <a>. Target with ads-text-link::part(base) { }.
 *                Enables the "stretched link" card pattern — a consumer can
 *                expand the link's hit area over a whole card with
 *                ::part(base)::after { content: ""; position: absolute; inset: 0; }
 *                on a position: relative card, so the card is one click target
 *                and hovering anywhere on it shows the link's hover state.
 *
 * Usage:
 *   <!-- Basic link -->
 *   <ads-text-link label="Learn more" href="/about" variant="brand" size="md">
 *   </ads-text-link>
 *
 *   <!-- With suffix icon -->
 *   <ads-text-link label="View details" href="#" suffix-icon></ads-text-link>
 *
 *   <!-- Inactive (non-interactive) state -->
 *   <ads-text-link label="Unavailable" inactive></ads-text-link>
 *
 *   <!-- Inverse variant on dark surface (wrap ancestor in data-theme="dark") -->
 *   <div data-theme="dark" style="background:var(--color-neutral-black);padding:16px;">
 *     <ads-text-link label="Link text" variant="inverse" href="#"></ads-text-link>
 *   </div>
 */

class AdsTextLink extends HTMLElement {

  // ─── Observed attributes ──────────────────────────────────────────────────
  // Any change to these attributes triggers attributeChangedCallback → re-render.

  static get observedAttributes() {
    return ['label', 'href', 'target', 'size', 'variant', 'inactive', 'prefix-icon', 'suffix-icon'];
  }

  constructor() {
    super();
    // Open shadow root — CSS custom properties from spec-tokens.css cascade in
    // automatically; no extra wiring needed for theming or dark mode.
    this.attachShadow({ mode: 'open' });
  }

  // ─── Attribute accessors ──────────────────────────────────────────────────
  // Typed getters mirror @property() in Lit, making intent clear in _render().

  /** @returns {string} Visible link text */
  get label()      { return this.getAttribute('label')   || ''; }

  /** @returns {string} href destination (overridden to javascript:void(0); when inactive) */
  get href()       { return this.getAttribute('href')    || '#'; }

  /** @returns {'xs'|'sm'|'md'|'lg'|'xl'|'1xl'|'2xl'|'3xl'} Typography/icon-size tier */
  get size()       { return this.getAttribute('size')    || 'md'; }

  /** @returns {'brand'|'brandalt'|'secondary'|'inverse'} Visual variant */
  get variant()    { return this.getAttribute('variant') || 'brand'; }

  /** @returns {boolean} True when the inactive attribute is present */
  get inactive()   { return this.hasAttribute('inactive'); }

  /** @returns {string|null} Target browsing context — "_blank" opens a new tab */
  get target()     { return this.getAttribute('target') || null; }

  /** @returns {boolean} True when prefix-icon attribute is present */
  get prefixIcon() { return this.hasAttribute('prefix-icon'); }

  /** @returns {boolean} True when suffix-icon attribute is present */
  get suffixIcon() { return this.hasAttribute('suffix-icon'); }

  // ─── Lifecycle ────────────────────────────────────────────────────────────

  connectedCallback() {
    // Initial render when the element is added to the DOM.
    this._render();
  }

  attributeChangedCallback() {
    // Any attribute change requires a full re-render — the <a> element's class
    // list, href, aria attributes, and icon children all change together.
    if (this.isConnected) this._render();
  }

  // ─── Render ───────────────────────────────────────────────────────────────
  // Rebuilds the full shadow DOM on every attribute change. Safe because
  // re-renders are attribute-triggered (infrequent) and the element is small
  // (a single <a> with optional SVG icons).

  _render() {
    const { label, size, variant, inactive, prefixIcon, suffixIcon, target } = this;

    // When inactive, use javascript:void(0); so the link renders as an anchor
    // (preserving its visual role) but performs no navigation.
    const hrefAttr = inactive ? 'javascript:void(0);' : this._escapeAttr(this.href);

    // Whether any icon is present — affects the text-decoration rule at rested state.
    const hasIcon = prefixIcon || suffixIcon;

    // CSS class list for the inner <a> element.
    const classes = [
      'text-link',
      `text-link--${variant}`,
      `text-link--${size}`,
      hasIcon  ? 'text-link--has-icon'  : '',
      inactive ? 'text-link--inactive'  : '',
    ].filter(Boolean).join(' ');

    // Arrow-right SVG — used for both prefix and suffix icons. Material Sharp "arrow_forward".
    // aria-hidden: the link label is the accessible name; icons are purely decorative.
    const iconSvg = `<svg class="text-link__icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 11v2h12l-5.5 5.5 1.42 1.42L19.84 12l-7.92-7.92L10.5 5.5 16 11H4z"/></svg>`;

    // aria-disabled="true" + tabindex="-1":
    //   aria-disabled informs assistive technology the link is non-interactive.
    //   tabindex="-1" removes it from keyboard tab order.
    const ariaAttrs = inactive
      ? 'aria-disabled="true" tabindex="-1"'
      : '';

    // rel="noopener noreferrer" is added automatically when target="_blank"
    // to prevent the opened page from accessing window.opener (security best practice).
    const targetAttr = target ? `target="${this._escapeAttr(target)}"` : '';
    const relAttr    = target === '_blank' ? 'rel="noopener noreferrer"' : '';

    this.shadowRoot.innerHTML = `
      <style>${this._css()}</style>
      <a
        part="base"
        class="${classes}"
        href="${hrefAttr}"
        ${targetAttr}
        ${relAttr}
        ${ariaAttrs}
      >${prefixIcon ? iconSvg : ''}<span class="text-link__label">${this._escapeHtml(label)}</span>${suffixIcon ? iconSvg : ''}</a>
    `;
  }

  // ─── Styles ───────────────────────────────────────────────────────────────
  // All var(--*) references resolve from the host document's spec-tokens.css.
  // CSS custom properties cascade through shadow boundaries automatically.
  //
  // Token format notes:
  //   --typeramp-body-{size}-font-size / line-height → px
  //   --textlink-icon-padding  → resolves to --global-gap-2xs (4, px length) → px
  //   --textlink-icon-size-*   → resolves to --spacing-N  (px length) → px
  //   --textlink-color-*/background-* → complete CSS values, used directly
  //   Foundation tokens (--font-brand, --duration-fast, etc.) → complete CSS values

  _css() {
    return `
      /* ── Host ────────────────────────────────────────────────────────────── */
      /* inline-block so the element wraps tightly around its anchor content.  */
      :host {
        display: inline-block;
      }

      /* ── Base anchor element ─────────────────────────────────────────────── */
      /* inline-flex so prefix/suffix icons align vertically with label text.
         gap converts the raw-integer --textlink-icon-padding spacing token to px. */
      .text-link {
        display: inline-flex;
        align-items: center;
        gap: var(--textlink-icon-padding);
        text-decoration: underline;
        font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
        font-weight: var(--font-weight-regular);
        outline: none;          /* focus ring handled via box-shadow below */
        border-radius: 0;       /* ADS text links have no corner rounding */
        transition:
          color            var(--duration-fast) var(--easing-standard),
          background-color var(--duration-fast) var(--easing-standard);
      }

      /* ── Label span ──────────────────────────────────────────────────────── */
      /* Inherits all type/color/decoration from the parent anchor.
         Wrapping is handled naturally by normal flow. */
      .text-link__label {
        /* intentionally empty — inherits everything from .text-link */
      }

      /* ── Icon + text: suppress underline at rested state ─────────────────── */
      /* When any icon is present, the underline is removed at rest and restored
         only on hover/focus (each variant's :hover rule re-adds text-decoration). */
      .text-link--has-icon {
        text-decoration: none;
      }

      /* ── Focus ring ──────────────────────────────────────────────────────── */
      /* ADS double-ring focus pattern: inner solid ring (colour: inner-color)
         + outer spread (colour: outer-color-brand). box-shadow is used (not
         outline) so it works on inline-flex elements without clipping. */
      .text-link:focus-visible {
        box-shadow:
          var(--focusblock-glow, 0 0 1px 2px rgba(161, 0, 255, 0.25)),
          0 0 0 var(--focusblock-outline-inner-border)  var(--focusblock-outline-inner-color),
          0 0 0 var(--focusblock-outline-outer-spread)  var(--focusblock-outline-outer-color-brand);
      }

      /* ── Size: typography ramp ───────────────────────────────────────────── */
      /* --typeramp-body-{size}-font-size and line-height are px lengths in
         spec-tokens.css → must be wrapped in px to get a length. */
      .text-link--xs {
        font-size:   var(--typeramp-body-xs-font-size);
        line-height: var(--typeramp-body-xs-line-height);
      }
      .text-link--sm {
        font-size:   var(--typeramp-body-sm-font-size);
        line-height: var(--typeramp-body-sm-line-height);
      }
      .text-link--md {
        font-size:   var(--typeramp-body-md-font-size);
        line-height: var(--typeramp-body-md-line-height);
      }
      .text-link--lg {
        font-size:   var(--typeramp-body-lg-font-size);
        line-height: var(--typeramp-body-lg-line-height);
      }
      .text-link--xl {
        font-size:   var(--typeramp-body-xl-font-size);
        line-height: var(--typeramp-body-xl-line-height);
      }
      /* Extended sizes — no ADS storybook equivalent; these follow the
         --typeramp-body-{size} paragraph style tokens directly. Letter-spacing
         is included because the larger sizes have meaningful negative tracking. */
      .text-link--1xl {
        font-size:      var(--typeramp-body-1xl-font-size);
        line-height:    var(--typeramp-body-1xl-line-height);
        letter-spacing: var(--typeramp-body-1xl-letter-spacing);
      }
      .text-link--2xl {
        font-size:      var(--typeramp-body-2xl-font-size);
        line-height:    var(--typeramp-body-2xl-line-height);
        letter-spacing: var(--typeramp-body-2xl-letter-spacing);
      }
      .text-link--3xl {
        font-size:      var(--typeramp-body-3xl-font-size);
        line-height:    var(--typeramp-body-3xl-line-height);
        letter-spacing: var(--typeramp-body-3xl-letter-spacing);
      }

      /* ── Size: icon dimensions ───────────────────────────────────────────── */
      /* --textlink-icon-size-{size} resolves to a --spacing-N px length token
         → must use px.  xs/sm/md all map to the same 16px icon;
         lg = 20px; xl = 24px — matching the token table.
         1xl/2xl/3xl have no --textlink-icon-size-* tokens in spec-tokens.css;
         the --spacing-24/28/32 primitives are used directly. */
      .text-link--xs .text-link__icon {
        width:  var(--textlink-icon-size-xs);
        height: var(--textlink-icon-size-xs);
        flex-shrink: 0;
      }
      .text-link--sm .text-link__icon {
        width:  var(--textlink-icon-size-sm);
        height: var(--textlink-icon-size-sm);
        flex-shrink: 0;
      }
      .text-link--md .text-link__icon {
        width:  var(--textlink-icon-size-md);
        height: var(--textlink-icon-size-md);
        flex-shrink: 0;
      }
      .text-link--lg .text-link__icon {
        width:  var(--textlink-icon-size-lg);
        height: var(--textlink-icon-size-lg);
        flex-shrink: 0;
      }
      .text-link--xl .text-link__icon {
        width:  var(--textlink-icon-size-xl);
        height: var(--textlink-icon-size-xl);
        flex-shrink: 0;
      }
      .text-link--1xl .text-link__icon {
        width:  var(--spacing-24);
        height: var(--spacing-24);
        flex-shrink: 0;
      }
      .text-link--2xl .text-link__icon {
        width:  var(--spacing-28);
        height: var(--spacing-28);
        flex-shrink: 0;
      }
      .text-link--3xl .text-link__icon {
        width:  var(--spacing-32);
        height: var(--spacing-32);
        flex-shrink: 0;
      }

      /* ────────────────────────────────────────────────────────────────────────
         VARIANT: brand (Primary)
         Rested: secondary blue (light) / aqua (dark)
         Hover/focus: neutral gray + semi-transparent blue-tinted background
         Visited: core purple
      ──────────────────────────────────────────────────────────────────────── */
      .text-link--brand {
        color:            var(--textlink-color-brand-rested);
        background-color: var(--textlink-background-brand-rested);
      }
      .text-link--brand:hover,
      .text-link--brand:focus-visible {
        color:            var(--textlink-color-brand-hover);
        background-color: var(--textlink-background-brand-hover);
        text-decoration:  underline; /* restore underline on icon-bearing links */
      }
      .text-link--brand:visited {
        color:            var(--textlink-color-brand-visited);
        background-color: var(--textlink-background-brand-visited);
      }
      .text-link--brand.text-link--inactive {
        color:            var(--textlink-color-brand-inactive);
        background-color: var(--textlink-background-brand-inactive);
      }

      /* ────────────────────────────────────────────────────────────────────────
         VARIANT: brandalt (Primary Alternate)
         Rested: core-300 purple (light) / core-200 (dark)
         Hover/focus: deeper purple + semi-transparent purple-tinted background
      ──────────────────────────────────────────────────────────────────────── */
      .text-link--brandalt {
        color:            var(--textlink-color-brandalt-rested);
        background-color: var(--textlink-background-brandalt-rested);
      }
      .text-link--brandalt:hover,
      .text-link--brandalt:focus-visible {
        color:            var(--textlink-color-brandalt-hover);
        background-color: var(--textlink-background-brandalt-hover);
        text-decoration:  underline;
      }
      .text-link--brandalt:visited {
        color:            var(--textlink-color-brandalt-visited);
        background-color: var(--textlink-background-brandalt-visited);
      }
      .text-link--brandalt.text-link--inactive {
        color:            var(--textlink-color-brandalt-inactive);
        background-color: var(--textlink-background-brandalt-inactive);
      }

      /* ────────────────────────────────────────────────────────────────────────
         VARIANT: secondary
         Rested: neutral-400 gray — lower visual emphasis for body-copy links
         Hover/focus: neutral-500 + semi-transparent black/white tinted background
      ──────────────────────────────────────────────────────────────────────── */
      .text-link--secondary {
        color:            var(--textlink-color-secondary-rested);
        background-color: var(--textlink-background-secondary-rested);
      }
      .text-link--secondary:hover,
      .text-link--secondary:focus-visible {
        color:            var(--textlink-color-secondary-hover);
        background-color: var(--textlink-background-secondary-hover);
        text-decoration:  underline;
      }
      .text-link--secondary:visited {
        color:            var(--textlink-color-secondary-visited);
        background-color: var(--textlink-background-secondary-visited);
      }
      .text-link--secondary.text-link--inactive {
        color:            var(--textlink-color-secondary-inactive);
        background-color: var(--textlink-background-secondary-inactive);
      }

      /* ────────────────────────────────────────────────────────────────────────
         VARIANT: inverse
         For use on dark or gradient surfaces. All states use white text;
         hover background is a semi-transparent white overlay.
         Never use brand/brandalt/secondary on a dark surface — contrast fails.
      ──────────────────────────────────────────────────────────────────────── */
      .text-link--inverse {
        color:            var(--textlink-color-inverse-rested);
        background-color: var(--textlink-background-inverse-rested);
      }
      .text-link--inverse:hover,
      .text-link--inverse:focus-visible {
        color:            var(--textlink-color-inverse-hover);
        background-color: var(--textlink-background-inverse-hover);
        text-decoration:  underline;
      }
      .text-link--inverse:visited {
        color:            var(--textlink-color-inverse-visited);
        background-color: var(--textlink-background-inverse-visited);
      }
      .text-link--inverse.text-link--inactive {
        color:            var(--textlink-color-inverse-inactive);
        background-color: var(--textlink-background-inverse-inactive);
      }

      /* ── Inactive state (any variant) ────────────────────────────────────── */
      /* line-through communicates non-interactivity visually.
         pointer-events:none + cursor:default prevent click/hover on the anchor.
         These rules layer on top of the variant color rules above. */
      .text-link--inactive {
        text-decoration: line-through;
        cursor:          default;
        pointer-events:  none;
      }
    `;
  }

  // ─── Utilities ────────────────────────────────────────────────────────────

  /**
   * Escapes a string for safe insertion as HTML text content.
   * Prevents XSS from label attribute values containing angle brackets or ampersands.
   * @param {string} str
   * @returns {string}
   */
  _escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /**
   * Escapes a string for safe insertion as an HTML attribute value (inside double quotes).
   * Used for the href attribute to prevent attribute-injection attacks.
   * @param {string} str
   * @returns {string}
   */
  _escapeAttr(str) {
    return String(str)
      .replace(/&/g,  '&amp;')
      .replace(/"/g,  '&quot;')
      .replace(/'/g,  '&#x27;');
  }
}

// Register as <ads-text-link> — mirrors customElements.define('ads-*', ...) from
// the other ADS web component files in this project (ads-tooltip.js, etc.).
customElements.define('ads-text-link', AdsTextLink);
