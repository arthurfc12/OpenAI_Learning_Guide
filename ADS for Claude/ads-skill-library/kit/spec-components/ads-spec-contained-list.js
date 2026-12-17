/**
 * ADS Contained List — <ads-contained-list> + <ads-contained-list-item>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * Two cooperating custom elements in one file.
 *
 *   ads-contained-list      — the container; provides the header row and groups items.
 *   ads-contained-list-item — a single row; supports start/end slots for icons and actions.
 *
 * No ES module imports or external dependencies. Load with a plain
 * <script src="ads-spec-contained-list.js"></script> tag. Works from the
 * file:// protocol used in this prototype environment.
 *
 * All CSS custom properties fall back to ADS semantic token values so the
 * component renders correctly even if spec-tokens.css is absent.
 * Integer sizing tokens are use var(--X, Npx) directly.
 *
 * ─── ads-contained-list ────────────────────────────────────────────────────
 *
 * Attributes:
 *   kind      {string}  "on-page" | "inset"
 *             Default: "on-page"
 *             on-page — top border only; items separated by dividers; no box.
 *             inset   — full border box with corner radius; items with dividers.
 *
 *   size      {string}  "sm" | "md" | "lg"
 *             Default: "md"
 *             Controls item row height and header height. Propagated automatically
 *             to all slotted ads-contained-list-item children.
 *
 *   label     {string}  Header label text. When absent the header row is hidden.
 *
 * Slots:
 *   (default)       — receives ads-contained-list-item elements.
 *   header-action   — content placed at the far right of the header row (e.g. a button).
 *
 * CSS Parts:
 *   container    The outer wrapper div.
 *   header       The header row.
 *   header-label The header text span.
 *   list         The <ul> that wraps all items.
 *
 * Usage:
 *   <script src="ads-spec-contained-list.js"></script>
 *
 *   <!-- On-page kind (default) -->
 *   <ads-contained-list label="Team members">
 *     <ads-contained-list-item label="Alice Johnson"></ads-contained-list-item>
 *     <ads-contained-list-item label="Bob Smith"></ads-contained-list-item>
 *   </ads-contained-list>
 *
 *   <!-- Inset kind with size SM -->
 *   <ads-contained-list kind="inset" size="sm" label="Tags">
 *     <ads-contained-list-item label="Design systems"></ads-contained-list-item>
 *     <ads-contained-list-item label="Accessibility" disabled></ads-contained-list-item>
 *   </ads-contained-list>
 *
 *   <!-- Item with start slot (icon) and end slot (action) -->
 *   <ads-contained-list-item label="Document.pdf" sublabel="Modified 2 hours ago" interactive>
 *     <svg slot="start" width="20" height="20" aria-hidden="true">...</svg>
 *     <button slot="end">Download</button>
 *   </ads-contained-list-item>
 *
 * ─── ads-contained-list-item ────────────────────────────────────────────────
 *
 * Attributes:
 *   label       {string}   Primary text label. Required.
 *   sublabel    {string}   Secondary text shown beneath the label. Optional.
 *   interactive {boolean}  When present: row is focusable + clickable; hover/focus states apply.
 *   disabled    {boolean}  When present: row is grayed out and non-interactive.
 *   size        {string}   "sm" | "md" | "lg" — set by parent ads-contained-list automatically.
 *
 * Slots:
 *   start   Content placed to the LEFT of the label area (icon, avatar, SVG).
 *   end     Content placed at the FAR RIGHT of the row (action button, tag, text).
 *
 * Events:
 *   ads-list-item-click — Fires when an interactive, non-disabled item is clicked.
 *                         detail: { label: string }
 *                         bubbles: true, composed: true
 *
 * CSS Parts:
 *   item      The <li> root element.
 *   start     The start-slot wrapper span.
 *   text      The text group wrapper span.
 *   label     The primary label span.
 *   sublabel  The secondary label span.
 *   end       The end-slot wrapper span.
 *
 * Accessibility:
 *   Interactive items have tabindex="0" and role="button" on the inner li.
 *   They respond to Enter and Space keypress (fires the same click event).
 *   Disabled items have aria-disabled="true".
 */

/* ═══════════════════════════════════════════════════════════════════════════
   ads-contained-list — container
═══════════════════════════════════════════════════════════════════════════ */
class AdsContainedList extends HTMLElement {

  static get observedAttributes() {
    return ['kind', 'size', 'label'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  // ─── Attribute accessors ────────────────────────────────────────────────

  get kind() {
    const v = this.getAttribute('kind');
    return v === 'inset' ? 'inset' : 'on-page';
  }

  get size() {
    const v = this.getAttribute('size');
    return ['sm', 'md', 'lg'].includes(v) ? v : 'md';
  }

  get label() {
    return this.getAttribute('label') || '';
  }

  // ─── Lifecycle ──────────────────────────────────────────────────────────

  connectedCallback() {
    this._render();
    // Propagate size to existing and future slotted items.
    const slot = this.shadowRoot.querySelector('slot:not([name])');
    if (slot) {
      slot.addEventListener('slotchange', () => this._syncChildSizes());
      this._syncChildSizes();
    }
  }

  attributeChangedCallback(name) {
    if (this.isConnected) {
      this._render();
      // After re-render the slot element is recreated; re-propagate size.
      if (name === 'size') this._syncChildSizes();
    }
  }

  // ─── Size propagation ───────────────────────────────────────────────────

  /**
   * Propagates the container's `size` attribute to every slotted
   * ads-contained-list-item. This is done via JS (not CSS) because the
   * shadow DOM boundary prevents the parent's size class from reaching
   * each item's own shadow root sizing logic.
   */
  _syncChildSizes() {
    const slot = this.shadowRoot.querySelector('slot:not([name])');
    if (!slot) return;
    const items = slot.assignedElements({ flatten: true });
    items.forEach(el => {
      if (el.tagName && el.tagName.toLowerCase() === 'ads-contained-list-item') {
        el.setAttribute('size', this.size);
      }
    });
  }

  // ─── Rendering ──────────────────────────────────────────────────────────

  _render() {
    const hasLabel = this.label.length > 0;
    this.shadowRoot.innerHTML =
      '<style>' + this._css() + '</style>' + this._html(hasLabel);
    // Re-attach slotchange listener after innerHTML rebuild.
    const slot = this.shadowRoot.querySelector('slot:not([name])');
    if (slot) {
      slot.addEventListener('slotchange', () => this._syncChildSizes());
    }
  }

  _html(hasLabel) {
    const kind = this.kind;
    const size = this.size;
    const escaped = this._escape(this.label);

    return (
      '<div class="cl cl--' + kind + ' cl--' + size + '" part="container">' +
        // Header row — hidden when no label attribute is set.
        '<div class="cl__header cl__header--' + (hasLabel ? 'visible' : 'hidden') + '" part="header" role="rowheader">' +
          '<span class="cl__header-label" part="header-label">' + escaped + '</span>' +
          '<slot name="header-action"></slot>' +
        '</div>' +
        // Item list — default slot receives ads-contained-list-item children.
        '<ul class="cl__list" part="list" role="list">' +
          '<slot></slot>' +
        '</ul>' +
      '</div>'
    );
  }

  _css() {
    return `
      :host {
        display: block;
      }

      /* ── Container ───────────────────────────────────────────────────────── */

      .cl {
        font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
        /* Collapse any unwanted margin from the ul */
        box-sizing: border-box;
      }

      /* on-page: only a top border, no box */
      .cl--on-page {
        border-top: 1px solid var(--contained-list-border-color, var(--global-border-color-200, #CFCFCF));
      }

      /* inset: full border box with corner radius */
      .cl--inset {
        border: 1px solid var(--contained-list-border-color, var(--global-border-color-200, #CFCFCF));
        border-radius: var(--contained-list-corner-radius, var(--global-corners-xs, 4px));
        overflow: hidden;
      }

      /* ── Header row ─────────────────────────────────────────────────────── */

      .cl__header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 var(--contained-list-item-padding-horizontal, var(--spacing-16, 16px));
        background: var(--contained-list-header-background, var(--global-background-surface-secondary, #F1F1EF));
        /* Height driven by size modifier on parent; defaults to md */
      }

      /* Hide header when no label is set */
      .cl__header--hidden {
        display: none;
      }

      /* Size-specific header heights */
      .cl--sm .cl__header {
        min-height: var(--contained-list-header-height-sm, var(--spacing-32, 32px));
      }
      .cl--md .cl__header {
        min-height: var(--contained-list-header-height-md, var(--spacing-40, 40px));
      }
      .cl--lg .cl__header {
        min-height: var(--contained-list-header-height-lg, var(--spacing-48, 48px));
      }

      .cl__header-label {
        font-size: var(--typeramp-body-sm-font-size, 14px);
        line-height: var(--typeramp-body-sm-line-height, 22px);
        font-weight: 600;
        color: var(--contained-list-header-text, var(--global-text-headline-color-primary, #000000));
        letter-spacing: var(--typeramp-body-sm-letter-spacing, 0px);
      }

      /* ── Item list ──────────────────────────────────────────────────────── */

      .cl__list {
        list-style: none;
        margin: 0;
        padding: 0;
      }
    `;
  }

  _escape(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}

customElements.define('ads-contained-list', AdsContainedList);


/* ═══════════════════════════════════════════════════════════════════════════
   ads-contained-list-item — individual row
═══════════════════════════════════════════════════════════════════════════ */
class AdsContainedListItem extends HTMLElement {

  static get observedAttributes() {
    return ['label', 'sublabel', 'interactive', 'disabled', 'size'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    // Track slot occupancy so we can hide empty start/end wrappers.
    this._startHasContent = false;
    this._endHasContent   = false;
  }

  // ─── Attribute accessors ────────────────────────────────────────────────

  get label()       { return this.getAttribute('label') || ''; }
  get sublabel()    { return this.getAttribute('sublabel') || ''; }
  get interactive() { return this.hasAttribute('interactive'); }
  get disabled()    { return this.hasAttribute('disabled'); }
  get size() {
    const v = this.getAttribute('size');
    return ['sm', 'md', 'lg'].includes(v) ? v : 'md';
  }

  // ─── Lifecycle ──────────────────────────────────────────────────────────

  connectedCallback() {
    this._render();
    this._wireSlotListeners();
    this._wireInteraction();
  }

  attributeChangedCallback() {
    if (this.isConnected) {
      this._render();
      this._wireSlotListeners();
      this._wireInteraction();
    }
  }

  // ─── Slot occupancy detection ────────────────────────────────────────────

  /**
   * Checks whether each named slot has any assigned nodes.
   * Hides the wrapper span when the slot is empty to avoid phantom spacing.
   */
  _wireSlotListeners() {
    const startSlot = this.shadowRoot.querySelector('slot[name="start"]');
    const endSlot   = this.shadowRoot.querySelector('slot[name="end"]');

    const updateVisibility = () => {
      const startWrap = this.shadowRoot.querySelector('.cl-item__start');
      const endWrap   = this.shadowRoot.querySelector('.cl-item__end');
      if (startSlot && startWrap) {
        const hasStart = startSlot.assignedNodes({ flatten: true }).length > 0;
        startWrap.style.display = hasStart ? '' : 'none';
      }
      if (endSlot && endWrap) {
        const hasEnd = endSlot.assignedNodes({ flatten: true }).length > 0;
        endWrap.style.display = hasEnd ? '' : 'none';
      }
    };

    if (startSlot) startSlot.addEventListener('slotchange', updateVisibility);
    if (endSlot)   endSlot.addEventListener('slotchange', updateVisibility);
    // Run immediately so items rendered with slotted content are correct on first paint.
    updateVisibility();
  }

  // ─── Interaction wiring ──────────────────────────────────────────────────

  /**
   * Attaches click and keyboard handlers for interactive items.
   * Keyboard: Enter and Space fire the same ads-list-item-click event as a click.
   */
  _wireInteraction() {
    const li = this.shadowRoot.querySelector('.cl-item');
    if (!li) return;

    if (this.interactive && !this.disabled) {
      li.addEventListener('click', () => this._fireClick());
      li.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this._fireClick();
        }
      });
    }
  }

  _fireClick() {
    this.dispatchEvent(new CustomEvent('ads-list-item-click', {
      bubbles:  true,
      composed: true,
      detail:   { label: this.label },
    }));
  }

  // ─── Rendering ──────────────────────────────────────────────────────────

  _render() {
    this.shadowRoot.innerHTML =
      '<style>' + this._css() + '</style>' + this._html();
  }

  _html() {
    const size        = this.size;
    const interactive = this.interactive;
    const disabled    = this.disabled;
    const label       = this._escape(this.label);
    const sublabel    = this._escape(this.sublabel);
    const hasSublabel = this.sublabel.length > 0;

    // Build class list for the li element.
    let liClasses = 'cl-item cl-item--' + size;
    if (interactive) liClasses += ' cl-item--interactive';
    if (disabled)    liClasses += ' cl-item--disabled';

    // tabindex and role for keyboard accessibility on interactive items.
    const tabindex  = (interactive && !disabled) ? '0' : '-1';
    const roleAttr  = interactive ? ' role="button"' : ' role="listitem"';
    const ariaDisabled = disabled ? ' aria-disabled="true"' : '';

    return (
      '<li class="' + liClasses + '" part="item"' + roleAttr + ' tabindex="' + tabindex + '"' + ariaDisabled + '>' +
        // Start slot wrapper — hidden by JS when empty.
        '<span class="cl-item__start" part="start" style="display:none">' +
          '<slot name="start"></slot>' +
        '</span>' +
        // Text group: primary label + optional sublabel.
        '<span class="cl-item__text" part="text">' +
          '<span class="cl-item__label" part="label">' + label + '</span>' +
          (hasSublabel
            ? '<span class="cl-item__sublabel" part="sublabel">' + sublabel + '</span>'
            : '') +
        '</span>' +
        // End slot wrapper — hidden by JS when empty.
        '<span class="cl-item__end" part="end" style="display:none">' +
          '<slot name="end"></slot>' +
        '</span>' +
      '</li>'
    );
  }

  _css() {
    return `
      :host {
        display: block;
        /* Items must fill the full list width so the end slot aligns right. */
        width: 100%;
      }

      /* ── Item row ───────────────────────────────────────────────────────── */

      .cl-item {
        display: flex;
        align-items: center;
        gap: 0;
        width: 100%;
        box-sizing: border-box;
        padding: var(--global-gap-xs, 12px) var(--contained-list-item-padding-horizontal, var(--spacing-16, 16px));
        background: var(--contained-list-item-background, var(--global-background-surface-primary, #FFFFFF));
        color: var(--contained-list-item-text-primary, var(--global-text-body-color-primary, #000000));
        font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
        font-size: var(--typeramp-uitext-lg-font-size, 18px);
        line-height: var(--typeramp-uitext-lg-line-height, 22px);
        letter-spacing: var(--typeramp-uitext-lg-letter-spacing, -0.18px);
        /* Bottom divider separates items within a list */
        border-bottom: 1px solid var(--contained-list-divider-color, var(--global-border-color-100, #F1F1EF));
        list-style: none;
        cursor: default;
        /* Smooth background on hover */
        transition: background var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1));
        /* Remove default button appearance when role=button */
        -webkit-appearance: none;
        appearance: none;
        outline: none;
        text-align: left;
      }

      /* Remove divider from the last item in the list to avoid double-border with inset container */
      :host(:last-child) .cl-item {
        border-bottom: none;
      }

      /* ── Size variants ──────────────────────────────────────────────────── */

      .cl-item--sm {
        min-height: var(--contained-list-item-height-sm, var(--spacing-32, 32px));
      }
      .cl-item--md {
        min-height: var(--contained-list-item-height-md, var(--spacing-48, 48px));
      }
      .cl-item--lg {
        min-height: var(--contained-list-item-height-lg, var(--spacing-64, 64px));
      }

      /* ── Interactive state ───────────────────────────────────────────────── */

      .cl-item--interactive {
        cursor: pointer;
      }

      .cl-item--interactive:hover:not(.cl-item--disabled) {
        background: var(--contained-list-item-background-hover, var(--global-background-surface-secondary, #F1F1EF));
      }

      /* Focus ring — keyboard only */
      .cl-item--interactive:focus-visible {
        outline: 2px solid var(--global-border-color-focus, #A100FF);
        outline-offset: -2px;
      }

      /* ── Disabled state ─────────────────────────────────────────────────── */

      .cl-item--disabled {
        cursor: not-allowed;
        opacity: 0.4;
      }

      /* ── Start slot ─────────────────────────────────────────────────────── */

      .cl-item__start {
        flex-shrink: 0;
        display: flex;
        align-items: center;
        /* Gap between the start icon and the label text */
        margin-right: var(--contained-list-start-gap, var(--spacing-12, 12px));
        color: var(--global-icon-color-neutral, #000000);
      }

      /* ── Text group ─────────────────────────────────────────────────────── */

      .cl-item__text {
        flex: 1;
        display: flex;
        flex-direction: column;
        justify-content: center;
        min-width: 0; /* allow text truncation */
      }

      .cl-item__label {
        color: var(--contained-list-item-text-primary, var(--global-text-body-color-primary, #000000));
        /* Prevent overflow; allow wrapping for lg density */
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      /* Allow wrapping in lg items — more vertical space available */
      .cl-item--lg .cl-item__label {
        white-space: normal;
      }

      .cl-item__sublabel {
        font-size: var(--typeramp-uitext-md-font-size, 16px);
        line-height: var(--typeramp-uitext-md-line-height, 24px);
        letter-spacing: var(--typeramp-uitext-md-letter-spacing, -0.16px);
        color: var(--contained-list-item-text-secondary, var(--global-text-body-color-secondary, #555555));
        margin-top: 2px;
      }

      /* ── End slot ───────────────────────────────────────────────────────── */

      .cl-item__end {
        flex-shrink: 0;
        display: flex;
        align-items: center;
        /* Gap between the label area and the end action */
        margin-left: var(--contained-list-end-gap, var(--spacing-8, 8px));
      }
    `;
  }

  _escape(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}

customElements.define('ads-contained-list-item', AdsContainedListItem);
