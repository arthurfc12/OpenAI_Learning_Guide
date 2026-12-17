/**
 * ADS Footer — <ads-footer>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 * Native Custom Element, shadow DOM. Mirrors the Lit-based pattern used by
 * other ADS web components: class extends HTMLElement, observedAttributes +
 * getters instead of @property decorators, innerHTML instead of html``,
 * inline <style> injection instead of static styles.
 *
 * All visual values come from CSS custom properties in spec-tokens.css —
 * they cascade through the shadow boundary automatically, so nothing is
 * hard-coded here.
 *
 * Attributes:
 *   size     "sm" | "md" | "lg". Default: "md"
 *            Fixed height via --footer-height-{size} (48 / 88 / 120px), with
 *            the content row centred vertically — matches the Figma Height
 *            variants. Below 767px the footer stacks and the height is auto
 *            (Figma Height=Mobile).
 *   variant  "default" | "inverse". Default: "default"
 *            Controls background and text-color mode.
 *            "inverse" programmatically sets data-theme="dark" on the host
 *            so dark token values cascade into all slotted children.
 *   layout   "fluid" | "fixed-wide". Optional.
 *            Lines the content row up with the page's grid type
 *            (Foundations/Space.html › Choosing a grid type) — same values
 *            and behaviour as ads-header's layout attribute. Background stays
 *            full-bleed. Side padding = page margin (--container-fluid-margin
 *            → 16 / 24 / 40 / 80px at 720 / 1280 / 1920px); cap = 9999 (no
 *            cap) / 1280px, padding included. Omit for the original 1920px
 *            cap with the Footer padding tokens (16 / 24 / 40px). On Fixed-narrow pages use
 *            fixed-wide.
 *
 * Legal modals:
 *   When a slotted <ads-text-link label="Privacy policy"> or
 *   <ads-text-link label="Terms of use"> is clicked, the component intercepts
 *   the event (via composedPath label matching), prevents navigation, and opens
 *   an <ads-modal> element created programmatically in document.body.
 *   ads-modal handles ESC, backdrop click, and body-scroll locking internally.
 *   Requires ads-spec-close-button.js and ads-spec-modal.js loaded on the page.
 *
 * Slots:
 *   (default)  Navigation links — place <ads-text-link> elements here;
 *              rendered inside <nav aria-label="Footer navigation">
 *   copyright  Copyright paragraph text — rendered as sibling to the nav
 *
 * Shadow DOM structure:
 *   <footer class="footer footer--{size} footer--{variant}" role="contentinfo">
 *     <div class="footer__inner" part="inner">
 *       <nav class="footer__nav" aria-label="Footer navigation">
 *         <slot></slot>
 *       </nav>
 *       <slot name="copyright"></slot>
 *     </div>
 *   </footer>
 *
 * CSS Parts:
 *   inner    The max-width-constrained content row — mirrors .header__inner.
 *
 * Layout grid (mirrors ads-header) — without the layout attribute:
 *   .footer__inner  max-width: 1920px, margin: 0 auto
 *   Side padding  --footer-padding-left / -right (→ --padding-lr: 16 / 24 / 40px
 *                 at the 720 / 1280px viewport breakpoints)
 *   Desktop       no top/bottom padding — fixed height, content centred
 *   Mobile (≤767px container)  auto height, --footer-padding-top/-bottom-mobile
 *                 (16px, Global/Gap/SM), stacked column layout
 *   Links         48px min-height each, --global-gap-sm (16px) apart
 * With layout set, the padding and cap follow the grid tokens instead; the
 * stacked mobile layout still switches at 767px of the footer's own width.
 *
 * Usage:
 *   <!-- Default footer -->
 *   <ads-footer>
 *     <ads-text-link label="Privacy policy" variant="secondary" size="sm" href="#"></ads-text-link>
 *     <ads-text-link label="Cookie policy"  variant="secondary" size="sm" href="#"></ads-text-link>
 *     <p slot="copyright">Copyright 2001-2026 Accenture. All rights reserved.</p>
 *   </ads-footer>
 *
 *   <!-- Inverse (brand purple) footer -->
 *   <ads-footer variant="inverse">
 *     <ads-text-link label="Privacy policy" variant="inverse" size="sm" href="#"></ads-text-link>
 *     <p slot="copyright">Copyright 2001-2026 Accenture. All rights reserved.</p>
 *   </ads-footer>
 */

class AdsFooter extends HTMLElement {

  // ─── Observed attributes ──────────────────────────────────────────────────
  // Any change to these attributes triggers attributeChangedCallback → re-render.

  static get observedAttributes() {
    return ['size', 'variant', 'layout'];
  }

  constructor() {
    super();
    // Open shadow root — CSS custom properties from spec-tokens.css cascade in
    // automatically; no extra wiring needed for theming or dark mode.
    this.attachShadow({ mode: 'open' });

    // Bind handler once so the same reference can be removed in disconnectedCallback.
    this._hostClickHandler = this._onHostClick.bind(this);
  }

  // ─── Attribute accessors ──────────────────────────────────────────────────
  // Typed getters mirror @property() in Lit, making intent clear in _render().

  /** @returns {'sm'|'md'|'lg'} Fixed-height tier (unknown values fall back to md) */
  get size() {
    const s = this.getAttribute('size');
    return ['sm', 'md', 'lg'].includes(s) ? s : 'md';
  }

  /** @returns {'default'|'inverse'} Visual variant */
  get variant() { return this.getAttribute('variant') || 'default'; }

  /** @returns {'fluid'|'fixed-wide'|null} Page grid type; null = original 1920px layout */
  get layout() {
    const l = this.getAttribute('layout');
    return ['fluid', 'fixed-wide'].includes(l) ? l : null;
  }

  // ─── Lifecycle ────────────────────────────────────────────────────────────

  connectedCallback() {
    this._render();
    // Host-level click handler — intercepts clicks on slotted links whose label
    // matches "Privacy policy" or "Terms of use" via composedPath traversal.
    this.addEventListener('click', this._hostClickHandler);
  }

  disconnectedCallback() {
    this.removeEventListener('click', this._hostClickHandler);
  }

  attributeChangedCallback() {
    // Any attribute change requires a full re-render — the footer element's
    // class list, data-theme, and layout all change together.
    if (this.isConnected) this._render();
  }

  // ─── Render ───────────────────────────────────────────────────────────────
  // Rebuilds the full shadow DOM on every attribute change. Safe because
  // re-renders are attribute-triggered (infrequent) and the element is small.

  _render() {
    const { size, variant, layout } = this;

    // Inverse variant: set data-theme="dark" on the host element so CSS custom
    // properties (--textlink-color-*, --footer-text-inverse, etc.) resolve to
    // their dark-theme values inside all slotted children automatically.
    // Removing the attribute when reverting to default restores light-theme tokens.
    if (variant === 'inverse') {
      this.setAttribute('data-theme', 'dark');
    } else {
      this.removeAttribute('data-theme');
    }

    // Build CSS class list for the inner <footer> element.
    const classes = [
      'footer',
      `footer--${size}`,
      `footer--${variant}`,
      // footer--layout-{type} — inner row follows the page grid tokens
      layout ? `footer--layout-${layout}` : '',
    ].filter(Boolean).join(' ');

    this.shadowRoot.innerHTML = `
      <style>${this._css()}</style>
      <footer class="${classes}" role="contentinfo">
        <div class="footer__inner" part="inner">
          <nav class="footer__nav" aria-label="Footer navigation">
            <slot></slot>
          </nav>
          <slot name="copyright"></slot>
        </div>
      </footer>
    `;
  }

  // ─── Styles ───────────────────────────────────────────────────────────────
  // All var(--*) references resolve from the host document's spec-tokens.css.
  // CSS custom properties cascade through shadow boundaries automatically.
  //
  // Token format notes:
  //   --footer-height-{size}          → px
  //   --footer-padding-top-mobile, -bottom-mobile → px (mobile only)
  //   --global-gap-sm / md            → px
  //   --spacing-16 / 40               → px
  //   --footer-background-*/text-*    → complete CSS values, used directly
  //   --footer-border-width           → px

  _css() {
    return `
      /* ── Host ─────────────────────────────────────────────────────────────
         Full-bleed surface — background and border-top span the entire
         viewport at any width. The .footer__inner wrapper handles the
         1920px-constrained, padded content row (mirrors ads-header).       */
      :host {
        display: block;
        /* container-type enables @container queries below so the mobile
           layout responds to the element's own width, not the viewport —
           this lets the demo wrappers in Footer.html trigger mobile layout
           correctly regardless of the page's actual viewport width.       */
        container-type: inline-size;
        background-color: var(--footer-background-default);
        border-top: var(--footer-border-width) solid var(--footer-border-color);
      }

      /* Inverse variant: --footer-background-inverse resolves to transparent
         per the ADS token spec — the parent surface (brand gradient, dark
         image) shows through. Border-top tokens resolve in dark context.   */
      :host([data-theme="dark"]) {
        background-color: var(--footer-background-inverse);
      }

      /* ── Outer footer element ─────────────────────────────────────────────
         Full-bleed wrapper — carries the fixed height, font, and colour so they
         cascade into the inner grid and all slotted children.              */
      .footer {
        /* Flex so the content row is centred vertically inside the fixed
           height (Figma: fixed-height frame, counter-axis centre). */
        display: flex;
        align-items: center;
        box-sizing: border-box;
        font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
        color: var(--footer-text-default);
      }

      /* ── Size modifiers — fixed height via token ──────────────────────────
         Figma Height=SM / MD / LG are fixed 48 / 88 / 120px frames with no
         top or bottom padding; the content is centred. --footer-height-*
         tokens are px lengths.                                             */
      .footer--sm { height: var(--footer-height-sm); }
      .footer--md { height: var(--footer-height-md); }
      .footer--lg { height: var(--footer-height-lg); }

      /* ── Variant: inverse ─────────────────────────────────────────────────
         Background handled by :host([data-theme="dark"]) above.
         This rule flips text/link colour to white.                         */
      .footer--inverse { color: var(--footer-text-inverse); }

      /* ── Inner grid — mirrors .header__inner ──────────────────────────────
         max-width: 1920px. Side padding = Figma Footer/Padding/Left / Right
         (--footer-padding-left / -right → --padding-lr), which steps
         16 / 24 / 40px at the 720 / 1280px viewport breakpoints. The stacked
         mobile layout still switches from the footer's own width
         (@container, 767px). Desktop: links left, copyright right
         (space-between). Mobile: column, links + copyright centred.       */
      .footer__inner {
        display:         flex;
        align-items:     center;
        justify-content: space-between;
        flex-wrap:       nowrap;
        max-width:       1920px;
        margin:          0 auto;
        width:           100%;
        /* Side padding only — the fixed height and centring set the
           vertical position (Figma: top / bottom padding = Spacing/0). */
        padding-block:   0;
        padding-left:    var(--footer-padding-left, 40px);
        padding-right:   var(--footer-padding-right, 40px);
        gap:             var(--global-gap-md);
        box-sizing:      border-box;
      }

      /* ── Navigation slot ──────────────────────────────────────────────────
         Flex row of utility links, left-aligned on desktop. Gap between
         links = Figma Global/Gap/SM (16px) on every size.                  */
      .footer__nav {
        display:     flex;
        flex-wrap:   wrap;
        align-items: center;
        gap:         var(--global-gap-sm);
        justify-content: flex-start;
      }

      /* Each link is a 48px-tall row with its text centred — Figma's footer
         links have min-height Spacing/48 (a comfortable touch target).    */
      ::slotted(ads-text-link) {
        display:     inline-flex;
        align-items: center;
        min-height:  var(--spacing-48, 48px);
      }

      /* ── Copyright slot ───────────────────────────────────────────────────
         ::slotted() targets the element in the named "copyright" slot.
         body-xs typography; colour inherits from .footer so both default
         and inverse variants are handled automatically.                    */
      ::slotted([slot="copyright"]) {
        margin:      0;
        font-size:   var(--typeramp-body-xs-font-size);
        line-height: var(--typeramp-body-xs-line-height);
        text-align:  right;
        color:       inherit;
        /* flex-shrink: 1 (not 0) + min-width: 0 lets this long copyright
           string wrap onto multiple lines once the tablet-width footer row
           (nav links + copyright, non-wrapping until the ≤767px breakpoint
           below) runs out of room — without this it refused to shrink below
           its full one-line width and forced the whole page wider.         */
        flex-shrink: 1;
        min-width:   0;
      }

      /* ── Mobile (≤767px) — stacked column layout ──────────────────────────
         Links stack above the copyright string; both centred. Side padding
         is unchanged (--footer-padding-left / -right); top and bottom use
         --footer-padding-top-mobile / -bottom-mobile → Global/Gap/SM.     */
      @container (max-width: 767px) {
        /* Figma Height=Mobile: hugs its content, 16px top and bottom */
        .footer--sm, .footer--md, .footer--lg { height: auto; }

        .footer__inner {
          flex-direction: column;
          align-items:    center;
          flex-wrap:      wrap;
          padding-top:    var(--footer-padding-top-mobile);
          padding-bottom: var(--footer-padding-bottom-mobile);
          gap:            var(--global-gap-sm);
        }

        .footer__nav { justify-content: center; }

        ::slotted([slot="copyright"]) { text-align: center; }
      }

      /* ── Layout (layout attribute) — same rules as ads-header ────────────
         Side padding = page margin token (16 / 24 / 40 / 80px, switching at
         720 / 1280 / 1920px); cap = the grid type's max width, padding
         included. padding-inline only, so the vertical padding tokens above
         still apply. Two-class selectors beat the @container rules.        */
      .footer--layout-fluid .footer__inner,
      .footer--layout-fixed-wide .footer__inner {
        padding-inline: var(--container-fluid-margin, 40px);
      }
      .footer--layout-fluid .footer__inner      { max-width: var(--container-fluid-max-width, 9999px); }
      .footer--layout-fixed-wide .footer__inner { max-width: var(--container-fixed-wide-max-width, 1280px); }
    `;
  }

  // ─── Modal — click interception ──────────────────────────────────────────

  /**
   * Host click handler — traverses composedPath to find a slotted element whose
   * label attribute is "Privacy policy" or "Terms of use", then opens the modal.
   * Using composedPath (not event.target) so clicks on ads-text-link's internal
   * anchor (inside its own shadow root) are correctly traced back to the host.
   */
  _onHostClick(e) {
    const path = e.composedPath();
    for (const el of path) {
      if (!el.getAttribute) continue;
      const label = el.getAttribute('label') || '';
      if (label === 'Privacy policy') {
        e.preventDefault();
        this._openModal('privacy');
        return;
      }
      if (label === 'Terms of use') {
        e.preventDefault();
        this._openModal('terms');
        return;
      }
    }
  }

  // ─── Modal — open ────────────────────────────────────────────────────────
  // Creates an <ads-modal> element in document.body on first use and calls
  // show() on it. ads-modal handles ESC, backdrop, and body-scroll internally.
  // Requires ads-close-button.js + ads-modal.js loaded on the page.

  _openModal(type) {
    const id = `__ads-footer-modal-${type}`;
    let modal = document.getElementById(id);

    if (!modal) {
      modal = document.createElement('ads-modal');
      modal.id = id;
      modal.setAttribute('heading', type === 'privacy' ? 'Privacy policy' : 'Terms of use');

      // Body — wraps content into ads-modal's default slot.
      const body = document.createElement('div');
      body.innerHTML = type === 'privacy' ? this._privacyContent() : this._termsContent();
      modal.appendChild(body);

      // Footer — secondary Close button placed in the footer slot.
      // ads-button.js must be loaded for the button to render correctly.
      const footer = document.createElement('div');
      footer.setAttribute('slot', 'footer');
      const closeBtn = document.createElement('ads-button');
      closeBtn.setAttribute('variant', 'secondary');
      closeBtn.setAttribute('label', 'Close');
      closeBtn.addEventListener('click', () => modal.hide());
      footer.appendChild(closeBtn);
      modal.appendChild(footer);

      document.body.appendChild(modal);
    }

    if (typeof modal.show === 'function') modal.show();
  }

  // ─── Modal — content ──────────────────────────────────────────────────────

  _privacyContent() {
    // Each <p> gets an explicit bottom margin so paragraphs are visually separated.
    // The last paragraph's margin is reset to 0 to avoid extra space above the footer border.
    const p = (text) => `<p style="margin:0 0 16px;line-height:1.6;">${text}</p>`;
    return [
      p('This website is administered by Accenture. The primary purpose of this site is to provide information and knowledge resources for Accenture employees. We want you to feel secure when visiting our site and are committed to maintaining your privacy when doing so.'),
      p('Before using and providing information through this site, we invite you to carefully read the below and our privacy statement.'),
      p('<strong>What information do we gather?</strong> Information in this site is gathered in two ways: indirectly (for example, through our site’s technology) and directly (for example, when you provide information on various pages of the Accenture Portal). Although we do not generally seek to collect sensitive personal data through this site, we may do so in certain cases where we have the legal right to do so, or where you have expressly consented to this.'),
      p('One way that we collect information is through the use of cookies. Cookies are small files of information that save and retrieve information about your visit to this site – for example, how you entered our site, how you navigated through the site, and what information was of interest to you. Please read our cookies policy for further information on this.'),
      p('<strong>How do we use your information?</strong> We process your personal data as permitted by applicable data protection laws and our internal policies, including Accenture’s Global Data Privacy Policy 0090.'),
      p('We analyze your information to determine what is most effective about our site, to help us identify ways to improve it, and eventually, to determine how we can tailor our site to make it more effective for you and other users. We may also use your information for certain other purposes, where we have the legal right to do so, such as complying with requests from public authorities or conducting internal investigations.'),
      p('<strong>Will we share your information with outside parties?</strong> As a global organization, information we collect may be transferred internationally throughout Accenture’s worldwide organization. In addition, we may at times share your information with certain third parties, such as our service providers.'),
      `<p style="margin:0;line-height:1.6;"><strong>How do we protect your information?</strong> The protection of your information is important to us. We will process your information in accordance with applicable data protection legislation, and will take appropriate steps to maintain the security of this site.</p>`,
    ].join('');
  }

  _termsContent() {
    const p = (text) => `<p style="margin:0 0 16px;line-height:1.6;">${text}</p>`;
    return [
      p('Your access to and use of this site is subject to the following terms and conditions and all applicable laws. By accessing and using this site, you accept the following terms and conditions, without limitation or qualification.'),
      p('The information provided on this site is free of charge and for informational purposes and internal use only. Unless otherwise stated, the contents of this site including, but not limited to, the text and images contained herein and their arrangement are the property of Accenture. All trademarks used or referred to in this website are the property of their respective owners.'),
      p('Nothing contained in this site shall be construed as conferring by implication, estoppel, or otherwise, any license or right to any copyright, patent, trademark or other proprietary interest of Accenture or any third party. This site and the content provided in this site, including, but not limited to, graphic images, audio, video, html code, buttons, and text, may not be copied, reproduced, republished, uploaded, posted, transmitted, or distributed in any way, without the prior written consent of Accenture, except that you may download, display, and print one copy of the materials on any single computer solely for your personal, non-commercial use, provided that you do not modify the material in any way and you keep intact all copyright, trademark, and other proprietary notices. Links on this site may lead to services or sites not operated by Accenture. No judgment or warranty is made with respect to such other services or sites and Accenture takes no responsibility for such other sites or services. A link to another site or service is not an endorsement of that site or service. Any use you make of the information provided on this site, or any site or service linked to by this site, is at your own risk.'),
      p('This site and its contents are provided “as is” and Accenture makes no representation or warranty of any kind with respect to this site or any site or service accessible through this site. Accenture expressly disclaims all express and implied warranties including, but not limited to, the implied warranties of merchantability, fitness for a particular purpose, title, and non-infringement. In no event will Accenture be liable to any party for any direct, indirect, incidental, special, exemplary, consequential, or other damages (including, but not limited to, lost profits, business interruption, loss of programs or data) without regard to the form of action and whether in contract, tort, negligence, strict liability, or otherwise, arising out of or in connection with this site, any content on or accessed through this site or any site service linked to, or any copying, displaying, or use thereof.'),
      p('Accenture maintains this site in Illinois, U.S.A. and you agree that these terms of use and any legal action or proceeding relating to this site shall be governed by the laws of the State of Illinois without reference to its choice of law rules. If you attempt to bring any legal proceedings against Accenture you specifically acknowledge that Accenture is free to choose the jurisdiction of our preference as to where such action against us may be held. As you have agreed by using this site to choose the laws of the State of Illinois to govern any such proceedings, we will probably choose to defend any such action in Illinois and we can make this decision entirely as it suits us, without regard to where in the world you are located, or from where in the world you visited this site.'),
      `<p style="margin:0;line-height:1.6;">You are responsible for complying with the laws of the jurisdiction from which you are accessing this site and you agree that you will not access or use the information on this site in violation of such laws. Unless expressly stated otherwise herein, any information submitted by you through this site shall be deemed non-confidential and non-proprietary. You represent that you have the lawful right to submit such information and agree that you will not submit any information unless you are legally entitled to do so. Because of the open nature of the Internet, we recommend that you not submit information you consider confidential.</p>`,
    ].join('');
  }

  // ─── Utilities ────────────────────────────────────────────────────────────

  /**
   * Escapes a string for safe insertion as HTML text content.
   * Prevents XSS from attribute values containing angle brackets or ampersands.
   * @param {string} str
   * @returns {string}
   */
  _escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /**
   * Escapes a string for safe insertion as an HTML attribute value (inside double quotes).
   * @param {string} str
   * @returns {string}
   */
  _escapeAttr(str) {
    return String(str)
      .replace(/&/g,  '&amp;')
      .replace(/"/g,  '&quot;')
      .replace(/'/g,  '&#x27;');
  }
}

// Register as <ads-footer> — mirrors customElements.define('ads-*', ...) from
// the other ADS web component files in this project.
customElements.define('ads-footer', AdsFooter);
