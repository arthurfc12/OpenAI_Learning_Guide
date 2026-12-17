/**
 * ADS Badge — <ads-badge>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * A small notification indicator used to surface message counts or status
 * within other components (navigation icons, avatars, buttons, etc.).
 *
 * Two types, determined by whether a label is present:
 *   • Indicator (no label)  — 8×8 px dot. Signals activity without a count.
 *   • Numbered  (label set) — 20×20 px minimum circle showing a count/text.
 *
 * Native Custom Element, shadow DOM. Mirrors the Lit-based ads-badge in
 * storybook-sample/assets/ (class extends LitElement → class extends HTMLElement,
 * @property decorators → observedAttributes + getters, html`` → innerHTML,
 * static styles → shadow DOM <style> injection).
 *
 * All visual values come from CSS custom properties in spec-tokens.css — they
 * cascade through the shadow boundary automatically. Length tokens are px
 * values and are used directly, e.g. var(--X, Npx).
 *
 * Attributes:
 *   variant  {string}  "neutral" | "brand" | "critical" | "warning" | "success" | "info"
 *            Default: "neutral"
 *            "neutral" uses --color-neutral-black (no --badge-color-neutral token
 *            exists in spec-tokens.css — this is a known gap). All other variants
 *            use their corresponding --badge-color-{variant} token, which resolves
 *            to -300 status primitives in light mode and -200 in dark mode.
 *
 *   label    {string}  Optional. When absent: renders as an 8×8 dot indicator.
 *            When present: renders as a 20×20 min-width numbered badge showing
 *            the label text (typically a count: "3", "12", "99+").
 *
 * Accessibility:
 *   Badges are typically nested inside a component that provides the full
 *   announcement (e.g. "Notifications, 3 unread"). In those cases set
 *   aria-hidden="true" on the host. When the badge IS the sole indicator,
 *   set aria-label on the host element from the outside.
 *
 * Usage:
 *   <!-- Indicator dot — neutral variant (default) -->
 *   <ads-badge variant="neutral"></ads-badge>
 *
 *   <!-- Indicator dot — status variants -->
 *   <ads-badge variant="brand"></ads-badge>
 *   <ads-badge variant="critical"></ads-badge>
 *   <ads-badge variant="warning"></ads-badge>
 *   <ads-badge variant="success"></ads-badge>
 *   <ads-badge variant="info"></ads-badge>
 *
 *   <!-- Numbered badge — brand variant -->
 *   <ads-badge variant="brand" label="3"></ads-badge>
 *
 *   <!-- In context: overlaid on an icon (most common pattern) -->
 *   <div style="position: relative; display: inline-flex;">
 *     <svg><!-- notification bell icon --></svg>
 *     <ads-badge variant="brand" label="5"
 *       style="position: absolute; top: -4px; right: -4px;"
 *       aria-label="5 unread notifications">
 *     </ads-badge>
 *   </div>
 *
 *   <!-- Dark mode — data-theme="dark" on any ancestor cascades dark tokens -->
 *   <div data-theme="dark">
 *     <ads-badge variant="brand" label="2"></ads-badge>
 *   </div>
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

class AdsBadge extends HTMLElement {

  // ─── Observed attributes ──────────────────────────────────────────────────
  // Changes to these trigger attributeChangedCallback → re-render.

  static get observedAttributes() {
    return ['variant', 'label'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  // ─── Attribute accessors ──────────────────────────────────────────────────

  /** @returns {"neutral"|"brand"|"critical"|"warning"|"success"|"info"} */
  get variant() { return this.getAttribute('variant') || 'neutral'; }

  /**
   * @returns {string} The badge label text. Empty string when no label attribute
   * is set, which causes the badge to render as a dot indicator.
   */
  get label() {
    const val = this.getAttribute('label');
    return val !== null ? val : '';
  }

  /**
   * @returns {boolean} True when a non-empty label attribute is present.
   * Drives the sm (indicator) vs md (numbered) size class.
   */
  get hasLabel() {
    const val = this.getAttribute('label');
    return val !== null && val.trim() !== '';
  }

  // ─── Lifecycle ────────────────────────────────────────────────────────────

  disconnectedCallback() { if (window.adsTheme) window.adsTheme.unwatch(this); }

  connectedCallback() {
    if (window.adsTheme) window.adsTheme.watch(this);
    this._buildShadow();
  }

  attributeChangedCallback() {
    // Re-render only once connected — avoids a no-op render during construction.
    if (this.isConnected) this._buildShadow();
  }

  // ─── Private — rendering ─────────────────────────────────────────────────

  /** Replaces the entire shadow DOM with fresh CSS + HTML. */
  _buildShadow() {
    this.shadowRoot.innerHTML = `<style>${this._css()}</style>${this._html()}`;
  }

  /**
   * Returns the badge markup. Size class mirrors the Storybook pattern:
   * "ads-badge-sm" for indicator (no label), "ads-badge-md" for numbered.
   */
  _html() {
    const { variant, label, hasLabel } = this;
    const sizeClass = hasLabel ? 'ads-badge-md' : 'ads-badge-sm';
    const classes = ['ads-badge', `ads-badge-${variant}`, sizeClass].join(' ');

    return `
      <span class="${classes}">
        ${hasLabel ? `<span class="badge-label">${this._escape(label)}</span>` : ''}
      </span>
    `;
  }

  _css() {
    return `
      /* Host: inline-block keeps the badge in flow without disrupting line height. */
      :host {
        display: inline-block;
        vertical-align: middle;
        line-height: 0;
      }

      /* ── Base badge ──────────────────────────────────────────────────────── */
      /* Shared styles for both indicator and numbered types.                  */
      /* All --badge-* sizing tokens are px lengths; use var(…) directly. */

      .ads-badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;

        /* 999px gives a pill that collapses to a circle at 8×8 and 20×20. */
        border-radius: 999px;

        border-style: solid;
        border-width: var(--badge-border-width, 0px);

        font-family:    var(--font-brand, 'Graphik', Arial, sans-serif);
        font-size:      var(--badge-numbered-text-font-size, 12px);
        font-weight:    var(--badge-numbered-text-font-weight, 600);
        letter-spacing: var(--badge-numbered-text-letter-spacing, 0px);
        color:          var(--badge-numbered-text-color-color, #ffffff);
        line-height:    1;
        box-sizing:     border-box;
        white-space:    nowrap;
      }

      /* ── Indicator (no label) — 8×8 px dot ──────────────────────────────── */
      .ads-badge-sm {
        width:  var(--badge-indicator-width, 8px);
        height: var(--badge-indicator-height, 8px);
      }

      /* ── Numbered (label present) — 20×20 px min, expands for wide text ─── */
      .ads-badge-md {
        min-width: var(--badge-numbered-width, 20px);
        height:    var(--badge-numbered-height, 20px);
        padding:   0 4px; /* room for double-digit numbers without a token */
      }

      .badge-label {
        display: block;
        line-height: 1;
      }

      /* ── Variant: neutral ────────────────────────────────────────────────── */
      /* No --badge-color-neutral token exists; falls back to                  */
      /* --color-neutral-black (near-black). Noted as a design system gap.     */
      .ads-badge-neutral {
        background-color: var(--color-neutral-black, #000);
        border-color:     var(--badge-border-color-default, transparent);
      }

      /* ── Variant: brand ──────────────────────────────────────────────────── */
      /* --badge-color-brand → --color-brand-core-300 (ADS brand purple).      */
      .ads-badge-brand {
        background-color: var(--badge-color-brand, #7b2fbe);
        border-color:     var(--badge-border-color-brand, transparent);
      }

      /* ── Status variants ─────────────────────────────────────────────────── */
      /* Tokens resolve to -300 primitives in light mode, -200 in dark mode    */
      /* (the dark block in spec-tokens.css overrides --badge-color-* values  */
      /* to their lighter -200 counterparts automatically via data-theme="dark"). */
      .ads-badge-critical {
        background-color: var(--badge-color-critical, #D60D0D);
        border-color:     transparent;
      }

      .ads-badge-warning {
        background-color: var(--badge-color-warning, #C16B02);
        border-color:     transparent;
      }

      .ads-badge-success {
        background-color: var(--badge-color-success, #167C61);
        border-color:     transparent;
      }

      .ads-badge-info {
        background-color: var(--badge-color-info, #224BFF);
        border-color:     transparent;
      }

      /* ── Dark mode ───────────────────────────────────────────────────────── */
      /* :host-context() detects data-theme="dark" on any ancestor.            */
      /* Works in Chromium-based browsers (Chrome, Edge) used for these        */
      /* stakeholder prototypes.                                                */

      /* Neutral: invert to white background + black text for dark surfaces.   */
      :host([data-ads-theme="dark"]) .ads-badge-neutral {
        background-color: var(--color-neutral-white, #fff);
        color:            var(--color-neutral-black, #000);
      }

      /* Status variants: background tokens already shift to lighter -200       */
      /* values in dark mode via the token cascade in spec-tokens.css.         */
      /* Override text color to black — white text is not legible on the        */
      /* lighter -200 backgrounds (#34D399 green, #FBBF24 amber, etc.).         */
      :host([data-ads-theme="dark"]) .ads-badge-critical,
      :host([data-ads-theme="dark"]) .ads-badge-warning,
      :host([data-ads-theme="dark"]) .ads-badge-success,
      :host([data-ads-theme="dark"]) .ads-badge-info {
        color: var(--color-neutral-black, #000);
      }
    `;
  }

  /** HTML-escapes label text to prevent injection via the attribute. */
  _escape(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}

customElements.define('ads-badge', AdsBadge);
