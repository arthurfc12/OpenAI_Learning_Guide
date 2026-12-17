/**
 * ADS Modal — <ads-modal>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 * Native Custom Element, shadow DOM. Follows the same pattern as other ADS
 * web components: class extends HTMLElement, observedAttributes + getters,
 * innerHTML-based render, inline style injection.
 *
 * All visual values come from CSS custom properties in spec-tokens.css.
 * They cascade through the shadow boundary automatically — no extra wiring
 * needed for theming.
 *
 * Attributes:
 *   heading  string. Required. Modal title text displayed in the header.
 *   open     boolean. Presence = visible. Absence = hidden. Toggle to show/hide.
 *   size     "default" | "full-sheet". Default: "default"
 *            "default" — centered panel, 480px min / 640px max on desktop.
 *            "full-sheet" — 80px margin each side on desktop (calc(100vw - 160px)
 *            wide, calc(100vh - 160px) tall). Both sizes cover the full viewport
 *            on tablet and mobile (≤768px, touching all edges, 0 margins).
 *
 * Methods:
 *   show()    Adds the `open` attribute → shows the modal.
 *   hide()    Removes the `open` attribute → hides the modal.
 *   toggle()  Toggles visibility.
 *
 * Events (dispatched on the host element, bubble: true):
 *   ads-modal-open   Fired when the modal becomes visible.
 *   ads-modal-close  Fired when the modal is hidden.
 *
 * Slots:
 *   (default)  Body content — placed inside the scrollable modal body area.
 *   footer     Action buttons — rendered in the footer bar below the body.
 *              If no footer slot content is provided, the footer is hidden.
 *
 * Shadow DOM structure:
 *   <div class="backdrop">
 *     <div class="modal modal--{size}" role="dialog" aria-modal="true">
 *       <div class="modal__accentbar" aria-hidden="true"></div>
 *       <div class="modal__header">
 *         <h2 class="modal__heading">{heading}</h2>
 *         <ads-close-button class="modal__close" aria-label="Close modal"></ads-close-button>
 *       </div>
 *       <div class="modal__body">
 *         <ads-scrollbar class="modal__scrollbar" variant="brand">
 *           <div class="modal__body-content"><slot></slot></div>
 *         </ads-scrollbar>
 *       </div>
 *       <div class="modal__footer"><slot name="footer"></slot></div>
 *     </div>
 *   </div>
 *
 * Dependencies (must load before ads-spec-modal.js):
 *   ads-spec-close-button.js — used in the header
 *   ads-spec-scrollbar.js    — used for the body scroll area
 *
 * Usage:
 *   <ads-modal heading="Confirm action" id="confirm-modal">
 *     <p>Are you sure you want to proceed?</p>
 *     <div slot="footer">
 *       <button class="btn btn--ghost" onclick="document.getElementById('confirm-modal').hide()">Cancel</button>
 *       <button class="btn btn--primary" onclick="confirm()">Confirm</button>
 *     </div>
 *   </ads-modal>
 *
 *   // Open programmatically:
 *   document.getElementById('confirm-modal').show();
 */

class AdsModal extends HTMLElement {

  // ─── Observed attributes ──────────────────────────────────────────────────
  // Changes to these trigger attributeChangedCallback → partial or full re-render.

  static get observedAttributes() {
    return ['heading', 'open', 'size'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });

    // Bind event handlers once so the same reference can be removed later.
    // We must use bound methods to unregister document-level listeners on close.
    this._boundKeydown = this._handleKeydown.bind(this);
  }

  // ─── Attribute accessors ──────────────────────────────────────────────────

  /** @returns {boolean} Whether the modal is currently visible */
  get isOpen()  { return this.hasAttribute('open'); }

  /** @returns {string} Modal title text */
  get heading() { return this.getAttribute('heading') || ''; }

  /** @returns {'default'|'full-sheet'} Size variant */
  get size()    { return this.getAttribute('size') || 'default'; }

  // ─── Public API ───────────────────────────────────────────────────────────

  /** Shows the modal. */
  show() { if (!this.isOpen) this.setAttribute('open', ''); }

  /** Hides the modal. */
  hide() { if (this.isOpen) this.removeAttribute('open'); }

  /** Toggles modal visibility. */
  toggle() { if (this.isOpen) { this.hide(); } else { this.show(); } }

  // ─── Lifecycle ────────────────────────────────────────────────────────────

  connectedCallback() {
    // Build the shadow DOM structure once.
    this._buildShadow();
    // Apply current open state without rebuilding the DOM.
    this._applyOpenState();
  }

  disconnectedCallback() {
    // Always remove the document keydown listener on removal.
    // Also restore body scroll in case the modal was open when removed.
    document.removeEventListener('keydown', this._boundKeydown);
    document.body.style.overflow = '';
  }

  attributeChangedCallback(name) {
    if (!this.isConnected) return;

    if (name === 'open') {
      // Show/hide: just toggle classes — no DOM rebuild needed.
      this._applyOpenState();
    } else {
      // heading or size changed: rebuild the shadow DOM then re-apply state.
      this._buildShadow();
      this._applyOpenState();
    }
  }

  // ─── Shadow DOM build ─────────────────────────────────────────────────────
  // Builds the full shadow DOM. Called once on connect, and again only when
  // heading or size changes (not on open/close). This keeps the element
  // reference stable for _applyOpenState's querySelector calls.

  _buildShadow() {
    const { heading, size } = this;

    this.shadowRoot.innerHTML = `
      <style>${this._css()}</style>

      <!-- Backdrop — full-screen scrim; clicking it closes the modal -->
      <div class="backdrop" part="backdrop">

        <!-- Modal panel — dialog semantics; aria-modal traps AT focus -->
        <div
          class="modal modal--${size}"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-heading"
          tabindex="-1"
          part="modal"
        >
          <!-- Accent bar — brand purple in light mode; transparent in dark mode -->
          <div class="modal__accentbar" aria-hidden="true"></div>

          <!-- Header — background-secondary surface, title, close button -->
          <div class="modal__header" part="header">
            <h2 class="modal__heading" id="modal-heading">${this._escapeHtml(heading)}</h2>
            <!-- ADS close button — ads-close-button.js must be loaded before ads-modal.js.
                 delegatesFocus:true on its shadow root means calling .focus() on this element
                 correctly routes keyboard focus to its inner <button>. -->
            <ads-close-button
              class="modal__close"
              aria-label="Close modal"
              part="close-button"
            ></ads-close-button>
          </div>

          <!-- Body — scrolls when content exceeds the modal's max height.
               ADS scrollbar styling is applied directly via webkit pseudo-
               elements and scrollbar-color so no nested shadow DOM is needed. -->
          <div class="modal__body" part="body">
            <div class="modal__body-content">
              <slot></slot>
            </div>
          </div>

          <!-- Footer — action buttons slot; hidden when no content is slotted -->
          <div class="modal__footer" part="footer">
            <slot name="footer"></slot>
          </div>
        </div>

      </div>
    `;

    // ── Wire up close button ─────────────────────────────────────────────
    this.shadowRoot.querySelector('.modal__close')
      .addEventListener('click', () => this.hide());

    // ── Backdrop click closes modal ──────────────────────────────────────
    // Only close when the backdrop itself is clicked, not the modal panel.
    const backdrop = this.shadowRoot.querySelector('.backdrop');
    backdrop.addEventListener('click', e => {
      if (e.target === backdrop) this.hide();
    });

    // ── Hide footer when the footer slot is empty ────────────────────────
    // If no elements are slotted into the footer, collapse it to 0 height.
    // slotchange fires both initially and when slotted content changes.
    const footerSlot = this.shadowRoot.querySelector('slot[name="footer"]');
    const footerEl   = this.shadowRoot.querySelector('.modal__footer');

    const updateFooter = () => {
      const hasContent = footerSlot.assignedElements().length > 0;
      footerEl.classList.toggle('modal__footer--empty', !hasContent);
    };

    footerSlot.addEventListener('slotchange', updateFooter);
    // Initial check runs after the first slot assignment round trip.
    requestAnimationFrame(updateFooter);
  }

  // ─── Open/close state ────────────────────────────────────────────────────
  // Updates CSS classes and side-effects (focus, scroll lock, events)
  // without rebuilding the shadow DOM. Called on every `open` change.

  _applyOpenState() {
    const backdrop = this.shadowRoot.querySelector('.backdrop');
    const modal    = this.shadowRoot.querySelector('.modal');
    if (!backdrop || !modal) return;

    // Always unregister first to avoid duplicate listeners.
    document.removeEventListener('keydown', this._boundKeydown);

    if (this.isOpen) {
      // Show backdrop and modal with CSS entry animations.
      backdrop.classList.add('backdrop--visible');
      modal.classList.add('modal--visible');

      // Lock page scroll behind the modal.
      document.body.style.overflow = 'hidden';

      // Register Escape / Tab listeners on the document.
      document.addEventListener('keydown', this._boundKeydown);

      // Save focus origin so we can restore it on close (WCAG 3.2.2).
      if (!this._previousFocus) {
        this._previousFocus = document.activeElement;
      }

      // Move focus to the modal panel on open. The panel has tabindex="-1"
      // and outline:none so it receives focus silently — the close button
      // stays in its rested state. Focus is still inside the dialog for AT.
      requestAnimationFrame(() => {
        const modal = this.shadowRoot.querySelector('.modal');
        if (modal) modal.focus();
      });

      this.dispatchEvent(new CustomEvent('ads-modal-open', { bubbles: true }));

    } else {
      // Hide backdrop and modal (no exit animation — DOM removes instantly).
      backdrop.classList.remove('backdrop--visible');
      modal.classList.remove('modal--visible');

      // Restore page scroll.
      document.body.style.overflow = '';

      // Return focus to the element that opened the modal.
      if (this._previousFocus) {
        this._previousFocus.focus();
        this._previousFocus = null;
      }

      this.dispatchEvent(new CustomEvent('ads-modal-close', { bubbles: true }));
    }
  }

  // ─── Keyboard handling ───────────────────────────────────────────────────

  _handleKeydown(e) {
    if (e.key === 'Escape') {
      // Escape always closes the modal.
      e.preventDefault();
      this.hide();
      return;
    }

    if (e.key === 'Tab') {
      // Trap focus inside the modal while it is open.
      this._trapFocus(e);
    }
  }

  /**
   * Constrains Tab/Shift+Tab navigation to focusable elements inside the modal.
   * Combines shadow DOM focusables (close button) with light DOM slotted children.
   * @param {KeyboardEvent} e
   */
  _trapFocus(e) {
    // Collect all focusable elements in shadow DOM.
    // ads-close-button uses delegatesFocus:true — querying it by tag name
    // includes it in the trap so Tab/Shift+Tab wraps correctly.
    const shadowFocusable = Array.from(
      this.shadowRoot.querySelectorAll(
        'button:not([disabled]), ads-close-button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    );

    // Collect all focusable elements slotted into the modal (light DOM).
    const slottedFocusable = Array.from(
      this.querySelectorAll(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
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
  // Token format notes:
  //   --modal-header-height            → px
  //   --modal-accentbar-height         → px
  //   --modal-header-padding-*         → px
  //   --modal-footer-padding-*         → px
  //   --modal-border-width-*           → px
  //   --modal-footer-border-width      → px
  //   --modal-header-border-width      → px
  //   --modal-corners                  → px
  //   --modal-background / header / footer background → complete CSS values

  _css() {
    return `
      /* ── Backdrop — full-screen scrim ────────────────────────────────── */
      /* position:fixed places it over the viewport regardless of where
         <ads-modal> sits in the DOM. z-index 400 matches --z-scrim.
         display:none when closed; flex when open (centres the modal panel).
         Colour and blur match the drawer overlay:
           --global-backdrop-dark = #000000CC (80% black)
           backdrop-filter: blur(4px) — same as --drawer-overlay-blur */
      .backdrop {
        display: none;
        position: fixed;
        inset: 0;
        background: var(--global-backdrop-dark, #000000CC);
        -webkit-backdrop-filter: blur(4px);
                backdrop-filter: blur(4px);
        z-index: 400;
        align-items: center;
        justify-content: center;
        padding: 32px 16px; /* breathing room on mobile; max-height constrains overflow */
        box-sizing: border-box;
      }

      .backdrop--visible {
        display: flex;
        animation: backdrop-fade-in var(--duration-moderate, 300ms) var(--easing-moderate, cubic-bezier(0, 0, 0.58, 1)) forwards;
      }

      /* ── Modal panel ────────────────────────────────────────────────── */
      /* z-index 500 = --z-modal (above scrim at 400).
         max-height 90vh + overflow-y on body prevents the panel overflowing
         the viewport on long-content pages. */
      .modal {
        position: relative;
        z-index: 500;
        background-color: var(--modal-background);
        border-radius: var(--modal-corners); /* = 0 (--radius-square) */
        box-shadow: 0 8px 12px 6px rgba(0,0,0,0.15), 0 4px 4px 0 rgba(0,0,0,0.30); /* --shadow-lg */
        display: flex;
        flex-direction: column;
        max-height: 90vh;
        width: 100%;
        outline: none; /* focus ring managed programmatically on inner elements */
        overflow: hidden; /* clip content to the modal boundary */

        /* Component border — transparent in light; visible on bottom/left/right in dark */
        border-top:    var(--modal-border-width-top) solid var(--modal-border-color);
        border-bottom: var(--modal-border-width-bottom) solid var(--modal-border-color);
        border-left:   var(--modal-border-width-left) solid var(--modal-border-color);
        border-right:  var(--modal-border-width-right) solid var(--modal-border-color);

        opacity: 0;
        transform: translateY(-16px);
      }

      /* Entry animation — plays on open (element gets .modal--visible class). */
      .modal--visible {
        animation: modal-slide-in var(--duration-moderate, 300ms) var(--easing-slow, cubic-bezier(0.77, 0, 0.18, 1)) forwards;
      }

      /* ── Size modifiers ─────────────────────────────────────────────── */

      /* Default — standard centered modal. Min 480px ensures readability;
         max 640px keeps line lengths comfortable. Body scrolls if content
         exceeds the 90vh max-height set on .modal above. */
      .modal--default {
        min-width: 480px;
        max-width: 640px;
      }

      /* Full Sheet — fills the viewport with 80px margin each side.
         The explicit height overrides the 90vh constraint on .modal so the
         panel is always exactly calc(100vh - 160px) tall; the internal body
         flex:1 fills the remaining space between header and footer. */
      .modal--full-sheet {
        width: calc(100vw - 160px);
        max-width: calc(100vw - 160px);
        height: calc(100vh - 160px);
        max-height: calc(100vh - 160px);
      }

      /* ── Accent bar — top of header ─────────────────────────────────── */
      /* Brand purple in light mode; transparent in dark mode (token controls this).
         aria-hidden — purely decorative. */
      .modal__accentbar {
        width: 100%;
        height: var(--modal-accentbar-height); /* = 2px (--global-border-width-sm) */
        background-color: var(--modal-accentbar-color);   /* brand-300 in light; transparent in dark */
        flex-shrink: 0;
      }

      /* ── Header ─────────────────────────────────────────────────────── */
      /* background-secondary surface (neutral-100 in light; brand-500 in dark).
         padding-right is wide (64px) to leave room for the absolute-positioned
         close button without the title text running underneath it. */
      .modal__header {
        position: relative; /* stacking context for .modal__close */
        display: flex;
        align-items: center;
        background-color: var(--modal-header-background);
        min-height: var(--modal-header-height); /* 56px */
        padding:
          var(--modal-header-padding-top-desktop)
          var(--modal-header-padding-right-desktop)  /* 64px — close button space */
          var(--modal-header-padding-bottom-desktop)
          var(--modal-header-padding-left-desktop); /* 24px */
        border-bottom: var(--modal-header-border-width) solid var(--modal-header-border-color);
        flex-shrink: 0;
        box-sizing: border-box;
      }

      /* ── Heading ─────────────────────────────────────────────────────── */
      .modal__heading {
        margin: 0;
        font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
        font-size: 18px; /* Body/LG at weight 600 — fits the 56px header with 8px top/bottom padding */
        line-height: 28px;
        font-weight: 600;
        color: var(--global-text-headline-color-primary);
        flex: 1;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      /* ── Close button ────────────────────────────────────────────────── */
      /* ads-close-button handles all internal styling (background, hover,
         focus ring) via its own shadow DOM and --buttonclose-* tokens.
         This rule only positions the element within the header. */
      .modal__close {
        position: absolute;
        top: 50%;
        right: 4px;
        transform: translateY(-50%);
      }

      /* ── Body ────────────────────────────────────────────────────────── */
      /* flex:1 + min-height:0 constrains this div to the remaining height
         inside the flex column (capped by max-height:90vh on .modal).
         overflow-y:auto activates scrolling when content exceeds that height.
         ADS scrollbar tokens are applied directly — no nested shadow DOM
         needed, which avoids the percentage-height resolution failure that
         occurs when ads-scrollbar is inside another component's shadow DOM. */
      .modal__body {
        flex: 1;
        min-height: 0;
        overflow-y: auto;

        /* Firefox scrollbar */
        scrollbar-width: thin;
        scrollbar-color: var(--scrollbar-slider-background-brand-rested)
                         var(--scrollbar-background);
      }

      /* Webkit (Chrome / Edge / Safari) scrollbar — 8px wide, brand purple */
      .modal__body::-webkit-scrollbar {
        width: var(--scrollbar-slider-width, 8px);
      }
      .modal__body::-webkit-scrollbar-track {
        background: var(--scrollbar-background);
      }
      .modal__body::-webkit-scrollbar-thumb {
        background: var(--scrollbar-slider-background-brand-rested);
        border: 0;
        min-height: var(--scrollbar-slider-height-md, 48px);
      }
      .modal__body::-webkit-scrollbar-thumb:hover {
        background: var(--scrollbar-slider-background-brand-hover);
      }
      .modal__body::-webkit-scrollbar-thumb:active {
        background: var(--scrollbar-slider-background-brand-selected);
      }

      /* Content wrapper — padding scrolls with the content; right-side
         padding is reduced by the scrollbar width (8px) so text doesn't
         run behind the track when a scrollbar is present. */
      .modal__body-content {
        padding: 24px;
        color: var(--global-text-body-color-primary);
        font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
        font-size: 16px; /* Body/MD */
        line-height: 24px;
      }

      /* ── Footer ──────────────────────────────────────────────────────── */
      /* background-secondary matches the header.
         Border at top — transparent in light mode, visible in dark mode.
         flex-end aligns action buttons to the right per ADS CTA hierarchy
         (ghost → primary, left to right). */
      .modal__footer {
        background-color: var(--modal-footer-background);
        min-height: var(--modal-footer-height); /* 56px */
        padding:
          var(--modal-footer-padding-top-desktop)
          var(--modal-footer-padding-right-desktop)
          var(--modal-footer-padding-bottom-desktop)
          var(--modal-footer-padding-left-desktop);
        border-top: var(--modal-footer-border-width) solid var(--modal-footer-border-color);
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 8px; /* gap between action buttons */
        flex-shrink: 0;
        box-sizing: border-box;
      }

      /* Collapse footer completely when no content is slotted into it.
         Class toggled by slotchange listener in _buildShadow(). */
      .modal__footer--empty {
        display: none;
      }

      /* ─ Slotted content colour inheritance ──────────────────────────── */
      /* Ensure slotted <p>, <span>, text nodes inherit the correct colour
         from the modal body context rather than the host document default. */
      ::slotted(*) {
        color: inherit;
        font-family: inherit;
      }

      /* ── Mobile and tablet adjustments (≤768px) ─────────────────────── */
      /* Both sizes — default and full-sheet — cover the full viewport with
         0 margins on tablet and mobile (touching all four edges). Portrait
         iPad (768px) and all phones are covered by this breakpoint. */
      @media (max-width: 768px) {
        .backdrop {
          padding: 0;       /* Remove breathing room — modal must touch edges */
          align-items: stretch; /* Stretch flex item to fill the backdrop height */
        }

        /* Both size modifiers reset to full-viewport on mobile */
        .modal,
        .modal--default,
        .modal--full-sheet {
          width: 100%;
          height: 100vh;
          min-width: 0;
          max-width: 100%;
          max-height: 100vh;
          border-radius: 0; /* Square corners; no pill or radius at small sizes */
        }

        .modal__header {
          padding:
            var(--modal-header-padding-top-mobile)
            var(--modal-header-padding-right-mobile)
            var(--modal-header-padding-bottom-mobile)
            var(--modal-header-padding-left-mobile);
        }

        .modal__footer {
          padding:
            var(--modal-footer-padding-top-mobile)
            var(--modal-footer-padding-right-mobile)
            var(--modal-footer-padding-bottom-mobile)
            var(--modal-footer-padding-left-mobile);
        }
      }

      /* ── Animations ──────────────────────────────────────────────────── */
      @keyframes backdrop-fade-in {
        from { opacity: 0; }
        to   { opacity: 1; }
      }

      @keyframes modal-slide-in {
        from { opacity: 0; transform: translateY(-24px); }
        to   { opacity: 1; transform: translateY(0); }
      }

      /* Respect prefers-reduced-motion — skip animations for users who
         have enabled the OS-level reduced motion accessibility setting. */
      @media (prefers-reduced-motion: reduce) {
        .backdrop--visible { animation: none; }
        .modal--visible    { animation: none; opacity: 1; transform: none; }
      }
    `;
  }

  // ─── Utilities ────────────────────────────────────────────────────────────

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

// Register as <ads-modal> — mirrors customElements.define('ads-*', ...) from
// the other ADS web component files in this project.
customElements.define('ads-modal', AdsModal);
