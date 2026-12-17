/**
 * ADS Gen AI Metric card — <ads-metric>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * Mirrors the Figma "Canvas / Metric" card (Gen AI › Collaborative Workspace): a bordered card with an
 * eyebrow label, then a value with an optional trend arrow, all centred. It is the base card of the Canvas's
 * Data visualisation content (four sit in a row above the charts).
 *
 * ATTRIBUTES
 * ──────────
 *   label    {string}  — the eyebrow label above the value (set in capitals). Default: "Metric"
 *   value    {string}  — the figure, for example "16%" or "7.4". Default: "0"
 *   suffix   {string}  — a quieter unit after the value, for example "/ 10". Hub addition. Default: none
 *   trend    {string}  — "up" | "down" | "none". Draws the arrow before the value: up is green, down is
 *                        red. Default: "none"
 *
 * SLOTS
 * ─────
 *   (default)  Supporting content under the value, such as a comparison line or a link. Hub addition;
 *              it is centred like the card.
 *
 * CSS CUSTOM PROPERTIES (set by spec-tokens.css)
 * ──────────────────────────────────────────────
 *   --canvas-metric-background · --canvas-metric-corners · --canvas-metric-padding
 *   --canvas-metric-gap-sm (between label and value) · --canvas-metric-gap-md (inside the slot)
 *   --canvas-metric-border-width · --canvas-metric-border-color-rested
 *   --canvas-metric-color-default (value) · --canvas-metric-label
 *   --canvas-metric-arrow-color-positive · --canvas-metric-arrow-color-negative
 *   --typeramp-eyebrow-sm-* (label) · --typeramp-heading-1xs-* (value)
 *
 * USAGE
 * ─────
 *   <script src="Spec Components/ads-spec-metric.js"></script>
 *   <ads-metric label="Conv. rate" value="11%" trend="up"></ads-metric>
 *   <ads-metric label="Engagement" value="7.4" suffix="/ 10"><p>0.3 from last quarter</p></ads-metric>
 */
(function () {
  'use strict';

  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  // Material "arrow_upward" / "arrow_downward", 24px on the -960 grid
  const ARROW = {
    up:   'M440-160v-487L216-423l-56-57 320-320 320 320-56 57-224-224v487h-80Z',
    down: 'M480-160 160-480l56-56 224 224v-487h80v487l224-224 56 56-320 320Z'
  };

  class AdsMetric extends HTMLElement {
    static get observedAttributes() { return ['label', 'value', 'suffix', 'trend']; }

    connectedCallback() { this._render(); }
    attributeChangedCallback() { if (this.isConnected) this._render(); }

    get label()  { return this.getAttribute('label') || 'Metric'; }
    get value()  { return this.getAttribute('value') != null ? this.getAttribute('value') : '0'; }
    get suffix() { return this.getAttribute('suffix') || ''; }
    get trend()  { const t = this.getAttribute('trend'); return t === 'up' || t === 'down' ? t : 'none'; }

    _render() {
      const t = this.trend;
      const arrow = t === 'none' ? '' :
        `<span class="m__arrow m__arrow--${t}"><svg width="24" height="24" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true"><path d="${ARROW[t]}"/></svg></span>`;
      const trendWord = t === 'up' ? ', up' : t === 'down' ? ', down' : '';
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      this.shadowRoot.innerHTML = `
        <style>${this._css()}</style>
        <div class="m" role="group" aria-label="${esc(this.label)}">
          <p class="m__label">${esc(this.label)}</p>
          <div class="m__value" aria-label="${esc(this.value + (this.suffix ? ' ' + this.suffix : '') + trendWord)}">
            ${arrow}<span>${esc(this.value)}</span>${this.suffix ? `<span class="m__suffix">${esc(this.suffix)}</span>` : ''}
          </div>
          <div class="m__extra"><slot></slot></div>
        </div>`;
      const slot = this.shadowRoot.querySelector('slot');
      const sync = () => { slot.parentElement.hidden = !slot.assignedNodes().some(n => n.nodeType === 1 || (n.textContent || '').trim()); };
      slot.addEventListener('slotchange', sync); sync();
    }

    _css() {
      return `
        :host { display: block; min-width: 0; box-sizing: border-box; }
        :host([hidden]) { display: none; }
        * { box-sizing: border-box; }

        /* Figma Canvas/Metric: padding 16, 16px between label and value, 1px border, centred. */
        .m {
          display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%;   /* centred when a row stretches it */
          gap: var(--canvas-metric-gap-sm, 16px);
          padding: var(--canvas-metric-padding, 16px);
          background: var(--canvas-metric-background, #FFFFFF);
          border: var(--canvas-metric-border-width, 1px) solid var(--canvas-metric-border-color-rested, #CFCFCF);
          border-radius: var(--canvas-metric-corners, 0);
          font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
          color: var(--canvas-metric-color-default, #000000);
        }
        .m__label {
          margin: 0; text-align: center; text-transform: uppercase;
          font-size: var(--typeramp-eyebrow-sm-font-size, 14px);
          line-height: var(--typeramp-eyebrow-sm-line-height, 14px);
          letter-spacing: var(--typeramp-eyebrow-sm-letter-spacing, 0);
          font-weight: var(--font-weight-semibold, 600);
          color: var(--canvas-metric-label, #555555);
        }
        .m__value {
          display: flex; align-items: center; justify-content: center; gap: 2px; flex-wrap: wrap;
          font-size: var(--typeramp-heading-1xs-font-size, 28px);
          line-height: var(--typeramp-heading-1xs-line-height, 34px);
          letter-spacing: var(--typeramp-heading-1xs-letter-spacing, -0.84px);
          font-weight: var(--font-weight-semibold, 600);
          color: var(--canvas-metric-color-default, #000000);
        }
        .m__suffix {
          margin-left: 4px; font-weight: var(--font-weight-regular, 400);
          color: var(--canvas-metric-label, #555555);
          font-size: var(--typeramp-body-lg-font-size, 18px); line-height: var(--typeramp-body-lg-line-height, 28px);
          letter-spacing: var(--typeramp-body-lg-letter-spacing, 0);
        }
        .m__arrow { display: inline-flex; flex-shrink: 0; }
        .m__arrow--up   { color: var(--canvas-metric-arrow-color-positive, #167C61); }
        .m__arrow--down { color: var(--canvas-metric-arrow-color-negative, #D60D0D); }
        .m__extra {
          display: flex; flex-direction: column; align-items: center; width: 100%; text-align: center;
          gap: var(--canvas-metric-gap-md, 8px);
          font-size: var(--typeramp-body-sm-font-size, 14px); line-height: var(--typeramp-body-sm-line-height, 20px);
          color: var(--canvas-metric-label, #555555);
        }
        .m__extra[hidden] { display: none; }
        .m__extra ::slotted(*) { margin: 0; }
      `;
    }
  }

  if (!customElements.get('ads-metric')) customElements.define('ads-metric', AdsMetric);
})();
