// ads-spec-file-upload.js
//
// ⚠️  This is a spec/prototype implementation for documentation and design
//     review purposes only. It is NOT the production web component.
//
//     If a Lit + TypeScript implementation exists in the ADS package
//     (@accenture/ads-web-components), use that instead — it is the
//     authoritative, tested, and supported version for production use.
// Native web component for <ads-file-upload>.
// Provides a drop-zone or button-style file picker with a tracked file list
// that shows loading → done/error state transitions per uploaded item.
//
// Usage (drop-zone — default):
//   <ads-file-upload></ads-file-upload>
//   <ads-file-upload multiple accept=".pdf,.docx" max-size-mb="5"></ads-file-upload>
//
// Usage (button variant):
//   <ads-file-upload variant="button"></ads-file-upload>
//
// Events:
//   ads-file-upload-change  — fires when files are added. detail: { files: File[] }
//   ads-file-upload-remove  — fires when a file is removed. detail: { name, index }

(function () {
  // Guard: skip if already registered (e.g. script loaded twice)
  if (customElements.get('ads-file-upload')) return;

  class AdsFileUpload extends HTMLElement {

    // Observed attributes trigger attributeChangedCallback when set/removed
    static get observedAttributes() {
      return ['variant', 'multiple', 'accept', 'max-size-mb', 'disabled', 'headline', 'description'];
    }

    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
      // Persistent file tracking — survives zone/button re-renders.
      // Each entry: { file: File, status: 'loading' | 'done' | 'error' }
      this._files = [];
      // Flag to track whether global (shadow-root-level) listeners are attached
      this._listenersAttached = false;
    }

    connectedCallback() {
      this._render();
      // Wire global listeners once — they survive innerHTML re-renders because
      // they are attached to the ShadowRoot object itself, not inner elements.
      if (!this._listenersAttached) {
        this._wireListeners();
        this._listenersAttached = true;
      }
    }

    // Re-render zone/button when variant, disabled, or sizing attributes change.
    // File list is re-populated after every render to stay in sync.
    attributeChangedCallback(name, old, val) {
      if (this.shadowRoot.innerHTML !== '' && old !== val) {
        this._render();
        this._renderFileList();
      }
    }

    // ─── Attribute helpers ─────────────────────────────────────────────────

    _bool(name) { return this.hasAttribute(name); }

    _attr(name, def) {
      const v = this.getAttribute(name);
      return v !== null ? v : (def !== undefined ? def : '');
    }

    // ─── File utilities ────────────────────────────────────────────────────

    // Format bytes into a human-readable string: "1.2 MB", "450 KB", "120 B"
    _formatSize(bytes) {
      if (bytes < 1024) return bytes + ' B';
      if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
      return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    }

    // HTML-escapes a string for safe insertion into element text content.
    // File names are fully attacker-controllable (the File API places no
    // restriction on name content) — always escape before inserting into innerHTML.
    _esc(str) {
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    // Escapes a string for safe use as an HTML attribute value (double-quoted context).
    _escapeAttr(str) {
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;');
    }

    // Trigger the hidden native file input
    _openFilePicker() {
      if (this._bool('disabled')) return;
      const input = this.shadowRoot.querySelector('.fu-input');
      if (input) input.click();
    }

    // ─── File list management ──────────────────────────────────────────────

    // Add files from a FileList (from the input or a drop event).
    // Each file is added in 'loading' state; after 1000ms it transitions
    // to 'done' or 'error' (if size exceeds max-size-mb).
    _addFiles(fileList) {
      if (!fileList || fileList.length === 0) return;

      const maxMB    = parseFloat(this._attr('max-size-mb', '10')) || 10;
      const maxBytes = maxMB * 1024 * 1024;
      const newFiles = Array.from(fileList);

      newFiles.forEach((file) => {
        const entry = { file: file, status: 'loading' };
        // Capture the index before push so the timeout closure can find it.
        // Array index is stable here because _removeFile uses splice and
        // the timeout resolves within 1000ms — before the user could plausibly
        // remove this entry.
        const index = this._files.push(entry) - 1;

        // After 1000ms simulated processing, mark as done or error
        setTimeout(function (self, i) {
          if (self._files[i]) {
            self._files[i].status = (self._files[i].file.size > maxBytes) ? 'error' : 'done';
            self._renderFileList();
          }
        }, 1000, this, index);
      });

      this._renderFileList();

      // Fire the change event with the new batch of files
      this.dispatchEvent(new CustomEvent('ads-file-upload-change', {
        bubbles:  true,
        composed: true,
        detail:   { files: newFiles }
      }));
    }

    // Remove the file at the given index and fire the remove event.
    _removeFile(index) {
      if (index < 0 || index >= this._files.length) return;
      const removed = this._files[index];
      this._files.splice(index, 1);
      this._renderFileList();

      this.dispatchEvent(new CustomEvent('ads-file-upload-remove', {
        bubbles:  true,
        composed: true,
        detail:   { name: removed.file.name, index: index }
      }));
    }

    // ─── Event wiring (attached once to shadow root) ───────────────────────

    // All listeners target the ShadowRoot, not inner elements.
    // This means they survive full innerHTML replacements in _render().
    _wireListeners() {
      const sr = this.shadowRoot;

      // Click delegation — handles zone click, button click, and remove clicks
      sr.addEventListener('click', (e) => {
        if (this._bool('disabled')) return;

        // Clicks on the drop-zone open the file picker
        if (e.target.closest('.fu-zone')) {
          this._openFilePicker();
          return;
        }

        // Clicks on the button variant open the file picker
        if (e.target.closest('.fu-btn')) {
          this._openFilePicker();
          return;
        }

        // Clicks on a remove button — stop propagation so we don't re-trigger zone
        const removeBtn = e.target.closest('.fu-remove-btn');
        if (removeBtn) {
          e.stopPropagation();
          this._removeFile(parseInt(removeBtn.dataset.index, 10));
        }
      });

      // Keyboard accessibility: Enter/Space on the drop-zone itself opens the file picker.
      // The ads-button inside the zone handles its own keyboard events and fires a click
      // event that bubbles to the zone click handler — this keydown guard only handles
      // the case where the zone div itself receives focus (e.g. variant="button" mode).
      sr.addEventListener('keydown', (e) => {
        if (this._bool('disabled')) return;
        if ((e.key === 'Enter' || e.key === ' ') && e.target === sr.querySelector('.fu-zone')) {
          e.preventDefault();
          this._openFilePicker();
        }
      });

      // Drag-and-drop: visual dragover feedback — change border to focus colour
      sr.addEventListener('dragover', (e) => {
        if (this._bool('disabled')) return;
        e.preventDefault(); // Required to allow drop
        const zone = sr.querySelector('.fu-zone');
        if (zone) zone.classList.add('fu-zone--dragover');
      });

      // Remove dragover highlight when pointer leaves
      sr.addEventListener('dragleave', (e) => {
        const zone = sr.querySelector('.fu-zone');
        if (zone) zone.classList.remove('fu-zone--dragover');
      });

      // Handle file drop
      sr.addEventListener('drop', (e) => {
        if (this._bool('disabled')) return;
        e.preventDefault();
        const zone = sr.querySelector('.fu-zone');
        if (zone) zone.classList.remove('fu-zone--dragover');
        if (e.dataTransfer && e.dataTransfer.files.length > 0) {
          this._addFiles(e.dataTransfer.files);
        }
      });

      // Native file input: user selects via OS picker
      sr.addEventListener('change', (e) => {
        if (e.target.classList.contains('fu-input')) {
          this._addFiles(e.target.files);
          // Reset so the same file can be re-selected in a subsequent interaction
          e.target.value = '';
        }
      });
    }

    // ─── Main render — builds zone/button + file-list container ───────────

    // Constructs the zone or button HTML and injects it with the shared CSS.
    // Does not touch this._files — call _renderFileList() separately.
    _render() {
      const variant  = this._attr('variant', 'drop-zone');
      const multiple = this._bool('multiple');
      const accept   = this._attr('accept');
      const maxMB    = this._attr('max-size-mb', '10');
      const disabled = this._bool('disabled');

      // Hidden native file input — receives OS picker selections and drop events
      // aria-hidden because all accessible interaction goes through zone/button
      var inputAttrs = [
        'type="file"',
        'class="fu-input"',
        'tabindex="-1"',
        'aria-hidden="true"',
        multiple ? 'multiple' : '',
        accept   ? ('accept="' + accept + '"')  : '',
      ].filter(Boolean).join(' ');

      // Cloud upload SVG — from ui-icons/file/cloud_upload/materialiconssharp/24px.svg
      // Used at 24px in the drop-zone, 20px in the button variant
      var cloudPath = 'M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM14 13v4h-4v-4H7l5-5 5 5h-3z';

      var mainHTML = '';

      if (variant === 'button') {
        // Button variant: compact secondary-style ADS button
        var btnDisAttr = disabled ? ' disabled aria-disabled="true"' : '';
        var btnClass   = 'fu-btn' + (disabled ? ' fu-btn--disabled' : '');
        mainHTML = (
          '<button class="' + btnClass + '" part="button" type="button"' + btnDisAttr + '>' +
          '<svg class="fu-btn__icon" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
          '<path d="' + cloudPath + '"/></svg>' +
          'Upload files' +
          '</button>'
        );
      } else {
        // Drop-zone variant (default): bordered rectangular area with icon, text, and browse button.
        // Requires ads-spec-button.js to be loaded before this script.
        // Upload icon from ui-icons/file/file_upload/materialiconssharp/24px.svg
        var headline    = this._attr('headline', 'Upload or drag & drop a file here.');
        var description = this._attr('description', 'JPEG, .PNG, .MP4, .PDF, .DOCX, .XLSX, .CSV, .PPT, .TXT formats, up to 100 MB.');
        var zoneClass   = 'fu-zone' + (disabled ? ' fu-zone--disabled' : '');
        var btnDisAttr  = disabled ? ' disabled' : '';
        mainHTML = (
          '<div class="' + zoneClass + '" part="zone">' +
          // Cloud upload icon — matches the button variant; from ui-icons/file/cloud_upload/materialiconssharp/24px.svg
          '<svg class="fu-zone__icon" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
          '<path d="' + cloudPath + '"/></svg>' +
          '<div class="fu-zone__text">' +
          '<span class="fu-zone__label">' + this._esc(headline) + '</span>' +
          '<span class="fu-zone__sublabel">' + this._esc(description) + '</span>' +
          '</div>' +
          // Native button instead of ads-button — avoids shadow-in-shadow slot rendering issues
          '<button class="fu-zone__btn" type="button"' + btnDisAttr + '>Upload file</button>' +
          '</div>'
        );
      }

      // Assemble shadow DOM: styles + hidden input + zone/button + empty file-list
      this.shadowRoot.innerHTML = (
        this._css() +
        '<div class="fu-wrapper">' +
        '<input ' + inputAttrs + ' />' +
        mainHTML +
        '<div class="fu-file-list" part="file-list"></div>' +
        '</div>'
      );
    }

    // ─── File list render — updates only the .fu-file-list container ───────

    // Rebuilds just the file list items based on this._files.
    // Called after _addFiles, _removeFile, and status transitions.
    // Because _render() leaves .fu-file-list in the DOM, this doesn't
    // disturb zone/button elements or their listeners.
    _renderFileList() {
      var container = this.shadowRoot.querySelector('.fu-file-list');
      if (!container) return;

      if (this._files.length === 0) {
        container.innerHTML = '';
        return;
      }

      // Icon paths — from materialiconssharp library
      var checkPath  = 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z';
      var errorPath  = 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z';
      var clearPath  = 'M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z';

      var self = this;
      var items = this._files.map(function (entry, i) {
        var file    = entry.file;
        var status  = entry.status;

        // CSS modifier class drives visual state
        var itemClass = 'fu-file-item ' + (
          status === 'loading' ? 'fu-file-item--loading' :
          status === 'error'   ? 'fu-file-item--error'   :
          'fu-file-item--done'
        );

        // Status indicator — spinner (loading), check icon (done), error icon (error)
        // Error icon gets --global-border-color-critical via .fu-icon--error class.
        // Text never gets status colour — per ADS status colour rule.
        var statusIcon = '';
        if (status === 'loading') {
          // CSS-animated spinner ring — no external SVG needed
          statusIcon = '<span class="fu-spinner" role="status" aria-label="Uploading ' + self._escapeAttr(file.name) + '"></span>';
        } else if (status === 'done') {
          statusIcon = (
            '<svg class="fu-icon fu-icon--done" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
            '<path d="' + checkPath + '"/></svg>'
          );
        } else {
          // error: icon gets critical colour; the text label below stays body-primary
          statusIcon = (
            '<svg class="fu-icon fu-icon--error" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
            '<path d="' + errorPath + '"/></svg>'
          );
        }

        // Second line: error message OR file size (both use body-secondary color)
        var secondLine = status === 'error'
          ? '<span class="fu-file-item__error">File exceeds maximum size</span>'
          : '<span class="fu-file-item__size">' + self._formatSize(file.size) + '</span>';

        // Full HTML-escape for both the attribute and the visible text — file
        // names are attacker-controllable and were previously rendered raw.
        var safeName = self._escapeAttr(file.name);
        var escapedName = self._esc(file.name);

        return (
          '<div class="' + itemClass + '">' +
            '<div class="fu-file-item__left">' +
              statusIcon +
              '<div class="fu-file-item__info">' +
                '<span class="fu-file-item__name" title="' + safeName + '">' + escapedName + '</span>' +
                secondLine +
              '</div>' +
            '</div>' +
            '<button class="fu-remove-btn" aria-label="Remove file" data-index="' + i + '" type="button">' +
              '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
              '<path d="' + clearPath + '"/></svg>' +
            '</button>' +
          '</div>'
        );
      });

      container.innerHTML = items.join('');
    }

    // ─── Shadow DOM styles ─────────────────────────────────────────────────
    // All token values that are px lengths use var(--token).
    // CSS custom properties cascade through shadow boundaries automatically from
    // spec-tokens.css — no extra wiring needed.
    _css() {
      return `<style>
        /* ── Host element ────────────────────────────────────────────────── */
        :host {
          display: block;
        }

        /* ── Outer wrapper — vertical stack: zone/button + file list ─────── */
        .fu-wrapper {
          display: flex;
          flex-direction: column;
          gap: var(--spacing-8, 8px);
          width: 100%;
          max-width: var(--form-input-max-width, 848px);
        }

        /* ── Hidden native file input ─────────────────────────────────────── */
        /* Visually hidden but kept in the accessibility tree for picker activation */
        .fu-input {
          display: none;
        }

        /* ─────────────────────────────────────────────────────────────────── */
        /* DROP-ZONE VARIANT                                                   */
        /* ─────────────────────────────────────────────────────────────────── */

        .fu-zone {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          /* 16px between icon, text block, and button — semantic/gap/sm */
          gap: var(--global-gap-sm, 16px);
          /* 40px padding on all sides — semantic/gap/xl */
          padding: var(--spacing-40, 40px);
          /* 1px dashed border in neutral-300 (rested state) */
          border: 1px dashed var(--global-border-color-300);
          background-color: var(--global-background-surface-primary);
          cursor: pointer;
          text-align: center;
          /* Square corners per ADS */
          border-radius: var(--global-corners-square, 0px);
          /* Motion: --duration-* tokens already resolve to a time (e.g. 150ms) in
             spec-tokens.css, so they are used directly. Wrapping them in
             calc(... * 1ms) multiplies time by time, which is invalid CSS and
             silently drops the whole transition declaration
             (drop-zone and button hover/focus would snap). */
          transition:
            border-color var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1)),
            border-width var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1)),
            background-color var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1));
          outline: none;
          box-sizing: border-box;
        }

        /* Hover state — border darkens to neutral-400; secondary background */
        .fu-zone:hover {
          border-color: var(--global-border-color-400);
          background-color: var(--global-background-surface-secondary);
        }

        /* Dragover state — 4px dashed brand purple, secondary background */
        .fu-zone--dragover {
          border: 4px dashed var(--color-brand-core-400);
          background-color: var(--global-background-surface-secondary);
        }

        /* Disabled state — muted appearance, no pointer, no hover */
        .fu-zone--disabled {
          border-color: var(--global-border-color-200);
          background-color: var(--global-background-surface-secondary);
          cursor: not-allowed;
          opacity: 0.5;
        }
        .fu-zone--disabled:hover,
        .fu-zone--disabled.fu-zone--dragover {
          border-color: var(--global-border-color-200);
          background-color: var(--global-background-surface-secondary);
        }

        /* Upload icon — brand purple fill */
        .fu-zone__icon {
          color: var(--color-brand-core-400);
          flex-shrink: 0;
        }

        /* Text container — headline + description stacked with 4px gap */
        .fu-zone__text {
          display: flex;
          flex-direction: column;
          gap: var(--spacing-4, 4px);
          text-align: center;
          width: 100%;
        }

        /* Headline — body/lg semibold, matching Figma "Upload or drag & drop" treatment */
        .fu-zone__label {
          font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
          font-size: var(--typeramp-body-lg-font-size, 18px);
          line-height: var(--typeramp-body-lg-line-height, 28px);
          font-weight: var(--font-weight-semibold);
          letter-spacing: calc(-0.18 * 1px);
          color: var(--global-text-body-color-primary);
        }

        /* Description — body/sm, tertiary text colour */
        .fu-zone__sublabel {
          font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
          font-size: var(--typeramp-body-sm-font-size, 14px);
          line-height: var(--typeramp-body-sm-line-height, 22px);
          font-weight: var(--font-weight-regular);
          color: var(--global-text-body-color-tertiary, var(--global-text-body-color-secondary));
        }

        /* ─── Drop-zone upload button ────────────────────────────────────── */
        /* Native <button> styled as ADS secondary SM. Using a native button
           avoids shadow-in-shadow slot rendering issues with <ads-button>. */

        .fu-zone__btn {
          display: inline-flex;
          align-items: center;
          padding:
            var(--spacing-8, 8px)
            var(--spacing-16, 16px);
          font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
          font-size:      var(--typeramp-body-sm-font-size, 14px);
          line-height:    var(--typeramp-body-sm-line-height, 22px);
          font-weight:    var(--button-general-text-font-weight, 600);
          letter-spacing: var(--button-general-text-letter-spacing, -0.16px);
          color:            var(--button-secondary-text-brand-rested);
          background-color: var(--button-secondary-background-brand-rested);
          border: var(--button-general-border-width, 1px) solid var(--button-secondary-border-brand-rested);
          border-radius: var(--button-general-corners, 0px);
          cursor: pointer;
          outline: none;
          box-sizing: border-box;
          transition:
            color           var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1)),
            border-color    var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1)),
            background-color var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1));
        }

        .fu-zone__btn:hover:not(:disabled) {
          color:            var(--button-secondary-text-brand-hover);
          border-color:     var(--button-secondary-border-brand-hover);
          background-color: var(--button-secondary-background-brand-hover);
        }

        .fu-zone__btn:focus-visible {
          box-shadow:
            var(--focusblock-glow, 0 0 1px 2px rgba(161, 0, 255, 0.25)),
            0 0 0 var(--focusblock-outline-inner-border, 2px) var(--focusblock-outline-inner-color),
            0 0 0 var(--focusblock-outline-outer-spread, 4px) var(--focusblock-outline-outer-color-brand);
        }

        .fu-zone__btn:disabled {
          color:            var(--button-secondary-text-brand-inactive);
          border-color:     var(--button-secondary-border-brand-inactive, transparent);
          background-color: var(--button-secondary-background-brand-inactive);
          cursor: not-allowed;
          opacity: 0.5;
        }

        /* ─────────────────────────────────────────────────────────────────── */
        /* BUTTON VARIANT                                                       */
        /* Uses ADS secondary button tokens — brand colour set                  */
        /* ─────────────────────────────────────────────────────────────────── */

        .fu-btn {
          display: inline-flex;
          align-items: center;
          gap: var(--button-general-icon-spacing, 8px);
          padding:
            var(--button-general-padding-vertical, 8px)
            var(--button-general-padding-horizontal, 24px);
          min-height: var(--button-general-height-md, 48px);
          min-width: var(--button-general-min-width-md, 80px);
          font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
          font-size: var(--button-general-text-md-size, 16px);
          line-height: var(--button-general-text-md-line-height, 16px);
          font-weight: var(--button-general-text-font-weight);
          letter-spacing: var(--button-general-text-letter-spacing, -0.16px);
          /* Secondary brand border and text colours */
          color: var(--button-secondary-text-brand-rested);
          background-color: var(--button-secondary-background-brand-rested);
          border: var(--button-general-border-width, 1px) solid var(--button-secondary-border-brand-rested);
          border-radius: var(--button-general-corners, 0px);
          cursor: pointer;
          outline: none;
          box-sizing: border-box;
          transition:
            color var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1)),
            border-color var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1)),
            background-color var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1));
        }

        .fu-btn:hover:not(.fu-btn--disabled) {
          color: var(--button-secondary-text-brand-hover);
          border-color: var(--button-secondary-border-brand-hover);
          background-color: var(--button-secondary-background-brand-hover);
        }

        /* Two-layer focus ring on keyboard focus */
        .fu-btn:focus-visible {
          box-shadow:
            var(--focusblock-glow, 0 0 1px 2px rgba(161, 0, 255, 0.25)),
            0 0 0 var(--focusblock-outline-inner-border, 2px) var(--focusblock-outline-inner-color),
            0 0 0 var(--focusblock-outline-outer-spread, 4px) var(--focusblock-outline-outer-color-brand);
        }

        /* Disabled state */
        .fu-btn--disabled,
        .fu-btn:disabled {
          color: var(--button-secondary-text-brand-inactive);
          border-color: var(--button-secondary-border-brand-inactive, transparent);
          background-color: var(--button-secondary-background-brand-inactive);
          cursor: not-allowed;
          opacity: 0.5;
        }

        /* Upload icon inside button */
        .fu-btn__icon {
          flex-shrink: 0;
        }

        /* ─────────────────────────────────────────────────────────────────── */
        /* FILE LIST                                                            */
        /* ─────────────────────────────────────────────────────────────────── */

        /* Vertical stack — each item separated by a top border */
        .fu-file-list {
          display: flex;
          flex-direction: column;
          width: 100%;
        }

        /* Individual file row: left (status icon + info) + right (remove button) */
        .fu-file-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: var(--spacing-12, 12px);
          padding: var(--spacing-12, 12px) 0;
          border-bottom: 1px solid var(--global-border-color-200);
        }

        /* First file item — add top border too so the list has full enclosure */
        .fu-file-item:first-child {
          border-top: 1px solid var(--global-border-color-200);
        }

        /* Left section — status icon + filename/size stack */
        .fu-file-item__left {
          display: flex;
          align-items: center;
          gap: var(--spacing-8, 8px);
          flex: 1;
          min-width: 0; /* Allows text truncation to work inside flex */
        }

        /* Info stack — filename on top, size/error below */
        .fu-file-item__info {
          display: flex;
          flex-direction: column;
          gap: 2px;
          min-width: 0;
          flex: 1;
        }

        /* Filename — truncates with ellipsis if too long */
        .fu-file-item__name {
          font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
          font-size: var(--typeramp-body-md-font-size, 16px);
          line-height: var(--typeramp-body-md-line-height, 24px);
          font-weight: var(--font-weight-regular);
          color: var(--global-text-body-color-primary);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        /* File size — secondary muted text */
        .fu-file-item__size {
          font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
          font-size: var(--typeramp-body-sm-font-size, 14px);
          line-height: var(--typeramp-body-sm-line-height, 22px);
          font-weight: var(--font-weight-regular);
          color: var(--global-text-body-color-secondary);
        }

        /* Error message text — uses primary body colour.
           Status colour rule: ONLY the icon gets the critical colour, never text. */
        .fu-file-item__error {
          font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
          font-size: var(--typeramp-body-sm-font-size, 14px);
          line-height: var(--typeramp-body-sm-line-height, 22px);
          font-weight: var(--font-weight-regular);
          color: var(--global-text-body-color-primary);
        }

        /* ─── Status icons ────────────────────────────────────────────────── */

        /* Generic icon — inherits currentColor (body-primary) by default */
        .fu-icon {
          flex-shrink: 0;
        }

        /* Done state: no special colour override — neutral check icon */
        .fu-icon--done {
          color: var(--global-text-body-color-secondary);
        }

        /* Error state: critical colour on the icon ONLY — text stays neutral */
        .fu-icon--error {
          color: var(--global-border-color-critical);
        }

        /* ─── CSS spinner for the loading state ───────────────────────────── */

        /* Rotating ring — brand border top, neutral border rest */
        .fu-spinner {
          display: inline-block;
          width: 20px;
          height: 20px;
          border: 2px solid var(--global-border-color-200);
          border-top-color: var(--global-border-color-focus);
          border-radius: 50%;
          flex-shrink: 0;
          animation: fu-spin 700ms linear infinite;
        }

        @keyframes fu-spin {
          to { transform: rotate(360deg); }
        }

        /* ─── Remove button ───────────────────────────────────────────────── */

        .fu-remove-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 32px;
          height: 32px;
          padding: 0;
          border: none;
          background: transparent;
          color: var(--global-text-body-color-secondary);
          cursor: pointer;
          border-radius: var(--global-corners-square, 0px);
          flex-shrink: 0;
          outline: none;
          transition:
            color var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1));
        }

        .fu-remove-btn:hover {
          color: var(--global-text-body-color-primary);
        }

        .fu-remove-btn:focus-visible {
          box-shadow:
            var(--focusblock-glow, 0 0 1px 2px rgba(161, 0, 255, 0.25)),
            0 0 0 var(--focusblock-outline-inner-border, 2px) var(--focusblock-outline-inner-color),
            0 0 0 var(--focusblock-outline-outer-spread, 4px) var(--focusblock-outline-outer-color-brand);
        }

        /* ─── Reduced motion ──────────────────────────────────────────────── */

        @media (prefers-reduced-motion: reduce) {
          .fu-zone,
          .fu-btn,
          .fu-remove-btn {
            transition-duration: 0.01ms !important;
          }
          .fu-spinner {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
          }
        }
      </style>`;
    }
  }

  customElements.define('ads-file-upload', AdsFileUpload);
})();
