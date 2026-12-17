/**
 * ADS Progress Indicator — <ads-progress>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * Displays a numeric progress value (0-100) as either a horizontal bar track
 * or a circular ring. Renders into a Shadow DOM so styles are fully encapsulated.
 * All sizing, color, and motion properties map to ADS semantic tokens defined in
 * spec-tokens.css, with hard-coded fallback values for standalone use.
 *
 * ─── Attributes ───────────────────────────────────────────────────────────────
 *
 *   variant    {string}   "bar" | "ring"
 *              Switches between the two visual forms. Default: "bar".
 *
 *   value      {string}   Numeric string 0-100.
 *              Progress amount. Values outside 0-100 are clamped. Default: "0".
 *
 *   size       {string}   "sm" | "md" | "lg"
 *              Controls track/ring dimensions. Default: "md".
 *              bar  → track height 4px / 8px / 12px
 *              ring → outer diameter 40px / 64px / 80px
 *
 *   color      {string}   "brand" | "success" | "warning" | "critical"
 *              Fill color. Mapped to ADS --progress-fill-* tokens. Default: "brand".
 *
 *   label      {string}   Human-readable label for the progress value.
 *              Always present in ARIA (aria-label). Rendered visually only when
 *              show-label is set. Default: "Progress".
 *
 *   show-label {boolean}  Presence attribute. Renders label text visibly.
 *
 *   show-value {boolean}  Presence attribute.
 *              bar  → renders "72%" text to the right of the label row.
 *              ring → renders "72%" text centered inside the ring (md/lg only).
 *
 * ─── ARIA ────────────────────────────────────────────────────────────────────
 *
 *   The host element receives role="progressbar", aria-valuemin="0",
 *   aria-valuemax="100", aria-valuenow, and aria-label automatically.
 *   Inner elements that duplicate information are marked aria-hidden="true".
 *
 * ─── Ring geometry ────────────────────────────────────────────────────────────
 *
 *   r = (diameter - strokeWidth) / 2
 *   circumference = 2 * PI * r
 *   strokeDashoffset = circumference * (1 - value / 100)
 *
 *   The SVG is rotated -90deg so the fill arc starts at 12 o'clock.
 *
 * ─── Usage ───────────────────────────────────────────────────────────────────
 *
 *   <link rel="stylesheet" href="spec-tokens.css" />
 *   <script src="ads-spec-progress.js"></script>
 *
 *   <!-- Bar (default) -->
 *   <ads-progress value="72" show-label show-value></ads-progress>
 *
 *   <!-- Ring -->
 *   <ads-progress variant="ring" value="45" size="lg" color="success" show-value></ads-progress>
 */

'use strict';

class AdsProgress extends HTMLElement {
  static get observedAttributes() {
    return ['variant', 'value', 'size', 'color', 'label', 'show-label', 'show-value'];
  }

  connectedCallback() {
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    // Apply ARIA semantics to the host element
    this.setAttribute('role', 'progressbar');
    this._render();
  }

  attributeChangedCallback(name, old, val) {
    if (old === val || !this.shadowRoot) return;
    this._render();
  }

  // Parse and clamp the value attribute to the 0-100 range
  _clampValue() {
    const raw = parseFloat(this.getAttribute('value') || '0');
    return Math.max(0, Math.min(100, isNaN(raw) ? 0 : raw));
  }

  // Compute SVG circle geometry based on the current size attribute
  _ringGeometry() {
    const size = this.getAttribute('size') || 'md';
    // Outer diameter and stroke width per size — match --progress-ring-* tokens
    const sizeMap = {
      sm: { sz: 40, sw: 4 },
      md: { sz: 64, sw: 6 },
      lg: { sz: 80, sw: 8 },
    };
    const { sz, sw } = sizeMap[size] || sizeMap.md;
    const r = (sz - sw) / 2;
    const circumference = 2 * Math.PI * r;
    return { sz, sw, r, circumference };
  }

  _render() {
    const value     = this._clampValue();
    const variant   = this.getAttribute('variant') || 'bar';
    const size      = this.getAttribute('size') || 'md';
    const color     = this.getAttribute('color') || 'brand';
    const label     = this.getAttribute('label') || 'Progress';
    const showLabel = this.hasAttribute('show-label');
    const showValue = this.hasAttribute('show-value');

    // Sync ARIA attributes on the host element
    this.setAttribute('aria-valuemin', '0');
    this.setAttribute('aria-valuemax', '100');
    this.setAttribute('aria-valuenow', String(value));
    this.setAttribute('aria-label', label);

    // Map color name to CSS token expression with fallback hex
    const fillMap = {
      brand:    'var(--progress-fill-brand, #A100FF)',
      success:  'var(--progress-fill-success, #167C61)',
      warning:  'var(--progress-fill-warning, #C16B02)',
      critical: 'var(--progress-fill-critical, #D60D0D)',
    };
    const fillColor = fillMap[color] || fillMap.brand;

    if (variant === 'ring') {
      this._renderRing(value, size, fillColor, label, showLabel, showValue);
    } else {
      this._renderBar(value, size, fillColor, label, showLabel, showValue);
    }
  }

  _renderBar(value, size, fillColor, label, showLabel, showValue) {
    const shadow = this.shadowRoot;
    const showMeta = showLabel || showValue;

    // Horizontal skew offset in px — defines the diagonal angle on both ends.
    // Proportional to track height so the angle stays visually consistent across sizes.
    const skewPx = { sm: 8, md: 14, lg: 20 }[size] || 14;

    shadow.innerHTML = `
      <style>
        :host {
          display: block;
          width: 100%;
          font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
        }

        /* ── Meta row: label (left) and percentage (right) ───────────── */
        .bar__meta {
          display: ${showMeta ? 'flex' : 'none'};
          justify-content: space-between;
          align-items: baseline;
          margin-bottom: 8px;
          gap: 8px;
        }

        .bar__label {
          display: ${showLabel ? 'block' : 'none'};
          font-size: var(--typeramp-body-sm-font-size, 14px);
          color: var(--progress-label-color, #555555);
          line-height: 1.4;
        }

        .bar__value {
          display: ${showValue ? 'block' : 'none'};
          font-size: var(--typeramp-body-sm-font-size, 14px);
          font-weight: 600;
          color: var(--progress-value-color, #000000);
          line-height: 1.4;
          white-space: nowrap;
          margin-left: auto;
        }

        /* ── Track — square corners, clips the fill via overflow:hidden ─── */
        .bar__track {
          width: 100%;
          height: var(--progress-height-md, 8px);
          background: var(--progress-track-color, #CFCFCF);
          position: relative;
          overflow: hidden;
        }

        :host([size="sm"]) .bar__track { height: var(--progress-height-sm, 4px); }
        :host([size="lg"]) .bar__track { height: var(--progress-height-lg, 12px); }

        /* ── Fill — width drives the filled region; square right edge ─────── */
        .bar__fill {
          height: 100%;
          width: ${value}%;
          background: ${fillColor};
          transition:
            width      var(--duration-moderate, 300ms) var(--easing-moderate, cubic-bezier(0, 0, 0.58, 1)),
            background var(--duration-fast, 150ms) linear;
        }
      </style>

      <div class="bar__meta" aria-hidden="true">
        <span class="bar__label">${label}</span>
        <span class="bar__value">${value}%</span>
      </div>
      <div class="bar__track">
        <div class="bar__fill"></div>
      </div>
    `;
  }

  _renderRing(value, size, fillColor, label, showLabel, showValue) {
    const shadow = this.shadowRoot;
    const { sz, sw, r, circumference } = this._ringGeometry();
    const cx = sz / 2;
    const cy = sz / 2;
    // strokeDashoffset drives how much of the circumference is filled
    const offset = circumference * (1 - value / 100);

    // Center value text is only legible at md/lg; sm ring is too small
    const showCenter = (size === 'md' || size === 'lg') && showValue;

    // Scale center font sizes relative to ring diameter
    const valueFontSize = size === 'lg' ? 18 : 14;

    shadow.innerHTML = `
      <style>
        :host {
          display: inline-flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
        }

        /* ── Container — wraps SVG and positions the center overlay ──── */
        .ring__container {
          position: relative;
          width: ${sz}px;
          height: ${sz}px;
          flex-shrink: 0;
        }

        /* Rotate SVG so the filled arc starts at 12 o'clock, not 3 o'clock. */
        .ring__svg {
          display: block;
          transform: rotate(-90deg);
        }

        /* ── Track circle ────────────────────────────────────────────── */
        .ring__track {
          fill: none;
          stroke: var(--progress-track-color, #CFCFCF);
          stroke-width: ${sw};
        }

        /* ── Fill circle — controlled via strokeDashoffset ───────────── */
        /* strokeDasharray = full circumference; offset controls the gap. */
        .ring__fill {
          fill: none;
          stroke: ${fillColor};
          stroke-width: ${sw};
          stroke-linecap: butt;
          stroke-dasharray: ${circumference.toFixed(3)};
          stroke-dashoffset: ${offset.toFixed(3)};
          transition:
            stroke-dashoffset var(--duration-moderate, 300ms) var(--easing-moderate, cubic-bezier(0, 0, 0.58, 1)),
            stroke             var(--duration-fast,    150ms) linear;
        }

        /* ── Center overlay — percentage text inside the ring ─────────── */
        .ring__center {
          display: ${showCenter ? 'flex' : 'none'};
          flex-direction: column;
          align-items: center;
          justify-content: center;
          position: absolute;
          top: 0; left: 0; right: 0; bottom: 0;
          pointer-events: none;
        }

        .ring__center-value {
          font-size: ${valueFontSize}px;
          font-weight: 600;
          color: var(--progress-value-color, #000000);
          line-height: 1;
        }

        /* ── Below-ring label ────────────────────────────────────────── */
        .ring__label {
          display: ${showLabel ? 'block' : 'none'};
          font-size: var(--typeramp-body-sm-font-size, 14px);
          color: var(--progress-label-color, #555555);
          text-align: center;
          line-height: 1.4;
        }
      </style>

      <div class="ring__container">
        <svg class="ring__svg"
             width="${sz}" height="${sz}"
             viewBox="0 0 ${sz} ${sz}"
             aria-hidden="true">
          <circle class="ring__track" cx="${cx}" cy="${cy}" r="${r}"/>
          <circle class="ring__fill"  cx="${cx}" cy="${cy}" r="${r}"/>
        </svg>
        <div class="ring__center" aria-hidden="true">
          <span class="ring__center-value">${value}%</span>
        </div>
      </div>

      <span class="ring__label" aria-hidden="true">${label}</span>
    `;
  }
}

customElements.define('ads-progress', AdsProgress);
