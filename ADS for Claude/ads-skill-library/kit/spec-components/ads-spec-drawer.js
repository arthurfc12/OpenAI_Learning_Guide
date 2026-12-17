/**
 * ADS Drawer — <ads-drawer>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 * Native Custom Element, shadow DOM. Follows the same patterns as other ADS
 * web components: class extends HTMLElement, observedAttributes + getters,
 * innerHTML-based render, inline style injection.
 *
 * Note: The original contract (ads-spec-drawer.contract.tsx ADR-003) specified a
 * vanilla HTML/CSS/JS class-based implementation. This web component supersedes
 * that decision at UX Studio's request. The same accessibility requirements,
 * token dependencies, and animation contract (data-state="open"|"closing") apply.
 * The vanilla pattern in style.css and Drawer.html is retained for documentation.
 *
 * All visual values come from CSS custom properties in spec-tokens.css.
 * They cascade through the shadow boundary automatically — no extra wiring
 * needed for theming.
 *
 * Attributes:
 *   heading      string. Required. Drawer title text displayed in the header.
 *   description  string. Optional. Secondary text below the title.
 *   edge         "right" | "left". Default: "right". Edge the panel slides from.
 *   open         boolean. Presence = visible. Absence = hidden. Toggle to show/hide.
 *
 * Methods:
 *   show()    Adds the `open` attribute → shows the drawer with slide-in animation.
 *   hide()    Initiates the slide-out animation, then removes the `open` attribute.
 *   toggle()  Toggles visibility.
 *
 * Events (dispatched on the host element, bubbles: true):
 *   ads-drawer-open   Fired when the drawer becomes visible (on open).
 *   ads-drawer-close  Fired when the drawer is fully hidden (after close animation ends).
 *
 * Slots:
 *   (default)  Body content — placed inside the scrollable drawer body area.
 *   footer     Action buttons — rendered in the footer bar. Footer is hidden
 *              automatically when no content is slotted into it. Wrap buttons
 *              in a <div slot="footer"> — the div is the slotted element, so
 *              buttons inside it must be targeted from the page stylesheet:
 *                [slot="footer"] { display:flex; flex-direction:column; width:100%; }
 *                [slot="footer"] ads-button { display:block; width:100%; }
 *                [slot="footer"] ads-button::part(base) { width:100%; }
 *
 * CSS Parts:
 *   overlay       The full-viewport scrim.
 *   panel         The sliding drawer panel.
 *   header        The header bar (title + close button).
 *   close-button  The ads-close-button element.
 *   body          The scrollable body area.
 *   footer        The optional footer area.
 *
 * Shadow DOM structure:
 *   <div class="overlay" part="overlay">
 *   <div class="panel" role="dialog" aria-modal="true" ... part="panel">
 *     <div class="header" part="header">
 *       <div class="header__text">
 *         <h2 class="title" id="drawer-title">{heading}</h2>
 *         <p class="description">{description}</p>  <!-- only when description is set -->
 *       </div>
 *       <ads-close-button aria-label="Close drawer" part="close-button"></ads-close-button>
 *     </div>
 *     <div class="body" part="body"><slot></slot></div>
 *     <div class="footer" part="footer"><slot name="footer"></slot></div>
 *   </div>
 *
 * Usage:
 *   <!-- Right-edge drawer (default) -->
 *   <ads-drawer heading="Filter results" description="Narrow the list below." id="filter-drawer">
 *     <p>Body content here — scrolls if it overflows.</p>
 *     <div slot="footer">
 *       <ads-button palette="brand" variant="primary"   label="Apply"></ads-button>
 *       <ads-button palette="brand" variant="secondary" label="Cancel"></ads-button>
 *     </div>
 *   </ads-drawer>
 *
 *   <!-- Left-edge drawer -->
 *   <ads-drawer heading="Navigation" edge="left" id="nav-drawer">
 *     <p>Navigation content here.</p>
 *   </ads-drawer>
 *
 *   // Open programmatically:
 *   document.getElementById('filter-drawer').show();
 *
 *   // Listen for events:
 *   document.getElementById('filter-drawer').addEventListener('ads-drawer-close', () => console.log('closed'));
 *
 * Dependencies:
 *   ads-spec-close-button.js must be loaded before this script.
 */

class AdsDrawer extends HTMLElement {

  // ─── Observed attributes ──────────────────────────────────────────────────
  // Changes to these trigger attributeChangedCallback → partial or full re-render.

  static get observedAttributes() {
    return ['heading', 'description', 'edge', 'open'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });

    // Bind event handlers once so the same reference can be removed later.
    this._boundKeydown = this._handleKeydown.bind(this);

    // Guard flag: true while the slide-out animation is in progress.
    // Prevents attributeChangedCallback from starting a second close cycle.
    this._isClosing = false;

    // The element that triggered the drawer open — focus returns here on close.
    this._previousFocus = null;
  }

  // ─── Attribute accessors ──────────────────────────────────────────────────

  /** @returns {boolean} Whether the drawer is currently open */
  get isOpen()      { return this.hasAttribute('open'); }

  /** @returns {string} Drawer heading text */
  get heading()     { return this.getAttribute('heading') || ''; }

  /** @returns {string} Optional description text, or empty string */
  get description() { return this.getAttribute('description') || ''; }

  /**
   * @returns {'right'|'left'} Which edge the panel slides from.
   * 'right' is the default per the ADS spec.
   */
  get edge()        { return this.getAttribute('edge') || 'right'; }

  // ─── Public API ───────────────────────────────────────────────────────────

  /** Shows the drawer with a slide-in animation. */
  show() { if (!this.isOpen) this.setAttribute('open', ''); }

  /**
   * Initiates the slide-out animation and hides the drawer.
   * The `open` attribute is removed and `ads-drawer-close` fires only after
   * the animation completes (or immediately when prefers-reduced-motion is set).
   */
  hide() {
    if (this.isOpen && !this._isClosing) this._startClose();
  }

  /** Toggles visibility. */
  toggle() { if (this.isOpen) { this.hide(); } else { this.show(); } }

  // ─── Lifecycle ────────────────────────────────────────────────────────────

  connectedCallback() {
    // Build the full shadow DOM structure on first connection.
    this._buildShadow();
    // If the `open` attribute was already present (e.g. SSR or late upgrade),
    // apply the open state immediately without animation.
    if (this.isOpen) this._applyOpenState();
  }

  disconnectedCallback() {
    // Always clean up document-level listeners and scroll lock on removal.
    document.removeEventListener('keydown', this._boundKeydown);
    document.body.style.overflow = '';
  }

  attributeChangedCallback(name) {
    if (!this.isConnected) return;

    if (name === 'open') {
      if (this.isOpen) {
        // `open` attribute added — show the drawer.
        this._applyOpenState();
      } else if (!this._isClosing) {
        // `open` attribute removed externally (not via our own animation callback).
        // Only trigger animated close if the panel is currently visible.
        const panel = this.shadowRoot.querySelector('.panel');
        if (panel && !panel.hidden) {
          this._startClose();
        }
      }
      // If _isClosing is true, the animation is already in progress — ignore.
    } else {
      // heading, description, or edge changed → rebuild shadow DOM, then re-apply state.
      this._buildShadow();
      if (this.isOpen) this._applyOpenState();
    }
  }

  // ─── Shadow DOM build ─────────────────────────────────────────────────────
  // Builds the full shadow DOM. Called once on connectedCallback and again only
  // when heading, description, or edge changes — not on open/close transitions.
  // This keeps element references stable for _applyOpenState's querySelector calls.

  _buildShadow() {
    const { heading, description, edge } = this;
    const isLeft = edge === 'left';

    this.shadowRoot.innerHTML = `
      <style>${this._css(isLeft)}</style>

      <!-- Full-viewport scrim — click to close; aria-hidden always (decorative) -->
      <div class="overlay" part="overlay" aria-hidden="true" hidden></div>

      <!-- The sliding drawer panel — dialog role for screen readers -->
      <div
        class="panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        tabindex="-1"
        part="panel"
        hidden
      >
        <!-- Header: title block (left) + close button (right) -->
        <div class="header" part="header">
          <div class="header__text">
            <h2 class="title" id="drawer-title">${this._escapeHtml(heading)}</h2>
            ${description ? `<p class="description">${this._escapeHtml(description)}</p>` : ''}
          </div>
          <!-- ads-close-button uses delegatesFocus:true — .focus() on this element
               routes keyboard focus to its inner <button> automatically. -->
          <ads-close-button
            class="close-btn"
            aria-label="Close drawer"
            part="close-button"
          ></ads-close-button>
        </div>

        <!-- Body: scrollable content; default slot accepts any child elements -->
        <div class="body" part="body">
          <slot></slot>
        </div>

        <!-- Footer: optional action slot; hidden automatically when empty -->
        <div class="footer" part="footer">
          <slot name="footer"></slot>
        </div>
      </div>
    `;

    // ── Wire close button ────────────────────────────────────────────────
    this.shadowRoot.querySelector('.close-btn')
      .addEventListener('click', () => this.hide());

    // ── Wire overlay click ───────────────────────────────────────────────
    this.shadowRoot.querySelector('.overlay')
      .addEventListener('click', () => this.hide());

    // ── Auto-hide footer when the slot is empty ──────────────────────────
    // slotchange fires both initially and when slotted content changes.
    const footerSlot = this.shadowRoot.querySelector('slot[name="footer"]');
    const footerEl   = this.shadowRoot.querySelector('.footer');

    const updateFooter = () => {
      const hasContent = footerSlot.assignedElements().length > 0;
      footerEl.classList.toggle('footer--empty', !hasContent);
    };

    footerSlot.addEventListener('slotchange', updateFooter);
    // Initial check after the first slot assignment round trip.
    requestAnimationFrame(updateFooter);
  }

  // ─── Open state ──────────────────────────────────────────────────────────
  // Shows the overlay and panel, drives the slide-in animation, locks scroll,
  // saves focus origin, and registers keyboard listeners.
  // Called by attributeChangedCallback when the `open` attribute is set.

  _applyOpenState() {
    const panel   = this.shadowRoot.querySelector('.panel');
    const overlay = this.shadowRoot.querySelector('.overlay');
    if (!panel || !overlay) return;

    // Unhide both elements first, then set data-state one rAF later so the
    // browser registers them as visible before the animation starts. Without
    // this gap the "from" keyframe can be skipped on first paint.
    overlay.hidden = false;
    panel.hidden   = false;

    requestAnimationFrame(() => {
      panel.dataset.state   = 'open';
      overlay.dataset.state = 'open';
      // Move focus to the panel (tabindex=-1); ads-close-button will receive
      // focus on first Tab press inside the drawer.
      panel.focus();
    });

    // Save the focus origin for return on close (WCAG 2.4.3 Focus Order).
    if (!this._previousFocus) {
      this._previousFocus = document.activeElement;
    }

    // Lock page scroll while the drawer is open.
    document.body.style.overflow = 'hidden';

    // Register Escape / Tab listeners on the document.
    document.removeEventListener('keydown', this._boundKeydown); // dedupe guard
    document.addEventListener('keydown', this._boundKeydown);

    this.dispatchEvent(new CustomEvent('ads-drawer-open', { bubbles: true }));
  }

  // ─── Close animation ─────────────────────────────────────────────────────
  // Triggers the slide-out animation and, after it completes, hides the panel,
  // restores scroll, returns focus, and fires ads-drawer-close.
  // Handles prefers-reduced-motion by skipping the animation entirely.

  _startClose() {
    if (this._isClosing) return;
    this._isClosing = true;

    const panel   = this.shadowRoot.querySelector('.panel');
    const overlay = this.shadowRoot.querySelector('.overlay');
    if (!panel || !overlay) {
      this._isClosing = false;
      return;
    }

    // Capture the return-focus target before nulling it.
    const returnFocus = this._previousFocus;
    this._previousFocus = null;

    // Unregister keyboard listener immediately — Escape during slide-out should not
    // trigger a second close call.
    document.removeEventListener('keydown', this._boundKeydown);

    // Executed after the animation completes (or immediately if motion is reduced).
    const finalize = () => {
      this._isClosing = false;

      // Remove animation state before hiding to avoid stale animation on next open.
      panel.removeAttribute('data-state');
      overlay.removeAttribute('data-state');

      // Hide both elements.
      panel.hidden   = true;
      overlay.hidden = true;

      // Restore page scroll.
      document.body.style.overflow = '';

      // Sync the `open` attribute if it was removed by hide() rather than by
      // external attribute removal. The attribute removal triggers
      // attributeChangedCallback, but _isClosing is false and panel.hidden is
      // true at that point, so no second close cycle starts.
      if (this.hasAttribute('open')) {
        this.removeAttribute('open');
      }

      // Return focus to the element that opened the drawer (WCAG 2.4.3).
      if (returnFocus) returnFocus.focus();

      // Fire close event after panel is fully hidden and focus is returned.
      this.dispatchEvent(new CustomEvent('ads-drawer-close', { bubbles: true }));
    };

    // Skip the animation when the user prefers reduced motion — just finalize.
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      finalize();
    } else {
      panel.dataset.state   = 'closing';
      overlay.dataset.state = 'closing';
      // { once: true } auto-removes the listener after it fires.
      panel.addEventListener('animationend', finalize, { once: true });
    }
  }

  // ─── Keyboard handling ───────────────────────────────────────────────────

  _handleKeydown(e) {
    if (e.key === 'Escape') {
      // Escape always closes the drawer (ARIA 1.2 dialog pattern requirement).
      e.preventDefault();
      this.hide();
      return;
    }

    if (e.key === 'Tab') {
      // Trap focus inside the drawer while it is open.
      this._trapFocus(e);
    }
  }

  /**
   * Constrains Tab / Shift+Tab to focusable elements inside the drawer.
   * Combines shadow DOM focusables (close button) with light DOM slotted children.
   * @param {KeyboardEvent} e
   */
  _trapFocus(e) {
    // Shadow DOM focusables — ads-close-button uses delegatesFocus:true so
    // querying by tag name includes it correctly in the trap cycle.
    const shadowFocusable = Array.from(
      this.shadowRoot.querySelectorAll(
        'ads-close-button:not([disabled]), button:not([disabled]), [href], ' +
        'input:not([disabled]), select:not([disabled]), textarea:not([disabled]), ' +
        '[tabindex]:not([tabindex="-1"])'
      )
    );

    // Light DOM focusables — elements slotted into the default and footer slots.
    const slottedFocusable = Array.from(
      this.querySelectorAll(
        'button:not([disabled]), [href], input:not([disabled]), ' +
        'select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    );

    const all = [...shadowFocusable, ...slottedFocusable];
    if (all.length === 0) return;

    const first = all[0];
    const last  = all[all.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      // Shift+Tab on first element → wrap to last.
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      // Tab on last element → wrap to first.
      e.preventDefault();
      first.focus();
    }
  }

  // ─── Styles ───────────────────────────────────────────────────────────────
  // All var(--*) references resolve from the host document's spec-tokens.css.
  // CSS custom properties cascade through shadow boundaries automatically.
  //
  // @param {boolean} isLeft — true when edge="left"; flips panel position,
  //   border side, corner radius, and animation direction.

  _css(isLeft) {
    // Animation keyframe names are unique per edge to avoid cross-contamination
    // when both variants exist on the same page simultaneously.
    const dir     = isLeft ? 'left' : 'right';
    const slideIn = isLeft ? 'translateX(-100%)' : 'translateX(100%)';

    return `
      /* ── [hidden] override ─────────────────────────────────────────── */
      /* The UA [hidden] rule sets display:none but does not override the
         component's own display:flex/display:flex on .panel and .overlay.
         This explicit rule restores the correct hidden behaviour inside
         the shadow DOM — mirrors the same fix in style.css for the vanilla
         pattern (.drawer[hidden], .drawer-overlay[hidden] { display:none !important }). */
      .panel[hidden], .overlay[hidden] { display: none !important; }

      /* ── Overlay — full-viewport scrim ────────────────────────────── */
      /* position:fixed places it over the viewport regardless of where
         <ads-drawer> sits in the DOM. z-index 300 matches --z-drawer-overlay. */
      .overlay {
        position: fixed;
        inset: 0;
        background: var(--drawer-overlay-color, rgba(0, 0, 0, 0.5));
        -webkit-backdrop-filter: blur(var(--drawer-overlay-blur, 4px));
                backdrop-filter: blur(var(--drawer-overlay-blur, 4px));
        z-index: 300;
        cursor: pointer; /* click to close affordance */
      }

      /* Overlay fade-in — triggered when data-state="open" is set */
      .overlay[data-state="open"] {
        animation:
          drawer-overlay-${dir}-in
          calc(var(--drawer-motion-duration, 300) * 1ms)
          cubic-bezier(
            var(--drawer-motion-bezier-a, 0),
            var(--drawer-motion-bezier-b, 0),
            var(--drawer-motion-bezier-c, 0.58),
            var(--drawer-motion-bezier-d, 1)
          ) forwards;
      }

      /* Overlay fade-out — triggered when data-state="closing" is set */
      .overlay[data-state="closing"] {
        animation:
          drawer-overlay-${dir}-out
          calc(var(--drawer-motion-duration, 300) * 1ms)
          cubic-bezier(
            var(--drawer-motion-bezier-a, 0),
            var(--drawer-motion-bezier-b, 0),
            var(--drawer-motion-bezier-c, 0.58),
            var(--drawer-motion-bezier-d, 1)
          ) forwards;
      }

      /* ── Panel — the sliding drawer ───────────────────────────────── */
      /* z-index 301 stacks the panel above the overlay (300).
         flex column fills the full viewport height.
         outline:none on the panel itself — focus ring is on inner elements. */
      .panel {
        position: fixed;
        top: 0;
        bottom: 0;
        ${isLeft ? 'left: 0;' : 'right: 0;'}
        width: var(--drawer-width, 400px);
        z-index: 301;
        display: flex;
        flex-direction: column;
        background-color: var(--drawer-background, #ffffff);
        ${isLeft
          ? 'border-right: var(--border-xs, 1px) solid var(--drawer-border-color); border-radius: 0 var(--drawer-corners-inner, 0px) var(--drawer-corners-inner, 0px) 0;'
          : 'border-left: var(--border-xs, 1px) solid var(--drawer-border-color); border-radius: var(--drawer-corners-inner, 0px) 0 0 var(--drawer-corners-inner, 0px);'
        }
        box-shadow:
          var(--drawer-shadow-a-x, 0px)
          var(--drawer-shadow-a-y, 8px)
          var(--drawer-shadow-a-blur, 12px)
          var(--drawer-shadow-a-spread, 6px)
          var(--drawer-shadow-a-color, rgba(0, 0, 0, 0.15)),
          var(--drawer-shadow-b-x, 0px)
          var(--drawer-shadow-b-y, 4px)
          var(--drawer-shadow-b-blur, 4px)
          var(--drawer-shadow-b-spread, 0px)
          var(--drawer-shadow-b-color, rgba(0, 0, 0, 0.30));
        overflow: hidden;
        outline: none;
      }

      /* Panel slide-in — triggered when data-state="open" is set */
      .panel[data-state="open"] {
        animation:
          drawer-panel-${dir}-in
          calc(var(--drawer-motion-duration, 300) * 1ms)
          cubic-bezier(
            var(--drawer-motion-bezier-a, 0),
            var(--drawer-motion-bezier-b, 0),
            var(--drawer-motion-bezier-c, 0.58),
            var(--drawer-motion-bezier-d, 1)
          ) forwards;
      }

      /* Panel slide-out — triggered when data-state="closing" is set.
         animationend on the panel is what triggers finalize() in _startClose. */
      .panel[data-state="closing"] {
        animation:
          drawer-panel-${dir}-out
          calc(var(--drawer-motion-duration, 300) * 1ms)
          cubic-bezier(
            var(--drawer-motion-bezier-a, 0),
            var(--drawer-motion-bezier-b, 0),
            var(--drawer-motion-bezier-c, 0.58),
            var(--drawer-motion-bezier-d, 1)
          ) forwards;
      }

      /* ── Header ─────────────────────────────────────────────────────── */
      /* flex row: title block (flex:1, left) + close button (right).
         padding-right is 8px only — the close button has its own internal padding. */
      .header {
        display: flex;
        align-items: center;
        gap: 8px;
        padding:
          var(--drawer-padding-y, 24px)
          8px
          var(--drawer-padding-y, 24px)
          var(--drawer-padding-x, 32px);
        border-bottom: var(--border-xs, 1px) solid var(--drawer-header-border-color);
        flex-shrink: 0; /* header never scrolls */
        box-sizing: border-box;
      }

      /* Column wrapper for title + optional description */
      .header__text {
        display: flex;
        flex-direction: column;
        gap: 2px;
        flex: 1;
        min-width: 0; /* allows text-overflow on the title */
      }

      /* ── Title ──────────────────────────────────────────────────────── */
      /* Semibold Body LG — matches drawer title spec. text-overflow handles
         long titles without breaking the header height. */
      .title {
        margin: 0;
        font-family: var(--font-brand, 'Graphik', sans-serif);
        font-size: var(--typeramp-body-lg-font-size, 18px);
        line-height: var(--typeramp-body-lg-line-height, 28px);
        font-weight: 600;
        color: var(--global-text-headline-color-primary);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      /* ── Description ────────────────────────────────────────────────── */
      /* Optional secondary text. Normal weight Body SM.
         Rendered only when the description attribute is set. */
      .description {
        margin: 0;
        font-family: var(--font-brand, 'Graphik', sans-serif);
        font-size: var(--typeramp-body-sm-font-size, 14px);
        line-height: var(--typeramp-body-sm-line-height, 22px);
        font-weight: 400;
        color: var(--global-text-body-color-secondary);
      }

      /* ── Body ───────────────────────────────────────────────────────── */
      /* flex:1 fills all available height between header and footer.
         overflow-y:auto enables scroll for content taller than the viewport. */
      .body {
        flex: 1;
        overflow-y: auto;
        padding:
          var(--drawer-padding-y, 24px)
          var(--drawer-padding-x, 32px);
        color: var(--global-text-body-color-primary);
        font-family: var(--font-brand, 'Graphik', sans-serif);
        font-size: var(--typeramp-body-md-font-size, 16px);
        line-height: var(--typeramp-body-md-line-height, 24px);
        box-sizing: border-box;
      }

      /* ── Footer ─────────────────────────────────────────────────────── */
      /* Right-aligned: secondary action first (left), primary action last (right).
         flex-shrink:0 — footer never scrolls.
         Collapsed via .footer--empty when no content is slotted.
         flex-direction:column so slotted buttons stack and fill the full width. */
      .footer {
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding:
          var(--drawer-padding-y, 24px)
          var(--drawer-padding-x, 32px);
        border-top: var(--border-xs, 1px) solid var(--drawer-footer-border-color);
        flex-shrink: 0;
        box-sizing: border-box;
      }

      /* The footer slot receives a <div> wrapper, not the buttons directly.
         ::slotted() can only match the directly-slotted element — the <div>.
         Make that div a full-width column so its ads-button children stack.
         Note: ads-button width inside the wrapper must be set from the page's
         light-DOM stylesheet using [slot="footer"] ads-button::part(base). */
      ::slotted(div) {
        display: flex;
        flex-direction: column;
        width: 100%;
      }

      /* Class toggled by slotchange listener in _buildShadow(). */
      .footer--empty { display: none; }

      /* ── Slotted content ─────────────────────────────────────────────── */
      /* Slotted elements inherit color and font-family from the body context. */
      ::slotted(*) {
        color: inherit;
        font-family: inherit;
      }

      /* ── Animations ─────────────────────────────────────────────────── */
      /* Keyframe names include the edge direction so left and right drawers
         can coexist on the same page without name collisions inside the
         same shadow root. */
      @keyframes drawer-overlay-${dir}-in {
        from { opacity: 0; }
        to   { opacity: 1; }
      }

      @keyframes drawer-overlay-${dir}-out {
        from { opacity: 1; }
        to   { opacity: 0; }
      }

      @keyframes drawer-panel-${dir}-in {
        from { transform: ${slideIn}; }
        to   { transform: translateX(0); }
      }

      @keyframes drawer-panel-${dir}-out {
        from { transform: translateX(0); }
        to   { transform: ${slideIn}; }
      }

      /* Respect prefers-reduced-motion — skip animations.
         The JS _startClose() also detects this via matchMedia and calls
         finalize() directly so animationend never needs to fire. */
      @media (prefers-reduced-motion: reduce) {
        .overlay[data-state],
        .panel[data-state] {
          animation: none;
        }
      }
    `;
  }

  // ─── Utilities ───────────────────────────────────────────────────────────

  /**
   * Escapes a string for safe insertion as HTML text content.
   * Prevents XSS from attribute values containing angle brackets or ampersands.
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
}

// Register as <ads-drawer>
customElements.define('ads-drawer', AdsDrawer);
