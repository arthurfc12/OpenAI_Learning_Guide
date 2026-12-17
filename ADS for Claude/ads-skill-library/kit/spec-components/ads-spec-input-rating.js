/**
 * ads-input-rating — Accenture Design System star-rating input web component.
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * Attributes:
 *   value        {number}  — current rating value; 0 = no selection (default)
 *   length       {number}  — total number of stars to render (default: 5)
 *   size         {string}  — "sm" | "md" (default) | "lg"
 *   label        {string}  — visible label rendered above the stars (optional)
 *   clearable    {boolean} — presence: clicking the active star resets value to 0
 *   hoverable    {boolean} — presence: stars preview the value under the pointer
 *   disabled     {boolean} — presence: non-interactive; 40% opacity, cursor not-allowed
 *   readonly     {boolean} — presence: non-interactive; full opacity, default cursor
 *   name         {string}  — forwarded to a hidden <input> for form submission
 *   data-theme   {string}  — "dark" on the host flips star color to --color-brand-200
 *
 * Methods:
 *   setValue(n)  — programmatically set the rating (0 to length); clamps to range
 *   getValue()   — returns the current numeric rating
 *
 * Events (bubble + composed):
 *   ads-rating-change — fired on user interaction; detail: { value: number }
 *
 * Star icons (Material Design Sharp):
 *   Filled  — action/grade/materialiconssharp — from local Assets/UI Icons library
 *   Empty   — star_border Sharp path — materialiconssharp canonical path; the Sharp
 *             border variant is not present in the local icon library so its SVG path
 *             data is embedded directly (same canonical Google Material source).
 */
class AdsInputRating extends HTMLElement {
  static get observedAttributes() {
    return ['value', 'length', 'size', 'label', 'clearable', 'hoverable',
            'disabled', 'readonly', 'name'];
  }

  constructor() {
    super();
    // Hover state — index (0-based) of the star the pointer is over, or null
    this._hoverIndex = null;
  }

  connectedCallback() {
    if (!this.shadowRoot) {
      this.attachShadow({ mode: 'open' });
    }
    this._buildShadow();
  }

  attributeChangedCallback() {
    if (this.shadowRoot) this._buildShadow();
  }

  // ── Public API ──────────────────────────────────────────────────────────────

  setValue(n) {
    const length = parseInt(this.getAttribute('length') || '5');
    const clamped = Math.max(0, Math.min(length, Math.round(Number(n))));
    this.setAttribute('value', String(clamped));
  }

  getValue() {
    return parseInt(this.getAttribute('value') || '0');
  }

  // ── Shadow DOM construction ─────────────────────────────────────────────────

  _buildShadow() {
    const value      = parseInt(this.getAttribute('value') || '0');
    const length     = parseInt(this.getAttribute('length') || '5');
    const size       = this.getAttribute('size') || 'md';
    const label      = this.getAttribute('label') || '';
    const name       = this.getAttribute('name') || '';
    const clearable  = this.hasAttribute('clearable');
    const hoverable  = this.hasAttribute('hoverable');
    const isDisabled = this.hasAttribute('disabled');
    const isReadonly = this.hasAttribute('readonly');

    // Build each star button
    const starsHtml = Array.from({ length }, (_, i) => {
      const filled      = i < value;
      const starLabel   = i === 0 ? '1 star' : `${i + 1} stars`;
      // Only first star in group gets tabindex="0"; rest are -1 (roving tabindex)
      const tabindex    = i === 0 ? '0' : '-1';
      const disabledAttr = isDisabled ? 'disabled' : '';
      const roTabindex   = isReadonly ? 'tabindex="-1"' : `tabindex="${tabindex}"`;

      return `
        <button
          role="radio"
          aria-checked="${filled}"
          aria-label="${starLabel}"
          class="ir-star${filled ? ' ir-star--filled' : ''}"
          data-index="${i}"
          ${disabledAttr}
          ${roTabindex}>
          <!-- Empty star — star_border Sharp path -->
          <svg class="ir-svg ir-svg--empty" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M22 9.24l-7.19-.62L12 2 9.19 8.63 2 9.24l5.45 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03L22 9.24zm-10 6.53l-3.76 2.27 1-4.28-3.32-2.88 4.38-.38L12 6.1l1.71 4.4 4.38.38-3.32 2.88 1 4.28L12 15.77z"/>
          </svg>
          <!-- Filled star — grade Sharp path (action/grade/materialiconssharp) -->
          <svg class="ir-svg ir-svg--fill" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27z"/>
          </svg>
        </button>`;
    }).join('');

    this.shadowRoot.innerHTML = `
      <style>${this._styles()}</style>

      ${label ? `<span class="ir-label">${label}</span>` : ''}

      <div
        role="radiogroup"
        aria-label="${label || 'Rating'}"
        class="ir-root ir-root--${size}${isDisabled ? ' ir-root--disabled' : ''}${isReadonly ? ' ir-root--readonly' : ''}">
        ${starsHtml}
      </div>

      ${name ? `<input type="hidden" name="${name}" value="${value}">` : ''}
    `;

    this._wireEvents({ value, length, clearable, hoverable, isDisabled, isReadonly });
  }

  // ── Event wiring ────────────────────────────────────────────────────────────

  _wireEvents({ value, length, clearable, hoverable, isDisabled, isReadonly }) {
    if (isDisabled) return; // Disabled: no events

    const root  = this.shadowRoot.querySelector('.ir-root');
    const stars = Array.from(this.shadowRoot.querySelectorAll('.ir-star'));

    // Click handler
    stars.forEach((star, i) => {
      star.addEventListener('click', () => {
        if (isReadonly) return;
        const newValue = (clearable && value === i + 1) ? 0 : i + 1;
        this.setAttribute('value', String(newValue));
        // Update hidden input if present
        const hidden = this.shadowRoot.querySelector('input[type="hidden"]');
        if (hidden) hidden.value = String(newValue);
        this.dispatchEvent(new CustomEvent('ads-rating-change', {
          bubbles: true,
          composed: true,
          detail: { value: newValue },
        }));
      });
    });

    // Hover preview (only if hoverable + not readonly)
    if (hoverable && !isReadonly) {
      stars.forEach((star, i) => {
        star.addEventListener('mouseenter', () => {
          this._hoverIndex = i;
          this._updateHoverVisuals(stars, i + 1);
        });
      });
      root.addEventListener('mouseleave', () => {
        this._hoverIndex = null;
        this._updateHoverVisuals(stars, value);
      });
    }

    // Keyboard navigation — roving tabindex on a radiogroup
    root.addEventListener('keydown', (e) => {
      if (isReadonly) return;
      const focused = this.shadowRoot.querySelector('.ir-star:focus');
      if (!focused) return;
      const current = stars.indexOf(focused);
      let next = current;

      switch (e.key) {
        case 'ArrowRight':
        case 'ArrowUp':
          next = Math.min(current + 1, length - 1);
          e.preventDefault();
          break;
        case 'ArrowLeft':
        case 'ArrowDown':
          next = Math.max(current - 1, 0);
          e.preventDefault();
          break;
        case 'Home':
          next = 0;
          e.preventDefault();
          break;
        case 'End':
          next = length - 1;
          e.preventDefault();
          break;
        default:
          return;
      }

      // Move focus and select
      stars.forEach((s, i) => { s.tabIndex = i === next ? 0 : -1; });
      stars[next].focus();
      stars[next].click(); // reuse click handler to set value + fire event
    });
  }

  // Efficiently update star fill states during hover without rebuilding innerHTML
  _updateHoverVisuals(stars, displayValue) {
    stars.forEach((star, i) => {
      const filled = i < displayValue;
      star.classList.toggle('ir-star--filled', filled);
      star.setAttribute('aria-checked', String(filled));
    });
  }

  // ── Styles ─────────────────────────────────────────────────────────────────

  _styles() {
    return `
      /* ── Theme-aware star color ──────────────────────────────────────────────
         --color-brand-300 = #A100FF (light mode selected star)
         --color-brand-200 = #C2A3FF (dark mode selected star)
         data-theme="dark" on the host element triggers the dark override.     */
      :host {
        display: inline-block;
        --_star-selected-color: var(--color-brand-300);
      }
      :host([data-theme="dark"]) {
        --_star-selected-color: var(--color-brand-200);
      }

      /* ── Label ──────────────────────────────────────────────────────────── */
      .ir-label {
        display: block;
        font-family: var(--font-brand, 'Graphik', sans-serif);
        font-size: var(--typeramp-body-sm-font-size, 14px);
        font-weight: 600;
        color: var(--global-text-body-color-primary);
        margin-bottom: var(--spacing-8, 8px);
      }

      /* ── Star group ─────────────────────────────────────────────────────── */
      .ir-root {
        display: inline-flex;
        align-items: center;
        gap: 4px; /* MD default */
      }
      .ir-root--sm { gap: 2px; }
      .ir-root--lg { gap: 6px; }

      /* ── Individual star button ─────────────────────────────────────────── */
      .ir-star {
        background: none;
        border: none;
        padding: 0;
        margin: 0;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        color: var(--global-text-body-color-tertiary); /* muted/unselected */
        transition: transform calc(var(--motion-fast-duration, 150) * 1ms)
                    cubic-bezier(0.85, 0, 0, 1);
        border-radius: 2px;
        line-height: 0;
      }

      .ir-star:hover:not(:disabled) {
        transform: scale(1.15);
      }

      /* Focus ring */
      .ir-star:focus-visible {
        outline: 2px solid var(--global-actioncolor-primary-rested);
        outline-offset: 2px;
      }
      .ir-star:focus:not(:focus-visible) {
        outline: none;
      }

      /* ── Filled / selected state ────────────────────────────────────────── */
      .ir-star--filled {
        color: var(--_star-selected-color);
      }

      /* ── SVG size variants ──────────────────────────────────────────────── */
      .ir-svg {
        display: block;
        pointer-events: none;
      }
      /* SM — 16px */
      .ir-root--sm .ir-svg { width: 16px; height: 16px; }
      /* MD — 20px (default) */
      .ir-root--md .ir-svg { width: 20px; height: 20px; }
      /* LG — 28px */
      .ir-root--lg .ir-svg { width: 28px; height: 28px; }

      /* Two-icon swap: show empty by default, filled when star is active */
      .ir-svg--fill { display: none; }
      .ir-star--filled .ir-svg--fill { display: block; }
      .ir-star--filled .ir-svg--empty { display: none; }

      /* ── Disabled state ─────────────────────────────────────────────────── */
      .ir-root--disabled {
        opacity: 0.4;
        cursor: not-allowed;
      }
      .ir-root--disabled .ir-star {
        cursor: not-allowed;
        pointer-events: none;
      }

      /* ── Readonly state ─────────────────────────────────────────────────── */
      .ir-root--readonly .ir-star {
        cursor: default;
      }
      .ir-root--readonly .ir-star:hover {
        transform: none;
      }
    `;
  }
}

customElements.define('ads-input-rating', AdsInputRating);
