/**
 * ads-message-actions — ADS Message Actions toolbar web component
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * Renders a horizontal row of post-generation action buttons for use
 * below AI-generated message bubbles in Gen AI chat interfaces. Provides
 * five contextual actions: Like, Dislike, Copy, Regenerate, and More.
 *
 * Icon behavior:
 *   Like and Dislike use outline icons at rest and filled Sharp icons when
 *   active (liked/disliked). Both are mutually exclusive toggles.
 *   Copy shows the same icon but shifts to brand color for 1.5 s after being
 *   clicked ("copying" transient state). Regenerate has no toggle state.
 *   More opens an ads-dropdown panel anchored below the button.
 *
 * All visual values are sourced from CSS custom properties defined in
 * spec-tokens.css — they cascade through the shadow boundary automatically.
 *
 * Load order dependency:
 *   ads-spec-scrollbar.js → ads-spec-dropdown.js → ads-spec-tooltip.js
 *   → ads-spec-message-actions.js
 *   (ads-dropdown embeds ads-scrollbar; both must be registered first.)
 *
 * Attributes:
 *   liked      boolean (presence) — Like button active state.
 *              Mutually exclusive with `disliked`.
 *   disliked   boolean (presence) — Dislike button active state.
 *              Mutually exclusive with `liked`.
 *
 * Events (all bubbles: true, composed: true):
 *   ads-message-like        detail: { active: boolean }
 *   ads-message-dislike     detail: { active: boolean }
 *   ads-message-copy        detail: {}
 *   ads-message-regenerate  detail: {}
 *   ads-message-more        detail: {}
 *
 * Token dependencies:
 *   --global-text-body-color-secondary    icon color at rest
 *   --global-text-body-color-primary      icon color on hover
 *   --global-actioncolor-primary-rested   active/copying state icon; focus ring
 *   --global-background-surface-secondary         button hover background; menu item hover
 *   --global-background-surface-primary           menu panel background
 *   --global-border-color-200             menu panel border
 *   --global-corners-xs                   button corner radius (4px)
 *   --shadow-md                           dropdown panel shadow
 *   --duration-fast                       transition duration (150ms integer)
 *   --easing-standard                     transition easing
 *   --spacing-4                           gap between buttons
 *   --spacing-32                          button width × height (32px)
 */

class AdsMessageActions extends HTMLElement {

  static get observedAttributes() {
    return ['liked', 'disliked'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  // ─── Attribute getters ─────────────────────────────────────────────────

  get _liked()    { return this.hasAttribute('liked'); }
  get _disliked() { return this.hasAttribute('disliked'); }

  // ─── Lifecycle ─────────────────────────────────────────────────────────

  connectedCallback() {
    this._render();
  }

  attributeChangedCallback() {
    if (this.shadowRoot.childElementCount) {
      this._render();
    }
  }

  // ─── Helpers ───────────────────────────────────────────────────────────

  _dispatch(name, detail) {
    this.dispatchEvent(new CustomEvent(name, {
      bubbles: true,
      composed: true,
      detail: detail || {}
    }));
  }

  // ─── Icon paths ────────────────────────────────────────────────────────
  // Outline thumb icons: sourced from materialicons (Regular) because the
  // Sharp variant of _off_alt does not exist in the ADS icon library.
  // Filled thumbs and Regenerate/More: materialiconssharp as required.
  // Transparent bounding-box paths omitted per ADS icon rule.

  _iconThumbUpOutline() {
    return '<path d="M13.11 5.72l-.57 2.89c-.12.59.04 1.2.42 1.66.38.46.94.73 1.54.73H20v1.08L17.43 18H9.34c-.18 0-.34-.16-.34-.34V9.82l4.11-4.1M14 2L7.59 8.41C7.21 8.79 7 9.3 7 9.83v7.83C7 18.95 8.05 20 9.34 20h8.1c.71 0 1.36-.37 1.72-.97l2.67-6.15c.11-.25.17-.52.17-.8V11c0-1.1-.9-2-2-2h-5.5l.92-4.65c.05-.22.02-.46-.08-.66-.23-.45-.52-.86-.88-1.22L14 2zM4 9H2v11h2c.55 0 1-.45 1-1v-9c0-.55-.45-1-1-1z"/>';
  }
  _iconThumbUpFill() {
    return '<path d="M14.17 1L7 8.18V21h12.31L23 12.4V8h-8.31l1.12-5.38zM1 9h4v12H1z"/>';
  }
  _iconThumbDownOutline() {
    return '<path d="M10.89 18.28l.57-2.89c.12-.59-.04-1.2-.42-1.66-.38-.46-.94-.73-1.54-.73H4v-1.08L6.57 6h8.09c.18 0 .34.16.34.34v7.84l-4.11 4.1M10 22l6.41-6.41c.38-.38.59-.89.59-1.42V6.34C17 5.05 15.95 4 14.66 4h-8.1c-.71 0-1.36.37-1.72.97l-2.67 6.15c-.11.25-.17.52-.17.8V13c0 1.1.9 2 2 2h5.5l-.92 4.65c-.05.22-.02.46.08.66.23.45.52.86.88 1.22L10 22zm10-7h2V4h-2c-.55 0-1 .45-1 1v9c0 .55.45 1 1 1z"/>';
  }
  _iconThumbDownFill() {
    return '<path d="M9.83 23L17 15.82V3H4.69L1 11.6V16h8.31l-1.12 5.38zM19 3h4v12h-4z"/>';
  }
  _iconCopy() {
    // content_copy materialiconssharp — used for both rested and active state.
    // Active state is communicated via brand color (ma-btn--copying) rather
    // than a path swap, since no distinct filled copy icon exists in Sharp.
    return '<path d="M16 1H2v16h2V3h12V1zm5 4H6v18h15V5zm-2 16H8V7h11v14z"/>';
  }
  _iconRegenerate() {
    return '<path d="M12 6v3l4-4-4-4v3c-4.42 0-8 3.58-8 8 0 1.57.46 3.03 1.24 4.26L6.7 14.8c-.45-.83-.7-1.79-.7-2.8 0-3.31 2.69-6 6-6zm6.76 1.74L17.3 9.2c.44.84.7 1.79.7 2.8 0 3.31-2.69 6-6 6v-3l-4 4 4 4v-3c4.42 0 8-3.58 8-8 0-1.57-.46-3.03-1.24-4.26z"/>';
  }
  _iconMore() {
    return '<path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>';
  }

  // ─── HTML builders ─────────────────────────────────────────────────────

  /**
   * Builds a toggle-style button (Like / Dislike).
   * Renders two SVG layers — outline at rest, filled on hover/active.
   * The swap is CSS-only (no JS re-render on hover).
   */
  _thumbBtnHtml(action, outlinePath, fillPath, label, active) {
    const cls = 'ma-btn ma-btn--thumb' + (active ? ' ma-btn--active' : '');
    return `
      <div class="ma-item">
        <ads-tooltip tooltip-text="${label}" placement="top" no-follow>
          <button slot="anchor"
                  class="${cls}"
                  type="button"
                  aria-label="${label}"
                  aria-pressed="${active}"
                  data-action="${action}">
            <svg width="20" height="20" viewBox="0 0 24 24"
                 fill="currentColor" aria-hidden="true" class="ma-icon ma-icon--out">
              ${outlinePath}
            </svg>
            <svg width="20" height="20" viewBox="0 0 24 24"
                 fill="currentColor" aria-hidden="true" class="ma-icon ma-icon--fill">
              ${fillPath}
            </svg>
          </button>
        </ads-tooltip>
      </div>
    `;
  }

  /**
   * Builds a simple action button with a single icon (Copy, Regenerate).
   * No persistent toggle state — Copy uses a transient class via JS.
   */
  _actionBtnHtml(action, path, label) {
    return `
      <div class="ma-item">
        <ads-tooltip tooltip-text="${label}" placement="top" no-follow>
          <button slot="anchor"
                  class="ma-btn"
                  type="button"
                  aria-label="${label}"
                  data-action="${action}">
            <svg width="20" height="20" viewBox="0 0 24 24"
                 fill="currentColor" aria-hidden="true" class="ma-icon">
              ${path}
            </svg>
          </button>
        </ads-tooltip>
      </div>
    `;
  }

  /**
   * Builds the More options button wrapped in ads-dropdown.
   * No tooltip — the dropdown itself provides affordance on click.
   * ads-dropdown renders a panel with three sample links below the button.
   */
  _moreBtnHtml() {
    return `
      <div class="ma-item">
        <ads-dropdown class="ma-dropdown" width="160">
          <button slot="trigger"
                  class="ma-btn"
                  type="button"
                  aria-label="More options"
                  data-action="more">
            <svg width="20" height="20" viewBox="0 0 24 24"
                 fill="currentColor" aria-hidden="true" class="ma-icon">
              ${this._iconMore()}
            </svg>
          </button>
          <div data-dropdown-item class="ma-menu-item" tabindex="-1">Sample link 1</div>
          <div data-dropdown-item class="ma-menu-item" tabindex="-1">Sample link 2</div>
          <div data-dropdown-item class="ma-menu-item" tabindex="-1">Sample link 3</div>
        </ads-dropdown>
      </div>
    `;
  }

  // ─── Render ────────────────────────────────────────────────────────────

  _render() {
    this.shadowRoot.innerHTML = `
      <style>${this._styles()}</style>
      <div class="ma-toolbar" role="toolbar" aria-label="Message actions">
        ${this._thumbBtnHtml('like',    this._iconThumbUpOutline(),   this._iconThumbUpFill(),   'Like',    this._liked)}
        ${this._thumbBtnHtml('dislike', this._iconThumbDownOutline(), this._iconThumbDownFill(), 'Dislike', this._disliked)}
        ${this._actionBtnHtml('copy',       this._iconCopy(),       'Copy')}
        ${this._actionBtnHtml('regenerate', this._iconRegenerate(), 'Regenerate')}
        ${this._moreBtnHtml()}
      </div>
    `;
    this._wireEvents();
  }

  // ─── Event wiring ──────────────────────────────────────────────────────

  _wireEvents() {
    const toolbar = this.shadowRoot.querySelector('.ma-toolbar');
    if (!toolbar) return;

    toolbar.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;

      const action = btn.dataset.action;

      if (action === 'like') {
        const next = !this._liked;
        if (next && this._disliked) this.removeAttribute('disliked');
        next ? this.setAttribute('liked', '') : this.removeAttribute('liked');
        this._dispatch('ads-message-like', { active: next });

      } else if (action === 'dislike') {
        const next = !this._disliked;
        if (next && this._liked) this.removeAttribute('liked');
        next ? this.setAttribute('disliked', '') : this.removeAttribute('disliked');
        this._dispatch('ads-message-dislike', { active: next });

      } else if (action === 'copy') {
        // Transient "copying" state — applies brand color for 1.5 s then resets.
        // Directly manipulates the class to avoid a full shadow DOM re-render.
        btn.classList.add('ma-btn--copying');
        setTimeout(() => {
          const current = this.shadowRoot.querySelector('[data-action="copy"]');
          if (current) current.classList.remove('ma-btn--copying');
        }, 1500);
        this._dispatch('ads-message-copy', {});

      } else if (action === 'regenerate') {
        this._dispatch('ads-message-regenerate', {});

      } else if (action === 'more') {
        this._dispatch('ads-message-more', {});
      }
    });
  }

  // ─── Styles ────────────────────────────────────────────────────────────

  _styles() {
    return `
      /* ── Host ───────────────────────────────────────────────────────── */

      :host {
        display: inline-flex;
      }

      /* ── Toolbar row ─────────────────────────────────────────────────── */

      .ma-toolbar {
        display:     flex;
        align-items: center;
        gap:         var(--spacing-4, 4px);
      }

      /* ── Item wrapper — position: relative for tooltip and dropdown ─── */

      .ma-item {
        position: relative;
      }

      /* ── Action button ───────────────────────────────────────────────── */

      .ma-btn {
        display:          flex;
        align-items:      center;
        justify-content:  center;
        width:            var(--spacing-32, 32px);
        height:           var(--spacing-32, 32px);
        background:       none;
        border:           none;
        border-radius:    var(--global-corners-xs, 4px);
        padding:          0;
        cursor:           pointer;
        color:            var(--global-text-body-color-secondary);
        /* Motion: --duration-* tokens already resolve to a time (e.g. 150ms) in
           spec-tokens.css, so they are used directly. Wrapping them in
           calc(... * 1ms) multiplies time by time, which is invalid CSS and
           silently drops the whole transition declaration
           (button hover colours would snap). */
        transition:
          color      var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0.85, 0, 0, 1)),
          background var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0.85, 0, 0, 1));
      }

      .ma-btn:hover {
        background: var(--global-background-surface-secondary);
        color:      var(--global-text-body-color-primary);
      }

      .ma-btn:focus-visible {
        outline:        2px solid var(--global-actioncolor-primary-rested);
        outline-offset: 2px;
      }

      /* ── Outline / filled icon swap ──────────────────────────────────── */
      /* Thumb buttons carry two SVGs. The outline shows at rest;
         the filled version replaces it on hover and when active.          */

      .ma-icon--fill { display: none; }

      /* Hover: swap outline → filled */
      .ma-btn--thumb:hover .ma-icon--out  { display: none; }
      .ma-btn--thumb:hover .ma-icon--fill { display: block; }

      /* Active (liked/disliked): always show filled, brand color */
      .ma-btn--active {
        color: var(--global-actioncolor-primary-rested);
      }
      .ma-btn--active .ma-icon--out  { display: none; }
      .ma-btn--active .ma-icon--fill { display: block; }

      /* Hover while active: keep brand color */
      .ma-btn--active:hover {
        color: var(--global-actioncolor-primary-rested);
      }

      /* ── Copy transient "copying" state ──────────────────────────────── */
      /* Applied by JS for 1.5 s after the copy button is clicked.
         Shows the icon in brand color to signal the action was received.  */

      .ma-btn--copying {
        color: var(--global-actioncolor-primary-rested);
      }
      .ma-btn--copying:hover {
        color: var(--global-actioncolor-primary-rested);
      }

      /* ── ads-dropdown trigger reset ──────────────────────────────────── */
      /* ads-dropdown may apply ::slotted styles to the trigger button.
         The .ma-btn class rules above take precedence via specificity, but
         this ensures no unexpected layout from ads-dropdown's slot styling. */

      .ma-dropdown {
        display: block;
      }

      /* ── Dropdown menu items ─────────────────────────────────────────── */
      /* These items are slotted into ads-dropdown's default panel slot.
         ads-dropdown does not provide default item styles, so we define
         them here. They're still inside our shadow DOM (light DOM of
         ads-dropdown from its own shadow perspective), so this CSS applies. */

      .ma-menu-item {
        display:     block;
        padding:     var(--spacing-8, 8px) var(--spacing-12, 12px);
        font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
        font-size:   var(--typeramp-body-sm-font-size, 14px);
        color:       var(--global-text-body-color-primary);
        cursor:      pointer;
        white-space: nowrap;
        transition:  background var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0.85, 0, 0, 1));
      }

      .ma-menu-item:hover,
      .ma-menu-item:focus {
        background: var(--global-background-surface-secondary);
        outline:    none;
      }
    `;
  }
}

customElements.define('ads-message-actions', AdsMessageActions);
