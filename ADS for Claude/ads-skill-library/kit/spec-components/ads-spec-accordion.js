/**
 * ADS Accordion — <ads-accordion> + <ads-accordion-item>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * A vertically stacked list of disclosure widgets. Each item has a header button
 * (title + animated chevron) and a collapsible body panel. Only one item may be
 * open at a time — opening one automatically closes all siblings.
 *
 * TWO custom elements are registered in this file:
 *
 *   <ads-accordion>         — the container. Sets `size` for all children and
 *                             coordinates the one-at-a-time open behavior.
 *
 *   <ads-accordion-item>    — an individual disclosure widget. Manages its own
 *                             shadow DOM, toggle animation, and ARIA attributes.
 *
 * Native Custom Elements, shadow DOM. Follows the same pattern as ads-spec-badge.js,
 * ads-spec-inline-status.js, etc.: observedAttributes + attributeChangedCallback +
 * _buildShadow(). All visual values come from --accordion-* tokens in
 * spec-tokens.css, which cascade through the shadow boundary automatically.
 *
 * All sizing tokens are px lengths — use var(--X, Npx) directly.
 * Color tokens resolve to CSS color values and are used directly.
 *
 * ─── ads-accordion ────────────────────────────────────────────────────────────
 *
 * Attributes:
 *   size  {string}  "sm" | "md" | "lg"   Default: "md"
 *         Controls the min-height of each item's header button. Propagated to
 *         all <ads-accordion-item> children automatically.
 *
 * Slots:
 *   (default)  One or more <ads-accordion-item> elements.
 *
 * ─── ads-accordion-item ───────────────────────────────────────────────────────
 *
 * Attributes:
 *   title  {string}   Required. Header label text. HTML-escaped before insertion.
 *   size   {string}   "sm" | "md" | "lg"   Default: "md"
 *          Inherited from the parent <ads-accordion> when the container sets it.
 *   open   {boolean}  Boolean attribute. Present = panel expanded. Absent = collapsed.
 *
 * Slots:
 *   (default)  The body content (text, lists, components). Rendered inside the
 *              collapsible panel.
 *
 * Events (fired on <ads-accordion-item>):
 *   accordion-item-toggle  — bubbles: true, composed: true
 *                            detail: { open: boolean }
 *                            Fired whenever the item's open state changes.
 *                            The parent <ads-accordion> listens for this to
 *                            implement one-at-a-time behavior.
 *
 * Animation:
 *   The body panel collapses and expands via CSS grid-template-rows animation
 *   (0fr ↔ 1fr). Requires Chrome 107+ / Safari 16+ / Edge 107+.
 *   The toggle icon is a single SVG with two <rect> elements: the horizontal
 *   bar is always visible; the vertical bar animates scaleY(0) when the panel
 *   opens, morphing + into − in place. Both use --motion-medium-duration (300ms)
 *   + --easing-moderate. Critically, open/close state changes update only
 *   aria-expanded on the existing DOM rather than rebuilding shadow DOM, so the
 *   CSS transitions actually play (innerHTML replacement would cancel them).
 *
 * Dark mode:
 *   Add data-theme="dark" to any ancestor element. The CSS custom property
 *   cascade automatically delivers dark-mode values for all --accordion-* tokens.
 *   No :host-context() or JavaScript required.
 *
 * Usage:
 *   <!-- 1. Load the component (once per page, after spec-tokens.css) -->
 *   <script src="ads-spec-accordion.js"></script>
 *
 *   <!-- 2. Basic usage — md size (default), first item open -->
 *   <ads-accordion>
 *     <ads-accordion-item title="What is the ADS?" open>
 *       <p>The ADS is a comprehensive library of components, tokens, and guidelines.</p>
 *     </ads-accordion-item>
 *     <ads-accordion-item title="How do I get started?">
 *       <p>Load spec-tokens.css and the relevant component script.</p>
 *     </ads-accordion-item>
 *   </ads-accordion>
 *
 *   <!-- 3. Small size -->
 *   <ads-accordion size="sm">
 *     <ads-accordion-item title="Small header" open>
 *       <p>Compact 48 px header — good for dense data panels.</p>
 *     </ads-accordion-item>
 *   </ads-accordion>
 *
 *   <!-- 4. Large size -->
 *   <ads-accordion size="lg">
 *     <ads-accordion-item title="Large header">
 *       <p>96 px header — for high-emphasis sections.</p>
 *     </ads-accordion-item>
 *   </ads-accordion>
 *
 *   <!-- 5. Dark mode — data-theme="dark" on any ancestor -->
 *   <div data-theme="dark">
 *     <ads-accordion>
 *       <ads-accordion-item title="Dark mode item" open>
 *         <p>Border colors and text automatically resolve to dark-mode tokens.</p>
 *       </ads-accordion-item>
 *     </ads-accordion>
 *   </div>
 */

// ─── Unique ID counter ────────────────────────────────────────────────────────
// Each <ads-accordion-item> instance gets a unique integer UID so that its
// button and panel can be linked with matching aria-controls / aria-labelledby.
let _uidCounter = 0;

// =============================================================================
// AdsAccordionItem — individual disclosure widget
// =============================================================================

class AdsAccordionItem extends HTMLElement {

  // ─── Observed attributes ──────────────────────────────────────────────────
  // Changes to these trigger attributeChangedCallback → full re-render.

  static get observedAttributes() {
    return ['title', 'size', 'open'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });

    // Assign a stable UID for this instance — used in aria-controls/labelledby IDs.
    this._uid = ++_uidCounter;
  }

  // ─── Attribute accessors ──────────────────────────────────────────────────

  /** @returns {string} The header title text. */
  get title() {
    return this.getAttribute('title') || '';
  }

  /** @returns {"sm"|"md"|"lg"} The current size variant. */
  get size() {
    const s = this.getAttribute('size');
    return ['sm', 'md', 'lg'].includes(s) ? s : 'md';
  }

  /** @returns {boolean} True when the open attribute is present. */
  get open() {
    return this.hasAttribute('open');
  }

  // ─── Lifecycle ────────────────────────────────────────────────────────────

  connectedCallback() {
    this._buildShadow(); // _buildShadow() calls _attachToggleListener() internally
  }

  attributeChangedCallback(name) {
    if (!this.isConnected) return;
    if (name === 'open') {
      // Fast path: flip aria-expanded on the existing button without rebuilding
      // the shadow DOM. This lets the CSS transitions (chevron rotate, body expand)
      // actually animate — a full innerHTML replacement would cancel them.
      this._updateOpenState();
    } else {
      // title or size changed — structural rebuild required.
      // _buildShadow() calls _attachToggleListener() internally.
      this._buildShadow();
    }
  }

  /**
   * Updates aria-expanded on the existing header button to match the current
   * open attribute. The CSS sibling selectors take care of the rest:
   *   - grid-template-rows on .accordion-body animates the height
   *   - transform on .accordion-header__chevron animates the rotation
   */
  _updateOpenState() {
    const btn = this.shadowRoot.querySelector('.accordion-header');
    if (!btn) {
      // Shadow DOM not yet rendered — fall back to a full build.
      this._buildShadow();
      this._attachToggleListener();
      return;
    }
    btn.setAttribute('aria-expanded', this.open ? 'true' : 'false');
  }

  // ─── Private — rendering ─────────────────────────────────────────────────

  /** Replaces the entire shadow DOM with fresh CSS + HTML on every attribute change. */
  _buildShadow() {
    this.shadowRoot.innerHTML = `<style>${this._css()}</style>${this._html()}`;
    // Re-attach the toggle listener after each re-render (innerHTML wipes the old button).
    this._attachToggleListener();
  }

  /**
   * Returns the accordion item markup.
   * The button's aria-expanded reflects the current open state.
   * The UID ensures unique IDs for aria-controls / aria-labelledby even when
   * multiple accordions exist on the same page.
   */
  _html() {
    const { size, open } = this;
    const uid            = this._uid;
    const escapedTitle   = this._escape(this.title);
    const expanded       = open ? 'true' : 'false';

    return `
      <div class="accordion-item">
        <button
          class="accordion-header accordion-header--${size}"
          id="accordion-header-${uid}"
          aria-expanded="${expanded}"
          aria-controls="accordion-body-${uid}"
        >
          <span class="accordion-header__title">${escapedTitle}</span>
          <!-- Single SVG: h-bar always visible; v-bar animates scaleY(0) on expand (+ → −) -->
          <svg class="accordion-header__icon" width="24" height="24"
               viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <rect class="accordion-header__icon-hbar" x="5"  y="11" width="14" height="2"/>
            <rect class="accordion-header__icon-vbar" x="11" y="5"  width="2"  height="14"/>
          </svg>
        </button>
        <div
          class="accordion-body"
          id="accordion-body-${uid}"
          role="region"
          aria-labelledby="accordion-header-${uid}"
        >
          <!-- accordion-body__inner is the direct grid child — must have no padding.
               Padding lives on accordion-body__content so it gets clipped correctly. -->
          <div class="accordion-body__inner">
            <div class="accordion-body__content">
              <slot></slot>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /**
   * Returns the component styles.
   * Size variants (sm/md/lg) are interpolated into the min-height token name.
   * All sizing tokens are px lengths — var(--X, Npx) is the form to use.
   * Color tokens resolve to CSS color values and are used directly.
   */
  _css() {
    // Capture size now — used in the token name interpolation below.
    const size = this.size;

    return `
      /* ── Host ────────────────────────────────────────────────────────────── */
      /* The top border creates the visual divider between items.               */

      :host {
        display: block;
        border-top: var(--accordion-border-width, 1px)
                    solid var(--accordion-border-color-rested);
        transition: border-color calc(var(--motion-medium-duration, 300) * 1ms) var(--easing-moderate, ease);
      }

      /* Hover — border highlights in brand purple. */
      :host(:hover) {
        border-top-color: var(--accordion-border-color-hover);
      }

      /* ── Item wrapper ────────────────────────────────────────────────────── */

      .accordion-item {
        background: var(--accordion-body-background, transparent);
      }

      /* ── Header button ───────────────────────────────────────────────────── */
      /* flex layout: title (flex: 1) on the left, chevron on the right.       */
      /* min-height varies by size: sm=48px, md=64px, lg=96px.                 */

      .accordion-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        width: 100%;
        min-height: var(--accordion-header-height-${size}, 64px);
        padding:
          var(--accordion-header-padding-vertical, 8px)
          var(--accordion-header-padding-horizontal, 16px);
        background: var(--accordion-header-background-rested, transparent);
        border: none;
        cursor: pointer;
        text-align: left;
        gap: var(--spacing-8, 8px);
        font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
        font-size: var(--typeramp-body-md-font-size, 16px);
        line-height: var(--typeramp-body-md-line-height, 24px);
        color: var(--global-text-body-color-primary);
        transition: background var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1));
      }

      /* Focus-visible ring — ADS brand purple, inset so it doesn't bleed outside. */
      .accordion-header:focus-visible {
        outline: 2px solid var(--accordion-border-color-hover);
        outline-offset: -2px;
      }

      /* ── Title ───────────────────────────────────────────────────────────── */
      /* flex: 1 so the title grows to fill available width before the chevron. */

      .accordion-header__title {
        flex: 1;
        font-weight: 600;
      }

      /* Size-specific type styles — SM and LG use the UI text ramp (semibold).
         MD keeps the default body-md (16px/24px) set on .accordion-header above. */
      .accordion-header--sm {
        font-size:      var(--typeramp-uitext-sm-font-size, 14px);
        line-height:    var(--typeramp-uitext-sm-line-height, 16px);
        letter-spacing: var(--typeramp-uitext-sm-letter-spacing, 0px);
      }
      .accordion-header--lg {
        font-size:      var(--typeramp-uitext-lg-font-size, 18px);
        line-height:    var(--typeramp-uitext-lg-line-height, 22px);
        letter-spacing: var(--typeramp-uitext-lg-letter-spacing, -0.18px);
      }

      /* ── Toggle icon (+/−) ──────────────────────────────────────────────── */
      /* Single SVG: horizontal bar always visible; vertical bar collapses     */
      /* to zero height (transform-origin centered) as the panel opens,        */
      /* animating the + into a − using the medium motion token.               */

      .accordion-header__icon {
        flex-shrink: 0;
        color: var(--global-text-body-color-primary);
      }

      /* Vertical bar: full height at rest, scaleY(0) when expanded. */
      .accordion-header__icon-vbar {
        transform-origin: 50% 50%;
        transition: transform calc(var(--motion-medium-duration, 300) * 1ms) var(--easing-moderate, ease);
      }

      .accordion-header[aria-expanded="true"] .accordion-header__icon-vbar {
        transform: scaleY(0);
      }

      /* ── Body panel — CSS grid collapse/expand animation ─────────────────── */
      /* grid-template-rows: 0fr → 1fr is the only cross-browser way to        */
      /* animate from height: 0 to height: auto. Requires Chrome 107+.         */

      .accordion-body {
        display: grid;
        grid-template-rows: 0fr;
        overflow: hidden;
        transition: grid-template-rows calc(var(--motion-medium-duration, 300) * 1ms) var(--easing-moderate, ease);
      }

      /* When aria-expanded="true" is on the sibling button, expand the panel. */
      .accordion-header[aria-expanded="true"] ~ .accordion-body {
        grid-template-rows: 1fr;
      }

      /* accordion-body__inner is the direct grid child. It must have overflow: hidden
         and NO padding — padding on a grid item leaks space when the track is 0fr. */
      .accordion-body__inner {
        overflow: hidden;
      }

      /* Padding lives here, safely nested inside the overflow:hidden parent. */
      .accordion-body__content {
        padding:
          var(--accordion-body-padding-vertical, 24px)
          var(--accordion-body-padding-horizontal, 24px);
        /* padding-top is zero — the header's bottom padding provides the gap. */
        padding-top: 0;
        font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
        font-size: var(--typeramp-body-md-font-size, 16px);
        line-height: var(--typeramp-body-md-line-height, 24px);
        color: var(--global-text-body-color-secondary);
      }
    `;
  }

  // ─── Private — toggle interaction ─────────────────────────────────────────

  /**
   * Attaches the click listener on the shadow header button.
   * Called after every _buildShadow() because innerHTML replaces the old node.
   * Toggling the `open` attribute triggers attributeChangedCallback → _buildShadow(),
   * which re-renders aria-expanded on the new button.
   */
  _attachToggleListener() {
    const btn = this.shadowRoot.querySelector('.accordion-header');
    if (!btn) return;

    btn.addEventListener('click', () => {
      // Toggle the boolean attribute — presence = open, absence = closed.
      if (this.open) {
        this.removeAttribute('open');
      } else {
        this.setAttribute('open', '');
      }

      // Notify the parent <ads-accordion> so it can close siblings.
      this.dispatchEvent(new CustomEvent('accordion-item-toggle', {
        bubbles:  true,
        composed: true,
        detail:   { open: this.open }
      }));
    });
  }

  // ─── Private — utility ────────────────────────────────────────────────────

  /**
   * HTML-escapes a string to prevent XSS via the title attribute.
   * @param {string} str
   * @returns {string}
   */
  _escape(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}

// =============================================================================
// AdsAccordion — container + one-at-a-time coordinator
// =============================================================================

class AdsAccordion extends HTMLElement {

  // ─── Observed attributes ──────────────────────────────────────────────────

  static get observedAttributes() {
    return ['size'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  // ─── Attribute accessors ──────────────────────────────────────────────────

  /** @returns {"sm"|"md"|"lg"} */
  get size() {
    const s = this.getAttribute('size');
    return ['sm', 'md', 'lg'].includes(s) ? s : 'md';
  }

  // ─── Lifecycle ────────────────────────────────────────────────────────────

  connectedCallback() {
    this._buildShadow();
    this._propagateSizeToItems();
    this._attachItemToggleListener();
  }

  attributeChangedCallback() {
    if (this.isConnected) {
      this._buildShadow();
      this._propagateSizeToItems();
    }
  }

  // ─── Private — rendering ─────────────────────────────────────────────────

  /** Renders the accordion shell. The slot receives <ads-accordion-item> children. */
  _buildShadow() {
    this.shadowRoot.innerHTML = `<style>${this._css()}</style>${this._html()}`;
  }

  _html() {
    return `<div class="accordion"><slot></slot></div>`;
  }

  _css() {
    return `
      /* ── Host ────────────────────────────────────────────────────────────── */
      /* min-width from token; border-bottom closes the visual stack below the  */
      /* last item (items only have border-top).                                */

      :host {
        display: block;
        min-width: var(--accordion-min-width, 160px);
        border-bottom: var(--accordion-border-width, 1px)
                       solid var(--accordion-border-color-rested);
      }

      /* ── Accordion column ────────────────────────────────────────────────── */
      /* Items are flush — the borders on each <ads-accordion-item> host are   */
      /* the visual dividers. No additional gap is needed.                      */

      .accordion {
        display: flex;
        flex-direction: column;
        gap: 0;
      }

      /* Slotted items fill full width by default. */
      ::slotted(ads-accordion-item) {
        width: 100%;
      }
    `;
  }

  // ─── Private — coordination ───────────────────────────────────────────────

  /**
   * Propagates the container's `size` attribute to every <ads-accordion-item>
   * child in the light DOM. Called on connectedCallback and attributeChangedCallback.
   */
  _propagateSizeToItems() {
    const size  = this.size;
    const items = this.querySelectorAll('ads-accordion-item');
    items.forEach(item => {
      if (item.getAttribute('size') !== size) {
        item.setAttribute('size', size);
      }
    });
  }

  /**
   * Listens for accordion-item-toggle events that bubble up from child items.
   * When an item opens, all OTHER items in this accordion are closed.
   * This enforces the one-at-a-time (exclusive expand) behavior.
   */
  _attachItemToggleListener() {
    this.addEventListener('accordion-item-toggle', (e) => {
      // Only act when an item is opening — closing does not affect siblings.
      if (!e.detail.open) return;

      const items = this.querySelectorAll('ads-accordion-item');
      items.forEach(item => {
        // Close every item that is not the one that just opened.
        if (item !== e.target) {
          item.removeAttribute('open');
        }
      });
    });
  }
}

// =============================================================================
// Registration
// =============================================================================

// Register <ads-accordion-item> first because <ads-accordion> references it
// in querySelectorAll. Both are available synchronously after the script loads.
customElements.define('ads-accordion-item', AdsAccordionItem);
customElements.define('ads-accordion', AdsAccordion);
