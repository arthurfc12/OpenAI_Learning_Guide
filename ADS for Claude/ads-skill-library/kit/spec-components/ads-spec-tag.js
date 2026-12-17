/**
 * ADS Tag — <ads-tag>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * A compact, inline label used to categorize or annotate content.
 * Purely informational — read-only, no hover or selected state.
 *
 * No ES module imports or external dependencies. Load with a plain
 * <script src="ads-spec-tag.js"></script> tag. Works from the file:// protocol
 * used in this prototype environment.
 *
 * All CSS custom properties fall back to raw Figma / ADS spec hex values so the
 * component renders correctly even if spec-tokens.css is absent.
 *
 * Attributes / Properties:
 *   variant  {string}   "blue" | "aqua" | "pink" | "purple-light" |
 *                       "purple-dark" | "neutral"
 *            Default: "neutral"
 *            All variants use 20% opacity so the background adapts naturally
 *            to both light and dark host surfaces. Text is black in light mode
 *            and white in dark mode for all variants.
 *            blue         = secondary blue (#224BFF) at 20% opacity
 *            aqua         = secondary aqua (#05F2DB) at 20% opacity
 *            pink         = secondary pink (#FF50A0) at 20% opacity
 *            purple-light = brand-200 (#C2A3FF) at 20% opacity (light purple)
 *            purple-dark  = brand-400 (#7500C0) at 20% opacity (dark purple)
 *            neutral      = neutral-300 (#808080) at 20% opacity
 *
 *   size     {string}   "sm" | "md"
 *            Default: "md"
 *            sm = 24px height, 12px type, 8px horizontal padding
 *            md = 32px height, 14px type, 12px horizontal padding
 *
 *   label    {string}   The text content of the tag.
 *
 *   disabled {boolean}  Mutes the tag to 40% opacity; disables pointer events.
 *
 * Shadow DOM structure:
 *   <span class="tag tag--{size} tag--{variant} [tag--disabled]" part="base">
 *     <span class="tag__label" part="label">{label}</span>
 *   </span>
 *
 * CSS Parts:
 *   base   The inner <span> wrapper. Target with ads-tag::part(base) { }.
 *   label  The text <span>. Target with ads-tag::part(label) { }.
 *
 * Usage:
 *   <script src="ads-spec-tag.js"></script>
 *
 *   <!-- Default — neutral, md -->
 *   <ads-tag label="Category"></ads-tag>
 *
 *   <!-- Variants -->
 *   <ads-tag variant="brand"    label="New"></ads-tag>
 *   <ads-tag variant="success"  label="Active"></ads-tag>
 *   <ads-tag variant="warning"  label="Review"></ads-tag>
 *   <ads-tag variant="critical" label="Urgent"></ads-tag>
 *   <ads-tag variant="info"     label="In progress"></ads-tag>
 *   <ads-tag variant="inverse"  label="Internal"></ads-tag>
 *
 *   <!-- Small size -->
 *   <ads-tag variant="brand" size="sm" label="New"></ads-tag>
 *
 *   <!-- Disabled -->
 *   <ads-tag variant="brand" label="Locked" disabled></ads-tag>
 *
 *   <!-- Dark mode — add data-theme="dark" to any ancestor -->
 *   <div data-theme="dark">
 *     <ads-tag variant="brand"   label="Dark brand"></ads-tag>
 *     <ads-tag variant="success" label="Active"></ads-tag>
 *   </div>
 *
 * ADS guidelines summary:
 *   - Square corners (--radius-square: 0px) — no rounded corners.
 *   - Never use text-transform: uppercase on tags (ADS rule for badges/chips).
 *   - Font weight is regular (400) — tags label content, not call attention to it.
 *   - Text color is black (light) or white (dark) across all variants.
 *   - Borders are always transparent — color differentiation via background only.
 */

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


class AdsTag extends HTMLElement {

  // ─── Observed attributes ──────────────────────────────────────────────────

  static get observedAttributes() {
    return ['variant', 'size', 'label', 'disabled'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  // ─── Attribute accessors ──────────────────────────────────────────────────

  /** "blue" | "aqua" | "pink" | "purple-light" | "purple-dark" | "neutral" */
  get variant() {
    var v = this.getAttribute('variant');
    return ['blue', 'aqua', 'pink', 'purple-light', 'purple-dark', 'neutral'].includes(v) ? v : 'neutral';
  }

  /** "sm" | "md" */
  get size() {
    var s = this.getAttribute('size');
    return ['sm', 'md'].includes(s) ? s : 'md';
  }

  /** The tag text label. */
  get label() {
    return this.getAttribute('label') || '';
  }

  /** True when the tag is in a disabled (muted, non-interactive) state. */
  get disabled() {
    return this.hasAttribute('disabled');
  }

  // ─── Lifecycle ────────────────────────────────────────────────────────────

  disconnectedCallback() { if (window.adsTheme) window.adsTheme.unwatch(this); }

  connectedCallback() {
    if (window.adsTheme) window.adsTheme.watch(this);
    this._render();
  }

  attributeChangedCallback() {
    if (this.isConnected) this._render();
  }

  // ─── Rendering ───────────────────────────────────────────────────────────

  _render() {
    this.shadowRoot.innerHTML = '<style>' + this._css() + '</style>' + this._html();
  }

  _html() {
    var variant = this._escape(this.variant);
    var size    = this._escape(this.size);
    var label   = this._escape(this.label);
    var classes = 'tag tag--' + size + ' tag--' + variant;
    if (this.disabled) classes += ' tag--disabled';

    return (
      '<span class="' + classes + '" part="base">' +
        '<span class="tag__label" part="label">' + label + '</span>' +
      '</span>'
    );
  }

  _css() {
    // IMPORTANT: no backtick characters are permitted inside this string.
    return `
      /* ── :host ───────────────────────────────────────────────────────────────
         Inline-block keeps tags flowing with text. vertical-align: middle aligns
         the tag center with adjacent inline text content.                       */
      :host {
        display:        inline-block;
        vertical-align: middle;
        line-height:    0;
      }

      /* ── Base tag ────────────────────────────────────────────────────────────
         CSS cascade-variable architecture: base sets the background default;
         variant blocks only override --tag-bg. Text color is controlled by
         --tag-text which is set globally per mode, not per variant.

         All borders are transparent — variants differentiate by background only. */
      .tag {
        /* Cascade variable — overridden by variant blocks below */
        --tag-bg:   var(--color-neutral-100, #F1F1EF);

        /* Light-mode text: always black. Set at base; dark-mode rule overrides. */
        --tag-text: var(--color-neutral-black, #000000);

        /* Layout */
        display:          inline-flex;
        align-items:      center;
        box-sizing:       border-box;

        /* ADS rule: square corners on all tags */
        border-radius:    var(--radius-square, 0px);

        /* Border always transparent — background provides the color signal */
        border:           1px solid transparent;

        background-color: var(--tag-bg);
        color:            var(--tag-text);

        /* Typography — regular weight; sentence case (never uppercase per ADS) */
        font-family:  var(--font-brand, 'Graphik', Arial, sans-serif);
        font-weight:  400;
        line-height:  1;
        white-space:  nowrap;
        user-select:  none;
      }

      /* ── Sizes ───────────────────────────────────────────────────────────── */

      /* SM — 24px height, 12px type (Body / XS scale) */
      .tag--sm {
        height:    24px;
        padding:   0 8px;
        font-size: 12px;
      }

      /* MD — 32px height, 14px type (Body / SM scale) */
      .tag--md {
        height:    32px;
        padding:   0 12px;
        font-size: 14px;
      }

      /* ── Disabled ─────────────────────────────────────────────────────────── */
      .tag--disabled {
        opacity:        0.4;
        pointer-events: none;
      }

      /* ── Label ────────────────────────────────────────────────────────────── */
      .tag__label {
        line-height: 1;
      }

      /* ══ Variant blocks ═══════════════════════════════════════════════════════
         All backgrounds use rgba at 20% opacity so they adapt automatically to
         both light and dark host surfaces without needing separate dark-mode
         overrides per variant. On a light surface the color reads as a pastel
         tint; on a dark surface it reads as a deep tinted fill.               */

      /* Secondary colors — ADS brand secondary palette */
      .tag--blue  { --tag-bg: rgba(34,  75,  255, 0.20); } /* --color-secondary-blue  #224BFF */
      .tag--aqua  { --tag-bg: rgba(5,   242, 219, 0.20); } /* --color-secondary-aqua  #05F2DB */
      .tag--pink  { --tag-bg: rgba(255, 80,  160, 0.20); } /* --color-secondary-pink  #FF50A0 */

      /* Purple scale — light and dark brand purples */
      .tag--purple-light { --tag-bg: rgba(194, 163, 255, 0.20); } /* --color-brand-200 #C2A3FF */
      .tag--purple-dark  { --tag-bg: rgba(117, 0,   192, 0.20); } /* --color-brand-400 #7500C0 */

      /* Neutral */
      .tag--neutral { --tag-bg: rgba(128, 128, 128, 0.20); } /* --color-neutral-300 #808080 */

      /* ══ Dark mode ════════════════════════════════════════════════════════════
         Only one rule needed — flip text to white. The rgba backgrounds are
         mode-agnostic: they blend with the host surface color automatically.   */

      :host([data-ads-theme="dark"]) .tag {
        --tag-text: var(--color-neutral-white, #ffffff);
      }
    `;
  }

  /** HTML-escapes values to prevent injection via attributes. */
  _escape(str) {
    return String(str)
      .replace(/&/g,  '&amp;')
      .replace(/</g,  '&lt;')
      .replace(/>/g,  '&gt;')
      .replace(/"/g,  '&quot;');
  }
}

customElements.define('ads-tag', AdsTag);
