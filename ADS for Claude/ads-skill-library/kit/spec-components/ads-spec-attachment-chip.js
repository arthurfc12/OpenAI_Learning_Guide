/**
 * ADS Gen AI Attachment Chip — <ads-attachment-chip>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * Mirrors the Figma "Attachment Chip" (Gen AI › Prompting): a Neutral, MD,
 * actionable Chip shown after a user attaches a file in the prompt bar. It holds
 * the filename (truncated with an ellipsis when long) and a close icon that
 * removes it. Hovering or focusing the chip shows the full filename in a
 * standard <ads-tooltip> centred above it (Figma Tooltip=True, Direction=Bottom).
 *
 * ATTRIBUTES
 * ──────────
 *   label         {string}  — filename / attachment name shown in the chip
 *   tooltip-text  {string}  — full text for the tooltip; defaults to `label`
 *   disabled      {boolean} — non-interactive; 40% opacity, no events fired
 *                             (hub addition — Figma has no disabled variant)
 *
 * EVENTS  (bubble + composed)
 * ──────────────────────────
 *   ads-attachment-chip-remove   detail: { label: string }
 *     Fired when the close icon is clicked. The host is responsible for
 *     removing the element from the DOM in response.
 *
 * STATES  (Figma Chip › Neutral › MD › Actionable)
 * ────────────────────────────────────────────────
 *   Rested  — 2px inside border: transparent (light) · #555555 (dark)
 *   Hover   — border #808080 (light) · #CFCFCF (dark)
 *   Focus   — hover border + Focus Block (glow, 2px white inner ring, 4px brand
 *             outer ring) when the close button takes keyboard focus
 *
 * DEPENDENCIES
 * ────────────
 *   ads-spec-tooltip.js must be loaded for the tooltip. Without it the chip still
 *   renders and works; only the hover/focus tooltip is missing.
 *
 * THEME
 * ─────
 *   No theme code. Every colour is an --attachment-chip-* token that spec-tokens.css
 *   flips between its light and dark blocks, so the chip follows the page theme.
 *
 * TOKENS  (cascade from spec-tokens.css into shadow DOM)
 * ──────────────────────────────────────────────────────
 *   --attachment-chip-background        fill (Chips/Background/Neutral/Rested)
 *   --attachment-chip-border-rested     border at rest (Chips/Border/Neutral/Rested)
 *   --attachment-chip-border-hover      border on hover + focus (Chips/Border/Neutral/Hover)
 *   --attachment-chip-border-width      2px, drawn inside the box (Chips/Border/Width)
 *   --attachment-chip-text              label colour (Chips/Text/Neutral)
 *   --attachment-chip-icon-color        close icon colour (Global/Icon/Color/Neutral)
 *   --attachment-chip-height / -min-width / -max-width / -padding-* / -gap / -corners
 *   --attachment-chip-icon-size         16px close-icon frame (Chips/Icon/Width/MD)
 *   --focusblock-*                      keyboard focus ring
 *   --tooltip-*                         tooltip skin, owned by <ads-tooltip>
 *
 * CLOSE ICON
 * ──────────
 *   navigation/close/materialiconssharp — from the local ui-icons library, drawn at
 *   the Figma size: a 16px frame holding the 9.33px glyph.
 *
 * USAGE
 * ─────
 *   <script src="Spec Components/ads-spec-tooltip.js"></script>
 *   <script src="Spec Components/ads-spec-attachment-chip.js"></script>
 *   <ads-attachment-chip label="Report.docx"></ads-attachment-chip>
 *
 *   document.querySelector('ads-attachment-chip')
 *     .addEventListener('ads-attachment-chip-remove', e => {
 *       console.log('Removed:', e.detail.label);
 *       e.target.remove();
 *     });
 */

(function () {
  'use strict';

  if (customElements.get('ads-attachment-chip')) return;

  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  class AdsAttachmentChip extends HTMLElement {

    static get observedAttributes() {
      return ['label', 'tooltip-text', 'disabled'];
    }

    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
    }

    connectedCallback() {
      this._buildShadow();
    }

    attributeChangedCallback() {
      /* label, tooltip-text and disabled all change the markup, so rebuild. */
      if (this.isConnected) this._buildShadow();
    }

    /* ── Shadow DOM build ───────────────────────────────────────────────────── */

    _buildShadow() {
      const label       = this.getAttribute('label') || '';
      const tooltipText = this.getAttribute('tooltip-text') || label;
      const isDisabled  = this.hasAttribute('disabled');

      this.shadowRoot.innerHTML = `
        <style>${this._styles()}</style>

        <!--
          The chip is the tooltip's anchor, so hovering anywhere on it shows the
          full name. no-follow pins the bubble centred above the chip (Figma:
          Tooltip=True, Direction=Bottom, 8px gap) instead of tracking the cursor.
          role="group" lets screen readers announce the label and the remove
          button as one unit; only the close icon is interactive.
        -->
        <ads-tooltip tooltip-text="${esc(tooltipText)}" placement="top" no-follow>
          <div slot="anchor"
               class="ac-chip${isDisabled ? ' ac-chip--disabled' : ''}"
               role="group"
               aria-label="${esc(label)}">

            <span class="ac-chip__label">${esc(label)}</span>

            <button
              class="ac-chip__remove"
              type="button"
              aria-label="Remove ${esc(label)}"
              ${isDisabled ? 'disabled' : ''}>
              <!--
                navigation/close materialiconssharp. Figma draws the glyph at 9.33px
                inside a 16px frame, which is the 24-unit path (5 to 19) scaled to 16.
              -->
              <svg class="ac-chip__remove-icon"
                   width="16" height="16"
                   viewBox="0 0 24 24"
                   fill="currentColor"
                   aria-hidden="true">
                <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z"/>
              </svg>
            </button>
          </div>
        </ads-tooltip>
      `;

      this._wireEvents({ label, isDisabled });
    }

    /* ── Event wiring ───────────────────────────────────────────────────────── */

    _wireEvents({ label, isDisabled }) {
      if (isDisabled) return;

      const chip      = this.shadowRoot.querySelector('.ac-chip');
      const removeBtn = this.shadowRoot.querySelector('.ac-chip__remove');
      const tip       = this.shadowRoot.querySelector('ads-tooltip');

      /* Remove: dispatch event; consumer is responsible for removing the element */
      removeBtn.addEventListener('click', () => {
        this.dispatchEvent(new CustomEvent('ads-attachment-chip-remove', {
          bubbles:  true,
          composed: true,
          detail:   { label },
        }));
      });

      /* <ads-tooltip> listens for focus on its anchor, but focus lands on the close
         button inside the chip and does not bubble. Forward it so keyboard users get
         the full filename too. */
      chip.addEventListener('focusin',  () => { if (tip && tip.show) tip.show(true); });
      chip.addEventListener('focusout', () => { if (tip && tip.hide) tip.hide(); });
    }

    /* ── Component styles ───────────────────────────────────────────────────── */

    _styles() {
      return `
        :host {
          display: inline-block;
          vertical-align: top;
          max-width: 100%;
          /* Focus Block — same layered ring the other Gen AI controls use. */
          --ac-focus-ring:
            var(--focusblock-glow, 0 0 1px 2px rgba(161, 0, 255, 0.25)),
            0 0 0 var(--focusblock-outline-inner-border, 2px) var(--focusblock-outline-inner-color, #FFFFFF),
            0 0 0 var(--focusblock-outline-outer-spread, 4px) var(--focusblock-outline-outer-color-brand, #A100FF);
        }

        /* <ads-tooltip> is inline-block by default; make it fill the host so the
           chip can shrink and truncate inside a narrow container. */
        ads-tooltip {
          display: block;
          max-width: 100%;
        }

        /* Figma Attachment Chip → Tooltip: 8px padding all round and Body/SM text on
           a 22px line (a 38px bubble). <ads-tooltip> defaults to 8/12 and a 16px line.
           Figma's 1px stroke is inside the 8px; the hub bubble adds its border on top
           of the padding, so subtract it to keep the text 8px from the outer edge. */
        ads-tooltip::part(bubble) {
          padding: calc(var(--global-gap-1xs, 8px) - var(--border-xs, 1px));
          font-size: var(--typeramp-body-sm-font-size, 14px);
          line-height: var(--typeramp-body-sm-line-height, 22px);
          letter-spacing: var(--typeramp-body-sm-letter-spacing, 0px);
        }

        /* ── Chip ────────────────────────────────────────────────────────────
           Figma: 32px tall, 4px / 12px padding, square corners. The 2px border is
           an INSIDE stroke, which takes no layout space, so it is drawn as an inset
           box-shadow rather than a CSS border (a border would push the label in to
           14px). min 80 / max 640 wide. overflow:hidden lets the label ellipsis clip
           cleanly. The ring sits outside the box, so it is not clipped. */
        .ac-chip {
          --_border: var(--attachment-chip-border-rested, transparent);
          --_ring: 0 0 0 0 transparent;
          display:         flex;
          align-items:     center;
          gap:             var(--attachment-chip-gap, 8px);
          box-sizing:      border-box;
          height:          var(--attachment-chip-height, 32px);
          min-width:       var(--attachment-chip-min-width, 80px);
          max-width:       var(--attachment-chip-max-width, 640px);
          padding:         var(--attachment-chip-padding-vertical, 4px)
                           var(--attachment-chip-padding-horizontal, 12px);
          background:      var(--attachment-chip-background, #F1F1EF);
          border-radius:   var(--attachment-chip-corners, 0);
          box-shadow:      var(--_ring),
                           inset 0 0 0 var(--attachment-chip-border-width, 2px) var(--_border);
          overflow:        hidden;
          cursor:          default;
          transition:      box-shadow
                           calc(var(--motion-fast-duration, 150) * 1ms)
                           cubic-bezier(0.85, 0, 0, 1);
        }
        .ac-chip:hover {
          --_border: var(--attachment-chip-border-hover, #808080);
        }
        /* Figma Focus state: hover border plus the Focus Block on the chip, shown when
           the close button takes keyboard focus. */
        .ac-chip:has(.ac-chip__remove:focus-visible) {
          --_border: var(--attachment-chip-border-hover, #808080);
          --_ring: var(--ac-focus-ring);
        }

        /* ── Label ───────────────────────────────────────────────────────────
           Body/SM Regular in Chips/Text/Neutral. flex:1 fills the chip so the close
           icon stays pinned to the right edge; the text truncates with an ellipsis. */
        .ac-chip__label {
          flex:            1;
          min-width:       0;
          font-family:     var(--font-brand, 'Graphik', Arial, sans-serif);
          font-size:       var(--typeramp-body-sm-font-size, 14px);
          font-weight:     var(--chips-text-font-weight, 400);
          line-height:     var(--typeramp-body-sm-line-height, 22px);
          letter-spacing:  var(--typeramp-body-sm-letter-spacing, 0px);
          color:           var(--attachment-chip-text, #000000);
          white-space:     nowrap;
          overflow:        hidden;
          text-overflow:   ellipsis;
        }

        /* ── Close button ────────────────────────────────────────────────────
           16px frame (Chips/Icon/Width/MD). The icon colour is constant
           (Global/Icon/Color/Neutral): Figma changes only the chip border on hover.
           Keyboard focus is shown on the chip, so the button has no ring of its own. */
        .ac-chip__remove {
          display:         inline-flex;
          align-items:     center;
          justify-content: center;
          flex-shrink:     0;
          width:           var(--attachment-chip-icon-size, 16px);
          height:          var(--attachment-chip-icon-size, 16px);
          background:      none;
          border:          none;
          border-radius:   0;
          padding:         0;
          cursor:          pointer;
          color:           var(--attachment-chip-icon-color, #000000);
        }
        .ac-chip__remove:focus,
        .ac-chip__remove:focus-visible { outline: none; }

        .ac-chip__remove-icon {
          display:        block;
          pointer-events: none;
        }

        /* ── Disabled ────────────────────────────────────────────────────────
           Hub addition (Figma has no disabled variant): pointer-events:none stops
           all interaction, and 40% opacity matches the ADS disabled convention. */
        .ac-chip--disabled {
          opacity:        0.4;
          pointer-events: none;
        }
        .ac-chip--disabled .ac-chip__remove {
          cursor: not-allowed;
        }
      `;
    }
  }

  customElements.define('ads-attachment-chip', AdsAttachmentChip);

})();
