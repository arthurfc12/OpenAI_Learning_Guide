/**
 * ADS Carousel Controls — <ads-carousel-controls>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * A row or column of indicator squares that mark position within a carousel.
 * The active indicator expands from a small square into a wider bar, animating
 * on selection using the ADS medium motion principle (300ms, --easing-standard)
 * across all transition properties — size, color, and background unified.
 * Supports 2–8 dots in horizontal (default) or vertical orientation.
 *
 * No ES module imports or external dependencies. Load with a plain
 * <script src="ads-spec-carousel-controls.js"></script> tag. Works from file://.
 *
 * ── Attributes ─────────────────────────────────────────────────────────────
 *   count       {number}  Number of dots (2–8)          default: 5
 *   active      {number}  0-based index of active dot   default: 0
 *   direction   {string}  "horizontal" | "vertical"     default: "horizontal"
 *
 * ── Events ─────────────────────────────────────────────────────────────────
 *   ads-slide-change    bubbles: true, composed: true
 *                       detail: { index: number }
 *                       Fired when the user clicks or keyboard-navigates
 *                       to a different dot.
 *
 * ── CSS Parts ──────────────────────────────────────────────────────────────
 *   base    The root wrapper — target with ads-carousel-controls::part(base)
 *
 * ── Usage ───────────────────────────────────────────────────────────────────
 *   <link rel="stylesheet" href="spec-tokens.css" />
 *   <script src="ads-spec-carousel-controls.js"></script>
 *
 *   <!-- Horizontal, 5 dots, first active -->
 *   <ads-carousel-controls count="5" active="0"></ads-carousel-controls>
 *
 *   <!-- Vertical, 3 dots, second active -->
 *   <ads-carousel-controls count="3" active="1" direction="vertical">
 *   </ads-carousel-controls>
 *
 *   <!-- Listen for slide changes -->
 *   <ads-carousel-controls id="cc" count="6"></ads-carousel-controls>
 *   <script>
 *     document.getElementById('cc').addEventListener('ads-slide-change', (e) => {
 *       console.log('Active slide:', e.detail.index);
 *     });
 *   </script>
 *
 *   <!-- Dark mode — set data-theme="dark" on any ancestor -->
 *   <div data-theme="dark">
 *     <ads-carousel-controls count="5"></ads-carousel-controls>
 *   </div>
 */

class AdsCarouselControls extends HTMLElement {

  // ─── Observed attributes ──────────────────────────────────────────────────

  static get observedAttributes() {
    return ['count', 'active', 'direction'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    // Pre-bind handlers so they can be attached and removed across re-renders.
    this._onDotClick   = this._onDotClick.bind(this);
    this._onDotKeydown = this._onDotKeydown.bind(this);
  }

  // ─── Attribute accessors ──────────────────────────────────────────────────

  get count() {
    return Math.min(8, Math.max(2, parseInt(this.getAttribute('count'), 10) || 5));
  }

  get active() {
    const raw = parseInt(this.getAttribute('active'), 10);
    return Math.min(this.count - 1, Math.max(0, isNaN(raw) ? 0 : raw));
  }

  set active(val) {
    this.setAttribute('active', String(Math.min(this.count - 1, Math.max(0, val))));
  }

  get direction() {
    return this.getAttribute('direction') === 'vertical' ? 'vertical' : 'horizontal';
  }

  // ─── Lifecycle ────────────────────────────────────────────────────────────

  connectedCallback()    { this._render(); }
  disconnectedCallback() { this._removeListeners(); }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (!this.isConnected) return;

    if (name === 'active') {
      // In-place update — DO NOT call _render() here.
      // Full re-render destroys pip elements before the CSS transition can fire
      // (the browser has no "before" state to animate from). Updating classes
      // and aria attributes directly keeps the DOM intact so transitions play.
      this._updateActive();
    } else {
      // count or direction changed — structure changes, full re-render required.
      this._render();
    }
  }

  // ─── In-place active update ───────────────────────────────────────────────

  // Toggles the active class and aria state on existing pip buttons without
  // touching the shadow DOM structure. Called only when 'active' changes.
  _updateActive() {
    const dots      = this.shadowRoot.querySelectorAll('.cc__dot');
    const newActive = this.active;
    dots.forEach((dot, i) => {
      const isActive = i === newActive;
      dot.classList.toggle('cc__dot--active', isActive);
      dot.setAttribute('aria-selected', String(isActive));
      dot.setAttribute('tabindex', isActive ? '0' : '-1');
    });
  }

  // ─── Event handlers ───────────────────────────────────────────────────────

  _onDotClick(e) {
    const idx = parseInt(e.currentTarget.dataset.index, 10);
    if (isNaN(idx) || idx === this.active) return;
    this._goTo(idx);
  }

  // Arrow key navigation follows tablist/tab keyboard conventions.
  // Horizontal direction: ArrowLeft / ArrowRight. Vertical: ArrowUp / ArrowDown.
  // Home and End jump to first and last dots regardless of direction.
  _onDotKeydown(e) {
    const { direction, active, count } = this;
    const isHoriz = direction === 'horizontal';
    let next = active;

    if      ((isHoriz  && e.key === 'ArrowRight') || (!isHoriz && e.key === 'ArrowDown'))  { next = Math.min(active + 1, count - 1); }
    else if ((isHoriz  && e.key === 'ArrowLeft')  || (!isHoriz && e.key === 'ArrowUp'))    { next = Math.max(active - 1, 0); }
    else if (e.key === 'Home') { next = 0; }
    else if (e.key === 'End')  { next = count - 1; }
    else return;

    e.preventDefault();
    if (next !== active) this._goTo(next);
  }

  // ─── Navigation ──────────────────────────────────────────────────────────

  _goTo(index) {
    // Set the attribute first — attributeChangedCallback will re-render.
    this.setAttribute('active', String(index));
    this.dispatchEvent(new CustomEvent('ads-slide-change', {
      bubbles: true, composed: true, detail: { index }
    }));
    // Move focus to the newly active dot after the re-render.
    requestAnimationFrame(() => {
      this.shadowRoot.querySelectorAll('.cc__dot')[index]?.focus();
    });
  }

  // ─── Listener management ──────────────────────────────────────────────────

  _removeListeners() {
    this.shadowRoot.querySelectorAll('.cc__dot').forEach(dot => {
      dot.removeEventListener('click',   this._onDotClick);
      dot.removeEventListener('keydown', this._onDotKeydown);
    });
  }

  _attachListeners() {
    this.shadowRoot.querySelectorAll('.cc__dot').forEach(dot => {
      dot.addEventListener('click',   this._onDotClick);
      dot.addEventListener('keydown', this._onDotKeydown);
    });
  }

  // ─── HTML ─────────────────────────────────────────────────────────────────

  _html() {
    const { count, active, direction } = this;

    const dots = Array.from({ length: count }, (_, i) => {
      const isActive = i === active;
      return `
        <button class="cc__dot${isActive ? ' cc__dot--active' : ''}"
                data-index="${i}"
                role="tab"
                aria-label="Slide ${i + 1} of ${count}"
                aria-selected="${isActive}"
                tabindex="${isActive ? '0' : '-1'}">
          <span class="cc__pip" aria-hidden="true"></span>
        </button>
      `;
    }).join('');

    return `
      <div class="cc cc--${direction}"
           part="base"
           role="tablist"
           aria-label="Carousel"
           aria-orientation="${direction}">
        ${dots}
      </div>
    `;
  }

  // ─── CSS ──────────────────────────────────────────────────────────────────

  _css() {
    return `
      :host { display: inline-block; }

      /* ── Component-level token cascade ────────────────────────────────────
         All visual values cascade from spec-tokens.css via custom properties.
         Because CSS custom properties pierce the Shadow DOM boundary, the
         --slider-* and --duration-* tokens set on the host document
         automatically resolve here — dark theme included — without needing
         :host-context() overrides.

         Token mappings:
           --slider-color-selected     → brand purple (light: #7500C0, dark: #A100FF)
           --slider-color-rested       → neutral grey  (light: #555555, dark: #CFCFCF)
           --slider-color-hover        → brand purple at full brightness (#A100FF)
           --slider-indicator-width/height-* → spacing-8 (8px) or spacing-24 (24px)
           --motion-fast-duration      → 150 (integer) used as calc(150 * 1ms) = 150ms (fast motion)
           --easing-standard           → cubic-bezier(0, 0, 0.58, 1)
      ─────────────────────────────────────────────────────────────────────── */

      .cc {
        display:     flex;
        align-items: center;
        gap:         0;
      }

      .cc--vertical { flex-direction: column; }

      /* ── Dot button (hit area) ────────────────────────────────────────────
         Always 24×24 regardless of pip size — keeps the surrounding layout
         stable while the inner pip morphs between states.
      ────────────────────────────────────────────────────────────────────── */
      .cc__dot {
        display:         flex;
        align-items:     center;
        justify-content: center;
        flex-shrink:     0;
        width:           24px;
        height:          24px;
        padding:         0;
        background:      transparent;
        border:          none;
        cursor:          pointer;
        outline:         none;
        -webkit-appearance: none;
        appearance:      none;
      }

      /* Focus ring — uses the global ADS focus token. */
      .cc__dot:focus-visible {
        outline:        2px solid var(--global-border-color-focus, #a100ff);
        outline-offset: 2px;
        border-radius:  0;
      }

      /* ── Pip (the visible indicator shape) ──────────────────────────────
         Rested state: 8×8 sharp square in the neutral-400 rested color.

         All transitions use the ADS medium motion token
         (--duration-moderate = 300ms, --easing-standard). Width, height,
         and background color all animate together for a unified feel —
         no staggered timing.

         will-change: width, height, background hints the compositor to
         promote this element to its own layer, keeping the morph smooth.
      ─────────────────────────────────────────────────────────────────────── */
      .cc__pip {
        display:       block;
        flex-shrink:   0;
        width:         var(--slider-indicator-width-rested, 8px);
        height:        var(--slider-indicator-height-rested, 8px);
        border-radius: 0;
        background:    var(--slider-color-rested, #555555);
        transition:
          width      calc(var(--motion-fast-duration, 150) * 1ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1)),
          height     calc(var(--motion-fast-duration, 150) * 1ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1)),
          background calc(var(--motion-fast-duration, 150) * 1ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1));
        will-change: width, height, background;
      }

      /* ── Active bar — horizontal ──────────────────────────────────────────
         Width expands from 8px to 24px. Square corners throughout.
      ─────────────────────────────────────────────────────────────────────── */
      .cc--horizontal .cc__dot--active .cc__pip {
        width:      var(--slider-indicator-width-selected-horizontal, 24px);
        height:     var(--slider-indicator-height-selected-horizontal, 8px);
        background: var(--slider-color-selected, #7500c0);
      }

      /* ── Active bar — vertical ────────────────────────────────────────────
         Height expands from 8px to 24px. Square corners throughout.
      ─────────────────────────────────────────────────────────────────────── */
      .cc--vertical .cc__dot--active .cc__pip {
        width:      var(--slider-indicator-width-selected-vertical, 8px);
        height:     var(--slider-indicator-height-selected-vertical, 24px);
        background: var(--slider-color-selected, #7500c0);
      }

      /* ── Hover — faint tint on unselected dots to signal interactivity ─── */
      .cc__dot:not(.cc__dot--active):hover .cc__pip {
        background: var(--slider-color-hover, #a100ff);
        opacity: 0.45;
      }
    `;
  }

  // ─── Render ───────────────────────────────────────────────────────────────

  _render() {
    this._removeListeners();
    this.shadowRoot.innerHTML = '<style>' + this._css() + '</style>' + this._html();
    this._attachListeners();
  }
}

customElements.define('ads-carousel-controls', AdsCarouselControls);
