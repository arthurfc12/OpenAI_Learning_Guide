/**
 * ADS Popover — <ads-popover>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 * Native Custom Element, shadow DOM. No framework or build step required.
 *
 * A Popover is a click-triggered floating panel anchored to a trigger element.
 * It reveals rich content — titles, body text, links, or actions. Unlike a
 * Tooltip, it is interactive and must be explicitly dismissed.
 *
 * Attributes:
 *   placement   "top" | "top-start" | "top-end"
 *               "bottom" (default) | "bottom-start" | "bottom-end"
 *               "left" | "left-start" | "left-end"
 *               "right" | "right-start" | "right-end"
 *               "none" — no caret; panel appears below trigger, left-aligned
 *   heading     String. Optional title text rendered above the body slot.
 *               Replaced by slot="heading" content when slotted.
 *   open        Boolean (presence). Forces the panel permanently visible.
 *               Intended for anatomy diagrams and documentation demos.
 *
 * Slots:
 *   trigger     Required. The element that opens and closes the popover.
 *               Receives aria-expanded and aria-controls automatically.
 *   heading     Optional. Rich heading content — overrides the heading
 *               attribute when slotted.
 *   (default)   The body content of the popover — text, links, actions.
 *
 * Shadow parts:
 *   panel       The popover panel element. Use ::part(panel) to override
 *               positioning for anatomy diagrams that need the panel
 *               in-flow (position: static; display: block).
 *
 * Public methods:
 *   show()      Open the popover programmatically.
 *   hide()      Close the popover. No-op while the open attribute is set.
 *   toggle()    Toggle open/closed.
 *
 * ARIA:
 *   The slotted trigger receives aria-expanded and aria-controls pointing
 *   to the panel. The panel carries role="dialog" and (when heading is
 *   present) aria-labelledby. Escape closes the panel and returns focus
 *   to the trigger. Click outside the component also closes the panel.
 *
 * Design tokens (all from the tooltip family in spec-tokens.css):
 *   --tooltip-background, --tooltip-border, --tooltip-pointer,
 *   --tooltip-corners, --tooltip-text-title, --tooltip-text-body,
 *   --tooltip-trigger-rested, --tooltip-trigger-hover,
 *   --tooltip-trigger-selected
 * Typography: title and body both use UI Text SM (--typeramp-uitext-sm-*),
 *   Semibold (--font-weight-semibold) and Regular (--font-weight-regular).
 *
 * Usage:
 *   <ads-popover heading="Learn more" placement="bottom">
 *     <button slot="trigger" type="button">Help</button>
 *     <p>Popover body content.</p>
 *   </ads-popover>
 */

class AdsPopover extends HTMLElement {

  // ─── Observed attributes ──────────────────────────────────────────────────

  static get observedAttributes() {
    return ['placement', 'heading', 'open'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._visible = false;
    this._trigger = null;
    // Bound document listeners — stored so they can be cleanly removed.
    this._h_docclick = null;
    this._h_keydown  = null;
    this._h_click    = null;
    // Unique ID per instance, for ARIA wiring across the shadow boundary.
    this._uid = `ads-pop-${AdsPopover._seq++}`;
  }

  // ─── Attribute accessors ──────────────────────────────────────────────────

  get placement() { return this.getAttribute('placement') || 'bottom'; }
  get heading()   { return this.getAttribute('heading')   || ''; }
  get isForced()  { return this.hasAttribute('open'); }

  // ─── Lifecycle ────────────────────────────────────────────────────────────

  connectedCallback() {
    this._render();
    this._hookTriggerSlot();
    this._syncHeadingVisibility();
    if (this.isForced) this._setVisible(true);
  }

  disconnectedCallback() {
    this._detach();
  }

  attributeChangedCallback(name, _old, _newVal) {
    if (!this.isConnected) return;
    if (name === 'heading') {
      // Partial update — only the heading text node changes.
      const titleEl = this.shadowRoot.querySelector('.popover__title');
      if (titleEl) titleEl.textContent = _newVal || '';
      this._syncHeadingVisibility();
    } else {
      // Placement or open change — full rebuild.
      this._render();
      this._hookTriggerSlot();
      this._syncHeadingVisibility();
      if (this.isForced) this._setVisible(true);
    }
  }

  // ─── Public API ───────────────────────────────────────────────────────────

  show() {
    this._setVisible(true);
  }

  hide() {
    if (this.isForced) return;
    this._setVisible(false);
  }

  toggle() {
    if (this._visible) this.hide();
    else this.show();
  }

  // ─── Slot wiring ──────────────────────────────────────────────────────────

  _hookTriggerSlot() {
    const slot = this.shadowRoot.querySelector('slot[name="trigger"]');
    if (!slot) return;
    slot.addEventListener('slotchange', () => this._wireTrigger(slot));
    this._wireTrigger(slot);
  }

  _wireTrigger(slot) {
    this._detach();
    const el = slot.assignedElements()[0] || null;
    this._trigger = el;
    if (!el) return;

    // Inject ARIA attributes on the slotted trigger (lives in light DOM,
    // so aria-controls can reference the panel ID without crossing shadow roots).
    el.setAttribute('aria-expanded', 'false');
    el.setAttribute('aria-controls',  this._uid);
    el.setAttribute('aria-haspopup',  'dialog');

    this._h_click = () => this.toggle();
    el.addEventListener('click', this._h_click);
  }

  _detach() {
    const el = this._trigger;
    if (el) {
      el.removeEventListener('click', this._h_click);
    }
    this._removeDismissListeners();
    this._trigger = null;
  }

  // ─── Dismiss listeners ────────────────────────────────────────────────────

  _addDismissListeners() {
    // Capture-phase click-outside: fires before the target's own click handler,
    // ensuring the popover closes even when the outside element also has listeners.
    this._h_docclick = (e) => {
      if (!this.contains(e.target) && !this.shadowRoot.contains(e.target)) {
        this.hide();
      }
    };
    this._h_keydown = (e) => {
      if (e.key === 'Escape') {
        this.hide();
        // Return focus to the trigger — important for keyboard accessibility.
        if (this._trigger) this._trigger.focus();
      }
    };
    // setTimeout(0): ensures the same click that opened the popover doesn't
    // immediately trigger the click-outside handler on the same event loop tick.
    setTimeout(() => {
      document.addEventListener('click',   this._h_docclick, true);
      document.addEventListener('keydown', this._h_keydown);
    }, 0);
  }

  _removeDismissListeners() {
    if (this._h_docclick) document.removeEventListener('click',   this._h_docclick, true);
    if (this._h_keydown)  document.removeEventListener('keydown', this._h_keydown);
    this._h_docclick = null;
    this._h_keydown  = null;
  }

  // ─── Show / hide ──────────────────────────────────────────────────────────

  _setVisible(v) {
    if (this.isForced && !v) return;
    this._visible = v;
    const panel = this.shadowRoot.querySelector('.popover');
    if (!panel) return;
    panel.classList.toggle('popover--visible', v);

    if (this._trigger) {
      this._trigger.setAttribute('aria-expanded', v ? 'true' : 'false');
    }

    if (v) {
      this._addDismissListeners();
    } else {
      this._removeDismissListeners();
    }
  }

  // ─── Heading visibility ───────────────────────────────────────────────────
  // The heading section is hidden when neither the heading attribute nor
  // slot="heading" content is present, so the panel body-content slot uses
  // the full panel height in headingless configurations.

  _syncHeadingVisibility() {
    const headingEl  = this.shadowRoot.querySelector('.popover__heading');
    const headingSlot = this.shadowRoot.querySelector('slot[name="heading"]');
    if (!headingEl || !headingSlot) return;

    const hasSlotted = headingSlot.assignedElements().length > 0;
    const hasAttr    = !!this.heading;
    headingEl.style.display = (hasSlotted || hasAttr) ? '' : 'none';
    // Lets the CSS swap the body's 12px top padding for the 8px title gap
    headingEl.parentElement.classList.toggle('popover--has-heading', hasSlotted || hasAttr);
  }

  // ─── Render ───────────────────────────────────────────────────────────────

  _render() {
    const p      = this.placement;
    const forced = this.isForced;
    const uid    = this._uid;
    const h      = this.heading;

    this.shadowRoot.innerHTML = `
      <style>${this._css()}</style>
      <slot name="trigger"></slot>
      <div
        class="popover popover--${p}${forced ? ' popover--visible' : ''}"
        role="dialog"
        id="${uid}"
        aria-labelledby="${uid}-title"
        aria-modal="false"
        part="panel"
      >
        <div class="popover__heading">
          <slot name="heading">
            <span class="popover__title" id="${uid}-title">${h}</span>
          </slot>
        </div>
        <div class="popover__body">
          <slot></slot>
        </div>
        <span class="popover__caret" aria-hidden="true"></span>
      </div>
    `;

    // Re-wire heading slot's slotchange so visibility stays in sync.
    const headingSlot = this.shadowRoot.querySelector('slot[name="heading"]');
    if (headingSlot) {
      headingSlot.addEventListener('slotchange', () => this._syncHeadingVisibility());
    }
  }

  // ─── Styles ───────────────────────────────────────────────────────────────
  // All var(--*) values resolve from spec-tokens.css — CSS custom properties
  // cascade through shadow boundaries automatically.
  //
  // Token notes:
  //   --typeramp-*-font-size / line-height: px lengths → var()
  //   Reuses the tooltip token family for surface, border, text colours.

  _css() {
    return `
      :host {
        display: inline-block;
        position: relative;
      }

      /* ── Trigger slot — button colour states via ::slotted ─── */
      /* Applies icon/text trigger colour states without requiring the
         consumer to add styling. Works on any element in slot="trigger". */
      ::slotted([slot="trigger"]) {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        background: none;
        border: none;
        padding: 0;
        cursor: pointer;
        color: var(--tooltip-trigger-rested);
        transition: color calc(var(--motion-fast-duration, 100) * 1ms) ease;
      }
      ::slotted([slot="trigger"]:hover) {
        color: var(--tooltip-trigger-hover);
      }
      /* aria-expanded="true" is set by this component when the panel is open. */
      ::slotted([slot="trigger"][aria-expanded="true"]) {
        color: var(--tooltip-trigger-selected);
      }

      /* ── Popover panel — base (hidden) ─── */
      .popover {
        position: absolute;
        width: 316px;
        max-width: 316px;
        background: var(--tooltip-background);
        border: 1px solid var(--tooltip-border);
        border-radius: var(--tooltip-corners, 0px);
        box-shadow: var(--shadow-md);
        color: var(--tooltip-text-body);
        font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
        z-index: var(--z-tooltip, 700);
        visibility: hidden;
        pointer-events: none;
        /* Fade on open/close — medium motion: 300ms + --easing-moderate. */
        opacity: 0;
        transition:
          opacity  calc(var(--motion-medium-duration, 300) * 1ms) var(--easing-moderate, cubic-bezier(0, 0, 0.58, 1)),
          visibility calc(var(--motion-medium-duration, 300) * 1ms) step-end;
      }
      .popover--visible {
        visibility: visible;
        opacity: 1;
        pointer-events: auto;
        transition:
          opacity  calc(var(--motion-medium-duration, 300) * 1ms) var(--easing-moderate, cubic-bezier(0, 0, 0.58, 1)),
          visibility 0ms;
      }

      /* ── Heading section ─── */
      /* No bottom padding or divider: the title → content gap is set on the
         body (below) so it is exactly 8px (--global-gap-1xs), as in Figma. */
      .popover__heading {
        padding: 12px 12px 0;
      }
      /* Title — UI Text SM Semibold (14/16), as in Figma */
      .popover__title {
        display: block;
        font-size: var(--typeramp-uitext-sm-font-size, 14px);
        line-height: var(--typeramp-uitext-sm-line-height, 16px);
        letter-spacing: var(--typeramp-uitext-sm-letter-spacing, 0px);
        font-weight: var(--font-weight-semibold, 600);
        color: var(--tooltip-text-title, var(--tooltip-text-body));
      }

      /* ── Body content ─── */
      /* Body — UI Text SM Regular (14/16), as in Figma */
      .popover__body {
        padding: 12px;
        font-size: var(--typeramp-uitext-sm-font-size, 14px);
        line-height: var(--typeramp-uitext-sm-line-height, 16px);
        letter-spacing: var(--typeramp-uitext-sm-letter-spacing, 0px);
        font-weight: var(--font-weight-regular, 400);
      }
      /* With a title: 8px between the title and the content */
      .popover--has-heading .popover__body {
        padding-top: var(--global-gap-1xs, 8px);
      }

      /* ── Caret (arrow) base ─── */
      /* 12×12px square rotated 45° — same technique as ads-tooltip.
         The two border sides that face outward toward the trigger are
         drawn; the other two default to none (hidden under the panel). */
      .popover__caret {
        position: absolute;
        width: 12px;
        height: 12px;
        background: var(--tooltip-background);
        transform: rotate(45deg);
      }

      /* ─────────────────────────────────────────────────────────────────
         PLACEMENT VARIANTS
         Each block: (1) positions the panel, (2) positions the caret.
         All -start / -end variants share the same caret border sides as
         their center counterpart — only the caret's inset offset changes.
      ───────────────────────────────────────────────────────────────── */

      /* ── bottom (default) — panel below trigger, caret at center-top ─── */
      .popover--bottom {
        top: 100%;
        left: 50%;
        transform: translateX(-50%);
        margin-top: 10px;
      }
      .popover--bottom .popover__caret {
        top: -7px;
        left: 50%;
        margin-left: -6px;
        border-left: 1px solid var(--tooltip-border);
        border-top:  1px solid var(--tooltip-border);
      }

      /* ── bottom-start — panel below trigger, caret at top-left ─── */
      .popover--bottom-start {
        top: 100%;
        left: 0;
        margin-top: 10px;
      }
      .popover--bottom-start .popover__caret {
        top: -7px;
        left: 16px;
        border-left: 1px solid var(--tooltip-border);
        border-top:  1px solid var(--tooltip-border);
      }

      /* ── bottom-end — panel below trigger, caret at top-right ─── */
      .popover--bottom-end {
        top: 100%;
        right: 0;
        margin-top: 10px;
      }
      .popover--bottom-end .popover__caret {
        top: -7px;
        right: 16px;
        border-left: 1px solid var(--tooltip-border);
        border-top:  1px solid var(--tooltip-border);
      }

      /* ── top — panel above trigger, caret at center-bottom ─── */
      .popover--top {
        bottom: 100%;
        left: 50%;
        transform: translateX(-50%);
        margin-bottom: 10px;
      }
      .popover--top .popover__caret {
        bottom: -7px;
        left: 50%;
        margin-left: -6px;
        border-right:  1px solid var(--tooltip-border);
        border-bottom: 1px solid var(--tooltip-border);
      }

      /* ── top-start — panel above trigger, caret at bottom-left ─── */
      .popover--top-start {
        bottom: 100%;
        left: 0;
        margin-bottom: 10px;
      }
      .popover--top-start .popover__caret {
        bottom: -7px;
        left: 16px;
        border-right:  1px solid var(--tooltip-border);
        border-bottom: 1px solid var(--tooltip-border);
      }

      /* ── top-end — panel above trigger, caret at bottom-right ─── */
      .popover--top-end {
        bottom: 100%;
        right: 0;
        margin-bottom: 10px;
      }
      .popover--top-end .popover__caret {
        bottom: -7px;
        right: 16px;
        border-right:  1px solid var(--tooltip-border);
        border-bottom: 1px solid var(--tooltip-border);
      }

      /* ── right — panel to the right, caret at center-left ─── */
      .popover--right {
        left: 100%;
        top: 50%;
        transform: translateY(-50%);
        margin-left: 10px;
      }
      .popover--right .popover__caret {
        left: -7px;
        top: 50%;
        margin-top: -6px;
        border-left:   1px solid var(--tooltip-border);
        border-bottom: 1px solid var(--tooltip-border);
      }

      /* ── right-start — panel to the right, caret at top-left ─── */
      .popover--right-start {
        left: 100%;
        top: 0;
        margin-left: 10px;
      }
      .popover--right-start .popover__caret {
        left: -7px;
        top: 16px;
        border-left:   1px solid var(--tooltip-border);
        border-bottom: 1px solid var(--tooltip-border);
      }

      /* ── right-end — panel to the right, caret at bottom-left ─── */
      .popover--right-end {
        left: 100%;
        bottom: 0;
        margin-left: 10px;
      }
      .popover--right-end .popover__caret {
        left: -7px;
        bottom: 16px;
        border-left:   1px solid var(--tooltip-border);
        border-bottom: 1px solid var(--tooltip-border);
      }

      /* ── left — panel to the left, caret at center-right ─── */
      .popover--left {
        right: 100%;
        top: 50%;
        transform: translateY(-50%);
        margin-right: 10px;
      }
      .popover--left .popover__caret {
        right: -7px;
        top: 50%;
        margin-top: -6px;
        border-right: 1px solid var(--tooltip-border);
        border-top:   1px solid var(--tooltip-border);
      }

      /* ── left-start — panel to the left, caret at top-right ─── */
      .popover--left-start {
        right: 100%;
        top: 0;
        margin-right: 10px;
      }
      .popover--left-start .popover__caret {
        right: -7px;
        top: 16px;
        border-right: 1px solid var(--tooltip-border);
        border-top:   1px solid var(--tooltip-border);
      }

      /* ── left-end — panel to the left, caret at bottom-right ─── */
      .popover--left-end {
        right: 100%;
        bottom: 0;
        margin-right: 10px;
      }
      .popover--left-end .popover__caret {
        right: -7px;
        bottom: 16px;
        border-right: 1px solid var(--tooltip-border);
        border-top:   1px solid var(--tooltip-border);
      }

      /* ── none — no caret; panel appears below trigger, left-aligned ─── */
      .popover--none {
        top: 100%;
        left: 0;
        margin-top: 4px;
      }
      .popover--none .popover__caret {
        display: none;
      }
    `;
  }
}

// Static counter — ensures every instance gets a unique ARIA ID.
AdsPopover._seq = 0;

customElements.define('ads-popover', AdsPopover);
