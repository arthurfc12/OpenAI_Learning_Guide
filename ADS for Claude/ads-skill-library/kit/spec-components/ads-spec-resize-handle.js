/**
 * ads-resize-handle — ADS Resize Handle web component
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * Built as a native Custom Element, following the same pattern as ads-spec-divider.js
 * (class extends HTMLElement, observedAttributes + getters, shadow DOM CSS injection).
 *
 * The component is a pure event emitter — it does NOT resize anything itself.
 * Consumers listen to the events and apply width/height changes to adjacent panels.
 *
 * Visual anatomy:
 *   .rh-track  — full hit area (8px wide for vertical, 8px tall for horizontal)
 *   .rh-line   — 1px visual divider line (shown at rest, changes colour on hover/drag)
 *   .rh-pip    — drag indicator pill with three dots (hidden at rest, shown on hover/drag)
 *   .rh-dot    — one dot inside .rh-pip (three total, flex column for vertical / row for horizontal)
 *
 * Attributes:
 *   orientation  "vertical" | "horizontal"   default: "vertical"
 *                vertical  = left-right drag (col-resize cursor)
 *                horizontal = up-down drag (row-resize cursor)
 *   disabled     boolean                      default: false
 *                When present, drag is prevented and cursor shows not-allowed
 *
 * Events emitted (all bubble + composed so they cross shadow boundaries):
 *   ads-resize-start   mousedown / touchstart  detail: { x, y }
 *   ads-resize-move    during drag             detail: { delta, x, y }
 *                        delta: pixels from start (+ = right/down, − = left/up)
 *   ads-resize-end     mouseup / touchend      detail: { delta }
 *   ads-resize-reset   double-click            detail: {}  — consumer resets to default size
 *
 * Keyboard: when focused, ArrowLeft/Right (vertical) or ArrowUp/Down (horizontal)
 * emit ads-resize-move with delta ±8px then ads-resize-end immediately.
 *
 * Usage:
 *   <!-- Vertical (sidebar / split-panel left–right) -->
 *   <ads-resize-handle></ads-resize-handle>
 *
 *   <!-- Horizontal (top–bottom panel) -->
 *   <ads-resize-handle orientation="horizontal"></ads-resize-handle>
 *
 *   <!-- Disabled -->
 *   <ads-resize-handle disabled></ads-resize-handle>
 *
 *   <!-- Wiring (typical sidebar pattern) -->
 *   var sidebar = document.getElementById('sidebar');
 *   var startW  = 0;
 *   handle.addEventListener('ads-resize-start', () => { startW = sidebar.offsetWidth; });
 *   handle.addEventListener('ads-resize-move',  (e) => {
 *     sidebar.style.width = Math.max(120, Math.min(400, startW + e.detail.delta)) + 'px';
 *   });
 *   handle.addEventListener('ads-resize-reset', () => { sidebar.style.width = '240px'; });
 */

class AdsResizeHandle extends HTMLElement {

  // ─── Observed attributes ─────────────────────────────────────────────
  // attributeChangedCallback fires for these; everything else is ignored.

  static get observedAttributes() {
    return ['orientation', 'disabled'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });

    // Drag-state bookkeeping — reset on every drag start.
    this._dragging = false;
    this._startX   = 0;
    this._startY   = 0;

    // Bound references kept so we can removeEventListener later.
    // Bound in _attachDragListeners() each time a drag begins.
    this._boundMousemove   = null;
    this._boundMouseup     = null;
    this._boundTouchmove   = null;
    this._boundTouchend    = null;
  }

  // ─── Typed attribute getters ─────────────────────────────────────────

  get _orientation() {
    var v = this.getAttribute('orientation');
    return v === 'horizontal' ? 'horizontal' : 'vertical'; // default: vertical
  }

  get disabled() {
    return this.hasAttribute('disabled');
  }

  // ─── Lifecycle ───────────────────────────────────────────────────────

  connectedCallback() {
    this._render();
    this._wireEvents();
  }

  disconnectedCallback() {
    // Clean up any dangling document-level drag listeners if the element
    // is removed from the DOM mid-drag (e.g. a conditional slot swap).
    this._cleanupDragListeners();
  }

  attributeChangedCallback() {
    // Re-render only when already mounted — guard prevents a double-render
    // on initial connection (connectedCallback fires after construction,
    // before any observed attribute is reflected by the parser).
    if (this.shadowRoot.childElementCount) {
      this._render();
      this._wireEvents();
    }
  }

  // ─── Render ──────────────────────────────────────────────────────────
  // Rebuilds the shadow DOM. Called on first connect and on attribute changes.
  // Clears and rewrites innerHTML each time — simple and matches ads-divider pattern.

  _render() {
    var isVertical = this._orientation === 'vertical';
    var isDisabled = this.disabled;

    // Three dots stacked (vertical orientation) or in a row (horizontal orientation).
    // Always rendered as three .rh-dot elements inside .rh-pip.
    var dots = '<div class="rh-dot"></div><div class="rh-dot"></div><div class="rh-dot"></div>';

    this.shadowRoot.innerHTML =
      '<style>' + this._styles() + '</style>' +
      '<div class="rh-track"' +
        ' role="separator"' +
        ' aria-orientation="' + this._orientation + '"' +
        ' aria-label="Resize panel"' +
        ' tabindex="' + (isDisabled ? '-1' : '0') + '">' +
        '<div class="rh-line"></div>' +
        '<div class="rh-pip">' + dots + '</div>' +
      '</div>';
  }

  // ─── Styles ──────────────────────────────────────────────────────────
  // All visual values reference CSS custom properties from spec-tokens.css,
  // which cascade through the shadow boundary automatically.

  _styles() {
    var isVertical = this._orientation === 'vertical';

    return (
      // ── Host sizing ──────────────────────────────────────────────
      // :host must fill its axis in the flex/grid layout so the full
      // edge is draggable, not just the pip area.
      ':host {' +
        'display: ' + (isVertical ? 'flex' : 'block') + ';' +
        'flex-shrink: 0;' +
        'align-self: stretch;' +
        (isVertical
          ? 'width: 8px; height: 100%;'
          : 'height: 8px; width: 100%;') +
        'position: relative;' +
      '}' +

      // ── Track — the full-size hit area ───────────────────────────
      // Slightly wider than the visual line so the cursor is easy to acquire.
      '.rh-track {' +
        'position: absolute;' +
        'inset: 0;' +
        'display: flex;' +
        'align-items: center;' +
        'justify-content: center;' +
        'cursor: ' + (this.disabled ? 'not-allowed' : (isVertical ? 'col-resize' : 'row-resize')) + ';' +
        'touch-action: none;' +    // prevent browser panning during drag
        'user-select: none;' +
        '-webkit-user-select: none;' +
        'transition: background var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0.85,0,0,1));' +
        'flex-direction: ' + (isVertical ? 'column' : 'row') + ';' +
        'border-radius: 2px;' +
      '}' +

      // Track background flashes a faint brand tint while dragging
      '.rh-track[dragging] {' +
        'background: var(--global-actioncolor-a-opacity-10, rgba(161, 0, 255, 0.1));' +
      '}' +

      // ── Focus ring ───────────────────────────────────────────────
      '.rh-track:focus {' +
        'outline: none;' +
      '}' +
      '.rh-track:focus-visible {' +
        'outline: 2px solid var(--global-border-color-focus, #A100FF);' +
        'outline-offset: 2px;' +
      '}' +

      // ── Visual line ──────────────────────────────────────────────
      // 1px rested; colour shifts to brand on hover/drag.
      '.rh-line {' +
        'flex-shrink: 0;' +
        'background: var(--global-border-color-200, #CFCFCF);' +
        'transition: background var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0.85,0,0,1));' +
        (isVertical
          ? 'width: 1px; height: 100%;'
          : 'height: 1px; width: 100%;') +
      '}' +

      '.rh-track:hover .rh-line,' +
      '.rh-track[dragging] .rh-line {' +
        'background: var(--color-brand-300, #A100FF);' +
      '}' +

      // ── Pip — drag indicator ────────────────────────────────────
      // At rest: invisible + scaled down (vertical: scaleY; horizontal: scaleX).
      // On hover/drag: full opacity + scale(1). --duration-fast drives the entrance.
      '.rh-pip {' +
        'position: absolute;' +
        'display: flex;' +
        'flex-direction: ' + (isVertical ? 'column' : 'row') + ';' +
        'align-items: center;' +
        'justify-content: center;' +
        'gap: 3px;' +
        'background: var(--color-brand-300, #A100FF);' +
        'border-radius: 4px;' +
        (isVertical
          ? 'width: 8px; height: 32px;'
          : 'height: 8px; width: 32px;') +
        'opacity: 0;' +
        'transform: ' + (isVertical ? 'scaleY(0.6)' : 'scaleX(0.6)') + ';' +
        'transition:' +
          'opacity   var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0.85,0,0,1)),' +
          'transform var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0.85,0,0,1)),' +
          'background var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0.85,0,0,1));' +
        'pointer-events: none;' +  // pip must not capture events — only the track does
      '}' +

      '.rh-track:hover .rh-pip,' +
      '.rh-track[dragging] .rh-pip {' +
        'opacity: 1;' +
        'transform: scale(1);' +
      '}' +

      // ── Dots — three circles inside the pip ─────────────────────
      '.rh-dot {' +
        'width: 3px;' +
        'height: 3px;' +
        'border-radius: 50%;' +
        'background: rgba(255, 255, 255, 0.9);' +
        'flex-shrink: 0;' +
      '}' +

      // ── Disabled state ───────────────────────────────────────────
      // When disabled, pip never appears and the line stays neutral.
      ':host([disabled]) .rh-pip {' +
        'display: none;' +
      '}' +
      ':host([disabled]) .rh-track:hover .rh-line {' +
        'background: var(--global-border-color-200, #CFCFCF);' +
      '}'
    );
  }

  // ─── Event wiring ────────────────────────────────────────────────────
  // Called once on connect and again on attribute change (after _render
  // has replaced the shadow DOM). Attaches all handlers to the fresh track.

  _wireEvents() {
    var track = this.shadowRoot.querySelector('.rh-track');
    if (!track) return;

    // Drag — mouse
    track.addEventListener('mousedown',  this._onMousedown.bind(this));
    // Drag — touch
    track.addEventListener('touchstart', this._onTouchstart.bind(this), { passive: false });
    // Double-click → reset
    track.addEventListener('dblclick',   this._onDblclick.bind(this));
    // Keyboard arrow nudge
    track.addEventListener('keydown',    this._onKeydown.bind(this));
  }

  // ─── Mouse drag ──────────────────────────────────────────────────────

  _onMousedown(e) {
    if (this.disabled) return;

    e.preventDefault(); // prevent text selection in adjacent panels

    this._startX   = e.clientX;
    this._startY   = e.clientY;
    this._dragging = true;

    // Reflect dragging state onto the track element for CSS styling
    var track = this.shadowRoot.querySelector('.rh-track');
    if (track) track.setAttribute('dragging', '');

    this._emit('ads-resize-start', { x: e.clientX, y: e.clientY });

    // Attach to document so drag continues if cursor leaves the element
    this._boundMousemove = this._onMousemove.bind(this);
    this._boundMouseup   = this._onMouseup.bind(this);
    document.addEventListener('mousemove', this._boundMousemove);
    document.addEventListener('mouseup',   this._boundMouseup);
  }

  _onMousemove(e) {
    if (!this._dragging) return;
    var delta = this._orientation === 'vertical'
      ? e.clientX - this._startX
      : e.clientY - this._startY;
    this._emit('ads-resize-move', { delta: delta, x: e.clientX, y: e.clientY });
  }

  _onMouseup(e) {
    if (!this._dragging) return;
    var delta = this._orientation === 'vertical'
      ? e.clientX - this._startX
      : e.clientY - this._startY;
    this._endDrag(delta);
  }

  // ─── Touch drag ──────────────────────────────────────────────────────

  _onTouchstart(e) {
    if (this.disabled) return;

    e.preventDefault(); // prevent scroll interference

    var touch = e.touches[0];
    this._startX   = touch.clientX;
    this._startY   = touch.clientY;
    this._dragging = true;

    var track = this.shadowRoot.querySelector('.rh-track');
    if (track) track.setAttribute('dragging', '');

    this._emit('ads-resize-start', { x: touch.clientX, y: touch.clientY });

    this._boundTouchmove = this._onTouchmove.bind(this);
    this._boundTouchend  = this._onTouchend.bind(this);
    document.addEventListener('touchmove', this._boundTouchmove, { passive: false });
    document.addEventListener('touchend',  this._boundTouchend);
  }

  _onTouchmove(e) {
    if (!this._dragging) return;
    e.preventDefault(); // prevent page scroll during panel resize
    var touch = e.touches[0];
    var delta = this._orientation === 'vertical'
      ? touch.clientX - this._startX
      : touch.clientY - this._startY;
    this._emit('ads-resize-move', { delta: delta, x: touch.clientX, y: touch.clientY });
  }

  _onTouchend(e) {
    if (!this._dragging) return;
    var touch = e.changedTouches[0];
    var delta = this._orientation === 'vertical'
      ? touch.clientX - this._startX
      : touch.clientY - this._startY;
    this._endDrag(delta);
    document.removeEventListener('touchmove', this._boundTouchmove);
    document.removeEventListener('touchend',  this._boundTouchend);
  }

  // ─── Double-click → reset ────────────────────────────────────────────

  _onDblclick() {
    if (this.disabled) return;
    this._emit('ads-resize-reset', {});
  }

  // ─── Keyboard nudge ──────────────────────────────────────────────────
  // ArrowLeft/Right (vertical) or ArrowUp/Down (horizontal) nudge by 8px.
  // Fires ads-resize-move + ads-resize-end in one keystroke (no drag state
  // persists — each keypress is a self-contained, committed resize step).

  _onKeydown(e) {
    if (this.disabled) return;

    var NUDGE = 8; // pixels per keypress
    var delta = 0;

    if (this._orientation === 'vertical') {
      if (e.key === 'ArrowLeft')  { delta = -NUDGE; }
      if (e.key === 'ArrowRight') { delta = +NUDGE; }
    } else {
      if (e.key === 'ArrowUp')   { delta = -NUDGE; }
      if (e.key === 'ArrowDown') { delta = +NUDGE; }
    }

    if (delta === 0) return;

    e.preventDefault(); // prevent page scroll on arrow keys
    this._emit('ads-resize-move', { delta: delta, x: 0, y: 0 });
    this._emit('ads-resize-end',  { delta: delta });
  }

  // ─── Shared helpers ──────────────────────────────────────────────────

  /** Finishes a drag, removes document listeners, fires ads-resize-end. */
  _endDrag(delta) {
    this._dragging = false;

    var track = this.shadowRoot.querySelector('.rh-track');
    if (track) track.removeAttribute('dragging');

    this._cleanupDragListeners();
    this._emit('ads-resize-end', { delta: delta });
  }

  /** Removes any document-level drag listeners still attached. */
  _cleanupDragListeners() {
    if (this._boundMousemove)  { document.removeEventListener('mousemove', this._boundMousemove);  this._boundMousemove  = null; }
    if (this._boundMouseup)    { document.removeEventListener('mouseup',   this._boundMouseup);    this._boundMouseup    = null; }
    if (this._boundTouchmove)  { document.removeEventListener('touchmove', this._boundTouchmove);  this._boundTouchmove  = null; }
    if (this._boundTouchend)   { document.removeEventListener('touchend',  this._boundTouchend);   this._boundTouchend   = null; }
  }

  /** Dispatches a CustomEvent from the host element. bubbles + composed
   *  so it crosses shadow boundaries in composite component trees. */
  _emit(name, detail) {
    this.dispatchEvent(new CustomEvent(name, {
      bubbles:  true,
      composed: true,
      detail:   detail
    }));
  }
}

// Register as <ads-resize-handle>
customElements.define('ads-resize-handle', AdsResizeHandle);
