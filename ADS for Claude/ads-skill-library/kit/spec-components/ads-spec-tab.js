/**
 * ads-spec-tab.js — ADS Tab native Web Component
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * Two custom elements are registered:
 *
 *   <ads-tab-item> — wraps the content for a single panel.
 *     Attributes: label (string), disabled (boolean), href (string)
 *     Slot "icon": an optional <svg slot="icon"> child is cloned into the
 *     tab button (it is never rendered inside the panel itself).
 *     When href is set, the tab renders as an <a> (external link) rather than
 *     a <button>. External tabs open in a new tab and do NOT trigger panel
 *     switching — they navigate via the anchor href directly.
 *
 *   <ads-tab> — parent container that reads slotted <ads-tab-item> children,
 *     builds the tab button bar, and manages selection + hover animation.
 *     Attributes: size (sm|md|lg), align-tabs (start|center|end),
 *                 orientation (horizontal|vertical), activetabid (number), inverse (boolean),
 *                 icon-position (leading|trailing, default leading)
 *     Events:    adsTabChanged (cancelable), activeTabIdChanged
 *     Slot "actions": optional trailing content (e.g. external-link icon
 *     buttons) rendered at the end of the nav row, after the tab bar and its
 *     scroll arrows. It takes its own space, so tabs scroll before they
 *     overlap it. Hidden when empty and in vertical orientation.
 *     Shadow parts: "nav" (the full tab row — tabs, scroll arrows, actions),
 *     "actions", "tab" (each tab button / link) and "panel" (the content
 *     area around the selected item). Use ::part(nav) for page-level
 *     treatments such as position: sticky; ::part(tab) for per-tab layout
 *     such as letting long vertical-tab labels wrap (white-space: normal)
 *     inside a fixed-width ::part(nav); ::part(panel) to change the
 *     panel's default 40px top inset.
 *
 * Overflow: when the tabs are wider than the available space (horizontal
 * orientation), prev/next chevron buttons appear at the ends of the bar and
 * scroll it by ~80% of its visible width. The arrow at the scroll limit is
 * disabled. Selecting a tab (click, ←/→, or activetabid) scrolls it into view.
 * Arrows use the ghost icon-button tokens (--button-ghost-*-neutral / -inverse,
 * --button-icon-width-sm/md/lg) and Material Sharp chevron_left / chevron_right.
 *
 * Icons: an item's <svg slot="icon"> renders before (leading) or after
 * (trailing) the label, per the group's icon-position. Icon size mirrors
 * ads-button — SM 16px (Icon/XS) · MD 20px (Icon/SM) · LG 24px (Icon/MD) —
 * via --tab-icon-width/height-{size}, which alias --button-general-icon-*.
 * Label gap: --tab-icon-spacing (8px). Color: currentColor, so the icon
 * follows the tab's rested / hover / selected / disabled text color.
 *
 * Motion: a single .tab-indicator element slides to the selected tab on click
 * via transform: translateX() + width — GPU-accelerated, --duration-fast
 * + --easing-standard per ADS motion principles (Productive / Fast tier).
 * The indicator does NOT move on hover — it only animates to the newly selected tab.
 * Vertical orientation uses the same single indicator on the right edge
 * (transform: translateY() + height). There it also follows the pointer:
 * it slides to the hovered tab and back to the selected one when the
 * pointer leaves the list, so only one accent ever shows.
 *
 * Typography: size-specific UI Text ramp tokens (uitext-sm/md/lg).
 *
 * Spacing: --global-gap-* semantic tokens throughout (no primitive --spacing-*
 * or component-scoped --tab-padding-* references).
 *
 * Token dependency: all --tab-*, --typeramp-uitext-*, --global-gap-*,
 * --focusblock-*, --duration-fast, --easing-standard values cascade from
 * spec-tokens.css / style.css through the shadow boundary automatically.
 */


// ─── ads-tab-item ─────────────────────────────────────────────────────────────
// Content pane for a single tab. Hidden by default; display:block when [selected].

class AdsTabItem extends HTMLElement {
  static get observedAttributes() { return ['label', 'disabled', 'href']; }

  get label()    { return this.getAttribute('label') || ''; }
  get disabled() { return this.hasAttribute('disabled'); }
  get href()     { return this.getAttribute('href'); }

  constructor() {
    super();
    // Default slot shows the panel content. The named "icon" slot is hidden:
    // the icon is only a source for the parent's tab button, which clones it.
    // Its slotchange lets the parent rebuild when an icon is added/removed.
    this.attachShadow({ mode: 'open' }).innerHTML =
      '<slot></slot><slot name="icon" style="display:none"></slot>';
    this.shadowRoot.querySelector('slot[name="icon"]')
      .addEventListener('slotchange', () => this._notifyParent());
  }

  connectedCallback() {
    this.style.display = 'none';
  }

  /** The <svg slot="icon"> child, if any. */
  get iconElement() {
    return this.querySelector(':scope > [slot="icon"]');
  }

  _notifyParent() {
    this.dispatchEvent(new CustomEvent('tabPropChanged', {
      bubbles: true,
      composed: true,
    }));
  }

  attributeChangedCallback() {
    // Notify parent to re-render the button bar when label or disabled changes
    this._notifyParent();
  }
}


// ─── ads-tab ──────────────────────────────────────────────────────────────────

class AdsTab extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._tabs = [];
  }

  static get observedAttributes() {
    return ['size', 'align-tabs', 'orientation', 'activetabid', 'inverse', 'icon-position'];
  }

  // ── Property accessors ──────────────────────────────────────────────────────

  get size()        { return this.getAttribute('size') || 'md'; }
  get alignTabs()   { return this.getAttribute('align-tabs') || 'start'; }
  get orientation() { return this.getAttribute('orientation') || 'horizontal'; }
  get inverse()     { return this.hasAttribute('inverse'); }
  /** Where item icons sit relative to the label. Anything but "trailing" → leading. */
  get iconPosition() { return this.getAttribute('icon-position') === 'trailing' ? 'trailing' : 'leading'; }

  get activeTabId() {
    return parseInt(this.getAttribute('activetabid') || '0', 10);
  }
  set activeTabId(val) {
    this.setAttribute('activetabid', String(val));
  }

  // ── Lifecycle ───────────────────────────────────────────────────────────────

  connectedCallback() {
    this._renderShell();
  }

  attributeChangedCallback(name) {
    if (!this.shadowRoot.querySelector('.ads-tab')) return;

    if (name === 'activetabid') {
      this._updateSelectedTab();
      // Slide indicator to newly-active tab with transition
      const btn = this.shadowRoot.querySelectorAll('.ads-tab-item-label')[this.activeTabId];
      if (btn) {
        this._positionIndicator(btn, { instant: false });
        this._scrollTabIntoView(btn);
      }
      this.dispatchEvent(new CustomEvent('activeTabIdChanged', {
        detail: { activeTabId: this.activeTabId },
      }));
    } else {
      // Appearance attribute (size, align-tabs, orientation, inverse, icon-position) changed
      this._rebuildTabList();
    }
  }

  // ── Shell render ────────────────────────────────────────────────────────────
  // Renders the outer structure once. Tab list contents are built by _rebuildTabList().

  _renderShell() {
    this.shadowRoot.innerHTML = `
      <style>${this._styles()}</style>
      <div class="ads-tab-container ${this.orientation}">
        <!-- .ads-tab-nav: flex row holding [prev arrow] [scrolling tab bar] [next arrow].
             Carries the optional page-nav divider + inset so the arrows sit
             inside it alongside the tabs. -->
        <!-- part="nav" lets the page style the whole row from outside, e.g.
             position: sticky for the doc-site page tab bar. -->
        <div class="ads-tab-nav" part="nav">
          <!-- Scroll arrows — only shown while the tabs overflow (horizontal only).
               Not in the Tab order and hidden from assistive tech: every tab is
               already reachable with ←/→, and selecting one scrolls it into view. -->
          <button class="ads-tab-scroll ads-tab-scroll--prev" type="button"
                  tabindex="-1" aria-hidden="true" title="Scroll tabs left" hidden>
            <!-- Material Sharp chevron_left -->
            <svg class="ads-tab-scroll__icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12l4.58-4.59z"/>
            </svg>
          </button>
          <div class="ads-tab-bar">
            <ul class="ads-tab" role="tablist"></ul>
            <!-- Single shared indicator that slides between tabs on selection.
                 Uses transform:translateX + width so the transition is GPU-accelerated.
                 Lives inside the scrolling bar, so it scrolls with the tabs.
                 In vertical orientation it runs down the right edge instead
                 (translateY + height) and also follows the hovered tab. -->
            <div class="tab-indicator" aria-hidden="true"></div>
          </div>
          <button class="ads-tab-scroll ads-tab-scroll--next" type="button"
                  tabindex="-1" aria-hidden="true" title="Scroll tabs right" hidden>
            <!-- Material Sharp chevron_right -->
            <svg class="ads-tab-scroll__icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6-6-6z"/>
            </svg>
          </button>
          <!-- Optional trailing actions (slot="actions"). Hidden until something
               is slotted (.ads-tab-actions--filled toggled on slotchange). -->
          <div class="ads-tab-actions" part="actions">
            <slot name="actions"></slot>
          </div>
        </div>
        <div class="ads-tab-content" part="panel">
          <slot></slot>
        </div>
      </div>
    `;

    const slot = this.shadowRoot.querySelector('slot:not([name])');
    slot.addEventListener('slotchange', () => this._onSlotChange());

    // Show the actions area only when it has content, so tabs without
    // actions keep their exact previous layout.
    const actionsSlot = this.shadowRoot.querySelector('slot[name="actions"]');
    const actionsBox  = this.shadowRoot.querySelector('.ads-tab-actions');
    const syncActions = () => actionsBox.classList.toggle(
      'ads-tab-actions--filled', actionsSlot.assignedElements().length > 0);
    actionsSlot.addEventListener('slotchange', () => {
      syncActions();
      // The actions take width from the bar, so re-check tab overflow.
      this._updateScrollButtons();
    });
    syncActions();
    this.addEventListener('tabPropChanged', () => this._onSlotChange());
    this._setupOverflowScroll();
  }

  // ── Overflow scrolling ──────────────────────────────────────────────────────
  // When the tabs are wider than the space available, prev/next arrow buttons
  // appear at either end of the bar. Each click scrolls by ~80% of the visible
  // width; the arrow at the scroll limit is disabled rather than hidden so the
  // tabs don't shift as the user scrolls. Swipe / trackpad scrolling still works.

  _setupOverflowScroll() {
    const bar  = this.shadowRoot.querySelector('.ads-tab-bar');
    const prev = this.shadowRoot.querySelector('.ads-tab-scroll--prev');
    const next = this.shadowRoot.querySelector('.ads-tab-scroll--next');

    prev.addEventListener('click', () => this._scrollByPage(-1));
    next.addEventListener('click', () => this._scrollByPage(1));
    bar.addEventListener('scroll', () => this._updateScrollButtons(), { passive: true });

    // Container or content size changes (viewport resize, labels changing,
    // fonts loading) can start or stop the overflow.
    if ('ResizeObserver' in window) {
      this._resizeObserver = new ResizeObserver(() => {
        this._updateScrollButtons();
        // Re-place the indicator: in vertical mode wrapped labels change
        // height when the width changes
        const activeBtn = this.shadowRoot.querySelectorAll('.ads-tab-item-label')[this.activeTabId];
        if (activeBtn) this._positionIndicator(activeBtn, { instant: true });
      });
      this._resizeObserver.observe(this.shadowRoot.querySelector('.ads-tab-nav'));
      this._resizeObserver.observe(this.shadowRoot.querySelector('.ads-tab'));
    }
  }

  disconnectedCallback() {
    if (this._resizeObserver) this._resizeObserver.disconnect();
  }

  /** Smooth scrolling unless the user asked for reduced motion. */
  _scrollBehavior() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  }

  _scrollByPage(direction) {
    const bar = this.shadowRoot.querySelector('.ads-tab-bar');
    bar.scrollBy({ left: direction * bar.clientWidth * 0.8, behavior: this._scrollBehavior() });
  }

  /**
   * Shows the arrows only while the tab list is wider than the space it has,
   * and disables the one that can't scroll any further.
   * Overflow is measured against .ads-tab-nav's content width (not the bar's),
   * so showing the arrows — which narrows the bar — can't flip the result and
   * cause show/hide flicker.
   */
  _updateScrollButtons() {
    const nav  = this.shadowRoot.querySelector('.ads-tab-nav');
    const bar  = this.shadowRoot.querySelector('.ads-tab-bar');
    const list = this.shadowRoot.querySelector('.ads-tab');
    const prev = this.shadowRoot.querySelector('.ads-tab-scroll--prev');
    const next = this.shadowRoot.querySelector('.ads-tab-scroll--next');
    if (!nav || !bar || !list || !prev || !next) return;

    const navStyle  = getComputedStyle(nav);
    const available = nav.clientWidth - parseFloat(navStyle.paddingLeft) - parseFloat(navStyle.paddingRight);
    const overflowing = this.orientation !== 'vertical' && list.scrollWidth > available + 1;

    prev.hidden = next.hidden = !overflowing;
    if (!overflowing) {
      bar.scrollLeft = 0;
      return;
    }
    const maxScroll = bar.scrollWidth - bar.clientWidth;
    prev.disabled = bar.scrollLeft <= 1;
    next.disabled = bar.scrollLeft >= maxScroll - 1;
  }

  /**
   * Scrolls the bar the minimum amount needed to show `btn` in full (with a
   * little breathing room), e.g. after arrow-key or programmatic selection.
   */
  _scrollTabIntoView(btn, { instant = false } = {}) {
    const bar = this.shadowRoot.querySelector('.ads-tab-bar');
    if (!bar || !btn || this.orientation === 'vertical') return;
    const barRect = bar.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    const margin  = 16;
    let delta = 0;
    if (btnRect.left < barRect.left) delta = btnRect.left - barRect.left - margin;
    else if (btnRect.right > barRect.right) delta = btnRect.right - barRect.right + margin;
    if (delta) bar.scrollBy({ left: delta, behavior: instant ? 'auto' : this._scrollBehavior() });
  }

  // ── Slot change ─────────────────────────────────────────────────────────────

  _onSlotChange() {
    const slot = this.shadowRoot.querySelector('slot:not([name])');
    if (!slot) return;

    const assigned = slot.assignedElements({ flatten: true });
    assigned.forEach((el, i) => {
      if (el instanceof HTMLElement) el.id = `ads-panel-${i}`;
    });

    this._tabs = assigned.filter(el => el.tagName.toLowerCase() === 'ads-tab-item');
    this._rebuildTabList();
    this._updateSelectedTab();
  }

  // ── Tab list ─────────────────────────────────────────────────────────────────

  _rebuildTabList() {
    const ul = this.shadowRoot.querySelector('.ads-tab');
    if (!ul) return;

    // Update <ul> modifier classes (size, alignment, inverse)
    ul.className = [
      'ads-tab',
      `ads-tab-${this.size}`,
      `ads-tab-${this.alignTabs}`,
      this.inverse ? 'ads-inverse' : '',
    ].filter(Boolean).join(' ');

    // Rebuild buttons from current tab items.
    // External items (href set) render as <a> links; all others render as <button>.
    ul.innerHTML = this._tabs.map((tab, i) => {
      const isActive    = i === this.activeTabId;
      // data-label (used by the ::before width-reservation trick) and the visible
      // label text both need full HTML-escaping — tab.label is consumer-supplied.
      const dataLabel     = this._escapeAttr(tab.label);
      const escapedLabel  = this._esc(tab.label);
      // Optional icon, placed before or after the label per icon-position.
      const iconHtml      = this._iconMarkup(tab);
      const leadingIcon   = this.iconPosition === 'leading'  ? iconHtml : '';
      const trailingIcon  = this.iconPosition === 'trailing' ? iconHtml : '';

      if (tab.href) {
        // External link tab — renders as an anchor, navigates in a new tab,
        // does NOT trigger panel switching. No ARIA tab role needed.
        const escapedHref = this._escapeAttr(tab.href);
        return `
        <li class="ads-tab-item ads-tab-item--external" role="presentation">
          <a
            class="ads-tab-item-label ads-tab-item-label--external"
            part="tab"
            href="${escapedHref}"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="${this._escapeAttr(tab.label + ' (opens in new tab)')}"
          >${leadingIcon}<span class="label-text" data-label="${dataLabel}">${escapedLabel}
            <!-- Material Sharp "open_in_new" icon -->
            <svg class="external-icon" width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M19 19H5V5h7V3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z"/>
            </svg>
          </span>${trailingIcon}</a>
        </li>`;
      }

      return `
        <li class="ads-tab-item" role="presentation">
          <button
            class="ads-tab-item-label"
            part="tab"
            role="tab"
            tabindex="${isActive ? 0 : -1}"
            aria-selected="${isActive}"
            aria-controls="ads-panel-${i}"
            ${isActive ? 'selected' : ''}
            ${tab.disabled ? 'disabled' : ''}
          >${leadingIcon}<span class="label-text" data-label="${dataLabel}">${escapedLabel}</span>${trailingIcon}</button>
        </li>`;
    }).join('');

    // Attach click and keyboard handlers only to regular (non-external) buttons.
    // External <a> items navigate via their href — no JS handler needed.
    this.shadowRoot.querySelectorAll('.ads-tab-item-label:not(.ads-tab-item-label--external)').forEach((btn, i) => {
      // Map handler index back to the original _tabs array index, skipping external tabs
      let tabIndex = 0;
      let count    = 0;
      for (let j = 0; j < this._tabs.length; j++) {
        if (!this._tabs[j].href) {
          if (count === i) { tabIndex = j; break; }
          count++;
        }
      }
      btn.addEventListener('click',   ()  => this._setActiveTab(tabIndex));
      btn.addEventListener('keydown', (e) => this._handleKeyDown(e, tabIndex));
      // Vertical only: the single indicator follows the pointer to the
      // hovered tab (disabled tabs excluded)
      btn.addEventListener('mouseenter', () => {
        if (this.orientation === 'vertical' && !btn.hasAttribute('disabled')) {
          this._positionIndicator(btn);
        }
      });
    });

    // …and returns to the selected tab when the pointer leaves the list.
    // The <ul> survives rebuilds (only its contents are replaced), so the
    // listener is attached once per list element (a reconnect re-renders
    // the shell with a new <ul>).
    if (this._leaveBoundList !== ul) {
      this._leaveBoundList = ul;
      ul.addEventListener('mouseleave', () => {
        if (this.orientation !== 'vertical') return;
        const activeBtn = this.shadowRoot.querySelectorAll('.ads-tab-item-label')[this.activeTabId];
        if (activeBtn) this._positionIndicator(activeBtn);
      });
    }

    // Update container orientation class
    const container = this.shadowRoot.querySelector('.ads-tab-container');
    if (container) container.className = `ads-tab-container ${this.orientation}`;

    // Size + inverse modifiers on the nav row size and color the scroll arrows
    const nav = this.shadowRoot.querySelector('.ads-tab-nav');
    if (nav) {
      nav.className = [
        'ads-tab-nav',
        `ads-tab-nav--${this.size}`,
        this.inverse ? 'ads-tab-nav--inverse' : '',
      ].filter(Boolean).join(' ');
    }

    // Check overflow now (covers the common case where layout is already
    // available) and again after the next frame, when newly inserted buttons
    // are guaranteed measurable.
    this._updateScrollButtons();

    // After the buttons render (rAF → measurable): show/hide the arrows, bring
    // the active tab into view if it starts off-screen, then place the
    // indicator instantly (no slide animation on rebuild).
    requestAnimationFrame(() => {
      this._updateScrollButtons();
      const activeBtn = this.shadowRoot.querySelectorAll('.ads-tab-item-label')[this.activeTabId];
      if (activeBtn) {
        this._scrollTabIntoView(activeBtn, { instant: true });
        this._positionIndicator(activeBtn, { instant: true });
      }
    });
  }

  _updateSelectedTab() {
    this._tabs.forEach((tab, i) => {
      // External link tabs have no panel — skip display toggling and selected state
      if (tab.href) return;
      const isActive = i === this.activeTabId;
      tab.style.display = isActive ? 'block' : 'none';
      tab.toggleAttribute('selected', isActive);
    });

    // Only update ARIA selected state on regular (non-external) tab buttons
    this.shadowRoot.querySelectorAll('.ads-tab-item-label:not(.ads-tab-item-label--external)').forEach((btn, idx) => {
      // Resolve which _tabs[] entry this button corresponds to (skipping external tabs)
      let tabIndex = 0;
      let count    = 0;
      for (let j = 0; j < this._tabs.length; j++) {
        if (!this._tabs[j].href) {
          if (count === idx) { tabIndex = j; break; }
          count++;
        }
      }
      const isActive = tabIndex === this.activeTabId;
      btn.setAttribute('aria-selected', String(isActive));
      btn.setAttribute('tabindex', isActive ? '0' : '-1');
      btn.toggleAttribute('selected', isActive);
    });
  }

  // ── Tab icon ────────────────────────────────────────────────────────────────
  /**
   * Returns markup for a copy of the item's <svg slot="icon">, or '' if none.
   * The copy is decorative (the label names the tab), so it is forced to
   * aria-hidden / non-focusable; slot + size attributes are dropped because
   * .ads-tab-icon sizes it from --tab-icon-width/height-{size}.
   */
  _iconMarkup(tab) {
    const source = tab.iconElement;
    if (!source) return '';
    const icon = source.cloneNode(true);
    icon.removeAttribute('slot');
    icon.removeAttribute('width');
    icon.removeAttribute('height');
    icon.removeAttribute('style');
    icon.setAttribute('aria-hidden', 'true');
    icon.setAttribute('focusable', 'false');
    icon.classList.add('ads-tab-icon');
    return icon.outerHTML;
  }

  // ── Indicator positioning ────────────────────────────────────────────────────
  // In horizontal mode the indicator is a single shared underline bar that
  // translates to align with whichever button is hovered or selected.
  //
  // instant:true  → disables transition for this placement (initial render,
  //                 post-rebuild, programmatic selection)
  // instant:false → allows the CSS transition so the bar slides visibly

  _positionIndicator(btn, { instant = false } = {}) {
    const indicator = this.shadowRoot.querySelector('.tab-indicator');
    const bar       = this.shadowRoot.querySelector('.ads-tab-bar');
    if (!indicator || !bar || !btn) return;

    // Vertical: the indicator runs down the right edge — same approach,
    // on the y axis (translateY + height)
    if (this.orientation === 'vertical') {
      const barRect = bar.getBoundingClientRect();
      const btnRect = btn.getBoundingClientRect();
      const y = btnRect.top - barRect.top + bar.scrollTop;
      const h = btnRect.height;
      if (instant) indicator.style.transition = 'none';
      indicator.style.width     = '';
      indicator.style.transform = `translateY(${y}px)`;
      indicator.style.height    = `${h}px`;
      if (instant) {
        void indicator.offsetWidth;
        indicator.style.transition = '';
      }
      return;
    }
    indicator.style.height = ''; // back to the CSS underline height

    // Measure positions via getBoundingClientRect for accuracy across any layout.
    // The indicator is absolutely positioned inside the scrolling bar, so its
    // x is in the bar's content coordinates: add scrollLeft, otherwise it
    // lands short by the scroll offset whenever the bar has been scrolled.
    const barRect = bar.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    const x = btnRect.left - barRect.left + bar.scrollLeft;
    const w = btnRect.width;

    if (instant) {
      // Suppress transition for this one update, then restore it
      indicator.style.transition = 'none';
      indicator.style.transform  = `translateX(${x}px)`;
      indicator.style.width      = `${w}px`;
      // Force reflow so the suppressed placement commits before transitions re-enable
      void indicator.offsetWidth;
      indicator.style.transition = '';
    } else {
      indicator.style.transform = `translateX(${x}px)`;
      indicator.style.width     = `${w}px`;
    }
  }

  // ── Selection / keyboard ────────────────────────────────────────────────────

  _setActiveTab(index) {
    if (this.activeTabId === index) return;
    if (this._tabs[index]?.disabled) return;
    // External link tabs navigate via their <a> href — do not trigger panel switching
    if (this._tabs[index]?.href) return;

    const event = new CustomEvent('adsTabChanged', {
      cancelable: true,
      detail: { activeId: this.activeTabId, currentSelectedTab: index },
    });
    this.dispatchEvent(event);
    if (event.defaultPrevented) return;

    this.activeTabId = index;
    this._updateSelectedTab();
    const selectedBtn = this.shadowRoot.querySelectorAll('.ads-tab-item-label')[index];
    selectedBtn?.focus({ preventScroll: true });
    this._scrollTabIntoView(selectedBtn);

    this.dispatchEvent(new CustomEvent('activeTabIdChanged', {
      detail: { activeTabId: index },
    }));
  }

  _handleKeyDown(e, currentIndex) {
    const skip = (dir) => {
      let i = currentIndex;
      do { i = (i + dir + this._tabs.length) % this._tabs.length; }
      while (this._tabs[i]?.disabled && i !== currentIndex);
      return i;
    };

    const actions = {
      ArrowRight: () => this._setActiveTab(skip(1)),
      ArrowDown:  () => this._setActiveTab(skip(1)),
      ArrowLeft:  () => this._setActiveTab(skip(-1)),
      ArrowUp:    () => this._setActiveTab(skip(-1)),
      Enter:      () => this._setActiveTab(currentIndex),
      ' ':        () => this._setActiveTab(currentIndex),
    };

    if (actions[e.key]) {
      e.preventDefault();
      actions[e.key]();
    }
  }

  // ── Styles ──────────────────────────────────────────────────────────────────

  _styles() {
    return `
      :host { display: block; }

      /* ── Container ──────────────────────────────────────────────────────── */
      .ads-tab-container {
        font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
        font-weight: var(--font-weight-regular);
      }

      /* ── Nav row: [prev] [scrolling tab bar] [next] ─────────────────────── */
      /* When used as the page-level navigation tab (.f-main > ads-tab in style.css),
         the parent sets --ads-tab-nav-border-color and --ads-tab-nav-padding-x via
         CSS custom properties so the black divider and button inset apply only to
         the nav use-case. Demo instances default to transparent/0px. The divider
         and inset live on this row (not the scrolling bar) so the arrows sit
         inside them, alongside the tabs. */
      .ads-tab-nav {
        display: flex;
        align-items: stretch;
        border-bottom: var(--border-xs, 1px) solid var(--ads-tab-nav-border-color, transparent);
        padding-left: var(--ads-tab-nav-padding-x, 0px);
        padding-right: var(--ads-tab-nav-padding-x, 0px);
      }

      /* Scrolling tab bar — position:relative anchors the sliding indicator.
         The tab list (.ads-tab) never wraps (white-space: nowrap, no flex-wrap),
         so when the tabs exceed the available width it scrolls internally
         instead of forcing the page wider. .tab-indicator is an
         absolutely-positioned sibling inside this same scrolling box, so it
         scrolls in lockstep with the tabs. */
      .ads-tab-bar {
        position: relative;
        flex: 1 1 auto;
        min-width: 0;
        overflow-x: auto;
        overflow-y: hidden;
        /* Scroll by arrows / swipe / trackpad / keyboard focus without drawing
           a scrollbar track under the tabs. */
        scrollbar-width: none;
      }
      .ads-tab-bar::-webkit-scrollbar {
        display: none;
      }

      /* ── Scroll arrows ──────────────────────────────────────────────────── */
      /* Ghost neutral icon-button styling (--button-ghost-*-neutral tokens),
         full bar height, width from --button-icon-width-{size}. Shown only
         while the tabs overflow ([hidden] otherwise, toggled in JS). */
      .ads-tab-scroll {
        flex: 0 0 auto;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: var(--button-icon-width-md);
        padding: 0;
        margin: 0;
        border: none;
        border-radius: 0;
        background: var(--button-ghost-background-neutral-rested);
        color: var(--button-ghost-text-neutral-rested);
        cursor: pointer;
        transition:
          background-color var(--duration-fast) var(--easing-standard),
          color            var(--duration-fast) var(--easing-standard);
      }
      .ads-tab-scroll[hidden] {
        display: none;
      }
      .ads-tab-scroll:hover:not(:disabled) {
        background: var(--button-ghost-background-neutral-hover);
        color: var(--button-ghost-text-neutral-hover);
      }
      /* At the scroll limit: kept in place (so the tabs don't shift) but dimmed
         and inert. Opacity rather than the ghost "inactive" text token, which
         has the same value as rested and would read as still clickable. */
      .ads-tab-scroll:disabled {
        opacity: 0.35;
        cursor: default;
      }
      .ads-tab-scroll__icon {
        width: 20px;   /* ADS icon rule: 20px in SM/MD rows */
        height: 20px;
      }
      .ads-tab-nav--sm .ads-tab-scroll { width: var(--button-icon-width-sm); }
      .ads-tab-nav--lg .ads-tab-scroll { width: var(--button-icon-width-lg); }
      .ads-tab-nav--lg .ads-tab-scroll__icon { width: 24px; height: 24px; } /* 24px in LG rows */

      /* Inverse surfaces: ghost inverse text (white). The inverse ghost hover
         background token is transparent, so hover uses the same 12% white wash
         as ads-header's inverse menu trigger to give visible feedback. */
      .ads-tab-nav--inverse .ads-tab-scroll {
        background: var(--button-ghost-background-inverse-rested);
        color: var(--button-ghost-text-inverse-rested);
      }
      .ads-tab-nav--inverse .ads-tab-scroll:hover:not(:disabled) {
        background: rgba(255, 255, 255, 0.12);
        color: var(--button-ghost-text-inverse-hover);
      }

      /* ── Tab button list ────────────────────────────────────────────────── */
      .ads-tab {
        display: flex;
        list-style: none;
        padding: 0;
        margin: 0;
      }

      /* ── Tab button ─────────────────────────────────────────────────────── */
      /* Typography defaults to MD UI Text — overridden per size modifier below.
         Spacing references semantic gap tokens only (--global-gap-*).
         Horizontal padding: --global-gap-md (24px).
         Vertical padding:   --global-gap-2xs (4px). */
      .ads-tab-item-label {
        display: inline-flex;
        align-items: center;
        font-family: inherit;
        font-size:      var(--typeramp-uitext-md-font-size);
        line-height:    var(--typeramp-uitext-md-line-height);
        letter-spacing: var(--typeramp-uitext-md-letter-spacing);
        padding:
          var(--global-gap-2xs)
          var(--global-gap-md);
        cursor: pointer;
        color: var(--tab-text-brand-rested);
        border: none;
        background: none;
        outline: none;
        position: relative;
        /* No border-bottom or ::after underline — the shared .tab-indicator
           handles horizontal-mode underlines entirely */
        /* Icon ↔ label gap — 8px, same as ads-button (--tab-icon-spacing aliases
           --button-general-icon-spacing). Only matters when an icon is present. */
        gap: var(--tab-icon-spacing, 8px);
        white-space: nowrap;
        transition: color var(--duration-fast) var(--easing-standard);
      }

      /* Hover — brand-core-400 (light) / brand-core-200 (dark) via token.
         [selected] is excluded so the selected color always wins. */
      .ads-tab-item-label:hover:not([disabled]):not([selected]) {
        color: var(--tab-text-brand-hover);
      }

      /* Selected state — label darkens and becomes semibold */
      .ads-tab-item-label[selected] {
        color: var(--tab-text-brand-selected);
        font-weight: var(--font-weight-semibold);
      }

      /* Width-reservation trick — a hidden bold copy of the label text rendered
         via ::before prevents the tab from widening when selected (bold) state kicks in.
         The ::before occupies zero height so it doesn't affect the button's visual height. */
      .label-text {
        display: block;
      }
      .label-text::before {
        content: attr(data-label);
        display: block;
        font-weight: var(--font-weight-semibold);
        height: 0;
        overflow: hidden;
        visibility: hidden;
        pointer-events: none;
        user-select: none;
      }

      /* Two-layer focus ring: white inner / brand outer */
      .ads-tab-item-label:focus-visible {
        box-shadow:
          var(--focusblock-glow, 0 0 1px 2px rgba(161, 0, 255, 0.25)),
          0 0 0 var(--focusblock-outline-inner-border) var(--focusblock-outline-inner-color),
          0 0 0 var(--focusblock-outline-outer-spread) var(--focusblock-outline-outer-color-brand);
      }

      /* Disabled — same transparent background as the other states; the softer
         grey label (--color-neutral-300) is what signals it can't be clicked. */
      .ads-tab-item-label[disabled] {
        cursor: not-allowed;
        color: var(--tab-text-brand-inactive);
        background-color: var(--tab-background-brand-inactive);
      }

      /* ── Size modifiers — typography only (height is implicit via line-height+padding) */
      .ads-tab-sm .ads-tab-item-label {
        font-size:      var(--typeramp-uitext-sm-font-size);
        line-height:    var(--typeramp-uitext-sm-line-height);
        letter-spacing: var(--typeramp-uitext-sm-letter-spacing);
      }
      /* .ads-tab-md is the explicit default (same as no-modifier) */
      .ads-tab-md .ads-tab-item-label {
        font-size:      var(--typeramp-uitext-md-font-size);
        line-height:    var(--typeramp-uitext-md-line-height);
        letter-spacing: var(--typeramp-uitext-md-letter-spacing);
      }
      .ads-tab-lg .ads-tab-item-label {
        font-size:      var(--typeramp-uitext-lg-font-size);
        line-height:    var(--typeramp-uitext-lg-line-height);
        letter-spacing: var(--typeramp-uitext-lg-letter-spacing);
      }

      /* ── Tab icon — mirrors ads-button: SM 16px · MD 20px · LG 24px ─────── */
      /* Fill is currentColor, so it tracks the label color in every state. */
      .ads-tab-icon {
        flex-shrink: 0;
        display: block;
        width:  var(--tab-icon-width-md, 20px);
        height: var(--tab-icon-height-md, 20px);
        fill: currentColor;
      }
      .ads-tab-sm .ads-tab-icon {
        width:  var(--tab-icon-width-sm, 16px);
        height: var(--tab-icon-height-sm, 16px);
      }
      .ads-tab-lg .ads-tab-icon {
        width:  var(--tab-icon-width-lg, 24px);
        height: var(--tab-icon-height-lg, 24px);
      }

      /* ── Height tokens (still token-driven for the outer container height,
             but the label's visual height comes from line-height + padding above) */
      .ads-tab-sm .ads-tab-item-label { min-height: var(--tab-height-sm); }
      .ads-tab-md .ads-tab-item-label { min-height: var(--tab-height-md); }
      .ads-tab-lg .ads-tab-item-label { min-height: var(--tab-height-lg); }

      /* ── Alignment modifiers ────────────────────────────────────────────── */
      .ads-tab-start  { justify-content: flex-start; }
      .ads-tab-center { justify-content: center; }
      .ads-tab-end    { justify-content: flex-end; }

      /* ── Sliding indicator ─────────────────────────────────────────────── */
      /* A single shared element that slides between tabs.
         Positioned at the bottom of .ads-tab-bar.
         Transitions on transform and width at --duration-fast + --easing-standard
         (Productive / Fast tier per ADS motion principles).
         JS sets transform:translateX(Xpx) and width via _positionIndicator(). */
      .tab-indicator {
        position: absolute;
        bottom: 0;
        left: 0;
        width: 0;
        height: var(--tab-underline-width);
        background: var(--tab-underline-brand-selected);
        transform: translateX(0);
        /* GPU-accelerated slide — transform + width, not left + width */
        transition:
          transform var(--duration-fast) var(--easing-standard),
          width     var(--duration-fast) var(--easing-standard);
        pointer-events: none; /* indicator never captures mouse events */
      }

      /* ── External link tab — same visual weight as rested tabs, with icon ── */
      /* Renders as an <a> instead of <button>; navigates in a new tab.
         Intentionally excluded from ARIA selected state and panel switching. */
      .ads-tab-item-label--external {
        color: var(--tab-text-brand-rested);
        text-decoration: none;
        transition: color var(--duration-fast) var(--easing-standard);
      }
      .ads-tab-item-label--external:hover {
        color: var(--tab-text-brand-hover);
      }
      .external-icon {
        display: inline-block;
        vertical-align: middle;
        margin-left: 3px;
        margin-bottom: 2px;
        opacity: 0.7;
      }

      /* ── Inverse variant ────────────────────────────────────────────────── */
      .ads-inverse .ads-tab-item-label {
        color: var(--tab-text-inverse-rested);
      }
      .ads-inverse .ads-tab-item-label:hover:not([disabled]):not([selected]) {
        color: var(--tab-text-inverse-hover);
      }
      .ads-inverse .ads-tab-item-label[selected] {
        color: var(--tab-text-inverse-selected);
      }
      /* Disabled inverse — softer white on a transparent background. Must follow
         the inverse rested rule above: both selectors have the same specificity,
         so without this the disabled tab rendered white like a rested one. */
      .ads-inverse .ads-tab-item-label[disabled] {
        color: var(--tab-text-inverse-inactive);
        background-color: var(--tab-background-inverse-inactive);
      }
      /* The indicator is a sibling of the <ul> (not inside .ads-inverse), so
         it keys off the nav row's inverse modifier — the old
         ".ads-inverse .tab-indicator" selector never matched and left the
         inverse underline purple. */
      .ads-tab-nav--inverse .tab-indicator {
        background: var(--tab-underline-inverse-selected);
      }

      /* ── Vertical orientation ───────────────────────────────────────────── */
      /* The shared indicator moves to the right edge and slides vertically
         (translateY + height, set by _positionIndicator); it also follows
         the hovered tab. Each tab keeps a right-edge border as the track. */
      .vertical { display: flex; }

      .vertical .ads-tab {
        flex-direction: column;
        align-items: flex-end;
      }

      /* Vertical tab button: right-edge border track */
      .vertical .ads-tab-item-label {
        border-right: var(--tab-underline-width) solid var(--tab-underline-brand-rested);
      }

      .vertical .ads-tab-content { flex-grow: 1; }

      /* Shared indicator on the right edge, sliding on the y axis */
      .vertical .tab-indicator {
        top: 0;
        right: 0;
        bottom: auto;
        left: auto;
        width: var(--tab-underline-width);
        height: 0;
        transform: translateY(0);
        transition:
          transform var(--duration-fast) var(--easing-standard),
          height    var(--duration-fast) var(--easing-standard);
      }

      /* Vertical tabs don't scroll horizontally — no arrows. */
      .vertical .ads-tab-nav { display: block; }
      .vertical .ads-tab-scroll { display: none; }

      /* ── Trailing actions (slot="actions") ──────────────────────────────── */
      /* Fixed-width end of the nav row: never shrinks, so the tab bar narrows
         (and its scroll arrows appear) before tabs could run under the actions.
         Items are vertically centred in the bar height; --global-gap-xs
         between items, --global-gap-sm separating them from the tabs. */
      .ads-tab-actions {
        display: none;
        flex: 0 0 auto;
        align-items: center;
        gap: var(--global-gap-xs, 8px);
        padding-left: var(--global-gap-sm, 16px);
      }
      .ads-tab-actions--filled { display: flex; }
      .vertical .ads-tab-actions { display: none; }

      /* ── Content panel ──────────────────────────────────────────────────── */
      .ads-tab-content {
        animation: fadeIn 0.5s ease-in-out;
        /* Re-inset panel content when used as page-level navigation tab.
           Matches the same --ads-tab-nav-padding-x set on .ads-tab-bar so
           content aligns with the rest of the page's column. Defaults to 0
           for demo instances that don't set this custom property. */
        padding-top: var(--spacing-40, 40px);
        padding-left: var(--ads-tab-nav-padding-x, 0px);
        padding-right: var(--ads-tab-nav-padding-x, 0px);
      }

      @keyframes fadeIn {
        from { opacity: 0; }
        to   { opacity: 1; }
      }

      /* ── Reduced motion ─────────────────────────────────────────────────── */
      /* Per ADS motion guidelines: when the user has requested reduced motion,
         transitions become instant — not just shorter. */
      @media (prefers-reduced-motion: reduce) {
        .tab-indicator,
        .ads-tab-item-label,
        .ads-tab-scroll {
          transition-duration: 0.01ms !important;
          animation-duration: 0.01ms !important;
        }
        .ads-tab-content {
          animation-duration: 0.01ms !important;
        }
      }
    `;
  }

  // ─── Utilities ────────────────────────────────────────────────────────────

  /** HTML-escapes a string for safe insertion into element text content. */
  _esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /** Escapes a string for safe use as an HTML attribute value (double-quoted context). */
  _escapeAttr(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;');
  }
}


// ── Registration ──────────────────────────────────────────────────────────────
if (!customElements.get('ads-tab-item')) {
  customElements.define('ads-tab-item', AdsTabItem);
}
if (!customElements.get('ads-tab')) {
  customElements.define('ads-tab', AdsTab);
}
