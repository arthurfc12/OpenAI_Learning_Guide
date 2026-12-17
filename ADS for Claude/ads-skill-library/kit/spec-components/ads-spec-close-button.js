/**
 * ADS Close Button — <ads-close-button>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 * Native Custom Element, shadow DOM. Mirrors the storybook ads-close-button
 * (class extends LitElement → class extends HTMLElement, @property decorators →
 * observedAttributes + getters, html`` → innerHTML, static styles → shadow
 * DOM <style> injection).
 *
 * A focused icon button for dismissing overlays and temporary surfaces:
 * modals, drawers, alert bars, and toasts. Always paired with supplementary
 * Escape key and overlay-click dismissal — never the sole dismiss affordance.
 *
 * delegatesFocus: true — calling .focus() on the host automatically routes
 * focus to the inner <button>, so programmatic focus return after a dismiss
 * works as expected.
 *
 * All visual values come from CSS custom properties in spec-tokens.css —
 * they cascade through the shadow boundary automatically, so nothing is
 * hard-coded here. Fallback values in parentheses are for documentation only.
 *
 * Attributes:
 *   variant     {string}  "icon" | "text". Default: "icon"
 *               icon — 48×48 square with the 20px close icon.
 *               text — visible underlined label (UI Text SM, 14px) with 8px
 *                      side padding, 48px tall, min-width 48px. Same colours
 *                      and states as the icon variant. For short dismiss
 *                      actions such as "Undo" in a toast.
 *
 *   label       {string}  Text variant only — the visible label. Default: "Undo"
 *
 *   aria-label  {string}  default: "Close"
 *               Accessible name for the button. Should describe what is being
 *               closed (e.g. "Close modal", "Close notification"). Required —
 *               the button has no visible text; screen readers rely entirely
 *               on this attribute.
 *
 * Events (all bubble: true, composed: true — cross shadow boundaries):
 *   ads-click   Fired when the button is clicked.
 *               detail: { originalEvent: PointerEvent }
 *   ads-focus   Fired when the inner button receives focus.
 *               detail: { originalEvent: FocusEvent }
 *   ads-blur    Fired when the inner button loses focus.
 *               detail: { originalEvent: FocusEvent }
 *
 * Usage:
 *   <ads-close-button aria-label="Close modal"></ads-close-button>
 *
 *   <!-- Text variant -->
 *   <ads-close-button variant="text" label="Undo"></ads-close-button>
 *
 *   document.querySelector('ads-close-button').addEventListener('ads-click', () => {
 *     modal.close();
 *   });
 *
 *   // Dark mode — wrap in any ancestor with data-theme="dark"
 *   <div data-theme="dark">
 *     <ads-close-button aria-label="Close"></ads-close-button>
 *   </div>
 */

class AdsCloseButton extends HTMLElement {

  // ─── Observed attributes ──────────────────────────────────────────────────
  // Mirrors @property() in Lit. Changes trigger attributeChangedCallback
  // which re-runs _buildShadow() to reflect the new value in the DOM.

  static get observedAttributes() {
    return ['aria-label', 'variant', 'label'];
  }

  constructor() {
    super();
    // delegatesFocus: true — .focus() on the host routes to the inner <button>.
    // The host also receives :focus-within when the inner button is focused,
    // which is useful for host-level styling in external CSS.
    this.attachShadow({ mode: 'open', delegatesFocus: true });
  }

  // ─── Lifecycle ────────────────────────────────────────────────────────────

  connectedCallback() {
    this._buildShadow();
  }

  attributeChangedCallback() {
    // Only rebuild if the element has already been connected and rendered —
    // avoids a no-op rebuild before connectedCallback fires.
    if (this.shadowRoot && this.isConnected) this._buildShadow();
  }

  // ─── Shadow DOM construction ───────────────────────────────────────────────
  // Rebuilds the full shadow DOM on first connect and on aria-label / variant / label changes.
  // Rebuilding is safe here — the structure is minimal and changes are infrequent.

  _buildShadow() {
    const isText = this.getAttribute('variant') === 'text';
    // Icon variant: aria-label is the only accessible name, so it defaults to "Close".
    // Text variant: the visible label is the name; aria-label is only set when given.
    const visible  = this._escape(this.getAttribute('label') || 'Undo');
    const ariaAttr = isText
      ? (this.hasAttribute('aria-label') ? 'aria-label="' + this._escape(this.getAttribute('aria-label')) + '"' : '')
      : 'aria-label="' + this._escape(this.getAttribute('aria-label') || 'Close') + '"';

    this.shadowRoot.innerHTML = `
      <style>${this._css()}</style>

      <!-- Inner <button> carries the accessible name and all native
           keyboard / pointer behaviour. delegatesFocus on the shadow root
           means .focus() on the host delegates here automatically. -->
      <button
        type="button"
        class="close-btn${isText ? ' close-btn--text' : ''}"
        part="btn"
        ${ariaAttr}
      >
        ${isText ? '<span class="close-btn__label">' + visible + '</span>' : `
        <!-- Material Sharp "close" icon — 20 × 20 px display size.
             aria-hidden: the button's aria-label carries the accessible name;
             the SVG is purely decorative. focusable="false" prevents IE/Edge
             from placing the SVG in the tab order. -->
        <svg
          class="close-btn__icon"
          viewBox="0 0 24 24"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z"/>
        </svg>`}
      </button>
    `;

    // Wire event handlers after every DOM rebuild so they always reference
    // the current inner <button> node.
    const btn = this.shadowRoot.querySelector('.close-btn');
    this._wireEvents(btn);
  }

  // ─── Event wiring ─────────────────────────────────────────────────────────
  // Dispatches ADS-namespaced custom events from the host element.
  // composed: true lets them cross shadow boundaries into the consumer's tree.
  // Mirrors storybook's adsClick / adsFocus / adsBlur event names, kebab-cased.

  _wireEvents(btn) {
    btn.addEventListener('click', (e) => {
      this.dispatchEvent(new CustomEvent('ads-click', {
        bubbles:  true,
        composed: true,
        detail:   { originalEvent: e },
      }));
    });

    btn.addEventListener('focus', (e) => {
      this.dispatchEvent(new CustomEvent('ads-focus', {
        bubbles:  true,
        composed: true,
        detail:   { originalEvent: e },
      }));
    });

    btn.addEventListener('blur', (e) => {
      this.dispatchEvent(new CustomEvent('ads-blur', {
        bubbles:  true,
        composed: true,
        detail:   { originalEvent: e },
      }));
    });
  }

  // ─── Styles ───────────────────────────────────────────────────────────────
  // Mirrors static styles = [...] in Lit. All var(--*) references resolve
  // from the host document's spec-tokens.css — CSS custom properties cascade
  // through shadow boundaries automatically.
  //
  // Token families used:
  //   --button-close-*   Component-specific size, colour, and background tokens
  //   --focusblock-*    Shared focus ring tokens (inner + outer rings)
  //   --duration-*      Motion timing tokens (transition speed)
  //   --easing-*        Motion easing tokens (transition curve)

  _css() {
    return `
      /* ── Host ────────────────────────────────────────────────────────────── */
      :host {
        display: inline-block;
        /* Host is purely a container — all visual treatment is on the inner button. */
      }

      /* ── Button base ─────────────────────────────────────────────────────── */
      /* 48 × 48 px hit area; square corners (0 radius); transparent at rest.
         Spacing tokens are px lengths in this system (--spacing-48 = 48, not
         48px), so every size reference uses var(--X, Npx) directly.          */
      .close-btn {
        display:         inline-flex;
        align-items:     center;
        justify-content: center;
        width:           var(--button-close-width, 48px);
        height:          var(--button-close-height, 48px);
        border-radius:   var(--button-close-corners, 0px);
        background:      var(--button-close-background-rested, transparent);
        border:          none;
        padding:         0;
        cursor:          pointer;
        color:           var(--button-close-icon-color-rested, #000000);
        outline:         none;
      }

      /* ── Hover + focus state ─────────────────────────────────────────────── */
      .close-btn:hover:not(:disabled),
      .close-btn:focus {
        background: var(--button-close-background-hover, #202020);
        color:      var(--button-close-icon-color-hover, #ffffff);
      }

      /* ── Selected (active/pressed) state ─────────────────────────────────── */
      /* :not(:disabled) matches the hover rule's specificity (0,3,0) so this
         rule wins in source order when both :hover and :active apply together. */
      .close-btn:active:not(:disabled) {
        background: var(--button-close-background-selected, #7500C0);
        color:      var(--button-close-icon-color-selected, #ffffff);
      }

      /* ── Text variant ────────────────────────────────────────────────────── */
      /* Same height, states and focus ring as the icon variant; the width hugs
         the label (8px side padding) with the 48px square as the minimum.
         Text colours come from --button-close-text-color-* (rested follows the
         body text colour, so it flips to white in dark mode).                */
      .close-btn--text {
        width:          auto;
        min-width:      var(--button-close-width, 48px);
        padding:        0 var(--button-close-padding-horizontal, 8px);
        color:          var(--button-close-text-color-rested, #000000);
        font-family:    var(--font-brand, 'Graphik', Arial, sans-serif);
        font-size:      var(--typeramp-uitext-sm-font-size, 14px);
        line-height:    var(--typeramp-uitext-sm-line-height, 16px);
        letter-spacing: var(--typeramp-uitext-sm-letter-spacing, 0px);
        font-weight:    var(--font-weight-regular, 400);
        white-space:    nowrap;
      }
      .close-btn--text:hover:not(:disabled),
      .close-btn--text:focus {
        color: var(--button-close-text-color-hover, #ffffff);
      }
      .close-btn--text:active:not(:disabled) {
        color: var(--button-close-text-color-selected, #ffffff);
      }
      /* Always underlined — marks the label as an action, not static text. */
      .close-btn__label {
        text-decoration:       underline;
        text-underline-offset: 2px;
        pointer-events:        none;
      }

      /* ── Focus ring — keyboard focus only ────────────────────────────────── */
      /* :focus-visible matches keyboard navigation but not mouse clicks,        */
      /* so mouse users get the hover fill without the visible ring overlay.     */
      /* focusblock tokens are also px lengths — use var() directly.       */
      /*   Inner ring: 2px white                                                  */
      /*   Outer ring: (2 + 4) = 6px brand                                       */
      .close-btn:focus-visible {
        box-shadow:
          var(--focusblock-glow, 0 0 1px 2px rgba(161, 0, 255, 0.25)),
          0 0 0 var(--focusblock-outline-inner-border, 2px)
            var(--focusblock-outline-inner-color, #ffffff),
          0 0 0 calc((var(--focusblock-outline-inner-border, 2px) + var(--focusblock-outline-outer-spread, 4px)))
            var(--focusblock-outline-outer-color-brand, #A100FF);
      }

      /* ── Close icon ──────────────────────────────────────────────────────── */
      /* 20 × 20 px display size — driven by --button-close-icon-width/height.   */
      /* fill: currentColor inherits the button's colour token automatically.   */
      /* pointer-events: none prevents the SVG from capturing clicks that        */
      /* should reach the <button> element.                                      */
      .close-btn__icon {
        width:          var(--button-close-icon-width, 20px);
        height:         var(--button-close-icon-height, 20px);
        fill:           currentColor;
        display:        block;
        flex-shrink:    0;
        pointer-events: none;
      }
    `;
  }

  /** HTML-escapes attribute values before they go into innerHTML. */
  _escape(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}

// Register as <ads-close-button> — mirrors customElements.define('ads-*', ...)
// from the storybook component files.
customElements.define('ads-close-button', AdsCloseButton);
