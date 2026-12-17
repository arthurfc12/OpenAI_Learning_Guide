/**
 * ADS Header Icon — <ads-header-icon>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * Standalone 48×48 icon button for use in the ADS header action cluster.
 * Implements the Rested / Hover / Focus / Selected state machine from the
 * ADS spec (Figma node 47201-23178, branch paOSdbuXai2Fn8Oq009Ip2).
 *
 * Typically placed in the <ads-header> slot="icons" slot. The header
 * propagates the `inverse` attribute automatically based on its variant,
 * so consumers only need to set it on the header — not on each icon individually.
 * The header's built-in search icon is also an ads-header-icon, managed
 * internally; it is hidden when the search-bar attribute is present.
 *
 * Design constraint: ADS recommends a maximum of 6 icons in the header
 * action cluster (including the built-in search icon). Beyond this the
 * cluster becomes visually dense and should be collapsed behind a menu.
 *
 * Visual states (CSS-driven, no JS state machine required):
 *   Rested   — transparent bg, no accent bar
 *   Hover    — 2px brand-300 accent bar scales in from center
 *   Focus    — accent bar + 3-layer focus ring (glow / white inner / purple outer)
 *   Selected — accent bar always visible; aria-pressed="true" on the button
 *
 * Attributes:
 *   label      {string}  Required. Accessible label for the button (aria-label).
 *
 *   selected   {boolean} Marks the button as active / toggled-on.
 *              Keeps the accent bar visible at rest and sets aria-pressed="true".
 *
 *   badge      {boolean} Renders an 8×8px notification dot in the top-right
 *              corner of the hit area. No count — presence only.
 *
 *   inverse    {boolean} Switches the icon to white for dark/inverse header
 *              surfaces. Set automatically by ads-header on slotted icons;
 *              consumers only need this when using the component stand-alone.
 *
 * Slots:
 *   (default) The icon SVG. Target 24×24 rendered size — the component
 *             constrains ::slotted(svg) to 24×24. Use Material Design Icons,
 *             Sharp style only (fill="currentColor") — never outlined/stroked,
 *             per the project icon rule.
 *
 * Events:
 *   ads-header-icon-click  Fired when the button is clicked.
 *                          bubbles: true, composed: true.
 *                          detail: { label: string }
 *                          ads-header listens on the built-in search icon and
 *                          re-dispatches as ads-header-search (standard mode only).
 *
 * CSS Parts:
 *   btn   The inner <button> element.
 *
 * Usage:
 *   <script src="ads-spec-header-icon.js"></script>
 *
 *   <!-- Notifications icon in the header icons slot -->
 *   <ads-header-icon label="Notifications" badge>
 *     <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
 *       <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/>
 *     </svg>
 *   </ads-header-icon>
 *
 *   <!-- Selected / active state -->
 *   <ads-header-icon label="Bookmarks" selected>
 *     <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
 *       <path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2z"/>
 *     </svg>
 *   </ads-header-icon>
 */

(function() {
  'use strict';

  if (customElements.get('ads-header-icon')) return;

  class AdsHeaderIcon extends HTMLElement {

    static get observedAttributes() {
      return ['label', 'selected', 'badge', 'inverse'];
    }

    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
    }

    connectedCallback()  { this._render(); }

    attributeChangedCallback(name) {
      if (!this.isConnected) return;

      // CSS handles inverse and badge purely via :host([attr]) selectors — no re-render.
      // label and selected need DOM text / aria-attribute updates on the button.
      if (name === 'label') {
        var btn = this.shadowRoot.querySelector('.icon-btn');
        if (btn) btn.setAttribute('aria-label', this.getAttribute('label') || 'Action');
        return;
      }
      if (name === 'selected') {
        var btn = this.shadowRoot.querySelector('.icon-btn');
        if (!btn) return;
        if (this.hasAttribute('selected')) {
          btn.setAttribute('aria-pressed', 'true');
        } else {
          btn.removeAttribute('aria-pressed');
        }
        return;
      }
      // inverse / badge — CSS handles it; no DOM change needed.
    }

    _css() {
      return `
        /* ── Host ───────────────────────────────────────────────────────────── */
        /* align-self: stretch makes the host fill the full header height in its
           flex parent so the accent bar lands at the very bottom of the bar.
           This overrides the parent's align-items: center per-element.          */
        :host {
          display:     inline-flex;
          position:    relative;
          flex-shrink: 0;
          align-self:  stretch;
        }

        /* ── Button ─────────────────────────────────────────────────────────── */
        /* 48px wide, full header height — Figma spec: width=48px, height=header height.
           height: 100% fills the :host, which align-self: stretch has already set
           to the header height. min-height: 48px is the absolute floor.
           Square corners, ADS rule. No background at rest — the accent bar
           provides hover feedback; the focus ring covers keyboard navigation.  */
        .icon-btn {
          display:          flex;
          align-items:      center;
          justify-content:  center;
          position:         relative;
          width:            48px;
          height:           100%;
          min-height:       48px;
          padding:          0;
          background:       transparent;
          border:           none;
          border-radius:    0;
          cursor:           pointer;
          /* Icon colour — dark on light surfaces, overridden to white by [inverse]. */
          color:            var(--header-iconlink-icon-color-default, #000000);
          outline:          none;
          -webkit-appearance: none;
          flex-shrink:      0;
          /* overflow: visible so the badge dot is not clipped. */
          overflow:         visible;
        }

        /* White icons on dark / inverse header surfaces. */
        :host([inverse]) .icon-btn {
          color: var(--color-neutral-white, #FFFFFF);
        }

        /* ── Icon slot ──────────────────────────────────────────────────────── */
        /* Inner wrapper constrains the slotted icon to 24×24 per Figma spec.
           overflow: hidden actually enforces that clamp — without it, a
           slotted Material Icons <span> whose ligature font hasn't loaded
           yet (or fails to load) falls back to rendering literal text (e.g.
           "search"), which ignores flex-shrink:0 sizing and bleeds past this
           24px box. Since the parent .icon-btn has overflow: visible (for the
           badge dot) and the header row itself doesn't wrap, that overflow
           was propagating all the way out to a page-wide horizontal
           scrollbar. Clipping here contains it to an invisible icon glyph
           instead, regardless of font-load timing.                          */
        .icon-btn__icon {
          display:         flex;
          align-items:     center;
          justify-content: center;
          width:           24px;
          height:          24px;
          flex-shrink:     0;
          overflow:        hidden;
          pointer-events:  none;
        }

        ::slotted(svg) {
          width:       24px;
          height:      24px;
          flex-shrink: 0;
        }

        /* Material Icons span — 24px matches the SVG slot spec (Figma: 24×24px).
           The font itself resolves from the page-level @font-face (global). */
        ::slotted(span) {
          font-size:   24px;
          line-height: 1;
          flex-shrink: 0;
        }

        /* ── Accent bar ─────────────────────────────────────────────────────── */
        /* 2px brand-300 underline at the bottom of the 48px hit target.
           Scales in from the centre on hover/focus; always visible when selected.
           --header-navlink-accent-color-hover (Figma Header/Nav Link/Accent/Color/Hover), shared with the nav links. */
        .icon-btn::after {
          content:          '';
          position:         absolute;
          bottom:           0;
          left:             0;
          right:            0;
          height:           2px;
          background:       var(--header-navlink-accent-color-hover, #A100FF);
          transform:        scaleX(0);
          transform-origin: center;
          /* Motion: --duration-* tokens already resolve to a time (e.g. 150ms) in
             spec-tokens.css, so they are used directly. Wrapping them in
             calc(... * 1ms) multiplies time by time, which is invalid CSS and
             silently drops the whole transition declaration
             (the accent bar would snap). */
          transition:       transform var(--duration-fast, 150ms)
                            var(--easing-standard, cubic-bezier(0.85, 0, 0, 1));
        }

        .icon-btn:hover::after,
        .icon-btn:focus-visible::after {
          transform: scaleX(1);
        }

        /* Selected state — accent bar visible at rest */
        :host([selected]) .icon-btn::after {
          transform: scaleX(1);
        }

        /* ── Focus ring ─────────────────────────────────────────────────────── */
        /* 3-layer ring from the Figma Action/Focus Outline Brand effect:
           1. Soft purple glow (spread: 2px, blur: 1px)
           2. White inner ring separates the ring from a light background
           3. Brand-300 outer ring at 4px spread                               */
        .icon-btn:focus-visible {
          box-shadow:
            var(--focusblock-glow, 0 0 1px 2px rgba(161, 0, 255, 0.25)),
            0 0 0 2px var(--global-background-surface-primary, #FFFFFF),
            0 0 0 4px var(--global-border-color-focus, #A100FF);
        }

        /* ── Badge ──────────────────────────────────────────────────────────── */
        /* 8×8px notification dot — top-right of the 48×48 hit area.
           Hidden unless the badge attribute is present. No count label.        */
        .icon-btn__badge {
          display:       none;
          position:      absolute;
          top:           10px;
          right:         2px;
          width:         8px;
          height:        8px;
          border-radius: 999px;
          background:    var(--badge-color-brand, #D60D0D);
          pointer-events: none;
          z-index:       1;
        }

        :host([badge]) .icon-btn__badge {
          display: block;
        }
      `;
    }

    _html() {
      var label      = this._escape(this.getAttribute('label') || 'Action');
      var isSelected = this.hasAttribute('selected');

      return `
        <button
          class="icon-btn"
          part="btn"
          type="button"
          aria-label="${label}"
          ${isSelected ? 'aria-pressed="true"' : ''}>
          <span class="icon-btn__icon" aria-hidden="true">
            <slot></slot>
          </span>
          <!-- Badge dot — shown/hidden via CSS :host([badge]) -->
          <span class="icon-btn__badge" aria-hidden="true"></span>
        </button>
      `;
    }

    _escape(str) {
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    }

    _render() {
      this.shadowRoot.innerHTML = '<style>' + this._css() + '</style>' + this._html();

      // Wire click → custom event so parent components (e.g. ads-header) can
      // intercept before the event reaches the page without duplicating handlers.
      var self = this;
      var btn  = this.shadowRoot.querySelector('.icon-btn');
      if (btn) {
        btn.addEventListener('click', function() {
          self.dispatchEvent(new CustomEvent('ads-header-icon-click', {
            bubbles:  true,
            composed: true,
            detail:   { label: self.getAttribute('label') || '' }
          }));
        });
      }
    }

  }

  customElements.define('ads-header-icon', AdsHeaderIcon);

})();
