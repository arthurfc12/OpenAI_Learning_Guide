/**
 * ADS Gen AI Show Thinking — <ads-show-thinking> and <ads-show-thinking-source>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * Mirrors the Figma "Show Thinking" (Gen AI › Collaborative Workspace, component set 38:24708:
 * Type=Thinking and Type=Sources). A panel docked on the right of a Gen AI surface that builds
 * trust by showing how the AI reached its answer: which agents contributed and why (Reasoning),
 * and which documents it relied on (Sources). A header with the "Show thinking" title and a close
 * button, two accordion rows of which one is open, and a handle on the left edge that resizes the
 * panel between 320 and 480px.
 *
 *   <ads-show-thinking>          the panel
 *   <ads-show-thinking-source>   one source card (Figma _Base/Source, State=Rest and Hover)
 *
 * Both are defined in this file. Reasoning cards are <ads-agent-reasoning-card> elements.
 *
 * ── <ads-show-thinking> ATTRIBUTES ──────────────────────────────────────────────────────────
 *   type             {string}  — "thinking" | "sources". Which accordion row is open. Figma property
 *                                Type. Choosing a row sets it. Default: "thinking"
 *   heading          {string}  — the title. Default: "Show thinking"
 *   subheader        {string}  — the line above the cards. Default: "Agents used: N", N counting the
 *                                cards in the agents slot (Figma property Subheader)
 *   reasoning-label  {string}  — the first accordion row. Default: "Reasoning"
 *   sources-label    {string}  — the second accordion row. Default: "Sources"
 *   close-label      {string}  — accessible name of the close button. Default: "Close panel"
 *   no-handle        {boolean} — removes the resize handle on the left edge
 *   fill             {boolean} — the panel takes the height of its container (no 480–1080px hugging); the body
 *                                scrolls. A hub addition for a panel docked beside a chat
 *
 * SLOTS
 *   agents    <ads-agent-reasoning-card> elements, shown while Reasoning is open. A card with no
 *             `palette` gets palette="brand" (Figma draws the avatars in brand purple here).
 *   sources   <ads-show-thinking-source> elements, shown while Sources is open.
 *
 * EVENTS  (bubble + composed)
 *   ads-show-thinking-close          the close button was activated. The page hides the panel.
 *   ads-show-thinking-toggle         the other accordion row was chosen. detail: { type }
 *   ads-show-thinking-source-select  a source card was activated (raised by <ads-show-thinking-source>)
 *   ads-show-thinking-resize         the handle changed the width. detail: { width }
 *
 * METHODS
 *   none — set `type` to open a row.
 *
 * ── <ads-show-thinking-source> ATTRIBUTES ───────────────────────────────────────────────────
 *   heading      {string}  — the source title (Semibold). Default: "Policy 001"
 *   description  {string}  — one or two lines about the source
 *   link-label   {string}  — the link text. Default: "Source link"
 *   href         {string}  — where the link goes. Without it the link does nothing
 *   active       {boolean} — shows the hover look (Figma State=Hover): a selected or highlighted source
 *
 * DEPENDENCIES
 *   ads-spec-scrollbar.js (the scrolling body) and ads-spec-text-link.js (the source link).
 *   ads-spec-agent-reasoning-card.js for the cards.
 *
 * THEME
 *   No theme code. Every colour is a --show-thinking-* token that spec-tokens.css flips between
 *   its light and dark blocks, so the panel follows data-theme on any ancestor.
 *
 * TOKENS  (cascade from spec-tokens.css into shadow DOM)
 *   --show-thinking-background, -corners, -padding-*, -gap-s / -m / -l
 *   --show-thinking-width-min / -default / -max, -height-min / -max
 *   --show-thinking-text-primary / -secondary, -icon, -divider-width / -color
 *   --show-thinking-accordion-*            accordion row padding and gap
 *   --show-thinking-handle-*               the edge handle
 *   --show-thinking-sources-*              the source card (padding, border, rested and hover fills)
 *   --canvas-container-nav-icons-*         the 48px close button
 *   --focusblock-*                         keyboard focus ring
 *
 * ICONS
 *   Material Symbols Sharp (close, expand_more, drag_indicator, insights), 24px.
 *   The Figma thinking glyph is a custom line-and-sparkle mark; insights is the closest library icon.
 *
 * USAGE
 *   <ads-show-thinking type="thinking">
 *     <ads-agent-reasoning-card slot="agents" agent-name="Research agent" task-name="Gather data"
 *       summary="Read the CRM export." source="Pipeline Q3.xlsx"></ads-agent-reasoning-card>
 *     <ads-show-thinking-source slot="sources" heading="Policy 001"
 *       description="Lorem ipsum dolor sit amet." href="https://example.com"></ads-show-thinking-source>
 *   </ads-show-thinking>
 *
 *   panel.addEventListener('ads-show-thinking-close', () => panel.hidden = true);
 */

(function () {
  'use strict';

  if (customElements.get('ads-show-thinking')) return;

  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  /* Material Symbols Sharp, outlined, 24px (viewBox 0 -960 960 960). */
  const ICONS = {
    close:          'm256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z',
    expand_more:    'M480-345 240-585l56-56 184 184 184-184 56 56-240 240Z',
    drag_indicator: 'M360-160q-33 0-56.5-23.5T280-240q0-33 23.5-56.5T360-320q33 0 56.5 23.5T440-240q0 33-23.5 56.5T360-160Zm240 0q-33 0-56.5-23.5T520-240q0-33 23.5-56.5T600-320q33 0 56.5 23.5T680-240q0 33-23.5 56.5T600-160ZM360-400q-33 0-56.5-23.5T280-480q0-33 23.5-56.5T360-560q33 0 56.5 23.5T440-480q0 33-23.5 56.5T360-400Zm240 0q-33 0-56.5-23.5T520-480q0-33 23.5-56.5T600-560q33 0 56.5 23.5T680-480q0 33-23.5 56.5T600-400ZM360-640q-33 0-56.5-23.5T280-720q0-33 23.5-56.5T360-800q33 0 56.5 23.5T440-720q0 33-23.5 56.5T360-640Zm240 0q-33 0-56.5-23.5T520-720q0-33 23.5-56.5T600-800q33 0 56.5 23.5T680-720q0 33-23.5 56.5T600-640Z',
    insights:       'M120-160q-33 0-56.5-23.5T40-240q0-33 23.5-56.5T120-320h10.5q4.5 0 9.5 2l182-182q-2-5-2-9.5V-520q0-33 23.5-56.5T400-600q33 0 56.5 23.5T480-520q0 2-2 20l102 102q5-2 9.5-2h21q4.5 0 9.5 2l142-142q-2-5-2-9.5V-560q0-33 23.5-56.5T840-640q33 0 56.5 23.5T920-560q0 33-23.5 56.5T840-480h-10.5q-4.5 0-9.5-2L678-340q2 5 2 9.5v10.5q0 33-23.5 56.5T600-240q-33 0-56.5-23.5T520-320v-10.5q0-4.5 2-9.5L420-442q-5 2-9.5 2H400q-2 0-20-2L198-260q2 5 2 9.5v10.5q0 33-23.5 56.5T120-160Zm40-401-25-54-54-25 54-25 25-54 25 54 54 25-54 25-25 54Zm440-39-38-82-82-38 82-38 38-82 38 82 82 38-82 38-38 82Z',
  };
  const icon = (name, size, cls) =>
    `<svg class="${cls || ''}" width="${size}" height="${size}" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true" focusable="false"><path d="${ICONS[name]}"/></svg>`;

  let uid = 0;

  /* ═════════════════════════════════════════════════════════════════════════════════════════
     <ads-show-thinking-source> — one source card (Figma _Base/Source)
     ═════════════════════════════════════════════════════════════════════════════════════════ */
  class AdsShowThinkingSource extends HTMLElement {

    static get observedAttributes() {
      return ['heading', 'description', 'link-label', 'href', 'active'];
    }

    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
      this._onClick = this._onClick.bind(this);
    }

    connectedCallback() {
      this._build();
      this.addEventListener('click', this._onClick);
    }

    disconnectedCallback() { this.removeEventListener('click', this._onClick); }

    attributeChangedCallback() { if (this.isConnected) this._build(); }

    _onClick(e) {
      const href = this.getAttribute('href');
      /* A source without an href is a selectable card, not a navigation: stop the link jumping to #. */
      if (!href) e.preventDefault();
      this.dispatchEvent(new CustomEvent('ads-show-thinking-source-select', {
        bubbles: true, composed: true,
        detail: { heading: this.getAttribute('heading') || '', href: href || '', item: this },
      }));
    }

    _build() {
      const heading = this.hasAttribute('heading') ? this.getAttribute('heading') : 'Policy 001';
      const desc    = this.getAttribute('description') || '';
      const label   = this.getAttribute('link-label') || 'Source link';
      const href    = this.getAttribute('href');

      this.shadowRoot.innerHTML = `
        <style>${this._styles()}</style>
        <div class="src" part="base">
          <p class="src__title">${esc(heading)}</p>
          ${desc ? `<p class="src__desc">${esc(desc)}</p>` : ''}
          <ads-text-link label="${esc(label)}" href="${esc(href || '#')}" size="md"${href && /^https?:/i.test(href) ? ' target="_blank"' : ''}></ads-text-link>
        </div>
      `;
    }

    _styles() {
      return `
        :host { display: block; min-width: 0; }

        /* Figma _Base/Source: 8px padding and gap. The rested border is transparent, kept at 1px
           so a hovered card does not move the text. */
        .src {
          display:        flex;
          flex-direction: column;
          align-items:    flex-start;
          gap:            var(--show-thinking-gap-s, 8px);
          box-sizing:     border-box;
          padding:        var(--show-thinking-sources-padding, 8px);
          background:     var(--show-thinking-sources-background-rested, transparent);
          border:         var(--show-thinking-sources-border-width, 1px) solid var(--show-thinking-sources-border-rested, transparent);
          font-family:    var(--font-brand, 'Graphik', Arial, sans-serif);
          transition:     background calc(var(--motion-fast-duration, 150) * 1ms) cubic-bezier(0.85, 0, 0, 1),
                          border-color calc(var(--motion-fast-duration, 150) * 1ms) cubic-bezier(0.85, 0, 0, 1);
        }
        :host(:hover) .src,
        :host([active]) .src {
          background:   var(--show-thinking-sources-background-hover, #E6DCFF);
          border-color: var(--show-thinking-sources-border-hover, #A100FF);
        }

        /* Body/MD Semibold, 16 / 24. */
        .src__title {
          margin:         0;
          width:          100%;
          font-size:      var(--typeramp-body-md-font-size, 16px);
          font-weight:    var(--font-weight-semibold, 600);
          line-height:    var(--typeramp-body-md-line-height, 24px);
          letter-spacing: var(--typeramp-body-md-letter-spacing, -0.16px);
          color:          var(--show-thinking-text-primary, #202020);
          overflow-wrap:  anywhere;
        }
        /* Body/SM Regular, 14 / 22. */
        .src__desc {
          margin:         0;
          width:          100%;
          font-size:      var(--typeramp-body-sm-font-size, 14px);
          line-height:    var(--typeramp-body-sm-line-height, 22px);
          letter-spacing: var(--typeramp-body-sm-letter-spacing, 0px);
          color:          var(--show-thinking-text-secondary, #202020);
          overflow-wrap:  anywhere;
        }
      `;
    }
  }

  /* ═════════════════════════════════════════════════════════════════════════════════════════
     <ads-show-thinking> — the panel
     ═════════════════════════════════════════════════════════════════════════════════════════ */
  class AdsShowThinking extends HTMLElement {

    static get observedAttributes() {
      return ['type', 'heading', 'subheader', 'reasoning-label', 'sources-label', 'close-label', 'no-handle'];
    }

    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
      this._id = ++uid;
    }

    connectedCallback() { this._build(); }

    attributeChangedCallback(name) {
      if (!this.isConnected) return;
      this._build();
    }

    get _type() { return this.getAttribute('type') === 'sources' ? 'sources' : 'thinking'; }

    /* ── Build ──────────────────────────────────────────────────────────────── */

    _build() {
      const type      = this._type;
      const heading   = this.getAttribute('heading') || 'Show thinking';
      const reasoning = this.getAttribute('reasoning-label') || 'Reasoning';
      const sources   = this.getAttribute('sources-label') || 'Sources';
      const closeLbl  = this.getAttribute('close-label') || 'Close panel';
      const thinking  = type === 'thinking';
      const id        = 'st' + this._id;

      this.shadowRoot.innerHTML = `
        <style>${this._styles()}</style>
        <div class="st st--${type}" part="base" role="region" aria-label="${esc(heading)}">

          <div class="st__header" part="header">
            <div class="st__title">
              <h2 class="st__heading">${esc(heading)}</h2>
              <span class="st__icon" aria-hidden="true">${icon('insights', 24)}</span>
            </div>
            <button class="st__close" type="button" aria-label="${esc(closeLbl)}">${icon('close', 24)}</button>
          </div>

          <ads-scrollbar class="st__scroll" variant="neutral">
            <div class="st__body">

              <section class="st__sec st__sec--reasoning">
                <h3 class="st__acc-h">
                  <button class="st__acc" type="button" data-type="thinking"
                          aria-expanded="${thinking}" aria-controls="${id}-r"
                          ${thinking ? 'aria-disabled="true"' : ''}>
                    <span class="st__acc-label">${esc(reasoning)}</span>
                    ${icon('expand_more', 24, 'st__chev')}
                  </button>
                </h3>
                <div class="st__panel" id="${id}-r" ${thinking ? '' : 'hidden'}>
                  <p class="st__agents-used">${esc(this._subheader())}</p>
                  <div class="st__agents"><slot name="agents"></slot></div>
                </div>
              </section>

              <section class="st__sec st__sec--sources">
                <h3 class="st__acc-h">
                  <button class="st__acc" type="button" data-type="sources"
                          aria-expanded="${!thinking}" aria-controls="${id}-s"
                          ${thinking ? '' : 'aria-disabled="true"'}>
                    <span class="st__acc-label">${esc(sources)}</span>
                    ${icon('expand_more', 24, 'st__chev')}
                  </button>
                </h3>
                <div class="st__panel" id="${id}-s" ${thinking ? 'hidden' : ''}>
                  <div class="st__sources"><slot name="sources"></slot></div>
                </div>
              </section>

            </div>
          </ads-scrollbar>

          ${this.hasAttribute('no-handle') ? '' : `
          <div class="st__handle" part="handle" role="separator" aria-orientation="vertical" tabindex="0"
               aria-label="Resize panel" aria-valuemin="${this._limit('min')}" aria-valuemax="${this._limit('max')}"
               aria-valuenow="${Math.round(this.getBoundingClientRect().width) || this._limit('default')}">
            <span class="st__thumb">${icon('drag_indicator', 12)}</span>
          </div>`}
        </div>
      `;
      this._wire();
    }

    _subheader() {
      if (this.hasAttribute('subheader')) return this.getAttribute('subheader');
      const n = this.querySelectorAll(':scope > ads-agent-reasoning-card').length;
      return 'Agents used: ' + n;
    }

    /* A token holding a length, read in px (320 / 400 / 480 by default). */
    _limit(which) {
      const fallback = { min: 320, default: 400, max: 480 }[which];
      const v = parseFloat(getComputedStyle(this).getPropertyValue('--show-thinking-width-' + which));
      return isFinite(v) && v > 0 ? v : fallback;
    }

    /* ── Wiring ─────────────────────────────────────────────────────────────── */

    _wire() {
      const root = this.shadowRoot;

      root.querySelector('.st__close').addEventListener('click', () => {
        this.dispatchEvent(new CustomEvent('ads-show-thinking-close', { bubbles: true, composed: true }));
      });

      /* Accordion: the two rows are exclusive, so choosing the closed row opens it and closes the other. */
      root.querySelectorAll('.st__acc').forEach((btn) => {
        btn.addEventListener('click', () => {
          const type = btn.getAttribute('data-type');
          if (type === this._type) return;
          this.setAttribute('type', type);
          this.dispatchEvent(new CustomEvent('ads-show-thinking-toggle', {
            bubbles: true, composed: true, detail: { type },
          }));
          /* The rebuild replaced the button; keep keyboard focus on the row that was chosen. */
          const again = this.shadowRoot.querySelector('.st__acc[data-type="' + type + '"]');
          if (again) again.focus();
        });
      });

      /* Reasoning cards are brand-coloured here, and the subheader counts them. */
      const agents = root.querySelector('slot[name="agents"]');
      const sync = () => {
        agents.assignedElements().forEach((el) => {
          if (el.localName === 'ads-agent-reasoning-card' && !el.hasAttribute('palette')) el.setAttribute('palette', 'brand');
        });
        if (!this.hasAttribute('subheader')) {
          const p = root.querySelector('.st__agents-used');
          if (p) p.textContent = 'Agents used: ' + agents.assignedElements().length;
        }
      };
      agents.addEventListener('slotchange', sync);
      sync();

      this._wireHandle();
    }

    /* ── Resize handle ──────────────────────────────────────────────────────────
       The panel is docked on the right, so dragging the left edge to the left widens it. */
    _wireHandle() {
      const handle = this.shadowRoot.querySelector('.st__handle');
      if (!handle) return;
      const min = this._limit('min'), max = this._limit('max'), std = this._limit('default');
      const apply = (w, announce) => {
        w = Math.max(min, Math.min(max, Math.round(w)));
        this.style.width = w + 'px';
        handle.setAttribute('aria-valuenow', String(w));
        if (announce) this.dispatchEvent(new CustomEvent('ads-show-thinking-resize', {
          bubbles: true, composed: true, detail: { width: w },
        }));
      };
      let startX = 0, startW = 0, dragging = false;

      handle.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        dragging = true;
        startX = e.clientX;
        startW = this.getBoundingClientRect().width;
        handle.setPointerCapture(e.pointerId);
        handle.classList.add('is-dragging');
        e.preventDefault();
      });
      handle.addEventListener('pointermove', (e) => {
        if (dragging) apply(startW + (startX - e.clientX), true);
      });
      const end = () => { dragging = false; handle.classList.remove('is-dragging'); };
      handle.addEventListener('pointerup', end);
      handle.addEventListener('pointercancel', end);

      handle.addEventListener('keydown', (e) => {
        const step = e.shiftKey ? 32 : 16;
        const w = this.getBoundingClientRect().width;
        if (e.key === 'ArrowLeft')       apply(w + step, true);
        else if (e.key === 'ArrowRight') apply(w - step, true);
        else if (e.key === 'Home')       apply(min, true);
        else if (e.key === 'End')        apply(max, true);
        else return;
        e.preventDefault();
      });
      handle.addEventListener('dblclick', () => apply(std, true));
    }

    /* ── Styles ─────────────────────────────────────────────────────────────── */

    _styles() {
      return `
        :host {
          display:    block;
          position:   relative;
          box-sizing: border-box;
          width:      var(--show-thinking-width-default, 400px);
          min-width:  var(--show-thinking-width-min, 320px);
          max-width:  var(--show-thinking-width-max, 480px);
          /* Focus Block — the layered ring the other Gen AI controls use. */
          --st-focus-ring:
            var(--focusblock-glow, 0 0 1px 2px rgba(161, 0, 255, 0.25)),
            0 0 0 var(--focusblock-outline-inner-border, 2px) var(--focusblock-outline-inner-color, #FFFFFF),
            0 0 0 var(--focusblock-outline-outer-spread, 4px) var(--focusblock-outline-outer-color-brand, #A100FF);
        }
        :host([hidden]) { display: none; }
        /* fill: the panel takes the height of its container and the body scrolls (a hub addition,
           for a panel docked beside a chat). */
        :host([fill]) { height: 100%; }
        :host([fill]) .st { height: 100%; max-height: none; }

        /* ── Panel ───────────────────────────────────────────────────────────
           Figma: padding 24 / 24 / 40 / 24, 24px between header and body, the Shadow/MD
           effect. The panel hugs its content between the minimum and maximum height, and the
           body scrolls once it reaches the maximum. The handle hangs 12px outside the left
           edge, so the panel does not clip. */
        .st {
          display:        flex;
          flex-direction: column;
          gap:            var(--show-thinking-gap-l, 24px);
          box-sizing:     border-box;
          width:          100%;
          min-height:     var(--show-thinking-height-min, 480px);
          max-height:     var(--show-thinking-height-max, 1080px);
          padding:        var(--show-thinking-padding-top, 24px)
                          var(--show-thinking-padding-right, 24px)
                          var(--show-thinking-padding-bottom, 40px)
                          var(--show-thinking-padding-left, 24px);
          background:     var(--show-thinking-background, #FFFFFF);
          border-radius:  var(--show-thinking-corners, 0);
          box-shadow:     var(--shadow-md);
          font-family:    var(--font-brand, 'Graphik', Arial, sans-serif);
          /* Own body text, so the panel looks the same whatever the host page sets */
          font-size:      var(--typeramp-body-md-font-size, 16px);
          line-height:    var(--typeramp-body-md-line-height, 24px);
          letter-spacing: var(--typeramp-body-md-letter-spacing, -0.16px);
          font-weight:    var(--font-weight-regular, 400);
          color:          var(--show-thinking-text-primary, #202020);
          position:       relative;
        }

        /* ── Header ──────────────────────────────────────────────────────────── */
        .st__header {
          display:         flex;
          align-items:     center;
          justify-content: space-between;
          flex-shrink:     0;
          min-height:      var(--spacing-32, 32px);
        }
        .st__title {
          display:     flex;
          align-items: center;
          gap:         var(--show-thinking-gap-s, 8px);
          min-width:   0;
        }
        /* Heading/3XS Regular: 20 / 24, tracking -0.6px. */
        .st__heading {
          margin:         0;
          font-size:      var(--typeramp-heading-3xs-font-size, 20px);
          font-weight:    var(--font-weight-regular, 400);
          line-height:    var(--typeramp-heading-3xs-line-height, 24px);
          letter-spacing: var(--typeramp-heading-3xs-letter-spacing, -0.6px);
          color:          var(--show-thinking-text-primary, #202020);
          white-space:    nowrap;
        }
        .st__icon {
          display:         inline-flex;
          align-items:     center;
          justify-content: center;
          width:           var(--show-thinking-icon-container-size, 24px);
          height:          var(--show-thinking-icon-container-size, 24px);
          color:           var(--show-thinking-icon, #A100FF);
        }

        /* Close: the Canvas nav icon, a 48px square with a 24px icon. Hover is the hub's row
           hover (brand 100 in light, the brand fill with a white icon in dark). */
        .st__close {
          display:         inline-flex;
          align-items:     center;
          justify-content: center;
          flex-shrink:     0;
          box-sizing:      border-box;
          width:           var(--canvas-container-nav-icons-width, 48px);
          height:          var(--canvas-container-nav-icons-height, 48px);
          /* The 48px target sits in the 32px header row; the header's min height keeps the row
             from growing, the negative margin keeps the visible icon aligned with the title. */
          margin:          calc((var(--spacing-32, 32px) - var(--canvas-container-nav-icons-height, 48px)) / 2) 0;
          padding:         0;
          background:      var(--canvas-container-nav-icons-background, transparent);
          border:          0;
          border-radius:   0;
          color:           var(--canvas-container-nav-icons-color-default, #000000);
          cursor:          pointer;
          transition:      background calc(var(--motion-fast-duration, 150) * 1ms) cubic-bezier(0.85, 0, 0, 1);
        }
        .st__close:hover { background: var(--canvas-container-nav-icons-hover-background, #E6DCFF); }
        .st__close:focus { outline: none; }
        .st__close:focus-visible { box-shadow: var(--st-focus-ring); }

        /* ── Scrolling body ──────────────────────────────────────────────────── */
        .st__scroll {
          flex:       1 1 auto;
          min-height: 0;
        }
        .st__body {
          display:        flex;
          flex-direction: column;
          gap:            var(--global-gap-1xs, 8px);
          box-sizing:     border-box;
          padding-right:  var(--global-gap-1xs, 8px);
        }

        /* ── Accordion rows ──────────────────────────────────────────────────────
           Figma Accordion: a 1px divider above (and below the last or closed row), 12px vertical
           padding, an 18 / 28 label, a chevron that points up while the row is open. */
        .st__acc-h { margin: 0; }
        .st__acc {
          display:         flex;
          align-items:     center;
          justify-content: space-between;
          gap:             var(--show-thinking-accordion-gap, 32px);
          box-sizing:      border-box;
          width:           100%;
          padding:         var(--show-thinking-accordion-padding-vertical, 12px)
                           var(--show-thinking-accordion-padding-horizontal, 8px);
          background:      transparent;
          border:          0;
          border-top:      var(--show-thinking-divider-width, 1px) solid var(--show-thinking-divider-color, #CFCFCF);
          border-radius:   0;
          font:            inherit;
          text-align:      left;
          color:           var(--show-thinking-text-primary, #202020);
          cursor:          pointer;
        }
        .st__acc[aria-disabled="true"] { cursor: default; }
        /* Thinking: Sources is the closing row. Sources type: Reasoning has a divider on both sides. */
        .st--thinking .st__sec--sources .st__acc,
        .st--sources  .st__sec--reasoning .st__acc {
          border-bottom: var(--show-thinking-divider-width, 1px) solid var(--show-thinking-divider-color, #CFCFCF);
        }
        .st--sources .st__sec--sources .st__acc { border-top: 0; }
        .st--thinking .st__sec--sources { margin-top: calc(var(--show-thinking-gap-l, 24px) - var(--global-gap-1xs, 8px)); }

        .st__acc:focus { outline: none; }
        .st__acc:focus-visible { box-shadow: var(--st-focus-ring); position: relative; z-index: 1; }

        /* Body/LG Regular: 18 / 28, tracking -0.18px. */
        .st__acc-label {
          flex:           1;
          min-width:      0;
          font-size:      var(--typeramp-body-lg-font-size, 18px);
          font-weight:    var(--font-weight-regular, 400);
          line-height:    var(--typeramp-body-lg-line-height, 28px);
          letter-spacing: var(--typeramp-body-lg-letter-spacing, -0.18px);
        }
        .st__chev {
          flex-shrink: 0;
          color:       var(--global-icon-color-neutral, #000000);
          transition:  transform calc(var(--motion-fast-duration, 150) * 1ms) cubic-bezier(0.85, 0, 0, 1);
        }
        .st__acc[aria-expanded="true"] .st__chev { transform: rotate(180deg); }

        .st__panel[hidden] { display: none; }

        /* ── Reasoning content ───────────────────────────────────────────────── */
        .st__agents-used {
          margin:         0;
          padding:        var(--global-gap-1xs, 8px) var(--global-gap-1xs, 8px) 0;
          font-size:      var(--typeramp-body-md-font-size, 16px);
          line-height:    var(--typeramp-body-md-line-height, 24px);
          letter-spacing: var(--typeramp-body-md-letter-spacing, -0.16px);
          color:          var(--show-thinking-text-primary, #202020);
        }
        .st__agents {
          display:        flex;
          flex-direction: column;
          gap:            var(--show-thinking-gap-l, 24px);
          padding:        var(--show-thinking-gap-l, 24px) 0 0 var(--global-gap-1xs, 8px);
        }
        .st__agents ::slotted(*)  { display: block; }

        /* ── Sources content ─────────────────────────────────────────────────── */
        .st__sources {
          display:        flex;
          flex-direction: column;
          gap:            var(--show-thinking-gap-l, 24px);
          padding-top:    var(--global-gap-1xs, 8px);
        }

        /* ── Handle ──────────────────────────────────────────────────────────────
           Figma Handle: a 24 × 200 hit area centred on the left edge, holding a 16 × 20 thumb with
           a 12px grip. */
        .st__handle {
          position:        absolute;
          top:             50%;
          left:            calc(var(--show-thinking-handle-width, 24px) / -2);
          transform:       translateY(-50%);
          display:         flex;
          align-items:     center;
          justify-content: center;
          width:           var(--show-thinking-handle-width, 24px);
          height:          var(--show-thinking-handle-height, 200px);
          cursor:          col-resize;
          touch-action:    none;
          user-select:     none;
        }
        .st__handle:focus { outline: none; }
        .st__thumb {
          display:         flex;
          align-items:     center;
          justify-content: center;
          box-sizing:      border-box;
          width:           var(--show-thinking-handle-thumb-width, 16px);
          height:          var(--show-thinking-handle-thumb-height, 20px);
          background:      var(--show-thinking-handle-background-rested, #CFCFCF);
          border:          var(--canvas-container-handle-border-width, 1px) solid var(--show-thinking-handle-border-color, #CFCFCF);
          color:           var(--show-thinking-handle-icon-color, #000000);
          transition:      background calc(var(--motion-fast-duration, 150) * 1ms) cubic-bezier(0.85, 0, 0, 1);
        }
        .st__thumb svg { width: var(--show-thinking-handle-icon-size, 12px); height: var(--show-thinking-handle-icon-size, 12px); }
        .st__handle:hover .st__thumb,
        .st__handle.is-dragging .st__thumb { background: var(--show-thinking-handle-background-hover, #CFCFCF); }
        .st__handle:focus-visible .st__thumb { box-shadow: var(--st-focus-ring); }

        @media (prefers-reduced-motion: reduce) {
          .st__chev, .st__close, .st__thumb { transition: none; }
        }
      `;
    }
  }

  customElements.define('ads-show-thinking-source', AdsShowThinkingSource);
  customElements.define('ads-show-thinking', AdsShowThinking);

})();
