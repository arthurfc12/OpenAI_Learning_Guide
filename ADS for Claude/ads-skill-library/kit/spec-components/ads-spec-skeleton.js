/**
 * ADS Skeleton Loader — Web Component
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 * ads-spec-skeleton.js
 *
 * A shimmer-animated placeholder that represents loading content before it arrives.
 * Replaces a content region during a loading state so the page layout is preserved
 * and the user understands that data is incoming — not missing.
 *
 * Usage:
 *   <ads-skeleton variant="text" width="240px"></ads-skeleton>
 *   <ads-skeleton variant="circle" width="48px"></ads-skeleton>
 *   <ads-skeleton variant="heading" width="60%"></ads-skeleton>
 *   <ads-skeleton variant="text" lines="3" width="100%"></ads-skeleton>
 *   <ads-skeleton variant="rect" width="100%" height="200px"></ads-skeleton>
 *
 * Attributes:
 *   variant      {'text'|'heading'|'circle'|'rect'}  Shape of the placeholder. Default: 'text'
 *   width        {string}  CSS width — any valid value ('100%', '48px', '240'). Default: '100%'
 *   height       {string}  CSS height override — defaults to per-variant token. Default: auto
 *   lines        {number}  Text lines to stack. Only used when variant="text". Default: 1
 *                          Last line renders at 60% width to simulate a natural paragraph end.
 *   no-animate   {boolean} Disables the shimmer animation when present. Default: absent (animated)
 *
 * CSS Parts:
 *   bar — each individual skeleton bar element. Target via ads-skeleton::part(bar).
 *
 * Token dependencies (all from spec-tokens.css):
 *   --skeleton-base                Base fill color. Light: #F1F1EF. Dark: #202020.
 *   --skeleton-shimmer             Shimmer overlay color. Light: rgba(255,255,255,0.5). Dark: rgba(255,255,255,0.12).
 *   --skeleton-corner-radius       Border-radius integer (raw). Default: 4.
 *   --skeleton-line-height-text    Height of text placeholder bars (px). Default: 16.
 *   --skeleton-line-height-heading Height of heading placeholder bars (px). Default: 28.
 *   --skeleton-gap                 Gap between multi-line bars. Default: var(--global-gap-2xs).
 *   --motion-slow-duration         Shimmer animation base duration (raw integer ms). Default: 700.
 *   --easing-standard              Shimmer animation easing curve.
 *
 * A11Y:
 *   - Host has role="img" and aria-label="Loading..." by default.
 *   - Consumers should override aria-label to describe the content loading:
 *     <ads-skeleton aria-label="Profile photo loading"></ads-skeleton>
 *   - When no-animate is set (e.g. prefers-reduced-motion environments), the static
 *     base color remains as a placeholder — content is still communicable via aria-label.
 *
 * ADR-001: ::after pseudo-element for shimmer rather than a child div.
 *   Using ::after keeps the DOM node count low — for a card with 6 skeleton elements
 *   that would be 6 fewer DOM nodes. The trade-off is that .sk__bar must have
 *   position:relative and overflow:hidden, which clips any box-shadow on the bar.
 *   This is acceptable since skeleton bars have no box-shadow in the spec.
 *
 * ADR-002: calc(var(--motion-slow-duration, 700) * 2ms) for shimmer duration (= 1400ms).
 *   The ADS motion tokens are 150ms (fast), 300ms (moderate), 700ms (slow). A shimmer
 *   sweep needs to feel leisurely — faster than 700ms looks jittery; slower than 1.4s
 *   feels stalled. No single token hits the target, so the closest token-derived value
 *   is 700ms × 2. This preserves token traceability while meeting the design intent.
 *
 * ADR-003: rgba(255,255,255,0.5) light / rgba(255,255,255,0.12) dark.
 *   The shimmer is a white gradient overlaid on the base. In light mode the base is
 *   #F1F1EF (very light grey) — 50% white produces clear but not harsh contrast.
 *   In dark mode the base is #202020 — the same 50% white would create an extremely
 *   bright flash. 12% white on #202020 produces approximately the same perceptual
 *   contrast ratio (≈1.25:1 shimmer-to-base) as 50% white on #F1F1EF.
 *
 * Author: UX Studio — Accenture
 */

class AdsSkeleton extends HTMLElement {
  static get observedAttributes() {
    return ['variant', 'width', 'height', 'lines', 'no-animate'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    // Set ARIA defaults on the host so screen readers describe the loading state.
    // Only set if not already provided by the consumer.
    if (!this.hasAttribute('role')) this.setAttribute('role', 'img');
    if (!this.hasAttribute('aria-label')) this.setAttribute('aria-label', 'Loading…');
    this._render();
  }

  attributeChangedCallback() {
    if (this.shadowRoot) this._render();
  }

  // ── Attribute helpers ──────────────────────────────────────────────────────

  get _variant() {
    const v = this.getAttribute('variant') ?? 'text';
    return ['text', 'heading', 'circle', 'rect'].includes(v) ? v : 'text';
  }

  get _width() {
    const w = this.getAttribute('width') ?? '100%';
    // If pure integer string with no unit, treat as pixels
    return /^\d+$/.test(w) ? w + 'px' : w;
  }

  get _height() {
    return this.getAttribute('height') ?? null; // null = use variant default
  }

  get _lines() {
    const l = parseInt(this.getAttribute('lines') ?? '1', 10);
    return Number.isFinite(l) && l > 0 ? l : 1;
  }

  get _noAnimate() {
    return this.hasAttribute('no-animate');
  }

  // ── Rendering ──────────────────────────────────────────────────────────────

  _render() {
    const variant    = this._variant;
    const width      = this._width;
    const heightAttr = this._height;
    const lines      = this._lines;
    const noAnimate  = this._noAnimate;

    // Resolve default height per variant (CSS token expressions)
    let defaultHeight;
    switch (variant) {
      case 'heading':
        defaultHeight = 'var(--skeleton-line-height-heading, 28px)';
        break;
      case 'circle':
        // Circle is always square — height matches width
        defaultHeight = width;
        break;
      case 'rect':
        defaultHeight = '160px';
        break;
      default: // 'text'
        defaultHeight = 'var(--skeleton-line-height-text, 16px)';
    }

    const resolvedHeight = heightAttr ?? defaultHeight;

    // Border-radius per variant
    const radius = variant === 'circle'
      ? '50%'
      : 'var(--skeleton-corner-radius, 4px)';

    // For multi-line text: wrap N bars in a .sk__lines flex column
    const useMultiLine = variant === 'text' && lines > 1;

    const animClass = noAnimate ? ' sk__bar--no-animate' : '';

    let barsHtml;
    if (useMultiLine) {
      const barItems = Array.from({ length: lines }, (_, i) => {
        // Last line is 60% width to simulate natural paragraph end
        const isLast = i === lines - 1;
        const barWidth = isLast ? '60%' : '100%';
        return `<div class="sk__bar${animClass}" part="bar" style="width:${barWidth};height:${resolvedHeight};border-radius:${radius};"></div>`;
      }).join('\n      ');

      barsHtml = `
    <div class="sk__lines" style="width:${width};">
      ${barItems}
    </div>`;
    } else {
      // Single bar — width comes from the host style so the bar fills its container
      barsHtml = `
    <div class="sk__bar${animClass}" part="bar" style="width:${width};height:${resolvedHeight};border-radius:${radius};"></div>`;
    }

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          /* Host is inline-block so it shrinks to bar width in flex rows */
        }

        /* ── Multi-line wrapper ────────────────────────────────────────────── */
        .sk__lines {
          display: flex;
          flex-direction: column;
          gap: var(--skeleton-gap, var(--global-gap-2xs, 4px));
        }

        /* ── Individual skeleton bar ───────────────────────────────────────── */
        .sk__bar {
          display: block;
          background: var(--skeleton-base, #F1F1EF);
          /* position:relative required so ::after (shimmer) can be absolute */
          position: relative;
          overflow: hidden; /* clips shimmer at bar edges — see ADR-001 */
          flex-shrink: 0;
        }

        /* ── Shimmer sweep via ::after (ADR-001) ───────────────────────────── */
        /* The shimmer is a white gradient that sweeps left-to-right.
           translateX(-100%) starts it fully off-screen left; translateX(200%)
           moves it fully off-screen right. The 200% end (not 100%) ensures the
           gradient's trailing transparent edge exits the bar completely. */
        .sk__bar::after {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(
            90deg,
            transparent 0%,
            var(--skeleton-shimmer, rgba(255,255,255,0.5)) 50%,
            transparent 100%
          );
          transform: translateX(-100%);
          /* Duration is 700ms × 2 — see ADR-002 */
          animation: sk-shimmer
            calc(var(--motion-slow-duration, 700) * 2ms)
            var(--easing-standard, cubic-bezier(0, 0, 0.58, 1))
            infinite;
        }

        /* ── No-animate modifier ───────────────────────────────────────────── */
        .sk__bar--no-animate::after {
          animation: none;
        }

        /* ── Reduced motion — honour user system preference ────────────────── */
        @media (prefers-reduced-motion: reduce) {
          .sk__bar::after {
            animation: none;
          }
        }

        /* ── Shimmer keyframe ──────────────────────────────────────────────── */
        @keyframes sk-shimmer {
          from { transform: translateX(-100%); }
          to   { transform: translateX(200%); }
        }
      </style>
      ${barsHtml}
    `;
  }
}

customElements.define('ads-skeleton', AdsSkeleton);
