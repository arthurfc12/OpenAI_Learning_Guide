/**
 * ads-menu-bar — ADS Menu Bar web component
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * A horizontal navigation container, 48px tall, that holds text or icon-only
 * menu items. Two style variants: brand, inverse. Items are slotted light DOM —
 * the shadow DOM provides the container layout, the sliding selected-state
 * shape, and the optional accent bar. Item hover/focus states are styled by the
 * consuming page CSS because ::slotted() cannot target :hover pseudo-classes.
 *
 * WIDTH — "Hug" by default:
 * :host is width:fit-content (capped at max-width:100%), so the bar is only as
 * wide as its leading slot + items + trailing slot + container padding. To make
 * it fill its parent instead, set `width: 100%` on the element from page CSS.
 *
 * SELECTED-STATE SHAPE (sliding indicator):
 * The selected background + border is NOT painted on the item itself. A single
 * shadow-DOM element (.mb-selection) sits behind the slotted items and is moved
 * with transform/width/height to the bounds of the [aria-current="page"] item.
 * Changing the selection therefore animates the shape from the old item to the
 * new one using the ADS medium motion tokens (--motion-medium-duration,
 * --easing-moderate). Placement is instant (no slide) on first render,
 * on resize, and when the shape was previously hidden. A MutationObserver on
 * aria-current means selection changes made by selectItem(), by click/keyboard,
 * or by consumer code calling setAttribute() all animate the same way.
 *
 * DESIGN APPROACH — light DOM items, shadow DOM container:
 * The choice to keep items in light DOM (rather than shadow DOM) is intentional.
 * Shadow DOM styling via ::slotted() is limited — it cannot style :hover or
 * :focus-visible on slotted children. By keeping items in light DOM, the
 * consuming page CSS can use full pseudo-class selectors on
 * ads-menu-bar[variant="brand"] .mb-item:hover { ... } etc.
 * CSS custom properties (tokens) still cascade through the shadow boundary
 * automatically, so items can reference all --menubar-* tokens.
 *
 * KEYBOARD NAVIGATION:
 * Arrow-left/right move focus between [data-menu-bar-item] elements.
 * Enter/Space on a focused item activates it (fires ads-select + selectItem).
 * This follows the ARIA menubar pattern (roving tabindex not used here —
 * items are always directly tabbable for simplicity in the prototype tier).
 *
 * SHADOW DOM STRUCTURE:
 *   :host (role=navigation, aria-label, position:relative, width:fit-content)
 *     .mb-container (part="container")
 *       .mb-leading  → <slot name="leading">
 *       .mb-items    (position:relative — containing block for .mb-selection)
 *         .mb-selection (part="selection", aria-hidden, sliding selected shape)
 *         <slot> (default)
 *       .mb-trailing → <slot name="trailing">
 *     .mb-accent-bar (position:absolute, bottom:0, hidden by default)
 *
 * Attributes:
 *   variant   "brand" | "inverse"                default: "brand"
 *             Controls container background, border, selected shape, and accent
 *             bar colour. Unknown values fall back to "brand".
 *
 *   accent    boolean (presence = true)           default: absent
 *             When present, shows the 2px accent bar at the bottom of the container.
 *
 *   placement "top" | "bottom"                   default: "top"
 *             Where the bar is docked on the page (e.g. position:fixed at the
 *             top or bottom of the viewport). The bar does not position itself —
 *             this only tells it which way item tooltips should open so they
 *             stay on-screen: a top bar sets every descendant <ads-tooltip> to
 *             placement="bottom"; a bottom bar sets them to placement="top".
 *
 *   label     string                              default: "Main navigation"
 *             aria-label for the nav landmark — set to something specific when
 *             multiple menus exist on the same page (e.g. "Product navigation").
 *
 * Slots:
 *   (leading)   Far-left area — logo, context icon, or avatar. At least 24px wide
 *               × 32px tall; grows to fit wider content (e.g. a 32px avatar).
 *   (default)   Menu items. Mark each with [data-menu-bar-item] for keyboard nav
 *               and selectItem() targeting. For icon-only items, wrap each item
 *               in <ads-tooltip> (the item goes in slot="anchor") to label it.
 *   (trailing)  Far-right area — utility icon or a size="sm" button. At least
 *               32×32px; grows to fit. margin-left:auto pins it to the right edge
 *               when the bar is made full width.
 *   Leading and trailing wrappers collapse completely (no width, no gap) when
 *   nothing is slotted into them — tracked on slotchange.
 *
 * Parts:
 *   container   The nav bar div — override background/border via ::part(container).
 *   selection   The sliding selected-state shape — override via ::part(selection).
 *
 * Methods:
 *   selectItem(element)
 *     Sets aria-current="page" on the given element and removes it from all other
 *     [data-menu-bar-item] elements. Pass null to clear all selections.
 *
 * Events:
 *   ads-select  (bubble: true, composed: true)
 *     Fires when a [data-menu-bar-item] is activated by click or keyboard.
 *     detail: { item: HTMLElement, value: string }
 *     value = item.dataset.value if set, otherwise the item's trimmed textContent.
 *
 * Usage:
 *   <ads-menu-bar variant="brand" accent label="Main navigation">
 *     <!-- Leading slot: optional logo or icon -->
 *     <div slot="leading">
 *       <img src="logo.svg" width="24" height="24" alt="Logo" />
 *     </div>
 *
 *     <!-- Default slot: menu items -->
 *     <a class="mb-item" data-menu-bar-item href="#home" data-value="home">Home</a>
 *     <a class="mb-item" data-menu-bar-item href="#about" data-value="about">About</a>
 *     <a class="mb-item" data-menu-bar-item href="#services" data-value="services" aria-current="page">Services</a>
 *
 *     <!-- Trailing slot: optional utility actions -->
 *     <button slot="trailing" class="mb-trailing-btn" aria-label="Settings">
 *       <svg ...></svg>
 *     </button>
 *   </ads-menu-bar>
 *
 *   <!-- Listen for item activation -->
 *   <script>
 *     document.querySelector('ads-menu-bar').addEventListener('ads-select', (e) => {
 *       console.log('Selected:', e.detail.value);
 *     });
 *   </script>
 */

class AdsMenuBar extends HTMLElement {

  // ─── Observed attributes ─────────────────────────────────────────────
  // Changes to these three attributes trigger attributeChangedCallback → re-render.

  static get observedAttributes() {
    return ['variant', 'accent', 'label', 'placement'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });

    // Bind event handlers once in the constructor so the same function reference
    // is used for both addEventListener and removeEventListener.
    this._onKeyDown = this._onKeyDown.bind(this);
    this._onClick   = this._onClick.bind(this);

    // Selected-shape observers (see "SELECTED-STATE SHAPE" in the header).
    // MutationObserver — aria-current changes slide the shape to the new item;
    // child additions/removals re-measure without a slide.
    this._selectionObserver = new MutationObserver(records => {
      // Newly added items need size tracking too (observe() is idempotent).
      if (records.some(r => r.type === 'childList')) {
        this._getItems().forEach(item => this._resizeObserver.observe(item));
        this._syncTooltipPlacement();
      }
      const selectionChanged = records.some(r => r.type === 'attributes');
      this._positionSelection(selectionChanged);
    });
    // ResizeObserver — item/font/layout size changes re-measure instantly so the
    // shape never lags behind or slides during a window resize. It also catches
    // the first real layout when the bar starts inside a hidden container
    // (e.g. an inactive tab), where every rect is 0×0 at connect time.
    this._resizeObserver = new ResizeObserver(() => this._positionSelection(false));
  }

  // ─── Typed attribute getters ─────────────────────────────────────────

  get _variant() { return this.getAttribute('variant') || 'brand'; }
  get _accent()  { return this.hasAttribute('accent'); }
  get _label()   { return this.getAttribute('label')  || 'Main navigation'; }
  /** "bottom" only when explicitly set; anything else is treated as "top". */
  get _placement() { return this.getAttribute('placement') === 'bottom' ? 'bottom' : 'top'; }

  // ─── Lifecycle ───────────────────────────────────────────────────────

  connectedCallback() {
    this._render();

    // Keyboard nav and click activation listen on :host.
    // Items are in light DOM so their events bubble up naturally.
    this.addEventListener('keydown', this._onKeyDown);
    this.addEventListener('click',   this._onClick);

    // Watch the light DOM for selection changes and added/removed items.
    this._selectionObserver.observe(this, {
      subtree:         true,
      childList:       true,
      attributes:      true,
      attributeFilter: ['aria-current'],
    });
  }

  disconnectedCallback() {
    // Always clean up event listeners and observers on removal to prevent leaks.
    this.removeEventListener('keydown', this._onKeyDown);
    this.removeEventListener('click',   this._onClick);
    this._selectionObserver.disconnect();
    this._resizeObserver.disconnect();
  }

  attributeChangedCallback() {
    // Guard: only update after the first render has completed.
    if (this.shadowRoot.childElementCount) {
      this._render();
    }
  }

  // ─── Public API ──────────────────────────────────────────────────────

  /**
   * selectItem(element)
   *
   * Sets aria-current="page" on the given element and removes it from all
   * other [data-menu-bar-item] children. The MutationObserver then slides the
   * shadow-DOM selected shape (.mb-selection) to the newly selected item.
   *
   * @param {HTMLElement|null} element — the item to mark selected, or null to clear all.
   */
  selectItem(element) {
    this._getItems().forEach(item => {
      if (item === element) {
        item.setAttribute('aria-current', 'page');
      } else {
        item.removeAttribute('aria-current');
      }
    });
  }

  // ─── Private helpers ─────────────────────────────────────────────────

  /**
   * Points every descendant <ads-tooltip> away from the screen edge the bar is
   * docked to: below a top bar, above a bottom bar. Runs on render, when the
   * placement attribute changes, and when items are added.
   */
  _syncTooltipPlacement() {
    const tooltipPlacement = this._placement === 'bottom' ? 'top' : 'bottom';
    this.querySelectorAll('ads-tooltip').forEach(tooltip => {
      if (tooltip.getAttribute('placement') !== tooltipPlacement) {
        tooltip.setAttribute('placement', tooltipPlacement);
      }
    });
  }

  /**
   * Collapses the leading/trailing wrapper when nothing is slotted into it, so
   * an empty slot adds no width or gap (CSS :empty can't see slotted content —
   * the wrapper always contains its <slot> element).
   */
  _syncEmptySlots() {
    ['leading', 'trailing'].forEach(name => {
      const slot = this.shadowRoot.querySelector(`slot[name="${name}"]`);
      if (!slot) return;
      slot.parentElement.classList.toggle('mb-slot--empty', slot.assignedElements().length === 0);
    });
  }

  /**
   * Moves the selected-state shape (.mb-selection) to the bounds of the item
   * that carries aria-current="page", or hides it when nothing is selected.
   *
   * @param {boolean} animate — true slides the shape from its current position
   *   using the medium motion tokens; false jumps there instantly. A shape that
   *   is currently hidden always jumps (then fades in) so it never slides in
   *   from the left edge on first render.
   */
  _positionSelection(animate) {
    const shape    = this.shadowRoot.querySelector('.mb-selection');
    const itemsBox = this.shadowRoot.querySelector('.mb-items');
    if (!shape || !itemsBox) return;

    const selected = this._getItems().find(item => item.getAttribute('aria-current') === 'page');
    if (!selected) {
      shape.classList.remove('mb-selection--visible');
      return;
    }

    // Measure the item relative to .mb-items (the shape's containing block).
    // getBoundingClientRect is used rather than offsetLeft because offsetParent
    // does not cross from slotted light DOM into the shadow tree.
    const boxRect  = itemsBox.getBoundingClientRect();
    const itemRect = selected.getBoundingClientRect();
    if (!itemRect.width || !itemRect.height) return; // not laid out yet (hidden) — ResizeObserver retries

    const x = itemRect.left - boxRect.left + itemsBox.scrollLeft;
    const y = itemRect.top  - boxRect.top  + itemsBox.scrollTop;

    const slide = animate && shape.classList.contains('mb-selection--visible');
    if (!slide) shape.classList.add('mb-selection--instant');

    shape.style.width     = `${itemRect.width}px`;
    shape.style.height    = `${itemRect.height}px`;
    shape.style.transform = `translate(${x}px, ${y}px)`;
    shape.classList.add('mb-selection--visible');

    if (!slide) {
      // Force a style flush so the instant placement commits before the
      // transition is re-enabled; otherwise the next change would not animate.
      void shape.offsetWidth;
      shape.classList.remove('mb-selection--instant');
    }
  }

  /**
   * Returns all [data-menu-bar-item] elements in the host's light DOM subtree.
   * Using querySelectorAll on `this` (the host element) reaches all light DOM
   * descendants regardless of nesting depth.
   *
   * @returns {HTMLElement[]}
   */
  _getItems() {
    return Array.from(this.querySelectorAll('[data-menu-bar-item]'));
  }

  /**
   * Keyboard handler — arrow navigation and keyboard activation.
   * ArrowLeft/ArrowRight move focus between items (wrapping at ends).
   * Enter/Space on a focused item activates it.
   */
  _onKeyDown(e) {
    const items = this._getItems();
    if (!items.length) return;

    const focused = document.activeElement;
    const idx     = items.indexOf(focused);

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      // Wrap around to first item after the last
      items[(idx + 1) % items.length].focus();

    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      // Wrap around to last item before the first
      items[(idx - 1 + items.length) % items.length].focus();

    } else if ((e.key === 'Enter' || e.key === ' ') && idx !== -1) {
      // Activate the currently focused item (mirrors native button Enter behaviour)
      e.preventDefault();
      this._activateItem(focused);
    }
  }

  /**
   * Click handler — finds the nearest [data-menu-bar-item] ancestor of the
   * click target, then activates it. Uses .closest() so clicking on an icon
   * or span inside an item still resolves to the item element.
   */
  _onClick(e) {
    const item = e.target.closest('[data-menu-bar-item]');
    // Confirm the found item actually belongs to this menu bar instance
    // (not a nested menu inside a slotted element).
    if (item && this.contains(item)) {
      this._activateItem(item);
    }
  }

  /**
   * Shared activation logic: calls selectItem() and dispatches ads-select.
   * Called by both _onKeyDown (Enter/Space) and _onClick.
   */
  _activateItem(item) {
    this.selectItem(item);

    this.dispatchEvent(new CustomEvent('ads-select', {
      bubbles:  true,
      composed: true, // crosses shadow boundaries so hosts can listen
      detail: {
        item,
        // Prefer an explicit data-value attribute; fall back to text content
        value: item.dataset.value !== undefined
          ? item.dataset.value
          : item.textContent.trim()
      }
    }));
  }

  // ─── Render ──────────────────────────────────────────────────────────
  // Rebuilds the full shadow DOM on each attribute change. Safe here because
  // the shadow DOM is only the container shell — no stateful interactive elements.

  _render() {
    const VALID_VARIANTS = ['brand', 'inverse'];
    const variant = VALID_VARIANTS.includes(this._variant) ? this._variant : 'brand';

    // Apply ARIA role and label directly to the host element.
    // The host IS the nav landmark — no inner wrapper needed.
    this.setAttribute('role', 'navigation');
    this.setAttribute('aria-label', this._label);

    this.shadowRoot.innerHTML = `
      <style>${this._styles()}</style>

      <!--
        .mb-container: the visible 48px bar.
        Variant-specific bg and border are set via :host([variant="*"]) CSS below.
        overflow:hidden clips any accidental slotted content overflow.
      -->
      <div class="mb-container" part="container">

        <!-- Leading slot: logo/icon/avatar, ≥24×32px. Collapses when empty. -->
        <div class="mb-leading">
          <slot name="leading"></slot>
        </div>

        <!--
          Default slot: menu items ([data-menu-bar-item] elements).
          .mb-selection is the sliding selected-state shape. It comes before the
          slot so the (position:relative) slotted items paint on top of it.
        -->
        <div class="mb-items">
          <div class="mb-selection" part="selection" aria-hidden="true"></div>
          <slot></slot>
        </div>

        <!-- Trailing slot: utility icon or sm button, ≥32×32px, pinned right. Collapses when empty. -->
        <div class="mb-trailing">
          <slot name="trailing"></slot>
        </div>

      </div>

      <!--
        Accent bar: 2px strip across the full container bottom.
        position:absolute relative to :host (position:relative).
        Shown only when the accent boolean attribute is present.
      -->
      <div class="mb-accent-bar${this._accent ? ' mb-accent-bar--visible' : ''}"
           aria-hidden="true"></div>
    `;

    // innerHTML replaced .mb-items, so re-point the ResizeObserver at the new
    // node plus every item, then place the shape instantly (no slide on render).
    this._resizeObserver.disconnect();
    this._resizeObserver.observe(this.shadowRoot.querySelector('.mb-items'));
    this._getItems().forEach(item => this._resizeObserver.observe(item));

    // Empty leading/trailing wrappers collapse; re-check whenever slotting changes.
    this.shadowRoot.querySelectorAll('slot[name]').forEach(slot => {
      slot.addEventListener('slotchange', () => this._syncEmptySlots());
    });
    this._syncEmptySlots();
    this._syncTooltipPlacement();
    this._positionSelection(false);
  }

  // ─── Styles ──────────────────────────────────────────────────────────
  // Shadow CSS for the container and accent bar only.
  // Item hover/focus states live in the consuming page CSS; the selected
  // state is the shadow-DOM .mb-selection shape styled here.
  // All token values are px lengths — use var() directly.
  // CSS custom properties cascade through shadow boundaries automatically.

  _styles() {
    return `
      /* ── Host ──────────────────────────────────────────────────────── */
      /* position:relative is the containing block for .mb-accent-bar    */
      /* (position:absolute). display:block keeps the bar on its own line;  */
      /* width:fit-content makes it "Hug" its contents (slots + padding).   */
      /* max-width:100% stops it overflowing a narrow parent. Consumers who */
      /* need a full-width bar set width:100% on the element.              */

      :host {
        display:      block;
        position:     relative;
        box-sizing:   border-box;
        width:        fit-content;
        max-width:    100%;
      }

      /* :host display:block would otherwise override the UA [hidden] rule. */
      :host([hidden]) { display: none; }

      *, *::before, *::after { box-sizing: inherit; }

      /* ── Container ──────────────────────────────────────────────────── */

      .mb-container {
        display:       flex;
        align-items:   center;
        height:        var(--menubar-container-height, 48px);
        padding:
          var(--menubar-container-padding-top, 8px)
          var(--menubar-container-padding-right, 8px)
          var(--menubar-container-padding-bottom, 8px)
          var(--menubar-container-padding-left, 8px);
        border:        var(--menubar-container-border-width, 1px) solid;
        border-radius: var(--menubar-container-corners, 0px);
        overflow:      hidden;
        /* One gap between leading / items / trailing. Collapsed (display:none) */
        /* slot wrappers drop out of the flex row, so they add no gap either.   */
        gap:           var(--menubar-gap, 8px);
      }

      /* ── Variant — container background + border colour ─────────────── */
      /* Brand is matched as "anything except inverse" so a missing,        */
      /* unknown, or retired value (e.g. the removed "neutral") renders as  */
      /* brand — mirroring the VALID_VARIANTS fallback in _render().        */

      :host(:not([variant="inverse"])) .mb-container {
        background:   var(--menubar-container-background-brand);
        border-color: var(--menubar-container-border-color-brand);
      }

      :host([variant="inverse"]) .mb-container {
        background:   var(--menubar-container-background-inverse);
        border-color: var(--menubar-container-border-color-inverse);
      }

      /* ── Leading slot ────────────────────────────────────────────────── */
      /* Far-left area. At least 24px wide × 32px tall; grows to fit wider   */
      /* content such as a 32px avatar. Spacing to the items comes from the  */
      /* container gap.                                                      */

      .mb-leading {
        display:     flex;
        align-items: center;
        flex-shrink: 0;
        min-width:   var(--menubar-item-icon-width, 24px);
        height:      var(--menubar-item-height, 32px);
      }

      /* Empty slot wrappers collapse entirely (toggled by _syncEmptySlots).  */
      /* Two-class selector so it beats the later .mb-trailing display:flex. */
      .mb-leading.mb-slot--empty,
      .mb-trailing.mb-slot--empty { display: none; }

      /* ── Items slot ──────────────────────────────────────────────────── */
      /* Sized to its items (Hug) and allowed to shrink (min-width:0) when the */
      /* host hits max-width:100%; overflow:hidden then clips extra items.     */
      /*                                                                     */
      /* Focus-ring room: overflow:hidden clips at the padding box, so a     */
      /* ring drawn outside an item would be cut off at the top and bottom,  */
      /* leaving only left/right purple bars. Padding the box by the ring    */
      /* size and cancelling it with an equal negative margin keeps the      */
      /* items exactly where they were while moving the clip edge out past   */
      /* the ring. The 8px container padding holds the 6px ring.             */
      /* pointer-events:none stops that extra padding stealing clicks from   */
      /* the leading slot; items re-enable pointer events below.             */

      .mb-items {
        --_mb-focus-room: calc((var(--focusblock-outline-inner-border, 2px) + var(--focusblock-outline-outer-spread, 4px)));
        position:       relative; /* containing block for .mb-selection */
        display:        flex;
        align-items:    center;
        gap:            var(--menubar-gap, 8px);
        flex:           0 1 auto;
        min-width:      0;
        overflow:       hidden; /* clips items that don't fit */
        padding:        var(--_mb-focus-room);
        margin:         calc(-1 * var(--_mb-focus-room));
        pointer-events: none;
      }

      /* position:relative lifts items above .mb-selection (which comes   */
      /* first in tree order); pointer-events restores clicks on items.    */
      .mb-items > slot:not([name])::slotted(*) {
        position:       relative;
        pointer-events: auto;
      }

      /* ── Selected-state shape (sliding indicator) ────────────────────── */
      /* One element per bar, positioned by _positionSelection() over the  */
      /* [aria-current="page"] item via transform + width/height. Slides   */
      /* using the ADS medium motion tokens (300ms, --easing-moderate).    */
      /* --motion-medium-duration is unitless, so it is wrapped × 1ms.     */

      .mb-selection {
        position:       absolute;
        top:            0;
        left:           0;
        width:          0;
        height:         0;
        border:         var(--menubar-item-border-width, 1px) solid transparent;
        border-radius:  var(--menubar-item-corners, 0px);
        opacity:        0;
        pointer-events: none;
        --_mb-medium-duration: calc(var(--motion-medium-duration, 300) * 1ms);
        --_mb-medium-easing:   var(--easing-moderate, cubic-bezier(0, 0, 0.58, 1));
        transition:
          transform var(--_mb-medium-duration) var(--_mb-medium-easing),
          width     var(--_mb-medium-duration) var(--_mb-medium-easing),
          height    var(--_mb-medium-duration) var(--_mb-medium-easing),
          opacity   var(--_mb-medium-duration) var(--_mb-medium-easing);
      }

      .mb-selection--visible { opacity: 1; }

      /* Applied for one frame by _positionSelection() when placing without */
      /* a slide (first render, resize, previously hidden).                 */
      .mb-selection--instant { transition: none; }

      /* Selected shape colours per variant */
      :host(:not([variant="inverse"])) .mb-selection {
        background-color: var(--menubar-item-background-brand-selected);
        border-color:     var(--menubar-item-border-color-brand-selected);
      }

      :host([variant="inverse"]) .mb-selection {
        background-color: var(--menubar-item-background-inverse-selected);
        border-color:     var(--menubar-item-border-color-inverse-selected);
      }

      /* ── Trailing slot ───────────────────────────────────────────────── */
      /* Far-right area. At least 32×32px; grows to fit (e.g. a size="sm"   */
      /* ads-button). Collapses when empty.                                 */

      .mb-trailing {
        display:     flex;
        align-items: center;
        flex-shrink: 0;
        min-width:   var(--menubar-item-height, 32px);
        height:      var(--menubar-item-height, 32px);
        /* auto absorbs free space in a full-width bar, pinning the trailing */
        /* content to the far right; in a hugging bar it resolves to 0.      */
        margin-left: auto;
      }

      /* ── Accent bar ──────────────────────────────────────────────────── */
      /* Absolutely positioned at bottom:0 of :host (position:relative).   */
      /* Hidden by default; .mb-accent-bar--visible reveals it.            */
      /* Height = --menubar-accent-width (px length, default 2).    */

      .mb-accent-bar {
        display:        none;
        position:       absolute;
        bottom:         0;
        left:           0;
        width:          100%;
        height:         var(--menubar-accent-width, 2px);
        pointer-events: none; /* never captures mouse events */
      }

      .mb-accent-bar--visible {
        display: block;
      }

      /* Accent bar colour. Brand and Inverse share the same purple accent
         (per spec), so a single rule covers both variants. */
      .mb-accent-bar {
        background: var(--menubar-accent-color-brand);
      }

      /* ── Reduced motion — the selected shape jumps instead of sliding ── */
      @media (prefers-reduced-motion: reduce) {
        .mb-selection { transition-duration: 0.01ms !important; }
      }
    `;
  }
}

// Register as <ads-menu-bar> — self-registration pattern used by all ADS components.
customElements.define('ads-menu-bar', AdsMenuBar);
