/**
 * ADS Format Settings — <ads-format-settings>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * Mirrors the Figma "Format Settings" (Gen AI › Collaborative Workspace): the lightweight text toolbar
 * that sits above a Canvas document. A Heading selector, the utility actions (Bold, Italic, List,
 * Hyperlink) and a Suggest edits toggle, separated by 1px dividers, on a 1px-bordered bar.
 *
 * The toolbar only reports what the user chose — it does not edit text. The page applies the formatting
 * (for example with document.execCommand or an editor library) when it hears the events.
 *
 * ATTRIBUTES
 * ──────────
 *   heading     {string}  — the label on the heading selector. Default: "Heading 1"
 *   headings    {string}  — comma-separated choices in the heading menu.
 *                           Default: "Heading 1,Heading 2,Heading 3,Paragraph"
 *   bold        {boolean} — Bold is on (the icon takes the Selected colour)
 *   italic      {boolean} — Italic is on
 *   list        {boolean} — List is on
 *   link        {boolean} — Hyperlink is on
 *   suggesting  {boolean} — Suggest edits mode is on (aria-pressed; icon swaps to its filled form)
 *   disabled    {boolean} — every control is inert (hub addition — Figma has no disabled state)
 *   label       {string}  — aria-label for the toolbar. Default: "Format settings"
 *
 * EVENTS  (bubble + composed)
 * ──────────────────────────
 *   ads-format-heading-change   detail: { value: string }
 *   ads-format-toggle           detail: { format: "bold"|"italic"|"list"|"link", active: boolean }  (cancelable)
 *     The toolbar flips the matching attribute after the event unless it is cancelled.
 *   ads-format-suggest-change   detail: { active: boolean }  (cancelable)
 *
 * KEYBOARD
 * ────────
 *   The bar is one tab stop (role="toolbar"). Left / Right arrows (and Home / End) move between the
 *   controls. Enter / Space activate. In the heading menu: Up / Down, Enter, Escape (<ads-dropdown>).
 *
 * STATES  (Figma Format Icons › State = Rested | Hover | Selected)
 * ───────────────────────────────────────────────────────────────
 *   Rested   — icon in --canvas-format-settings-icons-background-icon
 *   Hover    — icon in --canvas-format-settings-icons-background-hover, with the label tooltip
 *   Selected — same colour as Hover, filled icon where one exists; aria-pressed="true"
 *   Focus    — Focus Block ring
 *
 * THEME
 * ─────
 *   No theme code. Every colour is a --canvas-format-settings-* token that spec-tokens.css flips between
 *   its light and dark blocks, so the bar follows the nearest [data-theme].
 *
 * TOKENS  (cascade from spec-tokens.css into shadow DOM)
 * ──────────────────────────────────────────────────────
 *   --canvas-format-settings-background / -border-color / -border-width / -corners / -padding / -gap
 *   --canvas-format-settings-divider
 *   --canvas-format-settings-text-color-default
 *   --canvas-format-settings-icons-size / -background-icon / -background-hover / -background-selected
 *   --canvas-container-header-dropdown-item-hover-*   heading menu row hover (hub menu hover fill)
 *   --button-ghost-*-neutral-*       the Heading and Suggest edits buttons (Figma Button › Ghost › Neutral, SM)
 *   --button-general-*               their border width, corners and SM label size
 *   --focusblock-*                   keyboard focus ring
 *   --tooltip-*                      tooltip skin, owned by <ads-tooltip>
 *
 * DEPENDENCIES
 * ────────────
 *   ads-spec-tooltip.js, ads-spec-scrollbar.js and ads-spec-dropdown.js, loaded before this file.
 *
 * USAGE
 * ─────
 *   <ads-format-settings heading="Heading 2" bold></ads-format-settings>
 *
 *   bar.addEventListener('ads-format-toggle', e => {
 *     document.execCommand(e.detail.format === 'list' ? 'insertUnorderedList' : e.detail.format);
 *   });
 */

(function () {
  'use strict';

  if (customElements.get('ads-format-settings')) return;

  /* Material Symbols Sharp, 24px optical size, viewBox 0 -960 960 960. [outlined, filled] */
  const ICONS = {
    format_bold: ['M272-200v-560h221q65 0 120 40t55 111q0 51-23 78.5T602-491q25 11 55.5 41t30.5 90q0 89-65 124.5T501-200H272Zm121-112h104q48 0 58.5-24.5T566-372q0-11-10.5-35.5T494-432H393v120Zm0-228h93q33 0 48-17t15-38q0-24-17-39t-44-15h-95v109Z', 'M272-200v-560h221q65 0 120 40t55 111q0 51-23 78.5T602-491q25 11 55.5 41t30.5 90q0 89-65 124.5T501-200H272Zm121-112h104q48 0 58.5-24.5T566-372q0-11-10.5-35.5T494-432H393v120Zm0-228h93q33 0 48-17t15-38q0-24-17-39t-44-15h-95v109Z'],
    format_italic: ['M200-200v-100h160l120-360H320v-100h400v100H580L460-300h140v100H200Z', 'M200-200v-100h160l120-360H320v-100h400v100H580L460-300h140v100H200Z'],
    format_list_bulleted: ['M360-200v-80h480v80H360Zm0-240v-80h480v80H360Zm0-240v-80h480v80H360ZM200-160q-33 0-56.5-23.5T120-240q0-33 23.5-56.5T200-320q33 0 56.5 23.5T280-240q0 33-23.5 56.5T200-160Zm0-240q-33 0-56.5-23.5T120-480q0-33 23.5-56.5T200-560q33 0 56.5 23.5T280-480q0 33-23.5 56.5T200-400Zm-56.5-263.5Q120-687 120-720t23.5-56.5Q167-800 200-800t56.5 23.5Q280-753 280-720t-23.5 56.5Q233-640 200-640t-56.5-23.5Z', 'M360-200v-80h480v80H360Zm0-240v-80h480v80H360Zm0-240v-80h480v80H360ZM200-160q-33 0-56.5-23.5T120-240q0-33 23.5-56.5T200-320q33 0 56.5 23.5T280-240q0 33-23.5 56.5T200-160Zm0-240q-33 0-56.5-23.5T120-480q0-33 23.5-56.5T200-560q33 0 56.5 23.5T280-480q0 33-23.5 56.5T200-400Zm-56.5-263.5Q120-687 120-720t23.5-56.5Q167-800 200-800t56.5 23.5Q280-753 280-720t-23.5 56.5Q233-640 200-640t-56.5-23.5Z'],
    link: ['M440-280H280q-83 0-141.5-58.5T80-480q0-83 58.5-141.5T280-680h160v80H280q-50 0-85 35t-35 85q0 50 35 85t85 35h160v80ZM320-440v-80h320v80H320Zm200 160v-80h160q50 0 85-35t35-85q0-50-35-85t-85-35H520v-80h160q83 0 141.5 58.5T880-480q0 83-58.5 141.5T680-280H520Z', 'M440-280H280q-83 0-141.5-58.5T80-480q0-83 58.5-141.5T280-680h160v80H280q-50 0-85 35t-35 85q0 50 35 85t85 35h160v80ZM320-440v-80h320v80H320Zm200 160v-80h160q50 0 85-35t35-85q0-50-35-85t-85-35H520v-80h160q83 0 141.5 58.5T880-480q0 83-58.5 141.5T680-280H520Z'],
    edit_note: ['M160-400v-80h280v80H160Zm0-160v-80h440v80H160Zm0-160v-80h440v80H160Zm360 560v-123l263-262 123 122-263 263H520Zm300-263-37-37 37 37ZM580-220h38l121-122-18-19-19-18-122 121v38Zm141-141-19-18 37 37-18-19Z', 'M160-400v-80h280v80H160Zm0-160v-80h440v80H160Zm0-160v-80h440v80H160Zm360 560v-123l263-262 123 122-263 263H520Zm263-224 37-39-37-37-38 38 38 38Z'],
    arrow_drop_down: ['M480-360 280-560h400L480-360Z', 'M480-360 280-560h400L480-360Z'],
  };

  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const glyph = (name, size, filled, cls) => {
    const d = ICONS[name];
    if (!d) return '';
    return `<svg class="${cls || ''}" width="${size}" height="${size}" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true"><path d="${d[filled ? 1 : 0]}"/></svg>`;
  };
  const glyphPair = (name, size) =>
    glyph(name, size, false, 'ico ico--rest') + glyph(name, size, true, 'ico ico--fill');

  /* The four utility actions, in Figma order. */
  const FORMATS = [
    { key: 'bold',   icon: 'format_bold',          text: 'Bold' },
    { key: 'italic', icon: 'format_italic',        text: 'Italic' },
    { key: 'list',   icon: 'format_list_bulleted', text: 'List' },
    { key: 'link',   icon: 'link',                 text: 'Hyperlink' },
  ];

  class AdsFormatSettings extends HTMLElement {
    static get observedAttributes() {
      return ['heading', 'headings', 'bold', 'italic', 'list', 'link', 'suggesting', 'disabled', 'label'];
    }

    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
      this._onKey = this._onKey.bind(this);
    }

    connectedCallback() { this._render(); }

    attributeChangedCallback(name, oldVal, newVal) {
      if (!this.isConnected || oldVal === newVal) return;
      if (name === 'heading') { this._syncHeading(); return; }
      if (name === 'bold' || name === 'italic' || name === 'list' || name === 'link' || name === 'suggesting') { this._syncPressed(); return; }
      if (name === 'disabled') { this._syncDisabled(); return; }
      this._render();
    }

    get heading()    { return this.getAttribute('heading') || 'Heading 1'; }
    set heading(v)   { this.setAttribute('heading', v); }
    get headings()   {
      const raw = this.getAttribute('headings');
      const list = (raw == null ? 'Heading 1,Heading 2,Heading 3,Paragraph' : raw).split(',').map((s) => s.trim()).filter(Boolean);
      return list.length ? list : ['Heading 1'];
    }
    get disabled()   { return this.hasAttribute('disabled'); }
    set disabled(v)  { this.toggleAttribute('disabled', !!v); }
    get suggesting() { return this.hasAttribute('suggesting'); }
    set suggesting(v){ this.toggleAttribute('suggesting', !!v); }

    /* ── Render ───────────────────────────────────────────────────────────── */

    _render() {
      const label = this.getAttribute('label') || 'Format settings';
      const items = this.headings.map((h) =>
        `<div class="fs__item" data-dropdown-item role="option" tabindex="-1" data-value="${esc(h)}">${esc(h)}</div>`).join('');
      const fmts = FORMATS.map((f) => `
        <ads-tooltip class="fs__tip" placement="top" tooltip-text="${f.text}">
          <button slot="anchor" class="fs__icon" type="button" data-fs-item data-format="${f.key}"
                  aria-label="${f.text}" aria-pressed="false">${glyphPair(f.icon, 20)}</button>
        </ads-tooltip>`).join('');

      this.shadowRoot.innerHTML = `
        <style>${this._css()}</style>
        <div class="fs" role="toolbar" aria-label="${esc(label)}">
          <div class="fs__group">
            <ads-dropdown class="fs__dd" size="sm" width="160">
              <button slot="trigger" class="fs__btn fs__heading" type="button" data-fs-item aria-label="Heading style">
                <span class="fs__btn-label"></span>${glyph('arrow_drop_down', 20, false, 'fs__chev')}
              </button>
              ${items}
            </ads-dropdown>
          </div>
          <span class="fs__divider" aria-hidden="true"></span>
          <div class="fs__group fs__formats">${fmts}</div>
          <span class="fs__divider" aria-hidden="true"></span>
          <div class="fs__group">
            <button class="fs__btn fs__suggest" type="button" data-fs-item aria-pressed="false">
              <span class="fs__btn-label">Suggest edits</span>${glyphPair('edit_note', 20)}
            </button>
          </div>
        </div>`;

      const root = this.shadowRoot;
      root.querySelector('.fs').addEventListener('keydown', this._onKey);
      root.querySelector('.fs__dd').addEventListener('ads-select', (e) => {
        e.stopPropagation();
        const value = e.detail.value;
        this.setAttribute('heading', value);
        this._emit('ads-format-heading-change', { value });
      });
      root.querySelectorAll('.fs__icon').forEach((b) => b.addEventListener('click', () => {
        const key = b.dataset.format;
        const next = !this.hasAttribute(key);
        if (this._emit('ads-format-toggle', { format: key, active: next }, true)) this.toggleAttribute(key, next);
      }));
      root.querySelector('.fs__suggest').addEventListener('click', () => {
        const next = !this.suggesting;
        if (this._emit('ads-format-suggest-change', { active: next }, true)) this.toggleAttribute('suggesting', next);
      });
      this._syncHeading(); this._syncPressed(); this._syncDisabled();
      this._items().forEach((el, i) => el.setAttribute('tabindex', i === 0 ? '0' : '-1'));
    }

    _syncHeading() {
      const l = this.shadowRoot.querySelector('.fs__heading .fs__btn-label');
      if (l) l.textContent = this.heading;
      this.shadowRoot.querySelectorAll('.fs__item').forEach((i) => {
        i.setAttribute('aria-selected', i.dataset.value === this.heading ? 'true' : 'false');
      });
    }

    _syncPressed() {
      this.shadowRoot.querySelectorAll('.fs__icon').forEach((b) => {
        b.setAttribute('aria-pressed', this.hasAttribute(b.dataset.format) ? 'true' : 'false');
      });
      const s = this.shadowRoot.querySelector('.fs__suggest');
      if (s) s.setAttribute('aria-pressed', this.suggesting ? 'true' : 'false');
    }

    _syncDisabled() {
      const off = this.disabled;
      this.shadowRoot.querySelectorAll('[data-fs-item]').forEach((b) => { b.disabled = off; });
      const tb = this.shadowRoot.querySelector('.fs');
      if (tb) tb.setAttribute('aria-disabled', off ? 'true' : 'false');
    }

    _items() { return Array.from(this.shadowRoot.querySelectorAll('[data-fs-item]')); }

    _onKey(e) {
      if (e.target.closest && e.target.closest('.fs__item')) return;   // the open heading menu owns its own keys
      const k = e.key;
      if (k !== 'ArrowRight' && k !== 'ArrowLeft' && k !== 'Home' && k !== 'End') return;
      const items = this._items().filter((b) => !b.disabled);
      const i = items.indexOf(this.shadowRoot.activeElement);
      if (i < 0) return;
      e.preventDefault();
      const n = k === 'Home' ? 0 : k === 'End' ? items.length - 1
        : (i + (k === 'ArrowRight' ? 1 : -1) + items.length) % items.length;
      items.forEach((b, j) => b.setAttribute('tabindex', j === n ? '0' : '-1'));
      items[n].focus();
    }

    _emit(name, detail, cancelable) {
      return this.dispatchEvent(new CustomEvent(name, { bubbles: true, composed: true, cancelable: !!cancelable, detail }));
    }

    /* ── CSS ──────────────────────────────────────────────────────────────── */

    _css() {
      return `
        :host { display: block; min-width: 0; box-sizing: border-box; container-type: inline-size; }
        :host([hidden]) { display: none; }
        * { box-sizing: border-box; }

        /* Figma Canvas/Format Settings: padding 8, 1px border top and bottom, content centred, gap 24. */
        .fs {
          display: flex; align-items: center; justify-content: center;
          gap: var(--canvas-format-settings-gap, 24px);
          width: 100%; min-width: 0;
          padding: var(--canvas-format-settings-padding, 8px);
          background: var(--canvas-format-settings-background, #F1F1EF);
          border-style: solid;
          border-color: var(--canvas-format-settings-border-color, transparent);
          border-width: var(--canvas-format-settings-border-width, 1px) 0;
          border-radius: var(--canvas-format-settings-corners, 0);
          color: var(--canvas-format-settings-text-color-default, #000);
          font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
          flex-wrap: wrap;
        }
        .fs__group { display: flex; align-items: center; gap: var(--canvas-format-settings-gap, 24px); }
        .fs__divider {
          flex-shrink: 0; width: 0; height: 24px;
          border-left: var(--canvas-format-settings-border-width, 1px) solid var(--canvas-format-settings-divider, #808080);
        }

        /* Ghost / Neutral / SM buttons (Heading, Suggest edits) — 32 tall, 12px side padding, 2px border. */
        .fs__btn {
          display: inline-flex; align-items: center; justify-content: center;
          gap: var(--global-gap-2xs, 4px);
          height: 32px; min-width: 40px;
          padding: 8px 12px;
          border: var(--button-general-border-width, 2px) solid var(--button-ghost-border-neutral-rested, transparent);
          border-radius: var(--button-general-corners, 0);
          background: var(--button-ghost-background-neutral-rested, transparent);
          color: var(--canvas-format-settings-text-color-default, #000);
          font: inherit;
          font-size: var(--button-general-text-sm-size, 14px);
          line-height: var(--button-general-text-sm-size, 14px);
          letter-spacing: var(--button-general-text-letter-spacing, -0.16px);
          white-space: nowrap; cursor: pointer;
          transition: background var(--duration-fast, 100ms) var(--easing-standard, ease);
        }
        .fs__btn:hover:not(:disabled) { background: var(--button-ghost-background-neutral-hover, #CFCFCF); border-color: var(--button-ghost-border-neutral-hover, transparent); }
        .fs__btn[aria-pressed="true"] { background: var(--button-ghost-background-neutral-selected, #CFCFCF); border-color: var(--button-ghost-border-neutral-selected, transparent); }
        .fs__btn svg { flex-shrink: 0; }
        .fs__chev { color: var(--canvas-format-settings-icons-background-icon, currentColor); }

        /* Format icons — 20px, colour only: rested, hover, selected. The Selected state also draws the filled glyph. */
        .fs__icon {
          display: inline-flex; align-items: center; justify-content: center;
          width: var(--canvas-format-settings-icons-size, 20px); height: var(--canvas-format-settings-icons-size, 20px);
          padding: 0; border: 0; background: none; cursor: pointer;
          color: var(--canvas-format-settings-icons-background-icon, #000);
        }
        .fs__icon .ico--fill, .fs__suggest .ico--fill { display: none; }
        .fs__icon:hover:not(:disabled) { color: var(--canvas-format-settings-icons-background-hover, #7500C0); }
        .fs__icon[aria-pressed="true"] { color: var(--canvas-format-settings-icons-background-selected, #7500C0); }
        .fs__icon[aria-pressed="true"] .ico--rest, .fs__suggest[aria-pressed="true"] .ico--rest { display: none; }
        .fs__icon[aria-pressed="true"] .ico--fill, .fs__suggest[aria-pressed="true"] .ico--fill { display: block; }
        .fs__suggest:hover:not(:disabled) svg, .fs__suggest[aria-pressed="true"] svg { color: var(--canvas-format-settings-icons-background-hover, #7500C0); }

        /* Focus Block — the layered ring the other Gen AI controls use. */
        .fs__btn:focus-visible, .fs__icon:focus-visible {
          outline: none;
          box-shadow:
            var(--focusblock-glow, 0 0 1px 2px rgba(161, 0, 255, 0.25)),
            0 0 0 var(--focusblock-outline-inner-border, 2px) var(--focusblock-outline-inner-color, #FFFFFF),
            0 0 0 var(--focusblock-outline-outer-spread, 4px) var(--focusblock-outline-outer-color-brand, #A100FF);
        }
        .fs__btn:disabled, .fs__icon:disabled { opacity: 0.4; cursor: not-allowed; }

        /* Heading menu rows — compact (<ads-dropdown size="sm">); the hub hover fill, white text on the dark fill. */
        .fs__dd { display: inline-block; }
        .fs__item {
          display: flex; align-items: center; min-height: 32px; padding: 4px 16px; cursor: pointer;
          font-size: var(--typeramp-body-sm-font-size, 14px); line-height: var(--typeramp-body-sm-line-height, 22px);
          color: var(--global-text-body-color-primary);
          background: var(--utilitydropdown-container-background-rested, transparent);
        }
        .fs__item[aria-selected="true"] { font-weight: var(--font-weight-semibold, 600); }
        .fs__item:hover, .fs__item:focus-visible {
          background: var(--canvas-container-header-dropdown-item-hover-background, #E6DCFF);
          color: var(--canvas-container-header-dropdown-item-hover-text-color, #000); outline: none;
        }
        @container (max-width: 560px) { .fs, .fs__group { gap: 12px; } }
        @media (max-width: 768px) { .fs__dd { width: 160px; } .fs__dd .fs__heading { width: 100%; } }

        @media (prefers-reduced-motion: reduce) { .fs__btn { transition: none; } }
      `;
    }
  }

  customElements.define('ads-format-settings', AdsFormatSettings);
})();
