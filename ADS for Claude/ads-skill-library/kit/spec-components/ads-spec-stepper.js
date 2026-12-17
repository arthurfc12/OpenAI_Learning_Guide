/**
 * ADS Stepper — <ads-stepper>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 * Native Web Component (Shadow DOM, no dependencies)
 *
 * A multi-step progress indicator for linear and non-linear workflows.
 * Steps are defined via a JSON `items` attribute; the active step is tracked
 * internally. Supports horizontal and vertical orientations and three sizes.
 *
 * ─── Attributes ───────────────────────────────────────────────────────────────
 *
 * items         Required. JSON string — array of step objects:
 *               [{ title, description?, disabled? }, …]
 *               Example: '[{"title":"Account"},{"title":"Review"}]'
 *
 * orientation   "horizontal" (default) | "vertical"
 *               Controls layout direction of steps and connectors.
 *
 * size          "sm" | "md" (default) | "lg"
 *               Sets indicator diameter and label font size.
 *
 * linear        Boolean presence attribute. When set, users may only navigate
 *               to completed steps (go back); skipping ahead is prevented.
 *               When absent, any non-disabled step is clickable (non-linear).
 *               Default: absent (non-linear).
 *
 * step          Integer (0-based). Sets the initial active step on load.
 *               After connection this attribute is read-once; use the
 *               next()/prev()/goTo() methods to navigate programmatically.
 *               Default: 0.
 *
 * data-theme    "dark". When set on the host element, renders in dark mode.
 *               Toggle externally (e.g. via a page-level mode select).
 *
 * ─── Read-only properties ─────────────────────────────────────────────────────
 *
 * currentStep   {number} — current 0-based step index
 * hasNext       {boolean} — true if a next step exists
 * hasPrev       {boolean} — true if a previous step exists
 *
 * ─── Public methods ───────────────────────────────────────────────────────────
 *
 * next()        Advance to the next step (no-op if at last step)
 * prev()        Go back one step (no-op if at step 0)
 * goTo(index)   Jump to any step by 0-based index (clamped to valid range)
 *
 * ─── Events (bubbles, composed) ──────────────────────────────────────────────
 *
 * ads-stepper-change     detail: { step: number, item: object }
 *                        Fired on every step navigation.
 *
 * ads-stepper-complete   detail: { steps: array }
 *                        Fired when the active step is set to the last step.
 *
 * Author  : UX Studio — Accenture
 * Version : 1.1.0
 * Source  : Components/ads-spec-stepper.js
 */

class AdsStepper extends HTMLElement {

  static get observedAttributes() {
    return ['items', 'orientation', 'size', 'linear', 'step'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._currentStep    = 0;
    // Range of steps currently animating into "completed" state.
    // When the user jumps N steps forward, all N connectors and checkmarks
    // animate sequentially: _completingFrom is the first step to animate,
    // _completingTo (exclusive) is the newly active step.
    this._completingFrom = -1;
    this._completingTo   = -1;
  }

  // ─── Accessors ──────────────────────────────────────────────────────────────

  get orientation() {
    const v = this.getAttribute('orientation');
    return v === 'vertical' ? 'vertical' : 'horizontal';
  }

  get size() {
    const v = this.getAttribute('size');
    return ['sm', 'lg'].includes(v) ? v : 'md';
  }

  /** When present, users cannot skip ahead past the current step. */
  get isLinear() { return this.hasAttribute('linear'); }

  /** 0-based index of the currently active step. */
  get currentStep() { return this._currentStep; }

  /** True when a next step exists. */
  get hasNext() { return this._currentStep < this._parseItems().length - 1; }

  /** True when a previous step exists. */
  get hasPrev() { return this._currentStep > 0; }

  // ─── Public navigation methods ───────────────────────────────────────────────

  /** Advance to the next step. No-op if already at the last step. */
  next() { if (this.hasNext) this._goTo(this._currentStep + 1); }

  /** Go back one step. No-op if already at step 0. */
  prev() { if (this.hasPrev) this._goTo(this._currentStep - 1); }

  /** Jump to any step by 0-based index. Index is clamped to a valid range. */
  goTo(index) { this._goTo(index); }

  // ─── Lifecycle ──────────────────────────────────────────────────────────────

  connectedCallback() {
    // Read initial step from attribute once on connection
    const attr = parseInt(this.getAttribute('step') ?? '0', 10);
    this._currentStep = isNaN(attr) ? 0 : Math.max(0, attr);
    this._render();
  }

  attributeChangedCallback(name, old, val) {
    if (!this.isConnected) return;
    // When the `step` attribute changes externally, update internal state
    if (name === 'step') {
      const idx = parseInt(val ?? '0', 10);
      this._currentStep = isNaN(idx) ? 0 : Math.max(0, idx);
    }
    // Attribute changes never trigger animation — clear any in-flight range
    this._completingFrom = -1;
    this._completingTo   = -1;
    this._render();
  }

  // ─── Internal navigation ────────────────────────────────────────────────────

  _goTo(index) {
    const items = this._parseItems();
    const clamped = Math.max(0, Math.min(items.length - 1, index));
    if (clamped === this._currentStep) return;

    const prevStep      = this._currentStep;
    const movingForward = clamped > prevStep;

    // When moving forward, every step from prevStep up to (but not including)
    // clamped needs to animate: its connector draws left-to-right and its
    // checkmark draws in. _completingFrom/To define this range; the render loop
    // uses the per-step offset within the range to stagger animation-delay.
    // Going backward shows instant state changes with no animation.
    this._completingFrom = movingForward ? prevStep : -1;
    this._completingTo   = movingForward ? clamped  : -1;

    this._currentStep = clamped;
    this._render();

    // Dispatch change event
    this.dispatchEvent(new CustomEvent('ads-stepper-change', {
      bubbles: true,
      composed: true,
      detail: { step: clamped, item: items[clamped] },
    }));
    // Dispatch complete event when reaching the last step
    if (clamped === items.length - 1) {
      this.dispatchEvent(new CustomEvent('ads-stepper-complete', {
        bubbles: true,
        composed: true,
        detail: { steps: items },
      }));
    }

    // Reset animation range — it is only consumed during the single _render() call above
    this._completingFrom = -1;
    this._completingTo   = -1;
  }

  // ─── Items parsing ──────────────────────────────────────────────────────────

  _parseItems() {
    try {
      const raw = this.getAttribute('items');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  // ─── Rendering ──────────────────────────────────────────────────────────────

  _render() {
    const items          = this._parseItems();
    const orientation    = this.orientation;
    const size           = this.size;
    const current        = this._currentStep;
    const isLinear       = this.isLinear;
    const completingFrom = this._completingFrom; // first step in the animating range, or -1
    const completingTo   = this._completingTo;   // exclusive end of the animating range

    // Checkmark polyline SVG. The stroke-dashoffset inline style prevents a
    // one-frame flash: completing steps start at offset 22 (invisible) so the
    // CSS animation always draws from nothing. Already-completed steps start at
    // 0 (fully drawn) and receive no animation.
    const checkSvg = (isAnimating) => {
      const dashOffset = isAnimating ? 22 : 0;
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="5 13 9 17 19 7" style="stroke-dasharray:22;stroke-dashoffset:${dashOffset}"/></svg>`;
    };

    const stepsHTML = items.map((item, i) => {
      const isLast = i === items.length - 1;

      // True when this step falls within the range of steps currently animating
      // into the completed state (i.e. when the user jumps forward N steps,
      // all N steps in the range [completingFrom, completingTo) animate).
      const isCompleting = completingFrom >= 0 && i >= completingFrom && i < completingTo;

      // Offset within the animating range — step 0 of the range fires immediately,
      // step 1 fires after one duration, step 2 after two, etc.
      // This value is passed to CSS via --stp-step-offset so the delay is
      // computed in CSS using the ADS motion token rather than hard-coded ms.
      const stepOffset = isCompleting ? i - completingFrom : 0;

      // Derive state from position relative to current step
      let state;
      if (i < current)        state = 'completed';
      else if (i === current)  state = 'active';
      else                     state = 'pending';

      // A step is disabled if individually flagged or if linear mode prevents skipping ahead
      const isDisabled = !!item.disabled || (isLinear && i > current);

      // Indicator content: checkmark SVG for completed, number for others
      const indicatorContent = state === 'completed'
        ? checkSvg(isCompleting)
        : String(i + 1);

      // aria-label conveys state to screen readers
      const stateLabel = state === 'completed' ? ' (completed)' : state === 'active' ? ' (current)' : '';
      const ariaLabel  = `Step ${i + 1}${item.title ? ': ' + item.title : ''}${stateLabel}`;

      // .step--completing triggers connector + checkmark CSS animations.
      // --stp-step-offset is inherited by ::after and child SVG — CSS uses it
      // to compute animation-delay, sequencing animations across skipped steps.
      const extraClass = isCompleting ? ' step--completing' : '';
      const extraStyle = isCompleting ? ` style="--stp-step-offset:${stepOffset}"` : '';

      return `
        <div class="stepper__step stepper__step--${state}${extraClass}"
             data-state="${state}"
             ${isLast ? 'data-last=""' : ''}
             ${extraStyle}
             role="listitem">
          <button
            class="stepper__indicator"
            data-index="${i}"
            ${isDisabled ? 'disabled' : ''}
            aria-current="${state === 'active' ? 'step' : 'false'}"
            aria-label="${ariaLabel}"
          >${indicatorContent}</button>
          <div class="stepper__label">
            ${item.title       ? `<span class="stepper__title">${item.title}</span>` : ''}
            ${item.description ? `<span class="stepper__desc">${item.description}</span>` : ''}
          </div>
        </div>`;
    }).join('');

    this.shadowRoot.innerHTML = `
      <style>${this._css()}</style>
      <div class="stepper stepper--${orientation} stepper--${size}" role="list" aria-label="${this.getAttribute('aria-label') || 'Progress'}">
        ${stepsHTML}
      </div>`;

    // Attach click handlers to all non-disabled indicator buttons
    this.shadowRoot.querySelectorAll('.stepper__indicator:not([disabled])').forEach(btn => {
      btn.addEventListener('click', () => {
        this._goTo(parseInt(btn.dataset.index, 10));
      });
    });
  }

  // ─── Shadow CSS ─────────────────────────────────────────────────────────────

  _css() {
    // Medium motion: --motion-medium-duration (300 ms) + --easing-moderate
    // Check easing: cubic-bezier(0.85, 0, 0, 1) — matches ads-checkbox checkmark draw
    return `
      /* ── Host ─────────────────────────────────────────────────────────────── */
      :host { display: block; }

      /* ── Container ────────────────────────────────────────────────────────── */
      .stepper { display: flex; }
      .stepper--horizontal { flex-direction: row;    align-items: flex-start; }
      .stepper--vertical   { flex-direction: column; }

      /* ── Step ─────────────────────────────────────────────────────────────── */
      .stepper__step { display: flex; position: relative; }

      /* Horizontal: each step is a column (indicator on top, label below).
         flex:1 distributes space equally so connectors span center-to-center. */
      .stepper--horizontal .stepper__step {
        flex-direction: column;
        align-items:    center;
        flex:           1;
        min-width:      0;
      }

      /* Vertical: indicator left, label right, stacked top-to-bottom */
      .stepper--vertical .stepper__step {
        flex-direction: row;
        align-items:    flex-start;
        width:          100%;
      }

      /* ── Connectors (::after pseudo-elements) ─────────────────────────────
         Horizontal: from center of this step to center of the next.
           left:50% starts at the indicator center; width:100% reaches the
           right edge of this flex column, which equals the center of the next.
         Vertical: from bottom of indicator down to bottom of the step div
           (the step has padding-bottom so the connector fills that gap). */
      .stepper--horizontal .stepper__step:not([data-last])::after {
        content:    '';
        position:   absolute;
        left:       50%;
        width:      100%;
        height:     2px;
        transition: background 250ms cubic-bezier(0, 0, 0.58, 1);
      }
      .stepper--vertical .stepper__step:not([data-last])::after {
        content:    '';
        position:   absolute;
        width:      2px;
        bottom:     0;
        transition: background 250ms cubic-bezier(0, 0, 0.58, 1);
      }

      /* Connector color driven by the step's own state */
      .stepper__step[data-state="completed"]:not([data-last])::after {
        background: var(--global-actioncolor-primary-rested, #a100ff);
      }
      .stepper__step[data-state="active"]:not([data-last])::after,
      .stepper__step[data-state="pending"]:not([data-last])::after {
        background: var(--color-neutral-200, #cfcfcf);
      }

      /* ── Size — connector geometry ────────────────────────────────────────
         top (horiz) = halfIndicator - 1   so the 2 px bar sits at indicator center.
         top (vert)  = indicator height     so connector starts below the indicator.
         left (vert) = halfIndicator - 1   so the 2 px bar is centred on indicator. */
      .stepper--sm.stepper--horizontal .stepper__step:not([data-last])::after { top: 13px; }
      .stepper--sm.stepper--vertical   .stepper__step:not([data-last])::after { top: 28px; left: 13px; }
      .stepper--sm.stepper--vertical   .stepper__step:not([data-last])         { padding-bottom: 20px; }

      .stepper--md.stepper--horizontal .stepper__step:not([data-last])::after { top: 17px; }
      .stepper--md.stepper--vertical   .stepper__step:not([data-last])::after { top: 36px; left: 17px; }
      .stepper--md.stepper--vertical   .stepper__step:not([data-last])         { padding-bottom: 24px; }

      .stepper--lg.stepper--horizontal .stepper__step:not([data-last])::after { top: 21px; }
      .stepper--lg.stepper--vertical   .stepper__step:not([data-last])::after { top: 44px; left: 21px; }
      .stepper--lg.stepper--vertical   .stepper__step:not([data-last])         { padding-bottom: 28px; }

      /* ── Connector fill animation — medium motion (300 ms) ────────────────
         .step--completing is applied to every step that just became completed.
         --stp-step-offset (set inline on the div) drives animation-delay so
         step 0 of the range fires immediately, step 1 fires one duration later,
         step 2 fires two durations later, etc. — creating a left-to-right fill
         that traverses each connector in sequence.
         fill-mode "both": holds scaleX/Y(0) during the delay so the connector
         is invisible until its turn, then holds scaleX/Y(1) after completion. */
      .stepper--horizontal .stepper__step.step--completing:not([data-last])::after {
        transform-origin: left center;
        animation: stp-connector-h
          calc(var(--motion-medium-duration, 300) * 1ms)
          var(--easing-moderate, cubic-bezier(0, 0, 0.58, 1))
          calc(var(--stp-step-offset, 0) * calc(var(--motion-medium-duration, 300) * 1ms))
          both;
      }
      @keyframes stp-connector-h {
        from { transform: scaleX(0); }
        to   { transform: scaleX(1); }
      }

      .stepper--vertical .stepper__step.step--completing:not([data-last])::after {
        transform-origin: top center;
        animation: stp-connector-v
          calc(var(--motion-medium-duration, 300) * 1ms)
          var(--easing-moderate, cubic-bezier(0, 0, 0.58, 1))
          calc(var(--stp-step-offset, 0) * calc(var(--motion-medium-duration, 300) * 1ms))
          both;
      }
      @keyframes stp-connector-v {
        from { transform: scaleY(0); }
        to   { transform: scaleY(1); }
      }

      /* ── Indicator button ─────────────────────────────────────────────────── */
      .stepper__indicator {
        border-radius: 50%;
        border:        2px solid var(--color-neutral-200, #cfcfcf);
        background:    var(--global-background-surface-primary, #ffffff);
        color:         var(--color-neutral-300, #808080);
        font-family:   var(--font-brand, 'Graphik', Arial, sans-serif);
        font-weight:   600;
        cursor:        pointer;
        display:       flex;
        align-items:   center;
        justify-content: center;
        flex-shrink:   0;
        padding:       0;
        outline:       none;
        position:      relative;
        z-index:       1;
        transition:    border-color 200ms cubic-bezier(0, 0, 0.58, 1),
                       background  200ms cubic-bezier(0, 0, 0.58, 1),
                       color       200ms cubic-bezier(0, 0, 0.58, 1),
                       box-shadow  200ms cubic-bezier(0, 0, 0.58, 1);
      }
      /* ADS Focus Block (Figma Action/Focus Outline Brand): glow, white inner
         ring, brand outer ring — glow listed first because it sits on top. */
      .stepper__indicator:focus-visible {
        box-shadow:
          var(--focusblock-glow, 0 0 1px 2px rgba(161, 0, 255, 0.25)),
          0 0 0 var(--focusblock-outline-inner-border, 2px) var(--focusblock-outline-inner-color, #FFFFFF),
          0 0 0 var(--focusblock-outline-outer-spread, 4px) var(--focusblock-outline-outer-color-brand, #A100FF);
      }
      .stepper__indicator:disabled { cursor: default; opacity: 1; }

      /* Size — indicator dimensions; font uses UI Text tokens (px) */
      .stepper--sm .stepper__indicator {
        width:  28px;
        height: 28px;
        font-size:      var(--typeramp-uitext-xs-font-size, 12px);
        letter-spacing: var(--typeramp-uitext-xs-letter-spacing, 0px);
      }
      .stepper--md .stepper__indicator {
        width:  36px;
        height: 36px;
        font-size:      var(--typeramp-uitext-sm-font-size, 14px);
        letter-spacing: var(--typeramp-uitext-sm-letter-spacing, 0px);
      }
      .stepper--lg .stepper__indicator {
        width:  44px;
        height: 44px;
        font-size:      var(--typeramp-uitext-md-font-size, 16px);
        letter-spacing: var(--typeramp-uitext-md-letter-spacing, -0.16px);
      }

      /* SVG checkmark size within the indicator */
      .stepper__indicator svg { display: block; }
      .stepper--sm .stepper__indicator svg { width: 14px; height: 14px; }
      .stepper--md .stepper__indicator svg { width: 18px; height: 18px; }
      .stepper--lg .stepper__indicator svg { width: 22px; height: 22px; }

      /* Active and completed: filled with brand purple */
      .stepper__step--active    .stepper__indicator,
      .stepper__step--completed .stepper__indicator {
        border-color: var(--global-actioncolor-primary-rested, #a100ff);
        background:   var(--global-actioncolor-primary-rested, #a100ff);
        color:        #ffffff;
      }

      /* Pending hover (only when not disabled) */
      .stepper__step--pending .stepper__indicator:not(:disabled):hover {
        border-color: var(--global-actioncolor-primary-rested, #a100ff);
        color:        var(--global-actioncolor-primary-rested, #a100ff);
      }

      /* ── Checkmark draw animation — matches ads-checkbox easing ───────────
         The polyline inline style in HTML pre-sets dashoffset:22 for animating
         steps (preventing a one-frame flash of the full checkmark). For steps
         that jump in a sequence, --stp-step-offset delays the draw so each
         checkmark appears in sync with its connector filling in.
         fill-mode "both": holds dashoffset:22 during delay, 0 after completion. */
      .stepper__step--completed .stepper__indicator svg polyline {
        stroke-dasharray:  22;
        stroke-dashoffset: 0;
      }

      .stepper__step.step--completing .stepper__indicator svg polyline {
        stroke-dasharray: 22;
        animation: stp-check-draw
          calc(var(--motion-medium-duration, 300) * 1ms)
          cubic-bezier(0.85, 0, 0, 1)
          calc(var(--stp-step-offset, 0) * calc(var(--motion-medium-duration, 300) * 1ms))
          both;
      }
      @keyframes stp-check-draw {
        from { stroke-dashoffset: 22; }
        to   { stroke-dashoffset: 0; }
      }

      /* ── Label ────────────────────────────────────────────────────────────── */
      .stepper__label { display: flex; flex-direction: column; }

      /* Horizontal: centred below indicator */
      .stepper--horizontal .stepper__label {
        align-items: center;
        text-align:  center;
        padding:     0 4px;
        max-width:   100%;
      }
      .stepper--sm.stepper--horizontal .stepper__label { margin-top:  6px; }
      .stepper--md.stepper--horizontal .stepper__label { margin-top:  8px; }
      .stepper--lg.stepper--horizontal .stepper__label { margin-top: 10px; }

      /* Vertical: to the right of indicator; margin-top aligns the first
         text line with the vertical center of the indicator */
      .stepper--vertical .stepper__label { align-items: flex-start; }
      .stepper--sm.stepper--vertical .stepper__label { margin-left: 10px; margin-top:  4px; }
      .stepper--md.stepper--vertical .stepper__label { margin-left: 12px; margin-top:  8px; }
      .stepper--lg.stepper--vertical .stepper__label { margin-left: 14px; margin-top: 11px; }

      /* Title — all sizes use UI Text tokens */
      .stepper__title {
        font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
        font-weight: 600;
        color:       var(--global-text-body-color-primary, #202020);
        line-height: 1;
        white-space:    nowrap;
        overflow:       hidden;
        text-overflow:  ellipsis;
        max-width:      100%;
      }
      .stepper__step--pending .stepper__title {
        color: var(--global-text-body-color-secondary, #505050);
      }
      /* SM title: UI Text / XS — 12 px */
      .stepper--sm .stepper__title {
        font-size:      var(--typeramp-uitext-xs-font-size, 12px);
        line-height:    var(--typeramp-uitext-xs-line-height, 16px);
        letter-spacing: var(--typeramp-uitext-xs-letter-spacing, 0px);
      }
      /* MD title: UI Text / SM — 14 px */
      .stepper--md .stepper__title {
        font-size:      var(--typeramp-uitext-sm-font-size, 14px);
        line-height:    var(--typeramp-uitext-sm-line-height, 16px);
        letter-spacing: var(--typeramp-uitext-sm-letter-spacing, 0px);
      }
      /* LG title: UI Text / MD — 16 px */
      .stepper--lg .stepper__title {
        font-size:      var(--typeramp-uitext-md-font-size, 16px);
        line-height:    var(--typeramp-uitext-md-line-height, 24px);
        letter-spacing: var(--typeramp-uitext-md-letter-spacing, -0.16px);
      }

      /* Description — all sizes: UI Text / XS (12 px) */
      .stepper__desc {
        font-family:    var(--font-brand, 'Graphik', Arial, sans-serif);
        font-weight:    400;
        font-size:      var(--typeramp-uitext-xs-font-size, 12px);
        line-height:    var(--typeramp-uitext-xs-line-height, 16px);
        letter-spacing: var(--typeramp-uitext-xs-letter-spacing, 0px);
        color:          var(--global-text-body-color-tertiary, #808080);
        margin-top:     2px;
        white-space:    nowrap;
        overflow:       hidden;
        text-overflow:  ellipsis;
        max-width:      100%;
      }

      /* ── Dark mode ────────────────────────────────────────────────────────── */
      :host([data-theme="dark"]) .stepper__step--pending .stepper__indicator {
        border-color: var(--color-neutral-400, #555555);
        color:        var(--color-neutral-300, #808080);
      }
      :host([data-theme="dark"]) .stepper__step--active    .stepper__indicator,
      :host([data-theme="dark"]) .stepper__step--completed .stepper__indicator {
        border-color: var(--global-actioncolor-primary-rested, #a100ff);
        background:   var(--global-actioncolor-primary-rested, #a100ff);
        color:        #ffffff;
      }
      :host([data-theme="dark"]) .stepper__step--pending .stepper__indicator:not(:disabled):hover {
        border-color: var(--global-actioncolor-primary-rested, #a100ff);
        color:        var(--global-actioncolor-primary-rested, #a100ff);
      }
      :host([data-theme="dark"]) .stepper__title {
        color: var(--color-neutral-100, #f1f1ef);
      }
      :host([data-theme="dark"]) .stepper__step--pending .stepper__title {
        color: var(--color-neutral-300, #808080);
      }
      :host([data-theme="dark"]) .stepper__desc {
        color: var(--color-neutral-300, #808080);
      }
      /* Pending and active connectors use a darker neutral on dark backgrounds */
      :host([data-theme="dark"]) .stepper__step[data-state="pending"]:not([data-last])::after,
      :host([data-theme="dark"]) .stepper__step[data-state="active"]:not([data-last])::after {
        background: var(--color-neutral-400, #555555);
      }
    `;
  }
}

if (!customElements.get('ads-stepper')) {
  customElements.define('ads-stepper', AdsStepper);
}
