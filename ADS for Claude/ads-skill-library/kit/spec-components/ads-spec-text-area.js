// ads-spec-text-area.js
//
// ⚠️  This is a spec/prototype implementation for documentation and design
//     review purposes only. It is NOT the production web component.
//
//     If a Lit + TypeScript implementation exists in the ADS package
//     (@accenture/ads-web-components), use that instead — it is the
//     authoritative, tested, and supported version for production use.
// Native web component for <ads-text-area>.
// Mirrors the Storybook ADS Text Area component — same token system as ads-spec-text-field.js
// but uses a <textarea> instead of <input>, with auto-resize and optional row cap.
// Registers one custom element: ads-text-area.
//
// Scrollbar: When the textarea overflows (content exceeds max-rows or the user drags
// the resize handle smaller than the content), the native browser scrollbar is replaced
// with ADS scrollbar styling. Webkit scrollbar pseudo-elements (Chrome/Edge/Safari) use
// the same brand-variant tokens as <ads-scrollbar>. Firefox uses scrollbar-color/width.
//
// Resize handle: The bottom-right resize grip is styled with brand purple:
//   Light mode — --color-brand-300 (#A100FF, Core Purple 300)
//   Dark mode  — --color-brand-200 (#C2A3FF, Core Purple 200)
//
// Usage:
//   <ads-text-area label="Description" rows="4" placeholder="Enter details…"></ads-text-area>
//   <ads-text-area label="Notes" required hint-text="Up to 500 characters"></ads-text-area>
//   <ads-text-area label="Feedback" critical error-text="This field is required"></ads-text-area>
//   <ads-text-area label="Bio" max-rows="8" rows="3"></ads-text-area>

/* ── Theme resolution ───────────────────────────────────────────────────────
   Shared snippet — identical in every component that styles itself per theme.
   :host-context([data-theme="dark"]) matches ANY dark ancestor, so a light area
   inside a dark page (a demo pinned to Light on a dark hub) would still get dark
   styling. Instead each component sets data-ads-theme="light|dark" on itself from
   its nearest data-theme — itself, then its ancestors (through shadow roots), then
   <html> — and styles :host([data-ads-theme="dark"]). One observer keeps every
   watching component current when any data-theme changes. */
if (!window.adsTheme) {
  const watched = new Set();
  const resolve = (el) => {
    for (let n = el; n; ) {
      if (n.nodeType === 1 && n.hasAttribute('data-theme')) return n.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const root = n.parentElement ? null : n.getRootNode();
      n = n.parentElement || (root && root.host) || null;
    }
    return 'light';
  };
  const apply = (el) => { const t = resolve(el); if (el.getAttribute('data-ads-theme') !== t) el.setAttribute('data-ads-theme', t); };
  let queued = false;
  new MutationObserver(() => {
    if (queued) return;
    queued = true;
    queueMicrotask(() => { queued = false; watched.forEach(apply); });
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'], subtree: true });
  window.adsTheme = {
    resolve,
    watch(el)   { watched.add(el); apply(el); },
    unwatch(el) { watched.delete(el); },
  };
}


(function () {
  // Guard: skip registration if the element already exists (e.g. script loaded twice).
  if (customElements.get('ads-text-area')) return;

  class AdsTextArea extends HTMLElement {

    // Observed attributes trigger attributeChangedCallback when set or removed.
    static get observedAttributes() {
      return [
        'label',          // Label text above the textarea
        'rows',           // Initial row count — sets starting height (default: 3)
        'max-rows',       // Optional: caps auto-resize growth at this many rows
        'label-appendix', // Secondary label text — styled as optional/supplementary
        'hint-text',      // Helper text shown below the textarea
        'error-text',     // Error message shown above hint-text when critical
        'critical',       // Boolean — sets the error/critical validation state
        'success',        // Boolean — sets the success validation state
        'required',       // Boolean — adds required asterisk and aria-required
        'disabled',       // Boolean — sets the inactive (disabled) state
        'placeholder',    // Placeholder text inside the textarea
        'value',          // Default textarea value
        'name',           // Form field name attribute
        'textarea-id'     // id for the <textarea>; auto-generated if not set
      ];
    }

    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
      // Generate a unique id for the internal <textarea> so label[for] always works,
      // even when multiple instances are on the same page without an explicit textarea-id.
      this._uid = 'ads-ta-' + Math.random().toString(36).slice(2, 9);
    }

    disconnectedCallback() { if (window.adsTheme) window.adsTheme.unwatch(this); }

    connectedCallback() {
      if (window.adsTheme) window.adsTheme.watch(this);
      this._render();
    }

    // Re-render whenever a watched attribute changes value.
    attributeChangedCallback(name, old, val) {
      if (this.shadowRoot.innerHTML !== '' && old !== val) {
        this._render();
      }
    }

    // ─── Attribute helpers ────────────────────────────────────────────────────

    // Returns true if the boolean attribute is present (any value, including "").
    _bool(name) { return this.hasAttribute(name); }

    // Returns the attribute's string value, or `def` if not set.
    _attr(name, def = '') {
      const v = this.getAttribute(name);
      return v !== null ? v : def;
    }

    // ─── Main render — builds the full shadow DOM ─────────────────────────────
    _render() {
      const label      = this._attr('label');
      // rows: how many text rows to show at rest. Parsed to int; default 3.
      const rows       = Math.max(1, parseInt(this._attr('rows', '3'), 10) || 3);
      // max-rows: optional ceiling on auto-resize growth. null means unlimited.
      const maxRows    = this._attr('max-rows') ? Math.max(1, parseInt(this._attr('max-rows'), 10) || 0) : null;
      const appendix   = this._attr('label-appendix');
      const hintText   = this._attr('hint-text');
      const errorText  = this._attr('error-text');
      const critical   = this._bool('critical');
      const success    = this._bool('success');
      const required   = this._bool('required');
      const disabled   = this._bool('disabled');
      const placeholder = this._attr('placeholder');
      const value      = this._attr('value');
      const name       = this._attr('name');
      const textareaId = this._attr('textarea-id') || this._uid;

      // Validation state drives a CSS modifier class on the textarea.
      // critical takes priority if both states are somehow set simultaneously.
      const stateClass = critical ? 'ads-error' : (success ? 'ads-success' : '');

      // ARIA: build aria-describedby to reference error and/or hint spans.
      const errorId    = textareaId + '-error';
      const hintId     = textareaId + '-hint';
      const describedBy = [
        errorText ? errorId : '',
        hintText  ? hintId  : ''
      ].filter(Boolean).join(' ');

      // Label inner HTML: required asterisk (aria-hidden) + label text + optional appendix.
      const labelContent = [
        required ? '<span class="ads-required-mark" aria-hidden="true">*</span>' : '',
        label,
        appendix ? `<span class="ads-label-appendix">${appendix}</span>` : ''
      ].join('');

      // Build the textarea attribute string.
      // value is injected as element text content (between tags), not via an attribute,
      // because that is how <textarea> works in HTML.
      const taAttrs = [
        `class="ads-form-control${stateClass ? ' ' + stateClass : ''}"`,
        `id="${textareaId}"`,
        // rows provides the native browser initial-height hint. The JS auto-resize will
        // also enforce a min-height after styles are applied, but rows is kept for
        // progressive enhancement (works before JS fires).
        `rows="${rows}"`,
        name        ? `name="${name}"` : '',
        placeholder ? `placeholder="${placeholder}"` : '',
        disabled    ? 'disabled' : '',
        required    ? 'required aria-required="true"' : '',
        critical    ? 'aria-invalid="true"' : '',
        describedBy ? `aria-describedby="${describedBy}"` : ''
      ].filter(Boolean).join(' ');

      // Escape value for safe injection as textarea text content.
      // Unlike <input value="…">, textarea content is the element's text node,
      // so HTML-special characters must be escaped manually.
      const safeValue = value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

      this.shadowRoot.innerHTML = `
        ${this._styles()}
        <div class="ads-ta-wrapper">

          <label class="ads-form-label" for="${textareaId}">${labelContent}</label>

          <textarea ${taAttrs}>${safeValue}</textarea>

          ${errorText ? `
          <span class="ads-form-error-text" id="${errorId}" role="alert">
            <!-- Material Sharp alert/error — same icon as ads-text-field -->
            <svg class="ads-error-icon" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
            </svg>${errorText}
          </span>` : ''}

          ${hintText ? `<span class="ads-form-helper" id="${hintId}">${hintText}</span>` : ''}

        </div>
      `;

      // ── Wire up textarea behaviours ───────────────────────────────────────

      const textarea = this.shadowRoot.querySelector('textarea');
      if (!textarea) return;

      // Auto-resize: grows (and optionally caps) the textarea to fit content.
      //
      // Why height='auto' first: setting height to 'auto' removes the previously
      // set explicit pixel height, allowing the browser to recalculate scrollHeight
      // correctly. Without this reset, scrollHeight never shrinks when content is
      // deleted — the textarea would only ever grow.
      const autoResize = () => {
        textarea.style.height = 'auto';
        // The textarea is box-sizing: border-box, so its height includes the
        // top and bottom borders, but scrollHeight does not. Without adding them
        // every resize landed 2px short: the content overflowed, the (styled,
        // always-visible) scrollbar appeared, took width, re-wrapped the text
        // onto another line, and the field never caught up while typing.
        const computed  = getComputedStyle(textarea);
        const borders   = parseFloat(computed.borderTopWidth) + parseFloat(computed.borderBottomWidth);
        const newHeight = textarea.scrollHeight + borders;

        if (maxRows) {
          // Cap height at max-rows by measuring the actual rendered line-height and
          // padding from getComputedStyle. This is more reliable than using token
          // values directly because the browser already did the calc() for us.
          const lineHeight  = parseFloat(computed.lineHeight);
          const paddingTop  = parseFloat(computed.paddingTop);
          const paddingBottom = parseFloat(computed.paddingBottom);
          const maxHeight   = (maxRows * lineHeight) + paddingTop + paddingBottom + borders;

          if (newHeight > maxHeight) {
            // Content exceeds the cap — lock to maxHeight and let overflow scroll.
            textarea.style.height    = maxHeight + 'px';
            textarea.style.overflowY = 'auto';
          } else {
            // Content fits — grow freely, no scrollbar needed.
            textarea.style.height    = newHeight + 'px';
            textarea.style.overflowY = 'hidden';
          }
        } else {
          // No cap — grow without limit. CSS overflow-y:auto handles the case where
          // the user manually drags the resize handle to a smaller height.
          textarea.style.height = newHeight + 'px';
        }
      };

      // A max-rows field manages its own height and scrolls at the cap, so it
      // never shows the resize grip — manual dragging would only fight the cap.
      if (maxRows) textarea.style.resize = 'none';

      // Input event: resize the textarea, then fire the public event.
      textarea.addEventListener('input', (e) => {
        autoResize();
        this.dispatchEvent(new CustomEvent('adsTextAreaInput', {
          bubbles: true, composed: true,
          detail: { value: e.target.value }
        }));
      });

      // Change event: fires on blur after the value has changed. No resize needed
      // here (input already handles it), but we still emit the custom event so
      // consumers can react to the committed value.
      textarea.addEventListener('change', (e) => {
        this.dispatchEvent(new CustomEvent('adsTextAreaChange', {
          bubbles: true, composed: true,
          detail: { value: e.target.value }
        }));
      });

      // Initial sizing: run once in the next frame so that shadow DOM styles
      // (token calc()s, padding, line-height) are fully resolved before we
      // read getComputedStyle. Without requestAnimationFrame, computed values
      // may still be zero or incorrect.
      requestAnimationFrame(() => {
        // Enforce min-height from the rows attribute using measured dimensions.
        // This keeps the textarea at least `rows` tall even after JS takes over
        // setting explicit heights (the HTML rows attribute is overridden by
        // inline style on the first auto-resize call).
        const computed     = getComputedStyle(textarea);
        const lineHeight   = parseFloat(computed.lineHeight);
        const paddingTop   = parseFloat(computed.paddingTop);
        const paddingBottom = parseFloat(computed.paddingBottom);
        textarea.style.minHeight = (rows * lineHeight + paddingTop + paddingBottom) + 'px';

        // If a default value was provided, auto-resize immediately so the textarea
        // starts at the correct height rather than showing at the rows-based
        // minimum and jumping on first interaction.
        if (value) {
          autoResize();
        }
      });
    }

    // ─── Shadow DOM styles ─────────────────────────────────────────────────────
    // Token values use var(--token) because the ADS token system
    // (spec-tokens.css) stores px lengths — e.g. spacing-12: 12, border-width: 1.
    // CSS custom properties cascade through shadow boundaries automatically,
    // so all --form-input-*, --form-label-*, --typeramp-*, and --focusblock-*
    // tokens resolve here without any extra wiring.
    _styles() {
      return `<style>
        /* ── Host element ──────────────────────────────────────────────────── */
        :host {
          display: block;
        }

        /* ── Outer wrapper — vertical stack of label / textarea / feedback ── */
        .ads-ta-wrapper {
          display: flex;
          flex-direction: column;
          max-width: var(--form-input-max-width);
          width: 100%;
        }

        /* ── Label ─────────────────────────────────────────────────────────── */
        /* Textarea always uses uitext-md tokens — there are no sm/lg size
           variants for this component (unlike text-field). */
        .ads-form-label {
          display: block;
          font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
          font-size: var(--form-label-text-sm-font-size, 14px);
          line-height: var(--form-label-text-sm-line-height, 20px);
          letter-spacing: var(--form-label-text-sm-letter-spacing, -0.16px);
          font-weight: var(--form-label-text-font-weight);
          color: var(--form-label-text-color-primary);
          /* 12px gap between label and textarea, driven by --form-label-spacing */
          margin-bottom: var(--form-label-spacing);
        }

        /* Required asterisk — accent red, independent from label color */
        .ads-required-mark {
          color: var(--form-label-requiredmark-color);
          font-weight: var(--form-label-requiredmark-font-weight);
          margin-right: 2px;
        }

        /* Label appendix — "(Optional)" etc., muted neutral-400 weight */
        .ads-label-appendix {
          color: var(--form-label-text-color-optional);
          font-weight: var(--font-weight-regular);
          margin-left: 4px;
        }

        /* ── Textarea element ───────────────────────────────────────────────── */
        /* Shares .ads-form-control with text-field for visual consistency.
           Body-md typography is always used (no size variants for textarea). */
        .ads-form-control {
          font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
          font-size: var(--typeramp-body-md-font-size);
          line-height: var(--typeramp-body-md-line-height);
          letter-spacing: var(--typeramp-body-md-letter-spacing);
          font-weight: var(--font-weight-regular);
          color: var(--form-input-text-color-rested);
          display: block;
          width: 100%;
          padding: var(--form-input-padding-vertical) var(--form-input-padding-horizontal);
          /* ADS inputs are square-cornered (--global-corners-square = 0) */
          border-radius: var(--form-input-corners);
          /* Top/left/right use neutral-200 — a subtle containment border.
             Bottom uses the stronger rested token as a visual underline emphasis. */
          border: var(--form-input-border) solid var(--global-border-color-200);
          border-bottom-color: var(--form-input-border-rested);
          background-color: var(--form-input-background-rested);
          background-clip: padding-box;
          -webkit-appearance: none;
          -moz-appearance: none;
          appearance: none;
          transition: border-color var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1)), box-shadow var(--duration-fast, 150ms) var(--easing-standard, cubic-bezier(0, 0, 0.58, 1));
          outline: none;
          box-sizing: border-box;

          /* ── Textarea-specific sizing behaviour ──────────────────────── */
          /* Allow vertical resize only — horizontal resize would break layout grids. */
          resize: vertical;
          /* overflow-y: auto keeps scrollbars available when the user manually drags
             the resize handle smaller than the content height. The JS auto-resize
             overrides this to hidden while growing under max-rows. */
          overflow-y: auto;
          /* min-height is set via JS in requestAnimationFrame once computed styles
             are available — the inline style takes precedence over this declaration.
             This fallback prevents a completely collapsed textarea if JS is slow. */
          min-height: 0;

          /* ── ADS Scrollbar — Firefox ────────────────────────────────── */
          /* scrollbar-color/scrollbar-width are set on the scrolling element
             itself (not a pseudo-element) per the Firefox standard. Uses the
             same tokens as <ads-scrollbar variant="neutral">. */
          scrollbar-width: thin;
          scrollbar-color: var(--scrollbar-slider-background-neutral-rested) var(--scrollbar-background);
        }

        /* ── ADS Scrollbar — webkit (Chrome / Edge / Safari) ────────────────
           Applied directly to the textarea because it manages its own overflow.
           Uses the same neutral-variant tokens as <ads-scrollbar variant="neutral"
           size="md"> so the scrollbar reads as a quiet, non-branded affordance. */
        .ads-form-control::-webkit-scrollbar {
          width: var(--scrollbar-slider-width, 8px);
        }

        .ads-form-control::-webkit-scrollbar-track {
          background:    var(--scrollbar-background);
          border-radius: 0;
        }

        .ads-form-control::-webkit-scrollbar-thumb {
          background:    var(--scrollbar-slider-background-neutral-rested);
          border-radius: 0;
          border:        0;
          min-height:    var(--scrollbar-slider-height-md, 48px);
        }

        .ads-form-control::-webkit-scrollbar-thumb:hover {
          background: var(--scrollbar-slider-background-neutral-hover);
        }

        .ads-form-control::-webkit-scrollbar-thumb:active {
          background: var(--scrollbar-slider-background-neutral-selected);
        }

        /* ── Resize handle — triangle ─────────────────────────────────────────
           linear-gradient at 135deg (top-left → bottom-right): the top-left
           half is transparent; the bottom-right half is brand purple. This
           produces a right-triangle whose two legs run flush with the bottom
           and right edges of the textarea corner.
           Light: --color-brand-300 (#A100FF) / Dark: --color-brand-200 (#C2A3FF). */
        .ads-form-control::-webkit-resizer {
          background: linear-gradient(
            135deg,
            transparent 50%,
            var(--color-brand-300, #A100FF) 50%
          );
        }

        :host([data-ads-theme="dark"]) .ads-form-control::-webkit-resizer {
          background: linear-gradient(
            135deg,
            transparent 50%,
            var(--color-brand-200, #C2A3FF) 50%
          );
        }

        /* Hover — background + border shift. Not while focused: Focus keeps
           the Rested colours (Figma: every Focus variant uses its rested
           colours, and only the Focus Block ring signals focus).
           :where() keeps the specificity of a plain :hover, so the Critical /
           Success rules below still win over it. */
        .ads-form-control:hover:where(:not(:focus)) {
          background-color: var(--form-input-background-hover);
          border-color: var(--form-input-border-hover);
        }

        /* Focus ring — two-layer box-shadow (inner white/transparent + outer brand).
           Scoped to focus-visible so mouse clicks don't show the ring. */
        .ads-form-control:focus-visible {
          box-shadow:
            var(--focusblock-glow, 0 0 1px 2px rgba(161, 0, 255, 0.25)),
            0 0 0 var(--focusblock-outline-inner-border) var(--focusblock-outline-inner-color),
            0 0 0 var(--focusblock-outline-outer-spread) var(--focusblock-outline-outer-color-brand);
        }

        /* Success and Critical states — rested background (white in light mode;
           neutral-500 in dark, matching the old dark status fill) with only the
           bottom border carrying the status colour. Top / left / right borders
           use the Rested colour (--global-border-color-200, Figma
           Form/Input/Border/Top/Color/Rested), also on focus, as the
           Figma Text Area Critical / Success variants do — same as ads-text-field.
           This rule comes after :hover, so it wins the equal-specificity tie;
           Hover is handled just below.
           The shared --form-input-background-success/-critical tokens are left
           in spec-tokens.css but no form field reads them now. */
        .ads-form-control.ads-success {
          background-color: var(--form-input-background-rested);
          border-color: var(--global-border-color-200);
          border-bottom-color: var(--form-input-border-success);
          color: var(--form-input-text-color-typing);
        }

        /* Critical/error state — same treatment, critical bottom border */
        .ads-form-control.ads-error {
          background-color: var(--form-input-background-rested);
          border-color: var(--global-border-color-200);
          border-bottom-color: var(--form-input-border-critical);
          color: var(--form-input-text-color-typing);
        }

        /* Critical / Success Hover — no tint (the rested background above
           holds), and the whole border takes the status bottom-line colour,
           as the Figma Critical Hover / Success Hover variants do. :hover
           adds specificity, so this beats the rested-sides rule above. */
        .ads-form-control.ads-error:hover:not(:disabled):not(:focus) {
          border-color: var(--form-input-border-critical);
        }
        .ads-form-control.ads-success:hover:not(:disabled):not(:focus) {
          border-color: var(--form-input-border-success);
        }

        /* Disabled/inactive state — prevent resize handle too */
        .ads-form-control:disabled {
          background-color: var(--form-input-background-inactive);
          color: var(--form-input-text-color-inactive);
          border-color: var(--form-input-border-inactive);
          cursor: not-allowed;
          resize: none;
        }

        /* ── Error message — shown above hint-text when critical ──────────── */
        .ads-form-error-text {
          display: flex;
          align-items: center;
          gap: 4px;
          margin-top: 4px;
          font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
          font-size: var(--typeramp-body-sm-font-size);
          line-height: var(--typeramp-body-sm-line-height);
          font-weight: var(--font-weight-regular);
          /* ADS status colour rule: the icon carries the status colour, the
             message text stays neutral (body text colour, flips in dark mode). */
          color: var(--global-text-body-color-primary);
        }

        /* The filled icon uses fill="currentColor"; its colour is set here
           (critical) while the message text stays neutral — matches ads-text-field. */
        .ads-error-icon {
          width: 16px;
          height: 16px;
          flex-shrink: 0;
          /* Critical red — critical-300 light, critical-200 dark (via the token). */
          color: var(--global-icon-color-critical, #D60D0D);
        }

        /* ── Hint / helper text ────────────────────────────────────────────── */
        .ads-form-helper {
          margin-top: 4px;
          font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
          font-size: var(--typeramp-body-sm-font-size);
          line-height: var(--typeramp-body-sm-line-height);
          font-weight: var(--font-weight-regular);
          color: var(--form-input-text-color-rested);
        }

        /* ── Inverse — triggered when host is inside [data-mode="inverse"] ── */
        /* Used on gradient or dark surfaces. Input background is transparent so
           the surface shows through; label, border, and text shift to white.
           Top/left/right borders are 40% white (subtle frame); bottom stays full
           white to preserve the rested-state emphasis line — matches ads-text-field. */
        :host-context([data-mode="inverse"]) .ads-form-label {
          color: var(--global-text-body-color-inverse);
        }
        :host-context([data-mode="inverse"]) .ads-label-appendix {
          color: rgba(255, 255, 255, 0.55);
        }
        :host-context([data-mode="inverse"]) .ads-required-mark {
          color: rgba(255, 180, 180, 0.9);
        }
        :host-context([data-mode="inverse"]) .ads-form-control {
          background-color: transparent;
          border-top-color:    rgba(255, 255, 255, 0.4);
          border-left-color:   rgba(255, 255, 255, 0.4);
          border-right-color:  rgba(255, 255, 255, 0.4);
          border-bottom-color: var(--global-border-color-inverse, white);
          color: var(--global-text-body-color-inverse, white);
        }
        :host-context([data-mode="inverse"]) .ads-form-control::placeholder {
          color: rgba(255, 255, 255, 0.5);
        }
        /* Inverse hover — not while focused; inverse Focus keeps the Rested
           frame (transparent fill, 40% white sides, white bottom) + ring. */
        :host-context([data-mode="inverse"]) .ads-form-control:hover:where(:not(:focus)) {
          background-color: rgba(255, 255, 255, 0.08);
          border-color: var(--global-border-color-inverse, white);
        }
        :host-context([data-mode="inverse"]) .ads-form-control:focus-visible {
          box-shadow:
            0 0 0 var(--focusblock-outline-inner-border) rgba(255, 255, 255, 0.3),
            0 0 0 var(--focusblock-outline-outer-spread) rgba(255, 255, 255, 0.7);
        }
        :host-context([data-mode="inverse"]) .ads-form-control:disabled {
          background-color: rgba(255, 255, 255, 0.08);
          border-color: rgba(255, 255, 255, 0.3);
          color: rgba(255, 255, 255, 0.4);
          cursor: not-allowed;
        }
        /* Critical and Success get a dark tinted background in inverse so the
           validation state reads clearly against the dark/gradient surface. */
        /* Top / left / right match inverse Rested (40% white, Figma
           Color/Alpha/White/40); the bottom stays full white. */
        :host-context([data-mode="inverse"]) .ads-form-control.ads-error,
        :host-context([data-mode="inverse"]) .ads-form-control.ads-success {
          border-color:        rgba(255, 255, 255, 0.4);
          border-bottom-color: var(--global-border-color-inverse, white);
        }
        :host-context([data-mode="inverse"]) .ads-form-control.ads-error {
          background-color: var(--color-status-critical-400, #991B1B);
        }
        :host-context([data-mode="inverse"]) .ads-form-control.ads-success {
          background-color: var(--color-status-success-400, #065F46);
        }
        /* Inverse Critical / Success Hover — the whole border takes the inverse
           bottom-line colour (white); the status fill is unchanged. */
        :host-context([data-mode="inverse"]) .ads-form-control.ads-error:hover:not(:disabled):not(:focus),
        :host-context([data-mode="inverse"]) .ads-form-control.ads-success:hover:not(:disabled):not(:focus) {
          border-color: var(--global-border-color-inverse, white);
        }
        :host-context([data-mode="inverse"]) .ads-form-helper {
          color: rgba(255, 255, 255, 0.6);
        }
        /* Inverse: white message text; the icon keeps a (lighter) critical colour
           — matches ads-text-field. */
        :host-context([data-mode="inverse"]) .ads-form-error-text {
          color: var(--global-text-body-color-inverse, white);
        }
        /* Lighter critical icon so it keeps 3:1 contrast on dark / gradient surfaces. */
        :host-context([data-mode="inverse"]) .ads-error-icon {
          color: var(--color-status-critical-200, #F87171);
        }

        /* ── Reduced motion — instant transitions instead of shorter ones ── */
        @media (prefers-reduced-motion: reduce) {
          .ads-form-control {
            transition-duration: 0.01ms !important;
          }
        }
      </style>`;
    }
  }

  customElements.define('ads-text-area', AdsTextArea);
})();
