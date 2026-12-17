/**
 * ADS Alert — <ads-alert>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 * Native Custom Element, shadow DOM. Mirrors the Lit-based ads-alert in
 * storybook-sample/assets/ (class extends LitElement → class extends HTMLElement,
 * @property decorators → observedAttributes + getters, html`` → innerHTML,
 * static styles → shadow DOM <style> injection).
 *
 * Alert bars communicate high-priority, system-level information that requires
 * the user's immediate attention. They span the full width of their container
 * and remain visible until dismissed (when dismissible) or the condition resolves.
 *
 * All visual values come from CSS custom properties in spec-tokens.css —
 * they cascade through the shadow boundary automatically, so nothing is
 * hard-coded here. Length tokens are px values and are used directly,
 * e.g. var(--X, Npx).
 *
 * Attributes:
 *   variant      {string}  "brand" | "success" | "warning" | "critical" | "info"
 *                Default: "brand"
 *                Sets the accent bar and icon color family. Use semantic variants
 *                (success/warning/critical/info) for their respective status meanings;
 *                brand for general-purpose announcements.
 *
 *   dismissible  {boolean} On by default, as in Figma where the Alert Bar always
 *                has its close button. Renders a dismiss button (×) in the top-right
 *                corner of the alert bar. On click the component fires
 *                alert-dismissed then removes itself from the DOM.
 *                Omit the attribute (or write <ads-alert dismissible>) to show it.
 *                Set dismissible="false" to hide it.
 *
 * Slots:
 *   icon     Named slot for the semantic SVG icon. Size at 24×24. Use the filled
 *            Google Material icons of the Figma Alert Bar (person, check_circle,
 *            warning, error, info), drawn on viewBox="0 0 24 24", with
 *            fill="currentColor" so the icon inherits the accent bar color
 *            automatically.
 *   (default) Alert content — one or both of:
 *            <div class="ads-alert-title">Title text</div>
 *            <span>Body text paragraph.</span>
 *   links    Named slot for related actions — one or more
 *            <ads-text-link slot="links" variant="secondary" …>. From 1280px up
 *            they sit in one row under the body, 24px apart (--global-gap-md),
 *            wrapping when narrow. Below 1280px (Figma Device=Mobile) they stack
 *            in one column, 16px apart (--global-gap-sm), 8px (--spacing-8)
 *            below the body gap. The row is hidden when the slot is empty.
 *
 * Events (all bubble: true, composed: true — cross shadow boundaries):
 *   alert-dismissed  Fired when the dismiss button is clicked (dismissible alerts only).
 *                    After firing this event the component removes itself from the DOM.
 *                    Listen on the element or any ancestor to react before removal.
 *
 * Shadow parts (for external CSS targeting via ::part()):
 *   base     The outer .ads-alert flex wrapper div
 *   icon     The .ads-alert__icon span wrapping the icon slot
 *   message  The .ads-alert__content div wrapping the default slot
 *   links    The .ads-alert__links row wrapping the links slot
 *
 * Usage:
 *   <!-- Load script once per page (after spec-tokens.css) -->
 *   <script src="ads-spec-alert.js"></script>
 *
 *   <!-- Basic alert -->
 *   <ads-alert variant="brand">
 *     <!-- Material Sharp "info" icon -->
 *     <svg slot="icon" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
 *       <path d="M11 7h2v2h-2zm0 4h2v6h-2zm1-9C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/>
 *     </svg>
 *     <div class="ads-alert-title">Brand alert</div>
 *     <span>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</span>
 *     <ads-text-link slot="links" label="View status" variant="secondary" href="…"></ads-text-link>
 *     <ads-text-link slot="links" label="Learn more" variant="secondary" href="…"></ads-text-link>
 *   </ads-alert>
 *
 *   <!-- All five variants -->
 *   <ads-alert variant="success">…</ads-alert>
 *   <ads-alert variant="warning">…</ads-alert>
 *   <ads-alert variant="critical">…</ads-alert>
 *   <ads-alert variant="info">…</ads-alert>
 *
 *   <!-- Dismissible alert (the default) — component removes itself after firing alert-dismissed -->
 *   <ads-alert variant="critical" id="my-alert">
 *     …
 *   </ads-alert>
 *
 *   <!-- No close button -->
 *   <ads-alert variant="info" dismissible="false">…</ads-alert>
 *   <script>
 *     document.getElementById('my-alert').addEventListener('alert-dismissed', e => {
 *       console.log('Alert dismissed:', e.target);
 *       // No need to call remove() — the component does it automatically
 *     });
 *   </script>
 *
 *   <!-- Dark mode — data-theme="dark" on any ancestor cascades dark tokens -->
 *   <div data-theme="dark">
 *     <ads-alert variant="success">…</ads-alert>
 *   </div>
 */

class AdsAlert extends HTMLElement {

  // ─── Observed attributes ──────────────────────────────────────────────────
  // Changes to these trigger attributeChangedCallback, which re-renders the
  // shadow DOM to reflect the new value.

  static get observedAttributes() {
    return ['variant', 'dismissible'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });

    // Bind the dismiss handler once so removeEventListener can reference the
    // same function reference if ever needed.
    this._handleDismiss = this._handleDismiss.bind(this);
  }

  // ─── Attribute accessors ──────────────────────────────────────────────────

  /** @returns {"brand"|"success"|"warning"|"critical"|"info"} */
  get variant() { return this.getAttribute('variant') || 'brand'; }

  /**
   * @returns {boolean} True when the alert should render a dismiss button.
   * On by default (Figma's Alert Bar always has its close button): an absent
   * attribute or any value other than "false" is true; only an explicit
   * "false" disables it.
   */
  get dismissible() {
    const val = this.getAttribute('dismissible');
    return val !== 'false';
  }

  // ─── Lifecycle ────────────────────────────────────────────────────────────

  connectedCallback() {
    this._buildShadow();
  }

  attributeChangedCallback() {
    // Re-render only when connected — avoids a no-op render during construction.
    if (this.isConnected) this._buildShadow();
  }

  // ─── Private — rendering ─────────────────────────────────────────────────

  /**
   * Replaces the entire shadow DOM with fresh CSS + HTML, then re-wires
   * the event listener on the new dismiss button (if dismissible).
   * Full replacement is safe: alerts have no persistent internal state.
   */
  _buildShadow() {
    this.shadowRoot.innerHTML = `<style>${this._css()}</style>${this._html()}`;
    this._wireEvents();
  }

  /** Toggle the links row, and attach the ads-click listener to the close button when present. */
  _wireEvents() {
    // Links row: hidden while the links slot is empty, so an alert without
    // links doesn't get an extra 12px gap under the body text.
    const linksSlot = this.shadowRoot.querySelector('slot[name="links"]');
    const syncLinks = () => {
      linksSlot.parentElement.hidden = linksSlot.assignedElements().length === 0;
    };
    linksSlot.addEventListener('slotchange', syncLinks);
    syncLinks();

    const closeBtn = this.shadowRoot.querySelector('ads-close-button');
    if (!closeBtn) return;
    // ads-close-button fires ads-click (bubbles, composed) rather than a native click.
    closeBtn.addEventListener('ads-click', this._handleDismiss);
  }

  /**
   * Build the alert's inner HTML.
   * - The accent bar is rendered via CSS ::before on .ads-alert (no extra DOM node).
   * - The dismiss button is rendered unless `dismissible="false"`.
   */
  _html() {
    const { variant, dismissible } = this;

    // Dismiss button — <ads-close-button> positioned absolutely top-right.
    // Fires ads-click (bubbles, composed); _wireEvents catches it and calls _handleDismiss.
    // ads-close-button handles its own 48×48 hit area, hover fill, and focus ring.
    const dismissBtn = dismissible ? `
      <ads-close-button aria-label="Dismiss alert"></ads-close-button>` : '';

    return `
      <div class="ads-alert ads-alert--${variant}" role="alert" part="base">
        <span class="ads-alert__icon" part="icon"><slot name="icon"></slot></span>
        <div class="ads-alert__content" aria-live="polite" part="message">
          <slot></slot>
          <!-- Links row — hidden until something is slotted (see _wireEvents) -->
          <div class="ads-alert__links" part="links" hidden><slot name="links"></slot></div>
        </div>
        ${dismissBtn}
      </div>
    `;
  }

  // ─── Private — event handlers ─────────────────────────────────────────────

  /**
   * Fires the alert-dismissed event (bubbles + composed so it crosses the
   * shadow boundary), then removes the element from the DOM.
   * The event fires first so consumers can react (update state, log analytics,
   * etc.) before the element disappears.
   */
  _handleDismiss() {
    this.dispatchEvent(new CustomEvent('alert-dismissed', {
      bubbles: true,
      composed: true
    }));
    // Self-removal — mirrors the Storybook Lit implementation behavior.
    this.remove();
  }

  // ─── Private — CSS ────────────────────────────────────────────────────────

  /**
   * All sizing tokens are px lengths in spec-tokens.css (ADS convention).
   * they are used directly — var(--X, Npx).
   * Color and shadow tokens resolve directly without calc.
   *
   * Key layout technique: the colored accent bar is a ::before pseudo-element
   * positioned absolutely at left:0. The host has position:relative + overflow:hidden
   * to contain it. padding-left creates the gap between the bar and the content.
   */
  _css() {
    return `
      :host {
        display: block;
        width: 100%;
      }

      /* ── Base alert layout ────────────────────────────────────────────────
         position:relative is required so ::before (accent bar) can be
         positioned absolutely within the alert bounds.
         overflow:hidden clips the ::before height overshoot cleanly. */
      .ads-alert {
        position: relative;
        display: flex;
        align-items: flex-start;
        gap: var(--global-gap-sm, 16px);
        padding: var(--alertbar-padding-top-desktop, 16px)
                 var(--alertbar-padding-right-desktop, 40px)
                 var(--alertbar-padding-bottom-desktop, 16px)
                 var(--alertbar-padding-left-desktop, 24px);
        background-color: var(--alertbar-background-default);
        border: 0;
        /* Bottom border — drawn as an inset shadow so, like Figma's inside
           stroke, it adds no height. Transparent in light mode, Neutral 400
           in dark (--alertbar-border-color); 1px (--global-border-width-xs). */
        box-shadow: inset 0 calc(var(--alertbar-border-width, 1px) * -1) 0 0 var(--alertbar-border-color, transparent),
                    var(--shadow-sm);
        overflow: hidden;
        font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
      }

      /* ── Accent bar — colored left stripe ─────────────────────────────────── */
      .ads-alert::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        width: var(--alertbar-accentbar-width, 8px);
        height: 100%;
        pointer-events: none;
      }

      /* ── Variant accent bar colors + icon colors ──────────────────────────
         The bar and the icon share one component token per variant,
         --alertbar-accentbar-color-* (Figma Alert Bar/Accent Bar/Color/*), so
         the icon always matches the stripe (Brand 300 in both modes for brand).
         color on .ads-alert__icon cascades into ::slotted SVGs via
         fill="currentColor". */

      .ads-alert--brand::before         { background-color: var(--alertbar-accentbar-color-brand); }
      .ads-alert--brand .ads-alert__icon { color: var(--alertbar-accentbar-color-brand); }

      .ads-alert--success::before         { background-color: var(--alertbar-accentbar-color-success); }
      .ads-alert--success .ads-alert__icon { color: var(--alertbar-accentbar-color-success); }

      .ads-alert--warning::before         { background-color: var(--alertbar-accentbar-color-warning); }
      .ads-alert--warning .ads-alert__icon { color: var(--alertbar-accentbar-color-warning); }

      .ads-alert--critical::before         { background-color: var(--alertbar-accentbar-color-critical); }
      .ads-alert--critical .ads-alert__icon { color: var(--alertbar-accentbar-color-critical); }

      .ads-alert--info::before         { background-color: var(--alertbar-accentbar-color-info); }
      .ads-alert--info .ads-alert__icon { color: var(--alertbar-accentbar-color-info); }

      /* ── Icon slot wrapper ────────────────────────────────────────────────
         flex-shrink:0 prevents the icon from shrinking when content is long.
         display:flex centers the slotted SVG within the wrapper. */
      .ads-alert__icon {
        display: flex;
        align-items: flex-start;
        justify-content: center;
        flex-shrink: 0;
      }

      /* ── Slotted icon SVG ─────────────────────────────────────────────────
         Enforces the 24×24 desktop icon size per the token spec.
         Icons must use fill="currentColor" to inherit the accent bar color. */
      ::slotted([slot="icon"]) {
        width:  var(--alertbar-icon-width-desktop, 24px);
        height: var(--alertbar-icon-height-desktop, 24px);
        flex-shrink: 0;
      }

      /* ── Content area ─────────────────────────────────────────────────────
         flex:1 lets the content fill remaining width.
         gap between title and body text via --global-gap-xs. */
      .ads-alert__content {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: var(--global-gap-xs, 12px);
        /* uitext-md: same size as body-md (16px) but tighter line-height (20px) — correct for compact UI contexts */
        font-size: var(--typeramp-uitext-md-font-size, 16px);
        line-height: var(--typeramp-uitext-md-line-height, 24px);
        letter-spacing: var(--typeramp-uitext-md-letter-spacing, -0.16px);
        color: var(--global-text-body-color-primary);
      }

      /* ── Links row — named "links" slot ───────────────────────────────────
         Desktop (1280px+): one horizontal row, 24px apart (Figma: Gap/MD),
         wrapping when the alert is narrow. Sits 12px under the body via the
         content gap. Mobile stacks it — see the media query below. */
      .ads-alert__links {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--global-gap-1xs, 8px) var(--global-gap-md, 24px);
      }
      .ads-alert__links[hidden] { display: none; }

      /* ── Mobile (below 1280px — the Desktop/Mobile token breakpoint) ──────
         Figma Device=Mobile: the *-mobile padding tokens apply (left 20), and
         the links stack in one column, 16px apart, with 8px extra above the
         first link (on top of the 12px content gap). */
      @media screen and (max-width: 1279px) {
        .ads-alert {
          padding: var(--alertbar-padding-top-mobile, 16px)
                   var(--alertbar-padding-right-mobile, 40px)
                   var(--alertbar-padding-bottom-mobile, 16px)
                   var(--alertbar-padding-left-mobile, 20px);
        }
        .ads-alert__links {
          flex-direction: column;
          align-items: flex-start;
          gap: var(--global-gap-sm, 16px);
          padding-top: var(--spacing-8, 8px);
        }
      }

      /* ── Alert title — slotted .ads-alert-title elements ─────────────────
         The consumer puts <div class="ads-alert-title"> in the default slot.
         ::slotted targets it here to apply heading/2XS typography. */
      ::slotted(.ads-alert-title) {
        font-weight: var(--font-weight-semibold, 600);
        font-size: var(--typeramp-heading-2xs-font-size, 20px);
        line-height: var(--typeramp-heading-2xs-line-height, 24px);
        letter-spacing: var(--typeramp-heading-2xs-letter-spacing, -0.6px);
        color: var(--global-text-headline-color-primary);
        margin: 0;
      }

      /* ── Dismiss — ads-close-button host positioning ─────────────────────
         Absolutely positioned so it doesn't affect the flex layout.
         right:0 puts the 48px button flush with the right edge; the alert's
         40px right padding ensures text content clears the button area.
         All visual states (48×48 hit area, hover fill, focus ring) are
         owned by ads-close-button's shadow DOM — nothing to restate here. */
      ads-close-button {
        position: absolute;
        top: 0;
        right: 0;
        z-index: 1;
      }
    `;
  }
}

customElements.define('ads-alert', AdsAlert);
