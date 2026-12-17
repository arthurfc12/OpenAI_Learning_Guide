/**
 * ADS Toggle — <ads-toggle>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 * Light DOM Custom Element (no shadow root). Uses this.innerHTML so the hidden
 * <input type="checkbox"> lives in the real DOM and participates in native form
 * submission without ElementInternals.
 *
 * Attributes (all reflected via observedAttributes → _render):
 *   palette         'brand' | 'neutral' | 'inverse'   default: 'brand'
 *   size            'md' | 'sm'                        default: 'md'
 *   label           string                             default: 'Toggle'
 *   label-position  'stacked' | 'inline'              default: 'stacked'
 *   checked         boolean presence attribute         default: absent (unchecked)
 *   disabled        boolean presence attribute         default: absent (enabled)
 *   hide-icon       boolean presence attribute         default: absent (icon visible)
 *
 * Public API:
 *   element.checked  — read: returns live input.checked (not the attribute).
 *                      write: sets input.checked and fires ads-change.
 *
 * Events:
 *   ads-change — CustomEvent({ bubbles: true, composed: true, detail: { checked: boolean } })
 *   Fired when the user clicks the track. The native input's change event also fires.
 *
 * CSS:
 *   Component styles (.tg-*) are injected into document.head on first element
 *   connection (once per document). Token values from spec-tokens.css cascade
 *   into light DOM automatically because the component has no shadow boundary.
 *
 * Usage:
 *   <ads-toggle label="Enable notifications"></ads-toggle>
 *   <ads-toggle label="Dark mode" label-position="inline" checked></ads-toggle>
 *   <ads-toggle label="Sync data" palette="neutral" size="sm" disabled></ads-toggle>
 *
 * Dependencies:
 *   spec-tokens.css must be loaded before this script for tokens to resolve.
 *
 * Source: Components/ads-spec-toggle.js
 * Author: UX Studio — Accenture
 */

// ─────────────────────────────────────────────────────────────────────────────
// Component CSS — injected into document.head on first use
// Token dimensions are px lengths in spec-tokens.css; they are used directly.
// ─────────────────────────────────────────────────────────────────────────────

const ADS_TOGGLE_CSS = `
  /* ── Wrapper ──────────────────────────────────────────────────────────────
     Outer flex container. position:relative contains the abs-positioned input. */
  .tg-wrap {
    display: inline-flex;
    position: relative;
  }
  .tg-wrap--stacked {
    flex-direction: column;
    gap: 8px;
    align-items: flex-start;
  }
  .tg-wrap--inline {
    flex-direction: row;
    gap: 12px;
    align-items: center;
  }

  /* ── Track — the <label> styled as the pill ───────────────────────────────
     border-width token is a px length — used directly.
     overflow:hidden clips the knob at the pill edges during transition. */
  .tg-track {
    border-radius: var(--form-toggle-corners, 999px);
    border-style: solid;
    border-width: var(--form-toggle-border-width, 2px);
    overflow: hidden;
    display: inline-block;
    position: relative;
    cursor: pointer;
    box-sizing: border-box;
    flex-shrink: 0;
    transition:
      background-color calc(var(--motion-medium-duration, 300) * 1ms) cubic-bezier(0.85, 0, 0, 1),
      border-color     calc(var(--motion-medium-duration, 300) * 1ms) cubic-bezier(0.85, 0, 0, 1);
  }

  /* MD size */
  .tg-track--md {
    width:  var(--form-toggle-width-md, 80px);
    height: var(--form-toggle-height-md, 40px);
  }
  /* SM size */
  .tg-track--sm {
    width:  var(--form-toggle-width-sm, 56px);
    height: var(--form-toggle-height-sm, 24px);
  }

  /* ── Knob — ::after pseudo-element on the track ───────────────────────────
     Animation uses translateX() rather than left→right because CSS cannot
     interpolate left→auto. Base position is always left:6px; selected state
     adds translateX(--tg-knob-travel) to slide the knob to the right end.
     box-shadow added in selected-state rules below. */
  .tg-track::after {
    content: '';
    position: absolute;
    top: 50%;
    left: 6px;
    border-radius: 999px;
    /* translateX(0) in rested; translateX(--tg-knob-travel) when checked */
    transform: translateY(-50%) translateX(0);
    transition:
      transform        calc(var(--motion-medium-duration, 300) * 1ms) cubic-bezier(0.85, 0, 0, 1),
      background-color calc(var(--motion-medium-duration, 300) * 1ms) cubic-bezier(0.85, 0, 0, 1),
      box-shadow       calc(var(--motion-medium-duration, 300) * 1ms) cubic-bezier(0.85, 0, 0, 1);
  }
  .tg-track--md::after {
    width:  var(--form-toggle-knob-width-md, 24px);
    height: var(--form-toggle-knob-height-md, 24px);
  }
  .tg-track--sm::after {
    width:  var(--form-toggle-knob-width-sm, 12px);
    height: var(--form-toggle-knob-height-sm, 12px);
  }

  /* Travel distance = trackWidth - 2×border - 2×6px gap - knobWidth
     MD: (80 - 4 - 12 - 24) × 1px = 40px
     SM: (56 - 4 - 12 - 12) × 1px = 28px */
  .tg-track--md {
    --tg-knob-travel: calc(
      (var(--form-toggle-width-md, 80px)
        - 2 * var(--form-toggle-border-width, 2px)
        - 12
        - var(--form-toggle-knob-width-md, 24px))
    );
  }
  .tg-track--sm {
    --tg-knob-travel: calc(
      (var(--form-toggle-width-sm, 56px)
        - 2 * var(--form-toggle-border-width, 2px)
        - 12
        - var(--form-toggle-knob-width-sm, 12px))
    );
  }

  /* ── Animated checkmark SVG icon ──────────────────────────────────────────
     Inline SVG inside the track label, positioned over the left side.
     Draws in via stroke-dashoffset animation — same technique as ads-checkbox.
     overflow:visible lets the full stroke render; track overflow:hidden clips it. */
  .tg-icon {
    position: absolute;
    top: 50%;
    left: 6px;
    transform: translateY(-50%);
    pointer-events: none;
    overflow: visible;
  }
  .tg-track--md .tg-icon {
    width:  var(--form-toggle-icon-width-md, 24px);
    height: var(--form-toggle-icon-height-md, 24px);
  }
  .tg-track--sm .tg-icon {
    width:  var(--form-toggle-icon-width-sm, 16px);
    height: var(--form-toggle-icon-height-sm, 16px);
  }

  /* hide-icon variant: checkmark never shown */
  .tg-track--hide-icon .tg-icon { display: none; }

  /* Resting state — stroke hidden, path fully offset (invisible).
     dasharray 24 matches the polyline path length (4,13 9,18 20,7). */
  .tg-check-path {
    stroke: transparent;
    stroke-dasharray: 24;
    stroke-dashoffset: 24;
  }

  /* ADS medium-motion draw: stroke-dashoffset 24 → 0 */
  @keyframes tg-check-draw {
    from { stroke-dashoffset: 24; }
    to   { stroke-dashoffset: 0;  }
  }

  /* ── Brand palette ────────────────────────────────────────────────────────
     Rested / hover / selected / selected+hover / disabled */

  .tg-track--brand {
    background-color: var(--form-toggle-background-brand-rested, #F1F1EF);
    border-color:     var(--form-toggle-border-brand-rested, #CFCFCF);
  }
  .tg-track--brand::after {
    background-color: var(--form-toggle-knob-background-brand-rested, #555555);
  }

  .tg-wrap:not(.tg-wrap--disabled):hover .tg-track--brand {
    background-color: var(--form-toggle-background-brand-hover, #F1F1EF);
    border-color:     var(--form-toggle-border-brand-hover, #A100FF);
  }

  .tg-input:checked + .tg-track--brand {
    background-color: var(--form-toggle-background-brand-selected, #A100FF);
    border-color: transparent;
  }
  .tg-input:checked + .tg-track--brand::after {
    transform: translateY(-50%) translateX(var(--tg-knob-travel));
    background-color: var(--form-toggle-knob-background-brand-selected, white);
    box-shadow: 0px 1px 2px 0px rgba(0,0,0,0.3), 0px 1px 3px 0px rgba(0,0,0,0.3);
  }
  .tg-input:checked + .tg-track--brand .tg-check-path {
    stroke: var(--form-toggle-icon-color-brand-selected, white);
    animation: tg-check-draw calc(var(--motion-medium-duration, 300) * 1ms) cubic-bezier(0.85, 0, 0, 1) forwards;
  }

  .tg-wrap:not(.tg-wrap--disabled):hover .tg-input:checked + .tg-track--brand,
  .tg-wrap:not(.tg-wrap--disabled) .tg-input:checked:hover + .tg-track--brand {
    background-color: var(--form-toggle-background-brand-selected-hover, #7500C0);
    border-color: transparent;
  }

  .tg-wrap--disabled .tg-track--brand {
    background-color: var(--form-toggle-background-brand-inactive, #F1F1EF);
    border-color:     var(--form-toggle-border-brand-inactive, #CFCFCF);
    opacity: 0.5;
    cursor: not-allowed;
  }
  .tg-wrap--disabled .tg-track--brand::after {
    background-color: var(--form-toggle-knob-background-brand-inactive, #808080);
  }

  /* ── Neutral palette ──────────────────────────────────────────────────────
     Dark-grey track in selected state. */

  .tg-track--neutral {
    background-color: var(--form-toggle-background-neutral-rested, #F1F1EF);
    border-color:     var(--form-toggle-border-neutral-rested, #CFCFCF);
  }
  .tg-track--neutral::after {
    background-color: var(--form-toggle-knob-background-neutral-rested, #555555);
  }

  .tg-wrap:not(.tg-wrap--disabled):hover .tg-track--neutral {
    background-color: var(--form-toggle-background-neutral-hover, #F1F1EF);
    border-color:     var(--form-toggle-border-neutral-hover, #555555);
  }

  .tg-input:checked + .tg-track--neutral {
    background-color: var(--form-toggle-background-neutral-selected, #202020);
    border-color: transparent;
  }
  .tg-input:checked + .tg-track--neutral::after {
    transform: translateY(-50%) translateX(var(--tg-knob-travel));
    background-color: var(--form-toggle-knob-background-neutral-selected, white);
    box-shadow: 0px 1px 2px 0px rgba(0,0,0,0.3), 0px 1px 3px 0px rgba(0,0,0,0.3);
  }
  .tg-input:checked + .tg-track--neutral .tg-check-path {
    stroke: var(--form-toggle-icon-color-neutral-selected, white);
    animation: tg-check-draw calc(var(--motion-medium-duration, 300) * 1ms) cubic-bezier(0.85, 0, 0, 1) forwards;
  }

  .tg-wrap:not(.tg-wrap--disabled):hover .tg-input:checked + .tg-track--neutral,
  .tg-wrap:not(.tg-wrap--disabled) .tg-input:checked:hover + .tg-track--neutral {
    background-color: var(--form-toggle-background-neutral-selected-hover, #555555);
  }

  .tg-wrap--disabled .tg-track--neutral {
    background-color: var(--form-toggle-background-neutral-inactive, #F1F1EF);
    border-color:     var(--form-toggle-border-neutral-inactive, #CFCFCF);
    opacity: 0.5;
    cursor: not-allowed;
  }
  .tg-wrap--disabled .tg-track--neutral::after {
    background-color: var(--form-toggle-knob-background-neutral-inactive, #808080);
  }

  /* ── Inverse palette ──────────────────────────────────────────────────────
     For use on dark/inverse surfaces. White track border, transparent fill. */

  .tg-track--inverse {
    background-color: transparent;
    border-color:     var(--form-toggle-border-inverse-rested, white);
  }
  .tg-track--inverse::after {
    background-color: var(--form-toggle-knob-background-inverse-rested, white);
  }

  .tg-wrap:not(.tg-wrap--disabled):hover .tg-track--inverse {
    background-color: transparent;
    border-color: white;
  }

  .tg-input:checked + .tg-track--inverse {
    background-color: transparent;
    border-color: var(--form-toggle-border-inverse-selected, white);
  }
  .tg-input:checked + .tg-track--inverse::after {
    transform: translateY(-50%) translateX(var(--tg-knob-travel));
    background-color: white;
    box-shadow: 0px 1px 2px 0px rgba(0,0,0,0.3), 0px 1px 3px 0px rgba(0,0,0,0.3);
  }
  .tg-input:checked + .tg-track--inverse .tg-check-path {
    stroke: var(--form-toggle-icon-color-inverse-selected, white);
    animation: tg-check-draw calc(var(--motion-medium-duration, 300) * 1ms) cubic-bezier(0.85, 0, 0, 1) forwards;
  }

  .tg-wrap--disabled .tg-track--inverse {
    background-color: var(--form-toggle-background-inverse-inactive, #F1F1EF);
    border-color:     var(--form-toggle-border-inverse-inactive, #CFCFCF);
    opacity: 0.5;
    cursor: not-allowed;
  }

  /* ── Focus ring ───────────────────────────────────────────────────────────
     ADS double-ring pattern appears on the track when the hidden input
     receives :focus-visible (keyboard navigation only). */
  .tg-input:focus-visible + .tg-track {
    outline: none;
    box-shadow:
      var(--focusblock-glow, 0 0 1px 2px rgba(161, 0, 255, 0.25)),
      0 0 0 var(--focusblock-outline-inner-border, 2px)
        var(--focusblock-outline-inner-color, white),
      0 0 0 calc((var(--focusblock-outline-inner-border, 2px) + var(--focusblock-outline-outer-spread, 4px)))
        var(--focusblock-outline-outer-color-brand, #A100FF);
  }

  /* ── Label text ───────────────────────────────────────────────────────────
     Rendered as <span class="tg-label-text"> above (stacked) or beside (inline)
     the track. Uses form-label token stack. */
  .tg-label-text {
    font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
    font-weight: 600;
    font-size: calc(var(--form-label-text-md-font-size, 16) * 1px);
    line-height: 20px;
    color: var(--form-label-text-color-primary, black);
  }
  .tg-label-text--inverse { color: var(--form-label-text-color-inverse, white); }
  .tg-wrap--disabled .tg-label-text { opacity: 0.5; }

  /* ── Hidden input ─────────────────────────────────────────────────────────
     Removed from layout flow; kept in the a11y tree and focusable. */
  .tg-input {
    position: absolute;
    opacity: 0;
    width: 0;
    height: 0;
    margin: 0;
  }
`;

// ─────────────────────────────────────────────────────────────────────────────
// Style injection — once per document on first element connection
// ─────────────────────────────────────────────────────────────────────────────

function _injectToggleStyles() {
  if (document.getElementById('ads-toggle-styles')) return;
  const style = document.createElement('style');
  style.id = 'ads-toggle-styles';
  style.textContent = ADS_TOGGLE_CSS;
  document.head.appendChild(style);
}

// ─────────────────────────────────────────────────────────────────────────────
// Auto-incrementing counter — generates stable per-instance UIDs
// Each instance gets a unique ID to pair its hidden <input> with its <label>.
// ─────────────────────────────────────────────────────────────────────────────

let _counter = 0;

// ─────────────────────────────────────────────────────────────────────────────
// AdsToggle — Custom Element class
// ─────────────────────────────────────────────────────────────────────────────

class AdsToggle extends HTMLElement {

  static get observedAttributes() {
    return ['palette', 'size', 'label', 'label-position', 'checked', 'disabled', 'hide-icon'];
  }

  connectedCallback() {
    // Inject component CSS into document.head on first use.
    _injectToggleStyles();

    // Assign a stable UID on first connection — preserved across re-renders.
    // The UID pairs the hidden <input id=uid> with its <label for=uid>.
    if (!this._uid) this._uid = 'tg-input-' + (++_counter);

    this._render();
  }

  attributeChangedCallback() {
    if (this.isConnected) this._render();
  }

  // ── Public checked getter/setter ──────────────────────────────────────────
  // Reads live input.checked (not the attribute), allowing external consumers
  // to read state after user interaction without querying the DOM themselves.

  get checked() {
    const input = this.querySelector('.tg-input');
    return input ? input.checked : this.hasAttribute('checked');
  }

  set checked(value) {
    const input = this.querySelector('.tg-input');
    if (!input) return;
    input.checked = Boolean(value);
    this.dispatchEvent(new CustomEvent('ads-change', {
      bubbles: true,
      composed: true,
      detail: { checked: input.checked }
    }));
  }

  // ── _render ───────────────────────────────────────────────────────────────
  // Rebuilds innerHTML from current attribute values.
  // Snapshots live input.checked before wiping so user-toggled state survives
  // attribute-triggered re-renders (e.g. a label or palette change after interaction).

  _render() {
    const palette   = this.getAttribute('palette')        || 'brand';
    const size      = this.getAttribute('size')           || 'md';
    const label     = this.getAttribute('label')          || 'Toggle';
    const labelPos  = this.getAttribute('label-position') || 'stacked';
    const isChecked  = this.hasAttribute('checked');
    const isDisabled = this.hasAttribute('disabled');
    const hideIcon   = this.hasAttribute('hide-icon');

    // Snapshot live state before wiping innerHTML.
    // Restores user-toggled state after non-checked attribute changes.
    const liveInput   = this.querySelector('.tg-input');
    const liveChecked = liveInput ? liveInput.checked : null;

    const uid      = this._uid;
    const isInline = (labelPos === 'inline');
    const isInverse = (palette === 'inverse');

    const wrapCls  = ['tg-wrap', 'tg-wrap--' + labelPos, isDisabled ? 'tg-wrap--disabled' : '']
                       .filter(Boolean).join(' ');
    const labelCls = 'tg-label-text' + (isInverse ? ' tg-label-text--inverse' : '');
    const trackCls = ['tg-track', 'tg-track--' + size, 'tg-track--' + palette,
                       hideIcon ? 'tg-track--hide-icon' : '']
                       .filter(Boolean).join(' ');

    const safeLabel = this._esc(label);

    const labelSpan = `<span class="${labelCls}">${safeLabel}</span>`;

    // Hidden checkbox — abs-positioned so it's off layout but in the a11y tree.
    // role="switch" maps on/off semantics correctly (ARIA 1.2 — switch role).
    const inputEl = `<input
      type="checkbox"
      class="tg-input"
      id="${uid}"
      role="switch"
      aria-label="${safeLabel}"
      ${isChecked  ? 'checked'  : ''}
      ${isDisabled ? 'disabled' : ''}
    >`;

    // The <label for=uid> IS the visible track — clicking it toggles the input natively.
    // SVG checkmark draws in via stroke-dashoffset when checked.
    const trackEl = `<label class="${trackCls}" for="${uid}" aria-hidden="true" tabindex="-1">
      <svg class="tg-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
        <polyline
          points="4,13 9,18 20,7"
          class="tg-check-path"
          stroke-width="2.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </label>`;

    // DOM order differs by layout:
    //   stacked: label-span (above) → input → track
    //   inline:  input → track → label-span (right)
    const inner = isInline
      ? inputEl + trackEl + labelSpan
      : labelSpan + inputEl + trackEl;

    this.innerHTML = `<div class="${wrapCls}">${inner}</div>`;

    // Restore live state if user had toggled since last render.
    const newInput = this.querySelector('.tg-input');
    if (newInput && liveChecked !== null && liveChecked !== isChecked) {
      newInput.checked = liveChecked;
    }

    // Wire change event after each re-render (re-binds because innerHTML replaced the node).
    if (newInput) {
      newInput.addEventListener('change', () => {
        this.dispatchEvent(new CustomEvent('ads-change', {
          bubbles: true,
          composed: true,
          detail: { checked: newInput.checked }
        }));
      });
    }
  }

  // HTML-escape — prevents XSS when label attribute contains special characters.
  _esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}

// Guard against double-registration (e.g. if toggle.html inline script ran first).
if (!customElements.get('ads-toggle')) {
  customElements.define('ads-toggle', AdsToggle);
}
