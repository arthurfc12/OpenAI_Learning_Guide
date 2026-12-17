/**
 * ads-autocomplete — ADS Autocomplete panel web component
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * Renders a search-history and trending-terms dropdown panel. Designed to
 * pair with ads-search: the consumer shows/hides this panel by toggling the
 * `open` boolean attribute, and drives its content by setting the `history`
 * and `trending` pipe-separated attributes.
 *
 * All visual values are sourced from CSS custom properties defined in
 * spec-tokens.css — they cascade through the shadow boundary automatically,
 * so no token values are hard-coded here.
 *
 * Attributes:
 *   open      boolean (presence = panel open, absence = display:none)
 *             Consumer toggles this attribute to show/hide the panel.
 *   size      "sm" | "md"   default: "md"
 *             SM = 32px item height, MD = 48px item height.
 *   history   pipe-separated string  e.g. "benefits|one ui for ai document"
 *             Previous search terms. If empty/absent, no history section renders.
 *   trending  pipe-separated string  e.g. "iveco group n.v|marriott|walmart"
 *             Trending search terms. If empty/absent, no trending section renders.
 *
 * Events (all bubbles: true, composed: true):
 *   ads-autocomplete-select  detail: { value: string, type: 'history'|'trending' }
 *     Fired when a history or trending item is activated (click or Enter/Space).
 *   ads-autocomplete-remove  detail: { value: string }
 *     Fired when the Remove button on a history item is clicked or activated.
 *   ads-autocomplete-clear   (no detail)
 *     Fired when the "Clear Search History" header button is activated.
 *
 * Token dependencies:
 *   --global-background-surface-primary        panel background
 *   --global-background-surface-secondary      item hover / focus / selected background
 *   --global-border-color-200          section divider line
 *   --shadow-md                        panel drop shadow
 *   --font-brand                       all text font-family
 *   --typeramp-uitext-md-font-size     item/button text at MD size (16px)
 *   --typeramp-uitext-sm-font-size     item/button text at SM size (14px)
 *   --typeramp-eyebrow-sm-font-size    TOP TRENDING label at MD size (14px)
 *   --typeramp-eyebrow-xs-font-size    TOP TRENDING label at SM size (12px)
 *   --global-text-body-color-primary   item text color and TOP TRENDING label color
 *   --global-text-body-color-secondary Remove button text color
 *   --global-text-body-color-tertiary  history icon color; "Clear search history" color
 *   --global-actioncolor-primary-rested item focus outline color
 */

class AdsAutocomplete extends HTMLElement {

  // ─── Observed attributes ─────────────────────────────────────────────
  // Any change to these attributes triggers attributeChangedCallback → re-render.
  // `open` is a boolean presence attribute; `history` and `trending` are
  // pipe-separated strings that drive the two content sections.

  static get observedAttributes() {
    return ['open', 'size', 'history', 'trending'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  // ─── Typed attribute getters ─────────────────────────────────────────

  /** Boolean — panel is open when this attribute is present. */
  get _open()     { return this.hasAttribute('open'); }

  /** "sm" | "md" — controls item row height. MD (48px) is the default. */
  get _size()     { return this.getAttribute('size') || 'md'; }

  /** Splits the pipe-separated history string into a trimmed array. */
  get _history()  { return this._parseList('history'); }

  /** Splits the pipe-separated trending string into a trimmed array. */
  get _trending() { return this._parseList('trending'); }

  // ─── Lifecycle ───────────────────────────────────────────────────────

  connectedCallback() {
    this._render();
  }

  attributeChangedCallback() {
    // Only re-render if the shadow root already has content (avoids
    // a render before connectedCallback fires on initial attribute set).
    if (this.shadowRoot.childElementCount) {
      this._render();
    }
  }

  // ─── Helpers ─────────────────────────────────────────────────────────

  /**
   * Parses a pipe-separated attribute value into a clean array.
   * Empty strings and whitespace-only segments are filtered out.
   */
  _parseList(attrName) {
    const val = this.getAttribute(attrName) || '';
    if (!val.trim()) return [];
    return val.split('|').map(s => s.trim()).filter(Boolean);
  }

  /**
   * HTML-escapes a string before inserting into innerHTML.
   * Replaces &, <, >, " to prevent XSS-style injection from attribute values.
   */
  _escape(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /**
   * Dispatches a custom event from the host element.
   * All events bubble and are composed (cross shadow boundary).
   */
  _dispatch(name, detail) {
    this.dispatchEvent(new CustomEvent(name, {
      bubbles: true,
      composed: true,
      detail: detail || {}
    }));
  }

  // ─── Render ──────────────────────────────────────────────────────────
  // Builds the shadow DOM from scratch on every attribute change.
  // Sections are conditional: history section only when _history is non-empty,
  // trending section only when _trending is non-empty, divider only when both
  // sections are present simultaneously.

  _render() {
    const historyItems  = this._history;
    const trendingItems = this._trending;
    const hasHistory    = historyItems.length > 0;
    const hasTrending   = trendingItems.length > 0;

    // ── History icon SVG ───────────────────────────────────────────────
    // Material Sharp "history" icon from ui-icons/action/history/materialiconssharp/24px.svg.
    // Size is controlled by CSS (.ac-history-icon): 20×20 at MD, 16×16 at SM.
    // fill="currentColor" inherits --global-text-body-color-tertiary from the class.
    const historyIconSvg = `
      <svg viewBox="0 0 24 24"
           fill="currentColor" aria-hidden="true" class="ac-history-icon">
        <path d="M13 3c-4.97 0-9 4.03-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42C8.27 19.99 10.51 21 13 21c4.97 0 9-4.03 9-9s-4.03-9-9-9zm-1 5v5l4.25 2.52.77-1.29-3.52-2.09V8H12z"/>
      </svg>
    `;

    // ── History section HTML ───────────────────────────────────────────
    // Only renders when hasHistory is true.
    // "Clear Search History" header link is right-aligned via flex row.
    // Each item: icon + text + Remove button (Remove is opacity:0 at rest,
    // revealed on row hover or focus-within so keyboard users can reach it).
    let historySectionHtml = '';
    if (hasHistory) {
      const itemsHtml = historyItems.map(term => `
        <div class="ac-item"
             role="option"
             tabindex="0"
             aria-selected="false"
             data-type="history"
             data-value="${this._escape(term)}">
          ${historyIconSvg}
          <span class="ac-item__text">${this._escape(term)}</span>
          <button class="ac-remove-btn"
                  type="button"
                  aria-label="Remove ${this._escape(term)} from search history"
                  data-value="${this._escape(term)}">Remove</button>
        </div>
      `).join('');

      historySectionHtml = `
        <div class="ac-section ac-section--history">
          ${itemsHtml}
          <div class="ac-header">
            <button class="ac-clear-btn" type="button" aria-label="Clear search history">
              Clear search history
            </button>
          </div>
        </div>
      `;
    }

    // ── Section divider ────────────────────────────────────────────────
    // Only renders when both sections are present — separates history from trending.
    const dividerHtml = (hasHistory && hasTrending)
      ? `<div class="ac-divider" role="separator" aria-hidden="true"></div>`
      : '';

    // ── Trending section HTML ──────────────────────────────────────────
    // Only renders when hasTrending is true.
    // Items are indented 36px (12px panel-padding + 16px icon + 8px gap)
    // to align visually with history item text — no icon for trending items.
    // The indent is achieved by the .ac-trending-item padding-left token.
    let trendingSectionHtml = '';
    if (hasTrending) {
      const itemsHtml = trendingItems.map(term => `
        <div class="ac-trending-item"
             role="option"
             tabindex="0"
             aria-selected="false"
             data-type="trending"
             data-value="${this._escape(term)}">
          <span class="ac-item__text">${this._escape(term)}</span>
        </div>
      `).join('');

      trendingSectionHtml = `
        <div class="ac-section ac-section--trending">
          <div class="ac-trending-label" aria-label="Top trending searches">TOP TRENDING</div>
          ${itemsHtml}
        </div>
      `;
    }

    // ── Assemble shadow DOM ────────────────────────────────────────────
    this.shadowRoot.innerHTML = `
      <style>${this._styles()}</style>
      <div class="ac-panel" role="listbox" aria-label="Search suggestions">
        ${historySectionHtml}
        ${dividerHtml}
        ${trendingSectionHtml}
      </div>
    `;

    // Wire interactive events after the DOM is in place.
    this._wireEvents();
  }

  // ─── Event wiring ────────────────────────────────────────────────────
  // Uses event delegation on the panel root rather than per-item listeners.
  // This avoids stale listeners after re-renders because _render() replaces
  // the entire shadow DOM and _wireEvents() re-attaches fresh listeners.

  _wireEvents() {
    const panel = this.shadowRoot.querySelector('.ac-panel');
    if (!panel) return;

    // ── Click delegation ─────────────────────────────────────────────
    panel.addEventListener('click', (e) => {

      // "Clear Search History" button — no detail payload.
      if (e.target.closest('.ac-clear-btn')) {
        this._dispatch('ads-autocomplete-clear', null);
        return;
      }

      // Remove button on a history item — stop propagation so the parent
      // option row doesn't also fire ads-autocomplete-select.
      const removeBtn = e.target.closest('.ac-remove-btn');
      if (removeBtn) {
        e.stopPropagation();
        this._dispatch('ads-autocomplete-remove', { value: removeBtn.dataset.value });
        return;
      }

      // History or trending item row — select the term.
      const item = e.target.closest('[role="option"]');
      if (item) {
        // Update aria-selected visually before dispatching (optional UX feedback).
        panel.querySelectorAll('[role="option"]').forEach(el => el.setAttribute('aria-selected', 'false'));
        item.setAttribute('aria-selected', 'true');
        this._dispatch('ads-autocomplete-select', {
          value: item.dataset.value,
          type:  item.dataset.type
        });
      }
    });

    // ── Keyboard delegation ──────────────────────────────────────────
    panel.addEventListener('keydown', (e) => {
      const target      = e.target;
      const clearBtn    = target.closest('.ac-clear-btn');
      const removeBtn   = target.closest('.ac-remove-btn');
      const item        = target.closest('[role="option"]');
      const allItems    = [...panel.querySelectorAll('[role="option"]')];

      // Enter / Space — activate the focused element.
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (clearBtn) {
          this._dispatch('ads-autocomplete-clear', null);
        } else if (removeBtn) {
          e.stopPropagation();
          this._dispatch('ads-autocomplete-remove', { value: removeBtn.dataset.value });
        } else if (item) {
          allItems.forEach(el => el.setAttribute('aria-selected', 'false'));
          item.setAttribute('aria-selected', 'true');
          this._dispatch('ads-autocomplete-select', {
            value: item.dataset.value,
            type:  item.dataset.type
          });
        }
        return;
      }

      // ArrowDown / ArrowUp — move keyboard focus between option rows.
      // Only fires when focus is on a role="option" row (not on the clear or
      // remove buttons, where arrow keys are not expected to navigate).
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && item) {
        e.preventDefault();
        const currentIdx = allItems.indexOf(item);
        const nextIdx = e.key === 'ArrowDown'
          ? Math.min(currentIdx + 1, allItems.length - 1)
          : Math.max(currentIdx - 1, 0);
        if (nextIdx !== currentIdx) {
          // Update aria-selected tracking.
          allItems.forEach(el => el.setAttribute('aria-selected', 'false'));
          allItems[nextIdx].setAttribute('aria-selected', 'true');
          allItems[nextIdx].focus();
        }
      }
    });
  }

  // ─── Styles ──────────────────────────────────────────────────────────
  // All var(--*) references resolve from the host document's spec-tokens.css —
  // CSS custom properties cascade through shadow boundaries automatically.
  // No raw hex or px values — spacing uses var(--spacing-N, Npx)
  // and font sizes use var(--typeramp-*) per ADS rules.

  _styles() {
    return `
      /* ── Host visibility — driven by the open boolean attribute ──── */
      /* When open is absent the panel is completely hidden (no layout space).
         When open is present the panel becomes a block-level container. */

      :host        { display: none; }
      :host([open]) { display: block; }

      /* ── Panel shell ─────────────────────────────────────────────── */
      /* Square corners (no border-radius) per ADS autocomplete spec.
         Shadow-md provides the multi-layer elevation drop shadow.      */

      .ac-panel {
        background:     var(--global-background-surface-primary);
        border:         1px solid transparent;
        box-shadow:     var(--shadow-md);
        border-radius:  0;
        overflow:       hidden;
        padding-top:    var(--spacing-8, 8px);
        padding-bottom: var(--spacing-8, 8px);
      }

      /* ── Section groupings ──────────────────────────────────────── */
      /* Each section (history, trending) is a block container with no
         extra padding — individual items carry their own padding.     */

      .ac-section {
        display: block;
      }

      /* ── History footer row ──────────────────────────────────────── */
      /* "Clear search history" sits below the history items, left-aligned,
         in tertiary neutral color — not a brand action color.            */

      .ac-header {
        display:          flex;
        align-items:      center;
        justify-content:  flex-start;
        min-height:       var(--spacing-48, 48px);
        padding:          0 var(--spacing-12, 12px);
      }

      :host([size="sm"]) .ac-header {
        min-height: var(--spacing-32, 32px);
      }

      /* "Clear search history" — sentence-case, tertiary text color.
         Animated underline on hover draws left-to-right via ::after.    */

      .ac-clear-btn {
        position:     relative;
        font-family:  var(--font-brand, 'Graphik', Arial, sans-serif);
        font-size:    var(--typeramp-uitext-md-font-size, 16px);
        color:        var(--global-text-body-color-tertiary);
        text-decoration: none;
        background:   none;
        border:       none;
        padding:      0;
        cursor:       pointer;
        line-height:  1;
      }

      :host([size="sm"]) .ac-clear-btn {
        font-size: var(--typeramp-uitext-sm-font-size, 14px);
      }

      .ac-clear-btn::after {
        content:          '';
        position:         absolute;
        left:             0;
        bottom:           -1px;
        width:            100%;
        height:           1px;
        background:       currentColor;
        transform:        scaleX(0);
        transform-origin: left center;
        /* Motion: --duration-* tokens already resolve to a time (e.g. 150ms) in
           spec-tokens.css, so they are used directly. Wrapping them in
           calc(... * 1ms) multiplies time by time, which is invalid CSS and
           silently drops the whole transition declaration
           (clear/remove button accent bars and fades would snap). */
        transition:       transform var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0.85, 0, 0, 1));
      }

      .ac-clear-btn:hover::after { transform: scaleX(1); }

      .ac-clear-btn:focus-visible {
        outline:        2px solid var(--global-text-body-color-tertiary);
        outline-offset: 2px;
        border-radius:  1px;
      }

      /* ── Option rows — shared between history and trending ────────── */
      /* 32px minimum height; items align via flexbox.
         Hover and aria-selected share the same background token. */

      .ac-item,
      .ac-trending-item {
        display:        flex;
        align-items:    center;
        min-height:     var(--spacing-48, 48px);
        padding:        0 var(--spacing-12, 12px);
        gap:            var(--spacing-8, 8px);
        cursor:         pointer;
        font-family:    var(--font-brand, 'Graphik', Arial, sans-serif);
        font-size:      var(--typeramp-uitext-md-font-size, 16px);
        color:          var(--global-text-body-color-primary);
        /* No outline by default — focus-visible handled below */
        outline:        none;
        user-select:    none;
      }

      /* SM size variant — 32px item rows, SM UI text */

      :host([size="sm"]) .ac-item,
      :host([size="sm"]) .ac-trending-item {
        min-height: var(--spacing-32, 32px);
        font-size:  var(--typeramp-uitext-sm-font-size, 14px);
      }

      .ac-item:hover,
      .ac-trending-item:hover,
      .ac-item[aria-selected="true"],
      .ac-trending-item[aria-selected="true"] {
        background: var(--global-background-surface-secondary);
      }

      /* Focus ring is drawn inset (outline-offset: -2px) so it doesn't
         overflow into adjacent rows. Uses the primary action color token. */

      .ac-item:focus-visible,
      .ac-trending-item:focus-visible {
        outline:        2px solid var(--global-actioncolor-primary-rested);
        outline-offset: -2px;
        background:     var(--global-background-surface-secondary);
      }

      /* ── History icon ─────────────────────────────────────────────── */
      /* MD = 20px, SM = 16px. Size is controlled here (not on the SVG element)
         so the CSS attribute selector on :host drives both sizes cleanly.
         flex-shrink: 0 keeps the icon from compressing when text is long. */

      .ac-history-icon {
        width:        var(--spacing-20, 20px);
        height:       var(--spacing-20, 20px);
        color:        var(--global-text-body-color-tertiary);
        flex-shrink:  0;
      }

      :host([size="sm"]) .ac-history-icon {
        width:  var(--spacing-16, 16px);
        height: var(--spacing-16, 16px);
      }

      /* ── Item text ────────────────────────────────────────────────── */
      /* flex: 1 pushes the Remove button to the right edge.
         overflow hidden + ellipsis for long search terms.              */

      .ac-item__text {
        flex:          1;
        overflow:      hidden;
        text-overflow: ellipsis;
        white-space:   nowrap;
      }

      /* ── Remove button ────────────────────────────────────────────── */
      /* Hidden at rest (opacity: 0), revealed on row hover or focus-within
         so keyboard users tabbing to the remove button also see it.
         On hover of the button itself, a 1px underline draws from left to right
         via a ::after pseudo-element and scaleX transform.              */

      .ac-remove-btn {
        position:     relative;
        opacity:      0;
        transition:   opacity var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0.85, 0, 0, 1));
        font-family:  var(--font-brand, 'Graphik', Arial, sans-serif);
        font-size:    var(--typeramp-uitext-md-font-size, 16px);
        color:        var(--global-text-body-color-secondary);
        text-decoration: none;
        background:   none;
        border:       none;
        padding:      0;
        cursor:       pointer;
        flex-shrink:  0;
        white-space:  nowrap;
        line-height:  1;
      }

      :host([size="sm"]) .ac-remove-btn {
        font-size: var(--typeramp-uitext-sm-font-size, 14px);
      }

      .ac-remove-btn::after {
        content:          '';
        position:         absolute;
        left:             0;
        bottom:           -1px;
        width:            100%;
        height:           1px;
        background:       currentColor;
        transform:        scaleX(0);
        transform-origin: left center;
        transition:       transform var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0.85, 0, 0, 1));
      }

      .ac-remove-btn:hover::after { transform: scaleX(1); }

      /* Reveal Remove when the parent row is hovered or focused (focus-within
         catches both: the item row itself and the Remove button inside it). */

      .ac-item:hover .ac-remove-btn,
      .ac-item:focus-within .ac-remove-btn {
        opacity: 1;
      }

      .ac-remove-btn:focus-visible {
        outline:        2px solid var(--global-actioncolor-primary-rested);
        outline-offset: 2px;
        border-radius:  1px;
      }

      /* ── Section divider ──────────────────────────────────────────── */
      /* 1px horizontal rule between the history section and the trending
         section. Only rendered when both sections are present.         */

      .ac-divider {
        height:     1px;
        background: var(--global-border-color-200);
        margin:     var(--spacing-8, 8px) 0;
      }

      /* ── TOP TRENDING label ───────────────────────────────────────── */
      /* MD = eyebrow-sm (14px), SM = eyebrow-xs (12px). Uppercase, heavy
         letter-spacing, body-primary color per ADS eyebrow treatment.  */

      .ac-trending-label {
        font-family:     var(--font-brand, 'Graphik', Arial, sans-serif);
        font-size:       var(--typeramp-eyebrow-sm-font-size, 14px);
        font-weight:     var(--font-weight-semibold, 600);
        letter-spacing:  0.1em;
        text-transform:  uppercase;
        color:           var(--global-text-body-color-primary);
        padding:         var(--spacing-8, 8px) var(--spacing-12, 12px) var(--spacing-4, 4px);
      }

      :host([size="sm"]) .ac-trending-label {
        font-size: var(--typeramp-eyebrow-xs-font-size, 12px);
      }

      /* ── Trending items — indented alignment ─────────────────────── */
      /* Trending rows have no icon, but must align their text with the
         text of history rows. MD: 12 + 20 (icon) + 8 = 40px.
         SM: 12 + 16 (icon) + 8 = 36px. */

      .ac-trending-item {
        padding-left: calc((var(--spacing-12, 12px) + var(--spacing-20, 20px) + var(--spacing-8, 8px)));
      }

      :host([size="sm"]) .ac-trending-item {
        padding-left: calc((var(--spacing-12, 12px) + var(--spacing-16, 16px) + var(--spacing-8, 8px)));
      }
    `;
  }
}

// Register as <ads-autocomplete> — mirrors customElements.define('ads-*', ...)
// from the other component files in this project.
customElements.define('ads-autocomplete', AdsAutocomplete);
