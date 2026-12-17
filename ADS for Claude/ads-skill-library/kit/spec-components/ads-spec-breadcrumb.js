/**
 * ADS Breadcrumb — <ads-breadcrumb> + <ads-breadcrumb-item>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * A horizontal navigation aid showing the user's current location within the
 * site hierarchy. Links every level above the current page; ends with the
 * current page label as non-interactive text.
 *
 * TWO custom elements are registered in this file:
 *
 *   <ads-breadcrumb>       — the container. Reads <ads-breadcrumb-item> children
 *                            and builds the entire shadow DOM itself.
 *
 *   <ads-breadcrumb-item>  — a lightweight data-holder with no shadow DOM. Carries
 *                            `label` and `href` attributes; any attribute change
 *                            triggers a re-render of the parent <ads-breadcrumb>.
 *
 * Data-holder pattern:
 *   <ads-breadcrumb-item> stores data only — it never renders its own UI.
 *   <ads-breadcrumb> reads the attributes of all its item children and builds
 *   the full breadcrumb list inside its own shadow DOM. This keeps rendering
 *   logic in one place and avoids coordination complexity.
 *
 * Overflow behavior:
 *   When there are 4 or more items the breadcrumb collapses to show only the
 *   first item, an overflow button (•••), and the last item. Clicking the
 *   overflow button expands all items inline. The expanded state is in-memory
 *   only — it resets on page reload or when `size` changes.
 *
 * Dark mode:
 *   Add data-theme="dark" to any ancestor. The CSS custom property cascade
 *   delivers dark-mode token values through the shadow boundary automatically.
 *   No :host-context() or JavaScript required.
 *
 * All sizing tokens in spec-tokens.css are px lengths — always wrapped in
 * var(--X, Npx). Color tokens resolve to CSS color values directly.
 *
 * Usage:
 *   <!-- 1. Load the component (once per page, after spec-tokens.css) -->
 *   <script src="ads-spec-breadcrumb.js"></script>
 *
 *   <!-- 2. Basic 3-item breadcrumb (no overflow) -->
 *   <ads-breadcrumb>
 *     <ads-breadcrumb-item label="Home" href="../../index.html"></ads-breadcrumb-item>
 *     <ads-breadcrumb-item label="Components" href="../../Components.html"></ads-breadcrumb-item>
 *     <ads-breadcrumb-item label="Breadcrumb"></ads-breadcrumb-item>
 *   </ads-breadcrumb>
 *
 *   <!-- 3. Large size (64 px container min-height) -->
 *   <ads-breadcrumb size="lg">
 *     <ads-breadcrumb-item label="Home" href="../../index.html"></ads-breadcrumb-item>
 *     <ads-breadcrumb-item label="Breadcrumb"></ads-breadcrumb-item>
 *   </ads-breadcrumb>
 *
 *   <!-- 4. Overflow — 5 items triggers collapse; click ••• to expand -->
 *   <ads-breadcrumb>
 *     <ads-breadcrumb-item label="Home" href="/"></ads-breadcrumb-item>
 *     <ads-breadcrumb-item label="Components" href="/components.html"></ads-breadcrumb-item>
 *     <ads-breadcrumb-item label="Navigation" href="/navigation.html"></ads-breadcrumb-item>
 *     <ads-breadcrumb-item label="Breadcrumb Patterns" href="/breadcrumb-patterns.html"></ads-breadcrumb-item>
 *     <ads-breadcrumb-item label="Breadcrumb"></ads-breadcrumb-item>
 *   </ads-breadcrumb>
 *
 *   <!-- 5. Dark mode — data-theme="dark" on any ancestor cascades dark tokens -->
 *   <div data-theme="dark">
 *     <ads-breadcrumb>
 *       <ads-breadcrumb-item label="Home" href="/"></ads-breadcrumb-item>
 *       <ads-breadcrumb-item label="Breadcrumb"></ads-breadcrumb-item>
 *     </ads-breadcrumb>
 *   </div>
 */

// =============================================================================
// AdsBreadcrumbItem — lightweight data-holder (no shadow DOM)
// =============================================================================

class AdsBreadcrumbItem extends HTMLElement {

  // ─── Observed attributes ──────────────────────────────────────────────────
  // Changes to label or href notify the parent container to re-render.

  static get observedAttributes() {
    return ['label', 'href'];
  }

  // ─── Attribute accessors ──────────────────────────────────────────────────

  /** @returns {string} The visible label text for this breadcrumb item. */
  get label() {
    return this.getAttribute('label') || '';
  }

  /**
   * @returns {string|null} The href for this item, or null if the attribute is absent.
   *   A null href means this item is the current page and renders as non-interactive text.
   */
  get href() {
    return this.getAttribute('href');
  }

  // ─── Lifecycle ────────────────────────────────────────────────────────────

  attributeChangedCallback() {
    // Notify the nearest parent <ads-breadcrumb> to re-render its shadow DOM
    // whenever label or href changes on this item.
    //
    // Guarded: for attributes present in the initial markup, this callback fires
    // during element upgrade — before the parent has been upgraded (so
    // _buildShadow doesn't exist yet) or before the parent's connectedCallback
    // has attached its shadow root. In both cases the parent's own
    // connectedCallback performs the initial render, so it is safe to skip here.
    if (!this.isConnected) return;
    const parent = this.closest('ads-breadcrumb');
    if (!parent || typeof parent._buildShadow !== 'function') return;
    parent._buildShadow();
  }
}

// =============================================================================
// AdsBreadcrumb — container + shadow DOM renderer
// =============================================================================

class AdsBreadcrumb extends HTMLElement {

  // ─── Observed attributes ──────────────────────────────────────────────────

  static get observedAttributes() {
    return ['size', 'variant'];
  }

  constructor() {
    super();
    // The ads-dropdown element appended to document.body when the overflow panel is open.
    // Null when closed. Managed via _openOverflowDropdown / _removeOverflowDropdown.
    this._overflowDropdown = null;
    // Set to true in mousedown so the click handler knows not to reopen the dropdown
    // immediately after mousedown already closed it (ads-dropdown's outside-click fires
    // in document capture phase before the button's click listener).
    this._suppressNextOpen = false;
  }

  // ─── Attribute accessors ──────────────────────────────────────────────────

  /**
   * @returns {"md"|"lg"} The current size variant. Defaults to "md".
   *   md → 56 px container min-height
   *   lg → 64 px container min-height
   */
  get size() {
    const s = this.getAttribute('size');
    return s === 'lg' ? 'lg' : 'md';
  }

  // ─── Lifecycle ────────────────────────────────────────────────────────────

  connectedCallback() {
    // Attach shadow DOM only once. The guard prevents a second attachShadow()
    // call if the element is removed and re-inserted into the DOM.
    if (!this.shadowRoot) {
      this.attachShadow({ mode: 'open' });
    }
    this._buildShadow();

    // Watch for <ads-breadcrumb-item> children being added or removed so the
    // rendered list stays in sync with the light DOM without requiring a full
    // page reload. Also close any open overflow dropdown before rebuilding.
    this._observer = new MutationObserver(() => {
      this._removeOverflowDropdown();
      this._buildShadow();
    });
    this._observer.observe(this, { childList: true });
  }

  disconnectedCallback() {
    // Clean up the MutationObserver and any managed ads-dropdown to prevent
    // memory leaks and orphaned DOM nodes when the element is removed.
    if (this._observer) {
      this._observer.disconnect();
    }
    this._removeOverflowDropdown();
  }

  attributeChangedCallback() {
    if (this.isConnected) {
      // Close and remove any open overflow dropdown, then rebuild.
      this._removeOverflowDropdown();
      this._buildShadow();
    }
  }

  // ─── Private — rendering ─────────────────────────────────────────────────

  /**
   * Reads all <ads-breadcrumb-item> children into a plain data array, then
   * rebuilds the entire shadow DOM from scratch.
   * Called on connect, attribute change, child list mutation, and overflow click.
   */
  _buildShadow() {
    // No shadow root yet means connectedCallback hasn't run (e.g. called from
    // attributeChangedCallback during upgrade, or by a child item). The initial
    // render happens in connectedCallback, so there is nothing to do yet.
    if (!this.shadowRoot) return;

    // Collect { label, href } from every <ads-breadcrumb-item> child in DOM order.
    const items = Array.from(this.querySelectorAll('ads-breadcrumb-item'))
      .map(el => ({ label: el.label, href: el.href }));

    this.shadowRoot.innerHTML = `<style>${this._css()}</style>${this._html(items)}`;

    // Wire up the overflow button and panel after innerHTML is set (each call replaces the node).
    this._attachOverflowListener(items);
  }

  /**
   * Generates the full <nav> markup for the breadcrumb.
   *
   * Collapse logic:
   *   - 1-3 items: render all items in order
   *   - 4+ items: render first -> overflow button (with panel when open) -> last
   *
   * The LAST item is always the current page — rendered as non-interactive
   * <span aria-current="page"> regardless of whether it has an href.
   *
   * @param {{ label: string, href: string|null }[]} items
   * @returns {string} HTML string for the <nav> element
   */
  _html(items) {
    const size = this.size;
    let listItems = '';

    if (items.length <= 3) {
      // ── Show all items ─────────────────────────────────────────────────────
      items.forEach((item, index) => {
        const isLast = index === items.length - 1;

        if (isLast) {
          // Last item is always the current page — render as non-interactive text.
          listItems += `
            <li class="breadcrumb__item">
              <span class="breadcrumb__item--current" aria-current="page">${this._escape(item.label)}</span>
            </li>`;
        } else if (item.href) {
          // Non-last item with an href — render as a navigable link.
          listItems += `
            <li class="breadcrumb__item">
              <a class="breadcrumb__link" href="${this._escapeAttr(item.href)}">${this._escape(item.label)}</a>
            </li>`;
        } else {
          // Non-last item without an href — still non-interactive, but in sequence.
          listItems += `
            <li class="breadcrumb__item">
              <span class="breadcrumb__item--current" aria-current="page">${this._escape(item.label)}</span>
            </li>`;
        }

        // Insert a chevron separator after every item except the last.
        if (!isLast) {
          listItems += this._renderSeparator();
        }
      });

    } else {
      // Overflow collapsed: first item -> overflow dropdown -> last item
      const first = items[0];
      const last  = items[items.length - 1];

      // First item — link if it has an href, current span otherwise.
      if (first.href) {
        listItems += `
          <li class="breadcrumb__item">
            <a class="breadcrumb__link" href="${this._escapeAttr(first.href)}">${this._escape(first.label)}</a>
          </li>`;
      } else {
        listItems += `
          <li class="breadcrumb__item">
            <span class="breadcrumb__item--current" aria-current="page">${this._escape(first.label)}</span>
          </li>`;
      }

      // Separator before the overflow button.
      listItems += this._renderSeparator();

      // Overflow button — clicking opens an ads-dropdown appended to document.body.
      // aria-expanded is toggled by JS (_attachOverflowListener / _openOverflowDropdown).
      // aria-haspopup="listbox" tells screen readers a listbox panel will open.
      listItems += `
        <li class="breadcrumb__overflow-wrap">
          <button class="breadcrumb__overflow-btn"
                  aria-label="Show hidden breadcrumb items"
                  aria-expanded="false"
                  aria-haspopup="listbox">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <!-- Material Symbols: more_horiz -->
              <path d="M6 10c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm12 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm-6 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
            </svg>
          </button>
        </li>`;

      // Separator after the overflow button, before the last item.
      listItems += this._renderSeparator();

      // Last item — always the current page.
      listItems += `
        <li class="breadcrumb__item">
          <span class="breadcrumb__item--current" aria-current="page">${this._escape(last.label)}</span>
        </li>`;
    }

    return `
      <nav class="breadcrumb breadcrumb--${size}" aria-label="Breadcrumb">
        <ol class="breadcrumb__list">
          ${listItems}
        </ol>
      </nav>`;
  }

  /**
   * Returns the SVG chevron separator list item.
   * aria-hidden="true" on both the <li> and <svg> — the separator is decorative
   * and must not be read aloud by screen readers.
   * @returns {string}
   */
  _renderSeparator() {
    return `
      <li class="breadcrumb__separator" aria-hidden="true">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M9 18L15 12L9 6" stroke="currentColor" stroke-width="2"
                stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </li>`;
  }

  /**
   * Finds the overflow button in the shadow root and attaches event listeners.
   * Must be called after every _buildShadow() call because innerHTML replaces
   * the old button node, wiping any previously attached event listeners.
   *
   * Toggle logic uses mousedown + click to work around shadow DOM event retargeting:
   * ads-dropdown's outside-click listener (document capture phase) fires before the
   * button's click listener, so by click-time the dropdown is already hidden.
   * mousedown fires first and captures the "was open" state before that happens.
   *
   * @param {{ label: string, href: string|null }[]} items — full item list
   */
  _attachOverflowListener(items) {
    const btn = this.shadowRoot.querySelector('.breadcrumb__overflow-btn');
    if (!btn) return;

    // Hidden items: everything between the first and last in the full list.
    const hiddenItems = items.slice(1, items.length - 1);
    if (!hiddenItems.length) return;

    btn.addEventListener('mousedown', () => {
      // If the dropdown is currently open, close it and set the suppress flag so
      // the click handler (which fires after ads-dropdown's outside-click closes it)
      // knows not to reopen it.
      if (this._overflowDropdown && this._overflowDropdown._visible) {
        this._overflowDropdown.hide();
        this._suppressNextOpen = true;
      }
    });

    btn.addEventListener('click', () => {
      if (this._suppressNextOpen) {
        this._suppressNextOpen = false;
        return;
      }
      this._openOverflowDropdown(btn, hiddenItems);
    });
  }

  /**
   * Creates and opens an <ads-dropdown> anchored to the overflow button.
   * The dropdown is appended to document.body and positioned with position:fixed
   * so it is unaffected by any CSS stacking context inside the breadcrumb.
   * The panel opens at top: calc(100% + 4px) relative to the zero-size anchor,
   * which places it 4 px below the overflow button's bottom edge.
   *
   * @param {HTMLElement} btn - The overflow button element (in shadow DOM)
   * @param {{ label: string, href: string|null }[]} hiddenItems
   */
  _openOverflowDropdown(btn, hiddenItems) {
    this._removeOverflowDropdown();

    const rect = btn.getBoundingClientRect();

    const dd = document.createElement('ads-dropdown');
    // Width in px — enough for labels up to ~25 chars at 16px.
    dd.setAttribute('width', '200');

    // The dropdown is appended to document.body so it sits outside the breadcrumb's
    // ancestor hierarchy. Mirror the dark-mode context explicitly so the panel
    // renders with the correct token set — check the breadcrumb element itself
    // and all its light-DOM ancestors for a data-theme="dark" attribute.
    if (this.closest('[data-theme="dark"]')) {
      dd.setAttribute('data-theme', 'dark');
    }

    // Position: absolute (document-relative) anchor at the bottom-left of the
    // overflow button. Adding window.scrollY/X converts viewport coordinates
    // (from getBoundingClientRect) to document coordinates so the dropdown
    // scrolls with the page rather than staying fixed to the viewport.
    // Width and height are 0 so the panel's top: calc(100% + 4px) resolves to
    // exactly 4px below the button's bottom edge — the standard ADS panel offset.
    dd.style.cssText = [
      'position: absolute',
      `top: ${rect.bottom + window.scrollY}px`,
      `left: ${rect.left + window.scrollX}px`,
      'width: 0',
      'height: 0',
      'z-index: 1000',
    ].join('; ');

    hiddenItems.forEach(item => {
      if (item.href) {
        const a = document.createElement('a');
        a.setAttribute('data-dropdown-item', '');
        a.setAttribute('tabindex', '-1');
        a.setAttribute('href', item.href);
        a.style.textDecoration = 'none'; // Override browser default underline
        a.textContent = item.label;
        dd.appendChild(a);
      } else {
        // Item without an href — show as disabled non-navigable label.
        const span = document.createElement('span');
        span.setAttribute('data-dropdown-item', '');
        span.setAttribute('tabindex', '-1');
        span.setAttribute('aria-disabled', 'true');
        span.style.opacity = '0.5';
        span.style.pointerEvents = 'none';
        span.textContent = item.label;
        dd.appendChild(span);
      }
    });

    document.body.appendChild(dd);
    this._overflowDropdown = dd;

    // Reflect open state on the overflow button for the aria-expanded CSS rule.
    btn.setAttribute('aria-expanded', 'true');

    dd.show();

    // When ads-dropdown closes (outside click, Escape, item selection) clean up.
    dd.addEventListener('ads-close', () => {
      btn.setAttribute('aria-expanded', 'false');
      // Defer removal so any item click navigation can complete before the node goes.
      setTimeout(() => this._removeOverflowDropdown(), 0);
    }, { once: true });
  }

  /**
   * Removes the managed ads-dropdown from document.body and clears the reference.
   * Safe to call even when no dropdown is currently open.
   */
  _removeOverflowDropdown() {
    if (this._overflowDropdown) {
      this._overflowDropdown.remove();
      this._overflowDropdown = null;
    }
  }

  // ─── Private — CSS ────────────────────────────────────────────────────────

  /**
   * Returns the component's encapsulated stylesheet.
   * All sizing tokens are px lengths — use var(--X, Npx) directly.
   * Color tokens resolve to CSS color values and are used directly.
   * Note: the separator color token has an intentional typo — "seperator" not
   * "separator" — matching the Figma variable name exactly.
   * @returns {string}
   */
  _css() {
    return `
      /* ── Host ────────────────────────────────────────────────────────────── */

      :host {
        display: block;
        background: var(--breadcrumb-container-background, transparent);
      }

      /* ── Size variants — min-height from token (px, used directly) ────── */

      .breadcrumb {
        min-height: var(--breadcrumb-container-height-md, 56px);
      }
      .breadcrumb--lg {
        min-height: var(--breadcrumb-container-height-lg, 64px);
      }

      /* ── Nav container ───────────────────────────────────────────────────── */

      nav.breadcrumb {
        display: flex;
        align-items: center;
        padding-top:    var(--breadcrumb-container-padding-top, 8px);
        padding-bottom: var(--breadcrumb-container-padding-bottom, 8px);
      }

      /* ── Ordered list — horizontal strip of items and separators ─────────── */

      .breadcrumb__list {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        list-style: none;
        margin: 0;
        padding: 0;
        gap: var(--breadcrumb-item-spacing, 4px);
      }

      /* ── Individual list item wrapper ────────────────────────────────────── */

      .breadcrumb__item {
        display: flex;
        align-items: center;
        height: var(--breadcrumb-item-height, 48px);
      }

      /* ── Ancestor page link ──────────────────────────────────────────────── */

      .breadcrumb__link {
        font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
        font-size:   var(--typeramp-body-sm-font-size, 14px);
        line-height: var(--typeramp-body-sm-line-height, 22px);
        font-weight: 400;
        color: var(--breadcrumb-text-color-rested);
        text-decoration: underline;
        text-underline-offset: 2px;
        transition: color var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1));
      }

      .breadcrumb__link:hover {
        color: var(--breadcrumb-text-color-hover);
      }

      /* ── Current page label (non-interactive) ────────────────────────────── */

      .breadcrumb__item--current {
        font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
        font-size:   var(--typeramp-body-sm-font-size, 14px);
        line-height: var(--typeramp-body-sm-line-height, 22px);
        font-weight: 600;
        color: var(--breadcrumb-text-color-current);
      }

      /* ── Chevron separator ───────────────────────────────────────────────── */
      /* Token name has intentional typo: --breadcrumb-seperator-color          */
      /* (matches Figma variable name — do not correct the spelling).            */

      .breadcrumb__separator {
        display: flex;
        align-items: center;
        color: var(--breadcrumb-seperator-color);
        flex-shrink: 0;
        pointer-events: none;
        user-select: none;
      }

      /* ── Overflow button wrapper — position: relative anchors the panel ──── */

      .breadcrumb__overflow-wrap {
        display: flex;
        align-items: center;
        height: var(--breadcrumb-item-height, 48px);
        position: relative;
      }

      /* ── Overflow button (•••) ───────────────────────────────────────────── */

      .breadcrumb__overflow-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        width:  var(--breadcrumb-overflow-width, 48px);
        height: var(--breadcrumb-overflow-height, 48px);
        background: var(--breadcrumb-overflow-background-rested, transparent);
        border: none;
        border-radius: var(--global-corners-xs, 4px);
        cursor: pointer;
        color: var(--breadcrumb-text-color-rested);
        transition: background var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1)), color var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1));
      }

      .breadcrumb__overflow-btn:hover {
        background: var(--breadcrumb-overflow-background-hover, transparent);
        color: var(--breadcrumb-text-color-hover);
      }

      /* Active state while the dropdown panel is open. */
      .breadcrumb__overflow-btn[aria-expanded="true"] {
        background: var(--breadcrumb-overflow-background-selected);
        color: var(--breadcrumb-text-color-selected);
      }

      .breadcrumb__overflow-btn:focus-visible {
        outline: 2px solid var(--global-border-color-focus, #A100FF);
        outline-offset: 2px;
      }

      /* ── Inverse variant — all text maps to white (use on dark/brand surfaces) */

      :host([variant="inverse"]) .breadcrumb__link {
        color: var(--color-white, #FFFFFF);
      }

      :host([variant="inverse"]) .breadcrumb__link:hover {
        color: rgba(255, 255, 255, 0.75);
      }

      :host([variant="inverse"]) .breadcrumb__item--current {
        color: var(--color-white, #FFFFFF);
      }

      /* Separator at reduced opacity so it recedes behind the text */
      :host([variant="inverse"]) .breadcrumb__separator {
        color: rgba(255, 255, 255, 0.5);
      }

      :host([variant="inverse"]) .breadcrumb__overflow-btn {
        color: var(--color-white, #FFFFFF);
      }

      :host([variant="inverse"]) .breadcrumb__overflow-btn:hover {
        background: rgba(255, 255, 255, 0.1);
        color: var(--color-white, #FFFFFF);
      }

      :host([variant="inverse"]) .breadcrumb__overflow-btn[aria-expanded="true"] {
        background: rgba(255, 255, 255, 0.15);
        color: var(--color-white, #FFFFFF);
      }

      :host([variant="inverse"]) .breadcrumb__overflow-btn:focus-visible {
        outline-color: rgba(255, 255, 255, 0.8);
      }

    `;
  }

  // ─── Private — utility ────────────────────────────────────────────────────

  /**
   * HTML-escapes a string for safe insertion into element text content (innerHTML).
   * Prevents XSS injection via the label attribute.
   * @param {string} str
   * @returns {string}
   */
  _escape(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /**
   * Escapes a string for safe use as an HTML attribute value (double-quoted context).
   * Used for href values to prevent attribute-injection attacks.
   * @param {string} str
   * @returns {string}
   */
  _escapeAttr(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;');
  }
}

// =============================================================================
// Registration
// =============================================================================

// Register <ads-breadcrumb-item> first — <ads-breadcrumb> references it in
// querySelectorAll. Both elements are available synchronously after the script loads.
customElements.define('ads-breadcrumb-item', AdsBreadcrumbItem);
customElements.define('ads-breadcrumb', AdsBreadcrumb);
