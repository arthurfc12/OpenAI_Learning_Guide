// ads-spec-search.js
//
// ⚠️  This is a spec/prototype implementation for documentation and design
//     review purposes only. It is NOT the production web component.
//
//     If a Lit + TypeScript implementation exists in the ADS package
//     (@accenture/ads-web-components), use that instead — it is the
//     authoritative, tested, and supported version for production use.
// Native web component for <ads-search>.
// A search input field with a magnifying-glass icon, optional mic/voice button,
// animated clear button, and an inline suggestions dropdown.
//
// Clear button = the Figma "_Input Cancel" part (Forms page, node 160165:18576):
// a 32×32 square, transparent button with a 16px Material Sharp circle-X —
// highlight_off (outlined) at rest, cancel (filled) on hover and focus, with a
// 24px Focus Block ring on keyboard focus. Sized and coloured by the shared
// --form-input-cancel-* tokens, so the prompt bar can reuse the same part.
//
// Usage:
//   <!-- Basic -->
//   <ads-search placeholder="Search"></ads-search>
//
//   <!-- With suggestions (pipe-separated) — update the attribute dynamically
//        in response to ads-search-input to show live results -->
//   <ads-search id="s" suggestions="Result A|Result B|Result C"></ads-search>
//
//   <!-- Size and border-style variants -->
//   <ads-search size="sm" border="bottom" variant="dark"></ads-search>
//
// Attributes:
//   size         "sm" | "md" | "lg"            default: "md"  (32 / 40 / 52 px)
//   border       "container" | "bottom"         default: "container"
//   variant      "light" | "dark" | "inverse"   default: "light"
//                "inverse" = Figma Inverse=True: transparent field with white
//                borders / text / icons for brand or dark surfaces (both
//                themes), Brand Core 500 results panel. --search-*-inverse tokens.
//   placeholder  string                          default: "Search"
//   suggestions  pipe-separated string           e.g. "Web|Images|News"
//                Drives the dropdown. Update via setAttribute in the
//                ads-search-input handler to show live results.
//
// Events (all bubble + composed):
//   ads-search-input   detail: { value }   — every keystroke
//   ads-search-submit  detail: { value }   — Enter key or search icon click
//   ads-search-clear   detail: {}          — × button clicked
//   ads-search-voice   detail: {}          — mic button clicked
//   ads-search-select  detail: { value }   — suggestion item clicked/activated
//
// CSS Parts:
//   root       Outermost wrapper <div>
//   field      The input row (search icon + input + controls) — carries the border
//   input      The <input type="search">
//   dropdown   The suggestions panel
//   icon       The magnifying-glass <svg> (16 / 20 / 24px for sm / md / lg).
//              Resize it independently of the field size, e.g.
//              ads-search::part(icon) { width: 24px; height: 24px; }

(function () {

  if (customElements.get('ads-search')) return;

  class AdsSearch extends HTMLElement {

    static get observedAttributes() {
      return ['size', 'border', 'variant', 'placeholder', 'suggestions'];
    }

    constructor() {
      super();
      this.attachShadow({ mode: 'open' });

      // Unique id used for the listbox aria-controls relationship
      this._uid = 'ads-search-' + Math.random().toString(36).slice(2, 7);

      // Bound references for listener attach/detach
      this._onInput      = this._onInput.bind(this);
      this._onKeydown    = this._onKeydown.bind(this);
      this._onClear      = this._onClear.bind(this);
      this._onVoice      = this._onVoice.bind(this);
      this._onSearchIcon = this._onSearchIcon.bind(this);
      this._onItemClick  = this._onItemClick.bind(this);
      this._onItemKeydown = this._onItemKeydown.bind(this);
      this._onBlur       = this._onBlur.bind(this);
    }

    // ── Attribute helpers ──────────────────────────────────────────────────
    _attr(name, def) {
      var v = this.getAttribute(name);
      return v !== null ? v : (def !== undefined ? def : '');
    }

    // ── Shorthand getters ──────────────────────────────────────────────────
    get size()    { var s = this._attr('size', 'md');    return ['sm', 'md', 'lg'].includes(s) ? s : 'md'; }
    get border()  { var b = this._attr('border', 'container'); return b === 'bottom' ? 'bottom' : 'container'; }
    get variant() { var v = this._attr('variant', 'light'); return ['light', 'dark', 'inverse'].includes(v) ? v : 'light'; }

    get suggestions() {
      var raw = this._attr('suggestions', '');
      if (!raw.trim()) return [];
      return raw.split('|').map(function (s) { return s.trim(); }).filter(Boolean);
    }

    // ── Lifecycle ──────────────────────────────────────────────────────────
    connectedCallback() {
      this._render();
      this._wireListeners();
    }

    attributeChangedCallback(name, old, val) {
      if (old === val || !this.isConnected) return;

      if (name === 'suggestions') {
        // Only update the dropdown — preserve the user's typed value
        this._renderDropdown();
        this._updateDropdownVisibility();
      } else {
        // Full re-render needed. Capture current input value so we can restore it.
        var savedVal = this._inputEl ? this._inputEl.value : '';
        this._render();
        this._wireListeners();
        if (savedVal && this._inputEl) {
          this._inputEl.value = savedVal;
          this._updateTypedState();
        }
      }
    }

    disconnectedCallback() {
      this._removeListeners();
    }

    // ── Convenience accessors ──────────────────────────────────────────────
    get _inputEl()   { return this.shadowRoot && this.shadowRoot.querySelector('.search__input'); }
    get _clearBtn()  { return this.shadowRoot && this.shadowRoot.querySelector('.search__clear'); }
    get _divider()   { return this.shadowRoot && this.shadowRoot.querySelector('.search__divider'); }
    get _dropdown()  { return this.shadowRoot && this.shadowRoot.querySelector('.search__dropdown'); }
    get _searchBtn() { return this.shadowRoot && this.shadowRoot.querySelector('.search__icon-btn'); }
    get _voiceBtn()  { return this.shadowRoot && this.shadowRoot.querySelector('.search__voice'); }

    // ── Full shadow DOM render ─────────────────────────────────────────────
    _render() {
      var size        = this.size;
      var border      = this.border;
      var variant     = this.variant;
      var ph          = this._attr('placeholder', 'Search');
      var ddId        = this._uid + '-dd';
      var suggestions = this.suggestions;
      var hasSuggestions = suggestions.length > 0;

      this.shadowRoot.innerHTML =
        this._styles() +
        '<div class="search search--' + size + ' search--' + border + ' search--' + variant + '" part="root">' +

          // ── Field row ──
          '<div class="search__field" part="field">' +

            // Left: clickable search icon (acts as submit)
            '<button class="search__icon-btn" type="button" aria-label="Submit search" tabindex="-1">' +
              this._iconSearch(size) +
            '</button>' +

            // Center: the real text input
            '<input' +
              ' class="search__input"' +
              ' part="input"' +
              ' type="search"' +
              ' autocomplete="off"' +
              ' autocorrect="off"' +
              ' spellcheck="false"' +
              ' placeholder="' + ph + '"' +
              ' role="combobox"' +
              ' aria-autocomplete="list"' +
              ' aria-expanded="' + (hasSuggestions ? 'true' : 'false') + '"' +
              ' aria-controls="' + ddId + '"' +
              ' aria-haspopup="listbox"' +
            ' />' +

            // Right: clear ×  + divider + voice mic
            '<button class="search__clear" type="button" aria-label="Clear search" hidden>' +
              this._iconClear() +
            '</button>' +
            '<span class="search__divider" aria-hidden="true" hidden></span>' +
            // ads-tooltip wraps the voice button so "Voice to search" appears on hover.
            // The button keeps its .search__voice class so all existing colour and
            // focus-ring rules still target it directly in this shadow root.
            '<ads-tooltip tooltip-text="Voice to search" placement="top">' +
              '<button slot="anchor" class="search__voice" type="button" aria-label="Search by voice">' +
                this._iconVoice() +
              '</button>' +
            '</ads-tooltip>' +

          '</div>' +

          // ── Dropdown suggestions ──
          '<div' +
            ' class="search__dropdown"' +
            ' part="dropdown"' +
            ' id="' + ddId + '"' +
            ' role="listbox"' +
            ' aria-label="Search suggestions"' +
            (hasSuggestions ? '' : ' hidden') +
          '>' +
            this._suggestionItems(suggestions) +
          '</div>' +

        '</div>';
    }

    // ── Render only the dropdown items (no full re-render) ─────────────────
    _renderDropdown() {
      var dd = this._dropdown;
      if (!dd) return;
      dd.innerHTML = this._suggestionItems(this.suggestions);
      this._wireItemListeners();
    }

    // ── Generate suggestion item HTML ──────────────────────────────────────
    _suggestionItems(suggestions) {
      return suggestions.map(function (text, i) {
        return '<div class="search__item" role="option" aria-selected="false" tabindex="-1" data-index="' + i + '">' +
          text +
        '</div>';
      }).join('');
    }

    // ── Show / hide the dropdown based on typed value + available suggestions
    _updateDropdownVisibility() {
      var dd    = this._dropdown;
      var input = this._inputEl;
      if (!dd || !input) return;

      var hasValue      = input.value.trim().length > 0;
      var hasSuggestions = this.suggestions.length > 0;
      var shouldShow    = hasValue && hasSuggestions;

      dd.hidden = !shouldShow;

      // Sync aria-expanded on the input
      if (input) {
        input.setAttribute('aria-expanded', shouldShow ? 'true' : 'false');
      }
    }

    // ── Show/hide the clear × button and divider based on input value ──────
    _updateTypedState() {
      var input   = this._inputEl;
      var clear   = this._clearBtn;
      var divider = this._divider;
      var field   = this.shadowRoot && this.shadowRoot.querySelector('.search__field');

      if (!input || !clear || !divider) return;

      var hasValue = input.value.length > 0;

      clear.hidden   = !hasValue;
      divider.hidden = !hasValue;

      // Typed state class on the field changes the border colour to brand
      if (field) {
        field.classList.toggle('search__field--typed', hasValue);
      }

      this._updateDropdownVisibility();
    }

    // ── Event wiring ───────────────────────────────────────────────────────
    _wireListeners() {
      var input = this._inputEl;
      var clear = this._clearBtn;
      var voice = this._voiceBtn;
      var icon  = this._searchBtn;

      if (input) {
        input.addEventListener('input',   this._onInput);
        input.addEventListener('keydown', this._onKeydown);
        input.addEventListener('blur',    this._onBlur);
      }
      if (clear) clear.addEventListener('click', this._onClear);
      if (voice) voice.addEventListener('click', this._onVoice);
      if (icon)  icon.addEventListener('click',  this._onSearchIcon);

      this._wireItemListeners();
    }

    _wireItemListeners() {
      var self  = this;
      var items = this.shadowRoot ? this.shadowRoot.querySelectorAll('.search__item') : [];
      items.forEach(function (item) {
        item.addEventListener('click',   self._onItemClick);
        item.addEventListener('keydown', self._onItemKeydown);
        item.addEventListener('mousedown', function (e) {
          // Prevent the blur on the input before the click fires
          e.preventDefault();
        });
      });
    }

    _removeListeners() {
      var input = this._inputEl;
      var clear = this._clearBtn;
      var voice = this._voiceBtn;
      var icon  = this._searchBtn;

      if (input) {
        input.removeEventListener('input',   this._onInput);
        input.removeEventListener('keydown', this._onKeydown);
        input.removeEventListener('blur',    this._onBlur);
      }
      if (clear) clear.removeEventListener('click', this._onClear);
      if (voice) voice.removeEventListener('click', this._onVoice);
      if (icon)  icon.removeEventListener('click',  this._onSearchIcon);
    }

    // ── Event handlers ─────────────────────────────────────────────────────
    _onInput() {
      this._updateTypedState();
      this.dispatchEvent(new CustomEvent('ads-search-input', {
        bubbles: true, composed: true,
        detail: { value: this._inputEl.value }
      }));
    }

    _onKeydown(e) {
      if (e.key === 'Enter') {
        this.dispatchEvent(new CustomEvent('ads-search-submit', {
          bubbles: true, composed: true,
          detail: { value: this._inputEl.value }
        }));
        this._closeDropdown();
        return;
      }

      // ArrowDown opens the dropdown and moves focus to the first item
      if (e.key === 'ArrowDown') {
        var items = this.shadowRoot.querySelectorAll('.search__item');
        if (items.length) {
          e.preventDefault();
          items[0].focus();
        }
        return;
      }

      if (e.key === 'Escape') {
        this._closeDropdown();
      }
    }

    _onClear() {
      this._inputEl.value = '';
      this._updateTypedState();
      this._inputEl.focus();
      this.dispatchEvent(new CustomEvent('ads-search-clear', {
        bubbles: true, composed: true, detail: {}
      }));
    }

    _onVoice() {
      this.dispatchEvent(new CustomEvent('ads-search-voice', {
        bubbles: true, composed: true, detail: {}
      }));
    }

    _onSearchIcon() {
      this.dispatchEvent(new CustomEvent('ads-search-submit', {
        bubbles: true, composed: true,
        detail: { value: this._inputEl ? this._inputEl.value : '' }
      }));
    }

    _onBlur() {
      // Defer close so clicks on dropdown items can still fire
      var self = this;
      setTimeout(function () {
        var active = self.shadowRoot && self.shadowRoot.activeElement;
        if (!active || !active.classList.contains('search__item')) {
          self._closeDropdown();
        }
      }, 150);
    }

    _onItemClick(e) {
      var item = e.currentTarget;
      this._selectItem(item);
    }

    _onItemKeydown(e) {
      var items = Array.from(this.shadowRoot.querySelectorAll('.search__item'));
      var idx   = items.indexOf(e.currentTarget);

      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this._selectItem(e.currentTarget);
        return;
      }

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (idx < items.length - 1) items[idx + 1].focus();
        return;
      }

      if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (idx > 0) {
          items[idx - 1].focus();
        } else {
          // Back to input from the first item
          this._inputEl && this._inputEl.focus();
        }
        return;
      }

      if (e.key === 'Escape') {
        this._closeDropdown();
        this._inputEl && this._inputEl.focus();
      }
    }

    _selectItem(item) {
      var text = item.textContent.trim();
      if (this._inputEl) this._inputEl.value = text;
      this._updateTypedState();
      this._closeDropdown();
      this.dispatchEvent(new CustomEvent('ads-search-select', {
        bubbles: true, composed: true,
        detail: { value: text }
      }));
    }

    _closeDropdown() {
      var dd = this._dropdown;
      if (dd) dd.hidden = true;
      if (this._inputEl) {
        this._inputEl.setAttribute('aria-expanded', 'false');
      }
    }

    // ── Inline SVG icons ───────────────────────────────────────────────────
    // Icon sizes match Figma spec: SM=16px, MD=20px, LG=24px
    _iconSearch(size) {
      // Material Sharp "search". The width/height attributes are the no-CSS
      // fallback; .search--{size} .search__icon-btn svg sets the real size from
      // --search-icon-size-{sm|md|lg} (16 / 20 / 24px).
      var sz = size === 'sm' ? 16 : (size === 'lg' ? 24 : 20);
      // part="icon" lets consumers resize the magnifier independently of the
      // field size (e.g. ads-search::part(icon) { width: 24px; height: 24px; }).
      return '<svg part="icon" width="' + sz + '" height="' + sz + '" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
        '<path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>' +
      '</svg>';
    }

    _iconClear() {
      // Input Cancel icon — two Material Sharp icons, swapped by CSS:
      //   rested         highlight_off (outlined circle X)
      //   hover / focus  cancel        (filled circle X)
      // Sized by --form-input-cancel-icon-width / -height (16px).
      return '<svg class="search__clear-icon search__clear-icon--rested" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
        '<path d="M14.59 8L12 10.59 9.41 8 8 9.41 10.59 12 8 14.59 9.41 16 12 13.41 14.59 16 16 14.59 13.41 12 16 9.41 14.59 8zM12 2C6.47 2 2 6.47 2 12s4.47 10 10 10 10-4.47 10-10S17.53 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/>' +
      '</svg>' +
      '<svg class="search__clear-icon search__clear-icon--active" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
        '<path d="M12 2C6.47 2 2 6.47 2 12s4.47 10 10 10 10-4.47 10-10S17.53 2 12 2zm5 13.59L15.59 17 12 13.41 8.41 17 7 15.59 10.59 12 7 8.41 8.41 7 12 10.59 15.59 7 17 8.41 13.41 12 17 15.59z"/>' +
      '</svg>';
    }

    _iconVoice() {
      // Material Sharp "mic", 20px
      return '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
        '<path d="M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z"/>' +
      '</svg>';
    }

    // ── Shadow DOM styles ──────────────────────────────────────────────────
    // Token conventions:
    //   • var(--token) — ADS tokens store px lengths
    //   • All --form-input-* and --search-* tokens cascade from spec-tokens.css
    //   • Variant CSS classes handle light / dark / inverse surfaces
    _styles() {
      return '<style>' +

        // ── Host ──────────────────────────────────────────────────────────
        ':host {' +
          'display: block;' +
          'position: relative;' +
          'font-family: var(--font-brand, \'Graphik\', Arial, sans-serif);' +
        '}' +

        // ── Field wrapper ─────────────────────────────────────────────────
        '.search__field {' +
          'display: flex;' +
          'align-items: center;' +
          'width: 100%;' +
          'box-sizing: border-box;' +
          'background: var(--form-input-background-rested, transparent);' +
          // Motion: --duration-* tokens already resolve to a time (e.g. 150ms) in
          // spec-tokens.css, so they are used directly. Wrapping them in
          // calc(... * 1ms) multiplies time by time, which is invalid CSS and
          // silently drops the whole transition/animation declaration
          // (border, hover and clear-button pop-in would snap).
          'transition:' +
            'border-color var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0.85,0,0,1)),' +
            'background   var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0.85,0,0,1)),' +
            'box-shadow   var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0.85,0,0,1));' +
        '}' +

        // Container border style — mirrors the text field: top/left/right use
        // --global-border-color-200 (neutral-200 light / neutral-400 dark) and
        // bottom uses --form-input-border-rested (neutral-400) so the field reads
        // with the same subtle bottom-emphasis as <ads-text-field>.
        '.search--container .search__field {' +
          'border: var(--search-border-width, 1px) solid var(--search-border-color-rested, #CFCFCF);' +
          'border-bottom-color: var(--search-border-bottom-color-rested, #555555);' +
          // Square corners. (Was calc(var(--radius-sm) * 1px), which is invalid —
          // --radius-sm already carries px — so the browser dropped it.)
          'border-radius: var(--search-corners, 0px);' +
          'padding: 0 var(--search-padding-horizontal, 12px);' +
        '}' +

        // Bottom-line border style — border-xs (1px) bottom only, neutral-300 rested
        '.search--bottom .search__field {' +
          'border: none;' +
          'border-bottom: var(--search-border-width, 1px) solid var(--search-border-line-color-rested, #808080);' +
          'border-radius: var(--search-corners, 0px);' +
          'padding: 0 var(--search-padding-horizontal, 12px);' +
        '}' +

        // ── Size variants — field height ──────────────────────────────────
        '.search--sm .search__field {' +
          'height: var(--form-input-textfield-height-sm, 32px);' +
          'gap: var(--search-gap-sm, 4px);' +
        '}' +
        '.search--md .search__field {' +
          'height: var(--form-input-textfield-height-md, 40px);' +
          'gap: var(--search-gap-md, 6px);' +
        '}' +
        '.search--lg .search__field {' +
          'height: var(--form-input-textfield-height-lg, 52px);' +
          'gap: var(--search-gap-lg, 8px);' +
        '}' +

        // ── Hover state ───────────────────────────────────────────────────
        '.search--container .search__field:hover:where(:not(:has(.search__input:focus))) {' +
          'border-color: var(--search-border-color-hover, #7500C0);' +
        '}' +
        '.search--bottom .search__field:hover:where(:not(:has(.search__input:focus))) {' +
          'border-bottom-color: var(--search-border-color-hover, #7500C0);' +
        '}' +

        // ── Typed / active state — brand-400 border (light mode) ────────────
        // Typed = has value — brand-400 (#7500C0). The doubled class
        // (.search__field.search__field--typed) matches the hover selector's
        // specificity, and these rules come after hover, so the typed border
        // holds while hovering (as Critical / Success hold in ads-text-field).
        // Before, hover out-ranked typed by one class and replaced the border.
        // Focus no longer shares this
        // rule: a focused field keeps its resting colours (empty or typed) and
        // only the Focus Block ring below signals focus, as the Figma Search
        // Focus state (_Base/States) does.
        '.search--container .search__field.search__field--typed {' +
          'border-color: var(--search-border-color-typed, #7500C0);' +
          'outline: none;' +
        '}' +
        '.search--bottom .search__field.search__field--typed {' +
          'border-bottom-color: var(--search-border-color-typed, #7500C0);' +
        '}' +

        // ── Search icon button ────────────────────────────────────────────
        '.search__icon-btn {' +
          'display: flex;' +
          'align-items: center;' +
          'justify-content: center;' +
          'flex-shrink: 0;' +
          'padding: 0;' +
          'border: none;' +
          'background: none;' +
          'cursor: pointer;' +
          'color: var(--search-icon-rested, #808080);' +
          'transition: color var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0.85,0,0,1));' +
        '}' +
        '.search__icon-btn:hover {' +
          'color: var(--search-icon-hover, #555555);' +
        '}' +
        '.search__field--typed .search__icon-btn {' +
          'color: var(--search-icon-active, #000000);' +
        '}' +

        // ── Text input ────────────────────────────────────────────────────
        '.search__input {' +
          'flex: 1;' +
          'min-width: 0;' +
          'border: none;' +
          'outline: none;' +
          'background: transparent;' +
          'padding: 0;' +
          'font-family: var(--font-brand, \'Graphik\', Arial, sans-serif);' +
          'font-size: var(--typeramp-body-md-font-size, 16px);' +
          'line-height: var(--typeramp-body-md-line-height, 24px);' +
          'color: var(--search-text-color-rested, #555555);' +
        '}' +
        '.search__input:not(:placeholder-shown) {' +
          'color: var(--search-text-color-typed, #000000);' +
        '}' +
        '.search__input::placeholder {' +
          'color: var(--search-text-color-rested, #555555);' +
        '}' +
        // Remove the native browser ×  that Safari/Chrome add to type="search"
        '.search__input::-webkit-search-cancel-button,' +
        '.search__input::-webkit-search-decoration {' +
          '-webkit-appearance: none;' +
        '}' +

        // ── SM / MD / LG input font sizes ─────────────────────────────────
        '.search--sm .search__input {' +
          'font-size: var(--typeramp-body-sm-font-size, 14px);' +
        '}' +
        '.search--sm .search__icon-btn svg { width: var(--search-icon-size-sm, 16px); height: var(--search-icon-size-sm, 16px); }' +
        '.search--md .search__icon-btn svg { width: var(--search-icon-size-md, 20px); height: var(--search-icon-size-md, 20px); }' +
        '.search--lg .search__icon-btn svg { width: var(--search-icon-size-lg, 24px); height: var(--search-icon-size-lg, 24px); }' +
        '.search--lg .search__input {' +
          'font-size: var(--typeramp-body-lg-font-size, 18px);' +
        '}' +

        // ── Clear button — Input Cancel ──────────────────────────────────
        // Figma _Input Cancel: 32×32, square, transparent, no border; 16px icon
        // outlined at rest → filled on hover/focus (no hover fill). Entry
        // animation: scales in from 0 using fast motion (150ms) each time it
        // becomes visible (hidden attr removed → display:none→flex).
        '@keyframes search-clear-in {' +
          'from { transform: scale(0); opacity: 0; }' +
          'to   { transform: scale(1); opacity: 1; }' +
        '}' +
        '.search__clear {' +
          'position: relative;' +            /* anchors the focus block */
          'display: flex;' +
          'align-items: center;' +
          'justify-content: center;' +
          'flex-shrink: 0;' +
          'width: var(--form-input-cancel-width, 32px);' +
          'height: var(--form-input-cancel-height, 32px);' +
          'padding: 0;' +
          'border: var(--form-input-cancel-border, 0px) solid transparent;' +
          'background: var(--form-input-cancel-background-rested, transparent);' +
          'cursor: pointer;' +
          'border-radius: var(--form-input-cancel-corners, 0px);' +
          'outline: none;' +                 /* focus = focus block below */
          'color: var(--form-input-cancel-icon-color-rested, #555555);' +
          'transform-origin: center;' +
          'animation: search-clear-in var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0.85,0,0,1)) both;' +
          'transition:' +
            'color     var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0.85,0,0,1)),' +
            'background var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0.85,0,0,1));' +
        '}' +
        '.search__clear:hover,' +
        '.search__clear:focus-visible {' +
          'background: var(--form-input-cancel-background-hover, transparent);' +
          'color: var(--form-input-cancel-icon-color-hover, #000000);' +
        '}' +
        '.search__clear svg { width: var(--form-input-cancel-icon-width, 16px); height: var(--form-input-cancel-icon-height, 16px); }' +
        // Icon swap: outlined at rest, filled on hover and keyboard focus
        '.search__clear-icon--active { display: none; }' +
        '.search__clear:hover .search__clear-icon--rested,' +
        '.search__clear:focus-visible .search__clear-icon--rested { display: none; }' +
        '.search__clear:hover .search__clear-icon--active,' +
        '.search__clear:focus-visible .search__clear-icon--active { display: block; }' +
        // Focus Block — a 24×24 box centred in the 32px button: 2px inner ring
        // (white) + outer ring to 4px (brand), so the ring ends at the button edge.
        '.search__clear:focus-visible::after {' +
          'content: "";' +
          'position: absolute;' +
          'width: 24px;' +
          'height: 24px;' +
          'top: 50%;' +
          'left: 50%;' +
          'transform: translate(-50%, -50%);' +
          'border-radius: var(--focusblock-corners, 0px);' +
          'pointer-events: none;' +
          'box-shadow: var(--focusblock-glow, 0 0 1px 2px rgba(161, 0, 255, 0.25)), ' +
            '0 0 0 var(--focusblock-outline-inner-border, 2px) var(--focusblock-outline-inner-color, #FFFFFF),' +
            '0 0 0 var(--focusblock-outline-outer-spread, 4px) var(--focusblock-outline-outer-color-brand, #A100FF);' +
        '}' +
        '.search__clear[hidden] {' +
          'display: none;' +
        '}' +

        // ── Vertical divider between clear and voice ───────────────────────
        '.search__divider {' +
          'display: block;' +
          'flex-shrink: 0;' +
          'width: var(--search-divider-width, 1px);' +
          'height: var(--search-divider-height, 16px);' +
          'background: var(--search-divider-color, #CFCFCF);' +
        '}' +
        '.search__divider[hidden] {' +
          'display: none;' +
        '}' +

        // ── Voice / mic button ────────────────────────────────────────────
        '.search__voice {' +
          'display: flex;' +
          'align-items: center;' +
          'justify-content: center;' +
          'flex-shrink: 0;' +
          'width: var(--search-button-size, 32px);' +
          'height: var(--search-button-size, 32px);' +
          'padding: 0;' +
          'border: none;' +
          'background: none;' +
          'cursor: pointer;' +
          'border-radius: 0;' +
          'color: var(--search-icon-voice, #7500C0);' +
          'transition:' +
            'background var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0.85,0,0,1)),' +
            'color var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0.85,0,0,1));' +
        '}' +
        '.search__voice:hover {' +
          'background: transparent;' +
          'color: var(--search-icon-voice, #7500C0);' +
        '}' +

        // ── Field focus — Focus Block ring (the only focus signal) ───────────
        // :has(.search__input:focus-visible) rather than :focus-within, so
        // focusing the clear / voice / search buttons (which draw their own
        // ring) doesn't also ring the whole field.
        '.search__field:has(.search__input:focus-visible) {' +
          'box-shadow: var(--focusblock-glow, 0 0 1px 2px rgba(161, 0, 255, 0.25)), ' +
            '0 0 0 var(--focusblock-outline-inner-border, 2px) var(--focusblock-outline-inner-color, #FFFFFF),' +
            '0 0 0 var(--focusblock-outline-outer-spread, 4px) var(--focusblock-outline-outer-color-brand, #A100FF);' +
        '}' +
        // Inverse — white ring, as ads-text-field inverse
        '.search--inverse .search__field:has(.search__input:focus-visible) {' +
          'box-shadow:' +
            '0 0 0 var(--focusblock-outline-inner-border, 2px) var(--color-alpha-white-30, rgba(255, 255, 255, 0.3)),' +
            '0 0 0 var(--focusblock-outline-outer-spread, 4px) var(--color-alpha-white-70, rgba(255, 255, 255, 0.7));' +
        '}' +

        // ── Focus rings — all interactive elements ─────────────────────────
        '.search__icon-btn:focus-visible,' +
        '.search__voice:focus-visible {' +
          'outline: var(--search-focus-width, 2px) solid var(--search-focus-color, #A100FF);' +
          'outline-offset: var(--search-focus-width, 2px);' +
        '}' +
        '.search__item:focus-visible {' +
          'outline: var(--search-focus-width, 2px) solid var(--search-focus-color, #A100FF);' +
          'outline-offset: calc(var(--search-focus-width, 2px) * -1);' +
        '}' +

        // ── Suggestions dropdown ──────────────────────────────────────────
        '.search__dropdown {' +
          'position: absolute;' +
          'top: 100%;' +
          'left: 0;' +
          'right: 0;' +
          'z-index: var(--z-dropdown, 200);' +
          'margin-top: var(--global-gap-2xs, 4px);' +
          'background: var(--search-dropdown-background, #FFFFFF);' +
          'border: var(--search-dropdown-border-width, 1px) solid var(--search-dropdown-border-color, #CFCFCF);' +
          'border-radius: var(--search-corners, 0px);' + // same invalid --radius-sm fix as the field
          'box-shadow: var(--shadow-md, 0 4px 8px rgba(0,0,0,0.15), 0 1px 3px rgba(0,0,0,0.30));' +
          'max-height: 320px;' + // no spacing token at 320 — raw
          'overflow-y: auto;' +
          'overscroll-behavior: contain;' +
        '}' +
        '.search__dropdown[hidden] {' +
          'display: none;' +
        '}' +

        // ── Suggestion items ──────────────────────────────────────────────
        '.search__item {' +
          'display: flex;' +
          'align-items: center;' +
          'height: var(--search-item-height, 48px);' +
          'padding: 0 var(--search-padding-horizontal, 12px);' +
          'font-family: var(--font-brand, \'Graphik\', Arial, sans-serif);' +
          'font-size: var(--typeramp-body-md-font-size, 16px);' +
          'color: var(--search-item-text-color, #202020);' +
          'cursor: pointer;' +
          'transition: background var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0.85,0,0,1));' +
        '}' +
        '.search__item:hover,' +
        '.search__item:focus {' +
          'background: var(--search-item-background-hover, #CFCFCF);' +
          'outline: none;' +
        '}' +

        // ── Variant: dark ─────────────────────────────────────────────────
        // Dark surface — white text, translucent borders, adapted icon colours
        // Dark / inverse surface variants. White-alpha values use the
        // --color-alpha-white-* primitives where one exists at that opacity;
        // the remaining raw rgba() values (0.08, 0.35, 0.55, 0.65, 0.75, 0.85
        // and the 96% brand dropdown) have no matching token.
        '.search--dark .search__field {' +
          'background: transparent;' +
        '}' +
        '.search--dark.search--container .search__field {' +
          'border-color: var(--color-alpha-white-30, rgba(255,255,255,0.3));' +
        '}' +
        '.search--dark.search--bottom .search__field {' +
          'border-bottom-color: var(--color-alpha-white-40, rgba(255,255,255,0.4));' +
        '}' +
        // Hover: keep soft white — typed/active split out below for brand-400
        '.search--dark.search--container .search__field:hover:where(:not(:has(.search__input:focus))) {' +
          'border-color: var(--color-alpha-white-80, rgba(255,255,255,0.8));' +
        '}' +
        '.search--dark.search--bottom .search__field:hover:where(:not(:has(.search__input:focus))) {' +
          'border-bottom-color: var(--color-alpha-white-80, rgba(255,255,255,0.8));' +
        '}' +
        // Typed / active — brand-400 (#7500C0) matches light mode for consistency
        '.search--dark.search--container .search__field.search__field--typed {' +
          'border-color: var(--search-border-color-typed, #7500C0);' +
        '}' +
        '.search--dark.search--bottom .search__field.search__field--typed {' +
          'border-bottom-color: var(--search-border-color-typed, #7500C0);' +
        '}' +
        '.search--dark .search__input {' +
          'color: var(--color-alpha-white-60, rgba(255,255,255,0.6));' +
        '}' +
        '.search--dark .search__input:not(:placeholder-shown) {' +
          'color: var(--global-text-body-color-inverse, #FFFFFF);' +
        '}' +
        '.search--dark .search__input::placeholder {' +
          'color: var(--color-alpha-white-50, rgba(255,255,255,0.5));' +
        '}' +
        '.search--dark .search__icon-btn {' +
          'color: var(--color-alpha-white-50, rgba(255,255,255,0.5));' +
        '}' +
        '.search--dark .search__field--typed .search__icon-btn {' +
          'color: var(--global-icon-color-inverse, #FFFFFF);' +
        '}' +
        '.search--dark .search__clear {' +
          'color: var(--color-alpha-white-70, rgba(255,255,255,0.7));' +
        '}' +
        '.search--dark .search__clear:hover,' +
        '.search--dark .search__clear:focus-visible {' +
          'background: transparent;' +
          'color: var(--global-icon-color-inverse, #FFFFFF);' +
        '}' +
        '.search--dark .search__divider {' +
          'background: var(--color-alpha-white-25, rgba(255,255,255,0.25));' +
        '}' +
        // Dark: brand-200 (#C2A3FF) gives enough contrast on dark surfaces without
        // the full brightness of brand-300. Hover shifts to white for clear affordance.
        '.search--dark .search__voice {' +
          'color: var(--color-brand-core-200, #C2A3FF);' +
        '}' +
        '.search--dark .search__voice:hover {' +
          'background: transparent;' +
          'color: var(--global-icon-color-inverse, #FFFFFF);' +
        '}' +
        '.search--dark .search__dropdown {' +
          'background: var(--color-neutral-500, #202020);' +
          'border-color: var(--color-alpha-white-15, rgba(255,255,255,0.15));' +
        '}' +
        '.search--dark .search__item {' +
          'color: var(--global-text-body-color-inverse, #FFFFFF);' +
        '}' +
        '.search--dark .search__item:hover,' +
        '.search--dark .search__item:focus {' +
          'background: rgba(255,255,255,0.08);' +
        '}' +

        // ── Variant: inverse ──────────────────────────────────────────────
        // Figma Search Field Inverse=True. Transparent field — the caller
        // provides the brand or dark surface. Same values in light and dark
        // themes (--search-*-inverse tokens in spec-tokens.css, which alias
        // the Figma Search/*/Inverse variables). Borders follow Text Field
        // inverse: 40% white top/sides with a white bottom edge; hover and
        // typed turn the whole border white (brand-400 has too little
        // contrast on a brand surface).
        '.search--inverse .search__field {' +
          'background: var(--search-background, transparent);' +
        '}' +
        '.search--inverse.search--container .search__field {' +
          'border-color: var(--search-border-color-inverse-rested, rgba(255,255,255,0.4));' +
          'border-bottom-color: var(--search-border-bottom-color-inverse-rested, #FFFFFF);' +
        '}' +
        '.search--inverse.search--bottom .search__field {' +
          'border-bottom-color: var(--search-border-line-color-inverse-rested, rgba(255,255,255,0.7));' +
        '}' +
        '.search--inverse.search--container .search__field:hover:where(:not(:has(.search__input:focus))) {' +
          'border-color: var(--search-border-color-inverse-hover, #FFFFFF);' +
        '}' +
        '.search--inverse.search--bottom .search__field:hover:where(:not(:has(.search__input:focus))) {' +
          'border-bottom-color: var(--search-border-color-inverse-hover, #FFFFFF);' +
        '}' +
        // Typed — doubled class keeps typed above hover (see light rules)
        '.search--inverse.search--container .search__field.search__field--typed {' +
          'border-color: var(--search-border-color-inverse-typed, #FFFFFF);' +
        '}' +
        '.search--inverse.search--bottom .search__field.search__field--typed {' +
          'border-bottom-color: var(--search-border-color-inverse-typed, #FFFFFF);' +
        '}' +
        '.search--inverse .search__input {' +
          'color: var(--search-text-color-inverse-rested, rgba(255,255,255,0.5));' +
        '}' +
        '.search--inverse .search__input:not(:placeholder-shown) {' +
          'color: var(--search-text-color-inverse-typed, #FFFFFF);' +
        '}' +
        '.search--inverse .search__input::placeholder {' +
          'color: var(--search-text-color-inverse-rested, rgba(255,255,255,0.5));' +
        '}' +
        '.search--inverse .search__icon-btn {' +
          'color: var(--search-icon-inverse-rested, rgba(255,255,255,0.7));' +
        '}' +
        '.search--inverse .search__icon-btn:hover {' +
          'color: var(--search-icon-inverse-hover, rgba(255,255,255,0.9));' +
        '}' +
        '.search--inverse .search__field--typed .search__icon-btn {' +
          'color: var(--search-icon-inverse-active, #FFFFFF);' +
        '}' +
        '.search--inverse .search__clear {' +
          'color: var(--search-clear-color-inverse, rgba(255,255,255,0.8));' +
        '}' +
        '.search--inverse .search__clear:hover,' +
        '.search--inverse .search__clear:focus-visible {' +
          'background: transparent;' +
          'color: var(--search-clear-color-inverse-hover, #FFFFFF);' +
        '}' +
        // Focus block on dark / inverse surfaces — white rings, as the inverse field
        '.search--inverse .search__clear:focus-visible::after,' +
        '.search--dark .search__clear:focus-visible::after {' +
          'box-shadow:' +
            '0 0 0 var(--focusblock-outline-inner-border, 2px) var(--color-alpha-white-30, rgba(255, 255, 255, 0.3)),' +
            '0 0 0 var(--focusblock-outline-outer-spread, 4px) var(--color-alpha-white-70, rgba(255, 255, 255, 0.7));' +
        '}' +
        '.search--inverse .search__divider {' +
          'background: var(--search-divider-color-inverse, rgba(255,255,255,0.3));' +
        '}' +
        '.search--inverse .search__voice,' +
        '.search--inverse .search__voice:hover {' +
          'background: transparent;' +
          'color: var(--search-icon-inverse-voice, #FFFFFF);' +
        '}' +
        // Results panel — solid Brand Core 500 so items stay legible over
        // photos and gradients
        '.search--inverse .search__dropdown {' +
          'background: var(--search-dropdown-background-inverse, #460073);' +
          'border-color: var(--search-dropdown-border-color-inverse, rgba(255,255,255,0.15));' +
        '}' +
        '.search--inverse .search__item {' +
          'color: var(--search-item-text-color-inverse, #FFFFFF);' +
        '}' +
        '.search--inverse .search__item:hover,' +
        '.search--inverse .search__item:focus {' +
          'background: var(--search-item-background-inverse-hover, rgba(255,255,255,0.1));' +
        '}' +

        // ── Focus rings — inverse surface ─────────────────────────────────
        // Dark shares the inverse outline colour (80% white).
        '.search--inverse .search__icon-btn:focus-visible,' +
        '.search--inverse .search__voice:focus-visible,' +
        '.search--inverse .search__item:focus-visible,' +
        '.search--dark .search__icon-btn:focus-visible,' +
        '.search--dark .search__voice:focus-visible,' +
        '.search--dark .search__item:focus-visible {' +
          'outline-color: var(--search-focus-color-inverse, rgba(255,255,255,0.8));' +
        '}' +

      '</style>';
    }
  }

  customElements.define('ads-search', AdsSearch);

})();
