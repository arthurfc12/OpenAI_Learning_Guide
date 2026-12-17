/**
 * ADS Canvas (Collaborative Workspace) — <ads-canvas>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * Mirrors the Figma "Canvas" (Gen AI › Collaborative Workspace): the main UI container where the user
 * and the AI work on a structured output — a document, report, dashboard or case study — beside the
 * chat. It owns the header (output name, an optional Preview / Reasoning toggle, the icon actions),
 * an optional Format Settings bar, the scrolling content area, the ⋮ menu and an optional resize
 * handle. The content itself is slotted, so one Canvas holds a text document, a form, a dashboard or a
 * reasoning summary.
 *
 * ATTRIBUTES
 * ──────────
 *   output-name           {string}  — the title in the header. Truncates at 220px with an ellipsis.
 *                                     Default: "Output name"
 *   actions               {string}  — space-separated header icon actions, in the order drawn:
 *                                     previous next download menu custom close
 *                                     Default: "previous next menu close"  (Figma shows Download and
 *                                     the custom icon hidden)
 *   preview-toggle        {boolean} — show the Preview / Reasoning toggle (Figma "Preview Toggle")
 *   mode                  {string}  — "preview" | "reasoning". Which toggle option is on, and so which
 *                                     slot shows. Default: "preview"
 *   preview-label / reasoning-label  {string}  — toggle text. Default: "Preview" / "Reasoning"
 *   show-format-settings  {boolean} — show the Format Settings bar under the header (Figma
 *                                     "Show Format Settings")
 *   menu-open             {boolean} — the ⋮ menu is open (Figma "Show Menu"). Also a specimen switch:
 *                                     the menu stays open while it is set.
 *   menu-items            {string}  — space-separated items in the ⋮ menu, in the order drawn:
 *                                     expand format-settings download share
 *                                     Default: all four. A hub addition: a view has no document to format.
 *   show-scrollbar        {string}  — "auto" (default) | "hidden". Figma "Show Scrollbar" is a Boolean
 *                                     that is always on; "hidden" is a hub addition for embedded use.
 *   layout                {string}  — "split" (default: the 800 × 832 card beside a chat) | "full"
 *                                     (fills its container, with no maximum size) | "embedded" (no shadow,
 *                                     1px border).
 *                                     From the Figma Canvas MD instructions.
 *   state                 {string}  — "default" | "editing" | "loading" | "empty". From the Figma Canvas
 *                                     MD instructions; Figma draws only the default. While "editing" each
 *                                     top-level child of the default slot gets contenteditable (add
 *                                     contenteditable="false" to one that must stay read-only).
 *   resizable             {boolean} — show the edge Handle (Figma Handle, hidden by default) so the
 *                                     canvas width can be dragged between 560 and 1040.
 *   expanded              {boolean} — the Expand menu item is on: the canvas fills its container.
 *   custom-action-label   {string}  — accessible name of the custom header action. Default: "More"
 *   label                 {string}  — aria-label of the region. Defaults to the output name.
 *
 * SLOTS
 * ─────
 *   header-actions  Extra controls in the header, between the title (or toggle) and the icon actions —
 *                   for example an "Edit" button. A hub addition. They sit beside the icons, after the toggle.
 *   (default)       Canvas Content — the Preview. Use the preferred instances: a text document, form,
 *                   data visualisation. Any block content works.
 *   reasoning       The Reasoning view (for example a Reasoning Summary of <ads-agent-reasoning-card>s),
 *                   shown when mode="reasoning".
 *   empty           Shown when state="empty". Defaults to "Nothing here yet."
 *   custom-action   The icon (a 24px <svg>) of the custom header action.
 *
 * EVENTS  (bubble + composed)
 * ──────────────────────────
 *   ads-canvas-action        detail: { action }  — previous | next | download | menu | custom
 *   ads-canvas-close         the close icon was activated (the page removes or hides the canvas)
 *   ads-canvas-mode-change   detail: { mode }
 *   ads-canvas-menu-select   detail: { value: "expand"|"format-settings"|"download"|"share" } (cancelable)
 *   ads-canvas-expand-change detail: { expanded }
 *   ads-canvas-resize        detail: { width }   — while the Handle is dragged or keyed
 *   ads-canvas-format        detail: { command, value? } (cancelable) — in state="editing", before the
 *                            toolbar choice is applied to the selection with document.execCommand
 *
 * METHODS
 * ───────
 *   openMenu() · closeMenu() · toggleMenu()
 *
 * KEYBOARD
 * ────────
 *   The header icons are plain buttons in tab order. The menu is <ads-dropdown>: Up / Down, Enter, Escape.
 *   The Handle takes Left / Right (8px) — see <ads-resize-handle>.
 *
 * STATES  (Figma _Base/Icon Link › State = Rested | Hover | Selected | Focus)
 * ───────────────────────────────────────────────────────────────────────────
 *   Rested  — 24px icon in --canvas-container-nav-icons-color-default
 *   Hover   — a 2px accent underline along the bottom edge (--canvas-container-nav-icons-accent-color)
 *   Selected — the underline stays (the ⋮ button while its menu is open)
 *   Focus   — underline plus the Focus Block ring
 *
 * THEME
 * ─────
 *   No theme code. Every colour is a --canvas-* token that spec-tokens.css flips between its light and
 *   dark blocks, so the canvas follows the nearest [data-theme].
 *
 * TOKENS  (cascade from spec-tokens.css into shadow DOM)
 * ──────────────────────────────────────────────────────
 *   --canvas-container-general-*        background, corners, min / max width and height
 *   --canvas-container-padding-*        24 / 24 / 40 / 24
 *   --canvas-container-gap-sm / -xl     header gap (16), header → content (40)
 *   --canvas-container-text-standard    title colour · --canvas-container-headline-max-width
 *   --canvas-container-nav-icons-*      the header icon links
 *   --canvas-container-toggle-*         the Preview / Reasoning toggle
 *   --canvas-container-header-dropdown-*  the ⋮ menu
 *   --canvas-container-handle-*         edge handle (Figma Canvas/Container/Handle; the hub composes
 *                                       <ads-resize-handle>, which keeps its own skin)
 *   --global-shadows-md-*               elevation
 *   --focusblock-*                      keyboard focus ring
 *
 * DEPENDENCIES
 * ────────────
 *   ads-spec-tooltip.js, ads-spec-scrollbar.js, ads-spec-dropdown.js, ads-spec-resize-handle.js,
 *   ads-spec-skeleton.js and ads-spec-format-settings.js, loaded before this file.
 *
 * USAGE
 * ─────
 *   <ads-canvas output-name="Executive Overview" show-format-settings>
 *     <article> … document, form or dashboard … </article>
 *   </ads-canvas>
 */

(function () {
  'use strict';

  if (customElements.get('ads-canvas')) return;

  /* Material Symbols Sharp, 24px optical size, viewBox 0 -960 960 960. [outlined, filled] */
  const ICONS = {
    undo: ['M280-200v-80h284q63 0 109.5-40T720-420q0-60-46.5-100T564-560H312l104 104-56 56-200-200 200-200 56 56-104 104h252q97 0 166.5 63T800-420q0 94-69.5 157T564-200H280Z', 'M280-200v-80h284q63 0 109.5-40T720-420q0-60-46.5-100T564-560H312l104 104-56 56-200-200 200-200 56 56-104 104h252q97 0 166.5 63T800-420q0 94-69.5 157T564-200H280Z'],
    redo: ['M396-200q-97 0-166.5-63T160-420q0-94 69.5-157T396-640h252L544-744l56-56 200 200-200 200-56-56 104-104H396q-63 0-109.5 40T240-420q0 60 46.5 100T396-280h284v80H396Z', 'M396-200q-97 0-166.5-63T160-420q0-94 69.5-157T396-640h252L544-744l56-56 200 200-200 200-56-56 104-104H396q-63 0-109.5 40T240-420q0 60 46.5 100T396-280h284v80H396Z'],
    download: ['M480-320 280-520l56-58 104 104v-326h80v326l104-104 56 58-200 200ZM160-160v-200h80v120h480v-120h80v200H160Z', 'M480-320 280-520l56-58 104 104v-326h80v326l104-104 56 58-200 200ZM160-160v-200h80v120h480v-120h80v200H160Z'],
    more_vert: ['M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320q33 0 56.5 23.5T560-240q0 33-23.5 56.5T480-160Zm0-240q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm0-240q-33 0-56.5-23.5T400-720q0-33 23.5-56.5T480-800q33 0 56.5 23.5T560-720q0 33-23.5 56.5T480-640Z', 'M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320q33 0 56.5 23.5T560-240q0 33-23.5 56.5T480-160Zm0-240q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm0-240q-33 0-56.5-23.5T400-720q0-33 23.5-56.5T480-800q33 0 56.5 23.5T560-720q0 33-23.5 56.5T480-640Z'],
    close: ['m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z', 'm256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z'],
    expand_content: ['M200-200v-240h80v160h160v80H200Zm480-320v-160H520v-80h240v240h-80Z', 'M200-200v-240h80v160h160v80H200Zm480-320v-160H520v-80h240v240h-80Z'],
    close_fullscreen: ['m136-80-56-56 264-264H160v-80h320v320h-80v-184L136-80Zm344-400v-320h80v184l264-264 56 56-264 264h184v80H480Z', 'm136-80-56-56 264-264H160v-80h320v320h-80v-184L136-80Zm344-400v-320h80v184l264-264 56 56-264 264h184v80H480Z'],
    text_format: ['M200-200v-80h560v80H200Zm76-160 164-440h80l164 440h-76l-38-112H392l-40 112h-76Zm138-176h132l-64-182h-4l-64 182Z', 'M200-200v-80h560v80H200Zm76-160 164-440h80l164 440h-76l-38-112H392l-40 112h-76Zm138-176h132l-64-182h-4l-64 182Z'],
    share: ['M680-80q-50 0-85-35t-35-85q0-6 3-28L282-392q-16 15-37 23.5t-45 8.5q-50 0-85-35t-35-85q0-50 35-85t85-35q24 0 45 8.5t37 23.5l281-164q-2-7-2.5-13.5T560-760q0-50 35-85t85-35q50 0 85 35t35 85q0 50-35 85t-85 35q-24 0-45-8.5T598-672L317-508q2 7 2.5 13.5t.5 14.5q0 8-.5 14.5T317-452l281 164q16-15 37-23.5t45-8.5q50 0 85 35t35 85q0 50-35 85t-85 35Zm0-80q17 0 28.5-11.5T720-200q0-17-11.5-28.5T680-240q-17 0-28.5 11.5T640-200q0 17 11.5 28.5T680-160ZM200-440q17 0 28.5-11.5T240-480q0-17-11.5-28.5T200-520q-17 0-28.5 11.5T160-480q0 17 11.5 28.5T200-440Zm508.5-291.5Q720-743 720-760t-11.5-28.5Q697-800 680-800t-28.5 11.5Q640-777 640-760t11.5 28.5Q663-720 680-720t28.5-11.5ZM680-200ZM200-480Zm480-280Z', 'M680-80q-50 0-85-35t-35-85q0-6 3-28L282-392q-16 15-37 23.5t-45 8.5q-50 0-85-35t-35-85q0-50 35-85t85-35q24 0 45 8.5t37 23.5l281-164q-2-7-2.5-13.5T560-760q0-50 35-85t85-35q50 0 85 35t35 85q0 50-35 85t-85 35q-24 0-45-8.5T598-672L317-508q2 7 2.5 13.5t.5 14.5q0 8-.5 14.5T317-452l281 164q16-15 37-23.5t45-8.5q50 0 85 35t35 85q0 50-35 85t-85 35Z'],
  };

  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const glyph = (name, size, cls) => {
    const d = ICONS[name];
    return d ? `<svg class="${cls || ''}" width="${size}" height="${size}" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true"><path d="${d[0]}"/></svg>` : '';
  };

  /* Header icon actions, in Figma order. */
  const ACTIONS = {
    previous: { icon: 'undo',          label: 'Previous version' },
    next:     { icon: 'redo',          label: 'Next version' },
    download: { icon: 'download',      label: 'Download' },
    menu:     { icon: 'more_vert',     label: 'More options' },
    custom:   { icon: null,            label: 'More' },
    close:    { icon: 'close',         label: 'Close' },
  };

  /* The ⋮ menu, in Figma order. */
  const MENU = [
    { value: 'expand',          icon: 'expand_content', label: 'Expand' },
    { value: 'format-settings', icon: 'text_format',    label: 'Format Settings' },
    { value: 'download',        icon: 'download',       label: 'Download' },
    { value: 'share',           icon: 'share',          label: 'Share' },
  ];

  class AdsCanvas extends HTMLElement {
    static get observedAttributes() {
      return ['output-name', 'actions', 'preview-toggle', 'mode', 'preview-label', 'reasoning-label',
        'show-format-settings', 'menu-open', 'menu-items', 'show-scrollbar', 'layout', 'state', 'resizable', 'expanded',
        'custom-action-label', 'label'];
    }

    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
      this._startW = null;
      this._menuWasOpen = false;
    }

    connectedCallback() { this._render(); }

    attributeChangedCallback(name, oldVal, newVal) {
      if (!this.isConnected || oldVal === newVal) return;
      if (name === 'menu-open') { this._syncMenuAttr(); return; }
      if (name === 'expanded') { this._syncMenuLabels(); return; }
      if (name === 'mode') { this._syncMode(); return; }
      this._render();
    }

    get outputName() { return this.getAttribute('output-name') || 'Output name'; }
    get mode()       { return this.getAttribute('mode') === 'reasoning' ? 'reasoning' : 'preview'; }
    set mode(v)      { this.setAttribute('mode', v === 'reasoning' ? 'reasoning' : 'preview'); }
    get state()      { const s = this.getAttribute('state'); return ['editing', 'loading', 'empty'].includes(s) ? s : 'default'; }
    get expanded()   { return this.hasAttribute('expanded'); }
    set expanded(v)  { this.toggleAttribute('expanded', !!v); }
    get actions() {
      const raw = (this.getAttribute('actions') == null ? 'previous next menu close' : this.getAttribute('actions'));
      return raw.split(/\s+/).filter((a) => ACTIONS[a]);
    }
    get formatSettings() { return this.shadowRoot.querySelector('ads-format-settings'); }

    /* ── Public API ───────────────────────────────────────────────────────── */

    openMenu()   { this._menu() && this._menu().show(); }
    closeMenu()  { if (this.hasAttribute('menu-open')) return; this._menu() && this._menu().hide(); }
    toggleMenu() { this._menuOpen() ? this.closeMenu() : this.openMenu(); }

    _menu()     { return this.shadowRoot.querySelector('.cv__menu'); }
    _menuOpen() { const m = this._menu(); return !!(m && m._visible); }

    /* ── Render ───────────────────────────────────────────────────────────── */

    _render() {
      const name   = this.outputName;
      const acts   = this.actions;
      const state  = this.state;
      const showFS = this.hasAttribute('show-format-settings') || state === 'editing';
      const toggle = this.hasAttribute('preview-toggle');
      const pLabel = this.getAttribute('preview-label') || 'Preview';
      const rLabel = this.getAttribute('reasoning-label') || 'Reasoning';

      const nav = acts.map((a) => {
        const def = ACTIONS[a];
        const label = a === 'custom' ? (this.getAttribute('custom-action-label') || def.label) : def.label;
        const inner = a === 'custom' ? '<slot name="custom-action"></slot>' : glyph(def.icon, 24);
        const extra = a === 'menu' ? ' aria-haspopup="menu" aria-expanded="false"' : '';
        return `<ads-tooltip class="cv__tip" placement="bottom" tooltip-text="${esc(label)}">
          <button slot="anchor" class="cv__nav-btn" type="button" data-action="${a}" aria-label="${esc(label)}"${extra}>${inner}<span class="cv__accent" aria-hidden="true"></span></button>
        </ads-tooltip>`;
      }).join('');

      const wanted = (this.getAttribute('menu-items') == null ? MENU.map((m) => m.value).join(' ') : this.getAttribute('menu-items')).split(/\s+/);
      const menu = MENU.filter((m) => wanted.includes(m.value)).map((m) => `
        <div class="cv__item" data-dropdown-item role="menuitem" tabindex="-1" data-value="${m.value}">
          ${glyph(m.icon, 20, 'cv__item-ico')}<span class="cv__item-label">${m.label}</span>
        </div>`).join('');

      const body = state === 'loading'
        ? `<div class="cv__loading" aria-busy="true"><ads-skeleton variant="heading" width="40%"></ads-skeleton><ads-skeleton variant="text" lines="4"></ads-skeleton><ads-skeleton variant="rect" width="100%" height="160px"></ads-skeleton><ads-skeleton variant="text" lines="3"></ads-skeleton></div>`
        : state === 'empty'
          ? `<div class="cv__empty"><slot name="empty">Nothing here yet.</slot></div>`
          : `<div class="cv__doc" ${state === 'editing' ? 'role="group" aria-label="Document, editable"' : ''}>
               <slot class="cv__slot-preview"></slot><slot name="reasoning" class="cv__slot-reasoning"></slot>
             </div>`;

      this.shadowRoot.innerHTML = `
        <style>${this._css()}</style>
        <section class="cv" role="region" aria-label="${esc(this.getAttribute('label') || name)}" data-state="${state}">
          <header class="cv__header">
            <div class="cv__bar">
              <div class="cv__title"><span class="cv__name" title="${esc(name)}">${esc(name)}</span></div>
              ${toggle ? `<div class="cv__toggle" role="group" aria-label="View">
                <button class="cv__tg" type="button" data-mode="preview" aria-pressed="false">${esc(pLabel)}</button>
                <button class="cv__tg" type="button" data-mode="reasoning" aria-pressed="false">${esc(rLabel)}</button>
              </div>` : ''}
              <div class="cv__end">
                <div class="cv__actions" hidden><slot name="header-actions"></slot></div>
                <div class="cv__nav">${nav}</div>
              </div>
            </div>
            ${showFS ? '<ads-format-settings class="cv__fs"></ads-format-settings>' : ''}
          </header>
          <div class="cv__content">
            ${this.getAttribute('show-scrollbar') === 'hidden'
              ? `<div class="cv__plain">${body}</div>`
              : `<ads-scrollbar class="cv__scroll" variant="neutral" size="md">${body}</ads-scrollbar>`}
          </div>
          <ads-dropdown class="cv__menu" width="240">
            ${menu}
          </ads-dropdown>
          ${this.hasAttribute('resizable') ? '<ads-resize-handle class="cv__handle" aria-label="Resize canvas"></ads-resize-handle>' : ''}
        </section>`;

      this._wire();
      this._syncEditing();
      this._syncMode();
      this._syncMenuLabels();
      if (this.hasAttribute('menu-open')) this._syncMenuAttr();
    }

    _wire() {
      const root = this.shadowRoot;

      root.querySelectorAll('.cv__nav-btn').forEach((b) => {
        b.addEventListener('pointerdown', () => { this._menuWasOpen = this._menuOpen(); });
        b.addEventListener('click', () => {
          const a = b.dataset.action;
          if (a === 'menu') {
            if (this._menuWasOpen) { this._menuWasOpen = false; return; }   // the click that closed it must not reopen it
            this.toggleMenu();
          }
          if (a === 'close') { this._emit('ads-canvas-close', {}); return; }
          this._emit('ads-canvas-action', { action: a });
        });
      });

      root.querySelectorAll('.cv__tg').forEach((b) => b.addEventListener('click', () => {
        if (this.mode === b.dataset.mode) return;
        this.mode = b.dataset.mode;
        this._emit('ads-canvas-mode-change', { mode: this.mode });
      }));

      const docSlot = root.querySelector('.cv__slot-preview');
      if (docSlot) docSlot.addEventListener('slotchange', () => this._syncEditing());
      const hdrSlot = root.querySelector('slot[name="header-actions"]');
      hdrSlot.addEventListener('slotchange', () => { hdrSlot.parentElement.hidden = !hdrSlot.assignedElements().length; });
      hdrSlot.parentElement.hidden = !hdrSlot.assignedElements().length;

      const menu = this._menu();
      menu.addEventListener('ads-open', (e) => { if (e.target === menu) { e.stopPropagation(); this._menuState(true); } });
      menu.addEventListener('ads-close', (e) => { if (e.target === menu) { e.stopPropagation(); this._menuState(false); } });
      menu.addEventListener('ads-select', (e) => {
        if (e.target !== menu) return;
        e.stopPropagation();
        this._onMenuSelect(e.detail.value);
      });

      const handle = root.querySelector('.cv__handle');
      if (handle) {
        handle.addEventListener('ads-resize-move', (e) => {
          if (this._startW == null) this._startW = this.offsetWidth;
          const cs = getComputedStyle(this);
          const min = parseFloat(cs.minWidth) || 0;
          const max = cs.maxWidth === 'none' ? Infinity : (parseFloat(cs.maxWidth) || 1040);
          const w = Math.round(Math.max(min, Math.min(max, this._startW - e.detail.delta)));   // the handle is on the left edge: dragging left widens
          this.style.width = w + 'px';
          this._emit('ads-canvas-resize', { width: w });
        });
        handle.addEventListener('ads-resize-end', () => { this._startW = null; });
        handle.addEventListener('ads-resize-reset', () => { this.style.removeProperty('width'); this._startW = null; this._emit('ads-canvas-resize', { width: this.offsetWidth }); });
      }

      const fs = this.formatSettings;
      if (fs) {
        fs.addEventListener('ads-format-toggle', (e) => this._format(e, e.detail.format === 'bold' ? 'bold' : e.detail.format === 'italic' ? 'italic' : e.detail.format === 'list' ? 'insertUnorderedList' : 'createLink'));
        fs.addEventListener('ads-format-heading-change', (e) => {
          const map = { 'Heading 1': 'h1', 'Heading 2': 'h2', 'Heading 3': 'h3', 'Paragraph': 'p' };
          this._format(e, 'formatBlock', map[e.detail.value] || 'p');
        });
      }
    }

    /* Editing: the slotted content is the document, so each top-level child becomes the editing host (document.execCommand
       only acts on a host in the same tree as the selection; a contenteditable in the shadow root would not reach slotted text).
       Elements the page marked contenteditable="false" (a meta line) stay read-only. */
    _syncEditing() {
      const on = this.state === 'editing';
      Array.from(this.children).forEach((el) => {
        if (el.getAttribute('slot')) return;
        if (on) {
          if (!el.hasAttribute('contenteditable')) { el.setAttribute('contenteditable', 'true'); el.setAttribute('data-cv-editable', ''); }
        } else if (el.hasAttribute('data-cv-editable')) {
          el.removeAttribute('contenteditable'); el.removeAttribute('data-cv-editable');
        }
      });
    }

    /* Editing: apply the toolbar choice to the user's selection. The page can cancel ads-canvas-format and edit itself. */
    _format(e, command, value) {
      if (this.state !== 'editing' || e.defaultPrevented) return;
      if (command === 'createLink') {
        if (e.detail.active) { value = this._askLink(); if (!value) { e.preventDefault(); return; } } else { command = 'unlink'; }
      }
      if (!this._emit('ads-canvas-format', { command, value }, true)) return;
      try { document.execCommand(command, false, value); } catch (_) { /* unsupported in this browser */ }
    }
    _askLink() { return (typeof window.prompt === 'function') ? window.prompt('Link address', 'https://') : null; }

    _onMenuSelect(value) {
      if (!this._emit('ads-canvas-menu-select', { value }, true)) return;
      if (value === 'expand') {
        this.expanded = !this.expanded;
        this._emit('ads-canvas-expand-change', { expanded: this.expanded });
      } else if (value === 'format-settings') {
        this.toggleAttribute('show-format-settings');
      }
    }

    /* ── State sync ───────────────────────────────────────────────────────── */

    _menuState(open) {
      const b = this.shadowRoot.querySelector('.cv__nav-btn[data-action="menu"]');
      if (b) { b.setAttribute('aria-expanded', open ? 'true' : 'false'); b.classList.toggle('is-selected', open); }
      if (open) this._emit('ads-canvas-action', { action: 'menu' });
      if (!open && this.hasAttribute('menu-open')) { /* forced open as a specimen */ }
    }

    _syncMenuAttr() {
      const m = this._menu(); if (!m) return;
      if (this.hasAttribute('menu-open')) m.setAttribute('open', ''); else m.removeAttribute('open');
    }

    _syncMenuLabels() {
      const item = this.shadowRoot.querySelector('.cv__item[data-value="expand"]');
      if (!item) return;
      const on = this.expanded;
      item.querySelector('.cv__item-label').textContent = on ? 'Collapse' : 'Expand';
      item.querySelector('svg').outerHTML = glyph(on ? 'close_fullscreen' : 'expand_content', 20, 'cv__item-ico');
    }

    _syncMode() {
      const m = this.mode;
      this.shadowRoot.querySelectorAll('.cv__tg').forEach((b) => b.setAttribute('aria-pressed', b.dataset.mode === m ? 'true' : 'false'));
      const prev = this.shadowRoot.querySelector('.cv__slot-preview');
      const reas = this.shadowRoot.querySelector('.cv__slot-reasoning');
      if (!prev || !reas) return;
      const hasReasoning = !!this.querySelector(':scope > [slot="reasoning"]');
      const showReasoning = m === 'reasoning' && hasReasoning;
      prev.style.display = showReasoning ? 'none' : '';
      const fs = this.shadowRoot.querySelector('.cv__fs');
      if (fs) fs.style.display = showReasoning ? 'none' : '';   // formatting applies to the Preview only
      reas.style.display = showReasoning ? '' : 'none';
    }

    _emit(name, detail, cancelable) {
      return this.dispatchEvent(new CustomEvent(name, { bubbles: true, composed: true, cancelable: !!cancelable, detail }));
    }

    /* ── CSS ──────────────────────────────────────────────────────────────── */

    _css() {
      return `
        :host {
          display: block; position: relative; box-sizing: border-box;
          width: 800px; height: 832px;
          min-width: var(--canvas-container-general-min-width, 560px);
          max-width: var(--canvas-container-general-max-width, 1040px);
          min-height: var(--canvas-container-general-min-height, 480px);
          max-height: var(--canvas-container-general-max-height, 1080px);
        }
        :host([hidden]) { display: none; }
        :host([layout="full"]), :host([expanded]) { width: 100%; height: 100%; max-width: none; max-height: none; }
        :host([layout="embedded"]) { width: 100%; height: 100%; max-width: none; max-height: none; }
        * { box-sizing: border-box; }

        /* Figma Canvas: column, gap 40, padding 24 / 24 / 40 / 24, white (neutral 500 in dark), md shadow, square. */
        .cv {
          position: relative; display: flex; flex-direction: column; align-items: stretch;
          gap: var(--canvas-container-gap-xl, 40px);
          width: 100%; height: 100%;
          padding: var(--canvas-container-padding-top, 24px) var(--canvas-container-padding-right, 24px) var(--canvas-container-padding-bottom, 40px) var(--canvas-container-padding-left, 24px);
          background: var(--canvas-container-general-background, #fff);
          border-radius: var(--canvas-container-general-corners, 0);
          color: var(--canvas-container-text-standard, #000);
          font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
          /* Own body text, so slotted content looks the same whatever the host page sets */
          font-size: var(--typeramp-body-md-font-size, 16px); line-height: var(--typeramp-body-md-line-height, 24px);
          letter-spacing: var(--typeramp-body-md-letter-spacing, -0.16px); font-weight: var(--font-weight-regular, 400);
          overflow: clip;
          box-shadow:
            var(--global-shadows-md-a-x, 0px) var(--global-shadows-md-a-y, 4px) var(--global-shadows-md-a-blur, 8px) var(--global-shadows-md-a-spread, 3px) var(--global-shadows-md-a-color, rgba(0,0,0,.15)),
            var(--global-shadows-md-b-x, 0px) var(--global-shadows-md-b-y, 1px) var(--global-shadows-md-b-blur, 3px) var(--global-shadows-md-b-spread, 0px) var(--global-shadows-md-b-color, rgba(0,0,0,.3));
        }
        :host([layout="embedded"]) .cv { box-shadow: none; border: 1px solid var(--global-border-color-200, #cfcfcf); }
        :host([resizable]) .cv { overflow: visible; }

        /* Header */
        .cv__header { display: flex; flex-direction: column; align-items: stretch; gap: var(--canvas-container-gap-sm, 16px); min-height: 32px; flex-shrink: 0; }
        .cv__bar { display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: 48px; }
        .cv__title { display: flex; align-items: center; gap: 2px; min-width: 0; }
        .cv__name {
          display: block; max-width: var(--canvas-container-headline-max-width, 220px);
          overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
          font-size: var(--typeramp-heading-3xs-font-size, 20px); line-height: var(--typeramp-heading-3xs-line-height, 24px);
          letter-spacing: var(--typeramp-heading-3xs-letter-spacing, -0.6px); font-weight: var(--font-weight-regular, 400);
          color: var(--canvas-container-text-standard, #000);
        }

        /* Preview / Reasoning toggle — the Figma Menu Bar instance: 1px border, padding 8, gap 4, 32px items. */
        .cv__toggle {
          display: flex; align-items: center; justify-content: center; flex-shrink: 0;
          gap: var(--canvas-container-toggle-gap, 4px);
          padding: var(--canvas-container-toggle-padding-top, 8px) var(--canvas-container-toggle-padding-right, 8px) var(--canvas-container-toggle-padding-bottom, 8px) var(--canvas-container-toggle-padding-left, 8px);
          border: var(--canvas-container-toggle-border-width, 1px) solid var(--canvas-container-toggle-border-color-rested, #808080);
          border-radius: var(--canvas-container-toggle-corners, 0);
        }
        .cv__tg {
          height: var(--canvas-container-toggle-height, 32px); padding: 4px 8px;
          border: var(--canvas-container-toggle-border-width, 1px) solid transparent; border-radius: 0;
          background: var(--canvas-container-toggle-background-standard-rested, transparent);
          color: var(--canvas-container-toggle-color-default, #000);
          font: inherit; font-size: 14px; line-height: 20px; cursor: pointer; white-space: nowrap;
          transition: background var(--duration-fast, 100ms) var(--easing-standard, ease);
        }
        .cv__tg:hover { background: var(--canvas-container-toggle-background-standard-hover, #E6DCFF); }
        .cv__tg[aria-pressed="true"] {
          background: var(--canvas-container-toggle-background-highlight-rested, #E6DCFF);
          border-color: var(--canvas-container-toggle-border-color-hover, #7500C0);
        }
        .cv__tg[aria-pressed="true"]:hover { background: var(--canvas-container-toggle-background-highlight-hover, #E6DCFF); }

        .cv__actions { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
        .cv__actions[hidden] { display: none; }
        /* The actions and the icons are one group at the end of the bar, so the actions always sit beside the
           icons and the title and toggle keep their Figma spacing. */
        .cv__end { display: flex; align-items: center; gap: 16px; flex-shrink: 0; }

        /* Header icon links — 48 × 48, 24px icon, a 2px accent underline on hover, selected and focus. */
        .cv__nav { display: flex; align-items: center; flex-shrink: 0; }
        .cv__tip { display: inline-flex; }
        .cv__nav-btn {
          position: relative; display: inline-flex; align-items: center; justify-content: center;
          width: var(--canvas-container-nav-icons-width, 48px); height: var(--canvas-container-nav-icons-height, 48px);
          padding: 0; border: 0; border-radius: 0; overflow: hidden;
          background: var(--canvas-container-nav-icons-background, transparent);
          color: var(--canvas-container-nav-icons-color-default, #000); cursor: pointer;
        }
        .cv__nav-btn svg { width: var(--canvas-container-nav-icons-icon-size, 24px); height: var(--canvas-container-nav-icons-icon-size, 24px); }
        .cv__accent {
          position: absolute; left: 0; right: 0; bottom: 0; height: 2px; opacity: 0;
          background: var(--canvas-container-nav-icons-accent-color, #A100FF);
        }
        .cv__nav-btn:hover .cv__accent, .cv__nav-btn.is-selected .cv__accent, .cv__nav-btn:focus-visible .cv__accent { opacity: 1; }
        .cv__nav-btn:focus-visible {
          outline: none;
          box-shadow:
            var(--focusblock-glow, 0 0 1px 2px rgba(161, 0, 255, 0.25)),
            0 0 0 var(--focusblock-outline-inner-border, 2px) var(--focusblock-outline-inner-color, #FFFFFF),
            0 0 0 var(--focusblock-outline-outer-spread, 4px) var(--focusblock-outline-outer-color-brand, #A100FF);
        }
        .cv__nav ::slotted(svg) { width: 24px; height: 24px; }

        /* Content: stable, scrollable, centred at up to 820px. */
        .cv__content { position: relative; flex: 1 1 auto; min-height: 0; width: 100%; max-width: 820px; align-self: center; }
        .cv__scroll, .cv__plain { display: block; height: 100%; }
        .cv__plain { overflow: hidden; }
        .cv__doc { outline: none; padding-right: var(--global-gap-xs, 12px); }
        .cv__doc ::slotted([data-cv-editable]) { cursor: text; outline: none; }
        .cv__doc ::slotted([data-cv-editable]:focus) { outline: var(--global-border-width-sm, 2px) solid var(--global-border-color-focus, #A100FF); outline-offset: 4px; }
        .cv__loading { display: flex; flex-direction: column; gap: var(--canvas-container-gap-md, 24px); padding-right: var(--global-gap-xs, 12px); }
        .cv__empty { display: flex; align-items: center; justify-content: center; min-height: 240px; color: var(--canvas-container-text-secondary, #202020); font-size: var(--typeramp-body-md-font-size, 16px); }

        /* The ⋮ menu — Figma Dropdown: 240 wide, right 32, top 72, md shadow. The host is a zero-height anchor. */
        .cv__menu { position: absolute; top: 72px; right: 32px; width: 240px; height: 0; z-index: 5; }
        .cv__menu::part(panel) {
          background: var(--canvas-container-header-dropdown-background, #fff);
          border: 1px solid var(--canvas-container-header-dropdown-border, transparent);
          border-radius: var(--canvas-container-header-dropdown-corners, 0);
          min-width: var(--canvas-container-header-dropdown-min-width, 240px);
        }
        .cv__item {
          display: flex; align-items: center; gap: var(--canvas-container-header-dropdown-item-gap, 8px);
          min-height: var(--canvas-container-header-dropdown-item-min-height, 48px);
          padding: var(--canvas-container-header-dropdown-padding-vertical, 8px) var(--canvas-container-header-dropdown-padding-horizontal, 16px);
          background: var(--canvas-container-header-dropdown-background, #fff);
          color: var(--canvas-container-header-dropdown-text-color-default, #000);
          font-size: var(--typeramp-body-md-font-size, 16px); line-height: var(--typeramp-body-md-line-height, 24px);
          letter-spacing: var(--typeramp-body-md-letter-spacing, -0.16px); cursor: pointer;
        }
        .cv__item-ico { flex-shrink: 0; color: var(--canvas-container-header-dropdown-icon, #000); }
        .cv__item-label { flex: 1; min-width: 0; }
        /* The hub dropdown hover is invisible in dark (it matches the panel), so rows draw the hub hover fill themselves. */
        .cv__item:hover, .cv__item:focus-visible {
          background: var(--canvas-container-header-dropdown-item-hover-background, #E6DCFF);
          color: var(--canvas-container-header-dropdown-item-hover-text-color, #000); outline: none;
        }
        .cv__item:hover .cv__item-ico, .cv__item:focus-visible .cv__item-ico { color: var(--canvas-container-header-dropdown-item-hover-text-color, #000); }
        @media (max-width: 768px) { .cv__menu { right: 16px; width: min(240px, calc(100% - 32px)); } }

        /* Handle — on the left edge, vertically centred; hidden unless [resizable]. */
        .cv__handle { position: absolute; left: -4px; top: 0; bottom: 0; z-index: 4; }

        /* Print: the canvas flows across pages instead of scrolling in a fixed-height box, without its header controls. */
        @media print {
          :host { width: 100% !important; height: auto !important; min-height: 0 !important; max-width: none !important; max-height: none !important; }
          .cv { height: auto; overflow: visible; box-shadow: none; }
          .cv__content { flex: none; height: auto; max-width: none; }
          .cv__scroll { display: contents; }
          .cv__nav, .cv__actions, .cv__toggle, .cv__menu, .cv__handle { display: none !important; }
        }

        @media (prefers-reduced-motion: reduce) { .cv__tg { transition: none; } }
      `;
    }
  }

  customElements.define('ads-canvas', AdsCanvas);
})();
