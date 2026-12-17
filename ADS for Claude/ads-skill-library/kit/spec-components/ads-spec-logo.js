/**
 * ADS Logo — <ads-logo>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * Native Custom Element, shadow DOM. Renders the official Accenture GT mark
 * or wordmark in all approved color variants as an inline web component.
 * SVG paths are embedded directly — no external asset files required,
 * no CDN expiry risk.
 *
 * Properties / Attributes:
 *   type     {string}   "gt" | "wordmark"
 *            Default: "gt"
 *            gt       — the Accenture ">" chevron mark only.
 *            wordmark — full "accenture" wordmark with embedded GT mark.
 *
 *   color    {string}
 *            GT variants:       "purple" | "black" | "white"
 *            Wordmark variants: "black-purple" | "white-purple" | "black" | "white"
 *            Default: "purple"
 *            Invalid combinations are silently resolved (see Constraint Resolution).
 *
 * Constraint Resolution (silent, no console warning):
 *   wordmark + "purple"      → "black-purple"  (no standalone-purple wordmark exists)
 *   gt + "black-purple"      → "purple"         (GT is monochromatic; split combos don't apply)
 *   gt + "white-purple"      → "purple"
 *
 * Sizing:
 *   Set CSS width on the <ads-logo> host element; height scales proportionally.
 *   Natural dimensions: GT = 36×40 px · Wordmark = 94×24 px
 *   Example: <ads-logo style="width: 120px"></ads-logo>
 *
 * CSS Parts:
 *   base   The outer wrapper <div>. Use ads-logo::part(base) { } to add
 *          container overrides (margin, display).
 *
 * Tokens consumed (from spec-tokens.css):
 *   --logo-gt-color          Core Purple 300 (#A100FF)  — GT chevron + purple wordmark mark
 *   --logo-text-color-dark   Neutral Black  (#000000)   — wordmark text on light surfaces
 *   --logo-text-color-light  Neutral White  (#ffffff)   — wordmark text on dark surfaces
 *
 * Usage:
 *   <script src="ads-spec-logo.js"></script>
 *
 *   <!-- GT mark, purple (default) -->
 *   <ads-logo></ads-logo>
 *
 *   <!-- GT mark, white — for dark backgrounds -->
 *   <ads-logo color="white"></ads-logo>
 *
 *   <!-- Wordmark, black text + purple mark — standard light-background usage -->
 *   <ads-logo type="wordmark" color="black-purple"></ads-logo>
 *
 *   <!-- Wordmark, all white — for dark/brand backgrounds -->
 *   <ads-logo type="wordmark" color="white"></ads-logo>
 *
 *   <!-- Scaled to 160px wide — height adjusts automatically -->
 *   <ads-logo type="wordmark" color="black-purple" style="width: 160px"></ads-logo>
 *
 * Author: t.lagalo@accenture.com
 */

// ── SVG path constants ────────────────────────────────────────────────────────

// GT mark (viewBox 0 0 36 40): the Accenture ">" chevron shape.
var LOGO_GT_PATH =
  'M0 40L36 25.2221V14.7779L0 0V10.4443L23.2785 20L0 29.5557V40Z';

// Wordmark text (viewBox 0 0 94.005 24.3785): the "accenture" letterforms.
// The path is identical across all wordmark color variants.
var LOGO_TEXT_PATH =
  'M86.9926 17.4049H91.0556C90.9955 15.7944 90.2684 15.1043 89.0646 15.1043C88.1192 15.1043 87.2409 15.6256 86.9926 17.4049ZM89.1498 24.3695C86.0191 24.3695 83.8839 22.4882 83.8839 18.8467V18.6447C83.8839 14.984 86.1423 12.9724 89.0456 12.9724C91.7416 12.9724 94 14.5011 94 18.1203V19.4388H86.9515C87.0747 21.403 87.8959 22.1588 89.2099 22.1588C89.6555 22.1999 90.1009 22.079 90.466 21.818C90.8311 21.557 91.0917 21.1729 91.2008 20.7352H94.005C93.6845 22.8034 91.99 24.3695 89.1498 24.3695V24.3695ZM76.6461 13.2007H79.6827V15.2094C79.9179 14.5414 80.3632 13.9693 80.9506 13.5804C81.5381 13.1915 82.2355 13.007 82.9365 13.0552V16.0672C80.8865 16.0672 79.6827 16.7027 79.6827 18.5133V24.1563H76.6552L76.6461 13.2007ZM74.4429 24.1412H71.4144V22.5296C71.1255 23.1137 70.6731 23.5993 70.1132 23.9264C69.5533 24.2535 68.9105 24.4075 68.2647 24.3695C66.3188 24.3695 64.8856 23.1783 64.8856 20.6038V13.2007H67.9342V20.1471C67.9342 21.399 68.4349 21.987 69.5085 21.987C69.7721 22.0021 70.0357 21.9591 70.2811 21.8609C70.5265 21.7628 70.7478 21.6118 70.9295 21.4186C71.1111 21.2254 71.2489 20.9946 71.3332 20.7422C71.4174 20.4898 71.4462 20.2219 71.4174 19.9572V13.2007H74.4439L74.4429 24.1412ZM60.9698 9.89472V13.1997H63.0419V15.4781H60.9678V20.6614C60.9678 21.4778 61.3394 21.8526 62.0444 21.8526C62.4064 21.865 62.7669 21.8009 63.103 21.6647V24.0512C62.5488 24.2069 61.9757 24.2837 61.4004 24.2796C59.0349 24.2796 57.9173 23.1924 57.9173 20.9746V15.4791H56.6594V13.2007H57.9193V11.1516L60.9698 9.89472ZM45.7241 13.2007H48.7506V14.8315C49.0682 14.2414 49.5444 13.7536 50.1244 13.4242C50.7044 13.0948 51.3647 12.9372 52.0295 12.9693C53.9974 12.9693 55.3054 14.1636 55.3054 16.8209V24.1573H52.2779V17.2806C52.2779 16.0096 51.7581 15.4377 50.6594 15.4377C50.3946 15.4177 50.1286 15.4574 49.8809 15.5539C49.6331 15.6504 49.4098 15.8014 49.227 15.9958C49.0443 16.1903 48.9067 16.4233 48.8243 16.678C48.7419 16.9328 48.7167 17.2028 48.7506 17.4686V24.1573H45.7271L45.7241 13.2007ZM36.8489 17.4049H40.9149C40.8518 15.7944 40.1248 15.1043 38.925 15.1043C37.9796 15.1043 37.0983 15.6256 36.8489 17.4049ZM39.0061 24.3695C35.8754 24.3695 33.7402 22.4882 33.7402 18.8467V18.6447C33.7402 14.984 35.9986 12.9724 38.9019 12.9724C41.598 12.9724 43.8593 14.5011 43.8593 18.1203V19.4388H36.8078C36.934 21.403 37.7532 22.1588 39.0692 22.1588C39.5153 22.1991 39.9611 22.0775 40.3263 21.8158C40.6914 21.554 40.952 21.1694 41.0612 20.7311H43.8653C43.5258 22.8034 41.8473 24.3695 39.0061 24.3695V24.3695ZM27.6432 24.3695C24.6387 24.3695 22.4595 22.4882 22.4595 18.7871V18.6406C22.4595 14.9355 24.7809 12.9683 27.6672 12.9683C30.1359 12.9683 32.1679 14.2394 32.4163 17.0988H29.512C29.3257 16.0338 28.7879 15.3417 27.7293 15.3417C26.4444 15.3417 25.5531 16.3683 25.5531 18.5194V18.8377C25.5531 21.0605 26.3402 22.0598 27.7563 22.0598C28.2704 22.0445 28.7596 21.8329 29.1249 21.4677C29.4902 21.1025 29.7044 20.611 29.7243 20.0926H32.4834C32.4579 20.6977 32.3109 21.2913 32.0514 21.8375C31.7919 22.3837 31.4251 22.871 30.9735 23.27C30.5218 23.669 29.9946 23.9714 29.4237 24.1588C28.8528 24.3463 28.2501 24.4148 27.6522 24.3604L27.6432 24.3695ZM16.3774 24.3695C13.3729 24.3695 11.1937 22.4882 11.1937 18.7871V18.6406C11.1776 14.9416 13.4971 12.9683 16.3774 12.9683C18.8461 12.9683 20.8781 14.2394 21.1265 17.0988H18.2271C18.0409 16.0338 17.5031 15.3417 16.4445 15.3417C15.1596 15.3417 14.2682 16.3683 14.2682 18.5194V18.8377C14.2682 21.0605 15.0554 22.0598 16.4715 22.0598C16.9856 22.0445 17.4747 21.8329 17.8401 21.4677C18.2054 21.1025 18.4196 20.611 18.4395 20.0926H21.1986C21.1731 20.6977 21.0261 21.2913 20.7666 21.8375C20.5071 22.3837 20.1403 22.871 19.6887 23.27C19.237 23.669 18.7097 23.9714 18.1389 24.1588C17.568 24.3463 16.9653 24.4148 16.3674 24.3604L16.3774 24.3695ZM6.46863 20.4997V19.454H5.26684C3.77262 19.454 3.00447 19.8733 3.00447 20.8554V20.9564C3.00447 21.7092 3.45815 22.2275 4.47567 22.2275C4.72144 22.2549 4.97017 22.2308 5.2063 22.1568C5.44243 22.0828 5.66087 21.9603 5.84795 21.7972C6.03502 21.6341 6.18671 21.4338 6.29351 21.2088C6.40031 20.9838 6.45993 20.7389 6.46863 20.4896V20.4997ZM3.56431 24.3695C1.61841 24.3695 0 23.3652 0 21.1514V21.0241C0 18.3264 2.32146 17.4463 5.12063 17.4463H6.46863V16.925C6.46863 15.8348 5.99293 15.1679 4.87226 15.1679C4.67121 15.1471 4.46806 15.1678 4.27521 15.2289C4.08237 15.2899 3.90388 15.3899 3.75064 15.5229C3.5974 15.6558 3.47263 15.8189 3.38394 16.0021C3.29525 16.1853 3.24451 16.3849 3.23482 16.5885H0.330492C0.538802 14.1636 2.44664 12.9693 5.01647 12.9693C7.5863 12.9693 9.49514 14.101 9.49514 16.8209V24.1573H6.53173V22.8863C6.20091 23.3653 5.75561 23.7524 5.23707 24.0117C4.71853 24.271 4.14353 24.3941 3.56531 24.3695H3.56431Z';

// The ">" chevron path embedded inside the wordmark SVG (viewBox 0 0 94.005 24.3785).
// It is a smaller, repositioned version of the GT mark scaled to sit alongside the text.
var LOGO_WORDMARK_MARK_PATH =
  'M54.7886 6.98682L60.1967 4.95595L54.7886 2.82403V0L64.0574 3.76571V6.10981L54.7886 9.89472V6.98682Z';


// ── Component ─────────────────────────────────────────────────────────────────

class AdsLogo extends HTMLElement {

  // ─── Observed attributes ──────────────────────────────────────────────────

  static get observedAttributes() {
    return ['type', 'color'];
  }

  // ─── Lifecycle ────────────────────────────────────────────────────────────

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this._render();
  }

  attributeChangedCallback() {
    if (this.isConnected) this._render();
  }

  // ─── Prop accessors ───────────────────────────────────────────────────────

  get logoType() {
    var v = this.getAttribute('type');
    return v === 'wordmark' ? 'wordmark' : 'gt';
  }

  get logoColor() {
    var v = this.getAttribute('color');
    // GT valid colors
    if (this.logoType === 'gt') {
      if (v === 'black' || v === 'white') return v;
      return 'purple'; // default for GT
    }
    // Wordmark valid colors
    if (v === 'white-purple' || v === 'black' || v === 'white') return v;
    return 'black-purple'; // default for wordmark
  }

  // ─── Constraint resolution ────────────────────────────────────────────────
  // Resolves invalid type+color combinations to the nearest valid pairing.
  // The raw attribute value is passed through logoColor first, which already
  // gates invalid values — this getter catches cross-prop conflicts.

  get _resolvedColor() {
    var type  = this.logoType;
    var color = this.getAttribute('color') || 'purple';

    // wordmark + "purple" has no approved variant; resolve to black-purple.
    if (type === 'wordmark' && color === 'purple') return 'black-purple';

    // GT is monochromatic; split-color combos don't apply.
    if (type === 'gt' && (color === 'black-purple' || color === 'white-purple')) return 'purple';

    return this.logoColor;
  }

  // ─── Rendering ────────────────────────────────────────────────────────────

  _render() {
    this.shadowRoot.innerHTML = '<style>' + this._css() + '</style>' + this._html();
  }

  _html() {
    var type  = this.logoType;
    var color = this._resolvedColor;

    // Accessible label for screen readers — describes the logo variant in full.
    var label = 'Accenture ' + (type === 'gt' ? 'GT mark' : 'wordmark') + ' — ' + color;

    if (type === 'gt') {
      // GT mark — single path, fill driven by color.
      var fill =
        color === 'black' ? 'var(--logo-text-color-dark,  #000000)' :
        color === 'white' ? 'var(--logo-text-color-light, #ffffff)' :
                            'var(--logo-gt-color,         #A100FF)'; // purple (default)

      return (
        '<div class="logo logo--gt logo--' + color + '" part="base">' +
          '<svg role="img" aria-label="' + label + '"' +
               ' viewBox="0 0 36 40" width="36" height="40"' +
               ' fill="none" xmlns="http://www.w3.org/2000/svg">' +
            '<path d="' + LOGO_GT_PATH + '" fill="' + fill + '"/>' +
          '</svg>' +
        '</div>'
      );
    }

    // Wordmark — two paths: text letterforms + embedded GT chevron.
    // Text and mark fills differ on bi-color (black-purple / white-purple) variants.
    var textFill =
      (color === 'white-purple' || color === 'white')
        ? 'var(--logo-text-color-light, #ffffff)'
        : 'var(--logo-text-color-dark,  #000000)';

    var markFill =
      (color === 'black-purple' || color === 'white-purple')
        ? 'var(--logo-gt-color,         #A100FF)' // purple chevron on bi-color variants
        : textFill;                                // match text on all-black / all-white

    return (
      '<div class="logo logo--wordmark logo--' + color + '" part="base">' +
        '<svg role="img" aria-label="' + label + '"' +
             ' viewBox="0 0 94.005 24.3785" width="94.005" height="24.3785"' +
             ' fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<path d="' + LOGO_TEXT_PATH          + '" fill="' + textFill + '"/>' +
          '<path d="' + LOGO_WORDMARK_MARK_PATH + '" fill="' + markFill + '"/>' +
        '</svg>' +
      '</div>'
    );
  }

  _css() {
    return (
      ':host {' +
        'display: inline-block;' +
        'line-height: 0;' +
        'vertical-align: middle;' +
      '}' +
      '.logo {' +
        'display: inline-flex;' +
        'width: 100%;' +   /* track the host width — without this the wrapper shrinks to the SVG\'s natural size and a CSS width on the host has no effect */
        'align-items: center;' +
        'justify-content: center;' +
      '}' +
      'svg {' +
        'display: block;' +
        'width: 100%;' +   /* fills :host width so CSS width="" scales the logo */
        'height: auto;' +  /* height tracks the SVG viewBox aspect ratio */
      '}'
    );
  }
}

customElements.define('ads-logo', AdsLogo);
