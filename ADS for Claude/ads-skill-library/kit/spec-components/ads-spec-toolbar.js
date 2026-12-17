/**
 * ads-toolbar — ADS Toolbar web component
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * A rich-text / action toolbar built from three cooperating custom elements:
 *
 *   <ads-toolbar>           — outer container; role="toolbar"; auto-injects
 *                             <ads-toolbar-separator> between adjacent groups
 *   <ads-toolbar-group>     — flex row of related actions; consumers place items here
 *   <ads-toolbar-item>      — icon button; fires ads-toolbar-action on click;
 *                             shows an inline tooltip instantly on hover
 *   <ads-toolbar-separator> — 1px vertical divider; inserted by ads-toolbar automatically
 *                             between adjacent groups (can also be placed manually)
 *
 * All visual values are sourced from CSS custom properties defined in
 * spec-tokens.css — they cascade through the shadow boundary automatically.
 *
 * Usage:
 *
 *   <ads-toolbar label="Text formatting">
 *     <ads-toolbar-group>
 *       <ads-toolbar-item icon="format_bold"   label="Bold"></ads-toolbar-item>
 *       <ads-toolbar-item icon="format_italic" label="Italic" active></ads-toolbar-item>
 *       <ads-toolbar-item icon="format_underlined" label="Underline" disabled></ads-toolbar-item>
 *     </ads-toolbar-group>
 *     <ads-toolbar-group>
 *       <ads-toolbar-item icon="insert_link" label="Insert link"></ads-toolbar-item>
 *     </ads-toolbar-group>
 *   </ads-toolbar>
 *
 * Events (on ads-toolbar-item, bubbles + composed):
 *   ads-toolbar-action — detail: { icon: string, label: string }
 *
 * Available icon keys (see ICONS map below):
 *   undo, redo, format_bold, format_italic, format_underlined,
 *   format_strikethrough, code, format_align_left, format_align_center,
 *   format_align_right, format_align_justify, format_list_bulleted,
 *   format_list_numbered, format_quote, format_indent_decrease,
 *   format_indent_increase, insert_link, format_size, format_color_text, palette,
 *   highlight, delete, horizontal_rule
 */

// Everything below is wrapped in an IIFE so ICONS and _iconSvg stay private.
// As plain top-level declarations they became page globals and overwrote any
// page script using the same names (e.g. the icon library's ICONS on
// Brand-icons.html) once site-nav.js started loading this file on every page.
// The body is intentionally not re-indented, to keep the diff readable.
/* ── Theme resolution ───────────────────────────────────────────────────────
   Shared snippet — identical in every component that styles itself per theme.
   :host-context([data-theme="dark"]) matches ANY dark ancestor, so a light area
   inside a dark page (a demo pinned to Light on a dark hub) would still get dark
   styling. Instead each component sets data-ads-theme="light|dark" on itself from
   its nearest data-theme — itself, then its ancestors (through shadow roots), then
   <html> — and styles :host([data-ads-theme="dark"]). One observer keeps every
   watching component current when any data-theme changes. */
if (!window.adsTheme) {
  const watched = new Set();
  const resolve = (el) => {
    for (let n = el; n; ) {
      if (n.nodeType === 1 && n.hasAttribute('data-theme')) return n.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const root = n.parentElement ? null : n.getRootNode();
      n = n.parentElement || (root && root.host) || null;
    }
    return 'light';
  };
  const apply = (el) => { const t = resolve(el); if (el.getAttribute('data-ads-theme') !== t) el.setAttribute('data-ads-theme', t); };
  let queued = false;
  new MutationObserver(() => {
    if (queued) return;
    queued = true;
    queueMicrotask(() => { queued = false; watched.forEach(apply); });
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'], subtree: true });
  window.adsTheme = {
    resolve,
    watch(el)   { watched.add(el); apply(el); },
    unwatch(el) { watched.delete(el); },
  };
}

(function () {

// ─── Icon registry ────────────────────────────────────────────────────────────
// Inline SVG path data sourced from Material Sharp icon library
// (Assets/UI Icons/{category}/{icon}/materialiconssharp/24px.svg).
// Stored as a flat key → path string map for shadow DOM rendering.
// horizontal_rule uses a rect element (not a path), handled separately below.

var ICONS = {
  'undo':
    'M12.5 8c-2.65 0-5.05.99-6.9 2.6L2 7v9h9l-3.62-3.62c1.39-1.16 3.16-1.88 5.12-1.88 3.54 0 6.55 2.31 7.6 5.5l2.37-.78C21.08 11.03 17.15 8 12.5 8z',
  'redo':
    'M18.4 10.6C16.55 8.99 14.15 8 11.5 8c-4.65 0-8.58 3.03-9.96 7.22L3.9 16c1.05-3.19 4.05-5.5 7.6-5.5 1.95 0 3.73.72 5.12 1.88L13 16h9V7l-3.6 3.6z',
  'format_bold':
    'M15.6 10.79c.97-.67 1.65-1.77 1.65-2.79 0-2.26-1.75-4-4-4H7v14h7.04c2.09 0 3.71-1.7 3.71-3.79 0-1.52-.86-2.82-2.15-3.42zM10 6.5h3c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5h-3v-3zm3.5 9H10v-3h3.5c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5z',
  'format_italic':
    'M10 4v3h2.21l-3.42 8H6v3h8v-3h-2.21l3.42-8H18V4h-8z',
  'format_underlined':
    'M12 17c3.31 0 6-2.69 6-6V3h-2.5v8c0 1.93-1.57 3.5-3.5 3.5S8.5 12.93 8.5 11V3H6v8c0 3.31 2.69 6 6 6zm-7 2v2h14v-2H5z',
  'format_strikethrough':
    'M10 19h4v-3h-4v3zM5 4v3h5v3h4V7h5V4H5zM3 14h18v-2H3v2z',
  'code':
    'M9.4 16.6L4.8 12l4.6-4.6L8 6l-6 6 6 6 1.4-1.4zm5.2 0l4.6-4.6-4.6-4.6L16 6l6 6-6 6-1.4-1.4z',
  'format_align_left':
    'M15 15H3v2h12v-2zm0-8H3v2h12V7zM3 13h18v-2H3v2zm0 8h18v-2H3v2zM3 3v2h18V3H3z',
  'format_align_center':
    'M7 15v2h10v-2H7zm-4 6h18v-2H3v2zm0-8h18v-2H3v2zm4-6v2h10V7H7zM3 3v2h18V3H3z',
  'format_align_right':
    'M3 21h18v-2H3v2zm6-4h12v-2H9v2zm-6-4h18v-2H3v2zm6-4h12V7H9v2zM3 3v2h18V3H3z',
  'format_align_justify':
    'M3 21h18v-2H3v2zm0-4h18v-2H3v2zm0-4h18v-2H3v2zm0-4h18V7H3v2zm0-6v2h18V3H3z',
  'format_list_bulleted':
    'M4 10.5c-.83 0-1.5.67-1.5 1.5s.67 1.5 1.5 1.5 1.5-.67 1.5-1.5-.67-1.5-1.5-1.5zm0-6c-.83 0-1.5.67-1.5 1.5S3.17 7.5 4 7.5 5.5 6.83 5.5 6 4.83 4.5 4 4.5zm0 12c-.83 0-1.5.68-1.5 1.5s.68 1.5 1.5 1.5 1.5-.68 1.5-1.5-.67-1.5-1.5-1.5zM7 19h14v-2H7v2zm0-6h14v-2H7v2zm0-8v2h14V5H7z',
  'format_list_numbered':
    'M2 17h2v.5H3v1h1v.5H2v1h3v-4H2v1zm1-9h1V4H2v1h1v3zm-1 3h1.8L2 13.1v.9h3v-1H3.2L5 10.9V10H2v1zm5-6v2h14V5H7zm0 14h14v-2H7v2zm0-6h14v-2H7v2z',
  'format_quote':
    'M5 17h3l2-4V7H4v6h3l-2 4zm10 0h3l2-4V7h-6v6h3l-2 4z',
  'format_indent_decrease':
    'M11 17h10v-2H11v2zm-8-5l4 4V8l-4 4zm0 9h18v-2H3v2zM3 3v2h18V3H3zm8 6h10V7H11v2zm0 4h10v-2H11v2z',
  'format_indent_increase':
    'M3 21h18v-2H3v2zM3 8v8l4-4-4-4zm8 9h10v-2H11v2zM3 3v2h18V3H3zm8 6h10V7H11v2zm0 4h10v-2H11v2z',
  'insert_link':
    'M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z',
  'format_size':
    'M9 4v3h5v12h3V7h5V4H9zm-6 8h3v7h3v-7h3V9H3v3z',
  // editor/format_color_text (Material Sharp) — text colour, with the colour bar
  'format_color_text':
    'M2 20h20v4H2v-4zm3.49-3h2.42l1.27-3.58h5.65L16.09 17h2.42L13.25 3h-2.5L5.49 17zm4.42-5.61 2.03-5.79h.12l2.03 5.79H9.91z',
  // image/palette (Material Sharp) — colour picker / palette
  'palette':
    'M12 3a9 9 0 0 0 0 18c.83 0 1.5-.67 1.5-1.5 0-.39-.15-.74-.39-1.01-.23-.26-.38-.61-.38-.99 0-.83.67-1.5 1.5-1.5H16c2.76 0 5-2.24 5-5 0-4.42-4.03-8-9-8zm-5.5 9c-.83 0-1.5-.67-1.5-1.5S5.67 9 6.5 9 8 9.67 8 10.5 7.33 12 6.5 12zm3-4C8.67 8 8 7.33 8 6.5S8.67 5 9.5 5s1.5.67 1.5 1.5S10.33 8 9.5 8zm5 0c-.83 0-1.5-.67-1.5-1.5S13.67 5 14.5 5s1.5.67 1.5 1.5S15.33 8 14.5 8zm3 4c-.83 0-1.5-.67-1.5-1.5S16.67 9 17.5 9s1.5.67 1.5 1.5-.67 1.5-1.5 1.5z',
  'highlight':
    'M6 14l3 3v5h6v-5l3-3V9H6v5zm5-12h2v3h-2V2zM3.5 5.88l1.41-1.41 2.12 2.12L5.62 8 3.5 5.88zm13.46.71l2.12-2.12 1.41 1.41L18.38 8l-1.42-1.41z',
  // action/delete (Material Sharp) — remove / delete the current block
  'delete':
    'M6 21h12V7H6v14zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z',
  // horizontal_rule uses a <rect> not a <path> — rendered specially in _iconSvg()
  'horizontal_rule': '__rect__',
};

/**
 * Returns the full <svg> markup for a given icon key.
 * horizontal_rule is a special case (rect element, not path).
 */
function _iconSvg(iconKey) {
  var d = ICONS[iconKey];
  if (!d) {
    // Fallback: empty square placeholder if icon key is unknown
    return '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"></svg>';
  }
  if (d === '__rect__') {
    return '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="4" y="11" width="16" height="2"/></svg>';
  }
  return '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="' + d + '"/></svg>';
}

// ─────────────────────────────────────────────────────────────────────────────
// AdsToolbarItem
// ─────────────────────────────────────────────────────────────────────────────
// A single icon button inside a toolbar. Fires ads-toolbar-action on click.
// Renders an inline tooltip (no <ads-tooltip> dependency — avoids z-index and
// stacking context issues inside a shadow DOM flex row). The tooltip uses a
// Tooltip appears instantly on hover (no delay), matching ads-tooltip behaviour.
//
// Attributes:
//   icon      string  (required) — key from ICONS map above
//   label     string  — displayed in tooltip and used as aria-label
//   active    boolean — pressed/toggled-on state
//   disabled  boolean — prevents interaction; aria-disabled

class AdsToolbarItem extends HTMLElement {
  static get observedAttributes() {
    return ['icon', 'label', 'active', 'disabled'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._tipTimer = null; // kept for safety — cancel if re-render fires mid-hover
  }

  get _icon()     { return this.getAttribute('icon')  || ''; }
  get _label()    { return this.getAttribute('label') || ''; }
  get _active()   { return this.hasAttribute('active'); }
  get _disabled() { return this.hasAttribute('disabled'); }

  disconnectedCallback() { if (window.adsTheme) window.adsTheme.unwatch(this); }

  connectedCallback() {
    if (window.adsTheme) window.adsTheme.watch(this);
    this._render();
    this._wireEvents();
  }

  attributeChangedCallback() {
    if (this.shadowRoot.childElementCount) {
      this._render();
      this._wireEvents();
    }
  }

  _render() {
    // Cancel any in-flight hover timer before replacing shadow DOM —
    // the old tip element is about to be discarded; the timer callback
    // would operate on a detached node if allowed to fire.
    clearTimeout(this._tipTimer);

    var isActive   = this._active;
    var isDisabled = this._disabled;
    var label      = this._label;

    this.shadowRoot.innerHTML = `
      <style>${this._styles()}</style>
      <button
        class="tb-btn${isActive ? ' tb-btn--active' : ''}"
        aria-label="${label}"
        aria-pressed="${isActive}"
        ${isDisabled ? 'disabled aria-disabled="true"' : ''}
        type="button"
        part="button">
        ${_iconSvg(this._icon)}
        <span class="tb-tooltip" role="tooltip">${label}</span>
      </button>
    `;
  }

  _wireEvents() {
    var self = this;
    var btn  = this.shadowRoot.querySelector('.tb-btn');
    var tip  = this.shadowRoot.querySelector('.tb-tooltip');
    if (!btn || !tip) return;

    /**
     * Place the tooltip above the cursor at the given mouse event position.
     * Matches the ads-tooltip cursor-follow formula exactly:
     *   GAP  = 16px between cursor tip and nearest tooltip edge
     *   guard = 8px viewport margin — tooltip never clips off-screen
     * position:fixed is set via style so it renders above all stacking contexts.
     */
    function positionTip(e) {
      var GAP = 16;
      var bW  = tip.offsetWidth;
      var bH  = tip.offsetHeight;
      var vw  = window.innerWidth;
      var vh  = window.innerHeight;

      // Centred above cursor (matches ads-tooltip 'top' placement formula)
      var x = e.clientX - bW / 2;
      var y = e.clientY - bH - GAP;

      // Clamp to viewport with 8px edge guard
      x = Math.max(8, Math.min(x, vw - bW - 8));
      y = Math.max(8, Math.min(y, vh - bH - 8));

      tip.style.position  = 'fixed';
      tip.style.left      = x + 'px';
      tip.style.top       = y + 'px';
      // Neutralise any CSS-class transforms so fixed coords aren't offset
      tip.style.transform = 'none';
      tip.style.bottom    = 'auto';
    }

    // Position and show immediately on enter — no delay, matching ads-tooltip behaviour.
    btn.addEventListener('mouseenter', function (e) {
      if (self._disabled) return;
      positionTip(e);
      tip.classList.add('tb-tooltip--visible');
    });

    btn.addEventListener('mousemove', function (e) {
      positionTip(e);
    });

    btn.addEventListener('mouseleave', function () {
      tip.classList.remove('tb-tooltip--visible');
    });

    // Hide tooltip on click (avoids it persisting after action fires)
    btn.addEventListener('mousedown', function () {
      tip.classList.remove('tb-tooltip--visible');
    });

    // Dispatch ads-toolbar-action — bubbles through shadow DOM into the host document
    btn.addEventListener('click', function () {
      if (self._disabled) return;
      self.dispatchEvent(new CustomEvent('ads-toolbar-action', {
        bubbles:  true,
        composed: true,
        detail: {
          icon:  self._icon,
          label: self._label,
        },
      }));
    });
  }

  _styles() {
    return `
      /* ── Host ────────────────────────────────────────────────────────── */
      :host {
        display: inline-flex;
        position: relative;
      }

      /* ── Icon button ────────────────────────────────────────────────── */
      .tb-btn {
        display:         inline-flex;
        align-items:     center;
        justify-content: center;
        width:           var(--toolbar-item-size, 32px);
        height:          var(--toolbar-item-size, 32px);
        padding:         0;
        border:          none;
        background:      transparent;
        color:           var(--toolbar-item-color, #808080);
        cursor:          pointer;
        border-radius:   var(--toolbar-item-radius, 0px);
        position:        relative;
        flex-shrink:     0;
        /* Motion: --duration-* tokens already resolve to a time (e.g. 150ms) in
           spec-tokens.css, so they are used directly. Wrapping them in
           calc(... * 1ms) multiplies time by time, which is invalid CSS and
           silently drops the whole transition declaration
           (button hover colours would snap). */
        transition:
          background var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0.85,0,0,1)),
          color       var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0.85,0,0,1));
      }

      .tb-btn:hover:not(:disabled) {
        background: var(--toolbar-item-bg-hover, #F5F5F5);
        color:      var(--toolbar-item-color-hover, #202020);
      }

      /* Active / toggled-on state — icon highlights brand purple */
      .tb-btn--active,
      .tb-btn--active:hover:not(:disabled) {
        background: var(--toolbar-item-bg-active, rgba(161,0,255,0.08));
        color:      var(--toolbar-item-color-active, #A100FF);
      }

      /* Disabled state */
      .tb-btn:disabled {
        opacity: 0.38;
        cursor:  not-allowed;
        color:   var(--toolbar-item-color, #808080);
      }

      /* Focus ring — WCAG 2.4.11 */
      .tb-btn:focus-visible {
        outline:        2px solid var(--toolbar-item-focus-ring, #A100FF);
        outline-offset: 2px;
      }

      /* ── Cursor-follow tooltip ─────────────────────────────────────── */
      /* position:fixed — placed by JS (_positionTip) on mouseenter and
         mousemove, matching the ads-tooltip cursor-follow formula exactly
         (GAP=16px above cursor, 8px viewport guard). Fixed positioning
         escapes any stacking context set by parent toolbar containers.
         No CSS anchor coordinates here — JS owns left/top. */
      .tb-tooltip {
        position:      fixed;
        left:          -9999px; /* off-screen until JS positions it */
        top:           -9999px;
        white-space:   nowrap;
        font-family:   var(--font-brand, 'Graphik', Arial, sans-serif);
        font-size:     12px;
        line-height:   1.4;
        padding:       5px 8px;
        background:    var(--toolbar-tooltip-bg, #202020);
        color:         var(--toolbar-tooltip-color, #ffffff);
        border:        1px solid var(--toolbar-tooltip-border, #CFCFCF);
        border-radius: var(--toolbar-tooltip-radius, 0px);
        z-index:       var(--toolbar-tooltip-z, 700);
        pointer-events:none;
        /* Hidden by default — revealed by .tb-tooltip--visible */
        opacity:    0;
        visibility: hidden;
        transition: opacity 120ms ease;
      }

      .tb-tooltip--visible {
        opacity:    1;
        visibility: visible;
      }

      /* ── Dark mode ────────────────────────────────────────────────────── */
      /* Explicit host-context rules guarantee correct icon colours when an
         ancestor carries data-theme="dark". These override the light-mode
         fallback values baked into the custom property declarations above.  */
      :host([data-ads-theme="dark"]) .tb-btn {
        color: var(--toolbar-item-color, #ACACAC);
      }
      :host([data-ads-theme="dark"]) .tb-btn:hover:not(:disabled) {
        background: var(--toolbar-item-bg-hover, #2A2A2A);
        color:      var(--toolbar-item-color-hover, #FFFFFF);
      }
      :host([data-ads-theme="dark"]) .tb-btn--active,
      :host([data-ads-theme="dark"]) .tb-btn--active:hover:not(:disabled) {
        background: var(--toolbar-item-bg-active, rgba(161, 0, 255, 0.12));
        color:      var(--toolbar-item-color-active, #A100FF);
      }
      :host([data-ads-theme="dark"]) .tb-btn:disabled {
        color:   var(--toolbar-item-color, #ACACAC);
        opacity: 0.38;
      }
    `;
  }
}

if (!customElements.get('ads-toolbar-item')) customElements.define('ads-toolbar-item', AdsToolbarItem);

// ─────────────────────────────────────────────────────────────────────────────
// AdsToolbarGroup
// ─────────────────────────────────────────────────────────────────────────────
// A flex row of related toolbar items. Consumers slot items directly as
// children; ads-toolbar auto-injects a separator between adjacent groups.

class AdsToolbarGroup extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: inline-flex;
          align-items: center;
          gap: 2px;
        }
      </style>
      <slot></slot>
    `;
  }
}

if (!customElements.get('ads-toolbar-group')) customElements.define('ads-toolbar-group', AdsToolbarGroup);

// ─────────────────────────────────────────────────────────────────────────────
// AdsToolbarSeparator
// ─────────────────────────────────────────────────────────────────────────────
// A 1px vertical divider between groups. Auto-injected by ads-toolbar between
// adjacent <ads-toolbar-group> elements — can also be placed manually.

class AdsToolbarSeparator extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display:     inline-block;
          width:       1px;
          height:      var(--toolbar-separator-height, 24px);
          background:  var(--toolbar-separator-color, #CFCFCF);
          flex-shrink: 0;
          margin:      0 var(--toolbar-separator-margin-x, 4px);
          align-self:  center;
        }
      </style>
    `;
  }
}

if (!customElements.get('ads-toolbar-separator')) customElements.define('ads-toolbar-separator', AdsToolbarSeparator);

// ─────────────────────────────────────────────────────────────────────────────
// AdsToolbar
// ─────────────────────────────────────────────────────────────────────────────
// The outer toolbar container.
//
// Attributes:
//   label     string  — aria-label for the toolbar region (default: "Toolbar")
//   size      "sm"|"md"  — compact (sm, 32px items) or default (md, 36px items)
//             Currently only changes padding; item size is set on ads-toolbar-item.
//
// Auto-separator injection:
//   On each slotchange, ads-toolbar walks its light DOM children and inserts an
//   <ads-toolbar-separator data-auto> between each pair of adjacent
//   <ads-toolbar-group> elements. Previously-injected separators are removed
//   first to avoid duplication. The data-auto attribute marks auto-injected
//   separators so they can be distinguished from manually placed ones.
//
//   Note: CSS ::slotted(ads-toolbar-group + ads-toolbar-group) selectors cannot
//   apply pseudo-elements or adjacent-sibling styles across shadow boundaries,
//   so JS injection is the only viable approach.

class AdsToolbar extends HTMLElement {
  static get observedAttributes() {
    return ['label', 'size'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._onSlotChange = this._injectSeparators.bind(this);
  }

  get _label() { return this.getAttribute('label') || 'Toolbar'; }
  get _size()  { return this.getAttribute('size')  || 'md'; }

  connectedCallback() {
    if (window.adsTheme) window.adsTheme.watch(this);
    this._render();
    // _render() wires the slotchange listener; call inject directly for first paint
    this._injectSeparators();
  }

  disconnectedCallback() {
    if (window.adsTheme) window.adsTheme.unwatch(this);
    var slot = this.shadowRoot.querySelector('slot');
    if (slot) slot.removeEventListener('slotchange', this._onSlotChange);
  }

  attributeChangedCallback() {
    if (this.shadowRoot.childElementCount) {
      this._render();
      this._injectSeparators();
    }
  }

  _render() {
    this.shadowRoot.innerHTML = `
      <style>${this._styles()}</style>
      <div class="tb-root tb-root--${this._size}" role="toolbar" aria-label="${this._label}" part="root">
        <slot></slot>
      </div>
    `;
    // Wire slotchange once, here — callers must NOT add it again
    var slot = this.shadowRoot.querySelector('slot');
    if (slot) slot.addEventListener('slotchange', this._onSlotChange);
  }

  /**
   * Insert <ads-toolbar-separator data-auto> between adjacent groups.
   *
   * Guard: if the separator count already matches (groups − 1) we return
   * immediately, preventing an infinite slotchange loop. Inserting or removing
   * light-DOM children triggers slotchange on the shadow slot; without this
   * guard the removal → re-insert cycle would repeat forever.
   */
  _injectSeparators() {
    var children  = Array.from(this.children);
    var groups    = children.filter(function (c) { return c.tagName === 'ADS-TOOLBAR-GROUP'; });
    var autoSeps  = children.filter(function (c) {
      return c.tagName === 'ADS-TOOLBAR-SEPARATOR' && c.hasAttribute('data-auto');
    });
    var target = Math.max(0, groups.length - 1);

    // Already correct — do nothing so we don't trigger another slotchange
    if (autoSeps.length === target) return;

    // Remove stale auto-separators, then insert the right number
    autoSeps.forEach(function (sep) { sep.remove(); });

    // Re-snapshot after removal (manual separators may sit between groups)
    var updated = Array.from(this.children);
    for (var i = 0; i < updated.length - 1; i++) {
      if (
        updated[i].tagName === 'ADS-TOOLBAR-GROUP' &&
        updated[i + 1].tagName === 'ADS-TOOLBAR-GROUP'
      ) {
        var sep = document.createElement('ads-toolbar-separator');
        sep.setAttribute('data-auto', '');
        updated[i].insertAdjacentElement('afterend', sep);
      }
    }
  }

  _styles() {
    return `
      /* ── Host ────────────────────────────────────────────────────────── */
      :host {
        display: inline-block;
      }

      /* ── Toolbar root ────────────────────────────────────────────────── */
      .tb-root {
        display:       inline-flex;
        align-items:   center;
        gap:           var(--toolbar-gap, 2px);
        padding:       var(--toolbar-padding-y, 4px) var(--toolbar-padding-x, 8px);
        background:    var(--toolbar-bg, transparent);
        border:        1px solid var(--toolbar-border-color, transparent);
        border-radius: var(--toolbar-border-radius, 0px);
        box-shadow:    var(--toolbar-shadow, none);
        flex-wrap:     wrap;
        row-gap:       4px;
      }

      /* Size variants: sm = tighter padding, md = default */
      .tb-root--sm { padding: 2px 6px; } /* sm uses fixed tighter padding */
      .tb-root--md { padding: var(--toolbar-padding-y, 4px) var(--toolbar-padding-x, 8px); }

      /* Dark mode — explicit surface colour for when an ancestor carries
         data-theme="dark". Token cascade through shadow DOM is reliable in
         Chrome/Safari but this rule guarantees correct fallback behaviour. */
      :host([data-ads-theme="dark"]) .tb-root {
        background: var(--toolbar-bg, #1a1a1a);
      }
    `;
  }
}

if (!customElements.get('ads-toolbar')) customElements.define('ads-toolbar', AdsToolbar);

})();
