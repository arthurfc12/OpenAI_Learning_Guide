/**
 * ADS Toast — <ads-toast>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 * Native Custom Element, shadow DOM. No framework or build step required.
 *
 * A Toast is a brief, temporary notification that appears at the screen edge
 * to confirm an action, report background activity, or surface a non-critical
 * system event. It auto-dismisses after a configurable duration.
 *
 * Attributes:
 *   status    "default" | "success" | "warning" | "critical" | "info"
 *             Default: "default". Controls the left accent bar colour and
 *             the status icon shown alongside the content.
 *
 *   heading   string. The title line of the toast.
 *
 *   device    "desktop" | "mobile"   Default: "desktop"
 *             Controls sizing — 552px wide, 24px bottom pad, 32px icon
 *             (desktop) vs auto width up to 552px, 16px pad (20px left),
 *             24px icon (mobile).
 *
 *   duration  number (milliseconds). Auto-dismiss delay when show() is called.
 *             0 = no auto-dismiss. Default: 20000.
 *
 *   open      Boolean (presence). Forces the toast permanently visible —
 *             used for anatomy diagrams and documentation demos only.
 *             Cannot be dismissed while this attribute is set.
 *
 * Slots:
 *   (default)  Body content — the descriptive message below the title.
 *
 * Shadow parts:
 *   container  The main toast panel div.
 *
 * Public instance methods:
 *   show(ms?)  Make the toast visible. Starts auto-dismiss timer if ms > 0
 *              (falls back to the `duration` attribute if ms is omitted).
 *   hide()     Dismiss with exit animation. No-op when `open` attr is set.
 *   toggle()   Toggle visible / hidden.
 *
 * Static factory:
 *   AdsToast.show({ status, heading, message, duration, position, device })
 *   Creates and shows a toast from any script context without pre-existing HTML.
 *   Manages a fixed-position region container in document.body.
 *   Returns the created <ads-toast> element.
 *
 * Events dispatched (bubbles, composed):
 *   ads-toast-show     — fired when the toast becomes visible
 *   ads-toast-dismiss  — fired when the toast is dismissed
 *
 * Tokens (from spec-tokens.css):
 *   --toast-background, --toast-border-color, --toast-border-width,
 *   --toast-statusbar-width, --toast-title-color, --toast-body-color,
 *   --toast-statusbar-color-brand/success/warning/critical/info — the left
 *     status bar (lighter -200 values in dark),
 *   --global-icon-color-success/warning/critical/info — the status icon,
 *   --toast-icon-width/height-desktop/mobile, --toast-width-desktop, --shadow-md,
 *   --toast-padding-{top,right,bottom,left}-{desktop,mobile}, --toast-corners,
 *   --global-gap-{1xs,sm,md,lg,xl}, --typeramp-heading-2xs-*, --typeramp-uitext-sm-*.
 *   The close button is <ads-close-button> and uses its own --buttonclose-* tokens.
 *
 * Usage — forced open (documentation / anatomy demos):
 *   <ads-toast status="success" heading="File saved" open>
 *     <p>Your changes have been saved successfully.</p>
 *   </ads-toast>
 *
 * Usage — programmatic via instance API:
 *   <ads-toast id="t" status="critical" heading="Session expiring"
 *              duration="8000">
 *     <p>Your session expires in 2 minutes.</p>
 *   </ads-toast>
 *   <script>document.getElementById('t').show();</script>
 *
 * Usage — programmatic via static factory (no HTML required):
 *   <script>
 *     AdsToast.show({
 *       status: 'success',
 *       heading: 'File saved',
 *       message: 'Your changes were saved.',
 *       duration: 5000,
 *       position: 'top-right'
 *     });
 *   </script>
 */

class AdsToast extends HTMLElement {

  static get observedAttributes() {
    return ['status', 'heading', 'device', 'duration', 'open'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._visible  = false; // tracks JS-controlled show/hide state
    this._timer    = null;  // auto-dismiss timer handle
    this._h_close  = null;  // stored close-button handler for re-use across show() cycles
  }

  // ── Attribute accessors ─────────────────────────────────────────────────

  get status()   { return this.getAttribute('status')  || 'default'; }
  get heading()  { return this.getAttribute('heading') || ''; }
  get device()   { return this.getAttribute('device')  || 'desktop'; }
  get duration() { return parseInt(this.getAttribute('duration') ?? '20000', 10); }
  get isForced() { return this.hasAttribute('open'); }

  // ── Lifecycle ───────────────────────────────────────────────────────────

  connectedCallback() {
    this._render();
    this._bindClose();
    // Forced-open state is handled declaratively by CSS :host([open]) — no JS needed.
  }

  disconnectedCallback() {
    this._clearTimer();
    // Shadow DOM is garbage-collected with the host; listener cleanup is automatic.
  }

  attributeChangedCallback(name, _old, _val) {
    if (!this.isConnected) return;
    const wasVisible = this._visible;

    // Full re-render on any attribute change; shadow DOM is completely replaced.
    this._render();
    this._h_close = null; // old handler references a now-gone element; reset it
    this._bindClose();

    // Restore JS-controlled visible state (not forced-open) after re-render.
    // Forced-open state re-applies automatically via CSS :host([open]).
    if (wasVisible && !this.isForced) {
      const container = this.shadowRoot.querySelector('.toast__container');
      if (container) {
        container.style.display       = 'flex';
        container.style.pointerEvents = 'auto';
        container.classList.add('toast__container--visible');
      }
    }
  }

  // ── Public instance API ─────────────────────────────────────────────────

  /**
   * Show the toast. Optionally override the auto-dismiss duration.
   * @param {number} [ms] - Auto-dismiss delay in ms. 0 = none. Falls back to `duration` attr.
   */
  show(ms) {
    this._setVisible(true);
    const delay = ms !== undefined ? ms : this.duration;
    if (delay > 0) {
      this._clearTimer();
      this._timer = setTimeout(() => this.hide(), delay);

      // Animate the accent bar from height 0 → 100% over the exact same duration.
      // Inline style keeps the bar at full height (forwards fill) even during the
      // exit opacity transition — avoids a snap-back visible during the fade-out.
      const bar = this.shadowRoot.querySelector('.toast__accent-bar');
      if (bar) bar.style.animation = `toast-timer-fill ${delay}ms linear forwards`;
    }
  }

  /** Dismiss the toast with exit animation. No-op when `open` attr is set. */
  hide() {
    if (this.isForced) return;
    this._clearTimer();
    this._setVisible(false);
  }

  toggle() { this._visible ? this.hide() : this.show(); }

  // ── Static factory ──────────────────────────────────────────────────────

  /**
   * Create and show a toast from any script context.
   * Lazily creates a fixed-position region container in document.body
   * and removes the toast element from the DOM after it dismisses.
   *
   * @param {object} opts
   * @param {"default"|"success"|"warning"|"critical"|"info"} [opts.status="default"]
   * @param {string}  opts.heading  - Title text (required).
   * @param {string}  [opts.message=""]    - Body message text.
   * @param {number}  [opts.duration=5000] - Auto-dismiss ms. 0 = no auto-dismiss.
   * @param {"top-right"|"bottom-right"|"top-left"|"bottom-left"} [opts.position="top-right"]
   * @param {"desktop"|"mobile"} [opts.device="desktop"]
   * @returns {AdsToast}
   */
  static show({
    status   = 'default',
    heading  = '',
    message  = '',
    duration = 20000,
    position = 'top-right',
    device   = 'desktop',
  } = {}) {
    const region = AdsToast._getRegion(position);

    const el = document.createElement('ads-toast');
    el.setAttribute('status',   status);
    el.setAttribute('heading',  heading);
    el.setAttribute('device',   device);
    el.setAttribute('duration', String(duration));
    if (message) el.innerHTML = `<p>${message}</p>`;
    region.appendChild(el);

    // Remove element from DOM after the exit animation completes (300ms + buffer).
    el.addEventListener('ads-toast-dismiss', () => {
      setTimeout(() => el.remove(), 350);
    }, { once: true });

    el.show(duration);
    return el;
  }

  /**
   * Get or lazily create the fixed-position region container for the given corner.
   * Regions are reused across multiple AdsToast.show() calls at the same position.
   * @param {string} position - e.g. "top-right"
   * @returns {HTMLElement}
   */
  static _getRegion(position) {
    const id = `ads-toast-region-${position}`;
    let region = document.getElementById(id);
    if (!region) {
      region = document.createElement('div');
      region.id = id;
      // ARIA: treat the region as a live area so screen readers announce new toasts.
      region.setAttribute('role',       'region');
      region.setAttribute('aria-label', 'Notifications');
      region.setAttribute('aria-live',  'polite');

      // Map "top-right" → { top: 24px, right: 24px } etc. (--global-gap-md)
      const [vSide, hSide] = position.split('-');
      Object.assign(region.style, {
        position:      'fixed',
        [vSide]:       'var(--global-gap-md, 24px)',
        [hSide]:       'var(--global-gap-md, 24px)',
        display:       'flex',
        // Top positions stack downward; bottom positions stack upward.
        flexDirection: vSide === 'top' ? 'column' : 'column-reverse',
        gap:           'var(--global-gap-xs, 12px)',
        zIndex:        'var(--z-toast, 600)', // above modals (500), below tooltips (700)
        // region itself is click-through; individual toasts re-enable pointer-events
        pointerEvents: 'none',
        width:         'var(--toast-width-desktop, 552px)',
        // Keep a 24px margin on both sides on narrow screens
        maxWidth:      'calc(100vw - 2 * var(--global-gap-md, 24px))',
      });

      document.body.appendChild(region);
    }
    return region;
  }

  // ── Internal helpers ────────────────────────────────────────────────────

  /**
   * Toggle the visible/hidden CSS state using ADS medium motion (300ms).
   * @param {boolean} visible
   */
  _setVisible(visible) {
    this._visible = visible;
    const container = this.shadowRoot.querySelector('.toast__container');
    if (!container) return;

    if (visible) {
      // Un-hide the container, then trigger the CSS transition on the next frame.
      container.style.display       = 'flex';
      container.style.pointerEvents = 'auto';
      // Force a reflow so the browser registers the initial (opacity:0 / translateX:40px)
      // state before applying the transition target class.
      void container.offsetHeight;
      container.classList.add('toast__container--visible');
      this.dispatchEvent(new CustomEvent('ads-toast-show', { bubbles: true, composed: true }));
    } else {
      container.classList.remove('toast__container--visible');
      // Wait for the exit animation to finish before collapsing the layout.
      container.addEventListener('transitionend', () => {
        if (!this._visible) {
          container.style.display       = 'none';
          container.style.pointerEvents = 'none';
        }
      }, { once: true });
      this.dispatchEvent(new CustomEvent('ads-toast-dismiss', { bubbles: true, composed: true }));
    }
  }

  _clearTimer() {
    if (this._timer) { clearTimeout(this._timer); this._timer = null; }
  }

  /** Bind the close button listener. Stored on this._h_close so it survives show/hide cycles.
   *  Listens for ads-click (the ads-close-button custom event) which bubbles and is composed. */
  _bindClose() {
    const btn = this.shadowRoot.querySelector('ads-close-button');
    if (!btn) return;
    if (!this._h_close) this._h_close = () => this.hide();
    btn.addEventListener('ads-click', this._h_close);
  }

  // ── SVG icon paths (Material Icons) ────────────────────────────────────

  /**
   * Returns the SVG path data for the given status icon, or null for "default"
   * (which intentionally has no icon).
   * @param {string} status
   * @returns {string|null}
   */
  static _iconPath(status) {
    const paths = {
      success:  'M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z',
      warning:  'M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z',
      critical: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z',
      info:     'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-4h2v4zm0-8h-2V7h2v2z',
    };
    return paths[status] || null;
  }

  // ── Render ──────────────────────────────────────────────────────────────

  _render() {
    const status   = this.status;
    const heading  = this.heading;
    const isMobile = this.device === 'mobile';
    const iconPath = AdsToast._iconPath(status);

    // Urgent statuses use role="alert" (assertive); informational use role="status" (polite).
    const ariaRole = (status === 'critical' || status === 'warning') ? 'alert' : 'status';
    const ariaLive = ariaRole === 'alert' ? 'assertive' : 'polite';

    const iconMarkup = iconPath ? /* html */`
      <div class="toast__icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="${iconPath}"/>
        </svg>
      </div>` : '';

    this.shadowRoot.innerHTML = /* html */`
      <style>${this._css(status, isMobile, !!iconPath)}</style>

      <div class="toast__container" part="container"
           role="${ariaRole}" aria-live="${ariaLive}" aria-atomic="true">

        <!-- 8px left accent bar — colour driven by CSS token per status variant -->
        <div class="toast__accent-bar" aria-hidden="true"></div>

        ${iconMarkup}

        <!-- Content: title + default slot for body message -->
        <div class="toast__content">
          <p class="toast__title">${heading}</p>
          <div class="toast__body">
            <slot></slot>
          </div>
        </div>

        <!-- Close button — ads-close-button component, absolute top-right (per Figma spec).
             Requires ads-close-button.js to be loaded on the same page. -->
        <ads-close-button aria-label="Close notification"></ads-close-button>

      </div>
    `;
  }

  _css(status, isMobile, hasIcon) {
    // Every length below is a token: the toast component token where one
    // exists (they alias semantic / primitive tokens), otherwise a semantic
    // token, otherwise a primitive. Length tokens are px — use var() directly.
    //
    // Left padding — desktop: 32 without an icon (Figma Default binds
    // Global/Gap/LG), 20 with one (--toast-padding-left-desktop). Mobile: 20.
    const padLeft = isMobile
      ? 'var(--toast-padding-left-mobile, 20px)'
      : (hasIcon ? 'var(--toast-padding-left-desktop, 20px)' : 'var(--global-gap-lg, 32px)');
    // Bottom padding — 24 on desktop, 16 on mobile.
    const padBottom = isMobile
      ? 'var(--toast-padding-bottom-mobile, 16px)'
      : 'var(--toast-padding-bottom-desktop, 24px)';
    const padTop   = isMobile ? 'var(--toast-padding-top-mobile, 16px)'   : 'var(--toast-padding-top-desktop, 16px)';
    const padRight = isMobile ? 'var(--toast-padding-right-mobile, 16px)' : 'var(--toast-padding-right-desktop, 16px)';

    // Width — desktop is fixed at 552px. Mobile is auto (fills its parent)
    // and never wider than the desktop width.
    const widthCss = isMobile
      ? 'auto'
      : 'var(--toast-width-desktop, 552px)';
    const maxWidthCss = isMobile
      ? 'var(--toast-width-desktop, 552px)'
      : '100%';

    // Title — Heading 2XS. Desktop uses the type-ramp tokens (24/28 at
    // 1280px and up, 20/24 below, so it follows the viewport). device="mobile"
    // must show the mobile size at any width, and no token holds the mobile
    // value at desktop widths, so those three values stay literal.
    const titleType = isMobile
      ? 'font-size: 20px; line-height: 24px; letter-spacing: -0.6px;'
      : `font-size: var(--typeramp-heading-2xs-font-size, 24px);
        line-height: var(--typeramp-heading-2xs-line-height, 28px);
        letter-spacing: var(--typeramp-heading-2xs-letter-spacing, -0.72px);`;
    const iconWCss = isMobile
      ? 'var(--toast-icon-width-mobile, 24px)'
      : 'var(--toast-icon-width-desktop, 32px)';
    const iconHCss = isMobile
      ? 'var(--toast-icon-height-mobile, 24px)'
      : 'var(--toast-icon-height-desktop, 32px)';

    // Accent bar — uses ADS toast statusbar colour tokens (auto-swap in dark mode)
    const accentVar = {
      default:  'var(--toast-statusbar-color-brand,    #a100ff)',
      success:  'var(--toast-statusbar-color-success,  #167c61)',
      warning:  'var(--toast-statusbar-color-warning,  #c16b02)',
      critical: 'var(--toast-statusbar-color-critical, #d60d0d)',
      info:     'var(--toast-statusbar-color-info,     #224bff)',
    }[status];

    // Icon — semantic icon colour per status (as Figma binds Global/Icon/Color/*).
    // Same values as the accent bar in both modes (300 light, 200 dark).
    // The default status has no icon.
    const iconVar = {
      default:  'var(--global-icon-color-brand,    #a100ff)',
      success:  'var(--global-icon-color-success,  #167c61)',
      warning:  'var(--global-icon-color-warning,  #c16b02)',
      critical: 'var(--global-icon-color-critical, #d60d0d)',
      info:     'var(--global-icon-color-info,     #224bff)',
    }[status];

    return /* css */`
      /* ── Host ───────────────────────────────────────────────────────────── */
      :host {
        display: block;
        width: ${widthCss};
        max-width: ${maxWidthCss};
        pointer-events: auto;
      }

      /* ── Container ──────────────────────────────────────────────────────── */
      /* Hidden by default — JS transitions it to display:flex on show(). */
      .toast__container {
        position: relative;
        display: none;
        flex-direction: row;
        align-items: flex-start;
        gap: var(--global-gap-sm, 16px);
        padding: ${padTop} ${padRight} ${padBottom} ${padLeft};
        background: var(--toast-background, #ffffff);
        /* 1px border in dark mode (Neutral 300), 0 in light. A real border:
           it adds 2px to the toast, and Figma's stroke is set to take up
           space the same way. */
        border: var(--toast-border-width, 0px) solid var(--toast-border-color, transparent);
        border-radius: var(--toast-corners, 0px);
        box-shadow: var(--shadow-md);
        pointer-events: none; /* re-enabled by JS on show() */
        /* ADS medium motion: slide in from right + fade */
        opacity: 0;
        transform: translateX(var(--spacing-40, 40px)); /* slide-in distance */
        transition:
          opacity   var(--duration-moderate, 300ms) var(--easing-moderate, cubic-bezier(0, 0, 0.58, 1)),
          transform var(--duration-moderate, 300ms) var(--easing-moderate, cubic-bezier(0, 0, 0.58, 1));
      }

      /* Visible state — applied/removed by JS */
      .toast__container--visible {
        opacity: 1;
        transform: translateX(0);
      }

      /* Forced-open for anatomy diagrams (open attribute on host) — CSS only */
      :host([open]) .toast__container {
        display: flex;
        pointer-events: auto;
        opacity: 1;
        transform: translateX(0);
        transition: none; /* no animation in static docs demos */
      }

      /* ── Accent bar — visual countdown timer ───────────────────────────── */
      /* Starts at height 0 (empty). show() applies toast-timer-fill animation
         that grows it to 100% over the exact dismiss duration. Forced-open
         specimens (docs/anatomy) skip the animation and show a full bar.     */
      @keyframes toast-timer-fill {
        from { height: 0%; }
        to   { height: 100%; }
      }

      .toast__accent-bar {
        position: absolute;
        top: 0;
        left: 0;
        height: 0%;
        width: var(--toast-statusbar-width, 8px);
        background: ${accentVar};
      }

      /* Forced-open (docs mode): full bar, no animation */
      :host([open]) .toast__accent-bar {
        height: 100%;
      }

      /* ── Status icon ────────────────────────────────────────────────────── */
      .toast__icon {
        flex-shrink: 0;
        width: ${iconWCss};
        height: ${iconHCss};
        color: ${iconVar};
        display: flex;
        align-items: center;
        justify-content: center;
        margin-top: 2px; /* optical alignment with first line of title — no 2px spacing token */
      }
      .toast__icon svg { width: 100%; height: 100%; }

      /* ── Content column ─────────────────────────────────────────────────── */
      /* flex:1 fills remaining width. 40px right clearance for the close button. */
      .toast__content {
        flex: 1 1 0;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: var(--global-gap-1xs, 8px);
        padding-right: var(--global-gap-xl, 40px); /* clears the 48px close button */
      }

      /* ── Title ──────────────────────────────────────────────────────────── */
      /* Heading/2XS/Semibold: 24/28 desktop, 20/24 mobile (see titleType) */
      .toast__title {
        margin: 0;
        ${titleType}
        font-weight: var(--font-weight-semibold, 600);
        color: var(--toast-title-color, var(--global-text-headline-color-primary, #000));
        font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
      }

      /* ── Body slot ──────────────────────────────────────────────────────── */
      /* UI Text SM (14/16) on desktop and mobile — same style as Figma */
      .toast__body {
        color: var(--toast-body-color, var(--global-text-body-color-secondary, #505050));
        font-size: var(--typeramp-uitext-sm-font-size, 14px);
        line-height: var(--typeramp-uitext-sm-line-height, 16px);
        letter-spacing: var(--typeramp-uitext-sm-letter-spacing, 0px);
        font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
      }
      /* Strip default paragraph margins from slotted content */
      .toast__body ::slotted(p)  { margin: 0; }
      .toast__body ::slotted(*)  { margin: 0; }

      /* ── Close button — ads-close-button positioning ───────────────────── */
      /* ads-close-button handles all visual styles (48×48px, hover fill,
         focus ring) internally via its own shadow CSS and token family.
         We only need to absolutely-position the host element here.          */
      ads-close-button {
        position: absolute;
        top: 0;
        right: 0;
      }
    `;
  }
}

AdsToast._seq = 0;
customElements.define('ads-toast', AdsToast);
