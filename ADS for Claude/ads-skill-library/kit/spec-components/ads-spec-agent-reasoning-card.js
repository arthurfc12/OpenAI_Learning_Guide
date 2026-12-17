/**
 * ADS Gen AI Agent Reasoning Card — <ads-agent-reasoning-card>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * Mirrors the Figma "Agent Reasoning Card" (Gen AI › Collaborative Workspace, node 398:10048):
 * one agent's short rationale in a compact block. A 24px avatar and the agent name, then,
 * indented 32px, the task name, a reasoning summary and a source or document chip. It sits in the
 * Canvas's Reasoning Summary and in the Show Thinking panel, so a user can see why the AI produced
 * an output without reading raw logs.
 *
 * ATTRIBUTES
 * ──────────
 *   agent-name         {string}  — the agent's name. Default: "Agent name" (Figma placeholder)
 *   task-name          {string}  — what the agent did. Default: "Task name"
 *   summary            {string}  — how the agent reached its result: inputs, factors, trade-offs.
 *                                  Default: the Figma placeholder sentence
 *   source             {string}  — source or document name shown in the chip.
 *                                  Default: "Source or document name."
 *   initial            {string}  — the letter in the avatar. Default: the first letter of agent-name
 *   palette            {string}  — "neutral" | "brand". Avatar disc colour: neutral is black (white in
 *                                  dark), brand is purple, as drawn inside Show Thinking. Default: "neutral"
 *   hide-agent-name    {boolean} — Figma "Show Agent Name" = false: no avatar or name row
 *   hide-task-name     {boolean} — Figma "Show Task Name" = false
 *   hide-summary       {boolean} — Figma "Show Reasoning Summary" = false
 *   hide-source        {boolean} — Figma "Show Source Doc Chip" = false
 *
 * EVENTS
 * ──────
 *   none — the card is read-only. The chip is a label, not a control.
 *
 * CSS PARTS
 * ─────────
 *   base     the card
 *   header   the avatar and name row
 *   avatar   the 24px disc
 *   content  the indented task, summary and chip
 *   chip     the source or document chip
 *
 * THEME
 * ─────
 *   No theme code. Every colour is a --canvas-reasoning-card-* token that spec-tokens.css flips
 *   between its light and dark blocks, so the card follows data-theme on any ancestor.
 *
 * TOKENS  (cascade from spec-tokens.css into shadow DOM)
 * ──────────────────────────────────────────────────────
 *   --canvas-reasoning-card-text-color-primary     agent name and task name
 *   --canvas-reasoning-card-text-color-secondary   reasoning summary
 *   --canvas-reasoning-card-gap                    8px, between rows
 *   --canvas-reasoning-card-padding-left           32px indent of the content
 *   --canvas-reasoning-card-avatar-*               disc fill and initial colour (neutral and brand)
 *   --canvas-reasoning-card-document-chip-*        chip fill, border, text, height, width, padding
 *
 * USAGE
 * ─────
 *   <script src="Spec Components/ads-spec-agent-reasoning-card.js"></script>
 *   <ads-agent-reasoning-card
 *     agent-name="Research agent"
 *     task-name="Gather Q3 pipeline data"
 *     summary="Read the CRM export and the forecast deck, then compared the two."
 *     source="Pipeline Q3.xlsx">
 *   </ads-agent-reasoning-card>
 */

(function () {
  'use strict';

  if (customElements.get('ads-agent-reasoning-card')) return;

  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  /* Figma main component text. */
  const PLACEHOLDER = {
    agent:   'Agent name',
    task:    'Task name',
    summary: 'Outline how the AI reached its result, what inputs it relied upon, and the main factors or trade-offs it evaluated.',
    source:  'Source or document name.',
  };

  class AdsAgentReasoningCard extends HTMLElement {

    static get observedAttributes() {
      return ['agent-name', 'task-name', 'summary', 'source', 'initial', 'palette',
              'hide-agent-name', 'hide-task-name', 'hide-summary', 'hide-source'];
    }

    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
    }

    connectedCallback() { this._build(); }

    attributeChangedCallback() { if (this.isConnected) this._build(); }

    _text(attr, fallback) {
      return this.hasAttribute(attr) ? this.getAttribute(attr) : fallback;
    }

    _build() {
      const agent   = this._text('agent-name', PLACEHOLDER.agent);
      const task    = this._text('task-name', PLACEHOLDER.task);
      const summary = this._text('summary', PLACEHOLDER.summary);
      const source  = this._text('source', PLACEHOLDER.source);
      const initial = (this.getAttribute('initial') || agent.trim().charAt(0) || 'A').toUpperCase().slice(0, 1);
      const brand   = this.getAttribute('palette') === 'brand';

      const showAgent   = !this.hasAttribute('hide-agent-name') && agent;
      const showTask    = !this.hasAttribute('hide-task-name') && task;
      const showSummary = !this.hasAttribute('hide-summary') && summary;
      const showSource  = !this.hasAttribute('hide-source') && source;
      const hasContent  = showTask || showSummary || showSource;

      this.shadowRoot.innerHTML = `
        <style>${this._styles()}</style>
        <div class="arc${showAgent ? '' : ' arc--no-header'}" part="base" role="group"
             aria-label="${esc([agent, task].filter(Boolean).join(': '))}">
          ${showAgent ? `
          <div class="arc__header" part="header">
            <span class="arc__avatar${brand ? ' arc__avatar--brand' : ''}" part="avatar" aria-hidden="true">${esc(initial)}</span>
            <p class="arc__agent">${esc(agent)}</p>
          </div>` : ''}
          ${hasContent ? `
          <div class="arc__content" part="content">
            ${showTask ? `<p class="arc__task">${esc(task)}</p>` : ''}
            ${showSummary ? `<p class="arc__summary">${esc(summary)}</p>` : ''}
            ${showSource ? `<span class="arc__chip" part="chip"><span class="arc__chip-label">${esc(source)}</span></span>` : ''}
          </div>` : ''}
        </div>
      `;
    }

    _styles() {
      return `
        :host { display: block; min-width: 0; }

        /* ── Card ────────────────────────────────────────────────────────────
           Figma: a column with an 8px gap; the header row is 24px tall. The width comes
           from the container (Figma draws it at 620 to 700px). */
        .arc {
          display:        flex;
          flex-direction: column;
          gap:            var(--canvas-reasoning-card-gap, 8px);
          align-items:    flex-start;
          box-sizing:     border-box;
          width:          100%;
          border-radius:  var(--canvas-reasoning-card-corners, 0);
          font-family:    var(--font-brand, 'Graphik', Arial, sans-serif);
          font-weight:    var(--font-weight-regular, 400);
        }

        /* ── Header: avatar and agent name ─────────────────────────────────── */
        .arc__header {
          display:     flex;
          align-items: center;
          gap:         var(--global-gap-1xs, 8px);
          width:       100%;
          min-height:  var(--canvas-reasoning-card-avatar-size, 24px);
        }

        /* Figma _Message Avatar: a 24px disc with a 12px Semibold initial on a 14px line. */
        .arc__avatar {
          display:         inline-flex;
          align-items:     center;
          justify-content: center;
          flex-shrink:     0;
          width:           var(--canvas-reasoning-card-avatar-size, 24px);
          height:          var(--canvas-reasoning-card-avatar-size, 24px);
          border-radius:   50%;
          background:      var(--canvas-reasoning-card-avatar-background, #000000);
          color:           var(--canvas-reasoning-card-avatar-color, #FFFFFF);
          font-size:       var(--typeramp-body-xs-font-size, 12px);
          font-weight:     var(--font-weight-semibold, 600);
          line-height:     14px;
          text-align:      center;
          user-select:     none;
        }
        .arc__avatar--brand {
          background: var(--canvas-reasoning-card-avatar-background-brand, #A100FF);
          color:      var(--canvas-reasoning-card-avatar-color-brand, #FFFFFF);
        }

        /* Body/MD Semibold, 16 / 24. */
        .arc__agent {
          margin:         0;
          flex:           1;
          min-width:      0;
          font-size:      var(--typeramp-body-md-font-size, 16px);
          font-weight:    var(--font-weight-semibold, 600);
          line-height:    var(--typeramp-body-md-line-height, 24px);
          letter-spacing: var(--typeramp-body-md-letter-spacing, -0.16px);
          color:          var(--canvas-reasoning-card-text-color-primary, #000000);
          overflow-wrap:  anywhere;
        }

        /* ── Content: indented under the name ─────────────────────────────── */
        .arc__content {
          display:        flex;
          flex-direction: column;
          gap:            var(--canvas-reasoning-card-gap, 8px);
          align-items:    flex-start;
          box-sizing:     border-box;
          width:          100%;
          padding-left:   var(--canvas-reasoning-card-padding-left, 32px);
        }
        .arc--no-header .arc__content { padding-left: 0; }

        .arc__task, .arc__summary { margin: 0; width: 100%; overflow-wrap: anywhere; }

        /* Body/MD Regular, 16 / 24. */
        .arc__task {
          font-size:      var(--typeramp-body-md-font-size, 16px);
          line-height:    var(--typeramp-body-md-line-height, 24px);
          letter-spacing: var(--typeramp-body-md-letter-spacing, -0.16px);
          color:          var(--canvas-reasoning-card-text-color-primary, #000000);
        }

        /* Body/SM Regular, 14 / 22, secondary text. */
        .arc__summary {
          font-size:      var(--typeramp-body-sm-font-size, 14px);
          line-height:    var(--typeramp-body-sm-line-height, 22px);
          letter-spacing: var(--typeramp-body-sm-letter-spacing, 0px);
          color:          var(--canvas-reasoning-card-text-color-secondary, #202020);
        }

        /* ── Source or document chip ─────────────────────────────────────────
           Figma Chip (Neutral, SM): 24px tall, 80 to 640px wide, 8px side padding, a 2px
           INSIDE border that is transparent, Body/SM text on a 22px line. The border takes no
           layout space, so it is an inset shadow. The chip is a label; it has no hover or focus. */
        .arc__chip {
          display:         inline-flex;
          align-items:     center;
          justify-content: center;
          box-sizing:      border-box;
          height:          var(--canvas-reasoning-card-document-chip-height, 24px);
          min-width:       var(--canvas-reasoning-card-document-chip-min-width, 80px);
          max-width:       min(100%, var(--canvas-reasoning-card-document-chip-max-width, 640px));
          padding:         0 var(--canvas-reasoning-card-document-chip-padding-horizontal, 8px);
          background:      var(--canvas-reasoning-card-document-chip-background, #F1F1EF);
          box-shadow:      inset 0 0 0 var(--canvas-reasoning-card-document-chip-border-width, 2px)
                           var(--canvas-reasoning-card-document-chip-border-color, transparent);
          border-radius:   var(--chips-corners, 0);
          overflow:        hidden;
        }
        .arc__chip-label {
          min-width:      0;
          font-size:      var(--typeramp-body-sm-font-size, 14px);
          line-height:    var(--typeramp-body-sm-line-height, 22px);
          letter-spacing: var(--typeramp-body-sm-letter-spacing, 0px);
          color:          var(--canvas-reasoning-card-document-chip-text-color, #000000);
          white-space:    nowrap;
          overflow:       hidden;
          text-overflow:  ellipsis;
        }
      `;
    }
  }

  customElements.define('ads-agent-reasoning-card', AdsAgentReasoningCard);

})();
