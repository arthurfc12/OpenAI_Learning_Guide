/**
 * ADS Gen AI Sidebar — <ads-sidebar>, <ads-sidebar-section>, <ads-sidebar-item>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 *
 * Navigation sidebar for Gen AI surfaces. Visuals (container, section titles, nav item
 * states, icon and text colours, Focus Block) follow the Figma Gen AI Sidebar
 * (Accenture Agentic Gen AI Library, node 1:8581). Structure and behaviour follow the
 * AI interface template: a full-width New chat button, a primary nav (Chats, Projects,
 * Artifacts, Scheduled) with a Recents section below it, 44px tap targets, a collapsible
 * 64px rail, and a "Settings & more" menu with a Mode row.
 *
 * Three elements are defined in this file:
 *
 *   <ads-sidebar>          the panel: header, New chat, primary nav, scrolling sections, footer
 *   <ads-sidebar-section>  a titled, collapsible group of items (Recents)
 *   <ads-sidebar-item>     one row: optional icon, label, optional ⋮ options menu
 *
 * ADS-SIDEBAR ATTRIBUTES
 * ──────────────────────
 *   collapsed        {boolean}  64px icon rail. Reflected; toggled by the header button and by
 *                               clicking anywhere on the rail.
 *   device           "desktop" | "mobile"   Default: "desktop".
 *                               mobile shows only a hamburger; `open` reveals the sidebar as an overlay.
 *   open             {boolean}  Mobile only — overlay visible.
 *   label            {string}   Accessible name of the nav landmark. Default: "Workspace navigation".
 *   new-chat-label   {string}   New chat button text. Default: "New chat".
 *   settings-label   {string}   Footer button text. Default: "Settings & more".
 *   hide-settings    {boolean}  Removes the footer button.
 *
 * ADS-SIDEBAR SLOTS
 * ─────────────────
 *   brand      (optional) logo / product lockup in the header. Slotted elements get a
 *              `compact` attribute while the sidebar is collapsed. With a brand, the rail shows it
 *              at rest and swaps in the expand button on hover or focus; without one the expand
 *              button is always visible.
 *   nav        primary nav: <ads-sidebar-item> elements (icon + label)
 *   (default)  <ads-sidebar-section> elements, scrolled inside <ads-scrollbar>
 *
 * ADS-SIDEBAR EVENTS  (bubble + composed)
 * ───────────────────────────────────────
 *   ads-sidebar-toggle           detail: { collapsed, open }     collapse or mobile open changed
 *   ads-sidebar-new-chat         cancelable. Default clears every selected item.
 *   ads-sidebar-select           detail: { value, label, group: 'nav' | 'section', item }
 *                                cancelable. Default selects the item and clears the others:
 *                                nav items are one group; picking one also clears section items
 *                                (the template's navigateTo); picking a section item leaves the nav as is.
 *   ads-sidebar-item-action      detail: { action: 'pin' | 'rename' | 'delete' | a custom data-action, value, label, item }
 *   ads-sidebar-settings-select  detail: { value, label }        a Settings & more menu item was chosen
 *   ads-sidebar-mode-change      detail: { mode, previous }      the Mode row was chosen. cancelable. The default flips the whole
 *                                document (data-theme on <html>, localStorage 'ads-theme', 'theme-change'); a page that scopes
 *                                the theme to part of the page calls preventDefault and applies `mode` itself
 *
 * ADS-SIDEBAR METHODS
 *   toggle()                  collapse / expand the rail, or open / close the mobile overlay
 *   closeMenus()              close the row ⋮ menu or the Settings & more menu if one is open
 *   select(rowOrValue)        select a row from code (same group rules as a click, no event); returns whether found
 *   clearSelection(scope?)    clear every selected row, or only the section rows with 'section'
 *
 * ADS-SIDEBAR-SECTION ATTRIBUTES
 *   label {string}   section title        collapsed {boolean}  items hidden, chevron turned
 *   Event ads-sidebar-section-toggle  detail: { label, collapsed }
 *
 * ADS-SIDEBAR-ITEM ATTRIBUTES
 *   label {string}  value {string}  icon {string}  selected {boolean}  options {boolean}  disabled {boolean}
 *   icon: chat | folder | note_stack | schedule (outlined at rest, filled on hover, focus and when
 *   selected). Omit for text-only rows like Recents. `options` shows a ⋮ button (hover, focus,
 *   selected) that opens a Pin chat / Rename / Delete menu.
 *   Event ads-sidebar-item-select  detail: { value, label, item }   (handled by <ads-sidebar>)
 *   Own ⋮ menu: children with slot="menu" replace Pin chat / Rename / Delete. Each is one item: its text is the
 *   label, data-action the action in ads-sidebar-item-action, data-icon an icon (edit, delete, share, content_copy,
 *   push_pin) and data-critical a status-coloured icon. Example:
 *     <ads-sidebar-item label="Q3 view" options>
 *       <span slot="menu" data-action="duplicate" data-icon="content_copy">Duplicate</span>
 *       <span slot="menu" data-action="remove" data-icon="delete" data-critical>Remove</span>
 *     </ads-sidebar-item>
 *
 * DEPENDENCIES
 *   ads-spec-button.js, ads-spec-icon-button.js, ads-spec-scrollbar.js, ads-spec-dropdown.js,
 *   ads-spec-tooltip.js — load them before this file.
 *
 * THEME
 *   No theme code. Every colour is a --gen-ai-sidebar-* token that spec-tokens.css flips between
 *   its light and dark blocks, so the sidebar follows data-theme on any ancestor.
 *
 * TOKENS  (cascade from spec-tokens.css)
 *   --gen-ai-sidebar-container-background / -border-color / -border-width / -padding / -corners
 *   --gen-ai-sidebar-width-min / -standard / -collapsed
 *   --gen-ai-sidebar-icon-primary / -icon-secondary / -text-primary / -text-secondary
 *                                          (aliases of the semantic --global-icon-color-* and --global-text-body-color-*;
 *                                          on the brand hover and selected fill, labels and icons are white in dark)
 *   --gen-ai-sidebar-nav-item-background-rested / -hover / -selected / -focus
 *   --gen-ai-sidebar-nav-item-accent / -padding-horizontal / -gap
 *   --gen-ai-sidebar-rail-background-hover   rail hover tint (hub addition)
 *   --gen-ai-sidebar-tap-target            44px (hub addition)
 *   --gen-ai-sidebar-options-icon-hover / -selected
 *   --focusblock-*                         keyboard focus ring
 *
 * USAGE
 *   <ads-sidebar>
 *     <ads-product-lockup slot="brand" ...></ads-product-lockup>
 *     <ads-sidebar-item slot="nav" icon="chat" label="Chats" value="chats" selected></ads-sidebar-item>
 *     <ads-sidebar-item slot="nav" icon="folder" label="Projects" value="projects"></ads-sidebar-item>
 *     <ads-sidebar-section label="Recents">
 *       <ads-sidebar-item label="Campaign performance review" value="chat-1" options></ads-sidebar-item>
 *     </ads-sidebar-section>
 *   </ads-sidebar>
 */

(function () {
  'use strict';

  if (customElements.get('ads-sidebar')) return;

  /* Material Symbols Sharp, 24px optical size, viewBox 0 -960 960 960. [outlined, filled] */
  const ICONS = {
    dark_mode: [
      'M480-120q-150 0-255-105T120-480q0-150 105-255t255-105q14 0 27.5 1t26.5 3q-41 29-65.5 75.5T444-660q0 90 63 153t153 63q55 0 101-24.5t75-65.5q2 13 3 26.5t1 27.5q0 150-105 255T480-120Zm0-80q88 0 158-48.5T740-375q-20 5-40 8t-40 3q-123 0-209.5-86.5T364-660q0-20 3-40t8-40q-78 32-126.5 102T200-480q0 116 82 198t198 82Zm-10-270Z',
      'M480-120q-150 0-255-105T120-480q0-150 105-255t255-105q14 0 27.5 1t26.5 3q-41 29-65.5 75.5T444-660q0 90 63 153t153 63q55 0 101-24.5t75-65.5q2 13 3 26.5t1 27.5q0 150-105 255T480-120Z',
    ],
    light_mode: [
      'M565-395q35-35 35-85t-35-85q-35-35-85-35t-85 35q-35 35-35 85t35 85q35 35 85 35t85-35Zm-226.5 56.5Q280-397 280-480t58.5-141.5Q397-680 480-680t141.5 58.5Q680-563 680-480t-58.5 141.5Q563-280 480-280t-141.5-58.5ZM200-440H40v-80h160v80Zm720 0H760v-80h160v80ZM440-760v-160h80v160h-80Zm0 720v-160h80v160h-80ZM256-650l-101-97 57-59 96 100-52 56Zm492 496-97-101 53-55 101 97-57 59Zm-98-550 97-101 59 57-100 96-56-52ZM154-212l101-97 55 53-97 101-59-57Zm326-268Z',
      'M338.5-338.5Q280-397 280-480t58.5-141.5Q397-680 480-680t141.5 58.5Q680-563 680-480t-58.5 141.5Q563-280 480-280t-141.5-58.5ZM200-440H40v-80h160v80Zm720 0H760v-80h160v80ZM440-760v-160h80v160h-80Zm0 720v-160h80v160h-80ZM256-650l-101-97 57-59 96 100-52 56Zm492 496-97-101 53-55 101 97-57 59Zm-98-550 97-101 59 57-100 96-56-52ZM154-212l101-97 55 53-97 101-59-57Z',
    ],
    content_copy: [
      'M280-240v-640h520v640H280Zm80-80h360v-480H360v480ZM120-80v-640h80v560h440v80H120Zm240-240v-480 480Z',
      'M280-240v-640h520v640H280ZM120-80v-640h80v560h440v80H120Z',
    ],
    share: [
      'M680-80q-50 0-85-35t-35-85q0-6 3-28L282-392q-16 15-37 23.5t-45 8.5q-50 0-85-35t-35-85q0-50 35-85t85-35q24 0 45 8.5t37 23.5l281-164q-2-7-2.5-13.5T560-760q0-50 35-85t85-35q50 0 85 35t35 85q0 50-35 85t-85 35q-24 0-45-8.5T598-672L317-508q2 7 2.5 13.5t.5 14.5q0 8-.5 14.5T317-452l281 164q16-15 37-23.5t45-8.5q50 0 85 35t35 85q0 50-35 85t-85 35Zm0-80q17 0 28.5-11.5T720-200q0-17-11.5-28.5T680-240q-17 0-28.5 11.5T640-200q0 17 11.5 28.5T680-160ZM200-440q17 0 28.5-11.5T240-480q0-17-11.5-28.5T200-520q-17 0-28.5 11.5T160-480q0 17 11.5 28.5T200-440Zm508.5-291.5Q720-743 720-760t-11.5-28.5Q697-800 680-800t-28.5 11.5Q640-777 640-760t11.5 28.5Q663-720 680-720t28.5-11.5ZM680-200ZM200-480Zm480-280Z',
      'M680-80q-50 0-85-35t-35-85q0-6 3-28L282-392q-16 15-37 23.5t-45 8.5q-50 0-85-35t-35-85q0-50 35-85t85-35q24 0 45 8.5t37 23.5l281-164q-2-7-2.5-13.5T560-760q0-50 35-85t85-35q50 0 85 35t35 85q0 50-35 85t-85 35q-24 0-45-8.5T598-672L317-508q2 7 2.5 13.5t.5 14.5q0 8-.5 14.5T317-452l281 164q16-15 37-23.5t45-8.5q50 0 85 35t35 85q0 50-35 85t-85 35Z',
    ],
    close: [
      'm256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z',
      'm256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z',
    ],
    chat: [
      'M80-80v-800h800v640H240L80-80Zm126-240h594v-480H160v525l46-45Zm-46 0v-480 480Zm80-80h320v-80H240v80Zm0-120h480v-80H240v80Zm0-120h480v-80H240v80Z',
      'M80-80v-800h800v640H240L80-80Zm160-320h320v-80H240v80Zm0-120h480v-80H240v80Zm0-120h480v-80H240v80Z',
    ],
    folder: [
      'M80-160v-640h320l80 80h400v560H80Zm80-80h640v-400H447l-80-80H160v480Zm0 0v-480 480Z',
      'M80-160v-640h320l80 80h400v560H80Z',
    ],
    note_stack: [
      'M280-80v-601h600v401L680-80H280Zm80-80h280v-160h160v-280H360v440Zm-188-37L67-788l591-105 24 133h-82l-7-40-433 77 40 226v295l-28 5Zm408-183Z',
      'M280-80v-601h600v401L680-80H280Zm520-240H640v160l160-160ZM172-197 67-788l591-105 24 133H200v558l-28 5Z',
    ],
    schedule: [
      'm612-292 56-56-148-148v-184h-80v216l172 172ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-400Zm0 320q133 0 226.5-93.5T800-480q0-133-93.5-226.5T480-800q-133 0-226.5 93.5T160-480q0 133 93.5 226.5T480-160Z',
      'm612-292 56-56-148-148v-184h-80v216l172 172ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z',
    ],
    settings: [
      'm370-80-16-128q-13-5-24.5-12T307-235l-119 50L78-375l103-78q-1-7-1-13.5v-27q0-6.5 1-13.5L78-585l110-190 119 50q11-8 23-15t24-12l16-128h220l16 128q13 5 24.5 12t22.5 15l119-50 110 190-103 78q1 7 1 13.5v27q0 6.5-2 13.5l103 78-110 190-118-50q-11 8-23 15t-24 12L590-80H370Zm70-80h79l14-106q31-8 57.5-23.5T639-327l99 41 39-68-86-65q5-14 7-29.5t2-31.5q0-16-2-31.5t-7-29.5l86-65-39-68-99 42q-22-23-48.5-38.5T533-694l-13-106h-79l-14 106q-31 8-57.5 23.5T321-633l-99-41-39 68 86 64q-5 15-7 30t-2 32q0 16 2 31t7 30l-86 65 39 68 99-42q22 23 48.5 38.5T427-266l13 106Zm42-180q58 0 99-41t41-99q0-58-41-99t-99-41q-59 0-99.5 41T342-480q0 58 40.5 99t99.5 41Zm-2-140Z',
      'm370-80-16-128q-13-5-24.5-12T307-235l-119 50L78-375l103-78q-1-7-1-13.5v-27q0-6.5 1-13.5L78-585l110-190 119 50q11-8 23-15t24-12l16-128h220l16 128q13 5 24.5 12t22.5 15l119-50 110 190-103 78q1 7 1 13.5v27q0 6.5-2 13.5l103 78-110 190-118-50q-11 8-23 15t-24 12L590-80H370Zm112-260q58 0 99-41t41-99q0-58-41-99t-99-41q-59 0-99.5 41T342-480q0 58 40.5 99t99.5 41Z',
    ],
    left_panel_close: [
      'M660-320v-320L500-480l160 160ZM200-200h120v-560H200v560Zm200 0h360v-560H400v560Zm-80 0H200h120Zm-200 80v-720h720v720H120Z',
      'M660-320v-320L500-480l160 160ZM400-200h360v-560H400v560Zm-280 80v-720h720v720H120Z',
    ],
    left_panel_open: [
      'M500-640v320l160-160-160-160ZM200-200h120v-560H200v560Zm200 0h360v-560H400v560Zm-80 0H200h120Zm-200 80v-720h720v720H120Z',
      'M500-640v320l160-160-160-160ZM400-200h360v-560H400v560Zm-280 80v-720h720v720H120Z',
    ],
    edit_square: [
      'M120-120v-720h437l-80 80H200v560h560v-278l80-80v438H120Zm360-360ZM360-360v-170l425-425 167 171-422 424H360Zm481-424-56-56 56 56ZM440-440h56l232-232-28-28-29-28-231 231v57Zm260-260-29-28 29 28 28 28-28-28Z',
      'M360-360v-170l425-425 167 171-422 424H360Zm424-368 57-56-56-56-57 56 56 56ZM120-120v-720h437L280-563v283h282l278-278v438H120Z',
    ],
    more_vert: [
      'M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320q33 0 56.5 23.5T560-240q0 33-23.5 56.5T480-160Zm0-240q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm0-240q-33 0-56.5-23.5T400-720q0-33 23.5-56.5T480-800q33 0 56.5 23.5T560-720q0 33-23.5 56.5T480-640Z',
      'M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320q33 0 56.5 23.5T560-240q0 33-23.5 56.5T480-160Zm0-240q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm0-240q-33 0-56.5-23.5T400-720q0-33 23.5-56.5T480-800q33 0 56.5 23.5T560-720q0 33-23.5 56.5T480-640Z',
    ],
    expand_more: [
      'M480-345 240-585l56-56 184 184 184-184 56 56-240 240Z',
      'M480-345 240-585l56-56 184 184 184-184 56 56-240 240Z',
    ],
    menu: [
      'M120-240v-80h720v80H120Zm0-200v-80h720v80H120Zm0-200v-80h720v80H120Z',
      'M120-240v-80h720v80H120Zm0-200v-80h720v80H120Zm0-200v-80h720v80H120Z',
    ],
    description: [
      'M320-240h320v-80H320v80Zm0-160h320v-80H320v80ZM160-80v-800h400l240 240v560H160Zm360-520v-200H240v640h480v-440H520ZM240-800v200-200 640-640Z',
      'M320-240h320v-80H320v80Zm0-160h320v-80H320v80ZM160-80v-800h400l240 240v560H160Zm360-520h200L520-800v200Z',
    ],
    school: [
      'M480-120 200-272v-240L40-600l440-240 440 240v320h-80v-276l-80 44v240L480-120Zm0-332 274-148-274-148-274 148 274 148Zm0 241 200-108v-151L480-360 280-470v151l200 108Zm0-241Zm0 90Zm0 0Z',
      'M840-280v-276L480-360 40-600l440-240 440 240v320h-80ZM480-120 200-272v-200l280 152 280-152v200L480-120Z',
    ],
    lock: [
      'M160-80v-560h120v-80q0-83 58.5-141.5T480-920q83 0 141.5 58.5T680-720v80h120v560H160Zm80-80h480v-400H240v400Zm296.5-143.5Q560-327 560-360t-23.5-56.5Q513-440 480-440t-56.5 23.5Q400-393 400-360t23.5 56.5Q447-280 480-280t56.5-23.5ZM360-640h240v-80q0-50-35-85t-85-35q-50 0-85 35t-35 85v80ZM240-160v-400 400Z',
      'M160-80v-560h120v-80q0-83 58.5-141.5T480-920q83 0 141.5 58.5T680-720v80h120v560H160Zm376.5-223.5Q560-327 560-360t-23.5-56.5Q513-440 480-440t-56.5 23.5Q400-393 400-360t23.5 56.5Q447-280 480-280t56.5-23.5ZM360-640h240v-80q0-50-35-85t-85-35q-50 0-85 35t-35 85v80Z',
    ],
    gavel: [
      'M160-120v-80h480v80H160Zm226-194L160-540l84-86 228 226-86 86Zm254-254L414-796l86-84 226 226-86 86Zm184 408L302-682l56-56 522 522-56 56Z',
      'M160-120v-80h480v80H160Zm226-194L160-540l84-86 228 226-86 86Zm254-254L414-796l86-84 226 226-86 86Zm184 408L302-682l56-56 522 522-56 56Z',
    ],
    help: [
      'M513.5-254.5Q528-269 528-290t-14.5-35.5Q499-340 478-340t-35.5 14.5Q428-311 428-290t14.5 35.5Q457-240 478-240t35.5-14.5ZM442-394h74q0-33 7.5-52t42.5-52q26-26 41-49.5t15-56.5q0-56-41-86t-97-30q-57 0-92.5 30T342-618l66 26q5-18 22.5-39t53.5-21q32 0 48 17.5t16 38.5q0 20-12 37.5T506-526q-44 39-54 59t-10 73Zm38 314q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z',
      'M513.5-254.5Q528-269 528-290t-14.5-35.5Q499-340 478-340t-35.5 14.5Q428-311 428-290t14.5 35.5Q457-240 478-240t35.5-14.5ZM442-394h74q0-33 7.5-52t42.5-52q26-26 41-49.5t15-56.5q0-56-41-86t-97-30q-57 0-92.5 30T342-618l66 26q5-18 22.5-39t53.5-21q32 0 48 17.5t16 38.5q0 20-12 37.5T506-526q-44 39-54 59t-10 73Zm38 314q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z',
    ],
    open_in_new: [
      'M120-120v-720h360v80H200v560h560v-280h80v360H120Zm268-212-56-56 372-372H560v-80h280v280h-80v-144L388-332Z',
      'M120-120v-720h360v80H200v560h560v-280h80v360H120Zm268-212-56-56 372-372H560v-80h280v280h-80v-144L388-332Z',
    ],
    push_pin: [
      'm640-480 80 80v80H520v240l-40 40-40-40v-240H240v-80l80-80v-280h-40v-80h400v80h-40v280Zm-286 80h252l-46-46v-314H400v314l-46 46Zm126 0Z',
      'm640-480 80 80v80H520v240l-40 40-40-40v-240H240v-80l80-80v-280h-40v-80h400v80h-40v280Z',
    ],
    edit: [
      'M200-200h57l391-391-57-57-391 391v57Zm-80 80v-170l585-583 167 171-582 582H120Zm640-584-56-56 56 56Zm-141 85-28-29 57 57-29-28Z',
      'M120-120v-170l585-583 167 171-582 582H120Zm584-528 56-56-56-56-56 56 56 56Z',
    ],
    delete: [
      'M200-120v-600h-40v-80h200v-40h240v40h200v80h-40v600H200Zm80-80h400v-520H280v520Zm80-80h80v-360h-80v360Zm160 0h80v-360h-80v360ZM280-720v520-520Z',
      'M360-280h80v-360h-80v360Zm160 0h80v-360h-80v360ZM200-120v-600h-40v-80h200v-40h240v40h200v80h-40v600H200Z',
    ],
  };

  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const glyph = (name, size, filled, cls) => {
    const d = ICONS[name];
    if (!d) return '';
    return `<svg class="${cls || ''}" width="${size}" height="${size}" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true"><path d="${d[filled ? 1 : 0]}"/></svg>`;
  };
  /* Outlined glyph plus a filled twin, swapped with CSS on hover, focus and selected. */
  const glyphPair = (name, size, cls) =>
    glyph(name, size, false, (cls || '') + ' ico ico--rest') + glyph(name, size, true, (cls || '') + ' ico ico--fill');

  /* Focus Block — the same layered ring the other Gen AI controls use. */
  const FOCUS_RING = `
    --asb-focus-ring:
      var(--focusblock-glow, 0 0 1px 2px rgba(161, 0, 255, 0.25)),
      0 0 0 var(--focusblock-outline-inner-border, 2px) var(--focusblock-outline-inner-color, #FFFFFF),
      0 0 0 var(--focusblock-outline-outer-spread, 4px) var(--focusblock-outline-outer-color-brand, #A100FF);`;

  /* ── Menus ──────────────────────────────────────────────────────────────────
     Every menu is a real <ads-dropdown> forced open (`open`) inside a zero-size fixed host placed
     at the trigger, so the sidebar's overflow clipping cannot cut it. One menu at a time. */
  let activeMenu = null;

  function closeMenu() {
    if (!activeMenu) return;
    const m = activeMenu; activeMenu = null;
    m.host.remove();
    document.removeEventListener('click', m.outside, true);
    document.removeEventListener('keydown', m.esc);
    if (m.onClose) m.onClose();
  }

  const MENU_CSS = `
    .asb-menu-host { position: fixed; height: 0; z-index: var(--z-dropdown, 200); }
    /* <ads-dropdown> rows are align-items:flex-start with a 48px minimum height, which parks a single
       line of text and its icon at the top of the row. Centre them, with the 8px gap between icon and label. */
    .asb-menu-host [data-dropdown-item] {
      display: flex;
      align-items: center;
      gap: var(--utilitydropdown-item-gap, 8px);
    }
    .asb-menu-host [data-dropdown-item] > svg { flex-shrink: 0; }
    /* Status colour goes on the icon only, never the text (hub Status color rule). */
    .asb-menu-host .asb-menu__item--critical > svg:first-child { color: var(--global-icon-color-critical); }
    /* Hover and focus use the sidebar's own row hover (brand-100 in light, brand-400 in dark) with the primary
       text and icon colours, which are white in dark. <ads-dropdown>'s own dark hover is the panel colour
       (#202020) with the label going from #FFFFFF to #F1F1EF, which cannot be seen. */
    .asb-menu-host [data-dropdown-item] {
      transition: background var(--duration-fast, 150ms) var(--easing-standard, ease);
    }
    .asb-menu-host [data-dropdown-item]:hover,
    .asb-menu-host [data-dropdown-item]:focus {
      background: var(--gen-ai-sidebar-nav-item-background-hover, #E6DCFF);
      color: var(--gen-ai-sidebar-text-primary, #000);
    }
    .asb-menu-host [data-dropdown-item]:hover > .asb-menu__ext,
    .asb-menu-host [data-dropdown-item]:focus > .asb-menu__ext { color: currentColor; }
    .asb-menu__ext { margin-left: auto; color: var(--global-icon-color-secondary); }
    .asb-menu__mode { gap: var(--utilitydropdown-item-gap, 8px); align-items: center; }
    .asb-menu__mode-icon { display: inline-flex; flex-shrink: 0; width: 20px; height: 20px; }
    .asb-menu__divider { padding-block: var(--global-gap-xs, 12px); }
    .asb-menu__divider::before {
      content: '';
      display: block;
      border-top: var(--border-xs, 1px) solid var(--global-border-color-200);
    }`;

  /**
   * @param root       shadow root (or element) the menu host is appended to — it inherits the theme
   * @param anchor     trigger element; the host is positioned from its rect
   * @param placement  top | bottom | bottom-end | top-end
   * @param items      [{ icon, label, external, value }]
   * @param footer     extra HTML below the items (the Mode row)
   */
  function showMenu({ root, anchor, placement, label, items, footer, width, onSelect, onFooter, onClose }) {
    closeMenu();
    const r = anchor.getBoundingClientRect();
    const w = width || 240;
    const host = document.createElement('div');
    host.className = 'asb-menu-host';
    /* The host is as wide as the panel: <ads-dropdown> sizes its panel to the host at 768px and
       below, so a zero-width host would collapse the menu on phones. Clamped to the viewport. */
    const left = placement.endsWith('-end') ? r.right - w : r.left;
    host.style.width = w + 'px';
    host.style.left = Math.max(8, Math.min(left, window.innerWidth - w - 8)) + 'px';
    host.style.top  = (placement.startsWith('top') ? r.top - 4 : r.bottom + 4) + 'px';
    host.innerHTML = `
      <style>${MENU_CSS}</style>
      <ads-dropdown open width="${w}" placement="${placement}" aria-label="${esc(label)}">
        ${items.map((it, i) => `
          <div data-dropdown-item data-value="${i}" tabindex="-1" role="option"${it.critical ? ' class="asb-menu__item--critical"' : ''}>
            ${glyph(it.icon, 20, false, '')}
            ${esc(it.label)}
            ${it.external ? glyph('open_in_new', 20, false, 'asb-menu__ext') : ''}
          </div>`).join('')}
        ${footer || ''}
      </ads-dropdown>`;
    host.addEventListener('ads-select', (e) => {
      if (e.detail.value === 'mode') { if (onFooter) onFooter(host, e); return; }
      const it = items[Number(e.detail.value)];
      closeMenu();
      if (it && onSelect) onSelect(it);
    });
    root.appendChild(host);
    const outside = (e) => { if (!e.composedPath().includes(host) && !e.composedPath().includes(anchor)) closeMenu(); };
    const esc2 = (e) => { if (e.key === 'Escape') closeMenu(); };
    requestAnimationFrame(() => document.addEventListener('click', outside, true));
    document.addEventListener('keydown', esc2);
    activeMenu = { host, outside, esc: esc2, onClose, anchor };
  }

  /* ════════════════════════════════════════════════════════════════════════════
     <ads-sidebar-item>
     ════════════════════════════════════════════════════════════════════════════ */

  class AdsSidebarItem extends HTMLElement {

    static get observedAttributes() {
      return ['label', 'value', 'icon', 'selected', 'options', 'disabled', 'rail'];
    }

    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
    }

    connectedCallback() { this._render(); }

    attributeChangedCallback(name, oldVal, newVal) {
      if (!this.isConnected || oldVal === newVal) return;
      this._render();
    }

    get value() { return this.getAttribute('value') || this.getAttribute('label') || ''; }

    _render() {
      const label    = this.getAttribute('label') || '';
      const icon     = this.getAttribute('icon');
      const selected = this.hasAttribute('selected');
      const options  = this.hasAttribute('options') && !this.hasAttribute('rail');
      const disabled = this.hasAttribute('disabled');

      this.shadowRoot.innerHTML = `
        <style>${this._css()}</style>
        <!-- Rail: the label is hidden, so the tooltip carries it. The bubble only shows while the sidebar is collapsed. -->
        <ads-tooltip placement="right" tooltip-text="${esc(label)}">
          <div slot="anchor" class="si${selected ? ' is-selected' : ''}">
            <button class="si__main" type="button"
                    ${selected ? 'aria-current="true"' : ''}
                    ${disabled ? 'disabled' : ''}
                    aria-label="${esc(label)}">
              <span class="si__accent" aria-hidden="true"></span>
              ${icon ? `<span class="si__icon">${glyphPair(icon, 20)}</span>` : ''}
              <span class="si__label">${esc(label)}</span>
            </button>
            ${options ? `
              <button class="si__opts" type="button" aria-haspopup="menu"
                      aria-label="Options for ${esc(label)}">
                ${glyph('more_vert', 16, true, '')}
              </button>` : ''}
          </div>
        </ads-tooltip>`;

      const main = this.shadowRoot.querySelector('.si__main');
      main.addEventListener('click', () => {
        if (disabled) return;
        this.dispatchEvent(new CustomEvent('ads-sidebar-item-select', {
          bubbles: true, composed: true,
          detail: { value: this.value, label, item: this },
        }));
      });

      const opts = this.shadowRoot.querySelector('.si__opts');
      if (opts) opts.addEventListener('click', (e) => { e.stopPropagation(); this._openOptions(opts); });
    }

    /**
     * The ⋮ menu: Pin chat / Rename / Delete, or the row's own items. Children with slot="menu" replace the
     * default; each is one menu item: its text is the label, data-action is the action reported in
     * ads-sidebar-item-action, data-icon names an icon, and data-critical colours the icon (status colour on
     * the icon only). They sit in the row's light DOM and are not rendered there (no <slot name="menu">).
     */
    _menuItems() {
      const custom = Array.from(this.children).filter((el) => el.getAttribute('slot') === 'menu');
      if (!custom.length) {
        return [
          { icon: 'push_pin', label: 'Pin chat', value: 'pin' },
          { icon: 'edit',     label: 'Rename',   value: 'rename' },
          { icon: 'delete',   label: 'Delete',   value: 'delete' },
        ];
      }
      return custom.map((el) => ({
        icon: el.getAttribute('data-icon') || '',
        label: el.textContent.trim(),
        value: el.getAttribute('data-action') || el.textContent.trim().toLowerCase(),
        critical: el.hasAttribute('data-critical'),
      }));
    }

    _openOptions(trigger) {
      if (activeMenu && activeMenu.anchor === trigger) { closeMenu(); return; }
      const row = this.shadowRoot.querySelector('.si');
      row.classList.add('is-menu-open');
      showMenu({
        root: this.shadowRoot,
        anchor: trigger,
        placement: 'bottom-end',
        label: 'Options for ' + (this.getAttribute('label') || ''),
        width: 200,
        items: this._menuItems(),
        onSelect: (it) => this.dispatchEvent(new CustomEvent('ads-sidebar-item-action', {
          bubbles: true, composed: true,
          detail: { action: it.value, value: this.value, label: this.getAttribute('label') || '', item: this },
        })),
        onClose: () => row.classList.remove('is-menu-open'),
      });
    }

    _css() {
      return `
        :host {
          display: block;
          ${FOCUS_RING}
        }
        ads-tooltip { display: block; width: 100%; }
        /* Tooltips are for the icon-only rail; the label is visible otherwise. */
        :host(:not([rail])) ads-tooltip::part(bubble) { display: none; }

        /* ── Row ───────────────────────────────────────────────────────────
           Figma Nav Item: 16px side padding, 8px gap, 20px icon, 16/20 label in the
           primary text colour. The row is at least the 44px tap target (Figma is 48px). */
        .si {
          position: relative;
          display: flex;
          align-items: stretch;
          width: 100%;
          background: var(--gen-ai-sidebar-nav-item-background-rested, transparent);
          transition: background var(--duration-fast, 150ms) var(--easing-standard, ease);
        }
        .si:hover { background: var(--gen-ai-sidebar-nav-item-background-hover, #E6DCFF); }
        .si.is-selected,
        .si.is-menu-open { background: var(--gen-ai-sidebar-nav-item-background-selected, #E6DCFF); }
        .si:has(.si__main:focus-visible) {
          background: var(--gen-ai-sidebar-nav-item-background-focus, transparent);
          box-shadow: var(--asb-focus-ring);
          z-index: 1;
        }
        /* Focus on a selected row keeps the selected fill. */
        .si.is-selected:has(.si__main:focus-visible) { background: var(--gen-ai-sidebar-nav-item-background-selected, #E6DCFF); }

        .si__main {
          position: relative;
          flex: 1;
          min-width: 0;
          display: flex;
          align-items: center;
          gap: var(--gen-ai-sidebar-nav-item-gap, 8px);
          min-height: var(--gen-ai-sidebar-tap-target, 44px);
          padding: 0 var(--gen-ai-sidebar-nav-item-padding-horizontal, 16px);
          background: none;
          border: 0;
          border-radius: 0;
          cursor: pointer;
          text-align: left;
          font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
          font-size: var(--typeramp-body-md-font-size, 16px);
          font-weight: var(--font-weight-regular, 400);
          line-height: var(--typeramp-uitext-md-line-height, 20px);
          letter-spacing: var(--typeramp-body-md-letter-spacing, -0.16px);
          color: var(--gen-ai-sidebar-text-primary, #000);
        }
        .si__main:focus,
        .si__main:focus-visible { outline: none; }
        .si__main:disabled { opacity: 0.4; cursor: not-allowed; }

        /* Figma _Base/Accent (Style=Brand): a 4px bar on the left edge, outside the layout. */
        .si__accent {
          display: none;
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 4px;
          background: var(--gen-ai-sidebar-nav-item-accent, #A100FF);
        }
        .si.is-selected .si__accent { display: block; }

        .si__icon {
          display: inline-flex;
          flex-shrink: 0;
          width: 20px;
          height: 20px;
          color: var(--gen-ai-sidebar-icon-secondary, #555);
        }
        .si:hover .si__icon,
        .si.is-selected .si__icon,
        .si:has(.si__main:focus-visible) .si__icon { color: var(--gen-ai-sidebar-icon-primary, #202020); }
        .ico { display: block; }
        .ico--fill { display: none; }
        .si:hover .ico--rest,
        .si.is-selected .ico--rest,
        .si:has(.si__main:focus-visible) .ico--rest { display: none; }
        .si:hover .ico--fill,
        .si.is-selected .ico--fill,
        .si:has(.si__main:focus-visible) .ico--fill { display: block; }

        .si__label {
          flex: 1;
          min-width: 0;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        /* ── ⋮ options (Figma _Base/Icons/Options) ─────────────────────────
           Shown on hover, keyboard focus, selected and while its menu is open. Dots are the
           secondary icon colour at rest, brand on hover, darker brand when selected. */
        .si__opts {
          position: absolute;
          right: var(--global-gap-1xs, 8px);
          top: 50%;
          transform: translateY(-50%);
          display: none;
          align-items: center;
          justify-content: center;
          width: 24px;
          height: 24px;
          padding: 0;
          background: none;
          border: 0;
          border-radius: 0;
          cursor: pointer;
          color: var(--gen-ai-sidebar-icon-secondary, #555);
        }
        .si:hover .si__opts,
        .si:focus-within .si__opts,
        .si.is-selected .si__opts,
        .si.is-menu-open .si__opts { display: inline-flex; }
        .si__opts:hover { color: var(--gen-ai-sidebar-options-icon-hover, #A100FF); }
        .si.is-selected .si__opts,
        .si.is-menu-open .si__opts { color: var(--gen-ai-sidebar-options-icon-selected, #7500C0); }
        .si__opts:focus { outline: none; }
        .si__opts:focus-visible { box-shadow: var(--asb-focus-ring); }
        .si__main { padding-right: 40px; }
        :host([rail]) .si__main { padding-right: 0; }

        /* ── Rail: icon only, centred on the 44px tap target ─────────────── */
        :host([rail]) .si__main { justify-content: center; padding-left: 0; }
        :host([rail]) .si__label { display: none; }

        @media (prefers-reduced-motion: reduce) { .si { transition: none; } }
      `;
    }
  }

  /* ════════════════════════════════════════════════════════════════════════════
     <ads-sidebar-section>
     ════════════════════════════════════════════════════════════════════════════ */

  class AdsSidebarSection extends HTMLElement {

    static get observedAttributes() { return ['label', 'collapsed']; }

    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
    }

    connectedCallback() { this._render(); }

    attributeChangedCallback(name, oldVal, newVal) {
      if (!this.isConnected || oldVal === newVal) return;
      if (name === 'collapsed') this._syncCollapsed(); else this._render();
    }

    _syncCollapsed() {
      const c = this.hasAttribute('collapsed');
      const root = this.shadowRoot;
      const sec = root.querySelector('.ss');
      if (!sec) return;
      sec.classList.toggle('is-collapsed', c);
      root.querySelector('.ss__head').setAttribute('aria-expanded', String(!c));
      /* inert keeps hidden items out of the tab order and the accessibility tree */
      root.querySelector('.ss__body').toggleAttribute('inert', c);
    }

    _render() {
      const label = this.getAttribute('label') || '';
      this.shadowRoot.innerHTML = `
        <style>${this._css()}</style>
        <section class="ss" aria-label="${esc(label)}">
          <button class="ss__head" type="button" aria-expanded="true">
            <span class="ss__label">${esc(label)}</span>
            ${glyph('expand_more', 24, true, 'ss__chev')}
          </button>
          <div class="ss__body"><div class="ss__inner"><slot></slot></div></div>
        </section>`;
      this.shadowRoot.querySelector('.ss__head').addEventListener('click', () => {
        this.toggleAttribute('collapsed');
        this.dispatchEvent(new CustomEvent('ads-sidebar-section-toggle', {
          bubbles: true, composed: true,
          detail: { label, collapsed: this.hasAttribute('collapsed') },
        }));
      });
      this._syncCollapsed();
    }

    _css() {
      return `
        :host { display: block; ${FOCUS_RING} }
        :host([rail]) { display: none; }

        /* Figma _Base/Nav/Title: Body/SM Semibold in the primary text colour, a 24px chevron in the
           secondary icon colour, 4px left padding, 8px to the items. */
        .ss { padding-top: var(--global-gap-md, 24px); }
        .ss__head {
          display: inline-flex;
          align-items: center;
          margin: 0 0 var(--global-gap-1xs, 8px);
          padding: 0 0 0 var(--global-gap-2xs, 4px);
          background: none;
          border: 0;
          border-radius: 0;
          cursor: pointer;
          font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
          font-size: var(--typeramp-body-sm-font-size, 14px);
          font-weight: var(--font-weight-semibold, 600);
          line-height: var(--typeramp-body-sm-line-height, 22px);
          letter-spacing: var(--typeramp-body-sm-letter-spacing, 0px);
          color: var(--gen-ai-sidebar-text-primary, #000);
        }
        .ss__head:focus { outline: none; }
        .ss__head:focus-visible { box-shadow: var(--asb-focus-ring); }
        .ss__chev {
          flex-shrink: 0;
          color: var(--gen-ai-sidebar-icon-secondary, #555);
          transition: transform var(--duration-moderate, 300ms) var(--easing-slow, ease);
        }
        .ss__head:hover .ss__chev { color: var(--gen-ai-sidebar-icon-primary, #202020); }
        .ss.is-collapsed .ss__chev { transform: rotate(-90deg); }

        /* Height animates 1fr → 0fr; the inner wrapper clips. */
        .ss__body {
          display: grid;
          grid-template-rows: 1fr;
          transition: grid-template-rows var(--duration-moderate, 300ms) var(--easing-slow, ease);
        }
        .ss.is-collapsed .ss__body { grid-template-rows: 0fr; }
        .ss__inner { overflow: hidden; min-height: 0; }
        /* Room for the Focus Block ring on the rows */
        .ss__inner ::slotted(*) { }

        @media (prefers-reduced-motion: reduce) {
          .ss__chev, .ss__body { transition: none; }
        }
      `;
    }
  }

  /* ════════════════════════════════════════════════════════════════════════════
     <ads-sidebar>
     ════════════════════════════════════════════════════════════════════════════ */

  class AdsSidebar extends HTMLElement {

    static get observedAttributes() {
      return ['collapsed', 'device', 'open', 'label', 'new-chat-label', 'settings-label', 'hide-settings'];
    }

    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
      this._onSelect = this._onSelect.bind(this);
      this._onRailClick = this._onRailClick.bind(this);
    }

    connectedCallback() {
      this._render();
      this.addEventListener('ads-sidebar-item-select', this._onSelect);
      this.addEventListener('click', this._onRailClick);
      this._syncChildren();
    }

    disconnectedCallback() {
      this.removeEventListener('ads-sidebar-item-select', this._onSelect);
      this.removeEventListener('click', this._onRailClick);
      closeMenu();
    }

    attributeChangedCallback(name, oldVal, newVal) {
      if (!this.isConnected || oldVal === newVal) return;
      if (name === 'collapsed' || name === 'device' || name === 'open') {
        this._syncState();
        this._syncChildren();
      } else {
        this._render();
        this._syncChildren();
      }
    }

    get collapsed() { return this.hasAttribute('collapsed'); }
    set collapsed(v) { this.toggleAttribute('collapsed', !!v); }
    get isMobile() { return this.getAttribute('device') === 'mobile'; }

    /** Closes the row ⋮ menu or the Settings & more menu if one is open. */
    closeMenus() { closeMenu(); }

    /** Collapses or expands the rail (desktop) or opens or closes the overlay (mobile). */
    toggle() {
      if (this.isMobile) this.toggleAttribute('open');
      else this.toggleAttribute('collapsed');
      this.dispatchEvent(new CustomEvent('ads-sidebar-toggle', {
        bubbles: true, composed: true,
        detail: { collapsed: this.collapsed, open: this.hasAttribute('open') },
      }));
    }

    // ── Children ─────────────────────────────────────────────────────────────

    /* Items need to know they are on the rail; slotted brand elements go compact. */
    _syncChildren() {
      const rail = this.collapsed && !this.isMobile;
      this.querySelectorAll('ads-sidebar-item, ads-sidebar-section').forEach((el) => el.toggleAttribute('rail', rail));
      const brand = this.querySelectorAll('[slot="brand"]');
      brand.forEach((el) => el.toggleAttribute('compact', rail));
      const sb = this.shadowRoot.querySelector('.sb');
      if (sb) sb.classList.toggle('has-brand', brand.length > 0);
    }

    _items() { return Array.from(this.querySelectorAll('ads-sidebar-item')); }
    _navItems() { return this._items().filter((i) => i.getAttribute('slot') === 'nav'); }
    _sectionItems() { return this._items().filter((i) => i.getAttribute('slot') !== 'nav'); }

    _select(item) { item.setAttribute('selected', ''); }
    _clear(list) { list.forEach((i) => i.removeAttribute('selected')); }

    /** The default selection rule: a nav pick clears both groups, a section pick clears the sections. */
    _applySelection(item) {
      if (item.getAttribute('slot') === 'nav') { this._clear(this._navItems()); this._clear(this._sectionItems()); }
      else this._clear(this._sectionItems());
      this._select(item);
    }

    /**
     * Selects a row from code, by its element or its `value`, with the same group rules as a click but without
     * firing ads-sidebar-select (the page already knows). Returns whether a row was found.
     */
    select(target) {
      const item = typeof target === 'string' ? this._items().find((i) => i.value === target) : target;
      if (!item || !this.contains(item)) return false;
      this._applySelection(item);
      return true;
    }

    /** Clears the selected row(s): `'all'` (default), or `'section'` to leave the primary nav as it is. */
    clearSelection(scope) {
      this._clear(scope === 'section' ? this._sectionItems() : this._items());
    }

    _onSelect(e) {
      const item = e.detail.item;
      const group = item.getAttribute('slot') === 'nav' ? 'nav' : 'section';
      const proceed = this.dispatchEvent(new CustomEvent('ads-sidebar-select', {
        bubbles: true, composed: true, cancelable: true,
        detail: { value: e.detail.value, label: e.detail.label, group, item },
      }));
      if (!proceed) return;
      this._applySelection(item);
      if (this.isMobile) { this.removeAttribute('open'); }
    }

    /* A click anywhere on the collapsed rail expands it. The header button has its own handler. */
    _onRailClick(e) {
      if (!this.collapsed || this.isMobile) return;
      const path = e.composedPath();
      if (path.some((n) => n.classList && n.classList.contains('sb__collapse'))) return;
      if (path.some((n) => n.classList && n.classList.contains('sb__settings'))) return;
      if (path.some((n) => n.tagName === 'ADS-SIDEBAR-ITEM')) return;
      if (path.some((n) => n.classList && (n.classList.contains('sb__new-rail')))) return;
      this.toggle();
    }

    // ── Render ───────────────────────────────────────────────────────────────

    _render() {
      const label       = this.getAttribute('label') || 'Workspace navigation';
      const newChat     = this.getAttribute('new-chat-label') || 'New chat';
      const settings    = this.getAttribute('settings-label') || 'Settings & more';
      const hideSet     = this.hasAttribute('hide-settings');

      this.shadowRoot.innerHTML = `
        <style>${this._css()}</style>

        <!-- Mobile: only the hamburger shows until the overlay is opened. -->
        <button class="sb__burger" type="button" aria-label="Open navigation" aria-expanded="false">
          ${glyph('menu', 24, false, '')}
        </button>

        <nav class="sb" aria-label="${esc(label)}">

          <!-- Header: brand slot, then the collapse / expand button. Rail hover swaps the brand for the button. -->
          <div class="sb__header">
            <div class="sb__brand"><slot name="brand"></slot></div>
            <ads-tooltip class="sb__collapse-tip" placement="right" tooltip-text="Collapse">
              <button slot="anchor" class="sb__collapse" type="button" aria-label="Collapse sidebar" aria-expanded="true">
                ${glyphPair('left_panel_close', 24, 'sb__ico-collapse')}${glyphPair('left_panel_open', 24, 'sb__ico-expand')}
                <span class="sb__ico-close">${glyph('close', 24, false, '')}</span>
              </button>
            </ads-tooltip>
          </div>

          <!-- New chat: full width when expanded, an icon button on the rail. -->
          <div class="sb__new">
            <ads-button class="sb__new-full" palette="brand" variant="tertiary" size="sm" label="${esc(newChat)}">
              ${glyph('edit_square', 16, true, '').replace('<svg ', '<svg slot="prefix" ')}
            </ads-button>
            <ads-tooltip class="sb__new-rail-tip" placement="right" tooltip-text="${esc(newChat)}">
              <ads-icon-button slot="anchor" class="sb__new-rail" palette="brand" variant="tertiary" size="md"
                               aria-label="Start ${esc(newChat.toLowerCase())}">
                ${glyph('edit_square', 20, false, '').replace('<svg ', '<svg slot="icon" ')}
                ${glyph('edit_square', 20, true, '').replace('<svg ', '<svg slot="icon-filled" ')}
              </ads-icon-button>
            </ads-tooltip>
          </div>

          <!-- Primary nav -->
          <div class="sb__nav" role="group" aria-label="Main navigation"><slot name="nav"></slot></div>
          <div class="sb__divider" role="separator"></div>

          <!-- Sections scroll here -->
          <div class="sb__body">
            <ads-scrollbar class="sb__scroll" variant="neutral" size="md"><slot></slot></ads-scrollbar>
          </div>

          ${hideSet ? '' : `
          <div class="sb__footer">
            <ads-tooltip class="sb__settings-tip" placement="right" tooltip-text="${esc(settings)}">
              <button slot="anchor" class="sb__settings" type="button" aria-haspopup="menu" aria-label="${esc(settings)}">
                <span class="sb__settings-icon">${glyphPair('settings', 20, '')}</span>
                <span class="sb__settings-label">${esc(settings)}</span>
              </button>
            </ads-tooltip>
          </div>`}
        </nav>`;

      const $ = (s) => this.shadowRoot.querySelector(s);
      $('.sb__collapse').addEventListener('click', (e) => { e.stopPropagation(); this.toggle(); });
      $('.sb__burger').addEventListener('click', () => this.toggle());
      $('.sb__new-full').addEventListener('click', () => this._newChat());
      $('.sb__new-rail').addEventListener('click', (e) => { e.stopPropagation(); this._newChat(); });
      const set = $('.sb__settings');
      if (set) set.addEventListener('click', (e) => { e.stopPropagation(); this._openSettings(set); });
      const slots = this.shadowRoot.querySelectorAll('slot');
      slots.forEach((s) => s.addEventListener('slotchange', () => this._syncChildren()));
      this.shadowRoot.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.isMobile && this.hasAttribute('open') && !activeMenu) { this.removeAttribute('open'); }
      });
      this._syncState();
    }

    _newChat() {
      const proceed = this.dispatchEvent(new CustomEvent('ads-sidebar-new-chat', {
        bubbles: true, composed: true, cancelable: true,
      }));
      if (!proceed) return;
      this._clear(this._items());
      if (this.isMobile) this.removeAttribute('open');
    }

    _syncState() {
      const root = this.shadowRoot;
      const sb = root.querySelector('.sb');
      if (!sb) return;
      const mobile = this.isMobile;
      const rail = this.collapsed && !mobile;
      const open = this.hasAttribute('open');
      sb.classList.toggle('is-rail', rail);
      sb.classList.toggle('is-mobile', mobile);
      sb.classList.toggle('is-open', open);
      const burger = root.querySelector('.sb__burger');
      burger.setAttribute('aria-expanded', String(open));
      const c = root.querySelector('.sb__collapse');
      c.setAttribute('aria-label', mobile ? 'Close navigation' : (rail ? 'Expand sidebar' : 'Collapse sidebar'));
      c.setAttribute('aria-expanded', String(mobile ? open : !rail));
      const tip = root.querySelector('.sb__collapse-tip');
      if (tip) tip.setAttribute('tooltip-text', rail ? 'Expand' : 'Collapse');
    }

    // ── Settings & more ──────────────────────────────────────────────────────

    _openSettings(trigger) {
      if (activeMenu && activeMenu.anchor === trigger) { closeMenu(); return; }
      const label = this.getAttribute('settings-label') || 'Settings & more';
      showMenu({
        root: this.shadowRoot,
        anchor: trigger,
        placement: 'top',
        label,
        items: [
          { icon: 'description', label: 'Release Notes',      value: 'release-notes' },
          { icon: 'school',      label: 'Training Resources', value: 'training',  external: true },
          { icon: 'lock',        label: 'Privacy Policy',     value: 'privacy',   external: true },
          { icon: 'gavel',       label: 'Terms of Use',       value: 'terms',     external: true },
          { icon: 'help',        label: 'Help & Support',     value: 'help',      external: true },
        ],
        /* Mode row: a moon (light) or sun (dark) icon, then "Mode". Choosing the row (click or Enter)
           flips light / dark; the menu stays open and the icon shows the other mode. */
        footer: `
          <div class="asb-menu__divider" role="separator"></div>
          <div class="asb-menu__mode" data-dropdown-item data-value="mode" tabindex="-1" role="button"
               aria-label="Mode: switch to ${this._effectiveMode() === 'dark' ? 'light' : 'dark'}">
            <span class="asb-menu__mode-icon">${this._modeIcon()}</span>
            Mode
          </div>`,
        onSelect: (it) => this.dispatchEvent(new CustomEvent('ads-sidebar-settings-select', {
          bubbles: true, composed: true, detail: { value: it.value, label: it.label },
        })),
        onFooter: (host) => this._flipMode(host),
      });
    }

    /** The mode that applies here: the NEAREST data-theme (Component theming rule), else the page's. */
    _effectiveMode() {
      const scope = this.closest('[data-theme]') || document.documentElement;
      return scope.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    }

    /** The icon of the mode a click would switch to: a moon in light, a sun in dark. */
    _modeIcon() {
      return glyph(this._effectiveMode() === 'dark' ? 'light_mode' : 'dark_mode', 20, false, '');
    }

    /**
     * Mode row: flips light / dark on the slow motion tier (--duration-slow, --easing-slow), with a View
     * Transition cross-fade where supported, else eased colours via .theme-fading. Reduced motion: instant.
     *
     * Fires the cancelable ads-sidebar-mode-change { mode, previous }. A page that scopes the theme (the hub's
     * component showcase flips only its example) handles it and calls preventDefault. With no handler the
     * default flips the whole document the way <ads-color-toggle> does: data-theme on <html>, localStorage
     * 'ads-theme', and a document-level 'theme-change' event — what the AI interface template relies on.
     */
    _flipMode(host) {
      const previous = this._effectiveMode();
      const mode = previous === 'dark' ? 'light' : 'dark';
      const flip = () => {
        const proceed = this.dispatchEvent(new CustomEvent('ads-sidebar-mode-change', {
          bubbles: true, composed: true, cancelable: true,
          detail: { mode, previous },
        }));
        if (proceed) {
          document.documentElement.dataset.theme = mode;
          try { localStorage.setItem('ads-theme', mode); } catch (e) { /* storage unavailable */ }
          document.dispatchEvent(new CustomEvent('theme-change', { bubbles: true, composed: true, detail: { theme: mode } }));
        }
        /* The icon and the label show the other mode, whichever way the theme was applied. */
        const row = host.querySelector('.asb-menu__mode');
        if (!row) return;
        const now = this._effectiveMode();
        row.setAttribute('aria-label', 'Mode: switch to ' + (now === 'dark' ? 'light' : 'dark'));
        const icon = row.querySelector('.asb-menu__mode-icon');
        if (icon) icon.innerHTML = this._modeIcon();
      };
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return flip();
      if (document.startViewTransition) {
        // Safety net: a transition can stall without a rendering frame (background tab).
        let done = false;
        const once = () => { if (!done) { done = true; flip(); } };
        const vt = document.startViewTransition(once);
        setTimeout(() => { if (!done) { if (vt.skipTransition) vt.skipTransition(); once(); } }, 300);
      } else {
        const root = document.documentElement;
        const slow = parseFloat(getComputedStyle(root).getPropertyValue('--motion-slow-duration')) || 700;
        root.classList.add('theme-fading');
        flip();
        setTimeout(() => root.classList.remove('theme-fading'), slow);
      }
    }

    // ── Styles ───────────────────────────────────────────────────────────────

    _css() {
      return `
        :host {
          display: block;
          height: 100%;
          flex-shrink: 0;
          width: var(--gen-ai-sidebar-width-standard, 320px);
          min-width: var(--gen-ai-sidebar-width-min, 264px);
          max-width: var(--gen-ai-sidebar-width-standard, 320px);
          font-family: var(--font-brand, 'Graphik', Arial, sans-serif);
          ${FOCUS_RING}
          --asb-tap: var(--gen-ai-sidebar-tap-target, 44px);
          --asb-rail-pad: calc((var(--gen-ai-sidebar-width-collapsed, 64px) - var(--asb-tap)) / 2);
          transition: width var(--duration-moderate, 300ms) var(--easing-standard, ease),
                      min-width var(--duration-moderate, 300ms) var(--easing-standard, ease);
        }
        :host([collapsed]:not([device="mobile"])) {
          width: var(--gen-ai-sidebar-width-collapsed, 64px);
          min-width: var(--gen-ai-sidebar-width-collapsed, 64px);
        }
        [hidden] { display: none !important; }

        /* ── Panel ─────────────────────────────────────────────────────────
           Figma container: 16px padding, square corners, no border (the stroke weights are 0),
           filled with Gen AI Sidebar/Container/Background. */
        .sb {
          display: flex;
          flex-direction: column;
          box-sizing: border-box;
          height: 100%;
          padding: var(--gen-ai-sidebar-container-padding, 16px);
          background: var(--gen-ai-sidebar-container-background, #F1F1EF);
          border: var(--gen-ai-sidebar-container-border-width, 0px) solid var(--gen-ai-sidebar-container-border-color, transparent);
          border-radius: var(--gen-ai-sidebar-container-corners, 0);
          overflow: hidden;
          color: var(--gen-ai-sidebar-text-primary, #000);
        }

        /* ── Header ──────────────────────────────────────────────────────── */
        .sb__header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-shrink: 0;
          min-height: 32px;
          margin-bottom: var(--global-gap-lg, 32px);
        }
        .sb__brand { min-width: 0; }
        .sb__brand:empty { display: none; }
        ads-tooltip { display: inline-block; }
        .sb__collapse {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 32px;
          height: 32px;
          padding: 0;
          background: none;
          border: 0;
          border-radius: 0;
          cursor: pointer;
          color: var(--gen-ai-sidebar-icon-primary, #202020);
          transition: background var(--duration-fast, 150ms) var(--easing-standard, ease),
                      color var(--duration-fast, 150ms) var(--easing-standard, ease);
        }
        /* Hover is the sidebar's one hover treatment: the brand fill (brand-100 in light, brand-400 in dark) with the
           primary icon colour, which is white in dark (hub rule: icons on brand are white). Rows, the footer button,
           menu rows, this button and the mobile hamburger all use it. */
        .sb__collapse:hover {
          background: var(--gen-ai-sidebar-nav-item-background-hover, #E6DCFF);
          color: var(--gen-ai-sidebar-icon-primary, #202020);
        }
        .sb__collapse:focus { outline: none; }
        .sb__collapse:focus-visible { box-shadow: var(--asb-focus-ring); }
        .sb__collapse .ico { width: 20px; height: 20px; }
        /* Expanded: the collapse glyph (outlined, filled on hover). The expand and menu glyphs belong
           to the rail and mobile layouts. These selectors out-rank the generic .ico rules below. */
        .sb__collapse .sb__ico-expand,
        .sb__collapse .sb__ico-close { display: none; }
        .sb__collapse .sb__ico-collapse.ico--fill { display: none; }
        .sb__collapse:hover .sb__ico-collapse.ico--rest { display: none; }
        .sb__collapse:hover .sb__ico-collapse.ico--fill { display: block; }
        .sb__ico-close { width: 24px; height: 24px; }

        /* ── New chat ────────────────────────────────────────────────────── */
        .sb__new { flex-shrink: 0; margin-bottom: var(--global-gap-md, 24px); }
        .sb__new-full { display: block; width: 100%; }
        .sb__new-full::part(base) { width: 100%; }
        .sb__new-rail-tip { display: none; }

        /* ── Primary nav + divider ───────────────────────────────────────── */
        .sb__nav { flex-shrink: 0; }
        .sb__divider {
          flex-shrink: 0;
          height: 1px;
          margin: var(--global-gap-1xs, 8px) 0 0;
          background: var(--global-border-color-200);
        }

        /* ── Sections (scroll) ───────────────────────────────────────────── */
        .sb__body { flex: 1; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
        .sb__scroll { flex: 1; min-height: 0; height: 100%; }

        /* ── Footer: Settings & more ─────────────────────────────────────── */
        .sb__footer { flex-shrink: 0; padding-top: var(--global-gap-1xs, 8px); }
        .sb__settings-tip { display: block; width: 100%; }
        .sb__settings {
          display: flex;
          align-items: center;
          justify-content: flex-start;   /* <ads-tooltip> centres its slotted anchor by default */
          gap: var(--gen-ai-sidebar-nav-item-gap, 8px);
          width: 100%;
          min-height: var(--asb-tap);
          padding: 0 var(--gen-ai-sidebar-nav-item-padding-horizontal, 16px);
          background: var(--gen-ai-sidebar-nav-item-background-rested, transparent);
          border: 0;
          border-radius: 0;
          cursor: pointer;
          font-family: inherit;
          font-size: var(--typeramp-body-md-font-size, 16px);
          font-weight: var(--font-weight-regular, 400);
          line-height: var(--typeramp-uitext-md-line-height, 20px);
          letter-spacing: var(--typeramp-body-md-letter-spacing, -0.16px);
          color: var(--gen-ai-sidebar-text-secondary, #202020);
          text-align: left;
          transition: background var(--duration-fast, 150ms) var(--easing-standard, ease);
        }
        /* Hover puts the label and icon on the brand fill (brand-400 in dark). Hub rule (Spec-Foundation, Spec-Icons):
           text and icons on dark, brand or gradient backgrounds are white, so they take the primary text and icon
           colours, as the rows do — not the secondary ones (Figma keeps the secondary text colour here). */
        .sb__settings:hover {
          background: var(--gen-ai-sidebar-nav-item-background-hover, #E6DCFF);
          color: var(--gen-ai-sidebar-text-primary, #000);
        }
        .sb__settings:hover .sb__settings-icon { color: var(--gen-ai-sidebar-icon-primary, #202020); }
        .sb__settings:focus { outline: none; }
        .sb__settings:focus-visible { box-shadow: var(--asb-focus-ring); background: var(--gen-ai-sidebar-nav-item-background-focus, transparent); }
        .sb__settings-icon { display: inline-flex; width: 20px; height: 20px; flex-shrink: 0; color: var(--gen-ai-sidebar-icon-secondary, #555); }
        .sb__settings:hover .sb__settings-icon .ico--rest,
        .sb__settings:focus-visible .sb__settings-icon .ico--rest { display: none; }
        .sb__settings:hover .sb__settings-icon .ico--fill,
        .sb__settings:focus-visible .sb__settings-icon .ico--fill { display: block; }
        .ico { display: block; }
        .ico--fill { display: none; }

        /* ── Rail (collapsed) ────────────────────────────────────────────────
           64px wide. The padding leaves a 44px column, so every control is a full 44px tap target.
           Hovering or focusing the rail swaps the brand for the expand button and tints the rail,
           with a 3px brand edge (carried over from the template). */
        .sb.is-rail {
          padding-inline: var(--asb-rail-pad);
          cursor: pointer;
          transition: background var(--duration-fast, 150ms) var(--easing-standard, ease);
        }
        .sb.is-rail:hover,
        .sb.is-rail:focus-within {
          background: var(--gen-ai-sidebar-rail-background-hover, #ECE6F4);
          box-shadow: inset 3px 0 0 var(--gen-ai-sidebar-nav-item-accent, #A100FF);
        }
        .sb.is-rail .sb__header { justify-content: center; position: relative; min-height: var(--asb-tap); margin-bottom: var(--global-gap-1xs, 8px); }
        .sb.is-rail .sb__brand { transition: opacity var(--duration-fast, 150ms) var(--easing-standard, ease); pointer-events: none; }
        /* The expand button is always visible, unless a brand is slotted: then it stays in the tab order but is
           invisible until the rail is hovered or focused, when it takes the brand's place. */
        .sb.is-rail .sb__collapse-tip { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; }
        .sb.is-rail .sb__collapse {
          width: var(--asb-tap);
          height: var(--asb-tap);
          color: var(--gen-ai-sidebar-icon-primary, #202020);
        }
        /* With a brand in the header the rail shows the brand at rest and swaps in the expand button
           on hover or focus (the template). Without one the expand button is always visible. */
        .sb.is-rail.has-brand .sb__collapse { opacity: 0; }
        .sb.is-rail .sb__collapse .sb__ico-collapse { display: none; }
        .sb.is-rail .sb__collapse .sb__ico-expand.ico--rest { display: block; }
        .sb.is-rail .sb__collapse .sb__ico-expand.ico--fill { display: none; }
        .sb.is-rail.has-brand:hover .sb__collapse,
        .sb.is-rail.has-brand:focus-within .sb__collapse { opacity: 1; }
        .sb.is-rail:hover .sb__brand,
        .sb.is-rail:focus-within .sb__brand { opacity: 0; }
        .sb.is-rail:hover .sb__collapse .sb__ico-expand.ico--rest { display: none; }
        .sb.is-rail:hover .sb__collapse .sb__ico-expand.ico--fill { display: block; }

        .sb.is-rail .sb__new { margin-bottom: var(--global-gap-1xs, 8px); display: flex; justify-content: center; }
        .sb.is-rail .sb__new-full { display: none; }
        .sb.is-rail .sb__new-rail-tip { display: inline-block; }
        .sb.is-rail .sb__body,
        .sb.is-rail .sb__divider { display: none; }
        .sb.is-rail .sb__footer { margin-top: auto; padding-top: 0; }
        .sb.is-rail .sb__settings { justify-content: center; padding: 0; }
        .sb.is-rail .sb__settings-label { display: none; }
        .sb:not(.is-rail) .sb__new-rail-tip { display: none; }
        /* Tooltips on the rail controls only while collapsed */
        .sb:not(.is-rail) .sb__settings-tip::part(bubble) { display: none; }

        /* ── Mobile ──────────────────────────────────────────────────────────
           Figma Device=Mobile: a hamburger, and the sidebar as an overlay when opened. The Figma
           mobile layout puts a full-width MD New chat at the bottom, under Help and Settings. */
        .sb__burger { display: none; }
        :host([device="mobile"]) { width: auto; min-width: 0; max-width: none; height: auto; }
        :host([device="mobile"]) .sb__burger {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 48px;
          height: 48px;
          padding: 0;
          background: none;
          border: 0;
          border-radius: 0;
          cursor: pointer;
          color: var(--gen-ai-sidebar-icon-primary, #202020);
          transition: background var(--duration-fast, 150ms) var(--easing-standard, ease);
        }
        :host([device="mobile"]) .sb__burger:hover { background: var(--gen-ai-sidebar-nav-item-background-hover, #E6DCFF); }
        :host([device="mobile"]) .sb__burger:focus { outline: none; }
        :host([device="mobile"]) .sb__burger:focus-visible { box-shadow: var(--asb-focus-ring); }
        :host([device="mobile"][open]) .sb__burger { visibility: hidden; }
        .sb.is-mobile {
          position: fixed;
          top: 0;
          bottom: 0;
          left: 0;
          z-index: var(--z-modal, 500);
          width: min(var(--gen-ai-sidebar-width-min, 264px), 100vw);
          height: auto;
          transform: translateX(-100%);
          visibility: hidden;
          transition: transform var(--duration-moderate, 300ms) var(--easing-standard, ease),
                      visibility 0s linear var(--duration-moderate, 300ms);
        }
        .sb.is-mobile.is-open {
          transform: none;
          visibility: visible;
          transition: transform var(--duration-moderate, 300ms) var(--easing-standard, ease);
        }
        .sb.is-mobile .sb__collapse .ico { display: none; }
        /* The overlay is only visible while open, so its header button is the close (X) button. */
        .sb.is-mobile .sb__collapse .sb__ico-close { display: block; }
        .sb.is-mobile .sb__collapse-tip { display: inline-block; }
        .sb.is-mobile .sb__collapse-tip::part(bubble) { display: none; }
        .sb.is-mobile .sb__header { justify-content: flex-start; margin-bottom: var(--global-gap-md, 24px); }
        .sb.is-mobile .sb__new { order: 5; margin: var(--global-gap-md, 24px) 0 0; }
        .sb.is-mobile .sb__footer { order: 4; }
        .sb.is-mobile .sb__new-full::part(base) { min-height: 40px; }

        @media (prefers-reduced-motion: reduce) {
          :host, .sb, .sb.is-mobile, .sb.is-mobile.is-open, .sb__collapse, .sb__settings { transition: none; }
        }
      `;
    }
  }

  customElements.define('ads-sidebar-item', AdsSidebarItem);
  customElements.define('ads-sidebar-section', AdsSidebarSection);
  customElements.define('ads-sidebar', AdsSidebar);

})();
