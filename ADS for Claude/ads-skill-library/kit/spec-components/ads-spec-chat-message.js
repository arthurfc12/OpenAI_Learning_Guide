/**
 * ADS Gen AI Chat Message — <ads-chat-message>, <ads-message-avatar>, <ads-file-card>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * Mirrors the Figma "Chat Messages" frame (Gen AI › Conversational, page node 34:3180):
 *   - Output Message (1:8356)  the AI's reply: an optional agent chip, an optional avatar, a "Show Thinking"
 *                              button, the response, optional sources and the message actions.
 *   - Input Message  (1:8389)  the user's prompt, on a Neutral or Transparent background, with an optional
 *                              avatar and attachments.
 *   - _Message Avatar (1:8345) 8 types in 4 sizes (a base component of both messages).
 *   - _Base/File Card (1:8411) a file attachment: icon, file name, size and a close button.
 *
 * Both messages are one element: <ads-chat-message type="output | input">. The parts that other Gen AI
 * components own are slots: the Agent Chip, the Message source and the Message Actions.
 *
 * ─────────────────────────────────────────────────────────────────────────────────────────────────────────
 * <ads-chat-message>
 *
 * ATTRIBUTES
 *   type             {string}  — "output" | "input". Output is the AI's reply (Figma Output Message); input is
 *                                the user's prompt (Input Message). Default: "output"
 *   background       {string}  — "neutral" | "transparent". Input only (Figma "Background color"): neutral
 *                                draws the message on the surface fill. Default: "neutral"
 *   show-avatar      {boolean} — shows the avatar before the content (Figma "Avatar", off by default)
 *   avatar-type      {string}  — the avatar type, see <ads-message-avatar>. Default: output "generic-brand-gradient",
 *                                input "input"
 *   avatar-letter    {string}  — the letter on an agent avatar. Default: "W"
 *   avatar-src       {string}  — the portrait for the "input" avatar. Hub addition
 *   show-agent       {boolean} — shows the `agent` slot above the message (Figma "Agent Chip"). Output only
 *   show-sources     {boolean} — shows the `sources` slot between two dividers (Figma "Sources"). Output only
 *   hide-thinking    {boolean} — hides the Show Thinking button (Figma "Show Thinking", on by default).
 *                                Output only
 *   hide-actions     {boolean} — hides the message actions (Figma "Message Actions", on by default). Output only
 *   thinking-label   {string}  — the Show Thinking text. Default: "Show Thinking"
 *   thinking-open    {boolean} — the Show Thinking button's Selected state, for when its panel is open
 *   label            {string}  — accessible name of the message. Default: "Assistant message" / "Your message"
 *
 * SLOTS
 *   (default)    The response or prompt: text, or any block content (Figma "Slot")
 *   attachment   One or more <ads-file-card> under the text (Figma "File Input Card")
 *   agent        An Agent Chip above the message, indented to the content when the avatar shows
 *   sources      A Message source row; the component draws the dividers above and below it
 *   actions      The message actions. Falls back to <ads-message-actions> when none is slotted
 *
 * EVENTS (bubbles, composed)
 *   ads-chat-message-thinking   detail: { open }  The Show Thinking button was activated
 *
 * CSS CUSTOM PROPERTIES (set by spec-tokens.css)
 *   --chat-messages-min-width · --chat-messages-max-width · --chat-messages-pattern-container-gap
 *   --chat-messages-container-gap · --chat-messages-content-gap · --chat-messages-text
 *   --chat-messages-input-background-neutral · --chat-messages-input-padding-vertical / -horizontal
 *   --typeramp-body-md-* (text) · --typeramp-body-sm-* (Show Thinking)
 *
 * ─────────────────────────────────────────────────────────────────────────────────────────────────────────
 * <ads-message-avatar>
 *
 * ATTRIBUTES
 *   type     {string}  — "generic-brand-gradient" | "generic-neutral" | "generic-brand-solid" | "amethyst" |
 *                        "input" | "agent-brand-gradient" | "agent-brand-solid" | "agent-neutral".
 *                        Generic types carry the sparkle, agent types carry a letter, amethyst is the logomark
 *                        and input is the user's portrait. Default: "generic-brand-gradient"
 *   size     {string}  — "xs" (24px) | "sm" (32px) | "md" (40px) | "lg" (48px). Default: "md"
 *   letter   {string}  — the letter on an agent type. Default: "W"
 *   src      {string}  — the portrait image of the "input" type. Without it a person glyph is drawn. Hub addition
 *   label    {string}  — accessible name. Default: "Assistant" / "You". Set label="" for a decorative avatar
 *
 * CSS CUSTOM PROPERTIES
 *   --chat-messages-avatar-icon-width-xs / -sm / -md / -lg · --chat-messages-avatar-icon-color
 *   --chat-messages-avatar-background-neutral / -brand / -generic-gradient
 *   --chat-messages-avatar-gradient-from / -to
 *
 * ─────────────────────────────────────────────────────────────────────────────────────────────────────────
 * <ads-file-card>
 *
 * ATTRIBUTES
 *   title-text    {string}  — the file name. Default: "Title text"
 *   description   {string}  — the file size or type line. Default: "3.5 MB"
 *   icon-style    {string}  — "brand" | "neutral". The icon container fill. Default: "brand"
 *   hide-icon     {boolean} — hides the icon container (Figma "Icon" off)
 *   hide-close    {boolean} — hides the close button. Hub addition: Figma always draws it
 *   close-label   {string}  — accessible name of the close button. Default: "Remove file"
 *
 * EVENTS (bubbles, composed)
 *   ads-file-card-remove   detail: { title }  The close button was activated
 *
 * CSS CUSTOM PROPERTIES
 *   --chat-messages-file-input-* (gap, paddings, corners, border, icon, icon container)
 *
 * USAGE
 *   <script src="Spec Components/ads-spec-chat-message.js"></script>
 *   <!-- the message actions (in this order: the dropdown embeds the scrollbar) and the file card's close button -->
 *   <script src="Spec Components/ads-spec-scrollbar.js"></script>
 *   <script src="Spec Components/ads-spec-dropdown.js"></script>
 *   <script src="Spec Components/ads-spec-tooltip.js"></script>
 *   <script src="Spec Components/ads-spec-message-actions.js"></script>
 *   <script src="Spec Components/ads-spec-close-button.js"></script>
 *
 *   <ads-chat-message type="input"><p>Summarise this brief.</p></ads-chat-message>
 *   <ads-chat-message type="output" show-avatar>
 *     <p>Here is a summary of the brief.</p>
 *   </ads-chat-message>
 */
(function () {
  'use strict';

  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  // Material Symbols Sharp, 24px (auto_awesome, person, description) and 960-grid (chevron_right)
  const SPARKLE = 'M19 9l1.25-2.75L23 5l-2.75-1.25L19 1l-1.25 2.75L15 5l2.75 1.25L19 9zm-7.5.5L9 4 6.5 9.5 1 12l5.5 2.5L9 20l2.5-5.5L17 12l-5.5-2.5zM19 15l-1.25 2.75L15 19l2.75 1.25L19 23l1.25-2.75L23 19l-2.75-1.25L19 15z';
  const PERSON  = 'M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z';
  const FILE    = 'M14 2H4v20h16V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z';
  const CHEVRON = 'M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z';

  const AMETHYST_ASSET_BASE = (document.currentScript && document.currentScript.src)
    ? new URL('../Assets/Amethyst/', document.currentScript.src).href
    : '../Assets/Amethyst/';

  const AVATAR_TYPES = ['generic-brand-gradient', 'generic-neutral', 'generic-brand-solid', 'amethyst', 'input',
    'agent-brand-gradient', 'agent-brand-solid', 'agent-neutral'];
  const AVATAR_SIZES = { xs: 24, sm: 32, md: 40, lg: 48 };
  const LETTER_SIZE  = { xs: 12, sm: 14, md: 16, lg: 20 };   // Figma: the agent letter is 12 / 14 / 16 / 20, Graphik Semibold

  /* ═══════════════════════════════ <ads-message-avatar> ═══════════════════════════════ */
  class AdsMessageAvatar extends HTMLElement {
    static get observedAttributes() { return ['type', 'size', 'letter', 'src', 'label']; }

    connectedCallback() { this._render(); }
    attributeChangedCallback() { if (this.isConnected) this._render(); }

    get type() { const t = this.getAttribute('type'); return AVATAR_TYPES.includes(t) ? t : 'generic-brand-gradient'; }
    get size() { const s = this.getAttribute('size'); return AVATAR_SIZES[s] ? s : 'md'; }

    _render() {
      const type = this.type, size = this.size, px = AVATAR_SIZES[size];
      const letter = (this.getAttribute('letter') || 'W').slice(0, 1);
      const defLabel = type === 'input' ? 'You' : 'Assistant';
      const label = this.hasAttribute('label') ? this.getAttribute('label') : defLabel;
      let inner;
      if (type === 'amethyst') {
        inner = `<img class="av__img" src="${AMETHYST_ASSET_BASE}amethyst-logomark-default.svg" alt="" width="${px}" height="${px}" />`;
      } else if (type === 'input') {
        const src = this.getAttribute('src');
        inner = src
          ? `<img class="av__img av__img--cover" src="${esc(src)}" alt="" width="${px}" height="${px}" />`
          : `<svg class="av__glyph" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${PERSON}"/></svg>`;
      } else if (type.startsWith('agent-')) {
        inner = `<span class="av__letter">${esc(letter)}</span>`;
      } else {
        inner = `<svg class="av__glyph" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${SPARKLE}"/></svg>`;
      }
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      this.shadowRoot.innerHTML = `
        <style>${this._css(px, LETTER_SIZE[size])}</style>
        <span class="av av--${type}" ${label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true"'}>${inner}</span>`;
    }

    _css(px, letterPx) {
      return `
        :host { display: inline-flex; flex-shrink: 0; width: ${px}px; height: ${px}px; }
        :host([hidden]) { display: none; }
        * { box-sizing: border-box; }
        .av {
          position: relative; display: flex; align-items: center; justify-content: center; overflow: hidden;
          width: 100%; height: 100%; border-radius: 50%;
          color: var(--chat-messages-avatar-icon-color, #FFFFFF);
          font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
        }
        .av--generic-brand-gradient { background: var(--chat-messages-avatar-background-generic-gradient, #7500C0); }
        .av--generic-neutral, .av--agent-neutral { background: var(--chat-messages-avatar-background-neutral, #000000); }
        .av--generic-brand-solid, .av--agent-brand-solid { background: var(--chat-messages-avatar-background-brand, #A100FF); }
        .av--agent-brand-gradient {
          background: linear-gradient(142deg, var(--chat-messages-avatar-gradient-from, #460073) 0%, var(--chat-messages-avatar-gradient-to, #A100FF) 100%);
        }
        .av--input { background: var(--chat-messages-avatar-background-neutral, #000000); }
        .av--amethyst { background: none; }
        .av__glyph { width: ${Math.round(px * 0.65)}px; height: ${Math.round(px * 0.65)}px; }
        .av--input .av__glyph { width: ${Math.round(px * 0.6)}px; height: ${Math.round(px * 0.6)}px; }
        .av__letter {
          font-size: ${letterPx}px; line-height: 1; font-weight: var(--font-weight-semibold, 600); letter-spacing: -0.16px;
        }
        .av__img { display: block; width: 100%; height: 100%; }
        .av__img--cover { object-fit: cover; }
      `;
    }
  }

  /* ═══════════════════════════════ <ads-file-card> ═══════════════════════════════ */
  class AdsFileCard extends HTMLElement {
    static get observedAttributes() { return ['title-text', 'description', 'icon-style', 'hide-icon', 'hide-close', 'close-label']; }

    connectedCallback() { this._render(); }
    attributeChangedCallback() { if (this.isConnected) this._render(); }

    _render() {
      const title = this.hasAttribute('title-text') ? this.getAttribute('title-text') : 'Title text';
      const desc = this.hasAttribute('description') ? this.getAttribute('description') : '3.5 MB';
      const style = this.getAttribute('icon-style') === 'neutral' ? 'neutral' : 'brand';
      const closeLabel = this.getAttribute('close-label') || 'Remove file';
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      this.shadowRoot.innerHTML = `
        <style>${this._css()}</style>
        <div class="fc" role="group" aria-label="${esc(title)}${desc ? ', ' + esc(desc) : ''}">
          <div class="fc__body">
            ${this.hasAttribute('hide-icon') ? '' : `<span class="fc__icon fc__icon--${style}" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="${FILE}"/></svg></span>`}
            <div class="fc__text">
              <span class="fc__title">${esc(title)}</span>
              <span class="fc__desc">${esc(desc)}</span>
            </div>
          </div>
          ${this.hasAttribute('hide-close') ? '' : `<ads-close-button class="fc__close" aria-label="${esc(closeLabel)}"></ads-close-button>`}
        </div>`;
      const close = this.shadowRoot.querySelector('.fc__close');
      if (close) close.addEventListener('ads-click', () => {
        this.dispatchEvent(new CustomEvent('ads-file-card-remove', { bubbles: true, composed: true, detail: { title } }));
      });
    }

    _css() {
      return `
        :host { display: block; width: 360px; max-width: 100%; min-width: 0; }
        :host([hidden]) { display: none; }
        * { box-sizing: border-box; }
        /* Figma _Base/File Card: row, gap 8, padding-left and -bottom 16, 1px border, square corners; the
           Container frame carries the 16px top padding. */
        .fc {
          display: flex; align-items: flex-start;
          gap: var(--chat-messages-file-input-gap, 8px);
          padding: 0 0 var(--chat-messages-file-input-padding-bottom, 16px) var(--chat-messages-file-input-padding-left, 16px);
          border: var(--chat-messages-file-input-border-width, 1px) solid var(--chat-messages-file-input-border-color-rested, #CFCFCF);
          border-radius: var(--chat-messages-file-input-corners, 0);
          font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
        }
        .fc__body {
          display: flex; flex: 1 1 auto; min-width: 0; align-items: flex-start;
          gap: var(--chat-messages-file-input-gap, 8px);
          padding-top: var(--chat-messages-file-input-padding-top, 16px);
        }
        .fc__icon {
          display: inline-flex; flex-shrink: 0; align-items: center; justify-content: center;
          width: var(--chat-messages-file-input-icon-container-width, 40px);
          height: var(--chat-messages-file-input-icon-container-height, 40px);
          color: var(--chat-messages-file-input-icon-color, #000000);
        }
        .fc__icon--brand   { background: var(--chat-messages-file-input-icon-container-background-brand, #E6DCFF); }
        .fc__icon--neutral { background: var(--chat-messages-file-input-icon-container-background-neutral, #F1F1EF); }
        .fc__text { display: flex; flex-direction: column; flex: 1 1 auto; min-width: 0; }
        .fc__title, .fc__desc {
          display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
          font-size: var(--typeramp-body-sm-font-size, 14px); line-height: var(--typeramp-body-sm-line-height, 22px);
          letter-spacing: var(--typeramp-body-sm-letter-spacing, 0);
        }
        .fc__title { font-weight: var(--font-weight-semibold, 600); color: var(--global-text-body-color-primary, #000000); }
        .fc__desc  { font-weight: var(--font-weight-regular, 400);  color: var(--global-text-body-color-tertiary, #555555); }
        .fc__close { flex-shrink: 0; }
      `;
    }
  }

  /* ═══════════════════════════════ <ads-chat-message> ═══════════════════════════════ */
  class AdsChatMessage extends HTMLElement {
    static get observedAttributes() {
      return ['type', 'background', 'show-avatar', 'avatar-type', 'avatar-letter', 'avatar-src', 'show-agent', 'show-sources',
        'hide-thinking', 'hide-actions', 'thinking-label', 'thinking-open', 'label'];
    }

    connectedCallback() { this._render(); }
    attributeChangedCallback() { if (this.isConnected) this._render(); }

    get type() { return this.getAttribute('type') === 'input' ? 'input' : 'output'; }
    get background() { return this.getAttribute('background') === 'transparent' ? 'transparent' : 'neutral'; }

    _avatar() {
      const t = this.type;
      const type = this.getAttribute('avatar-type') || (t === 'input' ? 'input' : 'generic-brand-gradient');
      const letter = this.getAttribute('avatar-letter');
      const src = this.getAttribute('avatar-src');
      return `<ads-message-avatar class="cm__avatar" size="md" type="${esc(type)}"${letter ? ` letter="${esc(letter)}"` : ''}${src ? ` src="${esc(src)}"` : ''}></ads-message-avatar>`;
    }

    _render() {
      const t = this.type;
      const avatar = this.hasAttribute('show-avatar');
      const label = this.getAttribute('label') || (t === 'input' ? 'Your message' : 'Assistant message');
      const open = this.hasAttribute('thinking-open');
      const thinkingLabel = this.getAttribute('thinking-label') || 'Show Thinking';
      const out = t === 'output';
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      this.shadowRoot.innerHTML = `
        <style>${this._css()}</style>
        <div class="cm cm--${t}${t === 'input' ? ' cm--' + this.background : ''}${avatar ? ' cm--avatar' : ''}" role="group" aria-label="${esc(label)}">
          <div class="cm__pattern">
            ${out && this.hasAttribute('show-agent') ? '<div class="cm__agent"><slot name="agent"></slot></div>' : ''}
            <div class="cm__row">
              ${avatar ? this._avatar() : ''}
              <div class="cm__content">
                <div class="cm__response">
                  ${out && !this.hasAttribute('hide-thinking') ? `
                  <button class="cm__thinking" type="button" aria-expanded="${open ? 'true' : 'false'}"${open ? ' data-selected' : ''}>
                    <span class="cm__thinking-text">${esc(thinkingLabel)}</span>
                    <svg class="cm__chev" viewBox="0 -960 960 960" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="${CHEVRON}"/></svg>
                  </button>` : ''}
                  <div class="cm__text"><slot></slot><slot name="attachment"></slot></div>
                </div>
                ${out && this.hasAttribute('show-sources') ? '<div class="cm__sources"><slot name="sources"></slot></div>' : ''}
                ${out && !this.hasAttribute('hide-actions') ? '<div class="cm__actions"><slot name="actions"><ads-message-actions></ads-message-actions></slot></div>' : ''}
              </div>
            </div>
          </div>
        </div>`;
      const btn = this.shadowRoot.querySelector('.cm__thinking');
      if (btn) btn.addEventListener('click', () => {
        this.dispatchEvent(new CustomEvent('ads-chat-message-thinking', { bubbles: true, composed: true, detail: { open: !this.hasAttribute('thinking-open') } }));
      });
    }

    _css() {
      return `
        :host {
          display: block; box-sizing: border-box; width: 100%;
          min-width: var(--chat-messages-min-width, 328px);
          max-width: var(--chat-messages-max-width, 768px);
        }
        :host([hidden]) { display: none; }
        * { box-sizing: border-box; }

        .cm {
          display: flex; flex-direction: column; align-items: stretch; width: 100%;
          font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
          font-size: var(--typeramp-body-md-font-size, 16px); line-height: var(--typeramp-body-md-line-height, 24px);
          letter-spacing: var(--typeramp-body-md-letter-spacing, -0.16px); font-weight: var(--font-weight-regular, 400);
          color: var(--chat-messages-text, #000000);
        }
        /* Figma Input Message: 8px side padding; the Neutral background adds 4px above and below and the fill. */
        .cm--input { padding: 0 var(--chat-messages-input-padding-horizontal, 8px); }
        .cm--input.cm--neutral {
          padding: var(--chat-messages-input-padding-vertical, 4px) var(--chat-messages-input-padding-horizontal, 8px);
          background: var(--chat-messages-input-background-neutral, #F1F1EF);
        }
        .cm__pattern { display: flex; flex-direction: column; align-items: stretch; gap: var(--chat-messages-pattern-container-gap, 8px); width: 100%; }
        /* The agent chip lines up with the content: the avatar (40px) and the 16px gap are 56px. */
        .cm__agent { display: flex; }
        .cm--avatar .cm__agent { padding-left: calc(var(--chat-messages-avatar-icon-width-md, 40px) + var(--chat-messages-container-gap, 16px)); }
        .cm__row { display: flex; align-items: flex-start; gap: var(--chat-messages-container-gap, 16px); width: 100%; }
        .cm__avatar { flex-shrink: 0; }
        .cm__content { display: flex; flex-direction: column; flex: 1 1 auto; min-width: 0; gap: var(--chat-messages-content-gap, 24px); }
        .cm--input .cm__content { justify-content: center; }
        .cm__response { display: flex; flex-direction: column; align-items: stretch; gap: var(--spacing-8, 8px); min-width: 0; }

        /* Response text: the Text Response frame, 16px between the text and an attachment */
        .cm__text { display: flex; flex-direction: column; gap: var(--global-gap-sm, 16px); min-width: 0; overflow-wrap: anywhere; }
        .cm__text slot { display: contents; }
        .cm__text ::slotted(*) { margin: 0; }

        /* Show Thinking button — Figma states: Rested (tertiary), Hover (secondary, underline), Focus (the Focus
           Block), Selected (secondary). A 22px row, 2px between the label and the 20px chevron. */
        .cm__thinking {
          display: inline-flex; align-items: center; align-self: flex-start; gap: 2px; margin: 0; padding: 0;
          border: 0; background: none; cursor: pointer; font: inherit;
          font-size: var(--typeramp-body-sm-font-size, 14px); line-height: var(--typeramp-body-sm-line-height, 22px);
          letter-spacing: var(--typeramp-body-sm-letter-spacing, 0); font-weight: var(--font-weight-regular, 400);
          color: var(--global-text-body-color-tertiary, #555555);
        }
        .cm__chev { flex-shrink: 0; color: var(--global-icon-color-secondary, #555555); }
        .cm__thinking:hover, .cm__thinking[data-selected] { color: var(--global-text-body-color-secondary, #202020); }
        .cm__thinking:hover .cm__thinking-text { text-decoration: underline; }
        .cm__thinking:hover .cm__chev, .cm__thinking[data-selected] .cm__chev { color: var(--global-icon-color-neutral, #000000); }
        .cm__thinking:focus { outline: none; }
        .cm__thinking:focus-visible {
          box-shadow:
            var(--focusblock-glow, 0 0 1px 2px rgba(161, 0, 255, 0.25)),
            0 0 0 var(--focusblock-outline-inner-border, 2px) var(--focusblock-outline-inner-color, #FFFFFF),
            0 0 0 var(--focusblock-outline-outer-spread, 4px) var(--focusblock-outline-outer-color-brand, #A100FF);
        }

        /* Sources: the Message source row between two 1px dividers (Divider - Horizontal, Size XS, Color 300) */
        .cm__sources { display: flex; flex-direction: column; border-top: 1px solid var(--global-border-color-300, #808080); border-bottom: 1px solid var(--global-border-color-300, #808080); }
        .cm__actions { display: flex; align-items: center; width: fit-content; max-width: 100%; }
      `;
    }
  }

  if (!customElements.get('ads-message-avatar')) customElements.define('ads-message-avatar', AdsMessageAvatar);
  if (!customElements.get('ads-file-card')) customElements.define('ads-file-card', AdsFileCard);
  if (!customElements.get('ads-chat-message')) customElements.define('ads-chat-message', AdsChatMessage);
})();
