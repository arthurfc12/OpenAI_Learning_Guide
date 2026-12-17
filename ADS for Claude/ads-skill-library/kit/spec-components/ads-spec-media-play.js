/**
 * ADS Media Play Button — <ads-media-play>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 * Native Custom Element, shadow DOM.
 *
 * A square play button displayed over video thumbnails to indicate playable
 * media. Follows the ADS Media Play Button spec from the Core Library.
 *
 * The component renders either a <button> (default, fires ads-media-play-click)
 * or an <a> link (when the href attribute is set).
 *
 * ── Sizes ──────────────────────────────────────────────────────────────────
 *   SM   48 × 48 px   (default) — nested media cards, thumbnails in lists
 *   MD   80 × 80 px             — hero video players, full-width feature media
 *
 * ── States ─────────────────────────────────────────────────────────────────
 *   Rested   --color-brand-300  (#A100FF)   Button background at rest
 *   Hover    --color-brand-400  (#7500C0)   Background on hover/focus
 *
 * ── Attributes ─────────────────────────────────────────────────────────────
 *   size    "sm" | "md"   default: "sm"
 *           Visual size of the play button.
 *
 *   label   {string}      default: "Play video"
 *           Accessible name for the button or link. Overridden programmatically
 *           (e.g. to "Pause video") by setting the attribute after activation.
 *
 *   href    {string}      optional
 *           When present, the component renders as an <a> element instead of
 *           <button>. Use for video detail pages or direct-link thumbnails.
 *
 * ── Events ─────────────────────────────────────────────────────────────────
 *   ads-media-play-click   Fired when the button variant is activated (click
 *                          or keyboard Enter/Space). Not fired for the link
 *                          variant — the native anchor handles navigation.
 *                          bubbles: true, composed: true
 *
 * ── Positioning ────────────────────────────────────────────────────────────
 * The component is display:inline-block and does not self-position. Callers
 * are responsible for centering it over a thumbnail:
 *
 *   .thumbnail-wrapper {
 *     position: relative;
 *   }
 *   ads-media-play {
 *     position:  absolute;
 *     top:       50%;
 *     left:      50%;
 *     transform: translate(-50%, -50%);
 *     z-index:   1;
 *   }
 *
 * ── Usage ───────────────────────────────────────────────────────────────────
 *   <!-- Button (default) — caller handles play logic -->
 *   <div class="thumbnail-wrapper">
 *     <img src="thumb.jpg" alt="Video title" />
 *     <ads-media-play id="play-btn"></ads-media-play>
 *   </div>
 *   <script>
 *     document.getElementById('play-btn').addEventListener('ads-media-play-click', () => {
 *       // Start playback
 *     });
 *   </script>
 *
 *   <!-- Link — navigates to video detail page -->
 *   <div class="thumbnail-wrapper">
 *     <img src="thumb.jpg" alt="Video title" />
 *     <ads-media-play href="/watch/abc" size="md" label="Watch presentation"></ads-media-play>
 *   </div>
 *
 *   <!-- Large size for hero video -->
 *   <ads-media-play size="md" label="Play keynote"></ads-media-play>
 */

class AdsMediaPlay extends HTMLElement {

  // ─── Observed attributes ──────────────────────────────────────────────────

  static get observedAttributes() {
    return ['size', 'label', 'href'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._handleClick = this._handleClick.bind(this);
  }

  // ─── Attribute accessors ──────────────────────────────────────────────────

  get size()  { return this.getAttribute('size')  === 'md' ? 'md' : 'sm'; }
  get label() { return this.getAttribute('label') || 'Play video'; }
  get href()  { return this.getAttribute('href')  || ''; }

  // ─── Lifecycle ────────────────────────────────────────────────────────────

  connectedCallback() {
    this._render();
    this._wireListeners();
  }

  disconnectedCallback() {
    const btn = this.shadowRoot.querySelector('.mp');
    if (btn) btn.removeEventListener('click', this._handleClick);
  }

  attributeChangedCallback() {
    if (this.isConnected) {
      this._render();
      this._wireListeners();
    }
  }

  // ─── Event wiring ─────────────────────────────────────────────────────────

  _wireListeners() {
    const el = this.shadowRoot.querySelector('.mp');
    if (!el) return;
    // Only button variant fires the custom event — links navigate natively.
    el.removeEventListener('click', this._handleClick);
    if (!this.href) {
      el.addEventListener('click', this._handleClick);
    }
  }

  _handleClick() {
    this.dispatchEvent(new CustomEvent('ads-media-play-click', {
      bubbles:  true,
      composed: true
    }));
  }

  // ─── Render ───────────────────────────────────────────────────────────────

  _render() {
    const sizeClass = this.size === 'md' ? 'mp--md' : 'mp--sm';
    const label     = this._escape(this.label);
    const isLink    = !!this.href;

    const inner = isLink
      ? `<a class="mp ${sizeClass}" href="${this._escape(this.href)}" aria-label="${label}">${this._icon()}</a>`
      : `<button class="mp ${sizeClass}" type="button" aria-label="${label}">${this._icon()}</button>`;

    this.shadowRoot.innerHTML = `<style>${this._css()}</style>${inner}`;
  }

  // ─── Play icon ────────────────────────────────────────────────────────────
  // Inline SVG — no external asset dependency. Uses the Material/Play triangle
  // (M8 5 L8 19 L19 12 Z) in a 24×24 viewBox, scaled via CSS to 60% of the
  // button size (matching the Figma 20%–60%–20% top/bottom inset layout).

  _icon() {
    return (
      '<svg class="mp__icon" viewBox="0 0 24 24" fill="currentColor"' +
      ' xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
      '<path d="M8 5L8 19L19 12L8 5Z"/>' +
      '</svg>'
    );
  }

  // ─── Styles ───────────────────────────────────────────────────────────────

  _css() {
    return (
      // Host: inline-block so consumers can position it absolutely over thumbnails.
      ':host { display: inline-block; line-height: 0; }\n'

      // Base button / link — resets + ADS tokens
      + '.mp {\n'
      + '  position:        relative;\n'
      + '  display:         flex;\n'
      + '  align-items:     center;\n'
      + '  justify-content: center;\n'
      + '  flex-shrink:     0;\n'
      // Rested: brand-300 (#A100FF). No border-radius — square per Figma spec.
      + '  background:      var(--color-brand-300, #A100FF);\n'
      + '  border:          none;\n'
      + '  border-radius:   0;\n'
      + '  cursor:          pointer;\n'
      + '  padding:         0;\n'
      + '  color:           #FFFFFF;\n'  // play icon colour
      + '  text-decoration: none;\n'
      + '  outline:         none;\n'
      + '  -webkit-appearance: none;\n'
      + '  appearance:         none;\n'
      // Motion: --duration-* tokens already resolve to a time (e.g. 150ms) in
      // spec-tokens.css, so they are used directly. Wrapping them in
      // calc(... * 1ms) multiplies time by time, which is invalid CSS and
      // silently drops the whole transition declaration
      // (the hover background would snap).
      + '  transition:      background var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1));\n'
      + '}\n'

      // Sizes
      + '.mp--sm { width: 48px; height: 48px; }\n'
      + '.mp--md { width: 80px; height: 80px; }\n'

      // Hover: brand-400 (#7500C0)
      + '.mp:hover { background: var(--color-brand-400, #7500C0); }\n'

      // Focus ring — 2px brand-300 outer + 2px white inner gap
      + '.mp:focus-visible {\n'
      + '  outline:        2px solid var(--color-brand-300, #A100FF);\n'
      + '  outline-offset: 2px;\n'
      + '}\n'

      // Play icon — 60% of button size, matching Figma 20%-60%-20% inset layout.
      // fill: currentColor inherits the white from .mp { color: #FFFFFF }.
      + '.mp__icon {\n'
      + '  display:     block;\n'
      + '  width:       60%;\n'
      + '  height:      60%;\n'
      + '  flex-shrink: 0;\n'
      + '}\n'
    );
  }

  // ─── Utility ──────────────────────────────────────────────────────────────

  _escape(str) {
    return String(str)
      .replace(/&/g,  '&amp;')
      .replace(/</g,  '&lt;')
      .replace(/>/g,  '&gt;')
      .replace(/"/g,  '&quot;');
  }
}

customElements.define('ads-media-play', AdsMediaPlay);
