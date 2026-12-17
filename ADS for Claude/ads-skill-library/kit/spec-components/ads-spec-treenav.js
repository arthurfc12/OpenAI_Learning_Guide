/**
 * ADS Tree Nav — <ads-treenav> + <ads-treenav-item>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * A hierarchical navigation component that renders a tree of expandable/collapsible
 * nodes. Based on the Carbon Design System tree view interaction model, mapped to
 * ADS tokens and conventions.
 *
 * TWO custom elements are registered in this file:
 *
 *   <ads-treenav>          — the root container. Manages size propagation to all
 *                            descendant items and enforces single-selection.
 *
 *   <ads-treenav-item>     — an individual node. Can be a leaf (fires treenav-select
 *                            when clicked) or a parent (toggles expand/collapse when
 *                            clicked, detected automatically by the presence of nested
 *                            <ads-treenav-item> children in the light DOM slot).
 *
 * Nesting creates hierarchy — place <ads-treenav-item> elements as children of other
 * <ads-treenav-item> elements to create parent nodes. Depth indentation is computed
 * automatically via the internal `depth` attribute set by the container and parent items.
 *
 * Token cascade: all --treenav-* CSS custom properties are defined in spec-tokens.css
 * and cascade through the shadow boundary automatically. Px length tokens are wrapped
 * in var(--X, Npx) to produce valid length values.
 *
 * ─── <ads-treenav> ────────────────────────────────────────────────────────────
 *
 * Attributes:
 *   size  {string}  "sm" | "md" | "lg"   Default: "md"
 *         Controls the row height of every item. Propagated to all descendant items
 *         automatically. sm = 32px (high-density), md = 40px (standard), lg = 64px.
 *
 *   nested-size  {string}  "sm" | "md" | "lg"   Optional. Default: same as size
 *         Row size for items below the top level (levels 2–4). Lets a tree keep
 *         MD top-level sections with denser SM sub-pages, e.g.
 *         <ads-treenav size="md" nested-size="sm">.
 *
 * Slots:
 *   (default)  One or more <ads-treenav-item> elements.
 *
 * Events (listened for, not fired):
 *   treenav-select  — bubbles up from child items. The container uses this to clear
 *                     the `selected` attribute from all non-selected items.
 *
 * ─── <ads-treenav-item> ───────────────────────────────────────────────────────
 *
 * Attributes:
 *   label     {string}   Required. The visible text label. HTML-escaped on insert.
 *   selected  {boolean}  Marks this item as the active/current node.
 *             Cleared automatically on siblings when a new item is selected.
 *   expanded  {boolean}  For parent nodes: panel is expanded. Ignored on leaf nodes.
 *   disabled  {boolean}  Disables all interaction. The row is still focusable but
 *             not clickable, and the visual state indicates it is inactive.
 *   size      {string}   "sm" | "md"   Default: "md". Propagated by the container.
 *   depth     {string}   Numeric string ("0", "1", "2"...). Set by the container and
 *             parent items — do not set manually. Controls row indentation.
 *   icon      {string}   Optional. SVG path `d` (24px grid) for the leading icon —
 *             the outlined (Fill=False) Material icon.
 *   icon-filled {string} Optional. Path for the filled (Fill=True) version of the
 *             same icon. Shown instead of `icon` on hover and when selected; omit
 *             it for icons that have no filled state.
 *   href      {string}   Optional URL. When set, the row element renders as an <a>
 *             tag so the browser provides native link behavior (right-click, CMD+click,
 *             status bar URL preview). Mouse clicks navigate via the anchor; keyboard
 *             activation navigates programmatically after dispatching treenav-select.
 *
 * Slots:
 *   (default)  Zero or more nested <ads-treenav-item> elements. Presence of any
 *              nested items makes this a parent node (chevron is shown).
 *
 * Events (fired):
 *   treenav-select  — bubbles: true, composed: true
 *                     detail: { label: string }
 *                     Fired when a leaf node is clicked or activated via keyboard.
 *                     Not fired when a parent node is expanded/collapsed.
 *
 * Keyboard:
 *   Enter / Space     Activate (same as click — select leaf or toggle parent)
 *   ArrowRight        Expand a collapsed parent node
 *   ArrowLeft         Collapse an expanded parent node
 *   Tab               Standard focus movement between treenav items
 *
 * CSS Parts:
 *   row       The clickable row div. Target with ads-treenav-item::part(row) { }
 *
 * Usage:
 *   <!-- 1. Load tokens and component -->
 *   <link rel="stylesheet" href="spec-tokens.css" />
 *   <script src="ads-spec-treenav.js"></script>
 *
 *   <!-- 2. Basic tree structure -->
 *   <ads-treenav size="md">
 *     <ads-treenav-item label="Overview" selected></ads-treenav-item>
 *     <ads-treenav-item label="Components" expanded>
 *       <ads-treenav-item label="Button"></ads-treenav-item>
 *       <ads-treenav-item label="Icon Button"></ads-treenav-item>
 *     </ads-treenav-item>
 *     <ads-treenav-item label="Foundations">
 *       <ads-treenav-item label="Color"></ads-treenav-item>
 *       <ads-treenav-item label="Typography"></ads-treenav-item>
 *     </ads-treenav-item>
 *   </ads-treenav>
 *
 *   <!-- 3. Listen for selection -->
 *   <script>
 *     document.querySelector('ads-treenav').addEventListener('treenav-select', e => {
 *       console.log('Selected:', e.detail.label);
 *     });
 *   </script>
 */

'use strict';

// ── <ads-treenav> — root container ───────────────────────────────────────────

class AdsTreenavContainer extends HTMLElement {
  static get observedAttributes() { return ['size', 'nested-size']; }

  connectedCallback() {
    if (!this.shadowRoot) this._buildShadow();
    this.setAttribute('role', 'tree');
    this._propagate();
    // Single-selection: clear other items when one fires treenav-select
    this.addEventListener('treenav-select', this._onSelect.bind(this));
  }

  attributeChangedCallback(name, old, val) {
    if (old === val) return;
    if (name === 'size' || name === 'nested-size') this._propagate();
  }

  _buildShadow() {
    const shadow = this.attachShadow({ mode: 'open' });
    shadow.innerHTML = `
      <style>
        :host {
          display: block;
          background: var(--treenav-container-background, #ffffff);
          border: var(--treenav-container-border-width, 1px) solid var(--treenav-container-border-color, transparent);
        }
        ::slotted(ads-treenav-item) { display: block; }
      </style>
      <slot></slot>
    `;
  }

  _propagate() {
    const size = this.getAttribute('size') || 'md';
    const nestedSize = this.getAttribute('nested-size') || size;
    // Propagate size to every descendant item: top-level items take `size`,
    // items nested inside another item take `nested-size` (defaults to size).
    this.querySelectorAll('ads-treenav-item').forEach(item => {
      const nested = item.parentElement && item.parentElement.tagName === 'ADS-TREENAV-ITEM';
      item.setAttribute('size', nested ? nestedSize : size);
    });
    // Set depth=0 on direct light-DOM children (not nested ones)
    [...this.children]
      .filter(el => el.tagName === 'ADS-TREENAV-ITEM')
      .forEach(item => {
        if (item.getAttribute('depth') === null) item.setAttribute('depth', '0');
      });
  }

  _onSelect(e) {
    // Clear `selected` from every item except the one that fired the event
    this.querySelectorAll('ads-treenav-item[selected]').forEach(item => {
      if (item !== e.target) item.removeAttribute('selected');
    });
  }
}

customElements.define('ads-treenav', AdsTreenavContainer);

// ── <ads-treenav-item> — individual tree node ─────────────────────────────────

class AdsTreenavItem extends HTMLElement {
  static get observedAttributes() {
    return ['label', 'selected', 'expanded', 'disabled', 'size', 'depth', 'icon', 'icon-filled', 'href'];
  }

  connectedCallback() {
    if (!this.shadowRoot) this._buildShadow();
    this._render();
  }

  attributeChangedCallback(name, old, val) {
    if (old === val || !this.shadowRoot) return;
    this._render();
  }

  // Whether this item has nested ads-treenav-item children (making it a parent node)
  _isParent() {
    return !!this.querySelector('ads-treenav-item');
  }

  _buildShadow() {
    const shadow = this.attachShadow({ mode: 'open' });

    // Determine the row element type at build time — anchor when href is set
    // so the browser provides native link behavior (right-click, CMD+click,
    // status-bar URL preview). Built once; href changes after connect are
    // handled in _render() by updating the anchor's href property directly.
    var href = this.getAttribute('href');
    var rowTag = href ? 'a' : 'div';
    var rowHref = href ? ' href="' + this._escapeAttr(href) + '"' : '';

    shadow.innerHTML = `
      <style>
        :host { display: block; }

        /* ── Row ──────────────────────────────────────────────────────────── */
        .tree-node__row {
          display: flex;
          align-items: center;
          height: var(--treenav-item-height-md, 40px);
          padding-right: var(--treenav-item-padding-horizontal, 16px);
          background: var(--treenav-item-background-rested, transparent);
          cursor: pointer;
          user-select: none;
          position: relative;
          transition:
            background calc(var(--motion-fast-duration, 150) * 1ms) cubic-bezier(0, 0, 0.58, 1);
          outline: none;
          /* Indentation: base padding + depth × indent. --treenav-depth is set
             per row in _render(); both tokens are px lengths, so ×1px. */
          padding-left: calc(var(--treenav-item-padding-horizontal, 16px) + var(--treenav-depth, 0) * var(--treenav-item-indent, 16px));
        }

        :host([size="lg"]) .tree-node__row {
          height: var(--treenav-item-height-lg, 64px);
        }

        :host([size="sm"]) .tree-node__row {
          height: var(--treenav-item-height-sm, 32px);
        }

        /* Hover and selected backgrounds are inset by the base horizontal padding
           so the highlight aligns with the leading edge of depth-0 content (i.e.
           the position of parent-group labels like "Messages"). A linear-gradient
           with a hard stop at the padding offset produces a clean rectangular
           highlight that starts where the text hierarchy begins, not at x=0.   */
        .tree-node__row:hover {
          background: linear-gradient(
            to right,
            transparent                                              var(--treenav-item-padding-horizontal, 16px),
            var(--treenav-item-background-hover, #F1F1EF)           var(--treenav-item-padding-horizontal, 16px)
          );
        }

        :host([selected]) .tree-node__row {
          background: linear-gradient(
            to right,
            transparent                                              var(--treenav-item-padding-horizontal, 16px),
            var(--treenav-item-background-selected, #E6DCFF)        var(--treenav-item-padding-horizontal, 16px)
          );
        }

        /* Left accent bar — inset to match the background start position so the
           bar sits flush against the left edge of the highlight band.           */
        :host([selected]) .tree-node__row::before {
          content: '';
          position: absolute;
          left: var(--treenav-item-padding-horizontal, 16px);
          top: 0;
          bottom: 0;
          width: var(--treenav-item-border-width-selected, 4px);
          background: var(--treenav-item-border-color-selected, #A100FF);
        }

        :host([disabled]) .tree-node__row {
          cursor: not-allowed;
          opacity: var(--treenav-item-opacity-inactive, 0.4);
          pointer-events: none;
        }

        .tree-node__row:focus-visible {
          /* Inset ring: the negative offset equals the ring width */
          outline: var(--treenav-item-focus-width, 2px) solid var(--treenav-item-focus-color, #A100FF);
          outline-offset: calc(var(--treenav-item-focus-width, 2px) * -1);
        }

        /* Reset default <a> element styles when the row renders as an anchor.
           display:flex must be re-declared because <a> defaults to inline. */
        a.tree-node__row {
          text-decoration: none;
          color: inherit;
          display: flex;
        }
        a.tree-node__row:visited {
          color: inherit;
        }

        /* ── Chevron ──────────────────────────────────────────────────────── */
        /* Always reserves the icon size (20px) — hidden (visibility:hidden) on */
        /* leaf nodes to keep labels aligned across all rows at the same depth. */
        .tree-node__chevron {
          flex-shrink: 0;
          width: var(--treenav-item-icon-size, 20px);
          height: var(--treenav-item-icon-size, 20px);
          margin-right: var(--treenav-item-gap-chevron, 4px);
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--treenav-item-icon-color, #555555);
          transform: rotate(0deg);
          /* Medium motion — 300ms ease-out — synced with the children panel expansion */
          transition:
            transform calc(var(--motion-medium-duration, 300) * 1ms) var(--easing-moderate, cubic-bezier(0, 0, 0.58, 1));
        }

        :host([expanded]) .tree-node__chevron {
          transform: rotate(90deg);
        }

        .tree-node__chevron--leaf {
          visibility: hidden; /* Reserve space but hide on leaf nodes */
        }

        /* ── Leading icon ────────────────────────────────────────────────── */
        /* Optional — shown only when the icon attribute is present.         */
        /* No space reserved when absent; the chevron already handles align. */
        .tree-node__icon {
          flex-shrink: 0;
          width: var(--treenav-item-icon-size, 20px);
          height: var(--treenav-item-icon-size, 20px);
          margin-right: var(--treenav-item-gap-icon, 8px);
          display: none;
          align-items: center;
          justify-content: center;
          color: var(--treenav-item-icon-color, #555555);
        }
        /* SVGs fill their slot so --treenav-item-icon-size controls the glyph */
        .tree-node__chevron svg,
        .tree-node__icon svg { display: block; width: 100%; height: 100%; }

        /* Filled icon state — swaps to the icon-filled glyph on hover and when
           selected (only rendered when the item has icon-filled). */
        /* .tree-node__icon prefix: outranks the .tree-node__icon svg rule above */
        .tree-node__icon .tree-node__glyph--filled { display: none; }
        .tree-node__row:hover .tree-node__icon .tree-node__glyph--filled,
        :host([selected]) .tree-node__icon .tree-node__glyph--filled { display: block; }
        .tree-node__row:hover .tree-node__icon .tree-node__glyph--outline:has(+ .tree-node__glyph--filled),
        :host([selected]) .tree-node__icon .tree-node__glyph--outline:has(+ .tree-node__glyph--filled) { display: none; }

        /* ── Label ────────────────────────────────────────────────────────── */
        .tree-node__label {
          flex: 1;
          font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
          font-size: 14px;    /* SM default — UI Text / SM */
          font-weight: 400;
          letter-spacing: var(--typeramp-uitext-sm-letter-spacing, 0px);   /* UI Text/SM — Figma 0 */
          line-height: 1;
          color: var(--treenav-item-text-rested, #000000);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        :host([size="md"]) .tree-node__label {
          font-size: 16px;    /* UI Text / MD */
        }

        :host([size="lg"]) .tree-node__label {
          font-size: 18px;    /* UI Text / LG — matches --typeramp-uitext-lg-font-size */
        }

        /* Selected label gets Semibold weight — the one typographic signal */
        :host([selected]) .tree-node__label {
          font-weight: 600;
        }

        /* ── Children region ──────────────────────────────────────────────── */
        /* Animates via grid-template-rows (0fr ↔ 1fr) — same technique as   */
        /* ads-accordion. Requires Chrome 107+ / Safari 16+ / Edge 107+.      */
        .tree-node__children {
          display: grid;
          grid-template-rows: 0fr;
          overflow: hidden;
          /* Medium motion — 300ms ease-out. Uses px length token so calc() produces
             a valid <time> value. --duration-moderate is already in ms and cannot be
             multiplied again; --motion-medium-duration is the unitless source number. */
          transition:
            grid-template-rows calc(var(--motion-medium-duration, 300) * 1ms) var(--easing-moderate, cubic-bezier(0, 0, 0.58, 1));
        }

        :host([expanded]) .tree-node__children {
          grid-template-rows: 1fr;
        }

        .tree-node__children-inner {
          overflow: hidden;
          min-height: 0;
        }
      </style>

      <${rowTag} class="tree-node__row" part="row" tabindex="0" role="treeitem"
           aria-selected="false"${rowHref}>
        <span class="tree-node__chevron tree-node__chevron--leaf" aria-hidden="true">
          <!-- chevron_right — Material Sharp 20px -->
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M10 17l5-5-5-5v10z"/>
          </svg>
        </span>
        <!-- Optional leading icon — rendered when the icon attribute is set -->
        <span class="tree-node__icon" aria-hidden="true"></span>
        <span class="tree-node__label"></span>
      </${rowTag}>

      <div class="tree-node__children" aria-hidden="true">
        <div class="tree-node__children-inner">
          <slot></slot>
        </div>
      </div>
    `;

    // Wire click + keyboard on the row
    const row = shadow.querySelector('.tree-node__row');
    row.addEventListener('click', () => this._handleClick());
    row.addEventListener('keydown', e => this._handleKeydown(e));

    // Re-render when slotted children change — detects parent vs. leaf status
    // and propagates depth/size to newly added child items
    shadow.querySelector('slot').addEventListener('slotchange', () => {
      this._onSlotChange();
    });
  }

  // isKeyboard: true when activated via Enter/Space. Mouse clicks on anchor rows
  // navigate natively; keyboard activations need programmatic navigation instead.
  _handleClick(isKeyboard) {
    if (this.hasAttribute('disabled')) return;

    if (this._isParent()) {
      // Parent node: toggle expand/collapse (do not select)
      if (this.hasAttribute('expanded')) {
        this.removeAttribute('expanded');
      } else {
        this.setAttribute('expanded', '');
      }
    } else {
      // Leaf node: mark selected and notify the container
      this.setAttribute('selected', '');
      this.dispatchEvent(new CustomEvent('treenav-select', {
        bubbles: true,
        composed: true,
        detail: { label: this.getAttribute('label') || '' }
      }));
      // When keyboard-activated, navigate programmatically — the anchor's default
      // click behavior is suppressed by e.preventDefault() in _handleKeydown.
      if (isKeyboard) {
        var hrefVal = this.getAttribute('href');
        if (hrefVal) window.location.href = hrefVal;
      }
    }
  }

  _handleKeydown(e) {
    switch (e.key) {
      case 'Enter':
      case ' ':
        e.preventDefault();
        this._handleClick(true); // isKeyboard=true: navigate programmatically if href set
        break;
      case 'ArrowRight':
        // Expand a collapsed parent
        if (this._isParent() && !this.hasAttribute('expanded')) {
          e.preventDefault();
          this.setAttribute('expanded', '');
        }
        break;
      case 'ArrowLeft':
        // Collapse an expanded parent
        if (this.hasAttribute('expanded')) {
          e.preventDefault();
          this.removeAttribute('expanded');
        }
        break;
    }
  }

  _onSlotChange() {
    // When children arrive in the slot, propagate depth+1 and current size to them
    const depth = parseInt(this.getAttribute('depth') || '0', 10);
    // Children are always nested, so they take the container's nested-size
    // when set; otherwise they inherit this item's size, as before.
    const tree = this.closest('ads-treenav');
    const size = (tree && tree.getAttribute('nested-size')) || this.getAttribute('size') || 'md';

    [...this.children]
      .filter(el => el.tagName === 'ADS-TREENAV-ITEM')
      .forEach(child => {
        child.setAttribute('depth', String(depth + 1));
        child.setAttribute('size', size);
      });

    // Re-render — chevron visibility depends on whether we now have children
    this._render();
  }

  _render() {
    if (!this.shadowRoot) return;

    const row      = this.shadowRoot.querySelector('.tree-node__row');
    const chevron  = this.shadowRoot.querySelector('.tree-node__chevron');
    const iconEl   = this.shadowRoot.querySelector('.tree-node__icon');
    const label    = this.shadowRoot.querySelector('.tree-node__label');
    const children = this.shadowRoot.querySelector('.tree-node__children');
    if (!row) return;

    const isParent = this._isParent();
    const expanded = this.hasAttribute('expanded');
    const selected = this.hasAttribute('selected');
    const disabled = this.hasAttribute('disabled');

    // Label text — escaped via textContent (no innerHTML risk)
    if (label) label.textContent = this.getAttribute('label') || '';

    // Sync href if the row was built as an anchor (href changed after connectedCallback)
    if (row && row.tagName === 'A') {
      row.href = this.getAttribute('href') || '';
    }

    // Leading icon — icon attribute holds the SVG path `d` string from the
    // Material Sharp library (trusted, internal source — not user-supplied text).
    // Display flex when present, hidden when absent (no reserved space).
    if (iconEl) {
      const iconPath = this.getAttribute('icon');
      const filledPath = this.getAttribute('icon-filled');
      const svg = (d, cls) => '<svg class="' + cls + '" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="' + d + '"/></svg>';
      if (iconPath) {
        iconEl.style.display = 'flex';
        // With icon-filled, both glyphs render and CSS shows one: outlined at
        // rest, filled on hover and when selected.
        iconEl.innerHTML = svg(iconPath, 'tree-node__glyph tree-node__glyph--outline') +
          (filledPath ? svg(filledPath, 'tree-node__glyph tree-node__glyph--filled') : '');
      } else {
        iconEl.style.display = 'none';
        iconEl.innerHTML = '';
      }
    }

    // Chevron: visible for parents, invisible-but-present for leaves (alignment)
    if (chevron) {
      chevron.classList.toggle('tree-node__chevron--leaf', !isParent);
    }

    // ARIA state
    if (isParent) {
      row.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    } else {
      row.removeAttribute('aria-expanded');
    }
    row.setAttribute('aria-selected', selected ? 'true' : 'false');
    if (disabled) {
      row.setAttribute('aria-disabled', 'true');
    } else {
      row.removeAttribute('aria-disabled');
    }

    // Children panel aria-hidden mirrors expanded state
    if (children) {
      children.setAttribute('aria-hidden', expanded ? 'false' : 'true');
    }

    // Indentation: expose the depth to CSS, which computes
    // padding-left = --treenav-item-padding-horizontal + depth × --treenav-item-indent
    // so both values stay token-driven (see .tree-node__row).
    const depth = parseInt(this.getAttribute('depth') || '0', 10);
    row.style.setProperty('--treenav-depth', String(depth));
  }

  /** Escapes a string for safe use as an HTML attribute value (double-quoted context). */
  _escapeAttr(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;');
  }
}

customElements.define('ads-treenav-item', AdsTreenavItem);
