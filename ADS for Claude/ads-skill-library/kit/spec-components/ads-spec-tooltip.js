/**
 * ADS Tooltip — <ads-tooltip>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * Native Custom Element, shadow DOM. Mirrors the Lit-based ads-tooltip in
 * storybook-sample/assets/ (class extends LitElement → class extends HTMLElement,
 * @property decorators → observedAttributes + getters, html`` → innerHTML,
 * static styles → shadow DOM <style> injection).
 *
 * All visual values come from CSS custom properties in spec-tokens.css —
 * they cascade through the shadow boundary automatically, so nothing is
 * hard-coded here.
 *
 * Attributes:
 *   tooltip-text   Plain text for the tooltip. Required unless slot[name=content]
 *                  is used instead.
 *   placement      "top" | "bottom" | "bottom-start" | "left" | "right"
 *                  | "bottom-left" | "bottom-right" | "top-left" | "top-right"
 *                  Default: "top"
 *                  Corner variants place the caret at that corner of the bubble
 *                  so the cursor aligns with the caret when following the mouse.
 *                  bottom-start is left-flush below the trigger — used by
 *                  ads-product-lockup.
 *   trigger        "hover" | "click"   Default: "hover"
 *   open           Boolean. Forces tooltip visible — for anatomy diagrams and
 *                  documentation demos; cannot be dismissed while set.
 *   no-caret       Boolean. Hides the directional caret arrow. Use when the
 *                  tooltip position is contextual rather than anchored to a
 *                  specific element edge — e.g. the product lockup logo hover.
 *                  Caret is visible by default (attribute absent).
 *   no-follow      Boolean. Disables cursor tracking. When set the bubble is
 *                  anchored via CSS (position:absolute relative to :host) rather
 *                  than position:fixed at the cursor. Use for tooltips that
 *                  should appear at a fixed position relative to their trigger
 *                  element — e.g. the product lockup logo, where the tooltip
 *                  must stay below the mark regardless of cursor movement.
 *                  Cursor-following is the default (attribute absent).
 *
 * Public methods:
 *   show(immediate)  Show programmatically. immediate=true skips the 300ms
 *                    hover delay (same as keyboard-focus reveal). Default: true.
 *   hide()           Hide programmatically. No-op when open attribute is set.
 *
 * Slots:
 *   anchor    The trigger element. Receives aria-describedby and all interaction
 *             listeners automatically. Button resets (no background/border, correct
 *             cursor) and trigger colour states are applied via ::slotted.
 *   content   Custom tooltip content; overrides tooltip-text when slotted.
 *
 * Shadow parts:
 *   bubble    The tooltip bubble element — use ::part(bubble) to override
 *             positioning for documentation illustrations (e.g. anatomy diagrams
 *             that need the tooltip in-flow rather than absolutely positioned).
 *
 * ARIA:
 *   A visually-hidden node with role="tooltip" lives in this element's own
 *   light-DOM children so aria-describedby on the anchor can reference it by ID
 *   without crossing a shadow boundary — both the anchor and this node share the
 *   same DOM tree (document light DOM or a parent component's shadow root).
 *
 * Usage:
 *   <ads-tooltip tooltip-text="More info" placement="top">
 *     <button slot="anchor" type="button" aria-label="Information">
 *       <svg ...></svg>
 *     </button>
 *   </ads-tooltip>
 */

class AdsTooltip extends HTMLElement {

  // ─── Observed attributes ──────────────────────────────────────────────────
  // Mirrors @property() declarations in Lit. Any change triggers
  // attributeChangedCallback → partial or full re-render.

  static get observedAttributes() {
    return ['tooltip-text', 'placement', 'trigger', 'open'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._visible = false;
    this._timer   = null;
    this._anchor  = null;
    // Unique ID for the light-DOM ARIA description node this component auto-inserts.
    this._uid = `ads-tt-${AdsTooltip._seq++}`;
  }

  // ─── Attribute accessors ──────────────────────────────────────────────────

  get tooltipText() { return this.getAttribute('tooltip-text') || ''; }
  get placement()   { return this.getAttribute('placement')    || 'top'; }
  get triggerMode() { return this.getAttribute('trigger')      || 'hover'; }
  get isForced()    { return this.hasAttribute('open'); }
  // When true, skips _positionAtCursor so the bubble stays at its CSS-computed
  // anchor-relative position instead of following the cursor as a fixed overlay.
  get _noFollow()   { return this.hasAttribute('no-follow'); }

  // ─── Lifecycle ────────────────────────────────────────────────────────────

  connectedCallback() {
    this._render();
    this._syncAriaNode();
    this._hookSlot();
    // open attribute: force visible immediately after render.
    if (this.isForced) this._setVisible(true);
  }

  disconnectedCallback() {
    this._detach();
    clearTimeout(this._timer);
  }

  attributeChangedCallback(name, _old, newVal) {
    if (!this.isConnected) return;

    if (name === 'tooltip-text') {
      // Partial update — only the text nodes change, no shadow DOM rebuild.
      const span = this.shadowRoot.querySelector('.tooltip__text');
      if (span) span.textContent = newVal || '';
      const aria = this._getAriaNode();
      if (aria) aria.textContent = newVal || '';
    } else {
      // Placement / trigger / open changes require a full shadow DOM rebuild.
      this._render();
      this._hookSlot();
      if (this.isForced) this._setVisible(true);
    }
  }

  // ─── Public API ───────────────────────────────────────────────────────────

  show(immediate = true) {
    if (immediate) {
      clearTimeout(this._timer);
      this._setVisible(true);
    } else {
      this._scheduleShow();
    }
  }

  hide() {
    if (this.isForced) return; // open attribute locks tooltip on
    clearTimeout(this._timer);
    this._setVisible(false);
  }

  // ─── ARIA node ────────────────────────────────────────────────────────────
  // This node lives in this element's light-DOM children (accessible to the
  // same DOM tree as the slotted anchor), not in the shadow root. This ensures
  // aria-describedby referencing its ID works without crossing a shadow boundary.

  _getAriaNode() {
    return this.querySelector('[data-ads-tt]');
  }

  _syncAriaNode() {
    let node = this._getAriaNode();
    if (!node) {
      node = document.createElement('span');
      node.setAttribute('role', 'tooltip');
      node.setAttribute('data-ads-tt', '');
      // Visually hidden — read by ATs, invisible on screen.
      node.style.cssText =
        'position:absolute;width:1px;height:1px;overflow:hidden;' +
        'clip:rect(0,0,0,0);white-space:nowrap;pointer-events:none;';
      this.appendChild(node);
    }
    node.id          = this._uid;
    node.textContent = this.tooltipText;
  }

  // ─── Slot wiring ──────────────────────────────────────────────────────────

  _hookSlot() {
    const slot = this.shadowRoot.querySelector('slot[name="anchor"]');
    if (!slot) return;
    // slotchange fires when assigned elements change; also call immediately
    // for content already present at connection time.
    slot.addEventListener('slotchange', () => this._wireAnchor(slot));
    this._wireAnchor(slot);
  }

  _wireAnchor(slot) {
    this._detach(); // tear down any existing listeners first
    const el = slot.assignedElements()[0] || null;
    this._anchor = el;
    if (!el) return;

    // Link the anchor to the light-DOM ARIA tooltip description node.
    el.setAttribute('aria-describedby', this._uid);

    if (this.triggerMode === 'click') {
      this._h_click    = () => this._toggle();
      this._h_docclick = (e) => { if (!this.contains(e.target)) this.hide(); };
      el.addEventListener('click', this._h_click);
      document.addEventListener('click', this._h_docclick);
    } else {
      // hover trigger (default) — tooltip follows the cursor unless no-follow is set.
      // no-follow: bubble stays at its CSS-computed anchor-relative position
      // (position:absolute relative to :host). Use for tooltips that must stay
      // fixed below/beside their trigger regardless of cursor movement.
      // Without no-follow: _h_enter positions the bubble at cursor coords BEFORE
      // calling _setVisible so the bubble renders at the right position from the
      // first frame — no flash.
      this._h_enter   = (e) => { clearTimeout(this._timer); if (!this._noFollow) this._positionAtCursor(e); this._setVisible(true); };
      this._h_leave   = ()  => { clearTimeout(this._timer); this._setVisible(false); this._resetPosition(); };
      this._h_move    = (e) => { if (this._visible && !this._noFollow) this._positionAtCursor(e); };
      this._h_focus   = () => { clearTimeout(this._timer); this._setVisible(true); };
      this._h_blur    = () => this._setVisible(false);
      this._h_keydown = (e) => {
        if (e.key === 'Escape') { this._setVisible(false); el.blur(); }
      };
      el.addEventListener('mouseenter', this._h_enter);
      el.addEventListener('mousemove',  this._h_move);
      el.addEventListener('mouseleave', this._h_leave);
      el.addEventListener('focus',      this._h_focus);
      el.addEventListener('blur',       this._h_blur);
      el.addEventListener('keydown',    this._h_keydown);
    }
  }

  _detach() {
    const el = this._anchor;
    if (!el) return;
    el.removeEventListener('mouseenter', this._h_enter);
    el.removeEventListener('mousemove',  this._h_move);
    el.removeEventListener('mouseleave', this._h_leave);
    el.removeEventListener('focus',      this._h_focus);
    el.removeEventListener('blur',       this._h_blur);
    el.removeEventListener('keydown',    this._h_keydown);
    el.removeEventListener('click',      this._h_click);
    if (this._h_docclick) document.removeEventListener('click', this._h_docclick);
    this._anchor = null;
  }

  // ─── Cursor following ─────────────────────────────────────────────────────

  /**
   * Switch the bubble to position:fixed and place it so its nearest edge sits
   * 12px from the cursor tip in the current placement direction. Called on
   * mouseenter (initial position) and every mousemove while visible.
   *
   * Uses offsetWidth/offsetHeight instead of getBoundingClientRect so the
   * measurement works while the bubble is still visibility:hidden (it is
   * present in layout even when not visually rendered).
   *
   * Inline styles override the CSS-class-based absolute positioning without
   * removing the placement classes. _resetPosition() strips the inline overrides
   * on mouseleave so keyboard-focus reveal (which has no cursor coords) still
   * uses the CSS-class-driven placement.
   */
  _positionAtCursor(e) {
    const bubble = this.shadowRoot.querySelector('.tooltip');
    if (!bubble) return;

    const GAP = 16; // px between cursor tip and nearest tooltip edge
    const bW  = bubble.offsetWidth;
    const bH  = bubble.offsetHeight;
    const vw  = window.innerWidth;
    const vh  = window.innerHeight;

    // For corner variants, shift the bubble so the caret center (16px inset
    // from the edge + 4px half-width = 20px) aligns with the cursor's X.
    const CARET_INSET = 20;

    let x, y;
    switch (this.placement) {
      case 'bottom':
      case 'bottom-start':
        x = e.clientX - bW / 2;
        y = e.clientY + GAP;
        break;
      case 'bottom-left':
        x = e.clientX - CARET_INSET;      // cursor at caret center
        y = e.clientY + GAP;
        break;
      case 'bottom-right':
        x = e.clientX - bW + CARET_INSET; // cursor at right-side caret center
        y = e.clientY + GAP;
        break;
      case 'top-left':
        x = e.clientX - CARET_INSET;
        y = e.clientY - bH - GAP;
        break;
      case 'top-right':
        x = e.clientX - bW + CARET_INSET;
        y = e.clientY - bH - GAP;
        break;
      case 'left':
        x = e.clientX - bW - GAP;
        y = e.clientY - bH / 2;
        break;
      case 'right':
        x = e.clientX + GAP;
        y = e.clientY - bH / 2;
        break;
      default: // top
        x = e.clientX - bW / 2;
        y = e.clientY - bH - GAP;
        break;
    }

    // Clamp to viewport with an 8px edge guard — tooltip never clips offscreen.
    x = Math.max(8, Math.min(x, vw - bW - 8));
    y = Math.max(8, Math.min(y, vh - bH - 8));

    bubble.style.position     = 'fixed';
    bubble.style.left         = x + 'px';
    bubble.style.top          = y + 'px';
    // Neutralise the CSS-class transforms/margins that anchor-relative placement
    // uses — they conflict with fixed viewport coordinates.
    bubble.style.transform    = 'none';
    bubble.style.marginTop    = '0';
    bubble.style.marginBottom = '0';
    bubble.style.marginLeft   = '0';
    bubble.style.marginRight  = '0';
    bubble.style.bottom       = 'auto';
    bubble.style.right        = 'auto';
  }

  /** Clear all inline positioning overrides, restoring CSS-class-driven placement. */
  _resetPosition() {
    const bubble = this.shadowRoot.querySelector('.tooltip');
    if (!bubble) return;
    bubble.style.position     = '';
    bubble.style.left         = '';
    bubble.style.top          = '';
    bubble.style.transform    = '';
    bubble.style.marginTop    = '';
    bubble.style.marginBottom = '';
    bubble.style.marginLeft   = '';
    bubble.style.marginRight  = '';
    bubble.style.bottom       = '';
    bubble.style.right        = '';
  }

  // ─── Show / hide ──────────────────────────────────────────────────────────

  _scheduleShow() {
    clearTimeout(this._timer);
    this._timer = setTimeout(() => this._setVisible(true), 300);
  }

  _toggle() {
    if (this._visible) this.hide(); else this.show(true);
  }

  _setVisible(v) {
    // open attribute locks the tooltip on — never hide while it is set.
    if (this.isForced && !v) return;
    this._visible = v;
    const bubble = this.shadowRoot.querySelector('.tooltip');
    if (!bubble) return;
    bubble.classList.toggle('tooltip--visible', v);
    // Reflect open state on the anchor for trigger colour (via ::slotted).
    if (this._anchor) {
      if (v) this._anchor.setAttribute('data-tooltip-open', '');
      else   this._anchor.removeAttribute('data-tooltip-open');
    }
  }

  // ─── Render ───────────────────────────────────────────────────────────────
  // Mirrors Lit's render() — rebuilds the full shadow DOM. Safe for this
  // component because re-renders are infrequent (attribute changes only)
  // and the structure is small.

  _render() {
    const p      = this.placement;
    const text   = this.tooltipText;
    const forced = this.isForced;

    this.shadowRoot.innerHTML = `
      <style>${this._css()}</style>
      <slot name="anchor"></slot>
      <span
        class="tooltip tooltip--${p}${forced ? ' tooltip--visible' : ''}"
        aria-hidden="true"
        part="bubble"
      ><span class="tooltip__text">${text}</span><slot name="content"></slot><span class="tooltip__caret" aria-hidden="true"></span></span>
    `;
  }

  // ─── Styles ───────────────────────────────────────────────────────────────
  // Mirrors static styles = [...] in Lit. All var(--*) references resolve
  // from the host document's spec-tokens.css — CSS custom properties cascade
  // through shadow boundaries automatically.
  //
  // Token format notes:
  //   --typeramp-uitext-sm-font-size / line-height / letter-spacing — px lengths → px
  //   All other tokens here are complete CSS values, used directly.

  _css() {
    return `
      :host {
        display: inline-block;
        position: relative;
      }

      /* ── Slotted anchor — trigger colour states ─── */
      /* Resets browser button defaults so any <button slot="anchor"> looks
         correct without the consumer needing extra CSS. */
      ::slotted([slot="anchor"]) {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        background: none;
        border: none;
        padding: 0;
        cursor: pointer;
        color: var(--tooltip-trigger-rested);
        transition: color var(--duration-fast) var(--easing-standard);
      }
      ::slotted([slot="anchor"]:hover) {
        color: var(--tooltip-trigger-hover);
      }
      /* data-tooltip-open is set by this component when the tooltip is visible. */
      ::slotted([slot="anchor"][data-tooltip-open]) {
        color: var(--tooltip-trigger-selected);
      }

      /* ── Tooltip bubble — base (hidden) ─── */
      .tooltip {
        position: absolute;
        /* border-box so max-width and min-height include padding and border,
           matching the Figma Tooltip frame (320px max, 32px min). */
        box-sizing: border-box;
        max-width: 320px;   /* Figma Tooltip max width */
        min-height: var(--tooltip-min-height, 32px);   /* Figma Tooltip/Min-height */
        width: max-content;
        /* 8px top/bottom, 12px left/right — Figma Global/Gap/1XS and Global/Gap/XS. */
        padding: var(--global-gap-1xs, 8px) var(--global-gap-xs, 12px);
        background: var(--tooltip-background);
        border: var(--border-xs) solid var(--tooltip-border);
        border-radius: var(--tooltip-corners);
        box-shadow: var(--shadow-md);
        color: var(--tooltip-text-body);
        font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
        /* UI Text/SM (14px / 16px) — Figma _Tooltip Text uses the UI Text/SM/Regular style. */
        font-size: var(--typeramp-uitext-sm-font-size, 14px);
        line-height: var(--typeramp-uitext-sm-line-height, 16px);
        letter-spacing: var(--typeramp-uitext-sm-letter-spacing, 0px);
        z-index: var(--z-tooltip);
        visibility: hidden;
        pointer-events: none;
        white-space: normal;
        word-wrap: break-word;
      }

      .tooltip--visible { visibility: visible; }

      /* ── Caret (arrow) base ─── */
      /* Each placement variant adds the two border sides that face outward
         toward the trigger — the other two sides default to none. */
      .tooltip__caret {
        position: absolute;
        width: 8px;
        height: 8px;
        background: var(--tooltip-pointer);
        transform: rotate(45deg);
      }

      /* ── Placement: top ─── */
      .tooltip--top {
        bottom: 100%;
        left: 50%;
        margin-bottom: var(--space-2);
        transform: translate(-50%, 0);
      }
      .tooltip--top .tooltip__caret {
        bottom: -5px;
        left: 50%;
        margin-left: -4px;
        border-right: var(--border-xs) solid var(--tooltip-border);
        border-bottom: var(--border-xs) solid var(--tooltip-border);
      }

      /* ── Placement: bottom ─── */
      .tooltip--bottom {
        top: 100%;
        left: 50%;
        margin-top: var(--space-2);
        transform: translate(-50%, 0);
      }
      .tooltip--bottom .tooltip__caret {
        top: -5px;
        left: 50%;
        margin-left: -4px;
        border-left: var(--border-xs) solid var(--tooltip-border);
        border-top: var(--border-xs) solid var(--tooltip-border);
      }

      /* ── Placement: bottom-start (left-flush below trigger) ─── */
      /* Used by ads-product-lockup in inline layout: tooltip's left edge
         aligns with the container's left edge. Caret is fixed at 16px
         from the left — override via ::part(bubble) if a specific trigger
         width requires a different caret position. */
      .tooltip--bottom-start {
        top: 100%;
        left: 0;
        margin-top: var(--space-2);
      }
      .tooltip--bottom-start .tooltip__caret {
        top: -5px;
        left: 16px;
        border-left: var(--border-xs) solid var(--tooltip-border);
        border-top: var(--border-xs) solid var(--tooltip-border);
      }

      /* ── Placement: right ─── */
      .tooltip--right {
        left: 100%;
        top: 50%;
        margin-left: var(--space-2);
        transform: translate(0, -50%);
      }
      .tooltip--right .tooltip__caret {
        left: -5px;
        top: 50%;
        margin-top: -4px;
        border-left: var(--border-xs) solid var(--tooltip-border);
        border-bottom: var(--border-xs) solid var(--tooltip-border);
      }

      /* ── Placement: left ─── */
      .tooltip--left {
        right: 100%;
        top: 50%;
        margin-right: var(--space-2);
        transform: translate(0, -50%);
      }
      .tooltip--left .tooltip__caret {
        right: -5px;
        top: 50%;
        margin-top: -4px;
        border-right: var(--border-xs) solid var(--tooltip-border);
        border-top: var(--border-xs) solid var(--tooltip-border);
      }

      /* ── Placement: bottom-left ─── */
      /* Bubble below cursor; caret at top-left corner pointing up-left.
         In cursor-follow mode the cursor aligns with the caret center. */
      .tooltip--bottom-left {
        top: 100%;
        left: 0;
        margin-top: var(--space-2);
      }
      .tooltip--bottom-left .tooltip__caret {
        top: -5px;
        left: 16px;
        border-left: var(--border-xs) solid var(--tooltip-border);
        border-top: var(--border-xs) solid var(--tooltip-border);
      }

      /* ── Placement: bottom-right ─── */
      .tooltip--bottom-right {
        top: 100%;
        right: 0;
        margin-top: var(--space-2);
      }
      .tooltip--bottom-right .tooltip__caret {
        top: -5px;
        right: 16px;
        border-left: var(--border-xs) solid var(--tooltip-border);
        border-top: var(--border-xs) solid var(--tooltip-border);
      }

      /* ── Placement: top-left ─── */
      .tooltip--top-left {
        bottom: 100%;
        left: 0;
        margin-bottom: var(--space-2);
      }
      .tooltip--top-left .tooltip__caret {
        bottom: -5px;
        left: 16px;
        border-right: var(--border-xs) solid var(--tooltip-border);
        border-bottom: var(--border-xs) solid var(--tooltip-border);
      }

      /* ── Placement: top-right ─── */
      .tooltip--top-right {
        bottom: 100%;
        right: 0;
        margin-bottom: var(--space-2);
      }
      .tooltip--top-right .tooltip__caret {
        bottom: -5px;
        right: 16px;
        border-right: var(--border-xs) solid var(--tooltip-border);
        border-bottom: var(--border-xs) solid var(--tooltip-border);
      }

      /* ── No-caret variant ─── */
      /* When the host has the no-caret attribute, the directional arrow is
         hidden. The bubble's padding and size are unchanged — only the arrow
         element is suppressed. CSS handles this reactively without any JS
         re-render: :host([no-caret]) matches whenever the attribute is present. */
      :host([no-caret]) .tooltip__caret {
        display: none;
      }
    `;
  }
}

// Static counter — ensures every instance gets a unique ARIA node ID.
AdsTooltip._seq = 0;

// Register as <ads-tooltip> — mirrors customElements.define('ads-*', ...)
// from the Storybook component files.
customElements.define('ads-tooltip', AdsTooltip);
