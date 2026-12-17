/**
 * ADS Content Switcher — <ads-content-switcher>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * A segmented control that lets the user switch between two or more related
 * content views. Only one option is active at a time. No panel management —
 * the switcher signals a change via an event; the page owns the content.
 *
 * This file registers TWO custom elements:
 *   <ads-content-switcher>  — the container/group
 *   <ads-cs-option>         — individual option; a marker element in light DOM
 *
 * ── <ads-cs-option> attributes ───────────────────────────────────────────────
 *   value     {string}   Machine-readable selection value (required)
 *   label     {string}   Display label for text variant / tooltip for icon variant
 *   selected  {boolean}  Present = initially selected; maintained by the parent
 *   disabled  {boolean}  Present = option is non-interactive
 *
 * ── <ads-content-switcher> attributes ────────────────────────────────────────
 *   variant   {string}   "text" | "icon"   Default: "text"
 *             "text" — each option shows its label text
 *             "icon" — each option shows an icon SVG + tooltip on hover
 *                      Icon is supplied by slotting <svg slot="icon"> inside
 *                      the <ads-cs-option>. ads-spec-tooltip.js must be loaded first.
 *
 *   size      {string}   "sm" | "md" | "lg"   Default: "md"
 *             The whole switcher (track) matches the Button height; items
 *             are inset by the track padding + border (4 + 1 = 5px a side):
 *             sm = 32px track (--button-general-height-sm) / 22px items / icon 16px (XS)
 *             md = 40px track (--button-general-height-md) / 30px items / icon 20px (SM)
 *             lg = 52px track (--button-general-height-lg) / 42px items / icon 24px (MD)
 *             Matches the Figma Content Switcher (Content › Content Switcher).
 *
 *   inverse   {boolean}  Present = inverse style for dark/brand/gradient surfaces.
 *             Track: transparent bg + transparent border.
 *             Indicator: purple fill (--color-brand-core-400); the default style
 *             is black in light mode and purple in dark mode (ADR-010),
 *             no shadow. Selected text: white (--global-text-body-color-inverse).
 *             Unselected labels: white (--global-text-body-color-inverse).
 *
 * ── Events ───────────────────────────────────────────────────────────────────
 *   ads-content-switcher-change  { bubbles: true, composed: true }
 *     detail: { value: string, index: number, label: string }
 *     Fires whenever the user changes the selected option (click or arrow keys).
 *     Not fired when page script sets `selected` on an option directly.
 *
 * ── Motion ───────────────────────────────────────────────────────────────────
 *   The purple .cs-indicator slides from the old item to the new one on
 *   selection — same model as the Tab accent: transform: translate() +
 *   width/height, but on the ADS Medium motion tier (--duration-moderate,
 *   300ms, with --easing-moderate). Selection
 *   changes update the buttons in place (no shadow-DOM rebuild), so the
 *   transition is never cut short. First render snaps without animating;
 *   prefers-reduced-motion makes the slide instant.
 *
 * ── CSS Parts ─────────────────────────────────────────────────────────────────
 *   track           The outer .cs-track container div
 *   option-{value}  Each individual button (one per ads-cs-option)
 *
 * ── Shadow DOM structure (text variant, 3 options) ───────────────────────────
 *   <div class="cs-track" role="group" aria-label="Content switcher" part="track">
 *     <!-- Sliding indicator — absolutely positioned; animates to selected button -->
 *     <div class="cs-indicator" aria-hidden="true"></div>
 *     <button class="cs-btn cs-btn--md cs-btn--selected" role="tab"
 *             aria-selected="true" data-value="table" part="option-table">
 *       <span class="cs-label">Table</span>
 *     </button>
 *     <button class="cs-btn cs-btn--md" role="tab" aria-selected="false"
 *             data-value="list" part="option-list">
 *       <span class="cs-label">List</span>
 *     </button>
 *   </div>
 *
 * ── Shadow DOM structure (icon variant, one option) ──────────────────────────
 *   <ads-tooltip tooltip-text="Table view" placement="top">
 *     <button slot="anchor" class="cs-btn cs-btn--icon cs-btn--md cs-btn--selected"
 *             role="tab" aria-selected="true" data-value="table"
 *             part="option-table">
 *       <svg>...</svg>  <!-- cloned from light DOM <ads-cs-option> child -->
 *     </button>
 *   </ads-tooltip>
 *
 * ── Load order ───────────────────────────────────────────────────────────────
 *   <script src="ads-spec-tooltip.js"></script>        <!-- required for icon variant -->
 *   <script src="ads-spec-content-switcher.js"></script>
 *
 * ── Usage — text variant ─────────────────────────────────────────────────────
 *   <ads-content-switcher size="md">
 *     <ads-cs-option value="table"   label="Table"   selected></ads-cs-option>
 *     <ads-cs-option value="list"    label="List"></ads-cs-option>
 *     <ads-cs-option value="gallery" label="Gallery"></ads-cs-option>
 *   </ads-content-switcher>
 *
 * ── Usage — icon variant ─────────────────────────────────────────────────────
 *   <ads-content-switcher variant="icon" size="md">
 *     <ads-cs-option value="table" label="Table view" selected>
 *       <svg slot="icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
 *         <path d="..."/>
 *       </svg>
 *     </ads-cs-option>
 *   </ads-content-switcher>
 *
 * ── Dark mode ────────────────────────────────────────────────────────────────
 *   Add data-theme="dark" to any ancestor element.
 */

// ─── AdscsOption — marker element ─────────────────────────────────────────────
// Has no shadow DOM. Acts as a structured data carrier in light DOM so the
// parent <ads-content-switcher> can read label, value, selected, disabled,
// and the icon slot child via querySelectorAll + querySelector.

/* ── Theme resolution ───────────────────────────────────────────────────────
   Shared snippet — identical in every component that styles itself per theme.
   :host-context([data-theme="dark"]) matches ANY dark ancestor, so a light area
   inside a dark page (a demo pinned to Light on a dark hub) would still get dark
   styling. Instead each component sets data-ads-theme="light|dark" on itself from
   its nearest data-theme — itself, then its ancestors (through shadow roots), then
   <html> — and styles :host([data-ads-theme="dark"]). One observer keeps every
   watching component current when any data-theme changes. */
if (!window.adsTheme) {
  const watched = new Set();
  const resolve = (el) => {
    for (let n = el; n; ) {
      if (n.nodeType === 1 && n.hasAttribute('data-theme')) return n.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const root = n.parentElement ? null : n.getRootNode();
      n = n.parentElement || (root && root.host) || null;
    }
    return 'light';
  };
  const apply = (el) => { const t = resolve(el); if (el.getAttribute('data-ads-theme') !== t) el.setAttribute('data-ads-theme', t); };
  let queued = false;
  new MutationObserver(() => {
    if (queued) return;
    queued = true;
    queueMicrotask(() => { queued = false; watched.forEach(apply); });
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'], subtree: true });
  window.adsTheme = {
    resolve,
    watch(el)   { watched.add(el); apply(el); },
    unwatch(el) { watched.delete(el); },
  };
}


(function () {
  if (customElements.get('ads-cs-option')) return;

  class AdscsOption extends HTMLElement {
    // No shadow DOM — this element is purely a light-DOM data carrier.
    // display:none keeps it invisible; the parent renders it into shadow DOM.
    connectedCallback() {
      this.style.display = 'none';
    }
  }

  customElements.define('ads-cs-option', AdscsOption);
})();


// ─── AdsContentSwitcher — the container component ─────────────────────────────

(function () {
  if (customElements.get('ads-content-switcher')) return;

  class AdsContentSwitcher extends HTMLElement {

    // ── Observed attributes ────────────────────────────────────────────────

    static get observedAttributes() {
      return ['variant', 'size', 'inverse'];
    }

    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
      // Bound handlers stored for cleanup
      this._mo = null;
    }

    // ── Attribute accessors ────────────────────────────────────────────────

    get variant() {
      var v = this.getAttribute('variant');
      return v === 'icon' ? 'icon' : 'text';
    }

    get size() {
      var v = this.getAttribute('size');
      return ['sm', 'md', 'lg'].includes(v) ? v : 'md';
    }

    /** @returns {boolean} True when the inverse style is applied. */
    get inverse() {
      return this.hasAttribute('inverse');
    }

    // ── Value property — returns the currently selected option's value ─────

    get value() {
      var sel = this.querySelector('ads-cs-option[selected]');
      return sel ? sel.getAttribute('value') : null;
    }

    // ── Lifecycle ──────────────────────────────────────────────────────────

    connectedCallback() {
      if (window.adsTheme) window.adsTheme.watch(this);
      this._render();
      this._hookMutationObserver();
      this._hookResizeObserver();
    }

    disconnectedCallback() {
      if (window.adsTheme) window.adsTheme.unwatch(this);
      if (this._mo) {
        this._mo.disconnect();
        this._mo = null;
      }
      if (this._ro) {
        this._ro.disconnect();
        this._ro = null;
      }
    }

    // ── ResizeObserver — re-measure the indicator when the switcher's size
    // changes. A switcher that renders while hidden (an inactive tab panel,
    // a closed drawer or modal) measures 0×0, so the purple shape would stay
    // invisible when it's shown; fonts loading or the container resizing
    // also move the options. Snaps (no slide) — it isn't a selection change.
    _hookResizeObserver() {
      if (this._ro || typeof ResizeObserver === 'undefined') return;
      var self = this;
      this._ro = new ResizeObserver(function () { self._positionIndicator(false); });
      this._ro.observe(this);
    }

    attributeChangedCallback(name, old, val) {
      if (this.isConnected && old !== val) this._render();
    }

    // ── MutationObserver — re-render when children or their attributes change

    _hookMutationObserver() {
      if (this._mo) this._mo.disconnect();

      this._mo = new MutationObserver((mutations) => {
        // Re-render if ads-cs-option children are added/removed or their
        // label/value/disabled attributes change — those alter the markup.
        var needsRender = mutations.some(function (m) {
          if (m.type === 'childList') return true;
          if (m.type === 'attributes' && m.target.tagName === 'ADS-CS-OPTION' &&
              m.attributeName !== 'selected') return true;
          return false;
        });
        if (needsRender) { this._render(); return; }

        // A change to `selected` alone (e.g. set from page script) updates the
        // existing buttons in place, so the indicator slides instead of snapping.
        // A full re-render would rebuild the indicator and lose the animation.
        var selectionChanged = mutations.some(function (m) {
          return m.type === 'attributes' && m.attributeName === 'selected';
        });
        if (selectionChanged) this._syncSelectionFromOptions();
      });

      this._mo.observe(this, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['label', 'value', 'selected', 'disabled']
      });
    }

    // ── Main render ────────────────────────────────────────────────────────

    _render() {
      // Read options from light DOM before overwriting shadow DOM
      var options = Array.from(this.querySelectorAll('ads-cs-option'));

      // If no option is marked selected, auto-select the first enabled one
      var hasSelected = options.some(function (o) { return o.hasAttribute('selected'); });
      if (!hasSelected && options.length > 0) {
        var first = options.find(function (o) { return !o.hasAttribute('disabled'); });
        if (first) first.setAttribute('selected', '');
      }

      this.shadowRoot.innerHTML = '<style>' + this._css() + '</style>' + this._html(options);
      this._wireEvents(options);
      // Defer indicator positioning until the browser has laid out the new shadow DOM
      var self = this;
      requestAnimationFrame(function () { self._positionIndicator(false); });
    }

    // ── In-place selection sync ────────────────────────────────────────────
    // Mirrors the light-DOM `selected` attribute onto the shadow buttons and
    // slides the indicator. Used when selection changes from outside the
    // component (programmatic setAttribute) — no event is dispatched, since
    // the page made the change itself.

    _syncSelectionFromOptions() {
      var selectedOption = this.querySelector('ads-cs-option[selected]');
      var selectedValue  = selectedOption ? selectedOption.getAttribute('value') : null;
      this.shadowRoot.querySelectorAll('.cs-btn').forEach(function (btn) {
        var isNowSelected = btn.dataset.value === selectedValue;
        btn.classList.toggle('cs-btn--selected', isNowSelected);
        btn.setAttribute('aria-selected', isNowSelected ? 'true' : 'false');
      });
      this._positionIndicator(true);
    }

    // ── HTML generation ────────────────────────────────────────────────────

    _html(options) {
      var isIcon = this.variant === 'icon';
      var size   = this.size;

      var buttons = options.map(function (option) {
        var value    = option.getAttribute('value') || '';
        var label    = option.getAttribute('label') || value;
        var selected = option.hasAttribute('selected');
        var disabled = option.hasAttribute('disabled');

        var classes = [
          'cs-btn',
          'cs-btn--' + size,
          isIcon    ? 'cs-btn--icon' : '',
          selected  ? 'cs-btn--selected'  : '',
          disabled  ? 'cs-btn--disabled'  : ''
        ].filter(Boolean).join(' ');

        var safeLabel = label
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;');

        var safeValue = value
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;');

        // Inner content: text label span or cloned icon SVG
        var innerContent = '';
        if (isIcon) {
          // Clone the icon SVG from the light DOM ads-cs-option child
          var iconEl = option.querySelector('[slot="icon"]');
          if (iconEl) {
            var cloned = iconEl.cloneNode(true);
            cloned.removeAttribute('slot'); // remove the slot attr from clone
            // Ensure fill=currentColor so it inherits button color
            if (!cloned.hasAttribute('fill')) cloned.setAttribute('fill', 'currentColor');
            cloned.setAttribute('aria-hidden', 'true');
            innerContent = cloned.outerHTML;
          }
        } else {
          innerContent = '<span class="cs-label">' + safeLabel + '</span>';
        }

        var btn = (
          '<button' +
          ' class="' + classes + '"' +
          (isIcon ? ' slot="anchor"' : '') +
          ' type="button"' +
          ' role="tab"' +
          ' aria-selected="' + (selected ? 'true' : 'false') + '"' +
          ' data-value="' + safeValue + '"' +
          ' data-label="' + safeLabel + '"' +
          ' part="option-' + safeValue + '"' +
          (disabled ? ' disabled aria-disabled="true"' : '') +
          '>' +
          innerContent +
          '</button>'
        );

        // Wrap in ads-tooltip for icon variant
        // ads-tooltip handles cursor-follow, show/hide, and theming automatically.
        if (isIcon) {
          return (
            '<ads-tooltip tooltip-text="' + safeLabel + '" placement="top">' +
            btn +
            '</ads-tooltip>'
          );
        }

        return btn;
      }.bind(this));

      return (
        '<div class="cs-track" role="group" aria-label="Content switcher" part="track">' +
        // The indicator slides behind buttons to show which option is selected.
        // Its position/size are driven by JS via offsetLeft/offsetWidth measurement.
        '<div class="cs-indicator" aria-hidden="true"></div>' +
        buttons.join('') +
        '</div>'
      );
    }

    // ── Event wiring ───────────────────────────────────────────────────────

    _wireEvents(options) {
      var self = this;
      var track = this.shadowRoot.querySelector('.cs-track');
      if (!track) return;

      // Collect all buttons (not disabled) for keyboard navigation
      var btns = Array.from(this.shadowRoot.querySelectorAll('.cs-btn:not(.cs-btn--disabled)'));

      // Click: select the option
      track.addEventListener('click', function (e) {
        var btn = e.target.closest('.cs-btn');
        if (!btn || btn.disabled || btn.classList.contains('cs-btn--disabled')) return;
        self._selectValue(btn.dataset.value, btn.dataset.label, btns, options);
      });

      // Keyboard: ←/→ cycle through enabled buttons; Home/End go to ends
      track.addEventListener('keydown', function (e) {
        var focused = self.shadowRoot.activeElement || document.activeElement;
        var idx = btns.indexOf(focused);
        if (idx === -1) return;

        var actions = {
          ArrowRight: function () { return (idx + 1) % btns.length; },
          ArrowLeft:  function () { return (idx - 1 + btns.length) % btns.length; },
          Home:       function () { return 0; },
          End:        function () { return btns.length - 1; }
        };

        if (actions[e.key]) {
          e.preventDefault();
          var nextIdx = actions[e.key]();
          btns[nextIdx].focus();
          self._selectValue(btns[nextIdx].dataset.value, btns[nextIdx].dataset.label, btns, options);
        }
      });
    }

    // ── Indicator positioning ──────────────────────────────────────────────
    // Moves the absolute-positioned .cs-indicator to sit under the selected
    // button. Same motion model as the Tab accent (ads-spec-tab.js): the
    // indicator is pinned at the track's top-left and moved with
    // transform: translate() + width/height, so the slide is GPU-accelerated.
    // animate=false: suppresses the transition (initial render / re-render snap).
    // animate=true:  lets the transition run so the shape slides to the new item.

    _positionIndicator(animate) {
      var indicator   = this.shadowRoot.querySelector('.cs-indicator');
      var selectedBtn = this.shadowRoot.querySelector('.cs-btn--selected');
      var track       = this.shadowRoot.querySelector('.cs-track');
      if (!indicator || !selectedBtn || !track) return;

      // Measure with getBoundingClientRect so the result is correct whatever
      // the button's offsetParent is (icon buttons sit inside <ads-tooltip>).
      // The indicator's left:0/top:0 is the track's padding edge, i.e. inside
      // the border — subtract clientLeft/clientTop (the border widths).
      var trackRect = track.getBoundingClientRect();
      var btnRect   = selectedBtn.getBoundingClientRect();
      var x = btnRect.left - trackRect.left - track.clientLeft;
      var y = btnRect.top  - trackRect.top  - track.clientTop;

      if (!animate) indicator.style.transition = 'none';

      indicator.style.transform = 'translate(' + x + 'px, ' + y + 'px)';
      indicator.style.width     = btnRect.width  + 'px';
      indicator.style.height    = btnRect.height + 'px';

      if (!animate) {
        // Force reflow to commit the snapped position before re-enabling the transition
        void indicator.offsetWidth;
        indicator.style.transition = '';
      }
    }

    // ── Selection logic ────────────────────────────────────────────────────

    _selectValue(value, label, btns, options) {
      // Update light DOM selected attributes
      options.forEach(function (option) {
        var v = option.getAttribute('value');
        if (v === value) {
          option.setAttribute('selected', '');
        } else {
          option.removeAttribute('selected');
        }
      });
      // Drop the mutation records these setAttribute calls just queued — the
      // shadow DOM is updated in place below, and letting the observer react
      // would re-sync a second time for no reason.
      if (this._mo) this._mo.takeRecords();

      // Update shadow DOM button states without full re-render
      btns.forEach(function (btn) {
        var isNowSelected = btn.dataset.value === value;
        btn.classList.toggle('cs-btn--selected', isNowSelected);
        btn.setAttribute('aria-selected', isNowSelected ? 'true' : 'false');
      });

      // Slide the indicator to the newly selected button (Tab accent motion)
      this._positionIndicator(true);

      // Find the index of the newly selected option
      var index = options.findIndex(function (o) { return o.getAttribute('value') === value; });

      // Dispatch the public event
      this.dispatchEvent(new CustomEvent('ads-content-switcher-change', {
        bubbles:  true,
        composed: true,
        detail: { value: value, index: index, label: label || value }
      }));
    }

    // ── CSS ────────────────────────────────────────────────────────────────
    // CRITICAL: no backtick characters inside this string.
    // All token integers must use var(--token, Npx) directly.

    _css() {
      return '\n' +
        // Host — inline so the switcher sits naturally in text flow.
        // All colours and sizes come from the --content-switcher-* component
        // tokens in spec-tokens.css (mirrors the Figma Content Switcher/*
        // variables). The private --_cs-* properties pick the Default or
        // Inverse token set once, so the state rules below are written once.
        // Dark mode needs no colour rules here: the tokens are re-declared in
        // the [data-theme="dark"] block and inherit through the shadow root.
        ':host {\n' +
        '  display: inline-flex;\n' +
        '  vertical-align: middle;\n' +
        '  --_cs-track-bg:     var(--content-switcher-container-background-default);\n' +
        '  --_cs-track-border: var(--content-switcher-container-border-color-default);\n' +
        '  --_cs-bg-rested: var(--content-switcher-item-background-default-rested);\n' +
        '  --_cs-bg-hover: var(--content-switcher-item-background-default-hover);\n' +
        '  --_cs-bg-focus: var(--content-switcher-item-background-default-focus);\n' +
        '  --_cs-bg-selected: var(--content-switcher-item-background-default-selected);\n' +
        '  --_cs-bg-disabled: var(--content-switcher-item-background-default-disabled);\n' +
        '  --_cs-text-rested: var(--content-switcher-item-text-color-default-rested);\n' +
        '  --_cs-text-hover: var(--content-switcher-item-text-color-default-hover);\n' +
        '  --_cs-text-focus: var(--content-switcher-item-text-color-default-focus);\n' +
        '  --_cs-text-selected: var(--content-switcher-item-text-color-default-selected);\n' +
        '  --_cs-text-disabled: var(--content-switcher-item-text-color-default-disabled);\n' +
        '  --_cs-icon-rested: var(--content-switcher-item-icon-color-default-rested);\n' +
        '  --_cs-icon-hover: var(--content-switcher-item-icon-color-default-hover);\n' +
        '  --_cs-icon-focus: var(--content-switcher-item-icon-color-default-focus);\n' +
        '  --_cs-icon-selected: var(--content-switcher-item-icon-color-default-selected);\n' +
        '  --_cs-icon-disabled: var(--content-switcher-item-icon-color-default-disabled);\n' +
        '}\n' +
        // Inverse: swap every --_cs-* property to the inverse token set.
        ':host([inverse]) {\n' +
        '  --_cs-track-bg:     var(--content-switcher-container-background-inverse);\n' +
        '  --_cs-track-border: var(--content-switcher-container-border-color-inverse);\n' +
        '  --_cs-bg-rested: var(--content-switcher-item-background-inverse-rested);\n' +
        '  --_cs-bg-hover: var(--content-switcher-item-background-inverse-hover);\n' +
        '  --_cs-bg-focus: var(--content-switcher-item-background-inverse-focus);\n' +
        '  --_cs-bg-selected: var(--content-switcher-item-background-inverse-selected);\n' +
        '  --_cs-bg-disabled: var(--content-switcher-item-background-inverse-disabled);\n' +
        '  --_cs-text-rested: var(--content-switcher-item-text-color-inverse-rested);\n' +
        '  --_cs-text-hover: var(--content-switcher-item-text-color-inverse-hover);\n' +
        '  --_cs-text-focus: var(--content-switcher-item-text-color-inverse-focus);\n' +
        '  --_cs-text-selected: var(--content-switcher-item-text-color-inverse-selected);\n' +
        '  --_cs-text-disabled: var(--content-switcher-item-text-color-inverse-disabled);\n' +
        '  --_cs-icon-rested: var(--content-switcher-item-icon-color-inverse-rested);\n' +
        '  --_cs-icon-hover: var(--content-switcher-item-icon-color-inverse-hover);\n' +
        '  --_cs-icon-focus: var(--content-switcher-item-icon-color-inverse-focus);\n' +
        '  --_cs-icon-selected: var(--content-switcher-item-icon-color-inverse-selected);\n' +
        '  --_cs-icon-disabled: var(--content-switcher-item-icon-color-inverse-disabled);\n' +
        '}\n' +

        // ── Track container ──────────────────────────────────────────────
        // Background, 1px border and inner padding from the container tokens.
        // position:relative is required for the absolute-positioned indicator.
        '.cs-track {\n' +
        '  position:      relative;\n' +
        '  display:       inline-flex;\n' +
        '  align-items:   stretch;\n' +
        '  gap:           var(--content-switcher-container-gap, 4px);\n' +
        '  background:    var(--_cs-track-bg);\n' +
        '  border:        var(--content-switcher-container-border-width, 1px) solid var(--_cs-track-border);\n' +
        '  border-radius: var(--content-switcher-container-corners, 0px);\n' +
        '  padding:       var(--content-switcher-container-padding, 4px);\n' +
        '  box-sizing:    border-box;\n' +
        '}\n' +

        // ── Sliding selection indicator ───────────────────────────────────
        // Absolutely positioned behind the buttons (z-index:0). JS sets
        // transform/width/height from the selected button's measured layout.
        // Same motion model as the Tab accent, on the ADS Medium motion tier:
        // --duration-moderate (300ms) with --easing-moderate. Fill is the
        // selected item background token: black in light mode, brand core 400
        // in dark mode and in inverse (ADR-010).
        '.cs-indicator {\n' +
        '  position:       absolute;\n' +
        '  top:            0;\n' +
        '  left:           0;\n' +
        '  box-sizing:     border-box;\n' +
        '  z-index:        0;\n' +
        '  pointer-events: none;\n' +
        '  background:     var(--_cs-bg-selected);\n' +
        '  border-radius:  var(--content-switcher-item-corners, 0px);\n' +
        '  box-shadow:     0 1px 2px 0 rgba(0, 0, 0, 0.18);\n' +
        '  border:         var(--content-switcher-container-border-width, 1px) solid transparent;\n' +
        '  transition:\n' +
        '    transform var(--duration-moderate, 300ms) var(--easing-moderate, ease),\n' +
        '    width     var(--duration-moderate, 300ms) var(--easing-moderate, ease),\n' +
        '    height    var(--duration-moderate, 300ms) var(--easing-moderate, ease);\n' +
        '}\n' +
        // The drop shadow has no token: stronger on dark pages, removed in
        // inverse, where it would not read.
        ':host([data-ads-theme="dark"]) .cs-indicator {\n' +
        '  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.4);\n' +
        '}\n' +
        ':host([inverse]) .cs-indicator {\n' +
        '  box-shadow: none;\n' +
        '}\n' +

        // Reduced motion: per ADS motion guidelines the slide becomes instant
        // (matches the Tab component's reduced-motion handling).
        '@media (prefers-reduced-motion: reduce) {\n' +
        '  .cs-indicator, .cs-btn, .cs-btn svg { transition-duration: 0.01ms !important; }\n' +
        '}\n' +

        // ── Base button (Rested) ──────────────────────────────────────────
        // Reset native button styles, then apply switcher appearance.
        // z-index:1 keeps buttons above the absolute-positioned .cs-indicator.
        '.cs-btn {\n' +
        '  position:        relative;\n' +
        '  z-index:         1;\n' +
        '  display:         inline-flex;\n' +
        '  align-items:     center;\n' +
        '  justify-content: center;\n' +
        '  box-sizing:      border-box;\n' +
        '  background:      var(--_cs-bg-rested);\n' +
        '  border:          none;\n' +
        '  border-radius:   var(--content-switcher-item-corners, 0px);\n' +
        '  outline:         none;\n' +
        '  cursor:          pointer;\n' +
        '  white-space:     nowrap;\n' +
        '  font-family:     var(--font-brand, "Graphik", Arial, sans-serif);\n' +
        '  font-weight:     var(--button-general-text-font-weight, 400);\n' +
        '  color:           var(--_cs-text-rested);\n' +
        '  letter-spacing:  var(--button-general-text-letter-spacing, -0.16px);\n' +
        '  transition:      color var(--duration-fast, 150ms) var(--easing-standard, ease);\n' +
        '  -webkit-appearance: none;\n' +
        '  appearance:      none;\n' +
        '}\n' +

        // ── Sizes ─────────────────────────────────────────────────────────
        // Item height tokens = Button height − 2 × (container padding +
        // border), so the whole switcher is exactly Button height
        // (32 / 40 / 52 → items 22 / 30 / 42). Font sizes follow Button.
        '.cs-btn--sm {\n' +
        '  height:      var(--content-switcher-item-height-sm, 22px);\n' +
        '  padding:     0 var(--content-switcher-item-padding-horizontal, 12px);\n' +
        '  font-size:   var(--button-general-text-sm-size, 14px);\n' +
        '  line-height: var(--button-general-text-sm-size, 14px);\n' +
        '}\n' +
        '.cs-btn--md {\n' +
        '  height:      var(--content-switcher-item-height-md, 30px);\n' +
        '  padding:     0 var(--content-switcher-item-padding-horizontal, 12px);\n' +
        '  font-size:   var(--button-general-text-md-size, 16px);\n' +
        '  line-height: var(--button-general-text-md-size, 16px);\n' +
        '}\n' +
        '.cs-btn--lg {\n' +
        '  height:      var(--content-switcher-item-height-lg, 42px);\n' +
        '  padding:     0 var(--content-switcher-item-padding-horizontal, 12px);\n' +
        '  font-size:   var(--button-general-text-lg-size, 18px);\n' +
        '  line-height: var(--button-general-text-lg-size, 18px);\n' +
        '}\n' +
        // Icon variant: square items (width = item height), no padding.
        '.cs-btn--icon.cs-btn--sm {\n' +
        '  width:   var(--content-switcher-item-height-sm, 22px);\n' +
        '  padding: 0;\n' +
        '}\n' +
        '.cs-btn--icon.cs-btn--md {\n' +
        '  width:   var(--content-switcher-item-height-md, 30px);\n' +
        '  padding: 0;\n' +
        '}\n' +
        '.cs-btn--icon.cs-btn--lg {\n' +
        '  width:   var(--content-switcher-item-height-lg, 42px);\n' +
        '  padding: 0;\n' +
        '}\n' +

        // ── Icon SVG ──────────────────────────────────────────────────────
        // Size: one step down, like Button (sm 16 / md 20 / lg 24). Colour:
        // the item icon tokens via color + fill:currentColor on the svg.
        '.cs-btn svg {\n' +
        '  flex-shrink: 0;\n' +
        '  color:       var(--_cs-icon-rested);\n' +
        '  transition:  color var(--duration-fast, 150ms) var(--easing-standard, ease);\n' +
        '}\n' +
        '.cs-btn--sm svg {\n' +
        '  width:  var(--content-switcher-item-icon-width-sm, 16px);\n' +
        '  height: var(--content-switcher-item-icon-height-sm, 16px);\n' +
        '}\n' +
        '.cs-btn--md svg {\n' +
        '  width:  var(--content-switcher-item-icon-width-md, 20px);\n' +
        '  height: var(--content-switcher-item-icon-height-md, 20px);\n' +
        '}\n' +
        '.cs-btn--lg svg {\n' +
        '  width:  var(--content-switcher-item-icon-width-lg, 24px);\n' +
        '  height: var(--content-switcher-item-icon-height-lg, 24px);\n' +
        '}\n' +

        // ── Hover (unselected only) ───────────────────────────────────────
        // A soft white overlay that previews the selected state.
        '.cs-btn:not(.cs-btn--selected):not(.cs-btn--disabled):hover {\n' +
        '  background: var(--_cs-bg-hover);\n' +
        '  color:      var(--_cs-text-hover);\n' +
        '}\n' +
        '.cs-btn:not(.cs-btn--selected):not(.cs-btn--disabled):hover svg {\n' +
        '  color: var(--_cs-icon-hover);\n' +
        '}\n' +

        // ── Selected ──────────────────────────────────────────────────────
        // The .cs-indicator draws the selected fill; the button background
        // stays transparent so the indicator shows through. White label/icon.
        '.cs-btn--selected {\n' +
        '  color: var(--_cs-text-selected);\n' +
        '}\n' +
        '.cs-btn--selected svg {\n' +
        '  color: var(--_cs-icon-selected);\n' +
        '}\n' +

        // ── Disabled ──────────────────────────────────────────────────────
        // Token colours (tertiary text; 40% white in inverse), matching Figma.
        '.cs-btn--disabled, .cs-btn:disabled {\n' +
        '  background:     var(--_cs-bg-disabled);\n' +
        '  color:          var(--_cs-text-disabled);\n' +
        '  cursor:         not-allowed;\n' +
        '  pointer-events: none;\n' +
        '}\n' +
        '.cs-btn--disabled svg, .cs-btn:disabled svg {\n' +
        '  color: var(--_cs-icon-disabled);\n' +
        '}\n' +

        // ── Focus — keeps the rested look; an inset 2px ring signals focus ──
        '.cs-btn:not(.cs-btn--selected):focus-visible {\n' +
        '  background: var(--_cs-bg-focus);\n' +
        '  color:      var(--_cs-text-focus);\n' +
        '}\n' +
        '.cs-btn:not(.cs-btn--selected):focus-visible svg {\n' +
        '  color: var(--_cs-icon-focus);\n' +
        '}\n' +
        '.cs-btn:focus-visible {\n' +
        '  outline:        2px solid var(--global-border-color-focus);\n' +
        '  outline-offset: -2px;\n' +
        '}\n' +

        // ── ads-tooltip host sizing fix (icon variant) ────────────────────
        // ads-tooltip renders as inline by default. display:contents lets it
        // stretch to fill the track height so the button fills the slot.
        'ads-tooltip {\n' +
        '  display: contents;\n' +
        '}\n';
    }
  }

  customElements.define('ads-content-switcher', AdsContentSwitcher);
})();
