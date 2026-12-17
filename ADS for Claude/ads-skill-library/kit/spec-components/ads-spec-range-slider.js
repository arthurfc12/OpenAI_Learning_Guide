/**
 * ADS Range Slider — <ads-range-slider>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * A native Web Component providing a horizontal value-selection control.
 * Supports single-thumb (point value) and dual-thumb (range) modes.
 * Styled with ADS tokens: square thumbs, square track, brand-300 fill.
 * Modelled on the Carbon Design System slider pattern.
 *
 * Dependency: ads-spec-text-field.js must be loaded before this script.
 * Range mode uses <ads-text-field size="sm"> for the lower/upper value inputs.
 *
 * No ES module imports or external dependencies. Load with a plain <script> tag.
 *
 * ── Modes ─────────────────────────────────────────────────────────────────
 *   single   One thumb. Fill runs from min to current value (default).
 *   range    Two thumbs. Fill runs between lower and upper values.
 *
 * ── Attributes ────────────────────────────────────────────────────────────
 *   label          {string}               default: "Value"
 *                  Visible label text above the track.
 *
 *   type           "single" | "range"     default: "single"
 *                  One thumb or two thumbs.
 *
 *   variant        "light" | "dark"       default: "light"
 *                  Surface variant. Affects track, thumb, input, and label colors.
 *
 *   min            {number}               default: 0
 *   max            {number}               default: 100
 *   step           {number}               default: 1
 *                  Range and increment configuration.
 *
 *   value          {number}               default: 50
 *                  Current value for single mode.
 *
 *   lower-value    {number}               default: 25
 *   upper-value    {number}               default: 75
 *                  Lower and upper bounds for range mode.
 *
 *   disabled       {boolean}              default: absent
 *                  Inactive state. Disables drag, keyboard, and input.
 *
 *   show-input     {string}               default: absent (shows inputs)
 *                  Set to "false" to hide the numeric input(s).
 *
 *   helper-text    {string}               default: ""
 *                  Helper text rendered below the track.
 *
 * ── Events ────────────────────────────────────────────────────────────────
 *   ads-slider-input    Fires on every live change (drag, key repeat, type).
 *                       detail: { value } (single) | { lower, upper } (range)
 *                       bubbles: true, composed: true
 *
 *   ads-slider-change   Fires when the value is committed (drag end, blur, Enter).
 *                       Same detail shape as ads-slider-input.
 *
 * ── CSS Parts ─────────────────────────────────────────────────────────────
 *   label       Field label span above the track
 *   track       Track bar background element
 *   fill        Filled portion of the track
 *   thumb       Single-mode thumb (role=slider)
 *   thumb-lower Range-mode lower thumb
 *   thumb-upper Range-mode upper thumb
 *   input       Numeric input field(s)
 *   helper      Helper text span below the track
 *
 * ── Shadow DOM layout ─────────────────────────────────────────────────────
 *   <div class="slider slider--{type} slider--{variant} [slider--disabled]"
 *        role="group" aria-labelledby="slider-label-{id}">
 *     <div class="slider__header">
 *       <span class="slider__label" id="slider-label-{id}">...</span>
 *       [single: <input class="slider__input--single">]
 *     </div>
 *     <div class="slider__row">
 *       <span class="slider__bound slider__bound--min">{min}</span>
 *       <div class="slider__track-area">
 *         <div class="slider__track-bar" part="track">
 *           <div class="slider__fill" part="fill"></div>
 *           [step markers if applicable]
 *         </div>
 *         <div class="slider__thumb [--single|--lower|--upper]" role="slider" .../>
 *         [range: second thumb]
 *       </div>
 *       <span class="slider__bound slider__bound--max">{max}</span>
 *     </div>
 *     [range: <div class="slider__range-inputs">...]
 *     [<span class="slider__helper">...]
 *   </div>
 *
 * ── Keyboard interaction ───────────────────────────────────────────────────
 *   ArrowRight / ArrowUp    value += step
 *   ArrowLeft  / ArrowDown  value -= step
 *   Home                    value = min
 *   End                     value = max
 *   PageUp                  value += step * 10
 *   PageDown                value -= step * 10
 *
 * ── Drag interaction ───────────────────────────────────────────────────────
 *   pointerdown on thumb or track → capture track rect → document pointermove/
 *   pointerup → update value → dispatch ads-slider-input → on release: dispatch
 *   ads-slider-change. Document listeners cleaned up in disconnectedCallback.
 *
 * ── Usage ─────────────────────────────────────────────────────────────────
 *   <script src="ads-spec-range-slider.js"></script>
 *
 *   <!-- Single (default) -->
 *   <ads-range-slider label="Volume" min="0" max="100" value="40"></ads-range-slider>
 *
 *   <!-- Range -->
 *   <ads-range-slider type="range" label="Price range"
 *     min="0" max="1000" lower-value="200" upper-value="800" step="50">
 *   </ads-range-slider>
 *
 *   <!-- Dark variant -->
 *   <ads-range-slider variant="dark" label="Brightness" value="70"></ads-range-slider>
 *
 *   <!-- Listen for changes -->
 *   <ads-range-slider id="sl" label="Opacity"></ads-range-slider>
 *   <script>
 *     document.getElementById('sl').addEventListener('ads-slider-change', function(e) {
 *       console.log('value:', e.detail.value);
 *     });
 *   </script>
 */

// ─── Module-level ID counter ────────────────────────────────────────────────
// Incremented in each constructor to produce unique ARIA label IDs when
// multiple slider instances appear on the same page.
var _adsSliderCount = 0;

// ─── Component class ────────────────────────────────────────────────────────

class AdsRangeSlider extends HTMLElement {

  // ── Observed attributes ────────────────────────────────────────────────

  static get observedAttributes() {
    return [
      'label', 'type', 'variant', 'min', 'max', 'step',
      'value', 'lower-value', 'upper-value',
      'disabled', 'show-input', 'helper-text'
    ];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });

    // Unique ID for ARIA labelledby — ensures multiple sliders on one page
    // don't share the same ID and break screen-reader associations.
    this._id = 'ads-slider-' + (++_adsSliderCount);

    // ── Internal value state ─────────────────────────────────────────────
    // Stored here so drag and keyboard interactions can update positions
    // without triggering a full shadow DOM re-render on every frame.
    this._value = 50;   // single-mode current value
    this._lower = 25;   // range-mode lower bound
    this._upper = 75;   // range-mode upper bound

    // ── Drag state ───────────────────────────────────────────────────────
    this._dragging  = null;  // 'single' | 'lower' | 'upper' | null
    this._trackRect = null;  // bounding rect of the track bar, captured at drag start

    // ── Bound event handlers ─────────────────────────────────────────────
    // Stored as properties so the same reference can be removed later.
    // Document-level drag handlers MUST be removed in disconnectedCallback
    // to prevent memory leaks when the element is removed mid-drag.
    this._boundDocPointerMove    = this._handleDocPointerMove.bind(this);
    this._boundDocPointerUp      = this._handleDocPointerUp.bind(this);
    this._boundThumbPointerDown  = this._handleThumbPointerDown.bind(this);
    this._boundThumbKeyDown      = this._handleThumbKeyDown.bind(this);
    this._boundTrackPointerDown  = this._handleTrackPointerDown.bind(this);
    this._boundInputInput        = this._handleInputInput.bind(this);
    this._boundInputBlur         = this._handleInputBlur.bind(this);
    this._boundInputKeydown      = this._handleInputKeydown.bind(this);
  }

  // ── Attribute accessors ────────────────────────────────────────────────

  get label()      { return this.getAttribute('label') || 'Value'; }
  get type()       { return this.getAttribute('type') === 'range' ? 'range' : 'single'; }
  get variant()    { return this.getAttribute('variant') === 'dark' ? 'dark' : 'light'; }
  get min()        { return parseFloat(this.getAttribute('min') || '0') || 0; }
  get max()        { return parseFloat(this.getAttribute('max') || '100') || 100; }
  get step()       { return Math.max(parseFloat(this.getAttribute('step') || '1') || 1, 0.0001); }
  get disabled()   { return this.hasAttribute('disabled'); }
  get helperText() { return this.getAttribute('helper-text') || ''; }

  // show-input: absent (default) = show inputs. Explicitly set "false" = hide.
  get showInput() {
    var attr = this.getAttribute('show-input');
    return attr !== 'false'; // true unless explicitly disabled
  }

  // ── Lifecycle ──────────────────────────────────────────────────────────

  connectedCallback() {
    // Initialize internal value state from current attributes before first render.
    this._syncFromAttributes();
    this._render();
    this._wireListeners();
  }

  attributeChangedCallback(name, oldVal, newVal) {
    // Guard: don't render before the element is in the document.
    if (!this.isConnected) return;

    // Value-only changes are handled without a full re-render.
    // This keeps drag performance smooth — no DOM replacement mid-animation.
    if (name === 'value') {
      this._value = this._clamp(
        this._snapToStep(parseFloat(newVal) || 0),
        this.min, this.max
      );
      this._updatePositions();
      this._updateInputValues();
      return;
    }

    if (name === 'lower-value') {
      this._lower = this._clamp(
        this._snapToStep(parseFloat(newVal) || 0),
        this.min, this._upper - this.step
      );
      this._updatePositions();
      this._updateInputValues();
      return;
    }

    if (name === 'upper-value') {
      this._upper = this._clamp(
        this._snapToStep(parseFloat(newVal) || 0),
        this._lower + this.step, this.max
      );
      this._updatePositions();
      this._updateInputValues();
      return;
    }

    // All other attribute changes (type, variant, disabled, min, max, step,
    // label, show-input, helper-text) require a full structural re-render.
    this._syncFromAttributes();
    this._render();
    this._wireListeners();
  }

  disconnectedCallback() {
    // Remove document-level drag listeners to prevent memory leaks.
    // This handles the edge case where the element is disconnected mid-drag.
    document.removeEventListener('pointermove', this._boundDocPointerMove);
    document.removeEventListener('pointerup',   this._boundDocPointerUp);
  }

  // ── Internal state sync ────────────────────────────────────────────────

  _syncFromAttributes() {
    // Read current attribute values and initialize internal state.
    // Called on connectedCallback and on structural attribute changes.
    var min = this.min;
    var max = this.max;

    this._value = this._clamp(
      this._snapToStep(parseFloat(this.getAttribute('value')  || '50') || 50),
      min, max
    );
    this._lower = this._clamp(
      this._snapToStep(parseFloat(this.getAttribute('lower-value') || '25') || 25),
      min, max
    );
    this._upper = this._clamp(
      this._snapToStep(parseFloat(this.getAttribute('upper-value') || '75') || 75),
      min, max
    );

    // Ensure lower and upper don't overlap (lower must be < upper by at least one step).
    if (this.type === 'range' && this._lower >= this._upper) {
      this._lower = Math.max(min, this._upper - this.step);
    }
  }

  // ── Rendering ──────────────────────────────────────────────────────────

  _render() {
    // Replace shadow DOM content then update thumb/fill positions.
    // _updatePositions() must be called after innerHTML is set because
    // it queries the newly created DOM elements.
    this.shadowRoot.innerHTML = '<style>' + this._css() + '</style>' + this._html();
    this._updatePositions();
  }

  _html() {
    var id       = this._id;
    var type     = this.type;
    var variant  = this.variant;
    var min      = this.min;
    var max      = this.max;
    var step     = this.step;
    var disabled = this.disabled;

    var disabledAttr = disabled ? ' disabled' : '';
    var tabindex     = disabled ? '-1' : '0';
    var ariaDisabled = disabled ? 'true' : 'false';

    // ── Step markers ────────────────────────────────────────────────────
    // Render small tick marks on the track when step > 1 AND the total
    // number of step positions fits within the 20-marker visual limit.
    var markersHtml = '';
    if (step > 1) {
      var markerCount = Math.round((max - min) / step) + 1;
      if (markerCount <= 20) {
        for (var i = min; i <= max + 0.0001; i += step) {
          // Clamp i to max to handle floating-point overshoot
          var markerVal = Math.min(i, max);
          var pct = ((markerVal - min) / (max - min)) * 100;
          markersHtml += '<span class="slider__marker" style="left:' + pct.toFixed(4) + '%"></span>';
        }
      }
    }

    // ── Value input (single mode) ────────────────────────────────────────
    // Sits in the label row on the right side of the header.
    var singleInputHtml = '';
    if (type === 'single' && this.showInput) {
      singleInputHtml = '<input' +
        ' class="slider__input slider__input--single"' +
        ' part="input"' +
        ' type="number"' +
        ' min="' + min + '"' +
        ' max="' + max + '"' +
        ' step="' + step + '"' +
        ' value="' + this._value + '"' +
        ' aria-label="' + this._escapeAttr(this.label) + '"' +
        disabledAttr + '>';
    }

    // ── Thumb(s) ─────────────────────────────────────────────────────────
    // Positioned absolutely within .slider__track-area.
    // left: is set by _updatePositions() after render.
    var thumbsHtml;
    if (type === 'single') {
      thumbsHtml =
        '<div class="slider__thumb slider__thumb--single"' +
        ' part="thumb"' +
        ' role="slider"' +
        ' tabindex="' + tabindex + '"' +
        ' aria-valuemin="' + min + '"' +
        ' aria-valuemax="' + max + '"' +
        ' aria-valuenow="' + this._value + '"' +
        ' aria-valuetext="' + this._value + '"' +
        ' aria-labelledby="slider-label-' + id + '"' +
        ' aria-disabled="' + ariaDisabled + '"' +
        '></div>';
    } else {
      // Lower thumb — aria-label differentiates it from the upper thumb.
      thumbsHtml =
        '<div class="slider__thumb slider__thumb--lower"' +
        ' part="thumb-lower"' +
        ' role="slider"' +
        ' tabindex="' + tabindex + '"' +
        ' aria-valuemin="' + min + '"' +
        ' aria-valuemax="' + max + '"' +
        ' aria-valuenow="' + this._lower + '"' +
        ' aria-valuetext="' + this._lower + '"' +
        ' aria-labelledby="slider-label-' + id + '"' +
        ' aria-label="Lower value"' +
        ' aria-disabled="' + ariaDisabled + '"' +
        '></div>' +
        // Upper thumb
        '<div class="slider__thumb slider__thumb--upper"' +
        ' part="thumb-upper"' +
        ' role="slider"' +
        ' tabindex="' + tabindex + '"' +
        ' aria-valuemin="' + min + '"' +
        ' aria-valuemax="' + max + '"' +
        ' aria-valuenow="' + this._upper + '"' +
        ' aria-valuetext="' + this._upper + '"' +
        ' aria-labelledby="slider-label-' + id + '"' +
        ' aria-label="Upper value"' +
        ' aria-disabled="' + ariaDisabled + '"' +
        '></div>';
    }

    // ── Range mode inputs ────────────────────────────────────────────────
    // Two ads-text-field components flanking the track area, one per thumb.
    // Requires ads-text-field.js to be loaded before ads-range-slider.js.
    var rangeInputsHtml = '';
    if (type === 'range' && this.showInput) {
      rangeInputsHtml =
        '<div class="slider__range-inputs">' +
          '<ads-text-field class="slider__input slider__input--lower" part="input"' +
          ' size="sm" type="number"' +
          ' min="' + min + '" max="' + max + '" step="' + step + '"' +
          ' value="' + this._lower + '"' +
          ' aria-label="Lower value"' +
          (disabled ? ' disabled' : '') + '>' +
          '</ads-text-field>' +
          '<ads-text-field class="slider__input slider__input--upper" part="input"' +
          ' size="sm" type="number"' +
          ' min="' + min + '" max="' + max + '" step="' + step + '"' +
          ' value="' + this._upper + '"' +
          ' aria-label="Upper value"' +
          (disabled ? ' disabled' : '') + '>' +
          '</ads-text-field>' +
        '</div>';
    }

    // ── Helper text ──────────────────────────────────────────────────────
    var helperHtml = this.helperText
      ? '<span class="slider__helper" part="helper">' + this._escape(this.helperText) + '</span>'
      : '';

    // ── Assemble shadow DOM ──────────────────────────────────────────────
    return `
      <div class="slider slider--${type} slider--${variant}${disabled ? ' slider--disabled' : ''}"
           role="group"
           aria-labelledby="slider-label-${id}">

        <!-- Header row: field label + single-mode value input -->
        <div class="slider__header">
          <span class="slider__label" id="slider-label-${id}" part="label">
            ${this._escape(this.label)}
          </span>
          ${singleInputHtml}
        </div>

        <!-- Track row: min bound + track area (bar + thumbs) + max bound -->
        <div class="slider__row">
          <span class="slider__bound slider__bound--min">${this._escape(String(min))}</span>

          <!-- Track area: position:relative container for the bar and thumbs.
               Height is 40px (thumb height) so thumbs center naturally.    -->
          <div class="slider__track-area">

            <!-- Track bar: 4px tall background, fills the track area width.
                 Contains the fill div and step markers. Pointer events on
                 the bar trigger click-on-track behavior in _wireListeners. -->
            <div class="slider__track-bar" part="track">
              <div class="slider__fill" part="fill"></div>
              ${markersHtml}
            </div>

            <!-- Thumb(s): absolutely positioned in the track area.
                 left: values are set by _updatePositions() after render. -->
            ${thumbsHtml}

          </div>

          <span class="slider__bound slider__bound--max">${this._escape(String(max))}</span>
        </div>

        <!-- Range mode: two numeric inputs below the track row -->
        ${rangeInputsHtml}

        <!-- Helper text (optional) -->
        ${helperHtml}

      </div>
    `;
  }

  _css() {
    // NOTE: no backtick characters inside this CSS string.
    // A stray backtick would terminate the template literal in _render().
    // For code references in comments, use "double-quoted strings" instead.
    return `

      /* ── Host ──────────────────────────────────────────────────────────
         display:block makes the element stretch to its parent width.
         font-family is set here so all inner text inherits consistently.   */
      :host {
        display:     block;
        box-sizing:  border-box;
        font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
      }

      /* ── Slider container ───────────────────────────────────────────────
         Full-width flex column. All interior layout is children of this.   */
      .slider {
        width:      100%;
        box-sizing: border-box;
      }

      /* Disabled: pointer-events off at the container level suppresses all
         child interactions. Opacity 0.5 communicates the inactive state.   */
      .slider--disabled {
        pointer-events: none;
        opacity:        0.5;
        cursor:         not-allowed;
      }

      /* ── Header row ─────────────────────────────────────────────────────
         Flex row: [label flex-1] [value input 72px] for single mode.
         For range mode the input row comes after the track, so there's no
         right-side input in the header.                                    */
      .slider__header {
        display:         flex;
        align-items:     center;
        justify-content: space-between;
        margin-bottom:   8px;
      }

      /* ── Field label ────────────────────────────────────────────────────
         14px / 600 weight — matches ADS form-label "sm semibold" scale.    */
      .slider__label {
        font-size:   14px;
        font-weight: 600;
        line-height: 20px;
      }
      .slider--light .slider__label { color: var(--color-neutral-500, #202020); }
      .slider--dark  .slider__label { color: var(--color-white, #FFFFFF); }

      /* ── Track row ──────────────────────────────────────────────────────
         Flex row: [min bound] [track-area flex:1] [max bound].
         gap: 12px separates the bound labels from the track edge.          */
      .slider__row {
        display:     flex;
        align-items: center;
        gap:         12px;
      }

      /* ── Min / max bound labels ─────────────────────────────────────────
         14px / 400. flex-shrink:0 keeps them from collapsing under the track. */
      .slider__bound {
        font-size:   14px;
        font-weight: 400;
        line-height: 20px;
        flex-shrink: 0;
        white-space: nowrap;
      }
      .slider--light .slider__bound { color: var(--color-neutral-400, #555555); }
      .slider--dark  .slider__bound { color: var(--color-neutral-200, #CFCFCF); }

      /* ── Track area ─────────────────────────────────────────────────────
         position:relative container for the track bar AND the thumb(s).
         Height is 40px (2x the 20px thumb) so thumbs center naturally.
         overflow:visible lets thumbs extend slightly beyond at min/max.    */
      .slider__track-area {
        position: relative;
        flex:     1;
        height:   40px;
        overflow: visible;
      }

      /* ── Track bar ──────────────────────────────────────────────────────
         4px tall bar centered vertically in the track area.
         border-radius:0 — ADS square rule, no rounded ends.
         cursor:pointer enables click-to-position behavior on the track.    */
      .slider__track-bar {
        position:      absolute;
        left:          0;
        right:         0;
        top:           50%;
        transform:     translateY(-50%);
        height:        4px;
        border-radius: 0;
        cursor:        pointer;
      }
      .slider--light .slider__track-bar { background: var(--color-neutral-200, #CFCFCF); }
      .slider--dark  .slider__track-bar { background: var(--color-neutral-400, #555555); }

      /* Disabled state: fill and track both use neutral instead of brand.   */
      .slider--disabled .slider__track-bar { cursor: not-allowed; }

      /* ── Filled track portion ───────────────────────────────────────────
         Absolutely positioned within .slider__track-bar.
         left and width are set dynamically in _updatePositions().
         pointer-events:none so clicks pass through to the track bar.       */
      .slider__fill {
        position:       absolute;
        top:            0;
        height:         100%;
        background:     var(--color-brand-300, #A100FF);
        pointer-events: none;
      }

      /* Disabled fill uses neutral color to signal inactive state.          */
      .slider--light.slider--disabled .slider__fill { background: var(--color-neutral-200, #CFCFCF); }
      .slider--dark.slider--disabled  .slider__fill { background: var(--color-neutral-400, #555555); }

      /* ── Step tick marks ────────────────────────────────────────────────
         4x4px squares placed on the track at each step position.
         pointer-events:none so clicks pass through to the track bar.
         Only rendered when step > 1 AND marker count is <= 20 (see _html). */
      .slider__marker {
        position:        absolute;
        width:           4px;
        height:          4px;
        top:             50%;
        transform:       translate(-50%, -50%);
        pointer-events:  none;
      }
      /* Marker color contrasts with both the filled (brand) and unfilled track. */
      .slider--light .slider__marker { background: rgba(0, 0, 0, 0.25); }
      .slider--dark  .slider__marker { background: rgba(255, 255, 255, 0.4); }

      /* ── Thumb ──────────────────────────────────────────────────────────
         20x20px square rotated 45deg to form a diamond shape.
         position:absolute within .slider__track-area.
         top:50% + transform centers it vertically on the track bar.
         left: set by _updatePositions(); translate(-50%,-50%) accounts
         for the element center; rotate(45deg) produces the diamond.
         border-radius:0 — sharp corners preserved on the diamond points.
         border: 2px solid — visible edge around each diamond face.
         transform is included in transition so the scale-on-focus
         animates in using the fast motion token (150ms easing-standard). */
      .slider__thumb {
        position:      absolute;
        width:         16px;
        height:        16px;
        top:           50%;
        transform:     translate(-50%, -50%) rotate(45deg);
        border-radius: 0;
        border:        2px solid;
        cursor:        grab;
        outline:       none;
        z-index:       1; /* above the track bar */
        transition:    background-color var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0.85, 0, 0, 1)),
                       border-color     var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0.85, 0, 0, 1)),
                       transform        var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0.85, 0, 0, 1));
      }

      /* Light variant: brand-300 fill, white border (separates from light bg). */
      .slider--light .slider__thumb {
        background:   var(--color-brand-300, #A100FF);
        border-color: var(--color-white, #FFFFFF);
      }
      /* Dark variant: brand-300 fill, neutral-500 border (subtle on dark bg).  */
      .slider--dark .slider__thumb {
        background:   var(--color-brand-300, #A100FF);
        border-color: var(--color-neutral-500, #202020);
      }

      /* Hover: thumb darkens to brand-400. */
      .slider__thumb:hover {
        background: var(--color-brand-400, #7500C0);
        cursor: grab;
      }

      /* Active / drag: brand-400 fill, grabbing cursor, scale-up to 1.25.
         The scale is applied on top of the existing translate+rotate so
         the diamond stays centered and oriented while growing.             */
      .slider__thumb:active {
        background: var(--color-brand-400, #7500C0);
        cursor:     grabbing;
        transform:  translate(-50%, -50%) rotate(45deg) scale(1.25);
      }

      /* Focus ring: 2px brand-300 diamond outline, 2px offset.
         Keyboard-only via :focus-visible. Scale matches active state so
         keyboard users see the same growth affordance as pointer users.   */
      .slider__thumb:focus-visible {
        outline:        2px solid var(--color-brand-300, #A100FF);
        outline-offset: 2px;
        transform:      translate(-50%, -50%) rotate(45deg) scale(1.25);
      }

      /* Disabled thumb uses neutral colors to signal inactivity. */
      .slider--light.slider--disabled .slider__thumb { background: var(--color-neutral-200, #CFCFCF); }
      .slider--dark.slider--disabled  .slider__thumb { background: var(--color-neutral-400, #555555); }

      /* ── Range mode input row ───────────────────────────────────────────
         Flex row below the track. space-between pushes lower left, upper right,
         aligning them visually with their respective thumbs.               */
      .slider__range-inputs {
        display:         flex;
        justify-content: space-between;
        margin-top:      8px;
        /* Left/right padding matches the track area's min/max label + gap offset
           so inputs roughly align under the thumb positions at the track edges.  */
        padding:         0 52px; /* 40px for the bound label width + 12px gap */
      }

      /* ── Numeric input ──────────────────────────────────────────────────
         72px wide, 32px tall. Matches ADS text field small size.
         border-radius:0 — ADS square form field rule.
         Spin buttons (number stepper arrows) are hidden for clean appearance. */
      .slider__input {
        width:       72px;
        height:      32px;
        padding:     0 8px;
        font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
        font-size:   14px;
        font-weight: 400;
        box-sizing:  border-box;
        border-radius: 0;
        outline:     none;
        transition:  border-color var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0.85, 0, 0, 1));
      }
      /* Hide native number-input spinner buttons across browsers. */
      .slider__input::-webkit-inner-spin-button,
      .slider__input::-webkit-outer-spin-button { -webkit-appearance: none; }
      .slider__input[type="number"]             { -moz-appearance:     textfield; }

      /* Light variant: white bg, neutral-400 border, neutral-500 text. */
      .slider--light .slider__input {
        background:   var(--color-white, #FFFFFF);
        border:       1px solid var(--color-neutral-400, #555555);
        color:        var(--color-neutral-500, #202020);
      }
      .slider--light .slider__input:hover { border-color: var(--color-brand-400, #7500C0); }
      .slider--light .slider__input:focus { border-color: var(--color-brand-300, #A100FF); }

      /* Dark variant: neutral-500 bg, neutral-200 border, white text. */
      .slider--dark .slider__input {
        background:   var(--color-neutral-500, #202020);
        border:       1px solid var(--color-neutral-200, #CFCFCF);
        color:        var(--color-white, #FFFFFF);
      }
      .slider--dark .slider__input:hover { border-color: var(--color-brand-400, #7500C0); }
      .slider--dark .slider__input:focus { border-color: var(--color-brand-300, #A100FF); }

      /* ── Helper text ────────────────────────────────────────────────────
         14px / 400, muted color. display:block ensures it's on its own line. */
      .slider__helper {
        display:     block;
        margin-top:  8px;
        font-size:   14px;
        font-weight: 400;
        line-height: 20px;
      }
      .slider--light .slider__helper { color: var(--color-neutral-400, #555555); }
      .slider--dark  .slider__helper { color: var(--color-neutral-200, #CFCFCF); }

    `;
  }

  // ── Position update (no re-render) ────────────────────────────────────
  // Called after render and after every value change during drag/keyboard.
  // Avoids full DOM replacement on every animation frame — only updates
  // the specific style properties that control thumb position and fill size.

  _updatePositions() {
    var min   = this.min;
    var max   = this.max;
    var range = max - min;

    if (range <= 0) return; // Prevent division by zero

    var fill  = this.shadowRoot.querySelector('.slider__fill');

    if (this.type === 'single') {
      var thumb = this.shadowRoot.querySelector('.slider__thumb--single');

      // Percentage position of the thumb center along the track (0–100%)
      var pct = ((this._value - min) / range) * 100;

      if (thumb) {
        thumb.style.left = pct + '%';
        // Update ARIA live values so screen readers announce the current value
        thumb.setAttribute('aria-valuenow',  String(this._value));
        thumb.setAttribute('aria-valuetext', String(this._value));
      }
      if (fill) {
        // Fill starts at left edge (0%), width equals thumb percentage position.
        fill.style.left  = '0%';
        fill.style.width = pct + '%';
      }

    } else {
      var lowerThumb = this.shadowRoot.querySelector('.slider__thumb--lower');
      var upperThumb = this.shadowRoot.querySelector('.slider__thumb--upper');

      var lowerPct = ((this._lower - min) / range) * 100;
      var upperPct = ((this._upper - min) / range) * 100;

      if (lowerThumb) {
        lowerThumb.style.left = lowerPct + '%';
        lowerThumb.setAttribute('aria-valuenow',  String(this._lower));
        lowerThumb.setAttribute('aria-valuetext', String(this._lower));
      }
      if (upperThumb) {
        upperThumb.style.left = upperPct + '%';
        upperThumb.setAttribute('aria-valuenow',  String(this._upper));
        upperThumb.setAttribute('aria-valuetext', String(this._upper));
      }
      if (fill) {
        // Fill runs between the two thumb positions
        fill.style.left  = lowerPct + '%';
        fill.style.width = (upperPct - lowerPct) + '%';
      }
    }
  }

  _updateInputValues() {
    // Sync input field values to internal state without re-rendering.
    // Called after drag/keyboard interactions to keep inputs in sync.
    // For ads-text-field elements (range mode), we set the inner <input> directly
    // to avoid triggering a shadow DOM re-render (which would interrupt typing).
    function setVal(el, val) {
      if (!el) return;
      var inner = el.shadowRoot ? el.shadowRoot.querySelector('input') : null;
      if (inner) inner.value = String(val);
      else el.value = val;
    }
    if (this.type === 'single') {
      setVal(this.shadowRoot.querySelector('.slider__input--single'), this._value);
    } else {
      setVal(this.shadowRoot.querySelector('.slider__input--lower'), this._lower);
      setVal(this.shadowRoot.querySelector('.slider__input--upper'), this._upper);
    }
  }

  // ── Event listener wiring ──────────────────────────────────────────────
  // Called after every _render(). Since _render() replaces shadow DOM,
  // all previously wired element listeners are gone; re-wiring is needed.
  // Only document-level drag listeners persist across renders.

  _wireListeners() {
    var root = this.shadowRoot;

    // Wire thumb events: drag (pointerdown) and keyboard.
    root.querySelectorAll('.slider__thumb').forEach(function(thumb) {
      thumb.addEventListener('pointerdown', this._boundThumbPointerDown);
      thumb.addEventListener('keydown',     this._boundThumbKeyDown);
    }.bind(this));

    // Wire track-bar click: moves nearest thumb to clicked position.
    // Handler is on the track bar (not the track-area) so it only fires
    // for clicks on the track background, not on thumbs.
    var trackBar = root.querySelector('.slider__track-bar');
    if (trackBar) {
      trackBar.addEventListener('pointerdown', this._boundTrackPointerDown);
    }

    // Wire number input events.
    // Single-mode uses a native <input> (native events).
    // Range-mode uses <ads-text-field> — listen for adsTextFieldInput/Change;
    // keydown is composed so it bubbles to the host element in both cases.
    root.querySelectorAll('.slider__input').forEach(function(input) {
      if (input.tagName.toLowerCase() === 'ads-text-field') {
        input.addEventListener('adsTextFieldInput',  this._boundInputInput);
        input.addEventListener('adsTextFieldChange', this._boundInputBlur);
      } else {
        input.addEventListener('input',   this._boundInputInput);
        input.addEventListener('blur',    this._boundInputBlur);
      }
      input.addEventListener('keydown', this._boundInputKeydown);
    }.bind(this));
  }

  // ── Drag interaction ───────────────────────────────────────────────────

  _handleThumbPointerDown(e) {
    if (this.disabled) return;
    // Only handle primary pointer button (ignore right-click on mouse).
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    e.preventDefault();

    // Identify which thumb was grabbed.
    this._dragging  = this._getThumbWhich(e.currentTarget);
    // Capture the track bar's bounding rect at drag start.
    // The rect must be re-fetched here (not cached at render time) because
    // the user may have scrolled or the layout may have changed.
    this._trackRect = this.shadowRoot
      .querySelector('.slider__track-bar')
      .getBoundingClientRect();

    // Add document-level listeners so the drag continues even if the pointer
    // moves off the thumb or outside the browser window.
    document.addEventListener('pointermove', this._boundDocPointerMove);
    document.addEventListener('pointerup',   this._boundDocPointerUp);
  }

  _handleTrackPointerDown(e) {
    // Handle a click directly on the track bar (not on a thumb).
    // Thumbs are siblings of the track bar — their pointerdown stops here
    // only when the track bar itself (or the fill / markers) is the target.
    if (this.disabled) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    // The fill and markers have pointer-events:none so this always fires
    // for clicks on the track bar background.
    e.preventDefault();

    var rect  = e.currentTarget.getBoundingClientRect();
    var pct   = (e.clientX - rect.left) / rect.width;
    pct       = Math.max(0, Math.min(1, pct));

    // Convert click percentage to a stepped value.
    var rawVal  = this.min + pct * (this.max - this.min);
    var stepped = this._snapToStep(rawVal);

    if (this.type === 'single') {
      this._dragging = 'single';
      this._applyValue('single', stepped);
    } else {
      // For range mode, move the nearest thumb to the click position.
      var lowerDist = Math.abs(stepped - this._lower);
      var upperDist = Math.abs(stepped - this._upper);
      this._dragging = (lowerDist <= upperDist) ? 'lower' : 'upper';
      this._applyValue(this._dragging, stepped);
    }

    this._trackRect = rect;
    this._updatePositions();
    this._updateInputValues();
    this._dispatchInput(); // fire input event for the initial position

    // Start a drag from this point so the user can continue dragging.
    document.addEventListener('pointermove', this._boundDocPointerMove);
    document.addEventListener('pointerup',   this._boundDocPointerUp);
  }

  _handleDocPointerMove(e) {
    if (!this._dragging || !this._trackRect) return;

    // Compute the pointer's X position as a fraction of the track bar width.
    // Clamp to [0,1] so dragging outside the track stays within bounds.
    var pct = (e.clientX - this._trackRect.left) / this._trackRect.width;
    pct = Math.max(0, Math.min(1, pct));

    // Convert the fraction to a value in [min, max] then snap to the nearest step.
    var rawVal  = this.min + pct * (this.max - this.min);
    var stepped = this._snapToStep(rawVal);

    this._applyValue(this._dragging, stepped);
    this._updatePositions();
    this._updateInputValues();
    this._dispatchInput(); // fires on every move frame
  }

  _handleDocPointerUp(e) {
    if (!this._dragging) return;

    // Remove document drag listeners now that the drag is complete.
    document.removeEventListener('pointermove', this._boundDocPointerMove);
    document.removeEventListener('pointerup',   this._boundDocPointerUp);

    this._dispatchChange(); // committed value event
    this._dragging = null;
  }

  // ── Keyboard interaction ───────────────────────────────────────────────

  _handleThumbKeyDown(e) {
    var keys = ['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'];
    if (!keys.includes(e.key)) return;

    e.preventDefault(); // suppress page scroll on arrow/page keys

    var which   = this._getThumbWhich(e.currentTarget);
    var step    = this.step;
    var current = (which === 'single') ? this._value
                : (which === 'lower')  ? this._lower
                :                        this._upper;
    var newVal;

    switch (e.key) {
      case 'ArrowRight': case 'ArrowUp':   newVal = current + step;        break;
      case 'ArrowLeft':  case 'ArrowDown': newVal = current - step;        break;
      case 'Home':                          newVal = this.min;              break;
      case 'End':                           newVal = this.max;              break;
      case 'PageUp':                        newVal = current + step * 10;  break;
      case 'PageDown':                      newVal = current - step * 10;  break;
      default:                              return;
    }

    this._applyValue(which, newVal);
    this._updatePositions();
    this._updateInputValues();
    this._dispatchChange(); // keyboard commits value immediately (no drag-end)
  }

  // ── Input field interaction ────────────────────────────────────────────

  _handleInputInput(e) {
    // Live-sync the slider position as the user types in the input field.
    // We clamp immediately to keep the track visually consistent, but don't
    // enforce step snapping until blur/Enter so the user can type freely.
    // e.detail.value is set by adsTextFieldInput (ads-text-field); native
    // <input> events carry the value on e.currentTarget.value instead.
    var input = e.currentTarget;
    var val   = e.detail ? parseFloat(e.detail.value) : parseFloat(input.value);
    if (isNaN(val)) return;

    var clamped = this._clamp(val, this.min, this.max);
    var which   = this._getInputWhich(input);

    if (which === 'single') {
      this._value = clamped;
    } else if (which === 'lower') {
      // Don't let lower value exceed upper minus one step.
      this._lower = Math.min(clamped, this._upper - this.step);
    } else {
      // Don't let upper value go below lower plus one step.
      this._upper = Math.max(clamped, this._lower + this.step);
    }

    this._updatePositions();
    this._dispatchInput();
  }

  _handleInputBlur(e) {
    // On blur (native) or adsTextFieldChange (ads-text-field): clamp AND snap
    // to step. Reflects the committed (cleaned) value back into the field so
    // the user sees the canonical stepped value.
    var input = e.currentTarget;
    var val   = e.detail ? parseFloat(e.detail.value) : parseFloat(input.value);

    if (isNaN(val)) {
      // If the field is empty or non-numeric, reset to current internal value.
      this._updateInputValues();
      return;
    }

    var which = this._getInputWhich(input);
    this._applyValue(which, val);
    this._updatePositions();
    this._updateInputValues(); // reflect the clamped + snapped value back
    this._dispatchChange();
  }

  _handleInputKeydown(e) {
    // Enter key commits the value just like blur.
    // For ads-text-field, blur the inner <input> directly so adsTextFieldChange fires.
    if (e.key === 'Enter') {
      var target     = e.currentTarget;
      var innerInput = target.shadowRoot ? target.shadowRoot.querySelector('input') : null;
      if (innerInput) innerInput.blur();
      else target.blur();
    }
  }

  // ── Value application ──────────────────────────────────────────────────

  _applyValue(which, rawVal) {
    // Apply a new raw value to the specified thumb, clamping and snapping
    // to step. Range mode enforces lower < upper separation of at least 1 step.
    if (which === 'single') {
      this._value = this._clamp(this._snapToStep(rawVal), this.min, this.max);

    } else if (which === 'lower') {
      // Lower must not exceed upper minus one step.
      var maxLower = this._upper - this.step;
      this._lower  = this._clamp(this._snapToStep(rawVal), this.min, maxLower);

    } else if (which === 'upper') {
      // Upper must not go below lower plus one step.
      var minUpper = this._lower + this.step;
      this._upper  = this._clamp(this._snapToStep(rawVal), minUpper, this.max);
    }
  }

  _snapToStep(val) {
    // Round val to the nearest step increment measured from min.
    // Uses toFixed to strip floating-point precision artifacts
    // (e.g. 0.1 + 0.2 = 0.30000000000000004).
    var min  = this.min;
    var step = this.step;

    var stepped = Math.round((val - min) / step) * step + min;

    // Determine decimal precision from the step value and round to it.
    var decimals = (String(step).split('.')[1] || '').length;
    return parseFloat(stepped.toFixed(decimals));
  }

  _clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  // ── Thumb/input identity helpers ──────────────────────────────────────

  _getThumbWhich(el) {
    // Identify whether an element is the single thumb, lower, or upper range thumb.
    if (el.classList.contains('slider__thumb--single')) return 'single';
    if (el.classList.contains('slider__thumb--lower'))  return 'lower';
    if (el.classList.contains('slider__thumb--upper'))  return 'upper';
    return 'single'; // fallback
  }

  _getInputWhich(el) {
    // Identify whether an input is the single input, lower, or upper range input.
    if (el.classList.contains('slider__input--single')) return 'single';
    if (el.classList.contains('slider__input--lower'))  return 'lower';
    if (el.classList.contains('slider__input--upper'))  return 'upper';
    return 'single'; // fallback
  }

  // ── Custom event dispatch ──────────────────────────────────────────────

  _dispatchInput() {
    // Fired on every live change (each drag frame, each typed character).
    this.dispatchEvent(new CustomEvent('ads-slider-input', {
      bubbles:  true,
      composed: true,
      detail:   this._buildEventDetail()
    }));
  }

  _dispatchChange() {
    // Fired when a value is committed (drag end, input blur, Enter key).
    this.dispatchEvent(new CustomEvent('ads-slider-change', {
      bubbles:  true,
      composed: true,
      detail:   this._buildEventDetail()
    }));
  }

  _buildEventDetail() {
    // Builds the event detail object in the correct shape for each mode.
    if (this.type === 'single') {
      return { value: this._value };
    }
    return { lower: this._lower, upper: this._upper };
  }

  // ── Utilities ──────────────────────────────────────────────────────────

  _escape(str) {
    // HTML-escape a string before inserting into innerHTML to prevent XSS.
    return String(str)
      .replace(/&/g,  '&amp;')
      .replace(/</g,  '&lt;')
      .replace(/>/g,  '&gt;')
      .replace(/"/g,  '&quot;');
  }

  _escapeAttr(str) {
    // Escape for use in HTML attribute values (only needs double-quote escape).
    return String(str).replace(/"/g, '&quot;');
  }
}

// ─── Register custom element ────────────────────────────────────────────────
customElements.define('ads-range-slider', AdsRangeSlider);
