/**
 * ADS Code Snippet — <ads-code-snippet>
 *
 * ⚠️  This is a spec/prototype implementation for documentation and design
 *     review purposes only. It is NOT the production web component.
 *
 *     If a Lit + TypeScript implementation exists in the ADS package
 *     (@accenture/ads-web-components), use that instead — it is the
 *     authoritative, tested, and supported version for production use.
 * Shadow DOM Custom Element. Renders syntax-highlighted code in a dark panel
 * with optional line numbers, a copy-to-clipboard button, a "Show more / Show less"
 * collapse, and a tab switcher for multi-variant code blocks (npm/yarn/bun style).
 *
 * Attributes:
 *   language   string   'js'|'ts'|'html'|'css'|'bash'|'json'|'python'|'text'  default: 'text'
 *   label      string   Optional header label (e.g. "JavaScript"). Shown left of copy button.
 *   show-line-numbers  boolean  Shows numbered gutter on the left.  default: absent (off)
 *   collapsible        boolean  Collapses code to collapsed-height px with Show more.
 *   collapsed-height   number   Px height when collapsed.  default: 200
 *
 * Tabs (multi-variant):
 *   Place <ads-code-tab> children inside <ads-code-snippet>. The component
 *   reads them before building shadow DOM and renders a tab bar.
 *
 *   <ads-code-snippet>
 *     <ads-code-tab label="npm"  language="bash">npm install @accenture/ads</ads-code-tab>
 *     <ads-code-tab label="yarn" language="bash">yarn add @accenture/ads</ads-code-tab>
 *   </ads-code-snippet>
 *
 * Single code block:
 *   <ads-code-snippet language="js" show-line-numbers>
 *     const x = 1;
 *   </ads-code-snippet>
 *
 * Events:
 *   ads-copy — CustomEvent, bubbles. Fired after a successful clipboard copy.
 *
 * Dependencies:
 *   spec-tokens.css must be loaded before this script for --code-snippet-* tokens to resolve.
 *
 * Source: Components/ads-spec-code-snippet.js
 * Author: UX Studio — Accenture
 */

// ─────────────────────────────────────────────────────────────────────────────
// Syntax highlighting — stateful character scanner
// Produces HTML strings with <span class="cs-*"> token spans.
// Languages: js/ts/jsx/tsx, html/xml, css/scss, bash/sh, json, python, text
// ─────────────────────────────────────────────────────────────────────────────

const JS_KEYWORDS = new Set([
  'import','export','from','as','default','const','let','var',
  'function','class','return','if','else','for','while','do',
  'switch','case','break','continue','new','this','super','extends',
  'implements','interface','type','enum','namespace','async','await',
  'try','catch','finally','throw','typeof','instanceof','void','delete',
  'in','of','yield','static','get','set','public','private','protected',
  'readonly','abstract','declare','module','require','null','undefined',
  'true','false','NaN','Infinity'
]);

const PY_KEYWORDS = new Set([
  'import','from','as','def','class','return','if','elif','else','for',
  'while','break','continue','pass','try','except','finally','raise',
  'with','in','not','and','or','is','lambda','yield','global','nonlocal',
  'True','False','None','async','await','del','assert'
]);

function _esc(str) {
  return String(str)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;');
}

function span(cls, text) {
  return `<span class="${cls}">${text}</span>`;
}

// ── JavaScript / TypeScript tokenizer ────────────────────────────────────────
function highlightJS(raw) {
  const code = raw; // already HTML-escaped via _esc before calling
  let i = 0;
  let out = '';

  while (i < code.length) {

    // Single-line comment
    if (code[i] === '/' && code[i+1] === '/') {
      const nl = code.indexOf('\n', i);
      const slice = nl === -1 ? code.slice(i) : code.slice(i, nl);
      out += span('cs-comment', slice);
      i += slice.length;
      continue;
    }

    // Multi-line comment
    if (code[i] === '/' && code[i+1] === '*') {
      const end = code.indexOf('*/', i + 2);
      const slice = end === -1 ? code.slice(i) : code.slice(i, end + 2);
      out += span('cs-comment', slice);
      i += slice.length;
      continue;
    }

    // Template literal (backtick) — allow newlines
    if (code[i] === '`') {
      let j = i + 1;
      while (j < code.length && code[j] !== '`') {
        if (code[j] === '\\') j++;
        j++;
      }
      out += span('cs-string', code.slice(i, j + 1));
      i = j + 1;
      continue;
    }

    // Single-quote string
    if (code[i] === "'") {
      let j = i + 1;
      while (j < code.length && code[j] !== "'" && code[j] !== '\n') {
        if (code[j] === '\\') j++;
        j++;
      }
      out += span('cs-string', code.slice(i, j + 1));
      i = j + 1;
      continue;
    }

    // Double-quote string
    if (code[i] === '"') {
      let j = i + 1;
      while (j < code.length && code[j] !== '"' && code[j] !== '\n') {
        if (code[j] === '\\') j++;
        j++;
      }
      out += span('cs-string', code.slice(i, j + 1));
      i = j + 1;
      continue;
    }

    // Identifier / keyword / type
    if (/[a-zA-Z_$]/.test(code[i])) {
      let j = i;
      while (j < code.length && /[a-zA-Z0-9_$]/.test(code[j])) j++;
      const word = code.slice(i, j);

      // Check if followed by ( → function call
      let k = j;
      while (k < code.length && code[k] === ' ') k++;
      const isCall = code[k] === '(';

      if (JS_KEYWORDS.has(word)) {
        out += span('cs-keyword', word);
      } else if (isCall) {
        out += span('cs-function', word);
      } else if (/^[A-Z]/.test(word)) {
        out += span('cs-type', word);
      } else {
        out += span('cs-default', word);
      }
      i = j;
      continue;
    }

    // Number
    if (/[0-9]/.test(code[i])) {
      let j = i;
      while (j < code.length && /[0-9._xXa-fA-Fn]/.test(code[j])) j++;
      out += span('cs-number', code.slice(i, j));
      i = j;
      continue;
    }

    // Dot-property access: .propertyName
    if (code[i] === '.' && /[a-zA-Z_$]/.test(code[i+1])) {
      let j = i + 1;
      while (j < code.length && /[a-zA-Z0-9_$]/.test(code[j])) j++;
      out += span('cs-punctuation', '.') + span('cs-property', code.slice(i + 1, j));
      i = j;
      continue;
    }

    // Braces, brackets, parens, comma, semicolon
    if (/[{}[\]();,]/.test(code[i])) {
      out += span('cs-punctuation', code[i]);
      i++;
      continue;
    }

    // Operators
    if (/[=+\-*/<>!&|^~%?:]/.test(code[i])) {
      let j = i;
      while (j < code.length && /[=+\-*/<>!&|^~%?:]/.test(code[j])) j++;
      out += span('cs-operator', code.slice(i, j));
      i = j;
      continue;
    }

    // Everything else (whitespace, newlines)
    out += code[i];
    i++;
  }

  return out;
}

// ── HTML tokenizer ────────────────────────────────────────────────────────────
function highlightHTML(raw) {
  // Tokenize HTML: tags, attributes, strings, comments, text nodes
  return raw.replace(
    /(&lt;!--[\s\S]*?--&gt;)|(&lt;\/?)([\w-]+)([\s\S]*?)(\/?&gt;)|(&amp;[\w#]+;)/g,
    (match, comment, open, tag, attrs, close, entity) => {
      if (comment) return span('cs-comment', match);
      if (entity)  return span('cs-string', match);
      if (tag) {
        // Highlight attributes inside the tag
        const highlightedAttrs = attrs.replace(
          /([\w-:@.]+)\s*=\s*("[^"]*"|'[^']*')/g,
          (m, attr, val) => span('cs-attr', attr) + '=' + span('cs-string', val)
        ).replace(/([\w-:@.]+)(?!=)/g, (m) => span('cs-attr', m));

        return span('cs-tag', open + tag) + highlightedAttrs + span('cs-tag', close);
      }
      return match;
    }
  );
}

// ── CSS tokenizer ─────────────────────────────────────────────────────────────
function highlightCSS(raw) {
  return raw
    // Comments
    .replace(/(\/\*[\s\S]*?\*\/)/g, m => span('cs-comment', m))
    // At-rules (@media, @keyframes, etc.)
    .replace(/(@[\w-]+)/g, m => span('cs-keyword', m))
    // Property names (before colon, inside rule blocks)
    .replace(/([\w-]+)(?=\s*:(?!:))/g, m => span('cs-property', m))
    // Strings
    .replace(/('[^']*'|"[^"]*")/g, m => span('cs-string', m))
    // Values — hex colors, numbers with units
    .replace(/(#[0-9a-fA-F]{3,8}|[-\d.]+(?:px|em|rem|%|vh|vw|s|ms))/g, m => span('cs-number', m))
    // Selectors / class names — simplified: words before { or ,
    .replace(/([.#][\w-]+)/g, m => span('cs-type', m));
}

// ── Bash / shell tokenizer ────────────────────────────────────────────────────
function highlightBash(raw) {
  const BASH_CMDS = new Set([
    'npm','yarn','bun','npx','pnpm','node','git','cd','ls','mkdir','rm','cp','mv',
    'cat','echo','export','source','sudo','pip','python','python3','curl','wget',
    'chmod','chown','touch','grep','find','sed','awk','sort','head','tail','tee'
  ]);
  const lines = raw.split('\n');
  return lines.map(line => {
    // Comments
    if (/^\s*#/.test(line)) return span('cs-comment', line);

    return line.replace(
      // Strings
      /('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")/g, m => span('cs-string', m)
    ).replace(
      // Flags
      /(?<=\s|^)(-{1,2}[\w-]+)/g, m => span('cs-operator', m)
    ).replace(
      // Commands at start of line (word before space)
      /^(\s*)([\w][\w.-]*)/,
      (m, ws, cmd) => ws + (BASH_CMDS.has(cmd) ? span('cs-keyword', cmd) : span('cs-function', cmd))
    ).replace(
      // Install targets / package names
      /@[\w-]+\/[\w-]+|[\w][\w.-]*@[\d.*]+/g, m => span('cs-string', m)
    );
  }).join('\n');
}

// ── JSON tokenizer ────────────────────────────────────────────────────────────
function highlightJSON(raw) {
  return raw
    // String keys (before colon)
    .replace(/("(?:[^"\\]|\\.)*")(\s*:)/g, (m, key, colon) => span('cs-property', key) + span('cs-punctuation', colon))
    // String values
    .replace(/:\s*("(?:[^"\\]|\\.)*")/g, (m, val) => ': ' + span('cs-string', val))
    // Booleans / null
    .replace(/\b(true|false|null)\b/g, m => span('cs-keyword', m))
    // Numbers
    .replace(/\b(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)\b/g, m => span('cs-number', m))
    // Punctuation
    .replace(/([{}[\],])/g, m => span('cs-punctuation', m));
}

// ── Python tokenizer ──────────────────────────────────────────────────────────
function highlightPython(raw) {
  let i = 0;
  let out = '';

  while (i < raw.length) {
    // Comment
    if (raw[i] === '#') {
      const nl = raw.indexOf('\n', i);
      const slice = nl === -1 ? raw.slice(i) : raw.slice(i, nl);
      out += span('cs-comment', slice);
      i += slice.length;
      continue;
    }
    // Triple-quoted string
    if (raw.slice(i, i+3) === '"""' || raw.slice(i, i+3) === "'''") {
      const q = raw.slice(i, i+3);
      const end = raw.indexOf(q, i+3);
      const slice = end === -1 ? raw.slice(i) : raw.slice(i, end+3);
      out += span('cs-string', slice);
      i += slice.length;
      continue;
    }
    // Single-quoted string
    if (raw[i] === "'" || raw[i] === '"') {
      const q = raw[i];
      let j = i + 1;
      while (j < raw.length && raw[j] !== q && raw[j] !== '\n') {
        if (raw[j] === '\\') j++;
        j++;
      }
      out += span('cs-string', raw.slice(i, j+1));
      i = j + 1;
      continue;
    }
    // Identifier
    if (/[a-zA-Z_]/.test(raw[i])) {
      let j = i;
      while (j < raw.length && /[a-zA-Z0-9_]/.test(raw[j])) j++;
      const word = raw.slice(i, j);
      let k = j;
      while (k < raw.length && raw[k] === ' ') k++;
      const isCall = raw[k] === '(';
      if (PY_KEYWORDS.has(word)) {
        out += span('cs-keyword', word);
      } else if (/^[A-Z]/.test(word)) {
        out += span('cs-type', word);
      } else if (isCall) {
        out += span('cs-function', word);
      } else {
        out += span('cs-default', word);
      }
      i = j;
      continue;
    }
    // Number
    if (/[0-9]/.test(raw[i])) {
      let j = i;
      while (j < raw.length && /[0-9._xXa-fA-F]/.test(raw[j])) j++;
      out += span('cs-number', raw.slice(i, j));
      i = j;
      continue;
    }
    out += raw[i];
    i++;
  }
  return out;
}

// ── Dispatcher ────────────────────────────────────────────────────────────────
function highlight(code, lang) {
  const escaped = _esc(code);
  switch ((lang || 'text').toLowerCase()) {
    case 'js': case 'javascript': case 'ts': case 'typescript':
    case 'jsx': case 'tsx':
      return highlightJS(escaped);
    case 'html': case 'xml': case 'svg':
      return highlightHTML(escaped);
    case 'css': case 'scss': case 'less':
      return highlightCSS(escaped);
    case 'bash': case 'sh': case 'shell': case 'zsh':
      return highlightBash(escaped);
    case 'json':
      return highlightJSON(escaped);
    case 'python': case 'py':
      return highlightPython(escaped);
    default:
      return escaped;
  }
}

// Wrap highlighted code in per-line divs so line numbers can target them.
// Each line's content is wrapped in a single .cs-line-content span so that,
// when line numbers are on, the grid sees exactly two children per row:
// the ::before counter (column 1) and the content span (column 2).
// Without this wrapper, each syntax <span> would become its own grid item
// and the columns would interleave incorrectly.
function wrapLines(highlightedHtml) {
  const lines = highlightedHtml.split('\n');
  return lines.map(l => `<div class="cs-line"><span class="cs-line-content">${l || ' '}</span></div>`).join('');
}

// ─────────────────────────────────────────────────────────────────────────────
// AdsCodeSnippet — Custom Element
// ─────────────────────────────────────────────────────────────────────────────

class AdsCodeSnippet extends HTMLElement {

  static get observedAttributes() {
    return ['language', 'label', 'show-line-numbers', 'collapsible', 'collapsed-height'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._tabs       = null;   // [{label, language, code}] — set from ads-code-tab children
    this._activeTab  = 0;
    this._isExpanded = false;
    this._copied     = false;
    this._copyTimer  = null;
  }

  connectedCallback() {
    // Read light DOM children BEFORE shadow DOM is rendered.
    // ads-code-tab elements are still accessible as light DOM children.
    this._readContent();
    this._buildShadow();
  }

  attributeChangedCallback() {
    if (this.isConnected) {
      this._readContent();
      this._buildShadow();
    }
  }

  // ── Content reading ─────────────────────────────────────────────────────────

  _readContent() {
    const tabEls = [...this.querySelectorAll('ads-code-tab')];
    if (tabEls.length) {
      this._tabs = tabEls.map(t => ({
        label:    t.getAttribute('label')    || 'Code',
        language: t.getAttribute('language') || this.getAttribute('language') || 'text',
        code:     t.textContent.trim(),
      }));
    } else {
      this._tabs = null;
    }
  }

  _activeCode() {
    if (this._tabs) return this._tabs[this._activeTab]?.code || '';
    return this.textContent.trim();
  }

  _activeLang() {
    if (this._tabs) return this._tabs[this._activeTab]?.language || 'text';
    return this.getAttribute('language') || 'text';
  }

  // ── Shadow DOM render ────────────────────────────────────────────────────────

  _buildShadow() {
    const showLineNums  = this.hasAttribute('show-line-numbers');
    const collapsible   = this.hasAttribute('collapsible');
    const collapsedH    = parseInt(this.getAttribute('collapsed-height') || '200', 10);
    const label         = this.getAttribute('label') || '';

    const rawCode       = this._activeCode();
    const lang          = this._activeLang();
    const highlighted   = highlight(rawCode, lang);
    const lined         = wrapLines(highlighted);
    const hasTabs       = this._tabs && this._tabs.length > 1;

    // Build tab bar HTML
    const tabBarHtml = hasTabs ? `
      <div class="cs-tabs" role="tablist">
        ${this._tabs.map((t, i) => `
          <button
            class="cs-tab${i === this._activeTab ? ' cs-tab--active' : ''}"
            role="tab"
            aria-selected="${i === this._activeTab}"
            data-tab="${i}"
          >${_esc(t.label)}</button>
        `).join('')}
      </div>
    ` : '';

    // Build header (shown when: tabs, label, or always for copy button)
    const headerHtml = `
      <div class="cs-header">
        ${hasTabs ? tabBarHtml : label ? `<span class="cs-label">${_esc(label)}</span>` : '<span></span>'}
        <button class="cs-copy" aria-label="Copy code" title="Copy to clipboard">
          ${this._copied ? this._iconCheck() : this._iconCopy()}
          <span class="cs-copy-text">${this._copied ? 'Copied!' : 'Copy'}</span>
        </button>
      </div>
    `;

    const codeAreaStyle = collapsible && !this._isExpanded
      ? `style="max-height:${collapsedH}px;overflow:hidden;"`
      : '';

    const showMoreHtml = collapsible ? `
      <div class="cs-show-more${this._isExpanded ? ' cs-show-more--expanded' : ''}">
        ${!this._isExpanded ? '<div class="cs-fade"></div>' : ''}
        <button class="cs-show-more-btn" aria-expanded="${this._isExpanded}">
          ${this._isExpanded ? 'Show less' : 'Show more'}
        </button>
      </div>
    ` : '';

    this.shadowRoot.innerHTML = `
      <style>${this._css(showLineNums)}</style>
      <div class="cs-root">
        ${headerHtml}
        <div class="cs-body">
          <div class="cs-code-wrap" ${codeAreaStyle}>
            <pre class="cs-pre"><code class="cs-code ${showLineNums ? 'cs-code--lined' : ''}">${lined}</code></pre>
          </div>
          ${showMoreHtml}
        </div>
      </div>
    `;

    this._wireEvents();
  }

  // ── Event wiring ─────────────────────────────────────────────────────────────

  _wireEvents() {
    // Copy button
    const copyBtn = this.shadowRoot.querySelector('.cs-copy');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => this._copyCode());
    }

    // Tab buttons
    this.shadowRoot.querySelectorAll('.cs-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        this._activeTab = parseInt(btn.dataset.tab, 10);
        this._isExpanded = false;
        this._buildShadow();
      });
    });

    // Show more / Show less
    const showMoreBtn = this.shadowRoot.querySelector('.cs-show-more-btn');
    if (showMoreBtn) {
      showMoreBtn.addEventListener('click', () => {
        this._isExpanded = !this._isExpanded;
        this._buildShadow();
      });
    }
  }

  // ── Copy to clipboard ────────────────────────────────────────────────────────

  async _copyCode() {
    const code = this._activeCode();
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // Fallback for non-secure contexts
      const ta = document.createElement('textarea');
      ta.value = code;
      ta.style.cssText = 'position:absolute;opacity:0;pointer-events:none;';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }

    this._copied = true;
    this._buildShadow();

    clearTimeout(this._copyTimer);
    this._copyTimer = setTimeout(() => {
      this._copied = false;
      this._buildShadow();
    }, 2000);

    this.dispatchEvent(new CustomEvent('ads-copy', { bubbles: true, detail: { code } }));
  }

  // ── Icons (inline SVG — Material Design Sharp) ────────────────────────────────

  _iconCopy() {
    return `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/>
    </svg>`;
  }

  _iconCheck() {
    return `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
    </svg>`;
  }

  // ── Shadow DOM CSS ────────────────────────────────────────────────────────────

  _css(showLineNums) {
    return `
      :host {
        display: block;
        font-family: var(--code-snippet-font-family, 'Fira Code', 'Cascadia Code', 'Consolas', monospace);
      }

      /* ── Outer container ────────────────────────────────────────────── */
      .cs-root {
        background: var(--code-snippet-bg, #1a1a2e);
        border: 1px solid var(--code-snippet-border-color, #2d2d44);
        border-radius: var(--code-snippet-corner, 0px);
        overflow: hidden;
        width: 100%;
        box-sizing: border-box;
      }

      /* ── Header bar ─────────────────────────────────────────────────── */
      .cs-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        background: var(--code-snippet-header-bg, #12121f);
        border-bottom: 1px solid var(--code-snippet-border-color, #2d2d44);
        padding: 0 12px 0 0;
        min-height: 44px;
      }

      /* ── Language label ──────────────────────────────────────────────── */
      .cs-label {
        font-size: 12px;
        font-weight: 500;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: var(--code-snippet-label-color, #94a3b8);
        padding: 0 16px;
      }

      /* ── Tab bar ─────────────────────────────────────────────────────── */
      .cs-tabs {
        display: flex;
        align-items: stretch;
        gap: 0;
        flex: 1;
      }

      .cs-tab {
        background: transparent;
        border: none;
        border-bottom: 2px solid transparent;
        padding: 12px 16px;
        font-family: var(--code-snippet-font-family, monospace);
        font-size: var(--code-snippet-font-size, 14px);
        color: var(--code-snippet-tab-color, #94a3b8);
        cursor: pointer;
        transition: color 0.15s, border-color 0.15s, background 0.15s;
        line-height: 1;
      }
      .cs-tab:hover {
        background: var(--code-snippet-tab-bg-hover, rgba(255,255,255,0.06));
        color: var(--code-snippet-tab-color-active, #e2e8f0);
      }
      .cs-tab--active {
        color: var(--code-snippet-tab-color-active, #e2e8f0);
        border-bottom-color: var(--code-snippet-tab-indicator, #a100ff);
      }

      /* ── Copy button ─────────────────────────────────────────────────── */
      .cs-copy {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        background: transparent;
        border: none;
        border-radius: 0;
        padding: 6px 10px;
        color: var(--code-snippet-copy-color, #94a3b8);
        cursor: pointer;
        font-family: var(--code-snippet-font-family, monospace);
        font-size: 12px;
        transition: background 0.15s, color 0.15s;
        white-space: nowrap;
        flex-shrink: 0;
      }
      .cs-copy:hover {
        background: var(--code-snippet-copy-bg-hover, rgba(255,255,255,0.08));
        color: var(--code-snippet-copy-color-hover, #e2e8f0);
      }
      .cs-copy-text { line-height: 1; }

      /* ── Body / code area ───────────────────────────────────────────── */
      .cs-body { position: relative; }

      .cs-code-wrap { overflow: auto; }

      .cs-pre {
        margin: 0;
        padding: 0;
        background: transparent;
        overflow: visible;
      }

      .cs-code {
        display: block;
        padding: var(--code-snippet-padding-y, 16px) var(--code-snippet-padding-x, 20px);
        font-family: inherit;
        font-size: var(--code-snippet-font-size, 14px);
        line-height: var(--code-snippet-line-height, 1.6px);
        color: var(--code-snippet-text-color, #e2e8f0);
        white-space: pre;
        tab-size: 2;
        overflow-x: auto;
      }

      /* ── Line wrapper ────────────────────────────────────────────────── */
      .cs-line {
        display: block;
        min-height: calc(var(--code-snippet-font-size, 14px) * var(--code-snippet-line-height, 1.6px));
      }

      /* ── Line numbers ────────────────────────────────────────────────── */
      .cs-code--lined {
        counter-reset: cs-line;
        padding-left: 0;
      }
      /* Grid: column 1 = ::before line number (44px fixed),
               column 2 = .cs-line-content (fills remaining width).
         Only two direct children → grid slots correctly.
         min-width: 0 on the content column prevents grid blowout
         when the code line is wider than the container. */
      .cs-code--lined .cs-line {
        display: grid;
        grid-template-columns: 44px 1fr;
        padding-right: var(--code-snippet-padding-x, 20px);
      }
      .cs-code--lined .cs-line-content {
        min-width: 0;
      }
      .cs-code--lined .cs-line::before {
        counter-increment: cs-line;
        content: counter(cs-line);
        display: block;
        color: var(--code-snippet-line-num-color, #CFCFCF);
        text-align: right;
        padding-right: 16px;
        padding-left: var(--code-snippet-padding-x, 20px);
        border-right: 1px solid var(--code-snippet-gutter-border, #2d2d44);
        margin-right: 16px;
        user-select: none;
        font-variant-numeric: tabular-nums;
      }

      /* ── Show more / less ────────────────────────────────────────────── */
      .cs-show-more {
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 12px 0 16px;
      }
      .cs-show-more--expanded .cs-fade { display: none; }

      .cs-fade {
        position: absolute;
        bottom: 100%;
        left: 0;
        right: 0;
        height: 80px;
        background: linear-gradient(
          to bottom,
          var(--code-snippet-fade-from, rgba(26,26,46,0)),
          var(--code-snippet-fade-to, #1a1a2e)
        );
        pointer-events: none;
      }

      .cs-show-more-btn {
        background: transparent;
        border: 1px solid var(--code-snippet-tab-indicator, #a100ff);
        border-radius: 0;
        padding: 6px 16px;
        color: var(--code-snippet-show-more-color, #a100ff);
        font-family: var(--code-snippet-font-family, monospace);
        font-size: 13px;
        cursor: pointer;
        transition: background 0.15s;
      }
      .cs-show-more-btn:hover {
        background: rgba(161,0,255,0.1);
      }

      /* ── Syntax token colours ─────────────────────────────────────────── */
      .cs-comment    { color: var(--code-snippet-syn-comment,     #5c7080); font-style: italic; }
      .cs-keyword    { color: var(--code-snippet-syn-keyword,     #c084fc); }
      .cs-string     { color: var(--code-snippet-syn-string,      #4ade80); }
      .cs-number     { color: var(--code-snippet-syn-number,      #fb923c); }
      .cs-function   { color: var(--code-snippet-syn-function,    #60a5fa); }
      .cs-type       { color: var(--code-snippet-syn-type,        #fbbf24); }
      .cs-tag        { color: var(--code-snippet-syn-tag,         #f87171); }
      .cs-attr       { color: var(--code-snippet-syn-attr,        #60a5fa); }
      .cs-property   { color: var(--code-snippet-syn-property,    #7dd3fc); }
      .cs-operator   { color: var(--code-snippet-syn-operator,    #94a3b8); }
      .cs-punctuation{ color: var(--code-snippet-syn-punctuation, #cbd5e1); }
      .cs-default    { color: var(--code-snippet-text-color,      #e2e8f0); }
    `;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// AdsCodeTab — helper element (no rendering; used as data containers)
// ─────────────────────────────────────────────────────────────────────────────

class AdsCodeTab extends HTMLElement {
  connectedCallback() {
    // Keep tab content hidden — ads-code-snippet reads it via textContent
    this.style.display = 'none';
  }
}

if (!customElements.get('ads-code-snippet')) {
  customElements.define('ads-code-snippet', AdsCodeSnippet);
}
if (!customElements.get('ads-code-tab')) {
  customElements.define('ads-code-tab', AdsCodeTab);
}
