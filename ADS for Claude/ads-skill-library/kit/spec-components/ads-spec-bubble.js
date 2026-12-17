/**
 * ADS Bubble — <ads-bubble> + <ads-bubble-group>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * A framed message surface for conversational and AI interfaces.
 * Purely presentational — no interactive states beyond focus ring for
 * keyboard reachability.
 *
 * No ES module imports or external dependencies. Load with a plain
 * <script src="ads-spec-bubble.js"></script> tag. Works from the file:// protocol
 * used in this prototype environment.
 *
 * All CSS custom properties fall back to raw ADS spec values so the component
 * renders correctly even if spec-tokens.css is absent.
 *
 * ─── ads-bubble ──────────────────────────────────────────────────────────────
 *
 * Attributes / Properties:
 *   variant  {string}  "sent" | "received" | "muted" | "outline" | "ghost"
 *            Default: "received"
 *
 *            sent     = Dark neutral background (#202020), white text, aligns end.
 *                       Represents the current user's outgoing message.
 *            received = Neutral secondary background (#F1F1EF), primary text,
 *                       aligns start. Represents incoming messages.
 *            muted    = Tertiary background (#E0E0E0), secondary text, aligns start.
 *                       Lower-emphasis — supporting content, side notes, system hints.
 *            outline  = White background, 1px border (#CFCFCF), primary text, aligns start.
 *                       Use for rich or structured content that needs visual separation.
 *            ghost    = Transparent, no border, full-width (100%), primary text, aligns start.
 *                       AI/assistant response prose — occupies the full container like body copy.
 *
 *   align    {string}  "start" | "end" | "auto"
 *            Default: "auto"
 *            auto  = derived from variant: sent → end; all others → start.
 *            Explicit "start" or "end" overrides the auto-derivation, which is
 *            useful when alignment is controlled by a parent message component.
 *
 * Shadow DOM structure:
 *   <div class="bubble-row bubble-row--{start|end}">
 *     <div class="bubble bubble--{variant}" part="base">
 *       <slot></slot>
 *     </div>
 *   </div>
 *
 * CSS Parts:
 *   base   The inner bubble surface. Target with ads-bubble::part(base) { }.
 *
 * Usage:
 *   <script src="ads-spec-bubble.js"></script>
 *
 *   <!-- Received (default) -->
 *   <ads-bubble>Hey, can you share the Q3 report?</ads-bubble>
 *
 *   <!-- Sent — user message -->
 *   <ads-bubble variant="sent">Sure, I'll send it over now.</ads-bubble>
 *
 *   <!-- Ghost — AI prose response -->
 *   <ads-bubble variant="ghost">Here is the summary you requested…</ads-bubble>
 *
 *   <!-- Muted — supporting context -->
 *   <ads-bubble variant="muted">This thread was resolved.</ads-bubble>
 *
 *   <!-- Outline — rich or structured content -->
 *   <ads-bubble variant="outline"><strong>Q3 Report</strong><br>Revenue ↑ 12%</ads-bubble>
 *
 *   <!-- Override alignment -->
 *   <ads-bubble variant="received" align="end">Right-aligned received bubble</ads-bubble>
 *
 *   <!-- Dark mode — add data-theme="dark" to any ancestor -->
 *   <div data-theme="dark">
 *     <ads-bubble variant="sent">Sent in dark mode</ads-bubble>
 *   </div>
 *
 * ─── ads-bubble-group ────────────────────────────────────────────────────────
 *
 * Groups consecutive bubbles from the same sender. Adds a consistent 4px gap
 * between siblings and communicates grouping semantics to screen readers.
 *
 * Attributes: none
 *
 * Usage:
 *   <ads-bubble-group>
 *     <ads-bubble variant="received">First message</ads-bubble>
 *     <ads-bubble variant="received">Second message</ads-bubble>
 *   </ads-bubble-group>
 *
 * ADS guidelines summary:
 *   - Bubbles are max 80% container width (ghost: 100%).
 *   - Border radius: 8px (--global-corners-sm) — subtle rounded corners.
 *   - Never use bubbles for tabular data or navigation.
 *   - Font: UI Text MD (16px) — conversational, readable density.
 *   - Focus ring: 2px solid brand purple, offset 2px.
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


(function () {
  'use strict';

  // ── Allowed values ─────────────────────────────────────────────────────────

  var VALID_VARIANTS = ['sent', 'received', 'muted', 'outline', 'ghost'];
  var VALID_ALIGNS   = ['start', 'end', 'auto'];

  /* Variants that default to end-alignment when align is "auto". */
  var END_VARIANTS = ['sent'];

  // ── Shared stylesheet ───────────────────────────────────────────────────────
  // Constructed once and adopted by every ads-bubble instance for performance.

  var bubbleSheet = new CSSStyleSheet ? (function () {
    var s = new CSSStyleSheet();
    s.replaceSync(getBubbleCSS());
    return s;
  })() : null;

  function getBubbleCSS() {
    return [
      ':host { display: block; width: 100%; }',

      /* The row is a flex container that handles alignment. */
      '.bubble-row { display: flex; width: 100%; }',
      '.bubble-row--start { justify-content: flex-start; }',
      '.bubble-row--end   { justify-content: flex-end;   }',

      /* ── Base bubble surface ────────────────────────────────────────────── */
      '.bubble {',
      '  max-width: var(--bubble-max-width, 80%);',
      '  padding: var(--bubble-padding-block, 12px) var(--bubble-padding-inline, 16px);',
      /* SM corner radius — uses the ADS global-corners-sm token (value: 8). */
      '  border-radius: var(--global-corners-sm, 8px);',
      '  font-family: var(--font-brand, "Graphik", Arial, sans-serif);',
      '  font-size: var(--typeramp-uitext-md-font-size, 16px);',
      '  line-height: var(--typeramp-uitext-md-line-height, 24px);',
      '  letter-spacing: var(--typeramp-uitext-md-letter-spacing, -0.16px);',
      '  word-wrap: break-word;',
      '  box-sizing: border-box;',
      '  outline: none;',
      '}',

      /* Focus ring — applied when the bubble is keyboard-focused. */
      '.bubble:focus-visible {',
      '  outline: 2px solid var(--global-border-color-focus, #A100FF);',
      '  outline-offset: 2px;',
      '}',

      /* ── Variant: sent ──────────────────────────────────────────────────── */
      '.bubble--sent {',
      '  background: var(--bubble-bg-sent, #202020);',
      '  color:      var(--bubble-text-sent, #ffffff);',
      '  border:     none;',
      '}',

      /* ── Variant: received ──────────────────────────────────────────────── */
      '.bubble--received {',
      '  background: var(--bubble-bg-received, #F1F1EF);',
      '  color:      var(--bubble-text-received, #000000);',
      '  border:     none;',
      '}',

      /* ── Variant: muted ─────────────────────────────────────────────────── */
      '.bubble--muted {',
      '  background: var(--bubble-bg-muted, #E0E0E0);',
      '  color:      var(--bubble-text-muted, #555555);',
      '  border:     none;',
      '}',

      /* ── Variant: outline ───────────────────────────────────────────────── */
      '.bubble--outline {',
      '  background: var(--bubble-bg-outline, #ffffff);',
      '  color:      var(--bubble-text-outline, #000000);',
      '  border:     1px solid var(--bubble-border-outline, #CFCFCF);',
      '}',

      /* ── Variant: ghost ─────────────────────────────────────────────────── */
      /* Ghost spans the full container width — no background, no border. */
      /* Used for AI/assistant prose that flows like body copy. */
      '.bubble--ghost {',
      '  background:    transparent;',
      '  color:         var(--bubble-text-ghost, #000000);',
      '  border:        none;',
      '  max-width:     100%;',
      '  padding-left:  0;',
      '  padding-right: 0;',
      '}',

      /* ── Dark mode ──────────────────────────────────────────────────────── */
      /* All --bubble-* tokens reference --global-* tokens that already flip in
         [data-theme="dark"]. No per-variant dark overrides needed here. */
      ':host([data-ads-theme="dark"]) .bubble--received {',
      '  background: var(--bubble-bg-received, #2B2B2B);',
      '  color:      var(--bubble-text-received, #ffffff);',
      '}',
      ':host([data-ads-theme="dark"]) .bubble--muted {',
      '  background: var(--bubble-bg-muted, #3D3D3D);',
      '  color:      var(--bubble-text-muted, #AAAAAA);',
      '}',
      ':host([data-ads-theme="dark"]) .bubble--outline {',
      '  background: var(--bubble-bg-outline, #202020);',
      '  color:      var(--bubble-text-outline, #ffffff);',
      '  border-color: var(--bubble-border-outline, #3D3D3D);',
      '}',
      ':host([data-ads-theme="dark"]) .bubble--ghost {',
      '  color: var(--bubble-text-ghost, #ffffff);',
      '}',
    ].join('\n');
  }

  // ── <ads-bubble> ───────────────────────────────────────────────────────────

  class AdsBubble extends HTMLElement {
    static get observedAttributes() { return ['variant', 'align']; }

    constructor() {
      super();
      var shadow = this.attachShadow({ mode: 'open' });

      /* Adopt shared stylesheet if the browser supports CSSStyleSheet. */
      if (bubbleSheet) {
        shadow.adoptedStyleSheets = [bubbleSheet];
      } else {
        /* Fallback: inject a <style> element for older environments. */
        var style = document.createElement('style');
        style.textContent = getBubbleCSS();
        shadow.appendChild(style);
      }

      /* Row wrapper controls alignment. */
      this._row = document.createElement('div');
      this._row.className = 'bubble-row';

      /* Bubble surface holds the slot and variant class. */
      this._surface = document.createElement('div');
      this._surface.setAttribute('part', 'base');

      var slot = document.createElement('slot');
      this._surface.appendChild(slot);
      this._row.appendChild(this._surface);
      shadow.appendChild(this._row);
    }

    disconnectedCallback() { if (window.adsTheme) window.adsTheme.unwatch(this); }

    connectedCallback() {
      if (window.adsTheme) window.adsTheme.watch(this);
      this._render();
    }

    attributeChangedCallback() {
      this._render();
    }

    /* ── Property accessors ─────────────────────────────────────────────── */

    get variant() {
      var v = this.getAttribute('variant') || 'received';
      return VALID_VARIANTS.includes(v) ? v : 'received';
    }

    set variant(val) {
      this.setAttribute('variant', val);
    }

    get align() {
      var a = this.getAttribute('align') || 'auto';
      return VALID_ALIGNS.includes(a) ? a : 'auto';
    }

    set align(val) {
      this.setAttribute('align', val);
    }

    /* ── Resolved alignment ─────────────────────────────────────────────── */
    /* When align is "auto", derive the alignment from the variant.
       Sent messages go to the end (right) by convention. All others go start. */

    get _resolvedAlign() {
      if (this.align !== 'auto') return this.align;
      return END_VARIANTS.includes(this.variant) ? 'end' : 'start';
    }

    /* ── Render ─────────────────────────────────────────────────────────── */

    _render() {
      var v = this.variant;
      var a = this._resolvedAlign;

      /* Update row alignment class. */
      this._row.className = 'bubble-row bubble-row--' + a;

      /* Update bubble surface class. */
      this._surface.className = 'bubble bubble--' + v;
    }
  }

  // ── <ads-bubble-group> ─────────────────────────────────────────────────────

  var groupSheet = new CSSStyleSheet ? (function () {
    var s = new CSSStyleSheet();
    s.replaceSync([
      ':host { display: block; width: 100%; }',
      '.group {',
      '  display:        flex;',
      '  flex-direction: column;',
      /* 4px gap between consecutive bubbles from the same sender. */
      '  gap:            4px;',
      '}',
    ].join('\n'));
    return s;
  })() : null;

  class AdsBubbleGroup extends HTMLElement {
    constructor() {
      super();
      var shadow = this.attachShadow({ mode: 'open' });

      if (groupSheet) {
        shadow.adoptedStyleSheets = [groupSheet];
      } else {
        var style = document.createElement('style');
        style.textContent = [
          ':host { display: block; width: 100%; }',
          '.group { display: flex; flex-direction: column; gap: 4px; }',
        ].join('\n');
        shadow.appendChild(style);
      }

      var group = document.createElement('div');
      group.className = 'group';
      var slot = document.createElement('slot');
      group.appendChild(slot);
      shadow.appendChild(group);
    }
  }

  // ── Register ────────────────────────────────────────────────────────────────

  if (!customElements.get('ads-bubble')) {
    customElements.define('ads-bubble', AdsBubble);
  }
  if (!customElements.get('ads-bubble-group')) {
    customElements.define('ads-bubble-group', AdsBubbleGroup);
  }

})();
