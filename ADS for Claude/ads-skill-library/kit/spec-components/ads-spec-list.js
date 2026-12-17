/**
 * ADS List — <ads-list>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * A content list: a bulleted (unordered) or numbered (ordered) list of short,
 * parallel statements in running content. Unordered items get a small solid
 * SQUARE marker in the brand purple, aligned to the first line of text;
 * ordered items keep the browser's native numbering. Supports a bold
 * "Lead-in: text" pattern (a <strong> at the start of the item), three type
 * sizes, a two-column layout, one level of nesting, and an inverse mode for
 * black / dark-image surfaces.
 *
 * ─── Why light DOM (no shadow root) ─────────────────────────────────────────
 * <ads-list> is a styling + semantics WRAPPER around a native <ul> or <ol>
 * that the author writes. It deliberately does not render its own list in a
 * shadow root:
 *   - Native <ul>/<ol>/<li> give screen readers "list, 6 items" and
 *     "1 of 6" for free, with no ARIA re-implementation.
 *   - The list is ordinary document content — it renders (with browser
 *     bullets) before or without JavaScript, is indexable, copy-pastes
 *     cleanly and works in reader modes.
 *   - Ordered-list features (start, reversed, <li value>) keep working.
 *   - The author picks <ul> vs <ol>, so the markup — not an attribute —
 *     decides whether order carries meaning.
 * Because the list lives in light DOM, the component injects ONE shared
 * <style data-ads-list-styles> element into the root it is rendered in
 * (document.head, or the enclosing shadow root). Every selector is scoped
 * under the ads-list tag so nothing leaks to other lists on the page.
 *
 * ─── Safari / VoiceOver list semantics ──────────────────────────────────────
 * Unordered markers are drawn with li::before (a sized, coloured square),
 * which requires list-style: none. WebKit drops list semantics from lists
 * styled with list-style: none, so the component sets role="list" on the
 * managed <ul>/<ol> (and any nested list) to restore them. A
 * MutationObserver re-applies this when list markup is swapped or added.
 * The ::before marker has empty content, so it is never announced.
 *
 * No ES module imports or external dependencies. Load with a plain
 * <script src="ads-spec-list.js"></script> tag.
 *
 * All visual values come from spec-tokens.css (--list-* component tokens and
 * the --typeramp-body-* ramp). Size tokens are px lengths, so every length
 * is written as var(--token).
 *
 * Attributes / Properties:
 *   size     {string}  "sm" | "md" | "lg"            Default: "md"
 *            Type ramp and spacing tier.
 *            sm = Body/SM 14/22 · 20px indent ·  8px item gap
 *            md = Body/MD 16/24 · 28px indent · 12px item gap
 *            lg = Body/LG 18/28 · 32px indent · 16px item gap
 *            The square marker is 8×8px (--list-marker-size) at every size,
 *            centred on the first line box.
 *
 *   columns  {string}  "1" | "2"                      Default: "1"
 *            "2" flows items top-to-bottom into two columns (CSS multi-column,
 *            so reading order = DOM order). Each column has a minimum width of
 *            --list-column-min-width (240px); when the list's OWN width can't
 *            fit two columns it collapses to one automatically — container-
 *            relative, not viewport-relative.
 *
 *   mode     {string}  "default" | "inverse"          Default: "default"
 *            default = theme-scoped: black text + #A100FF squares in light;
 *                      white text + #C2A3FF squares under [data-theme="dark"].
 *            inverse = fixed white text + fixed #A100FF squares, for black or
 *                      dark-image surfaces regardless of theme (the
 *                      Accenture.com treatment).
 *
 * Content model:
 *   Exactly one <ul> or <ol> as a direct child. Items are <li>. Nest a second
 *   native list inside an <li> for a sub-level (max 2 levels in total). Do
 *   not nest another <ads-list>.
 *     Level 1 <ul>  solid square marker
 *     Level 2 <ul>  hollow square marker (same colour)
 *     Level 1 <ol>  1. 2. 3.
 *     Level 2 <ol>  a. b. c.
 *
 * Lead-in pattern:
 *   <li><strong>Fairness:</strong> We actively mitigate bias</li>
 *   <strong> renders in Graphik Semibold (--list-leadin-font-weight, 600) in
 *   the same neutral text colour as the rest of the item — never coloured.
 *
 * Events: none. Slots: none (light DOM). CSS parts: none.
 *
 * Usage:
 *   <script src="ads-spec-list.js"></script>
 *
 *   <!-- Unordered (default) -->
 *   <ads-list>
 *     <ul>
 *       <li><strong>Fairness:</strong> We actively mitigate bias</li>
 *       <li><strong>Safety &amp; privacy:</strong> Your data is protected</li>
 *     </ul>
 *   </ads-list>
 *
 *   <!-- Ordered, large, two columns -->
 *   <ads-list size="lg" columns="2">
 *     <ol>
 *       <li>Create your profile</li>
 *       <li>Upload your CV</li>
 *     </ol>
 *   </ads-list>
 *
 *   <!-- Inverse — on a black / dark-image surface -->
 *   <ads-list mode="inverse" columns="2"> <ul> … </ul> </ads-list>
 *
 * Dependencies:
 *   spec-tokens.css — provides --list-*, --typeramp-body-*, --font-brand.
 */

/* Attribute value sets — anything else falls back to the default. */
const ADS_LIST_SIZES   = ['sm', 'md', 'lg'];
const ADS_LIST_COLUMNS = ['1', '2'];
const ADS_LIST_MODES   = ['default', 'inverse'];

/* Maximum supported nesting depth (level 1 + one sub-level). */
const ADS_LIST_MAX_DEPTH = 2;

/* data-* attribute that marks the shared stylesheet so it is injected once per root. */
const ADS_LIST_STYLE_ATTR = 'data-ads-list-styles';


class AdsList extends HTMLElement {

  // ─── Observed attributes ──────────────────────────────────────────────────
  // All visual changes are pure CSS attribute selectors (ads-list[size="sm"]
  // etc.), so attribute changes only need validation — no re-render.

  static get observedAttributes() {
    return ['size', 'columns', 'mode'];
  }

  constructor() {
    super();
    this._observer = null;
    // True while a post-parse validation is pending (see _enhance).
    this._validationQueued = false;
  }

  // ─── Attribute accessors ──────────────────────────────────────────────────
  // Getters return the validated value; setters reflect to the attribute so
  // property-binding frameworks (Angular/React) drive the same CSS selectors.

  /** "sm" | "md" | "lg" */
  get size() {
    const v = this.getAttribute('size');
    return ADS_LIST_SIZES.includes(v) ? v : 'md';
  }
  set size(v) { this.setAttribute('size', v); }

  /** "1" | "2" */
  get columns() {
    const v = this.getAttribute('columns');
    return ADS_LIST_COLUMNS.includes(v) ? v : '1';
  }
  set columns(v) { this.setAttribute('columns', String(v)); }

  /** "default" | "inverse" */
  get mode() {
    const v = this.getAttribute('mode');
    return ADS_LIST_MODES.includes(v) ? v : 'default';
  }
  set mode(v) { this.setAttribute('mode', v); }

  /** Read-only — "ordered" when the managed list is an <ol>, else "unordered". */
  get listType() {
    const list = this._rootList();
    return list && list.tagName === 'OL' ? 'ordered' : 'unordered';
  }

  // ─── Lifecycle ────────────────────────────────────────────────────────────

  connectedCallback() {
    this._ensureStyles();
    this._enhance();
    this._startObserver();
  }

  disconnectedCallback() {
    if (this._observer) {
      this._observer.disconnect();
      this._observer = null;
    }
  }

  attributeChangedCallback(name, oldValue, newValue) {
    // Warn (don't throw) on unsupported values — CSS already falls back to
    // the default because only the valid values have selectors.
    const allowed = { size: ADS_LIST_SIZES, columns: ADS_LIST_COLUMNS, mode: ADS_LIST_MODES }[name];
    if (newValue !== null && allowed && !allowed.includes(newValue)) {
      // this[name] is the validated getter, i.e. the default in use.
      console.warn('[ads-list] Unsupported ' + name + '="' + newValue + '" — using "' + this[name] + '". Allowed: ' + allowed.join(', ') + '.');
    }
  }

  // ─── Light DOM enhancement ────────────────────────────────────────────────

  /** The single direct-child <ul>/<ol> this wrapper manages (or null). */
  _rootList() {
    return this.querySelector(':scope > ul, :scope > ol');
  }

  /**
   * Restores list semantics (role="list") on every managed list and checks
   * the content model. Safe to call repeatedly.
   */
  _enhance() {
    // role="list" on the root list and any nested lists — WebKit removes
    // list semantics when list-style is none (see header comment).
    this.querySelectorAll('ul, ol').forEach((list) => {
      if (list.getAttribute('role') !== 'list') list.setAttribute('role', 'list');
    });

    // Content-model warnings wait until the document has finished parsing —
    // if this script runs in <head>, connectedCallback fires before the
    // children exist, and the observer re-runs _enhance as they arrive.
    if (document.readyState === 'loading') {
      if (this._validationQueued) return; // one deferred check per instance
      this._validationQueued = true;
      document.addEventListener('DOMContentLoaded', () => this._validate(), { once: true });
    } else {
      this._validate();
    }
  }

  /** Console warnings for markup outside the spec (never throws). */
  _validate() {
    if (!this._rootList()) {
      console.warn('[ads-list] Expected a <ul> or <ol> as a direct child. Native list markup is required for list semantics.');
    }

    // Nesting guard — level 3+ is outside the spec (hard to scan, and the
    // indent eats the measure). Styled like level 2 but flagged.
    const tooDeep = this.querySelector(':scope > :is(ul, ol) li :is(ul, ol) li :is(ul, ol)');
    if (tooDeep) {
      console.warn('[ads-list] Lists nested deeper than ' + ADS_LIST_MAX_DEPTH + ' levels are not supported. Flatten the content, or split it into separate lists with headings.');
    }

    // Nested <ads-list> is not supported — nest native lists instead.
    if (this.querySelector('ads-list')) {
      console.warn('[ads-list] Do not nest <ads-list> inside <ads-list>. Nest a native <ul>/<ol> inside the <li> instead.');
    }
  }

  /**
   * Re-enhance when list markup is added, removed or swapped (e.g. ul → ol).
   * Only childList is observed, so our own role attribute writes never
   * re-trigger it (and _enhance is idempotent anyway).
   */
  _startObserver() {
    if (this._observer) return;
    this._observer = new MutationObserver(() => this._enhance());
    this._observer.observe(this, { childList: true, subtree: true });
  }

  // ─── Shared stylesheet ────────────────────────────────────────────────────

  /**
   * Injects the list stylesheet once into the root this element lives in:
   * document.head for normal pages, or the enclosing shadow root when an
   * <ads-list> is rendered inside another component.
   */
  _ensureStyles() {
    const root   = this.getRootNode();
    const target = (root instanceof ShadowRoot) ? root : document.head;
    if (target.querySelector('style[' + ADS_LIST_STYLE_ATTR + ']')) return;

    const style = document.createElement('style');
    style.setAttribute(ADS_LIST_STYLE_ATTR, '');
    style.textContent = AdsList.styles;
    target.appendChild(style);
  }

  /**
   * The stylesheet. Every rule is scoped under the ads-list tag. Private
   * --_list-* custom properties hold the per-size / per-mode values so the
   * structural rules below are written once.
   */
  static get styles() {
    // IMPORTANT: no backtick characters are permitted inside this string.
    return `
      /* ── Host — defaults are the MD size + default mode ──────────────── */
      ads-list {
        /* Size tier (overridden by [size] blocks below). Line height and
           marker size are px lengths; the marker offset is computed from
           them with calc((line-height − marker) / 2). */
        --_list-font-size:      var(--typeramp-body-md-font-size);
        --_list-line-height:    var(--typeramp-body-md-line-height);
        --_list-letter-spacing: var(--typeramp-body-md-letter-spacing);
        --_list-indent:         var(--list-indent-md);
        --_list-item-gap:       var(--list-item-gap-md);

        /* Colour (overridden by [mode="inverse"]). */
        --_list-text-color:     var(--list-text-color);
        --_list-marker-color:   var(--list-marker-color);
        --_list-number-color:   var(--list-number-color);

        display:        block;
        font-family:    var(--font-brand, 'Graphik', Arial, sans-serif);
        font-size:      var(--_list-font-size);
        line-height:    var(--_list-line-height);
        letter-spacing: var(--_list-letter-spacing);
        font-weight:    var(--font-weight-regular, 400);
        color:          var(--_list-text-color);
      }

      /* ── Sizes ────────────────────────────────────────────────────────── */
      ads-list[size="sm"] {
        --_list-font-size:      var(--typeramp-body-sm-font-size);
        --_list-line-height:    var(--typeramp-body-sm-line-height);
        --_list-letter-spacing: var(--typeramp-body-sm-letter-spacing);
        --_list-indent:         var(--list-indent-sm);
        --_list-item-gap:       var(--list-item-gap-sm);
      }
      ads-list[size="lg"] {
        --_list-font-size:      var(--typeramp-body-lg-font-size);
        --_list-line-height:    var(--typeramp-body-lg-line-height);
        --_list-letter-spacing: var(--typeramp-body-lg-letter-spacing);
        --_list-indent:         var(--list-indent-lg);
        --_list-item-gap:       var(--list-item-gap-lg);
      }

      /* ── Inverse — fixed white text + fixed core purple, any theme ───── */
      ads-list[mode="inverse"] {
        --_list-text-color:   var(--list-text-color-inverse);
        --_list-marker-color: var(--list-marker-color-inverse);
        --_list-number-color: var(--list-number-color-inverse);
      }

      /* ── Reset — every list inside the wrapper ────────────────────────── */
      ads-list ul,
      ads-list ol {
        margin:  0;
        padding: 0;
      }
      ads-list li {
        margin:  0;
        padding: 0;
      }

      /* Vertical rhythm between items (margin, not gap, so it works inside
         CSS columns — the margin is truncated at a column break, so both
         columns start flush at the top). */
      ads-list li + li {
        margin-block-start: var(--_list-item-gap);
      }

      /* Lead-in — "Label:" in Graphik Semibold, same neutral colour. */
      ads-list strong,
      ads-list b {
        font-weight: var(--list-leadin-font-weight, 600);
        color:       inherit;
      }

      /* ── Unordered — solid square brand marker ─────────────────────────
         list-style: none + li::before. role="list" (set by the component)
         keeps list semantics in Safari/VoiceOver. */
      ads-list ul {
        list-style: none;
      }
      ads-list ul > li {
        position:             relative;
        padding-inline-start: var(--_list-indent);
      }
      ads-list ul > li::before {
        content:            "";
        position:           absolute;
        inset-inline-start: 0;
        /* Centre the square on the FIRST line box, not the whole item. */
        top:        calc((var(--_list-line-height) - var(--list-marker-size)) / 2);
        width:      var(--list-marker-size);
        height:     var(--list-marker-size);
        box-sizing: border-box;
        background: var(--_list-marker-color);
        border-radius: 0; /* ADS: square, never round */
      }

      /* ── Ordered — native numbering, neutral semibold numerals ─────────
         Native ::marker keeps start / reversed / <li value> working and
         needs no ARIA. The indent is a margin on each li (not padding on
         the ol) so numbers stay inside each column in columns="2". */
      ads-list ol {
        list-style: decimal;
      }
      ads-list ol > li {
        margin-inline-start: var(--_list-indent);
      }
      ads-list ol > li::marker {
        color:                var(--_list-number-color);
        font-weight:          var(--list-number-font-weight, 600);
        font-variant-numeric: tabular-nums;
      }

      /* ── Level 2 (nested) ─────────────────────────────────────────────── */
      ads-list li > ul,
      ads-list li > ol {
        margin-block-start: var(--_list-item-gap);
      }
      /* Nested unordered — hollow square in the same colour. */
      ads-list li ul > li::before {
        background: transparent;
        border: var(--list-marker-nested-border-width) solid var(--_list-marker-color);
      }
      /* Nested ordered — a. b. c. */
      ads-list li ol {
        list-style: lower-alpha;
      }

      /* ── Two columns — container-relative collapse ─────────────────────
         columns: <count> <min-width> gives at most 2 columns, each at least
         --list-column-min-width wide; narrower containers get one column.
         Multi-column keeps reading order = DOM order (down, then across). */
      ads-list[columns="2"] > ul,
      ads-list[columns="2"] > ol {
        columns:    2 var(--list-column-min-width);
        column-gap: var(--list-column-gap);
      }
      ads-list[columns="2"] > ul > li,
      ads-list[columns="2"] > ol > li {
        break-inside: avoid; /* never split an item across columns */
      }

      /* ── Windows High Contrast / forced colours ─────────────────────────
         Forced colours strip backgrounds, which would erase the square.
         Paint it with the system text colour instead. */
      @media (forced-colors: active) {
        ads-list ul > li::before {
          forced-color-adjust: none;
          background: CanvasText;
        }
        ads-list li ul > li::before {
          background:   transparent;
          border-color: CanvasText;
        }
      }
    `;
  }
}

if (!customElements.get('ads-list')) {
  customElements.define('ads-list', AdsList);
}
