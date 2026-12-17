/**
 * ADS Color Toggle — <ads-color-toggle>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * A 48×48 icon button that cycles between light and dark page themes.
 * Shows one icon at a time — the icon represents the mode you will switch TO:
 *   • Light mode active  → moon icon (click to switch to dark)
 *   • Dark mode active   → sun icon  (click to switch to light)
 *
 * On click the outgoing icon slides upward and off the container while the
 * incoming icon enters from below — both at the same time, clipped by
 * overflow:hidden so only the 48×48 slot is ever visible.
 *
 * THEME CONTRACT
 * ──────────────
 * Reading  : localStorage('ads-theme') → data-theme on <html> → 'light'
 * Writing  : sets document.documentElement.dataset.theme + localStorage
 * Events   : dispatches CustomEvent('theme-change', { detail: { theme } })
 *            on the document; also listens for the same event so multiple
 *            toggles on one page stay in sync automatically.
 *
 * ANIMATION
 * ──────────
 * Duration  : --theme-toggle-duration (defaults to --duration-moderate = 300ms)
 * Easing    : --easing-moderate (icon exit/enter, pairs with the 300ms default);
 *             the tooltip fade keeps --duration-fast + --easing-standard
 * Technique : Both exit (translateY → -100%) and enter (translateY 100% → 0)
 *             keyframes run concurrently inside a clipped slot container.
 *             Rapid clicks are ignored during an active transition.
 *
 * TOKENS  (--theme-toggle-* namespace, defined in spec-tokens.css)
 * ──────────────────────────────────────────────────────────────────
 *   --theme-toggle-bg                   Container background — transparent in both light and dark mode
 *   --theme-toggle-size                 Component width and height (48px)
 *   --theme-toggle-icon-size            Icon size (24px / Icon/LG)
 *   --theme-toggle-icon-color           Icon color at rest (brand-300 / #A100FF)
 *   --theme-toggle-icon-hover           Icon color on hover
 *   --theme-toggle-hover-bg             Button bg tint on hover
 *   --theme-toggle-focus-ring           Focus outline color (brand-300 / #A100FF)
 *   --theme-toggle-duration             Icon-swap animation duration (300ms)
 *   --theme-toggle-inverse-icon-color   Inverse icon color at rest (white / #FFFFFF)
 *   --theme-toggle-inverse-icon-hover   Inverse icon color on hover (white / #FFFFFF)
 *   --theme-toggle-inverse-hover-bg     Inverse hover tint — rgba(255,255,255,0.12)
 *   --theme-toggle-inverse-focus-ring   Inverse focus ring color (white / #FFFFFF)
 *
 * USAGE
 * ──────
 *   <script src="ads-spec-color-toggle.js"></script>
 *
 *   <!-- Default — purple icons, for light and neutral-dark surfaces -->
 *   <ads-color-toggle></ads-color-toggle>
 *
 *   <!-- Inverse — white icons, for dark brand or gradient surfaces -->
 *   <ads-color-toggle inverse></ads-color-toggle>
 *
 *   // Listen for theme changes to sync other components:
 *   document.addEventListener('theme-change', e => {
 *     console.log('Theme is now:', e.detail.theme); // 'light' | 'dark'
 *   });
 */

(function () {
  'use strict';

  if (customElements.get('ads-color-toggle')) return;

  /* ── Material Symbols font injection ─────────────────────────────────────
     The font must be registered in the main document head — the browser's
     font registry is shared across the page but not per shadow root.         */
  if (!document.getElementById('ads-material-symbols-font')) {
    const link  = document.createElement('link');
    link.id     = 'ads-material-symbols-font';
    link.rel    = 'stylesheet';
    link.href   = 'https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200';
    document.head.appendChild(link);
  }

  /* ── Icon name helper ───────────────────────────────────────────────────
     Returns the Material Symbols ligature string for the icon shown in each
     mode. The icon represents the mode you are switching TO, not the current
     mode — e.g. when light is active, the moon (dark mode) is shown.         */
  function iconForTheme(theme) {
    return theme === 'light' ? 'dark_mode' : 'light_mode';
  }

  /* ── Tooltip text helper ────────────────────────────────────────────────
     Returns the tooltip label for the current theme — describes the action
     the user is about to perform, matching the aria-label convention.       */
  function tooltipForTheme(theme) {
    return theme === 'light' ? 'Select dark mode' : 'Select light mode';
  }

  /* ── Component ──────────────────────────────────────────────────────── */
  class AdsColorToggle extends HTMLElement {

    // ─── Observed attributes ────────────────────────────────────────────────
    static get observedAttributes() { return ['inverse']; }

    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
      this._animating = false; // guard against rapid clicks during transition
      this._onExternalChange = this._syncFromDocument.bind(this);
    }

    // ─── Attribute accessors ─────────────────────────────────────────────────

    /** When present, renders white icons on a transparent background — for use
     *  on dark brand or gradient surfaces where purple icons lack contrast.     */
    get inverse() { return this.hasAttribute('inverse'); }

    connectedCallback() {
      /* Resolve initial theme: localStorage > data-theme on <html> > 'light' */
      const stored   = localStorage.getItem('ads-theme');
      const docTheme = document.documentElement.dataset.theme;
      this._theme    = stored || docTheme || 'light';

      /* Apply to document without dispatching (avoids a redundant event on mount) */
      this._applyTheme(this._theme, false);
      this._render();
      this._attachListeners();

      /* Keep this toggle in sync when another toggle changes the theme */
      document.addEventListener('theme-change', this._onExternalChange);
    }

    /* Re-render when the inverse attribute is added or removed. */
    attributeChangedCallback() {
      if (this.isConnected) {
        this._render();
        this._attachListeners();
      }
    }

    disconnectedCallback() {
      document.removeEventListener('theme-change', this._onExternalChange);
    }

    /* ── Initial render ─────────────────────────────────────────────────
       Outputs a single <button> wrapping a clipped .icon-slot, plus a
       cursor-following tooltip bubble. The tooltip is positioned:fixed
       via JS (mousemove) so it escapes the overflow:hidden host boundary
       and follows the cursor — matching the ads-tooltip pattern.          */
    _render() {
      const icon    = iconForTheme(this._theme);
      const label   = this._theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode';
      const tipText = tooltipForTheme(this._theme);

      /* Build the button class — add --inverse modifier when the attribute is set. */
      const btnClass = 'toggle-btn' + (this.inverse ? ' toggle-btn--inverse' : '');

      this.shadowRoot.innerHTML = `
        <style>
          /* ── Host ────────────────────────────────────────────────────────
             Fixed 48×48 square. No border-radius (ADS: squares not circles).
             Background is transparent; the hover tint is injected by the
             --theme-toggle-hover-bg token which flips per page theme.        */
          :host {
            display:    inline-block;
            width:      var(--theme-toggle-size, 48px);
            height:     var(--theme-toggle-size, 48px);
            flex-shrink: 0;
          }

          /* ── Button ──────────────────────────────────────────────────────
             Full-bleed click target. Background is transparent in both
             light and dark mode; hover adds a subtle tint via the token.    */
          .toggle-btn {
            display:         flex;
            align-items:     center;
            justify-content: center;
            width:           100%;
            height:          100%;
            background:      var(--theme-toggle-bg, transparent);
            border:          none;
            border-radius:   0;
            cursor:          pointer;
            padding:         0;
            color:           var(--theme-toggle-icon-color, #A100FF);
            transition:
              background var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0.85, 0, 0, 1)),
              color      var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0.85, 0, 0, 1));
          }

          .toggle-btn:hover {
            background: var(--theme-toggle-hover-bg, var(--color-neutral-100));
            color:      var(--theme-toggle-icon-hover, #C2A3FF);
          }

          /* Keyboard focus — inset outline stays inside the container */
          .toggle-btn:focus-visible {
            outline:        2px solid var(--theme-toggle-focus-ring, #A100FF);
            outline-offset: -2px;
          }

          /* ── Inverse variant ─────────────────────────────────────────────
             White icons on a transparent background — for use on dark brand
             or gradient surfaces where the default purple lacks contrast.
             Background stays transparent; only icon and focus-ring flip.    */
          .toggle-btn--inverse {
            color: var(--theme-toggle-inverse-icon-color, #FFFFFF);
          }
          .toggle-btn--inverse:hover {
            background: var(--theme-toggle-inverse-hover-bg, rgba(255, 255, 255, 0.12));
            color:      var(--theme-toggle-inverse-icon-hover, #FFFFFF);
          }
          .toggle-btn--inverse:focus-visible {
            outline-color: var(--theme-toggle-inverse-focus-ring, #FFFFFF);
          }

          /* ── Icon slot ───────────────────────────────────────────────────
             Clips the animation so only one icon is visible at a time.
             Position relative gives the absolutely-positioned icons a
             coordinate origin to slide against.                              */
          .icon-slot {
            position: relative;
            width:    var(--theme-toggle-icon-size, 24px);
            height:   var(--theme-toggle-icon-size, 24px);
            overflow: hidden;
          }

          /* Each icon is absolutely centred in the slot */
          .icon-slot .material-symbols-outlined {
            position:                  absolute;
            top:                       0;
            left:                      0;
            font-family:               'Material Symbols Outlined', sans-serif;
            font-size:                 var(--theme-toggle-icon-size, 24px);
            font-weight:               300;
            font-variation-settings:   'FILL' 0, 'wght' 300, 'GRAD' 0, 'opsz' 24;
            line-height:               1;
            user-select:               none;
          }

          /* ── Keyframes ───────────────────────────────────────────────────
             exit-up      : current icon slides off the top while growing 4px.
                            The size increase gives a sense of "lifting" before
                            it disappears — consistent with medium motion principles.
             enter-bottom : new icon enters from below at 4px smaller than its
                            final size and scales up as it arrives, giving a
                            sense of "landing" weight.
             28px pixel offsets (slot height 24px + 4px growth) ensure both
             icons are fully outside the clip boundary at their start/end.     */
          @keyframes exit-up {
            from { transform: translateY(0);     font-size: var(--theme-toggle-icon-size, 24px); }
            to   { transform: translateY(-28px); font-size: calc(var(--theme-toggle-icon-size, 24px) + 4px); }
          }

          @keyframes enter-bottom {
            from { transform: translateY(28px);  font-size: calc(var(--theme-toggle-icon-size, 24px) - 4px); }
            to   { transform: translateY(0);     font-size: var(--theme-toggle-icon-size, 24px); }
          }

          .icon--exiting {
            animation: exit-up var(--theme-toggle-duration, 300ms)
                       var(--easing-moderate, cubic-bezier(0.85, 0, 0, 1))
                       forwards;
          }

          .icon--entering {
            animation: enter-bottom var(--theme-toggle-duration, 300ms)
                       var(--easing-moderate, cubic-bezier(0.85, 0, 0, 1))
                       forwards;
          }

          /* ── Tooltip ──────────────────────────────────────────────────────
             Cursor-following bubble. position:fixed keeps it in viewport
             coordinates so it escapes the shadow DOM's overflow:hidden.
             Hidden by default; JS adds .tooltip--visible on mouseenter.
             Tokens cascade through the shadow boundary from :root in
             spec-tokens.css — --tooltip-background flips white↔black
             automatically with the page theme.                              */
          .tooltip {
            position:   fixed;
            /* Park the hidden bubble at the containing block's origin. Without
               a left/top it sits at its static position just past the toggle,
               and inside a transformed ancestor (e.g. an animating
               ads-dropdown panel) a fixed box counts toward page overflow —
               which gave the site a 9px horizontal scrollbar. JS sets
               left/top on mouseenter. */
            left:       0;
            top:        0;
            z-index:    var(--z-tooltip, 700);
            pointer-events: none;
            background: var(--tooltip-background, #ffffff);
            border:     1px solid var(--tooltip-border, #cfcfcf);
            padding:    4px 8px;
            white-space: nowrap;
            font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
            font-size:  12px;
            font-weight: 400;
            line-height: 1.4;
            color:      var(--tooltip-text-body, #202020);
            opacity:    0;
            visibility: hidden;
            transition: opacity var(--duration-fast, 150ms)
                        var(--easing-standard, cubic-bezier(0.85, 0, 0, 1));
          }
          .tooltip--visible {
            opacity:    1;
            visibility: visible;
          }
        </style>

        <button
          class="${btnClass}"
          type="button"
          aria-label="${label}"
        >
          <!--
            Icon slot: overflow:hidden clips animation at the 24×24 boundary.
            The icon ligature is the Material Symbols name for the mode we
            are switching TO (dark_mode moon when light, light_mode sun when dark).
          -->
          <div class="icon-slot">
            <span class="material-symbols-outlined" aria-hidden="true">${icon}</span>
          </div>
        </button>

        <!-- Tooltip bubble — positioned:fixed by JS mousemove listener.
             aria-hidden: the button aria-label is the accessible name;
             the tooltip is a visual aid only.                               -->
        <div class="tooltip" aria-hidden="true">${tipText}</div>
      `;
    }

    /* ── Theme switching with animation ─────────────────────────────────
       1. Append the incoming icon below (translateY 100%) in the slot.
       2. Simultaneously animate the outgoing icon to translateY(-100%).
       3. On animationend, remove the outgoing icon and unlock clicks.      */
    _switchTheme(newTheme) {
      if (this._animating) return; // ignore clicks during transition
      this._animating = true;

      const slot = this.shadowRoot.querySelector('.icon-slot');
      const btn  = this.shadowRoot.querySelector('.toggle-btn');

      /* Outgoing icon (the one currently in the slot) */
      const exitingIcon = slot.querySelector('.material-symbols-outlined');
      exitingIcon.classList.add('icon--exiting');

      /* Incoming icon — starts below the slot (translateY 100% from @keyframes) */
      const enteringIcon = document.createElement('span');
      enteringIcon.className = 'material-symbols-outlined icon--entering';
      enteringIcon.setAttribute('aria-hidden', 'true');
      enteringIcon.textContent = iconForTheme(newTheme);
      slot.appendChild(enteringIcon);

      /* When the enter animation finishes, clean up and re-enable clicks */
      enteringIcon.addEventListener('animationend', () => {
        exitingIcon.remove();
        enteringIcon.classList.remove('icon--entering');
        this._animating = false;
      }, { once: true });

      /* Apply theme to document + localStorage + dispatch event */
      this._applyTheme(newTheme);

      /* Update accessible label and tooltip text for the new state */
      btn.setAttribute('aria-label',
        newTheme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'
      );
      const tip = this.shadowRoot.querySelector('.tooltip');
      if (tip) tip.textContent = tooltipForTheme(newTheme);
    }

    /* ── Apply theme to document ─────────────────────────────────────── */
    _applyTheme(theme, dispatch = true) {
      this._theme = theme;
      document.documentElement.dataset.theme = theme;
      localStorage.setItem('ads-theme', theme);

      if (dispatch) {
        document.dispatchEvent(new CustomEvent('theme-change', {
          bubbles:  true,
          composed: true,
          detail:   { theme },
        }));
      }
    }

    /* ── External sync (another toggle or page code changed the theme) ── */
    _syncFromDocument(e) {
      if (e.detail.theme === this._theme) return; // already in sync
      this._switchTheme(e.detail.theme);
    }

    /* ── Listeners — click + cursor-following tooltip ───────────────── */
    _attachListeners() {
      const btn     = this.shadowRoot.querySelector('.toggle-btn');
      const tooltip = this.shadowRoot.querySelector('.tooltip');

      /* Click: toggle theme */
      btn.addEventListener('click', () => {
        const newTheme = this._theme === 'light' ? 'dark' : 'light';
        this._switchTheme(newTheme);
      });

      /* Tooltip: cursor-follow pattern matching ads-tooltip.
         GAP = 16px between cursor tip and tooltip edge.
         GUARD = 8px minimum margin from viewport edges.
         position:fixed places the bubble in viewport coordinates so it
         escapes any overflow:hidden ancestor (including the host itself). */
      const GAP   = 16;
      const GUARD = 8;

      const positionTooltip = (e) => {
        const bW = tooltip.offsetWidth;
        const bH = tooltip.offsetHeight;
        const vw = window.innerWidth;
        const vh = window.innerHeight;

        /* Placement: below the cursor, horizontally centred */
        let x = e.clientX - bW / 2;
        let y = e.clientY + GAP;

        /* Viewport guard — clamp 8px inside all edges */
        x = Math.max(GUARD, Math.min(vw - bW - GUARD, x));
        y = Math.max(GUARD, Math.min(vh - bH - GUARD, y));

        tooltip.style.left = x + 'px';
        tooltip.style.top  = y + 'px';
      };

      btn.addEventListener('mouseenter', (e) => {
        positionTooltip(e);
        tooltip.classList.add('tooltip--visible');
      });
      btn.addEventListener('mousemove', (e) => {
        if (tooltip.classList.contains('tooltip--visible')) positionTooltip(e);
      });
      btn.addEventListener('mouseleave', () => {
        tooltip.classList.remove('tooltip--visible');
      });
    }
  }

  customElements.define('ads-color-toggle', AdsColorToggle);
})();
