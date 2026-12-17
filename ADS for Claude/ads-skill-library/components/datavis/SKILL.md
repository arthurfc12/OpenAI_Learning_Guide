---
name: datavis
description: "ADS data visualisation: charts drawn with native Canvas 2D (no chart libraries), chart colour palettes (sequential, categorical, status), chart surface tokens, light and dark mode, animation, tooltips, accessible data tables, text fitting, data handling, KPI and insight cards, and legends. Covers bar, stacked bar, line, pie, donut, lollipop, dumbbell, heatmap, treemap, scatter, bubble, waffle, Marimekko, Sankey, radar, sunburst, and packed-circle charts. Use when building any chart, graph, dashboard, KPI card, or legend."
---

# ADS Data Visualisation

This skill covers the ADS data visualisation layer: how charts are rendered, colour palettes, chart surface tokens, motion, interaction, accessibility, data rules, insight/KPI cards, legends, and the spec for each chart type. It depends on `foundation` (tokens, motion, spacing) and `accessibility` (contrast, text size, focus). Their rules apply here.

> **Token namespace**: all data-vis tokens use the `--dv-*` prefix, kept apart from `--color-*` / `--space-*` / `--shadow-*` foundation tokens. Never mix namespaces inside chart marks. Exceptions, each named where it's used: focus rings use the standard `accessibility` ring — the ADS Focus Block on filter chips, a 2px `--color-brand-300` outline on the plot (§0.4, §0.15); labels on fills use `--color-neutral-black` / `--color-neutral-white` and segment separators use `--global-background-base-primary` (§7.4); the chart title uses `--global-text-headline-color-primary` (§7.1); the tooltip uses `--tooltip-*` and filter chips `--chips-*` (§0.4, §0.15); layout uses `--space-*` and type uses `--font-brand`.

> **Shared core.** §0.7–§0.14 and the chart types in §18 are aligned with the Accenture.com charts team's AEM chart standard (v5.4). That standard is dark-only and uses hardcoded hex values. Here the same rules are mapped to `--dv-*` tokens so every chart works in **light and dark mode**. Where the two differ, this skill wins inside the ADS library.

---

## 0. Rendering and Shared Core

Read §0 first when building any chart. It holds the rules every chart type shares.

### 0.1 Rendering rule — native Canvas 2D, no chart libraries

Every chart is drawn with the browser's **native Canvas 2D API** and plain JavaScript. Nothing else.

| ✅ Do | ❌ Never |
|---|---|
| Draw marks with `<canvas>` + `getContext('2d')` | Recharts, Chart.js, D3, ECharts, Highcharts, Plotly, or any other chart library |
| Paste the ADS chart kit (§0.5) into the page | Load any script from a CDN (unpkg, jsdelivr, cdnjs) |
| Build legends, tooltips and tables as plain DOM | React, JSX, or any framework just to draw a chart |

**Why:** chart libraries have failed silently in our prototypes. The Recharts UMD build needs `window.PropTypes`, and without it the chart mounts nothing and logs no error. CDN scripts also fail under strict content security policies and load-timing issues (the reason the Accenture.com charts team bans them in AEM). Canvas has no dependencies, works offline, and is the same approach that team uses, so code and rules can be shared.

Single self-contained HTML file. No build step, no module imports.

### 0.2 Anatomy of every chart

Every chart, whatever its type, is the same shell:

| # | Part | Element | Notes |
|---|---|---|---|
| 1 | **Figure** | `<figure class="dv-chart">` | The chart's wrapper — `margin: 0` |
| 2 | **Title** | `<figcaption class="dv-chart-title">` | Optional visually, but always present — it is the figure's accessible name. Visually hide it if the design has no title |
| 3 | **Summary** | `<p class="dv-visually-hidden">` | The key takeaway in one plain-language sentence |
| 4 | **Legend** | `<ul class="dv-legend">` | HTML, not canvas (§13) |
| 5 | **Plot** | `<div class="dv-plot" tabindex="0" role="group">` | Focusable for keyboard reading (§0.8) |
| 6 | **Canvas** | `<canvas aria-hidden="true">` | The drawing. Hidden from assistive tech — the table carries the data |
| 7 | **Keyboard hint** | `<p class="dv-visually-hidden">` | "Use the left and right arrow keys to read each value." |
| 8 | **Data table** | `<div class="dv-visually-hidden"><table>` | The accessible equivalent (§0.9) |
| 9 | **Live region** | `<output role="status">` | Announces filter changes and keyboard reading |
| 10 | **Insight** | `<div class="dv-insight-item dv-insight-item--neutral">` | Optional visible takeaway, below the plot (§15) |
| 11 | **Tooltip** | `<div class="dv-tooltip" aria-hidden="true">` | Created by the kit, appended to `<body>` |

### 0.3 HTML shell

```html
<!-- One chart. Replace "pipeline" with a unique prefix per chart on the page. -->
<figure class="dv-chart" id="pipeline">
  <figcaption class="dv-chart-title" id="pipeline-title">Pipeline by quarter</figcaption>
  <p class="dv-visually-hidden" id="pipeline-summary">Direct sales lead every quarter and peak in Q4.</p>

  <ul class="dv-legend" id="pipeline-legend"></ul>  <!-- built by JS -->

  <!-- Focusable plot: arrow keys read values (§0.8). The canvas itself is hidden. -->
  <div class="dv-plot" tabindex="0" role="group"
       aria-labelledby="pipeline-title" aria-describedby="pipeline-summary pipeline-keys">
    <canvas aria-hidden="true"></canvas>
  </div>
  <p class="dv-visually-hidden" id="pipeline-keys">Use the left and right arrow keys to read each value.</p>

  <!-- Accessible data table. Structure ships in the markup; JS only fills <td> text.
       The visually-hidden class goes on the wrapper div, NEVER on the table (§0.11). -->
  <div class="dv-visually-hidden">
    <table id="pipeline-table">
      <caption>Pipeline by quarter, Region: All regions, USD thousands</caption>
      <thead><tr><th scope="col">Quarter</th><th scope="col">Direct</th><th scope="col">Partner</th></tr></thead>
      <tbody>
        <tr><th scope="row">Q1</th><td></td><td></td></tr>
        <tr><th scope="row">Q2</th><td></td><td></td></tr>
        <tr><th scope="row">Q3</th><td></td><td></td></tr>
        <tr><th scope="row">Q4</th><td></td><td></td></tr>
      </tbody>
    </table>
  </div>

  <!-- <output> has a built-in status role. Default text ships in the markup so nothing is announced on load. -->
  <output class="dv-visually-hidden" id="pipeline-status" role="status" aria-live="polite" aria-atomic="true">Showing results for Region: All regions.</output>
</figure>
```

### 0.4 Shell CSS

Paste once per page. All colours come from tokens, so the shell flips with `[data-theme="dark"]` on its own.

```css
/* Chart wrapper — never forces its container wider than the space it is given */
.dv-chart { margin: 0; min-width: 0; max-width: 100%; }
.dv-chart-title { font-size: 24px; font-weight: 600; color: var(--global-text-headline-color-primary); margin: 0 0 var(--space-4); }

/* Plot: holds the canvas; overflow hidden so a canvas can never widen the page */
.dv-plot { position: relative; min-width: 0; overflow: hidden; }
.dv-plot:focus-visible { outline: 2px solid var(--color-brand-300); outline-offset: 2px; }   /* hand-built control: the accepted outline ring (accessibility) */
.dv-plot canvas { display: block; width: 100%; max-width: 100%; }

/* Legend (§13) */
.dv-legend { display: flex; flex-wrap: wrap; gap: var(--space-2) var(--space-6); list-style: none; margin: 0 0 var(--space-4); padding: 0; }
.dv-legend li { display: flex; align-items: center; gap: var(--space-2); font-size: 14px; line-height: 20px; font-weight: 400; color: var(--dv-axis-text); }
.dv-legend-swatch { width: 8px; height: 8px; border-radius: 0; outline: 1px solid var(--dv-bar-border); flex-shrink: 0; }   /* square, whatever the mark shape (§13.2) */
.dv-legend-swatch--line { width: 16px; height: 2px; outline: none; }

/* Tooltip — the ADS tooltip component (tooltip §1.5–§1.8): --tooltip-* tokens,
   square corners, shadow-md, 12px/16px, max-width 240px, plain text,
   instant visibility toggle (no transition). */
.dv-tooltip {
  position: fixed; top: 0; left: 0; z-index: var(--z-tooltip);
  pointer-events: none; visibility: hidden;
  max-width: 240px; padding: var(--space-2) var(--space-3);
  background: var(--tooltip-background); color: var(--tooltip-text-body);
  border: 1px solid var(--tooltip-border); border-radius: var(--tooltip-corners, 0);
  box-shadow: var(--shadow-md); font: 400 12px/16px var(--font-brand);
}
.dv-tooltip.is-visible { visibility: visible; }

/* Insight below a chart: paste the CSS from §15.6 */

/* Visually hidden — clip-path stops the 1px box leaking on mobile */
.dv-visually-hidden {
  position: absolute !important; width: 1px; height: 1px; padding: 0; margin: -1px;
  overflow: hidden; clip: rect(0,0,0,0); clip-path: inset(50%); white-space: nowrap; border: 0;
}

```

> **Embedding on a shared page** (AEM or any page with other components): scope every rule under the chart's own wrapper class (`.pipeline-chart .dv-plot`), never use a global `*` reset or `:root` variables inside the component, and wrap the JS in an IIFE. In a standalone prototype the unscoped `dv-` classes above are fine.

### 0.5 The ADS chart kit (shared helpers)

Paste this once per page, before any chart code. It is the only shared code. Every chart in this skill is built on it. Tested in Chromium at 1× and 2× pixel ratio, light and dark, 375px and desktop widths.

```js
/* =====================================================================
   ADS CHART KIT — shared helpers. Paste once per page.
   Zero dependencies: native Canvas 2D + DOM only.
   ===================================================================== */
var ADSChart = (function () {
  'use strict';

  /* Read a CSS custom property as seen by `el`, so [data-theme] overrides
     on any ancestor are picked up. Called on every draw, never cached. */
  function token(el, name) {
    return getComputedStyle(el).getPropertyValue(name).trim();
  }

  /* Canvas font strings need a resolved family, not var(--font-brand). */
  function font(el, sizePx, weight) {
    return (weight || 400) + ' ' + sizePx + 'px ' + (token(el, '--font-brand') || 'Arial, sans-serif');
  }

  /* ---- Motion: ADS tokens drive chart animation -------------------- */
  /* Reads '700ms', '0.7s' and the kit's 'calc(700 * 1ms)': takes the
     first number, then the unit (ms, else s; no unit = ms). */
  function parseDuration(value, fallbackMs) {
    var s = String(value || ''), m = /-?\d*\.?\d+/.exec(s);
    if (!m) return fallbackMs;
    var n = parseFloat(m[0]);
    if (isNaN(n)) return fallbackMs;
    return /ms/.test(s) ? n : /\ds\b/.test(s) ? n * 1000 : n;
  }

  /* Turns a CSS cubic-bezier() token into a JS easing function.
     x(t) is monotonic for valid ADS easings, so bisection is safe. */
  function easingFromToken(value) {
    var m = /cubic-bezier\(([^)]+)\)/.exec(value || '');
    if (!m) return function (x) { return x; };
    var p = m[1].split(',').map(parseFloat);
    function bez(t, a, b) { var u = 1 - t; return 3 * u * u * t * a + 3 * u * t * t * b + t * t * t; }
    return function (x) {
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      var lo = 0, hi = 1, t = x;
      for (var i = 0; i < 24; i++) {
        var cx = bez(t, p[0], p[2]);
        if (Math.abs(cx - x) < 1e-5) break;
        if (cx < x) lo = t; else hi = t;
        t = (lo + hi) / 2;
      }
      return bez(t, p[1], p[3]);
    };
  }

  function reducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /* Chart motion. Two profiles (foundation §7):
     'entrance' (default) — first view, a large reveal: --duration-slow +
       --easing-slow, 60ms stagger per element.
     'update' — a filter or data change, a component state change:
       --duration-moderate + --easing-standard (decelerate), no stagger,
       so every mark settles together with the axis — never bouncy.
     Reduced motion → everything instant. */
  function motion(el, kind) {
    var off = reducedMotion(), update = kind === 'update';
    return {
      duration: off ? 0 : update ? parseDuration(token(el, '--duration-moderate'), 300)
                                 : parseDuration(token(el, '--duration-slow'), 700),
      stagger: off || update ? 0 : 60,
      ease: easingFromToken(token(el, update ? '--easing-standard' : '--easing-slow'))
    };
  }

  /* Runs frame(elapsedMs) every animation frame until `totalMs` has
     passed. Returns a cancel function so a new morph can interrupt. */
  function animate(totalMs, frame) {
    if (totalMs <= 0) { frame(Infinity); return function () {}; }
    var start = null, rafId = null;
    function tick(now) {
      if (start === null) start = now;
      var elapsed = now - start;
      frame(elapsed);
      if (elapsed < totalMs) rafId = requestAnimationFrame(tick);
    }
    rafId = requestAnimationFrame(tick);
    return function () { cancelAnimationFrame(rafId); };
  }

  /* Per-element progress (0–1) for staggered animation. */
  function progressAt(elapsed, index, m) {
    if (m.duration === 0) return 1;
    var t = (elapsed - index * m.stagger) / m.duration;
    return m.ease(Math.max(0, Math.min(1, t)));
  }

  /* ---- Canvas setup ------------------------------------------------ */
  /* Sizes the canvas for the device pixel ratio. Width is capped at the
     viewport so a canvas can never push the page wider on mobile. */
  function setupCanvas(plot, canvas, height) {
    var dpr = window.devicePixelRatio || 1;
    var viewport = document.documentElement.clientWidth || plot.clientWidth;
    var width = Math.floor(Math.min(plot.clientWidth, viewport));
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.height = height + 'px';
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    return { ctx: ctx, width: width, height: height };
  }

  /* Starts the chart only once layout has painted (width > 0). Handles
     scripts that run after the load event has already fired. */
  function whenReady(plot, start) {
    function attempt() {
      if (plot.clientWidth === 0) { setTimeout(attempt, 50); return; }
      start();
    }
    if (document.readyState === 'complete') attempt();
    else window.addEventListener('load', attempt);
  }

  /* Redraws (without animation) when the container resizes or the
     theme changes. Batched to one redraw per frame. Skipped while the
     chart has no width (hidden tab, collapsed panel, removed from the
     page) — it redraws when it becomes visible again. */
  function onRedraw(plot, redraw) {
    var queued = false;
    function queue() {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () { queued = false; if (plot.clientWidth > 0) redraw(); });
    }
    if (window.ResizeObserver) new ResizeObserver(queue).observe(plot);
    else window.addEventListener('resize', queue);
    new MutationObserver(queue).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
  }

  /* ---- Text -------------------------------------------------------- */
  /* Word-wraps `text` to `maxWidth`. Used for category labels so text is
     never cut off. A single word wider than maxWidth stays on its line —
     the caller must then switch orientation or widen the chart. */
  function wrapText(ctx, text, maxWidth) {
    var words = String(text).split(/\s+/), lines = [], line = '';
    words.forEach(function (word) {
      var test = line ? line + ' ' + word : word;
      if (ctx.measureText(test).width <= maxWidth || !line) line = test;
      else { lines.push(line); line = word; }
    });
    if (line) lines.push(line);
    return lines;
  }

  /* ---- Colour ------------------------------------------------------ */
  function luminance(hex) {
    var h = hex.replace('#', '');
    if (h.length === 3) h = h.replace(/./g, '$&$&');
    return [0, 2, 4].map(function (i) {
      var c = parseInt(h.substr(i, 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    }).reduce(function (sum, c, i) { return sum + c * [0.2126, 0.7152, 0.0722][i]; }, 0);
  }
  function contrast(a, b) {
    var la = luminance(a), lb = luminance(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  }
  /* APCA (WCAG 3 draft) perceptual lightness contrast, |Lc| 0–108.
     WCAG 2's ratio overrates dark text on mid-tones: black on #808080 is
     5.3:1 yet only Lc 37 — visibly weak. APCA catches that. */
  function apca(textHex, bgHex) {
    function y(hex) {
      var h = hex.replace('#', '');
      if (h.length === 3) h = h.replace(/./g, '$&$&');
      var c = [0, 2, 4].map(function (i) { return Math.pow(parseInt(h.substr(i, 2), 16) / 255, 2.4); });
      var v = 0.2126729 * c[0] + 0.7151522 * c[1] + 0.0721750 * c[2];
      return v < 0.022 ? v + Math.pow(0.022 - v, 1.414) : v;   // soft clamp near black
    }
    var yt = y(textHex), yb = y(bgHex);
    var s = yb > yt ? (Math.pow(yb, 0.56) - Math.pow(yt, 0.57)) * 1.14   // dark text on light
                    : (Math.pow(yb, 0.65) - Math.pow(yt, 0.62)) * 1.14;  // light text on dark
    if (Math.abs(s) < 0.1) return 0;
    return Math.abs((s > 0 ? s - 0.027 : s + 0.027) * 100);
  }

  /* How to draw text ON a data fill. A label must pass BOTH WCAG 2
     (≥ 4.5:1) and APCA (|Lc| ≥ 60). Tries black and white; when neither
     passes both on this fill (mid-tones like #808080, #FF50A0), the label
     sits on a solid chip in the surface colour instead.
     Returns { color, chip } — chip is null or the chip background colour. */
  function labelStyleFor(el, fillHex) {
    var candidates = [token(el, '--color-neutral-black'), token(el, '--color-neutral-white')]
      .filter(function (c) { return contrast(fillHex, c) >= 4.5 && apca(c, fillHex) >= 60; })
      .sort(function (a, b) { return apca(b, fillHex) - apca(a, fillHex); });
    if (candidates.length) return { color: candidates[0], chip: null };
    return { color: token(el, '--dv-insight-headline'), chip: token(el, '--dv-insight-bg-primary') };
  }

  /* ---- Tooltip ----------------------------------------------------- */
  /* The ADS tooltip component (tooltip §1), rendered for canvas data points.
     <ads-tooltip> anchors to a DOM element, and a canvas point isn't one, so
     the kit draws the same bubble: --tooltip-* tokens, plain text, instant
     show / hide, 12px above the cursor and centred (placement "top"), no
     caret (cursor-following — tooltip §1.6 no-caret), clamped 8px from the
     viewport edges. aria-hidden: the data table is the accessible
     equivalent. Built with textContent — never innerHTML. */
  function createTooltip() {
    var tip = document.createElement('div');
    tip.className = 'dv-tooltip';
    tip.setAttribute('aria-hidden', 'true');
    document.body.appendChild(tip);
    /* Fixed position: hide on scroll so it never floats away from its mark. */
    window.addEventListener('scroll', function () { tip.classList.remove('is-visible'); }, { passive: true });

    /* rows: [{ label, value }] → plain-text lines "Label: value" under the
       title (tooltip §1.7: no bold, no icons). A row's `color` is ignored. */
    function render(title, rows) {
      tip.textContent = '';
      [title].concat(rows.map(function (row) {
        return row.value === '' || row.value === undefined ? row.label : row.label + ': ' + row.value;
      })).forEach(function (text) {
        var line = document.createElement('div');
        line.textContent = text;
        tip.appendChild(line);
      });
    }

    /* Placement "top": 12px above (x, y), centred, clamped 8px from the
       viewport edges — the ADS tooltip doesn't flip (tooltip §1.5, §1.8). */
    function moveTo(x, y) {
      var w = tip.offsetWidth, h = tip.offsetHeight, gap = 12;
      var left = Math.max(8, Math.min(window.innerWidth - w - 8, x - w / 2));
      var top = Math.max(8, Math.min(window.innerHeight - h - 8, y - gap - h));
      tip.style.left = left + 'px';
      tip.style.top = top + 'px';
    }

    return {
      show: function (title, rows, x, y) { render(title, rows); tip.classList.add('is-visible'); moveTo(x, y); },
      move: moveTo,
      hide: function () { tip.classList.remove('is-visible'); }
    };
  }

  /* ---- Accessible equivalent -------------------------------------- */
  /* Fills the hidden table's <td> cells in place. Row structure ships in
     the markup; this never adds or removes rows. `cells` is an array of
     rows, each an array of strings ('' for a missing value). */
  function fillTable(table, cells, captionText) {
    if (captionText && table.caption && table.caption.textContent !== captionText) {
      table.caption.textContent = captionText;
    }
    var rows = table.tBodies[0].rows;
    cells.forEach(function (rowCells, r) {
      if (!rows[r]) return;
      var tds = rows[r].querySelectorAll('td');
      rowCells.forEach(function (text, c) {
        if (tds[c] && tds[c].textContent !== text) tds[c].textContent = text;
      });
    });
  }

  /* Updates the <output> live region only when the message changes. */
  function announce(output, message) {
    if (output && output.textContent !== message) output.textContent = message;
  }

  /* Builds the HTML legend (swatch + label). Swatches use live var()
     strings so they follow theme changes without a rebuild. */
  function renderLegend(list, items, swatchClass) {
    list.textContent = '';
    items.forEach(function (item) {
      var li = document.createElement('li');
      var sw = document.createElement('span');
      sw.className = 'dv-legend-swatch' + (swatchClass ? ' ' + swatchClass : '');
      sw.setAttribute('aria-hidden', 'true');
      sw.style.background = 'var(' + item.colorToken + ')';
      li.appendChild(sw);
      li.appendChild(document.createTextNode(item.name));
      list.appendChild(li);
    });
  }

  /* Keyboard reading: arrows / Home / End move through data points,
     Escape hides. onFocusIndex(i) shows the tooltip and announces. */
  function keyboardNav(plot, count, onFocusIndex, onLeave) {
    var index = -1;
    plot.addEventListener('keydown', function (e) {
      var n = count();
      if (!n) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') index = (index + 1) % n;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') index = index <= 0 ? n - 1 : index - 1;
      else if (e.key === 'Home') index = 0;
      else if (e.key === 'End') index = n - 1;
      else if (e.key === 'Escape') { index = -1; onLeave(); return; }
      else return;
      e.preventDefault();
      onFocusIndex(index);
    });
    plot.addEventListener('blur', function () { index = -1; onLeave(); });
  }

  /* "Nice" axis maximum and step so ticks land on round numbers. */
  function niceScale(maxValue, tickCount) {
    var max = maxValue > 0 ? maxValue : 1;
    var raw = max / tickCount;
    var mag = Math.pow(10, Math.floor(Math.log10(raw)));
    var norm = raw / mag;
    var step = (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10) * mag;
    return { max: Math.ceil(max / step) * step, step: step };
  }

  return {
    token: token, font: font, motion: motion, animate: animate, progressAt: progressAt,
    setupCanvas: setupCanvas, whenReady: whenReady, onRedraw: onRedraw, wrapText: wrapText,
    contrast: contrast, apca: apca, labelStyleFor: labelStyleFor, createTooltip: createTooltip,
    fillTable: fillTable, announce: announce, renderLegend: renderLegend,
    keyboardNav: keyboardNav, niceScale: niceScale
  };
})();
```

### 0.6 Light and dark mode

Every chart must work in both modes. The other team's dark-only rules (`#000` background always, white text always) do **not** apply here.

- **Never hardcode a hex value in chart code.** Read every colour with `ADSChart.token(figure, '--dv-…')` inside the draw function, so each redraw picks up the current theme.
- **DOM parts use live `var()` strings.** Legend swatches set `background: var(--dv-…)`, and the tooltip uses `--tooltip-*` tokens, so both flip without a rebuild.
- **Redraw on theme change.** `ADSChart.onRedraw()` watches `data-theme` on `<html>` and redraws without animation.
- **Chart background is transparent.** The chart sits on the page or card surface. Never paint a background fill on the canvas.
- **Labels on fills** pick their colour per fill with `labelStyleFor()` (§0.13). Never hardcode white or black label text.
- **Test both modes** before shipping — several tokens invert between modes (§5, §7.3).

### 0.7 Motion — charts animate by default

Charts animate on first view and when their data changes. Timing comes from ADS motion tokens (`foundation` §7):

| Setting | Value |
|---|---|
| Entrance duration | `--duration-slow` (700ms) per element — first view only |
| Entrance easing | `--easing-slow` |
| Entrance stagger | 60ms × element index (bars, columns, stems, tiles) |
| Data change (filters) | `--duration-moderate` (300ms) + `--easing-standard`, **no stagger** — a component state change (`foundation` §7). Morph from the **current** state to the new one. Never reset to zero between selections |
| What animates | The **drawn** geometry — bar heights as a share of the plot, slice angles, tile rectangles, line opacity — on the same clock as the axis. Never animate raw values against a moving axis: marks overshoot ("bounce") when the axis rescales |
| Resize / theme change | Redraw instantly — no animation |
| `prefers-reduced-motion: reduce` | Duration and stagger are 0 — the chart draws in its final state |
| Labels drawn on the canvas | Fade in after 70% of progress. The reference code uses other points where labels wait for marks to settle: radar axis names after 50%, sunburst labels after 75% (centre after 60%), packed-circle group labels after 65% and child labels after 80% |

`ADSChart.motion(el)` returns the entrance profile; `ADSChart.motion(el, 'update')` the update profile. Entrance per chart type:

| Chart | Entrance |
|---|---|
| Bar, stacked bar, lollipop, waffle, Marimekko | Grow from the baseline, staggered per column |
| Line | Reveal left → right (clip width animates) |
| Pie, donut, sunburst | Sweep clockwise from 12 o'clock |
| Treemap, heatmap | Tiles grow from their centre; on data change, treemap tiles move and resize to the new layout (the heatmap reference code has no update) |
| Scatter, bubble, packed circles, radar | Scale out from 0 (radar from the centre) |
| Dumbbell | Connector extends from the earlier dot to the later one |
| Sankey | Flows grow left → right from their source nodes |

### 0.8 Interaction — tooltip only

- **Hover shows the tooltip. Nothing else changes.** Never change the fill, opacity, brightness or outline of the hovered mark or its siblings. No dimming, no highlight band.
- `mouseleave` hides the tooltip and does nothing else.
- **The tooltip is the ADS `tooltip` component** (`components/tooltip/SKILL.md`): `--tooltip-*` tokens, square corners, `--shadow-md`, 12px / 16px, max-width 240px, instant show and hide with no transition. It follows the cursor 12px above it, centred (placement `top`), with no caret (cursor-following, tooltip §1.6) and clamps 8px from the viewport edges. `createTooltip()` renders that bubble for canvas points, because `<ads-tooltip>` anchors to DOM elements and a canvas point isn't one.
- **Content is plain text** (tooltip §1.7): the first line is the item name (category, slice, tile); each following line is "Series: value". No bold, no swatches, no icons — the legend names the colours.
- **Hit areas are generous:** the whole category slot for bars, the whole stack for stacked bars, the nearest x position for lines, the whole tile or slice.
- **Value labels on marks are hidden by default.** The tooltip is the value reveal. Draw values on marks only when explicitly requested.
- **Keyboard:** the plot is focusable (`tabindex="0"`). Arrow keys / Home / End step through data points, showing the tooltip at the mark and announcing the values in the `<output>`. Escape and blur hide it.
- **Line charts only:** the hovered x position also shows a dashed cursor rule and active dots (§14). These mark the position; they don't restyle the lines.
- **Data change:** hide any open tooltip before morphing, so it never shows old values.

### 0.9 Accessibility — the data table is the accessible equivalent

Canvas has no accessible content of its own. Each chart ships a hidden data table, which screen readers read as a real table.

1. **Figure name:** the `<figcaption>`. **Takeaway:** a visually-hidden `<p>`, linked from the plot with `aria-describedby`.
2. **Canvas:** `aria-hidden="true"`. The tooltip is `aria-hidden="true"` too.
3. **Table structure ships in the markup:** `<caption>`, a `<thead>` row of `<th scope="col">`, one `<tr>` per data row starting with `<th scope="row">`, and empty `<td>` cells. JS fills cell text in place with `fillTable()`. It never adds or removes rows, and never uses `innerHTML`.
4. **Caption** names the chart, every active filter, and the unit: `Pipeline by quarter, Region: North America, USD thousands`.
5. **Row order is fixed** and follows the source, even if the chart re-sorts its bars.
6. **Missing values are empty cells.** This includes values a dataset stores as 0 to mean "missing".
7. **Wrap the table in the visually-hidden `<div>`.** Never put the class on the `<table>` itself (§0.11).
8. **Live region:** an `<output role="status" aria-live="polite" aria-atomic="true">`. Use `<output>`, not `<div>` — it keeps its status role even if attributes are stripped. Ship default text in the markup. Update it only when the message changes.
9. **Structure before attributes:** prefer elements that carry meaning on their own (`<output>`, `<th scope>`, an `<ads-select>` with its visible `label` — `select` skill), then add ARIA on top.
10. **Colour is never the only cue.** A legend label, the tooltip and the table always name each series.
11. **Focus ring** on the plot: `2px solid var(--color-brand-300)`, `outline-offset: 2px` (`accessibility` §5).

### 0.10 Text — never cut off

Every piece of text must be fully visible at every viewport: tick labels, category labels, axis titles, legend text, slice labels, tooltips.

- **Measure, then pad.** Compute padding from `ctx.measureText()` of the real labels (widest tick for the left pad, wrapped category lines for the bottom pad). Never use a fixed pad that a long label can overflow.
- **Order of fixes when a label doesn't fit:** (1) wrap it with `wrapText()`; (2) step the font down — never below the minimum for that text (12px axis labels, 14px everything else); (3) switch a vertical bar chart to horizontal; (4) shrink the plot area. A smaller chart with all text visible is always right. A full-size chart with clipped text is always wrong.
- **Never truncate with an ellipsis and never rotate labels.** Truncation hides text; rotated labels are hard to read.
- **Labels inside a mark** (segment, tile, slice) are clipped to that mark with `ctx.save(); ctx.rect(...); ctx.clip()`. If the text doesn't fit, omit it from the mark — the tooltip and table still carry it.
- **Check the extremes.** After computing geometry, confirm the furthest label coordinate is inside the canvas before drawing.
- **Labels never overlap other marks or labels.** A label that sits outside its own mark (group labels, axis labels, outside slice labels) must not land on a neighbouring mark. Treat the label as part of its mark's footprint when laying out (§18.11), or move it — never let the canvas paint one over the other.
- **Sizes** follow `accessibility` §3: **12px is allowed only for axis labels — value ticks and category labels on an axis (bar, line, heatmap, lollipop and dumbbell rows, Marimekko column headers) — and tooltips.** Every other piece of chart text is **14px minimum**: labels inside marks (treemap, Marimekko, sunburst, packed circles, segment and cell labels), Sankey node labels, radar axis names, group labels, axis titles, centre summaries, point and quadrant labels. Legend 14px; title 24px / 600. Never 10–11px, even where a source chart uses it. Smaller marks drop their label rather than shrink it — the tooltip and table still carry it.
- **Sentence case** for every title, label, legend item and axis title. Never `text-transform: uppercase`.

### 0.11 Mobile overflow safeguards

A chart must never force its container wider than the space it is given.

- **Wrapper:** `min-width: 0; max-width: 100%` (`.dv-chart`).
- **Plot:** `min-width: 0; overflow: hidden` (`.dv-plot`).
- **Canvas:** `width: 100%; max-width: 100%`. Its pixel size is width × device pixel ratio (3× on many phones). Without these limits it can widen a container that sizes to its content.
- **Measured width** is capped at the viewport — `setupCanvas()` does this.
- **Hidden tables** go inside a visually-hidden `<div>`. A table ignores `width: 1px`, grows to the width of its one-line text and widens the page (seen at ~850px on a 390px phone).
- **Verify:** at a 390px viewport, `document.documentElement.scrollWidth` must equal the viewport width.
- Include a mobile breakpoint (`max-width: 600px`) when the chart's layout changes on small screens.

### 0.12 Data handling

| Rule | Detail |
|---|---|
| **Missing data shows blank** | No mark, no label, no "N/A" on the chart. The tooltip says "No data". The table cell is empty |
| **Percentages** | Whole numbers unless decimals are explicitly requested — `22%`, not `22.2%`. Applies to labels, tooltips, legends, ticks and tables |
| **Totals that don't sum to 100%** | When rounding makes a 100% composition 99% or 101%, scale the geometry to fill the full bar or circle, but show the original values in tooltips and tables |
| **Derived values** | Where a source shows a thin unlabelled segment, derive it as 100 minus the labelled segments in that bar. Clamp at 0. Record which values were derived in the delivery notes |
| **First view is populated** | A filtered chart never opens empty or at all-zero. It renders the default selection's real data |
| **Shared baseline** | Bars and stems start at zero. Never truncate or offset the value axis |
| **Proportional marks** | Mark size is proportional to value. Never distort the scale |

### 0.13 Colour on data marks

- **Single metric = one colour.** A chart with one series uses `--dv-color-primary` / `--dv-bar-primary` for every mark. Never vary colour per bar.
- **Multi-series:** the categorical palette in order (§5). Pink is part of the ADS palette and may be used. Shape-carrying marks skip the stops that fail 3:1 (below, and §5).
- **Ordinal scales** (low → high, e.g. "No impact → Very high impact"): one sequential ramp (§3 or §4), light → dark. Never mix Palette A and B in one scale.
- **Solid fills only** — no tints, gradients or opacity-reduced fills on data marks. Transparency is allowed only where a chart spec says so: radar area fills (§18.9), Sankey flows (§18.8), and packed-circle parent containers (§18.11).
- **Every filled mark has a 1px edge** so it stays visible whatever its fill: `--dv-bar-border` around bars, dots and bubbles; `--global-background-base-primary` between touching segments (stacked bars, tiles, cells, sunburst arcs); `--dv-pie-border` between pie and donut slices (§7.3). A group of touching segments gets one `--dv-bar-border` stroke around its outer edge — the outside of a stack, the outer circle of a pie or sunburst (and the hole's edge in a donut or sunburst).
- **Marks that carry the shape reach 3:1 against the surface in both modes** (WCAG 1.4.11 non-text contrast) — lines, radar outlines, Sankey nodes (their flows inherit the colour), dots without a fill edge. Light stops fail on white and dark stops fail on black, and no opacity can rescue a fill that is already faint. Tokens that pass in light **and** dark:

  | Passes 3:1 on white and black | Fails in at least one mode |
  |---|---|
  | `--dv-cat-1`, `--dv-cat-3`, `--dv-cat-5`, `--dv-cat-6`, `--dv-seq-a-300`, `--dv-seq-b-300`, `--dv-seq-b-400`, `--dv-color-inactive-alt`, `--dv-color-primary`, `--dv-line-*` | `--dv-cat-2` (2.8:1 dark), `--dv-cat-4` (2.1 light / 1.5 dark), `--dv-cat-7` (1.6:1 light), `--dv-seq-a-100/200` on white, `--dv-seq-a-400/500` on black |

  Filled shapes with a 1px edge (bars, tiles, cells) are exempt — the edge carries the boundary.
- **Labels on fills:** style every label drawn on a fill with `ADSChart.labelStyleFor()`. A label must pass **both** WCAG 2 (≥ 4.5:1) and APCA (|Lc| ≥ 60, the perceptual check from the WCAG 3 draft). It tries `--color-neutral-black` (black) and `--color-neutral-white` (white). On mid-tone fills where neither passes both — `#808080` (black 5.3:1 but only Lc 37; white Lc 72 but 3.9:1) and `#FF50A0` — the label sits on a solid chip: `--dv-insight-bg-primary` background, `--dv-insight-headline` text, 4px horizontal / 2px vertical padding, square corners. Never pick label colour by eye or by theme.
  - **Why both checks:** WCAG 2's ratio overrates dark text on mid-tones, so black on mid-grey "passes" yet reads poorly. APCA alone would accept white on mid-grey, which fails the WCAG 2.2 AA conformance target. Requiring both rules out every weak pairing.
- **Adjacent segments** (stacked bars, pie/donut, treemap, Marimekko): for **unordered** categories, never place two fills from the same brightness band next to each other — alternate light and dark. An **ordinal** ramp keeps its light → dark order even where neighbours are close; the 1px separator keeps them apart, and the legend and table carry the order. Pairs that pass 3:1 against each other:

| Fill | Distinct neighbours (≥ 3:1) | Avoid next to it (< 3:1) |
|---|---|---|
| `#460073` Brand/500 | `#C2A3FF`, `#E6DCFF`, `#FF50A0`, `#808080`, `#CFCFCF`, `#F1F1EF`, white | `#7500C0`, `#A100FF`, `#555555`, `#333333`, black |
| `#7500C0` Brand/400 | `#C2A3FF`, `#E6DCFF`, `#CFCFCF`, `#F1F1EF`, white | `#460073`, `#A100FF`, `#FF50A0`, `#808080`, `#555555`, black |
| `#A100FF` Brand/300 | `#E6DCFF`, `#CFCFCF`, `#F1F1EF`, white, black | `#460073`, `#7500C0`, `#C2A3FF`, `#FF50A0`, all mid/dark greys |
| `#C2A3FF` Brand/200 | `#460073`, `#7500C0`, `#555555`, `#333333`, black | `#A100FF`, `#E6DCFF`, `#FF50A0`, light greys, white |
| `#E6DCFF` Brand/100 | `#460073`, `#7500C0`, `#A100FF`, `#555555`, `#333333`, `#808080`, black | `#C2A3FF`, `#FF50A0`, light greys, white |
| `#FF50A0` Pink | `#460073`, `#333333`, white, black | All other purples and greys |
| `#808080` Grey | `#460073`, `#E6DCFF`, `#333333`, `#F1F1EF`, white, black | All other purples, `#555555`, `#CFCFCF` |

If the palette runs out of distinct neighbours, the 1px `--global-background-base-primary` keeps segments apart. A mid grey (`#808080`) is a good spacer between two purples.

### 0.14 Filtered charts (tabs and selects)

When a chart can be filtered (by region, industry, period):

- **Controls are ADS components.** Use `select` for a dropdown and `tabs` to choose between filter dimensions. Load those skills; don't style a native control by hand. Filters sit top-left, above the chart.
- **Every label names the chart** in visually-hidden text when more than one chart can sit on a page: "Select a region for the pipeline chart".
- **One dimension filters at a time** when tabs pick the dimension. The inactive one reads as its "all" value. Each tab remembers its own selection.
- **Default** is the "all" option (Total / All regions), listed first. Other options follow the source order.
- **On change:** call the chart's `update()` → the tooltip hides, the table and caption update in place, the `<output>` announces "Showing results for Region: North America.", and marks morph from their current state.
- **Track UI state in JS variables**, never by reading ARIA attributes back.
- **Animate every change.** Marks move from their current state to the new one with the update profile (`--duration-moderate` + `--easing-standard`, no stagger, §0.7) — bars and segments morph, slices re-sweep, tiles move and resize, lines fade and the value axis rescales smoothly. Never reset to zero, never jump. Reduced motion → instant.
- **The axis animates with the marks.** When a filter changes the value range, the axis maximum interpolates too, so the marks don't jump to the new scale before morphing.

### 0.15 Filter chips — interactive charts

Chips are the most direct filter for a chart: every option is visible and one click changes the view. Use the ADS `chip` component (`components/chip/SKILL.md`) — square corners, sentence case, 1–3 word labels. Load that skill alongside this one. **Chart filters deliberately differ from `chip` §1.5** (which uses Brand for interactive filters): unselected chips use the neutral variant, selected chips turn light purple — grey reads as "available", purple as "on". This is a datavis decision; `chip` itself is unchanged.

| Need | Pattern | Semantics |
|---|---|---|
| Pick **one** view (region, year, metric) | Single-select chips | `role="radiogroup"` on the group, `role="radio"` + `aria-checked` on each chip, roving `tabindex` (only the selected chip is a Tab stop), arrow keys move **and** select, Home / End |
| Show / hide **several** things (series) | Multi-select chips | `role="group"` on the group, `role="checkbox"` + `aria-checked` on each chip, every chip a Tab stop, Space / Enter toggles. At least one stays on — unchecking the last is refused and announced |

> **Gap flagged:** `chip` §1.11 covers toggle chips and multi-select filter chips, but not single-select. The single-select pattern above is the standard WAI-ARIA radio group, applied to chips. Add it to `chip` when that skill is next revised.

- **Placement:** chips sit top-left, directly under the chart title and above the legend (§0.14).
- **Group label names the chart:** `aria-label="Filter the pipeline chart by region"`.
- **Selected state is never colour alone** (WCAG 1.4.1): a selected chip gets the selected background, a 2px border (1px border + 1px inset) **and** a 16px checkmark icon.
- **Unselected chips use the neutral variant; selected chips turn light purple.** Grey reads as "available", purple as "on" — the colour change backs up the border and checkmark.
- **Chip tokens** (`chip` §1.10, §1.12):

  | State | Token | Light | Dark |
  |---|---|---|---|
  | Unselected fill | `--chips-background-neutral-rested` | neutral-100 `#F1F1EF` | neutral-500 `#202020` |
  | Unselected border | `--chips-border-neutral-rested` | neutral-200 `#CFCFCF` | neutral-300 `#808080` |
  | Unselected hover border | `--chips-border-neutral-hover` | neutral-300 `#808080` | neutral-200 `#CFCFCF` |
  | Unselected text | `--chips-text-neutral` | black | white |
  | Selected fill | `--chips-background-brand-selected` | brand-100 `#E6DCFF` (light purple) | brand-500 `#460073` |
  | Selected border (2px) | `--chips-border-brand-selected` | brand-300 `#A100FF` | brand-300 `#A100FF` |
  | Selected text | `--chips-text-brand` | black | white |

  Values are the kit's (`spec-tokens.css`), which wins if they differ. Labels stay ≥ 13:1 in every state. In dark mode a light-purple fill would glare on black, so the selected fill is the dark brand-500 with the brand-300 border.
- **Each chip is a real `<button type="button">`** — native focus, Space and Enter. Focus ring: the standard ADS **Focus Block** (`accessibility`) — a box-shadow with a 2px white inner ring and a 4px `--color-brand-300` outer ring, on `:focus-visible` only. `outline: none` is safe only because the box-shadow replaces it. On a selected chip the ring is added after the inset border shadow so both show.
- **Touch targets:** 32px chips (size `sm`) on desktop; 44px minimum below 720px (`chip` §1.13).
- **On change:** call the chart's `update()` (or `setVisible()` for series) with an announcement — "Showing results for Region: Europe." The `<output>` speaks it, the table and caption update in place, the marks animate.
- **Default:** the first view's chip is selected and the chart renders it populated (§0.12).
- **Chip containers ship empty** in the HTML; `createFilterChips()` builds the chips once.

**Chip CSS** (paste once per page, with the shell CSS):

```css
/* Filter chips — ADS Chip (chip §1), size sm, square corners.
   Unselected = neutral variant (light grey). Selected = light purple + 2px border + checkmark. */
.dv-filters { display: flex; flex-wrap: wrap; gap: var(--space-2); margin: 0 0 var(--space-4); }
.dv-chip {
  display: inline-flex; align-items: center; gap: var(--space-1);
  min-height: 32px; padding: 4px 8px;
  font: 400 14px/20px var(--font-brand); letter-spacing: 0;
  color: var(--chips-text-neutral);
  background: var(--chips-background-neutral-rested);
  border: 1px solid var(--chips-border-neutral-rested); border-radius: 0;
  cursor: pointer;
  /* colour fades with the fill, so a theme switch never flashes white text on a light fill */
  transition: background-color var(--duration-fast) var(--easing-standard),
              color var(--duration-fast) var(--easing-standard),
              border-color var(--duration-fast) var(--easing-standard),
              box-shadow var(--duration-fast) var(--easing-standard);
}
.dv-chip:hover { border-color: var(--chips-border-neutral-hover); }
/* Selected: light purple fill + 2px border (1px border + 1px inset) + checkmark — never colour alone */
.dv-chip[aria-checked="true"] {
  color: var(--chips-text-brand);
  background: var(--chips-background-brand-selected);
  border-color: var(--chips-border-brand-selected);
  box-shadow: inset 0 0 0 1px var(--chips-border-brand-selected);
}
/* Focus Block (accessibility): 2px white inner + 4px brand-300 outer; the box-shadow replaces the outline */
.dv-chip:focus-visible { outline: none; box-shadow: 0 0 0 2px var(--color-white), 0 0 0 4px var(--color-brand-300); }
.dv-chip[aria-checked="true"]:focus-visible {
  box-shadow: inset 0 0 0 1px var(--chips-border-brand-selected), 0 0 0 2px var(--color-white), 0 0 0 4px var(--color-brand-300);
}
.dv-chip-check { width: 16px; height: 16px; flex-shrink: 0; display: none; }
.dv-chip[aria-checked="true"] .dv-chip-check { display: block; }
@media (max-width: 719px) { .dv-chip { min-height: 44px; padding: 4px 12px; } }   /* 44px touch target */
```

**Reference implementation — `createFilterChips`:**

```js
/* =====================================================================
   FILTER CHIPS — ADS Chip, selectable (chip §1.8, §1.11; datavis §0.15)
   mode 'single' → radio group: one choice, arrows move and select
   mode 'multi'  → checkbox group: each chip toggles, one always stays on
   ===================================================================== */
function createFilterChips(container, config) {
  'use strict';
  var single = config.mode === 'single';
  var selected = config.selected.slice();            // UI state lives here, never read back from ARIA
  var SVG = 'http://www.w3.org/2000/svg';

  container.textContent = '';
  container.classList.add('dv-filters');
  container.setAttribute('role', single ? 'radiogroup' : 'group');
  container.setAttribute('aria-label', config.label);

  var chips = config.options.map(function (option) {
    var chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'dv-chip';
    chip.setAttribute('role', single ? 'radio' : 'checkbox');
    chip.dataset.value = option.value;
    /* 16px checkmark — shown only when selected, so state is never colour alone */
    var check = document.createElementNS(SVG, 'svg');
    check.setAttribute('class', 'dv-chip-check');
    check.setAttribute('viewBox', '0 0 16 16');
    check.setAttribute('aria-hidden', 'true');
    check.setAttribute('focusable', 'false');
    var path = document.createElementNS(SVG, 'path');
    path.setAttribute('d', 'M3 8.5l3.2 3L13 4.5');
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', 'currentColor');
    path.setAttribute('stroke-width', '2');
    check.appendChild(path);
    chip.appendChild(check);
    chip.appendChild(document.createTextNode(option.label));
    container.appendChild(chip);
    return chip;
  });

  function sync() {
    chips.forEach(function (chip) {
      var on = selected.indexOf(chip.dataset.value) >= 0;
      chip.setAttribute('aria-checked', on ? 'true' : 'false');
      if (single) chip.tabIndex = on ? 0 : -1;       // roving tabindex: one Tab stop
    });
  }

  function choose(value) {
    if (single) {
      if (selected[0] === value) return;
      selected = [value];
    } else {
      var at = selected.indexOf(value);
      if (at >= 0) {
        if (selected.length === 1) {                 // never leave the chart empty
          if (config.status) config.status.textContent = 'At least one option must stay selected.';
          return;
        }
        selected.splice(at, 1);
      } else {
        selected.push(value);
      }
      /* keep the options' order, whatever order they were clicked in */
      selected = config.options.map(function (o) { return o.value; })
        .filter(function (v) { return selected.indexOf(v) >= 0; });
    }
    sync();
    config.onChange(selected.slice());
  }

  chips.forEach(function (chip, i) {
    chip.addEventListener('click', function () { choose(chip.dataset.value); });
    if (!single) return;
    /* Radio pattern: arrows / Home / End move focus AND select */
    chip.addEventListener('keydown', function (e) {
      var next = null, n = chips.length;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % n;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i - 1 + n) % n;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = n - 1;
      if (next === null) return;
      e.preventDefault();
      chips[next].focus();
      choose(chips[next].dataset.value);
    });
  });

  sync();
  return { selected: function () { return selected.slice(); } };
}
```

**Wiring a chart:**

```js
var pipeline = renderBarChart(document.getElementById('pipeline'), { data: dataFor('all'), /* … */ });
createFilterChips(document.getElementById('pipeline-filters'), {
  mode: 'single',
  label: 'Filter the pipeline chart by region',
  options: [{ value: 'all', label: 'All regions' }, { value: 'eu', label: 'Europe' }],
  selected: ['all'],
  onChange: function (values) {
    pipeline.update(dataFor(values[0]), 'Showing results for Region: ' + regionName(values[0]) + '.');
  }
});
```

Charts with animated updates today: bar (`update`, §12.9), line (`setVisible`, §14.5), pie / donut (`update`, §17.6), treemap (`update`, §18.4). Other charts follow the same pattern when they need filters: keep the drawn state, hide the tooltip, refresh the table and caption, announce, and animate from the drawn state to the new one.

### 0.16 Panel layout — use the space

When charts sit side by side in a grid, panels in a row stretch to the same height. A chart that is shorter than its neighbour leaves an empty band under it.

- **Fill the panel.** Size the chart to the space it has: `height` for the heatmap (rows stretch), `size` for the waffle and radar, `height` for bar, line, scatter and packed circles. Check that every panel in a row ends within a few pixels of its insight text.
- **Don't fake it.** If a chart is limited by width (radar side labels, a square waffle in a narrow panel), leave the space — never pad empty space inside the chart.
- **Never waste space with fixed padding.** Measure label sizes and pad from them (radar §18.9, bar §12.9), so the drawing gets the room.
- **Matching a neighbour that has extra controls.** The renderers take a fixed pixel
  `height`. When one panel in a row has something the other doesn't — a filter
  `<ads-select>`, a longer legend — give the plainer chart that extra height, measured
  in the page before rendering, and only while the panels share a row:

  ```js
  /* Line chart beside a bar chart that has a filter above its plot */
  var BASE = 280;
  function heightBesideFilter(panelA, panelB, filter) {
    if (panelA.offsetTop !== panelB.offsetTop) return BASE;   // stacked: no neighbour
    return BASE + filter.offsetHeight + parseFloat(getComputedStyle(filter).marginBottom);
  }
  ```

  Check the result: every panel in the row should end within a few pixels of its
  insight. If legends differ in height too, add that difference the same way. The
  heatmap is the exception — its `height` stretches the rows to fill (§18.3).

### 0.17 Review log — observations turned into rules

Every chart issue found in review becomes a rule here, so it isn't repeated. Add a row whenever a review finds something new.

| # | Observation | Root cause | Rule now | Where |
|---|---|---|---|---|
| 1 | Treemap tile text unreadable on the grey Storage tile | Dark label was off-black `#202020`: 4.1:1 on `#808080` | Label pair is pure black / white — always ≥ 4.58:1 | §7.4, `labelStyleFor()` |
| 2 | Still unreadable after the fix (black on grey is 5.3:1) | WCAG 2's ratio overrates dark text on mid-tones (APCA Lc 37) | Labels on fills must pass WCAG 2 **and** APCA Lc 60; otherwise a surface chip | §0.13, §0.5 |
| 3 | Heatmap, waffle and radar left empty bands in their panels | Fixed sizes and fixed padding | Fill the panel; pad from measured labels | §0.16, §18.3, §18.6, §18.9 |
| 4 | Sankey flows from a light node almost invisible | Node colour 2.1:1 on white, then 32% opacity | Shape-carrying marks reach 3:1 on both surfaces | §0.13, §18.8 |
| 5 | "Operations" group label sat on the Technology bubble | Packing kept circles apart but ignored labels | Labels never overlap other marks; labels are part of the footprint | §0.10, §18.11 |
| 6 | Sunburst parent names missing; centre text tight | Ring too thin, fit check too strict, fixed centre font | Fit labels along their real direction; centre text steps down to fit | §18.10 |
| 7 | Insight said "grew every month" when one month dipped | Takeaway written from memory, not the data | Every insight is checked against the data before shipping | §15.1 |
| 8 | Charts errored when redrawn while hidden | Redraw at zero width | `onRedraw()` skips while the chart has no width | §0.5 |
| 9 | Bars jumped when a filter changed the value range | Axis switched to the new scale before the bars morphed | The axis maximum animates with the marks | §0.14, §12.9 |
| 10 | Bar chart looked bouncy when switching filter chips | Bar values were staggered while the axis wasn't, so bars overshot as the axis rescaled; the slow ease-in-out entrance curve was reused for updates | Animate drawn geometry on one clock with the axis; updates use `--duration-moderate` + `--easing-standard`, no stagger | §0.7, §0.5, §12.9 |
| 11 | Library review found the chart tooltip, text sizes and KPI trend label out of line with other skills | Chart tooltip had its own look; in-mark labels used 12px; trend label was a CSS hover-only tooltip | Chart tooltip = the ADS tooltip component; 12px only for axis labels and tooltips, 14px for all other chart text; trend label uses `<ads-tooltip>` (hover + focus) with a touch fallback | §0.4, §0.8, §0.10, §8.1 |
| 12 | Line chart month labels ran together at 375px ("AprMay") | `renderLineChart` drew every x label with no fit check | Draw every nth x label when they would touch; tooltip and table keep all | §14.5, §14.7 |
| 13 | Donut showed an empty hole | §17.2 promised a centre label the reference code couldn't draw | `renderPieChart` takes `centre: { label, value }`, fitted to the hole | §17.5, §17.6 |
| 14 | Donut had pink slices the skill didn't list | §7.3 table was older than the kit's `--dv-pie-*` values | Table matches the kit; neighbour clash logged for design review | §7.3 |
| 15 | Each build invented its own trend chip | §8.1 set the chip's tooltip but not its look | Chip look and element specified | §8.1 |
| 16 | Line panel ended 68px short of the bar panel beside it | The bar panel's filter adds height the line panel doesn't have | Measure the neighbour's extra controls and add them to `height` | §0.16 |
| 17 | Bar chart labels ran together at 375px ("TechnologyOperations") | Single words can't wrap, and `renderBarChart` had no horizontal layout although §12.4 listed one | `orientation: 'auto'` switches to horizontal bars when a label word doesn't fit its column | §12.4, §12.9 |
| 18 | Stacked bar labels ran together at 375px | §12.13 described a horizontal layout the code didn't have | `renderStackedBarChart` takes `orientation: 'auto'` and switches to horizontal rows, labels above bars | §12.13 |
| 19 | Heatmap month labels ran together with 12 columns on a phone | Column labels wrapped but a single word can't | Every nth column label is drawn when words don't fit; labels kept inside the canvas | §18.3 |
| 20 | Marimekko headers spilled onto neighbouring columns | Narrow columns can't fit one word, and headers weren't checked | A header that doesn't fit its column is left out (tooltip and table keep it) | §18.7 |
| 21 | Owner review (Dec 2026): two insight specs disagreed (16px vs 14px text, sparkle-only vs typed icons); the KPI comparison hid in a tooltip; legend swatches were round | §12.8 and §15 grew apart; tooltip-first trend rule; dots copied from the source chart standard | One insight spec, `.dv-insight-item`; comparison is visible text under the trend chip; legend swatches are square | §15, §8.1, §8.2, §13.2 |

---

## 1. Token Architecture

The data-vis tokens are a **separate CSS layer** from the ADS foundation. They are declared in **`spec-tokens.css`** (in the kit — see `design` §2b), after the foundation token layers, with dark overrides under `[data-theme="dark"]`. The tables in this skill mirror that file; if they ever differ, the file wins.

**Naming convention**:
```
--dv-{group}-{role}-{modifier}
```

| Segment | Examples |
|---|---|
| `group` | `color`, `seq-a`, `seq-b`, `cat`, `status`, `bar`, `line`, `pie`, `axis`, `insight`, `legend`, `tooltip` |
| `role` | `primary`, `inactive`, `bg`, `text`, `border`, `icon`, `headline` |
| `modifier` | `alt`, `success`, `warning`, `critical`, `corner` |

**Reading tokens in chart code:** canvas needs concrete colour strings. Resolve with `ADSChart.token(figureEl, '--dv-…')` inside the draw function — never at module level, never cached across draws.

---

## 2. Semantic Colour Roles

These are the top-level "role" tokens — use these before reaching for palette-specific stops.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--dv-color-primary` | `#7500C0` | `#A100FF` | Default active series / single-metric marks |
| `--dv-color-inactive` | `#CFCFCF` | `#555555` | Gridlines, cursor rule, empty waffle cells, residual categories |
| `--dv-color-inactive-alt` | `#808080` | `#808080` | Secondary inactive |

> Light uses **Brand/400** as primary; dark promotes to **Brand/300** for legibility on dark backgrounds.

---

## 3. Sequential Palette A — Brand Purple Ramp

Use for ordinal scales and single-metric depth (heatmaps, choropleths, stacked impact scales, treemap zones).

| Token | Light | Dark | Alias |
|---|---|---|---|
| `--dv-seq-a-100` | `#E6DCFF` | `#E6DCFF` | Brand/100 |
| `--dv-seq-a-200` | `#C2A3FF` | `#C2A3FF` | Brand/200 |
| `--dv-seq-a-300` | `#A100FF` | `#A100FF` | Brand/300 |
| `--dv-seq-a-400` | `#7500C0` | `#7500C0` | Brand/400 |
| `--dv-seq-a-500` | `#460073` | `#460073` | Brand/500 |
| `--dv-seq-a-600` | `#000000` | `#FFFFFF` | Black → White (endpoint flips in dark) |

---

## 4. Sequential Palette B — Brand Pink Ramp

Use for secondary sequential scales or diverging charts paired with Palette A.

| Token | Light & Dark | Notes |
|---|---|---|
| `--dv-seq-b-100` | `#FFA9D0` | Lightest pink tint |
| `--dv-seq-b-200` | `#FF50A0` | Brand Secondary / Pink |
| `--dv-seq-b-300` | `#DF2893` | |
| `--dv-seq-b-400` | `#C00086` | |
| `--dv-seq-b-500` | `#730056` | |
| `--dv-seq-b-600` | `#570041` | Darkest stop |

> Palette B is identical across light and dark modes.

---

## 5. Categorical Palette — Multi-Series

Use when displaying multiple independent data series (grouped bars, scatter groups, Sankey nodes). Assign in order: `--dv-cat-1` to the first series, `--dv-cat-2` to the second, etc.

> **Exception — shape-carrying marks.** Lines, radar outlines, Sankey nodes and dots without a fill edge skip `--dv-cat-2`, `--dv-cat-4` and `--dv-cat-7`, which fail 3:1 against the surface in at least one mode (§0.13). Keep the remaining stops in order (`cat-1`, `cat-3`, `cat-5`, `cat-6`). Filled marks with a 1px edge (bars, tiles, bubbles) use every stop in order.

| Token | Light | Dark |
|---|---|---|
| `--dv-cat-1` | `#7500C0` | `#A100FF` |
| `--dv-cat-2` | `#808080` | `#555555` |
| `--dv-cat-3` | `#FF50A0` | `#FF50A0` |
| `--dv-cat-4` | `#C2A3FF` | `#460073` |
| `--dv-cat-5` | `#000000` | `#FFFFFF` |
| `--dv-cat-6` | `#460073` | `#C2A3FF` |
| `--dv-cat-7` | `#CFCFCF` | `#808080` |

> Several stops **invert** between light and dark (e.g. cat-5: Black ↔ White) to maintain contrast. Always test both modes when using more than 4 categories.

---

## 6. Status Colours — Data Context

These are **data-specific** status tokens, separate from UI status tokens (`--color-success-*`). Use only inside chart elements (trend arrows, delta indicators, threshold lines).

| Token | Light | Dark |
|---|---|---|
| `--dv-status-success` | `#167C61` (success-300) | `#34D399` (success-200) |
| `--dv-status-warning` | `#C16B02` (warning-300) | `#FBBF24` (warning-200) |
| `--dv-status-critical` | `#D60D0D` (critical-300) | `#F87171` (critical-200) |

> **Contrast.** In dark mode all three reach 4.5:1 on black. In light mode they don't all reach it on white — success 5.1:1, critical 5.4:1, but warning only 3.9:1 — so treat them as **non-text** colours (3:1): arrows, icons, borders, threshold lines. Text that states a change (a trend chip's "Up 32%") uses `--dv-insight-text`, with the status colour on the arrow only (§8.1).

---

## 7. Chart Surface Tokens

### 7.1 Bar Chart

| Token | Light | Dark | Use |
|---|---|---|---|
| `--dv-bar-primary` | `#7500C0` | `#A100FF` | Single-series bar fill |
| `--dv-bar-inactive` | `#CFCFCF` | `#555555` | Deselected bar fill (opt-in highlight only) |
| `--dv-bar-inactive-alt` | `#808080` | `#808080` | Secondary inactive |
| `--dv-bar-border` | `#202020` | `#CFCFCF` | 1px edge on bars, dots, bubbles and legend swatches — **required** |
| `--global-text-headline-color-primary` | `#000000` | `#FFFFFF` | Chart title text |
| `--dv-axis-text` | `#202020` | `#FFFFFF` | Tick labels, category labels, axis titles, legend text — never substitute `--color-neutral-400` (light-mode only) |

**Bar border (accessibility rule):** every bar has a 1px `--dv-bar-border` stroke on its outer edges. On canvas: `ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1)` after the fill. Stacked bars stroke the **outer edge of the whole stack** only, and separate segments with `--global-background-base-primary` (§12.13).

**Legend swatch border:** every legend swatch carries `outline: 1px solid var(--dv-bar-border)`, so a swatch whose fill matches the background never disappears.

**Stacked series — neutral grey:** when one series in a stacked chart is a "neutral" or residual category, use `--dv-color-inactive` (`#CFCFCF` light / `#555555` dark) rather than `--dv-cat-2`.

### 7.2 Line Chart

| Token | Light | Dark | Use |
|---|---|---|---|
| `--dv-line-primary` | `#A100FF` | `#A100FF` | Series 1 |
| `--dv-line-secondary` | `#FF50A0` | `#FF50A0` | Series 2 |
| `--dv-line-tertiary` | `#555555` | `#E6DCFF` | Series 3 |

### 7.3 Pie Chart

Pie and donut charts use a **dedicated slice palette** (`--dv-pie-1` → `--dv-pie-6`). Do not substitute `--dv-cat-*` tokens for slices.

| Token | Light | Dark | Source alias | Use |
|---|---|---|---|---|
| `--dv-pie-1` | `#7500C0` | `#460073` | `Brand/400` / `Brand/500` | Slice 1 — dominant brand purple |
| `--dv-pie-2` | `#E6DCFF` | `#C2A3FF` | `Brand/100` / `Brand/200` | Slice 2 — light lavender |
| `--dv-pie-3` | `#555555` | `#808080` | `Neutral/400` / `Neutral/300` | Slice 3 — dark grey |
| `--dv-pie-4` | `#FF50A0` | `#FF50A0` | Pink | Slice 4 — pink, same in both modes |
| `--dv-pie-5` | `#CFCFCF` | `#A100FF` | `Neutral/200` / `Brand/300` | Slice 5 — light grey / core purple |
| `--dv-pie-6` | `#C00086` | `#C00086` | Deep pink (`--dv-seq-b-400`) | Slice 6 — deep pink, same in both modes |
| `--dv-pie-text` | `#202020` | `#FFFFFF` | `Pie Chart.Text` | Outside slice labels |
| `--dv-pie-border` | `#FFFFFF` | `#F1F1EF` | `Pie Chart.Border` | Slice separator stroke |

> **Changed in v3.3.2.** This table listed an older palette (core purple first, greys
> in slots 4–6). The values above are the kit's (`kit/spec-tokens.css`), which wins.

> **Known discrepancy — slice neighbours.** The kit's order alternates light and dark
> fills, but pink (`--dv-pie-4`) sits next to `#555555` (slice 3) in light mode — a pair
> §0.13 lists as "avoid next to it" (< 3:1). The 1px `--dv-pie-border` keeps them
> apart. Logged for design review in `HUB-REVIEW.md`; until it's decided, keep the
> order and don't swap tokens.

### 7.4 Label and Separator Tokens

| Token | Light | Dark | Use |
|---|---|---|---|
| `--color-neutral-black` | `#000000` | `#000000` | Text drawn on a light data fill — chosen by `labelStyleFor()` |
| `--color-neutral-white` | `#FFFFFF` | `#FFFFFF` | Text drawn on a dark data fill — chosen by `labelStyleFor()` |
| `--global-background-base-primary` | `#FFFFFF` | `#000000` | 1px line between touching segments, tiles and cells — matches the surface |

> The label colours are the same in both modes on purpose: label colour depends on the fill behind it, not on the theme. They are pure black and pure white because that pair always reaches **at least 4.58:1** on any fill, so every label passes WCAG AA (4.5:1). An off-black such as `#202020` does not: it fails on mid-tone fills like `#808080` (4.1:1) and `#DF2893` (4.3:1). Some mid-tones still read poorly with either colour, which `labelStyleFor()` handles with a chip (§0.13).

> **Changed in v3.3.** v2.13 introduced five chart tokens that aren't in ADS:
> `--dv-axis-label-color` (now `--dv-axis-text`), `--dv-chart-title-color` (now
> `--global-text-headline-color-primary`), `--dv-label-on-light` / `--dv-label-on-dark`
> (now `--color-neutral-black` / `--color-neutral-white`) and `--dv-separator` (now
> `--global-background-base-primary`). Every name above exists in `spec-tokens.css`.

---

## 8. Insight / KPI Card Tokens

| Token | Light | Dark | Use |
|---|---|---|---|
| `--dv-insight-headline` | `#000000` | `#FFFFFF` | Large metric number |
| `--dv-insight-text` | `#202020` | `#FFFFFF` | Supporting body copy |
| `--dv-insight-bg-primary` | `#FFFFFF` | `#000000` | Card background |
| `--dv-insight-bg-neutral` | `rgba(241,241,239,0.5)` | `#202020` | Neutral tinted surface |
| `--dv-insight-icon-color` | `#7500C0` | `#C2A3FF` | Inline icon |
| `--dv-insight-corner-bg` | `#7500C0` | `#7500C0` | Corner accent block fill |
| `--dv-insight-corner-icon` | `#FFFFFF` | `#FFFFFF` | Corner accent icon colour |
| `--dv-insight-border-success` | `#167C61` | `#34D399` | Success state card border |
| `--dv-insight-border-warning` | `#C16B02` | `#FBBF24` | Warning state card border |
| `--dv-insight-border-critical` | `#D60D0D` | `#F87171` | Critical state card border |

### 8.1 MetricCard rules

| Rule | Value | Notes |
|---|---|---|
| KPI value (big number) | **40px / 600** | Fixed size — never use 48px or larger. `color: var(--dv-insight-headline)` |
| Trend chip comparison | **Visible 14px text under the chip, always** | Show what the change is measured against (e.g. "vs Q2 2024", "vs target") as a line of text directly under the chip: 14px / 400, `--dv-axis-text`. It shows on every device — never only in a tooltip, on hover or on touch, and never as a CSS `::after`. |
| Trend chip layout | Chip, then comparison under it | The chip and its comparison line stack as a pair (`.dv-metric-trend`). No comparison text beside the chip on the same line. |
| Trend chip look | **Filled arrow in status colour + change in words, no fill or border** | A 16px filled Material Symbol (`arrow_upward` / `arrow_downward`, `aria-hidden="true"`) then the change as text, 14px / 400, gap `--space-1`. **Status colour goes on the arrow only:** `--dv-status-success` for a good change, `--dv-status-critical` for a bad one, `--dv-status-warning` for "watch" — by **meaning**, not direction (fewer errors going down is success). The text is `--dv-insight-text`, because `--dv-status-warning` is 3.9:1 on white — too low for text (§6). Write the direction in the text ("Up 32%", "Down 0.1") so colour and arrow are never the only cue. |
| Trend chip element | **Plain text, not a control** | A `<p class="dv-trend">`. It does nothing, so it isn't a button and isn't focusable. Screen readers read the chip and the comparison in order. |
| Card label (metric name) | **Sentence case only. Never `text-transform: uppercase`.** | The label above the KPI value uses `--dv-axis-text` at **14px** / 400 weight — `#202020` light, `#FFFFFF` dark. Never ALL CAPS in markup or CSS. Never use `--color-neutral-400` directly — it is light-mode-only and fails contrast on dark surfaces. |
| Inverse (dark) card | **Opt-in only** | The dark background variant must never be generated by default. Build light-background cards unless the inverse style is explicitly requested. |

### 8.2 MetricCard container

A MetricCard shows one KPI: a label, the value and an optional trend chip. Build it from the parts below — `<ads-metric>` sets its label in capitals (`canvas` §3), so don't use it for KPI cards.

**Anatomy:**

| # | Part | Element | Notes |
|---|---|---|---|
| 1 | **Card** | `<div class="dv-metric-card">` | `--dv-insight-bg-primary` surface, 1px `--global-border-color-200` border, square corners, `--space-6` padding. Static: no hover, no link, no accent bar |
| 2 | **Label** | `<p class="dv-metric-label">` | Metric name — 14px / 400, `--dv-axis-text`, sentence case (§8.1) |
| 3 | **Value** | `<p class="dv-metric-value">` | 40px / 600, `--dv-insight-headline` (§8.1) |
| 4 | **Trend** | `<div class="dv-metric-trend">` | Optional. Holds the chip and its comparison as one pair |
| 4a | **Trend chip** | `<p class="dv-trend">` | Arrow in status colour, change in words in `--dv-insight-text` (§8.1) |
| 4b | **Comparison** | `<p class="dv-metric-compare">` | What the change is measured against — 14px / 400, `--dv-axis-text`, always visible (§8.1) |

**Layout:** label → value → trend (chip, then comparison), stacked and left-aligned, with `--space-2` gaps. Several cards sit in an auto-fit grid with `--gutters` between them, so they wrap to fewer columns on narrow screens. Cards in a row stretch to the same height.

```css
.dv-metric-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr)); gap: var(--gutters); }
.dv-metric-card {
  display: flex; flex-direction: column; align-items: flex-start; gap: var(--space-2);
  min-width: 0; padding: var(--space-6);
  background: var(--dv-insight-bg-primary);
  border: 1px solid var(--global-border-color-200); border-radius: 0;
}
.dv-metric-label { margin: 0; font: 400 14px/20px var(--font-brand); color: var(--dv-axis-text); }
.dv-metric-value { margin: 0; font: 600 40px/48px var(--font-brand); color: var(--dv-insight-headline); }
/* Trend: chip with its comparison line directly under it (§8.1) */
.dv-metric-trend { display: flex; flex-direction: column; gap: var(--space-1); }
.dv-trend {
  display: inline-flex; align-items: center; gap: var(--space-1);
  margin: 0; font: 400 14px/20px var(--font-brand); color: var(--dv-insight-text);
}
.dv-trend-icon { font-size: 16px; }
.dv-trend--good  .dv-trend-icon { color: var(--dv-status-success); }   /* status colour on the arrow only */
.dv-trend--watch .dv-trend-icon { color: var(--dv-status-warning); }
.dv-trend--bad   .dv-trend-icon { color: var(--dv-status-critical); }
.dv-metric-compare { margin: 0; font: 400 14px/20px var(--font-brand); color: var(--dv-axis-text); }   /* always visible */
```

```html
<div class="dv-metric-grid">
  <div class="dv-metric-card">
    <p class="dv-metric-label">Pipeline value</p>
    <p class="dv-metric-value">$7.3M</p>
    <div class="dv-metric-trend">
      <p class="dv-trend dv-trend--good">
        <span class="material-symbols-sharp icon-filled dv-trend-icon" aria-hidden="true">arrow_upward</span>
        Up 32%
      </p>
      <p class="dv-metric-compare">vs Q2 2024</p>
    </div>
  </div>
  <!-- more cards -->
</div>
```

The good / watch / bad class follows the change's **meaning**, not its direction (§8.1).

---

## 9. Legend Tokens

| Token | Light | Dark | Use |
|---|---|---|---|
| `--dv-legend-border` | `#555555` | `#F1F1EF` | Legend item border / divider rule |

---

## 10. Token Usage Pattern

```css
/* ✅ DOM parts (legend, tooltip, cards) — use --dv-* tokens directly */
.dv-legend li  { color: var(--dv-axis-text); }
.kpi-number    { color: var(--dv-insight-headline); }
.trend-arrow   { color: var(--dv-status-success); }  /* arrow icon only — chip text stays --dv-insight-text (§8.1) */

/* ❌ Wrong — never reference foundation colour tokens inside chart parts */
.trend-arrow   { color: var(--color-success-300); } /* wrong scale for data context */
```

```js
/* ✅ Canvas marks — resolve the token inside the draw function */
ctx.fillStyle = ADSChart.token(figure, '--dv-bar-primary');

/* ❌ Wrong — hardcoded hex breaks dark mode */
ctx.fillStyle = '#7500C0';
/* ❌ Wrong — canvas can't read var() strings */
ctx.fillStyle = 'var(--dv-bar-primary)';
```

---

## 11. Do's & Don'ts

| ✅ Do | ❌ Don't |
|---|---|
| Draw charts with native Canvas 2D and the ADS chart kit | Use Recharts, Chart.js, D3 or any chart library or CDN script |
| Use `--dv-*` tokens exclusively inside chart and data-vis components | Reference `--color-*` foundation tokens inside chart fills or data indicators |
| Resolve tokens with `ADSChart.token()` on every draw | Hardcode hex values or cache resolved colours across theme changes |
| Use `--dv-cat-1` → `--dv-cat-7` in order for multi-series categorical data (shape-carrying marks skip `cat-2`, `cat-4`, `cat-7` — §5) | Reorder the categorical palette, or skip stops on filled marks |
| Use `--dv-status-*` for data-context status (trend arrows, KPIs) | Use UI status tokens (`--color-success-*`) for data indicators |
| Verify both light and dark mode | Assume a chart that works in one mode works in the other |
| Keep the chart background transparent | Paint a background fill on the canvas |
| Use `--dv-color-primary` as the single-series colour | Use `--dv-cat-1` for single-series — semantic role tokens communicate intent better |
| Use one `--dv-seq-*` ramp for an ordinal scale | Mix Sequential A and B palettes within the same chart |
| Animate with `--duration-slow` / `--easing-slow` and honour reduced motion | Ship a chart that ignores `prefers-reduced-motion` |
| Ship a hidden data table with every chart | Rely on `role="img"` + `aria-label` alone |
| Set MetricCard KPI value at **40px / 600** | Use 48px or any other size for the KPI big number |
| Show the trend chip's comparison as **visible 14px text under the chip** (`--dv-axis-text`) | Hide the comparison in a tooltip, show it only on hover or touch, or use a CSS `::after` |
| Write labels in **sentence case** | Use ALL CAPS or `text-transform: uppercase` |
| Build **light-background** MetricCards by default | Use the inverse (dark) card variant unless explicitly requested |

---

## 12. Bar Chart Component

### 12.1 Overview

A chart that uses horizontal or vertical bars to compare values across categories. Two styles:

- **Regular bars** — one value per category, or grouped bars for several series
- **Stacked bars** — several values stacked in one bar (part-to-whole), including 100% stacked (§12.13)

Optional axis title, legend and insight slot improve clarity.

### 12.2 Anatomy

| # | Element | Description |
|---|---|---|
| 0 | **Chart title** | `<figcaption>` — `24px / 600` |
| 1 | **Y axis ticks** | Value labels on the value axis |
| 2 | **Gridlines** | Horizontal, dashed `4 3`, 1px `--dv-color-inactive` |
| 3 | **Bar** | The primary mark; length encodes value |
| 4 | **Category labels** | Wrapped below (vertical) or left of (horizontal) the bars |
| 5 | **Axis title** | Optional — include when the unit isn't obvious from the ticks (e.g. "Share of respondents (%)") |
| 6 | **Legends** | Series identifier, when 2+ series (§13) |
| 7 | **Insight** | Optional 1–2 sentence takeaway below the chart |

### 12.3 Variants

| Variant | Description |
|---|---|
| `single` | One value per category — all bars `--dv-bar-primary` |
| `grouped` | Several series side by side per category — `--dv-cat-*` in order |
| `stacked` | Several values stacked into one bar — §12.13. Not in the reference code, which covers `stacked-100` only |
| `stacked-100` | Stacked to 100% — §12.13 |

### 12.4 Orientations

| Orientation | When to use |
|---|---|
| `vertical` | Default — short category labels |
| `horizontal` | Long category labels, or any label word that doesn't fit its column at 12px (§0.10) |

`renderBarChart` takes `orientation: 'auto'` (default), `'vertical'` or `'horizontal'`.
**Auto** checks on every draw: if any label word is wider than its column, the chart
draws horizontally, so a chart that is vertical on desktop turns horizontal on a phone
instead of letting labels run together. Force `'vertical'` only when the labels are
known to fit at every width.

### 12.5 Token Mapping

| Element | Token | Light | Dark | Notes |
|---|---|---|---|---|
| Single-series bar fill | `--dv-bar-primary` | `#7500C0` | `#A100FF` | Every bar the same colour |
| Multi-series bars | `--dv-cat-1` → `--dv-cat-7` | See §5 | See §5 | Assign in order; never skip or reorder |
| Bar edge | `--dv-bar-border` | `#202020` | `#CFCFCF` | **Always applied** |
| Gridlines | `--dv-color-inactive` | `#CFCFCF` | `#555555` | Horizontal only (vertical bars) |
| Chart title | `--global-text-headline-color-primary` | `#000000` | `#FFFFFF` | 24px / 600 |
| Tick and category labels | `--dv-axis-text` | `#202020` | `#FFFFFF` | 12px / 400 minimum |
| Value labels on bars | — | — | — | **Hidden by default** — tooltip only |
| Bar spacing | — | 60% bar / 40% gap per category slot | Same | Bars fill the width; never a fixed pixel bar width |

### 12.6 Config

```js
renderBarChart(figureEl, {
  data: {
    categories: ['Q1', 'Q2', 'Q3', 'Q4'],                  // source order
    series: [                                               // 1 series = single, 2+ = grouped
      { name: 'Direct',  colorToken: '--dv-cat-1', values: [320, 480, 510, 640] },
      { name: 'Partner', colorToken: '--dv-cat-2', values: [180, 240, null, 300] }  // null = missing
    ]
  },
  format: function (v) { return '$' + Math.round(v) + 'k'; },  // ticks, tooltip, table
  caption: function () { return 'Pipeline by quarter, Region: All regions, USD thousands'; }, // optional — filtered charts
  orientation: 'auto',                                     // 'auto' | 'vertical' | 'horizontal' (§12.4)
  height: 300
});
// Returns { update(nextData, statusMessage) } for filter changes.
```

> **Not in the reference code:** an axis title (§12.2 #5). `renderBarChart` has no `axisTitle` option — when the unit isn't obvious from the ticks, add one on the `renderStackedBarChart` pattern (horizontal text above the value ticks, §12.13), or put the unit in the chart title.

### 12.7 States

| State | Visual treatment |
|---|---|
| Default | All bars at rest, uniform fill. No value labels |
| Hover | Tooltip only (§0.8) — category name, then "Series: value" for each series. **No change to any bar** |
| Focus (keyboard) | Focus ring on the plot. Arrow keys move through categories; the tooltip sits at the top of the group and the `<output>` announces the values |
| Data change | Tooltip hides; bars morph from current to new heights |
| Dark mode | Tokens flip via `[data-theme="dark"]`; `onRedraw()` redraws |

> **Opt-in only — highlight/de-highlight:** shifting non-highlighted bars to `--dv-bar-inactive` is only used when the user explicitly asks to highlight one bar. It is never a hover behaviour.

### 12.8 Insight Slot

The insight below a bar chart is the Insight component — one spec for every chart, in §15 (content rules, icon, text size, CSS). Optional; omit it when there is no meaningful takeaway.

### 12.9 Reference implementation — `renderBarChart`

Vertical single / grouped bars, built on the kit (§0.5). Tested with the shell in §0.3.

```js
/* =====================================================================
   BAR CHART — vertical, single or grouped series
   ===================================================================== */
function renderBarChart(figure, config) {
  'use strict';
  var K = ADSChart;
  var plot = figure.querySelector('.dv-plot');
  var canvas = plot.querySelector('canvas');
  var table = figure.querySelector('table');
  var status = figure.querySelector('output');
  var tooltip = K.createTooltip();
  var HEIGHT = config.height || 300;

  var data = config.data;              // { categories: [], series: [{ name, colorToken, values: [] }] }
  var shownFrac = null;                // bar heights as drawn, as a fraction of the plot height
  var shownMax = null;                 // axis maximum as drawn — animates on the same clock
  var layout = [];                     // hit areas per category, rebuilt each draw
  var horizontal = false;              // orientation of the last draw (§12.4)
  var cancel = function () {};

  function format(v) { return v === null || v === undefined ? '' : config.format(v); }

  /* Draws one frame. `fractions[s][c]` are bar heights as a share of the plot
     height (0–1), so a bar's motion never depends on the moving axis. */
  function draw(fractions) {
    var c = K.setupCanvas(plot, canvas, HEIGHT), ctx = c.ctx;
    var axisColor = K.token(figure, '--dv-axis-text');
    var gridColor = K.token(figure, '--dv-color-inactive');
    var borderColor = K.token(figure, '--dv-bar-border');

    /* Ticks come from the target data; the axis maximum animates (shownMax) so
       bars never jump to a new scale when a filter changes the value range. */
    var scale = targetScale();
    var axisMax = shownMax === null ? scale.max : shownMax;

    /* Padding is measured from the real text so nothing is clipped. */
    ctx.font = K.font(figure, 12);
    var tickWidth = 0;
    for (var t = 0; t <= scale.max; t += scale.step) tickWidth = Math.max(tickWidth, ctx.measureText(config.format(t)).width);
    var padL = Math.ceil(tickWidth) + 8, padR = 8, padT = 8;
    var slot = (c.width - padL - padR) / data.categories.length;

    /* Orientation (§12.4, §0.10): wrapping can't split a word, so when any label
       word is wider than its column, draw horizontal bars instead.
       config.orientation: 'auto' (default) | 'vertical' | 'horizontal'. */
    horizontal = config.orientation === 'horizontal' || (config.orientation !== 'vertical' &&
      data.categories.some(function (name) {
        return String(name).split(/\s+/).some(function (word) { return ctx.measureText(word).width > slot - 8; });
      }));
    if (horizontal) { drawHorizontal(ctx, c, scale, axisMax, fractions); return; }

    var labelLines = data.categories.map(function (name) { return K.wrapText(ctx, name, slot - 8); });
    var maxLines = Math.max.apply(null, labelLines.map(function (l) { return l.length; }));
    var padB = 8 + maxLines * 16;
    var plotH = HEIGHT - padT - padB;
    var baseY = padT + plotH;

    /* Horizontal gridlines + Y ticks (only those inside the animated axis) */
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    for (var tick = 0; tick <= Math.min(scale.max, axisMax) + 1e-9; tick += scale.step) {
      var y = Math.round(baseY - (tick / axisMax) * plotH) + 0.5;
      ctx.strokeStyle = gridColor; ctx.lineWidth = 1; ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(c.width - padR, y); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = axisColor;
      ctx.fillText(config.format(tick), padL - 8, y);
    }

    /* Bars: 60% of each slot is bar, 40% is gap. */
    var groupW = slot * 0.6, barW = groupW / data.series.length;
    layout = [];
    data.categories.forEach(function (name, ci) {
      var groupX = padL + ci * slot + (slot - groupW) / 2;
      var top = baseY;
      data.series.forEach(function (s, si) {
        var f = fractions[si][ci];
        if (f === null || f === undefined) return;   // missing → no bar
        var h = Math.max(0, Math.min(1, f)) * plotH;
        var x = groupX + si * barW;
        ctx.fillStyle = K.token(figure, s.colorToken);
        ctx.fillRect(x, baseY - h, barW, h);           // square corners — fillRect only
        if (h > 0) {
          ctx.strokeStyle = borderColor; ctx.lineWidth = 1;
          ctx.strokeRect(x + 0.5, baseY - h + 0.5, barW - 1, h - 1);
        }
        top = Math.min(top, baseY - h);
      });
      layout.push({ index: ci, x: padL + ci * slot, w: slot, anchorX: groupX + groupW / 2, anchorY: top });

      /* Category label, wrapped — never cut off */
      ctx.fillStyle = axisColor; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      labelLines[ci].forEach(function (line, li) { ctx.fillText(line, padL + ci * slot + slot / 2, baseY + 8 + li * 16); });
    });
  }

  /* Horizontal bars: category labels left (right-aligned, wrapped to 40% of the
     width, max 160px), value ticks along the bottom, vertical gridlines. Bars
     grow from the left on the same animated fractions as the vertical layout. */
  function drawHorizontal(ctx, c, scale, axisMax, fractions) {
    var axisColor = K.token(figure, '--dv-axis-text');
    var gridColor = K.token(figure, '--dv-color-inactive');
    var borderColor = K.token(figure, '--dv-bar-border');
    ctx.font = K.font(figure, 12);
    var labelMax = Math.min(c.width * 0.4, 160);
    var lines = data.categories.map(function (name) { return K.wrapText(ctx, name, labelMax); });
    var labelW = 0;
    lines.forEach(function (ls) { ls.forEach(function (l) { labelW = Math.max(labelW, ctx.measureText(l).width); }); });
    var padL = Math.ceil(labelW) + 8;
    var padR = Math.ceil(ctx.measureText(config.format(scale.max)).width / 2) + 4;   // last tick never clipped
    var padT = 8, padB = 8 + 16;
    var plotW = c.width - padL - padR, plotH = HEIGHT - padT - padB;
    var rowH = plotH / data.categories.length;

    /* Vertical gridlines + value ticks. Tick labels thin out if they'd touch (§0.10). */
    var tickW = 0;
    for (var t = 0; t <= scale.max; t += scale.step) tickW = Math.max(tickW, ctx.measureText(config.format(t)).width);
    var tickEvery = Math.max(1, Math.ceil((tickW + 8) / ((scale.step / axisMax) * plotW)));
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    for (var i = 0, tick = 0; tick <= Math.min(scale.max, axisMax) + 1e-9; i++, tick += scale.step) {
      var x = Math.round(padL + (tick / axisMax) * plotW) + 0.5;
      ctx.strokeStyle = gridColor; ctx.lineWidth = 1; ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(x, padT); ctx.lineTo(x, padT + plotH); ctx.stroke();
      ctx.setLineDash([]);
      if (i % tickEvery === 0) { ctx.fillStyle = axisColor; ctx.fillText(config.format(tick), x, padT + plotH + 8); }
    }

    /* Bars: 60% of each row is bar, 40% is gap. */
    var groupH = rowH * 0.6, barH = groupH / data.series.length;
    layout = [];
    data.categories.forEach(function (name, ci) {
      var groupY = padT + ci * rowH + (rowH - groupH) / 2, end = padL;
      data.series.forEach(function (s, si) {
        var f = fractions[si][ci];
        if (f === null || f === undefined) return;   // missing → no bar
        var w = Math.max(0, Math.min(1, f)) * plotW, y = groupY + si * barH;
        ctx.fillStyle = K.token(figure, s.colorToken);
        ctx.fillRect(padL, y, w, barH);                 // square corners — fillRect only
        if (w > 0) { ctx.strokeStyle = borderColor; ctx.lineWidth = 1; ctx.strokeRect(padL + 0.5, y + 0.5, w - 1, barH - 1); }
        end = Math.max(end, padL + w);
      });
      layout.push({ index: ci, y: padT + ci * rowH, h: rowH, anchorX: end, anchorY: groupY });

      /* Category label, wrapped, right-aligned and centred on its row */
      ctx.fillStyle = axisColor; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      var top = padT + ci * rowH + rowH / 2 - (lines[ci].length - 1) * 8;
      lines[ci].forEach(function (line, li) { ctx.fillText(line, padL - 8, top + li * 16); });
    });
  }

  function targetScale() {
    var maxValue = 0;
    data.series.forEach(function (s) { s.values.forEach(function (v) { if (v > maxValue) maxValue = v; }); });
    return K.niceScale(maxValue, 4);
  }

  /* Animates what is DRAWN — each bar's height as a share of the plot — from
     where it is now to where it ends, on the same clock as the axis. Animating
     raw values against a moving axis makes bars overshoot ("bounce") when the
     axis rescales. kind: 'entrance' (grow from zero, staggered) or 'update'. */
  function play(kind) {
    cancel();
    var toMax = targetScale().max, fromMax = shownMax === null ? toMax : shownMax;
    var from = shownFrac || data.series.map(function (s) { return s.values.map(function () { return 0; }); });
    var to = data.series.map(function (s) {
      return s.values.map(function (v) { return v === null || v === undefined ? null : v / toMax; });
    });
    var m = K.motion(figure, kind);
    var total = m.duration + m.stagger * data.categories.length;
    cancel = K.animate(total, function (elapsed) {
      shownMax = fromMax + (toMax - fromMax) * K.progressAt(elapsed, 0, m);
      shownFrac = to.map(function (row, si) {
        return row.map(function (f, ci) {
          if (f === null) return null;
          var start = (from[si] && from[si][ci]) || 0;
          return start + (f - start) * K.progressAt(elapsed, ci, m);
        });
      });
      draw(shownFrac);
    });
  }

  function syncAccessible() {
    K.fillTable(table, data.categories.map(function (name, ci) {
      return data.series.map(function (s) { return format(s.values[ci]); });
    }), config.caption && config.caption());
    K.renderLegend(figure.querySelector('.dv-legend'), data.series.length > 1 ? data.series : []);
  }

  function tooltipRows(ci) {
    return data.series.map(function (s) {
      return { label: s.name, value: s.values[ci] === null ? 'No data' : config.format(s.values[ci]),
               color: data.series.length > 1 ? 'var(' + s.colorToken + ')' : null };
    });
  }

  /* Hover: tooltip only. Nothing else on the canvas changes. */
  canvas.addEventListener('mousemove', function (e) {
    var rect = canvas.getBoundingClientRect(), x = e.clientX - rect.left, y = e.clientY - rect.top;
    var hit = layout.filter(function (l) {
      return horizontal ? y >= l.y && y < l.y + l.h : x >= l.x && x < l.x + l.w;   // whole column or row
    })[0];
    if (!hit) { tooltip.hide(); return; }
    tooltip.show(data.categories[hit.index], tooltipRows(hit.index), e.clientX, e.clientY);
  });
  canvas.addEventListener('mouseleave', function () { tooltip.hide(); });

  K.keyboardNav(plot, function () { return layout.length; }, function (i) {
    var rect = canvas.getBoundingClientRect(), l = layout[i];
    tooltip.show(data.categories[i], tooltipRows(i), rect.left + l.anchorX, rect.top + l.anchorY);
    K.announce(status, data.categories[i] + ': ' + tooltipRows(i).map(function (r) { return r.label + ' ' + r.value; }).join(', '));
  }, tooltip.hide);

  K.whenReady(plot, function () {
    syncAccessible();
    play('entrance');
    K.onRedraw(plot, function () { if (shownFrac) draw(shownFrac); });
  });

  return {
    /* Swap data (e.g. a filter change) — bars morph, never reset to zero. */
    update: function (next, message) {
      data = next;
      tooltip.hide();                  // never leave a tooltip showing old values
      syncAccessible();
      if (message) K.announce(status, message);
      play('update');
    }
  };
}
```

**Wiring a filter** (with the `select` component):

```js
var pipeline = renderBarChart(document.getElementById('pipeline'), { /* … */ });
regionSelect.addEventListener('change', function () {
  pipeline.update(dataFor(regionSelect.value), 'Showing results for Region: ' + regionLabel() + '.');
});
```

**Horizontal orientation** (`drawHorizontal` above, chosen by `orientation`, §12.4): the axes swap. Category labels go to the left (right-aligned, wrapped to 40% of the width, max 160px), and the left pad is measured from the widest wrapped label. Value ticks run along the bottom and thin out if they'd touch; gridlines are vertical. The hit area is the whole row, and keyboard reading anchors the tooltip at the end of the longest bar.

### 12.10 Constraints

- Maximum **12 categories** per chart
- Bars share a **common zero baseline**
- Bar length is **proportional to value** — never distort the scale
- Bars are **evenly spaced**
- Tokens only — no hardcoded hex values

### 12.11 When to Use / When Not to Use

| ✅ Use bar chart when… | ❌ Do not use when… |
|---|---|
| Comparing values across discrete categories | Showing trends over time (use a line chart) |
| Highlighting highest and lowest values | Displaying very large datasets |
| Showing part-to-whole relationships (stacked) | Precise values matter more than comparison (use a table) |
| Presenting simple, scannable data in dashboards | Categories exceed 12 |
| Showing differences between groups | Showing complex multi-variable relationships |

### 12.12 Do's & Don'ts

| ✅ Do | ❌ Don't |
|---|---|
| Use `--dv-bar-primary` for single-series bars | Vary colours across bars in a single-series chart |
| Use `--dv-cat-1` → `--dv-cat-7` in order for multi-series | Skip categorical stops or change their order |
| Wrap long labels, then switch to `horizontal` if a word still doesn't fit | Truncate, rotate, or overlap labels |
| Use `stacked` only for part-to-whole relationships | Use stacked bars for general comparison |
| Show a legend whenever there are 2 or more series | Omit the legend when multiple series are present |
| Render bars from a shared zero baseline | Truncate or offset the value axis |
| On hover, show the tooltip — nothing else | Change the fill, brightness or opacity of any bar on hover |
| Use highlight/de-highlight only when explicitly requested | Dim other bars automatically |
| Hide value labels — surface values via the tooltip | Draw value labels on bars by default |
| Morph bars between filter states | Reset bars to zero on every selection |
| Use `fillRect` — square corners | Use `roundRect` or rounded bar tops |

### 12.13 Stacked and 100% stacked bars

- **Segment order:** first series at the baseline, building outward. Keep the same order in every bar, the legend and the table.
- **Colours:** an ordinal scale uses one ramp, light → dark (§3/§4), with `--dv-color-inactive` for a neutral or "no impact" level. Unrelated series use `--dv-cat-*`. Check neighbours against §0.13. Replace off-brand colours from source screenshots with the ramp.
- **Edges:** stroke the outer edge of the whole stack with `--dv-bar-border`. Between segments draw a 1px `--global-background-base-primary` line, only when both segments are taller than 1.5px.
- **Hit area** is the whole stack. The tooltip lists every segment **top to bottom** (a plain stacked chart would add the total).
- **Segment labels** (only when value labels are requested): centred in the segment, 14px / 400, colour from `labelStyleFor()`. Shown only if the segment is at least 16px tall and the text + 6px fits the width.
- **100% stacked:** the value axis is titled "Share of respondents (%)" (or the right unit). The title is horizontal text above the value ticks — never rotated (§0.10). Ticks run 0–100% in steps of 25, because segment values are tooltip-only. Rounding totals follow §0.12. Bar width `min(102px, 50% of slot)` on desktop, `62%` of the slot below 600px.
- **Horizontal stacked:** each category label sits above its bar. `orientation: 'auto'` (default) switches to it when a label word doesn't fit its column, as `renderBarChart` does (§12.4); the canvas grows if the rows need more height. Rows keep source order, as does the table.
- **Animation:** segments grow from the baseline, staggered per column (§0.7).
- **What the reference code covers:** `renderStackedBarChart` draws **100% stacked** bars only (every column fills to 100%), with a first-view entrance and no `update()`. Plain stacked bars (absolute values on a value axis, total in the tooltip) and filtered stacked charts are not covered by the reference code — build them on the kit following §0.14 and §0.15, and say so in the delivery notes.

**Config — 100% stacked:**

```js
renderStackedBarChart(figureEl, {
  data: {
    categories: ['Cost', 'Talent', 'Regulation'],              // columns, source order
    segments: [                                               // listed bottom → top
      { name: 'No impact', colorToken: '--dv-color-inactive', values: [10, 6, 14] },
      { name: 'Low',       colorToken: '--dv-seq-a-100',      values: [22, 18, 25] },
      { name: 'High',      colorToken: '--dv-seq-a-400',      values: [68, 76, 61] }  // whole-number %
    ]
  },
  axisTitle: 'Share of respondents (%)',
  orientation: 'auto',                                        // 'auto' | 'vertical' | 'horizontal' (§12.4)
  height: 320
});
```

**Reference implementation — `renderStackedBarChart`** (100% stacked; vertical, switching to horizontal when labels don't fit):

```js
/* =====================================================================
   100% STACKED BAR CHART — vertical, segments listed bottom → top
   ===================================================================== */
function renderStackedBarChart(figure, config) {
  'use strict';
  var K = ADSChart;
  var plot = figure.querySelector('.dv-plot'), canvas = plot.querySelector('canvas');
  var status = figure.querySelector('output'), tooltip = K.createTooltip();
  var HEIGHT = config.height || 320, data = config.data;
  var growth = [];                     // per-column animation progress (0–1)
  var layout = [];                     // hit areas per column, rebuilt each draw
  var horizontal = false;              // orientation of the last draw (§12.4, §12.13)

  function isMissing(v) { return v === null || v === undefined; }
  function columnTotal(ci) {
    return data.segments.reduce(function (sum, s) { return sum + (s.values[ci] || 0); }, 0);
  }

  function draw() {
    /* Orientation (§12.4, §0.10): wrapping can't split a word, so when any label
       word is wider than its column, draw horizontal bars instead.
       config.orientation: 'auto' (default) | 'vertical' | 'horizontal'. */
    var probe = canvas.getContext('2d');
    probe.font = K.font(figure, 12);
    var width = Math.floor(Math.min(plot.clientWidth, document.documentElement.clientWidth || plot.clientWidth));
    var probeSlot = (width - Math.ceil(probe.measureText('100%').width) - 16) / data.categories.length;
    horizontal = config.orientation === 'horizontal' || (config.orientation !== 'vertical' &&
      data.categories.some(function (name) {
        return String(name).split(/\s+/).some(function (word) { return probe.measureText(word).width > probeSlot - 8; });
      }));
    if (horizontal) { drawHorizontal(width); return; }

    var c = K.setupCanvas(plot, canvas, HEIGHT), ctx = c.ctx;
    var axisColor = K.token(figure, '--dv-axis-text');
    var gridColor = K.token(figure, '--dv-color-inactive');
    var borderColor = K.token(figure, '--dv-bar-border');
    var separatorColor = K.token(figure, '--global-background-base-primary');

    ctx.font = K.font(figure, 12);
    var padL = Math.ceil(ctx.measureText('100%').width) + 8, padR = 8;
    var padT = 32;                                   // room for the horizontal axis title
    var slot = (c.width - padL - padR) / data.categories.length;
    var labelLines = data.categories.map(function (name) { return K.wrapText(ctx, name, slot - 8); });
    var maxLines = Math.max.apply(null, labelLines.map(function (l) { return l.length; }));
    var plotH = HEIGHT - padT - (8 + maxLines * 16);
    var baseY = padT + plotH;
    var barW = c.width < 600 ? slot * 0.62 : Math.min(102, slot * 0.5);

    /* Axis title — horizontal, above the value ticks (never rotated), 14px */
    ctx.font = K.font(figure, 14);
    ctx.fillStyle = axisColor; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText(config.axisTitle, 0, 0);
    ctx.font = K.font(figure, 12);                 // ticks and category labels: axis text, 12px

    /* Gridlines + ticks at 0 / 25 / 50 / 75 / 100% */
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    for (var t = 0; t <= 100; t += 25) {
      var gy = Math.round(baseY - (t / 100) * plotH) + 0.5;
      ctx.strokeStyle = gridColor; ctx.lineWidth = 1; ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(padL, gy); ctx.lineTo(c.width - padR, gy); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = axisColor; ctx.fillText(t + '%', padL - 8, gy);
    }

    layout = [];
    data.categories.forEach(function (name, ci) {
      var x = padL + ci * slot + (slot - barW) / 2;
      var total = columnTotal(ci), progress = growth[ci] || 0;
      var y = baseY, segments = [];

      /* Segments stack bottom → top. Heights divide by the column's real
         total, so a column that rounds to 99% or 101% still fills 100%. */
      data.segments.forEach(function (s) {
        var v = s.values[ci];
        if (isMissing(v) || v === 0 || total === 0) return;   // missing → no segment
        var h = (v / total) * plotH * progress;
        ctx.fillStyle = K.token(figure, s.colorToken);
        ctx.fillRect(x, y - h, barW, h);                       // square corners
        segments.push({ top: y - h, h: h });
        y -= h;
      });

      /* 1px separator between touching segments, only when both are > 1.5px */
      ctx.strokeStyle = separatorColor; ctx.lineWidth = 1;
      for (var i = 1; i < segments.length; i++) {
        if (segments[i].h > 1.5 && segments[i - 1].h > 1.5) {
          var sy = Math.round(segments[i - 1].top) + 0.5;
          ctx.beginPath(); ctx.moveTo(x + 1, sy); ctx.lineTo(x + barW - 1, sy); ctx.stroke();
        }
      }

      /* 1px edge around the whole stack — never between segments */
      var stackH = baseY - y;
      if (stackH > 1) {
        ctx.strokeStyle = borderColor;
        ctx.strokeRect(x + 0.5, y + 0.5, barW - 1, stackH - 1);
      }
      layout.push({ x: padL + ci * slot, w: slot, anchorX: x + barW / 2, anchorY: y });

      /* Category label, wrapped — never cut off */
      ctx.fillStyle = axisColor; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      labelLines[ci].forEach(function (line, li) { ctx.fillText(line, padL + ci * slot + slot / 2, baseY + 8 + li * 16); });
    });
  }

  /* Horizontal stacked bars (§12.13): each category label sits above its bar,
     segments run left → right in the same order, ticks 0–100% along the bottom.
     The canvas grows when needed so every row keeps a readable bar. */
  function drawHorizontal(width) {
    var probe = canvas.getContext('2d');
    probe.font = K.font(figure, 12);
    var padL = 0, padR = Math.ceil(probe.measureText('100%').width / 2) + 4, padT = 32, padB = 8 + 16;
    var plotW = width - padL - padR;
    var lines = data.categories.map(function (name) { return K.wrapText(probe, name, plotW); });
    var BAR = 20, GAP = 12;
    var rowsH = lines.map(function (l) { return l.length * 16 + 4 + BAR + GAP; });
    var needed = padT + rowsH.reduce(function (a, b) { return a + b; }, 0) + padB;
    var c = K.setupCanvas(plot, canvas, Math.max(HEIGHT, needed)), ctx = c.ctx;
    var extra = (c.height - needed) / data.categories.length;   // share spare height across rows
    var axisColor = K.token(figure, '--dv-axis-text');
    var gridColor = K.token(figure, '--dv-color-inactive');
    var borderColor = K.token(figure, '--dv-bar-border');
    var separatorColor = K.token(figure, '--global-background-base-primary');
    var plotBottom = c.height - padB;

    /* Axis title — horizontal, top left (never rotated), 14px */
    ctx.font = K.font(figure, 14);
    ctx.fillStyle = axisColor; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText(config.axisTitle, 0, 0);

    /* Vertical gridlines + ticks at 0 / 25 / 50 / 75 / 100% along the bottom;
       tick labels thin out if they'd touch (§0.10) */
    ctx.font = K.font(figure, 12);
    var tickEvery = Math.max(1, Math.ceil((ctx.measureText('100%').width + 8) / (plotW / 4)));
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    for (var t = 0, ti = 0; t <= 100; t += 25, ti++) {
      var gx = Math.round(padL + (t / 100) * plotW) + 0.5;
      ctx.strokeStyle = gridColor; ctx.lineWidth = 1; ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(gx, padT); ctx.lineTo(gx, plotBottom); ctx.stroke();
      ctx.setLineDash([]);
      if (ti % tickEvery === 0) { ctx.fillStyle = axisColor; ctx.fillText(t + '%', Math.max(gx, ctx.measureText(t + '%').width / 2), plotBottom + 8); }
    }

    layout = [];
    var rowTop = padT;
    data.categories.forEach(function (name, ci) {
      var rowH = rowsH[ci] + extra;
      /* Label above the bar, left-aligned, wrapped to the plot width */
      ctx.fillStyle = axisColor; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      lines[ci].forEach(function (line, li) { ctx.fillText(line, padL, rowTop + li * 16); });
      var barY = rowTop + lines[ci].length * 16 + 4;
      var barH = Math.max(BAR, rowH - lines[ci].length * 16 - 4 - GAP);
      var total = columnTotal(ci), progress = growth[ci] || 0, x = padL, segments = [];
      data.segments.forEach(function (s) {
        var v = s.values[ci];
        if (isMissing(v) || v === 0 || total === 0) return;   // missing → no segment
        var w = (v / total) * plotW * progress;
        ctx.fillStyle = K.token(figure, s.colorToken);
        ctx.fillRect(x, barY, w, barH);                        // square corners
        segments.push({ left: x, w: w });
        x += w;
      });
      ctx.strokeStyle = separatorColor; ctx.lineWidth = 1;     // separators only when both > 1.5px
      for (var i = 1; i < segments.length; i++) {
        if (segments[i].w > 1.5 && segments[i - 1].w > 1.5) {
          var sx = Math.round(segments[i].left) + 0.5;
          ctx.beginPath(); ctx.moveTo(sx, barY + 1); ctx.lineTo(sx, barY + barH - 1); ctx.stroke();
        }
      }
      if (x - padL > 1) { ctx.strokeStyle = borderColor; ctx.strokeRect(padL + 0.5, barY + 0.5, x - padL - 1, barH - 1); }
      layout.push({ y: rowTop, h: rowH, anchorX: x, anchorY: barY });
      rowTop += rowH;
    });
  }

  /* Tooltip lists segments top → bottom, matching what the eye sees. */
  function rows(ci) {
    return data.segments.slice().reverse().map(function (s) {
      var v = s.values[ci];
      return { label: s.name, value: isMissing(v) ? 'No data' : v + '%', color: 'var(' + s.colorToken + ')' };
    });
  }

  /* Hover: the whole column slot is the hit area. Tooltip only. */
  canvas.addEventListener('mousemove', function (e) {
    var rect = canvas.getBoundingClientRect(), x = e.clientX - rect.left, y = e.clientY - rect.top;
    var hit = -1;
    layout.forEach(function (l, i) {                       // whole column, or whole row when horizontal
      if (horizontal ? (y >= l.y && y < l.y + l.h) : (x >= l.x && x < l.x + l.w)) hit = i;
    });
    if (hit < 0) { tooltip.hide(); return; }
    tooltip.show(data.categories[hit], rows(hit), e.clientX, e.clientY);
  });
  canvas.addEventListener('mouseleave', function () { tooltip.hide(); });

  K.keyboardNav(plot, function () { return layout.length; }, function (i) {
    var rect = canvas.getBoundingClientRect();
    tooltip.show(data.categories[i], rows(i), rect.left + layout[i].anchorX, rect.top + layout[i].anchorY);
    K.announce(status, data.categories[i] + ': ' + rows(i).map(function (r) { return r.label + ' ' + r.value; }).join(', '));
  }, tooltip.hide);

  K.whenReady(plot, function () {
    K.fillTable(figure.querySelector('table'), data.categories.map(function (name, ci) {
      return data.segments.map(function (s) { return isMissing(s.values[ci]) ? '' : s.values[ci] + '%'; });
    }));
    K.renderLegend(figure.querySelector('.dv-legend'), data.segments);
    var m = K.motion(figure);
    K.animate(m.duration + m.stagger * data.categories.length, function (elapsed) {
      growth = data.categories.map(function (name, ci) { return K.progressAt(elapsed, ci, m); });
      draw();
    });
    K.onRedraw(plot, draw);
  });
}
```

### 12.14 Accessibility

- Shell per §0.3: figure + caption + summary, `aria-hidden` canvas, hidden data table, `<output>` live region, focusable plot.
- Table: one row per category, one column per series (stacked: one column per segment).
- Colour alone never encodes meaning — legend, tooltip and table always name the series.
- The insight text must convey the same key takeaway as the chart.

---

## 13. Legends Component

### 13.1 Overview

A supporting component that maps each colour or line style in a chart to its data label. The legend always follows the chart data; it never generates or modifies it. Legends are **HTML**, not drawn on the canvas — the one exception is the Marimekko's desktop legend, aligned to its segments (§18.7).

### 13.2 Anatomy

Each legend item is composed of exactly two elements:

| Element | Description |
|---|---|
| **Visual indicator** | 8×8px square swatch with no radius (bars, pie, donut, scatter, bubbles and every other filled mark) or 16×2px line segment (line charts), in the mark's colour |
| **Label** | Plain-text series or category name |

**Swatches are square** — ADS uses squares, not circles. The swatch stays square even when the chart's marks are round: dots, bubbles and pie slices stay round on the chart, and only the legend swatch is square. The one round shape in a legend is the bubble chart's size key (§18.5), because its circles show real bubble sizes.

### 13.3 Display Modes

| Mode | Description |
|---|---|
| `automatic` | Legend appears when the chart has 2 or more data series (default) |
| `always` | Always visible — pie, donut, treemap and heatmap charts, where small marks can't be labelled |
| `hidden` | Suppressed — only when direct labelling is sufficient |

### 13.4 Layout

| Layout | When to use |
|---|---|
| `horizontal` | Default — items wrap in a row above the chart |
| `vertical` | Horizontal space is limited, or the legend aligns to segments (Marimekko, §18.7) |

### 13.5 Token Mapping

| Element | Token | Notes |
|---|---|---|
| Indicator colour | The series' own token (`--dv-cat-*`, `--dv-line-*`, `--dv-pie-*`, `--dv-seq-*`) | Set as a live `var()` string so it follows theme changes |
| Indicator edge | `--dv-bar-border` | `outline: 1px solid` — never invisible on a matching background (square swatches only; line segments have none) |
| Label text | `--dv-axis-text` | `#202020` light / `#FFFFFF` dark |
| Item divider rule | `--dv-legend-border` | When needed |

> The indicator colours in the legend **must exactly match** the chart. Always pull from the same token, in the same order as the chart data.

### 13.6 Typography

| Property | Value | Token mapping |
|---|---|---|
| Font size | 14px minimum | Body/SM — never smaller |
| Font weight | 400 (regular) | Body/SM |
| Line height | 20px | Body/SM |
| Letter spacing | 0 | Body/SM |
| Colour | `--dv-axis-text` | Passes 4.5:1 in both modes. Never `--color-neutral-300` (`#808080`) — it fails 4.5:1 on white (`accessibility` §2) |

> ⛔ **Hard rule — legend labels are always `font-weight: 400`. Never semibold (600) or bold.** Semibold is reserved for UI component labels; legend labels are data annotations.

### 13.6.1 Legend-to-chart spacing

Always add `margin-bottom: var(--space-4)` (16px) between the legend and the plot — the shell CSS (§0.4) does this. The title above the legend keeps its own `--space-4` bottom margin; don't add more.

### 13.7 Data Awareness

**Data-driven (dynamic)**
- Number of legend items equals number of data series in the chart
- Labels are derived from the data — never hardcoded
- Indicator colours match the corresponding chart marks exactly

**Static (always consistent)**
- Layout, spacing and alignment are fixed by design tokens
- Typography and indicator size do not change based on content
- Position relative to the chart is predefined

**State-driven**
- `theme` — light and dark both supported via live `var()` swatches
- Legends are not interactive by default. Toggleable legend items are opt-in and must be real `<button type="button">` elements with `aria-pressed`, Enter/Space support, and a visible focus ring

### 13.8 When to Use / When Not to Use

| ✅ Use legends when… | ❌ Do not use when… |
|---|---|
| The chart has 2 or more data series | The chart has only one data series |
| Colours or visual styles need clarification | Labels can be placed directly on the chart |
| Users need to distinguish between data groups | The legend would duplicate information without adding clarity |

### 13.9 Do's & Don'ts

| ✅ Do | ❌ Don't |
|---|---|
| Use the same tokens, in the same order, as the chart series | Use different colours in the legend than in the chart |
| Keep legend item order identical to chart data order | Reorder legend items independently from the data |
| Use short, clear labels that match the data category names | Use long descriptions or abbreviations that don't match the data |
| Use `horizontal` layout by default | Force vertical layout when horizontal fits comfortably |
| Hide the legend when only one data series is present | Show a legend for single-series charts |
| Limit legend items to 7 | Exceed 7 series — restructure the chart instead |
| Use `font-weight: 400` for all legend label text | Use semibold on legend labels |
| Use square 8×8px swatches | Round the swatches to match round marks |
| Add `margin-bottom: var(--space-4)` between legend and plot | Render the legend flush against the chart |

### 13.10 Accessibility

- Legend items are a `<ul>` / `<li>` list — screen readers announce the item count.
- Each `<li>` contains a decorative swatch (`aria-hidden="true"`) and a visible text label.
- Legend label text must exactly match the series names in the data table headers.
- Never the sole means of identifying series — the tooltip and table also name them.

---

## 14. Line Chart

### 14.1 Overview

The line chart renders continuous data over time or ordered categories. It is the primary component for trend analysis and series comparison.

**Maximum series:** 3 (extra series dropped with `console.warn`).

### 14.2 Anatomy

| Part | Description |
|---|---|
| **Chart title** | `<figcaption>` — 24px / 600 |
| **Legend** | Horizontal, auto-visible when series count > 1 — line segment indicator (`.dv-legend-swatch--line`) |
| **X axis labels** | Category / time labels below the plot — 12px |
| **Y axis ticks** | Value labels left of the plot — 12px, left pad measured from the widest tick |
| **Gridlines** | Horizontal only, dashed `4 3`, 1px `--dv-color-inactive` |
| **Line** | 2px, round joins, straight segments between points |
| **Data dots** | Hidden by default; on request `r: 3` |
| **Active dots** | On hover / keyboard focus — `r: 4`, line colour, no stroke |
| **Cursor rule** | Dashed vertical line at the hovered x, `--dv-color-inactive` |
| **Tooltip** | Shared kit tooltip — the ADS tooltip: x label, then "Series: value" lines |
| **Insight slot** | Optional plain-language text below the chart — the Insight component (§15) |

### 14.3 Token Mapping

| Element | Token | Notes |
|---|---|---|
| Series 1–3 | `--dv-line-primary` → `--dv-line-tertiary` | §7.2 — tertiary flips to `#E6DCFF` in dark |
| Gridlines, cursor rule | `--dv-color-inactive` | `#CFCFCF` light / `#555555` dark |
| Tick and x labels | `--dv-axis-text` | `#202020` light / `#FFFFFF` dark |
| Tooltip | Kit tooltip | the ADS tooltip — `--tooltip-background` / `--tooltip-text-body` / `--tooltip-border` |

### 14.4 Config

```js
renderLineChart(figureEl, {
  data: {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],     // shared x positions, in order
    series: [                                              // max 3
      { name: 'Direct', colorToken: '--dv-line-primary',   values: [42, 55, 51, null, 63, 72] },
      { name: 'Search', colorToken: '--dv-line-secondary', values: [30, 34, 41, null, 45, 52] }
    ]
  },
  format: function (v) { return Math.round(v) + 'k'; },
  height: 280
});
```

All series share the same `labels`. `null` = missing value (gap in the line).

> **Not in the reference code:** data dots on request (§14.2, `r: 3`). `renderLineChart` has no `dots` option; it draws only the active dots on hover and focus. Add data dots by hand when they're asked for.

### 14.5 Reference implementation — `renderLineChart`

```js
/* =====================================================================
   LINE CHART — up to 3 series, gaps for missing values,
   series can be shown / hidden with setVisible() (fade + axis rescale)
   ===================================================================== */
function renderLineChart(figure, config) {
  'use strict';
  var K = ADSChart;
  var plot = figure.querySelector('.dv-plot'), canvas = plot.querySelector('canvas');
  var status = figure.querySelector('output'), tooltip = K.createTooltip();
  var HEIGHT = config.height || 280, data = config.data, reveal = 0, geom = null, hoverIndex = -1;
  if (data.series.length > 3) { console.warn('Line chart: max 3 series — extra series dropped'); data.series = data.series.slice(0, 3); }

  var visible = data.series.map(function () { return true; });   // UI state for setVisible()
  var alpha = data.series.map(function () { return 1; });        // drawn opacity per series (animates)
  var shownMax = null;                                            // drawn axis maximum (animates)
  var cancelMorph = function () {};

  function isMissing(v) { return v === null || v === undefined; }
  /* Axis scale for the series currently visible */
  function targetScale() {
    var maxValue = 0;
    data.series.forEach(function (s, si) {
      if (!visible[si]) return;
      s.values.forEach(function (v) { if (v > maxValue) maxValue = v; });
    });
    return K.niceScale(maxValue, 4);
  }

  function draw() {
    var c = K.setupCanvas(plot, canvas, HEIGHT), ctx = c.ctx;
    var axisColor = K.token(figure, '--dv-axis-text'), gridColor = K.token(figure, '--dv-color-inactive');
    var scale = targetScale();
    var axisMax = shownMax === null ? scale.max : shownMax;
    ctx.font = K.font(figure, 12);
    var tickWidth = 0;
    for (var t = 0; t <= scale.max; t += scale.step) tickWidth = Math.max(tickWidth, ctx.measureText(config.format(t)).width);
    /* Right pad clears half of the last x label so it is never clipped. */
    var lastLabelHalf = ctx.measureText(data.labels[data.labels.length - 1]).width / 2;
    var padL = Math.ceil(tickWidth) + 8, padR = Math.ceil(lastLabelHalf) + 4, padT = 8, padB = 28;
    var plotW = c.width - padL - padR, plotH = HEIGHT - padT - padB, baseY = padT + plotH;
    var stepX = plotW / (data.labels.length - 1);
    function px(i) { return padL + i * stepX; }
    function py(v) { return Math.max(padT - 4, baseY - (v / axisMax) * plotH); }
    geom = { px: px, py: py, stepX: stepX, padL: padL };

    /* Gridlines + ticks — only those inside the animated axis */
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    for (var tick = 0; tick <= Math.min(scale.max, axisMax) + 1e-9; tick += scale.step) {
      var y = Math.round(py(tick)) + 0.5;
      ctx.strokeStyle = gridColor; ctx.setLineDash([4, 3]); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(c.width - padR, y); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = axisColor; ctx.fillText(config.format(tick), padL - 8, y);
    }
    /* X labels never overlap (§0.10): when the widest label plus an 8px gap is
       wider than one step, draw every nth label. Tooltip and table keep them all. */
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    var widestLabel = Math.max.apply(null, data.labels.map(function (l) { return ctx.measureText(l).width; }));
    var labelEvery = Math.max(1, Math.ceil((widestLabel + 8) / stepX));
    data.labels.forEach(function (label, i) { if (i % labelEvery === 0) ctx.fillText(label, px(i), baseY + 8); });

    /* Hover cursor: dashed vertical rule */
    if (hoverIndex >= 0) {
      var cx = Math.round(px(hoverIndex)) + 0.5;
      ctx.strokeStyle = gridColor; ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(cx, padT); ctx.lineTo(cx, baseY); ctx.stroke();
      ctx.setLineDash([]);
    }

    /* Lines reveal left → right on first view; hidden series fade out. */
    ctx.save();
    ctx.beginPath(); ctx.rect(padL - 4, 0, plotW * reveal + 8, HEIGHT); ctx.clip();
    data.series.forEach(function (s, si) {
      if (alpha[si] <= 0.01) return;
      ctx.globalAlpha = alpha[si];
      ctx.strokeStyle = K.token(figure, s.colorToken); ctx.lineWidth = 2; ctx.lineJoin = 'round';
      ctx.beginPath();
      var drawing = false;
      s.values.forEach(function (v, i) {
        if (isMissing(v)) { drawing = false; return; }    // null → gap in the line
        if (!drawing) { ctx.moveTo(px(i), py(v)); drawing = true; } else ctx.lineTo(px(i), py(v));
      });
      ctx.stroke();
      /* A point with gaps on both sides has no line — draw it as a dot. */
      ctx.fillStyle = ctx.strokeStyle;
      s.values.forEach(function (v, i) {
        var prev = i > 0 ? s.values[i - 1] : null, next = i < s.values.length - 1 ? s.values[i + 1] : null;
        if (!isMissing(v) && isMissing(prev) && isMissing(next)) { ctx.beginPath(); ctx.arc(px(i), py(v), 3, 0, Math.PI * 2); ctx.fill(); }
      });
    });
    ctx.restore();

    /* Active dots at the hovered x — visible series only */
    if (hoverIndex >= 0) {
      data.series.forEach(function (s, si) {
        var v = s.values[hoverIndex];
        if (!visible[si] || isMissing(v)) return;
        ctx.fillStyle = K.token(figure, s.colorToken);
        ctx.beginPath(); ctx.arc(px(hoverIndex), py(v), 4, 0, Math.PI * 2); ctx.fill();
      });
    }
  }

  function rows(i) {
    return data.series.filter(function (s, si) { return visible[si]; }).map(function (s) {
      return { label: s.name, value: isMissing(s.values[i]) ? 'No data' : config.format(s.values[i]), color: 'var(' + s.colorToken + ')' };
    });
  }
  function nearest(x) { return Math.max(0, Math.min(data.labels.length - 1, Math.round((x - geom.padL) / geom.stepX))); }
  function renderVisibleLegend() {
    var shown = data.series.filter(function (s, si) { return visible[si]; });
    K.renderLegend(figure.querySelector('.dv-legend'), data.series.length > 1 ? shown : [], 'dv-legend-swatch--line');
  }

  canvas.addEventListener('mousemove', function (e) {
    var rect = canvas.getBoundingClientRect();
    hoverIndex = nearest(e.clientX - rect.left); draw();
    tooltip.show(data.labels[hoverIndex], rows(hoverIndex), e.clientX, e.clientY);
  });
  canvas.addEventListener('mouseleave', function () { hoverIndex = -1; draw(); tooltip.hide(); });
  K.keyboardNav(plot, function () { return data.labels.length; }, function (i) {
    hoverIndex = i; draw();
    var rect = canvas.getBoundingClientRect();
    tooltip.show(data.labels[i], rows(i), rect.left + geom.px(i), rect.top + 16);
    K.announce(status, data.labels[i] + ': ' + rows(i).map(function (r) { return r.label + ' ' + r.value; }).join(', '));
  }, function () { hoverIndex = -1; draw(); tooltip.hide(); });

  K.whenReady(plot, function () {
    K.fillTable(figure.querySelector('table'), data.labels.map(function (l, i) {
      return data.series.map(function (s) { return isMissing(s.values[i]) ? '' : config.format(s.values[i]); });
    }));
    renderVisibleLegend();
    var m = K.motion(figure);
    K.animate(m.duration, function (elapsed) { reveal = K.progressAt(elapsed, 0, m); draw(); });
    K.onRedraw(plot, draw);
  });

  return {
    /* Show only the named series: others fade out, the axis rescales smoothly.
       The table keeps every series — it is the full accessible equivalent. */
    setVisible: function (names, message) {
      cancelMorph();
      tooltip.hide(); hoverIndex = -1;
      visible = data.series.map(function (s) { return names.indexOf(s.name) >= 0; });
      renderVisibleLegend();
      if (message) K.announce(status, message);
      var fromAlpha = alpha.slice(), toAlpha = visible.map(function (v) { return v ? 1 : 0; });
      var toMax = targetScale().max, fromMax = shownMax === null ? toMax : shownMax;
      var m = K.motion(figure, 'update');
      cancelMorph = K.animate(m.duration, function (elapsed) {
        var p = K.progressAt(elapsed, 0, m);
        alpha = fromAlpha.map(function (a, si) { return a + (toAlpha[si] - a) * p; });
        shownMax = fromMax + (toMax - fromMax) * p;
        draw();
      });
    }
  };
}
```

### 14.6 Legend Behaviour

| Condition | Legend |
|---|---|
| 1 series | Hidden (auto) |
| 2–3 series | Visible (auto) |
| Explicitly requested | Always visible / always hidden |

**Indicator:** 16×2px line segment — not a dot. Mirrors the chart line.

**Showing and hiding series:** `renderLineChart()` returns `setVisible(names, message)`. Hidden series fade out, the value axis rescales smoothly to the visible series, the legend lists only visible series, and the tooltip skips hidden ones. The table keeps every series — it is the full accessible equivalent. Drive it with multi-select filter chips (§0.15).

### 14.7 Behaviour & Interaction

| Behaviour | Detail |
|---|---|
| Animation | Lines reveal left → right over `--duration-slow` (§0.7) |
| Hover | Nearest x position: cursor rule + active dots + tooltip. Lines themselves never restyle |
| Keyboard | Arrow keys step through x positions; tooltip + `<output>` announcement |
| Grid | Horizontal lines only — vertical gridlines clutter line charts |
| Missing values | `null` breaks the line. An isolated point between two gaps draws as a 3px dot |
| Dots | Off by default — enable only when individual points need emphasis |
| X labels on narrow charts | When labels would touch, every nth label is drawn (n from the widest label + 8px gap). Hover, keyboard reading and the table still give every point |

### 14.8 Constraints

| Constraint | Rule |
|---|---|
| Max series | 3 — extra series dropped with `console.warn` |
| Shared x axis | All series use the same labels in the same order |
| No direct labelling | No value labels on lines by default — use the tooltip |
| Min points | 3 — fewer can't define a meaningful line |

### 14.9 When to Use / When Not to Use

| ✅ Use when… | ❌ Do not use when… |
|---|---|
| Data is continuous over time or an ordered sequence | Data is categorical without inherent order |
| Showing a trend, growth or forecast | Comparing discrete values across categories (use Bar Chart) |
| Comparing 2–3 related series over the same period | Showing part-to-whole relationships (use Stacked Bar or Pie) |
| Emphasising rate of change | Series exceed 3 — lines overlap and become unreadable |

### 14.10 Do's & Don'ts

| ✅ Do | ❌ Don't |
|---|---|
| Use `--dv-line-primary` → `--dv-line-tertiary` in series order | Mix line tokens with the `--dv-cat-*` palette |
| Let the legend auto-appear with 2+ series | Show a legend for a single series |
| Keep gridlines horizontal only | Add vertical gridlines |
| Use dots only when individual points need emphasis | Enable dots by default |
| Use the insight slot for one clear takeaway, in 1–2 sentences | Write more than 2 sentences in the insight slot |
| Keep series count at ≤ 3 | Add a 4th series — restructure or use a table |

### 14.11 States

| State | Visual treatment |
|---|---|
| Default | Each series in its `--dv-line-*` colour; no dots |
| Hover / focus | Cursor rule + active dots (r 4) at the nearest x; tooltip |
| Dark mode | Tertiary line flips `#555555` → `#E6DCFF`; `onRedraw()` redraws |

### 14.12 Accessibility

- Shell per §0.3. Table: one row per x label, one column per series; missing values empty.
- Max 3 series keeps colour-plus-legend identification usable.
- Animation honours `prefers-reduced-motion` through `ADSChart.motion()`.

---

## 15. Insight

### 15.1 Overview

The Insight is a single short message that helps users understand what is happening in a chart. It surfaces one clear takeaway so users do not need to analyse the data themselves. This is the one insight spec for every chart — the "insight slot" in each chart's anatomy (§0.2, §12.8, §14.2, §17.2) is this component.

Every insight must:
- Be **optional** — leave it out when there is no meaningful takeaway
- Focus on **one** clear takeaway per insight item
- Be short and scannable — **1–2 sentences maximum**, plain language
- Explain trends, changes or comparisons — not repeat raw values
- **Be true for the data shown.** Check every claim against the numbers before shipping ("grew every month" is false if one month dips). On a filtered chart, the insight must hold for every filter option — or update with the filter.

Example: *"Sales peaked in Q3, driven by enterprise growth."*

### 15.2 Anatomy

```
┃ [icon]  Text — one takeaway, 1–2 sentences       ← semantic types: 4px left border
```

| Part | Spec |
|---|---|
| **Container** | `--dv-insight-bg-primary` background, padding `--space-3` (top and bottom) `--space-4` (sides), square corners |
| **Semantic border** | 4px left border in the status colour for `success`, `warning` and `critical`. None for `neutral`. Not the `card` accent bar — card accent-bar rules don't apply |
| **Icon** | 16px Material Symbols Sharp, **filled** (`icon-filled`), decorative (`aria-hidden="true"`). Gap to the text: `--space-2`. Glyph and colour by type (§15.3) |
| **Text** | 14px / 400 / 20px, `--dv-insight-text` — never smaller, never semibold |

### 15.3 Variants / Types

| Type | Meaning | Icon | Icon colour | Left border |
|---|---|---|---|---|
| `neutral` (default) | General observation | `auto_awesome` (sparkle) | `--dv-insight-icon-color` | None |
| `success` | Positive trend | `trending_up` | `--dv-insight-border-success` | 4px `--dv-insight-border-success` |
| `warning` | Something to watch | `warning` | `--dv-insight-border-warning` | 4px `--dv-insight-border-warning` |
| `critical` | Negative trend / needs attention | `trending_down` | `--dv-insight-border-critical` | 4px `--dv-insight-border-critical` |

Choose the type by **meaning**, not direction — fewer errors going down is `success`. Never an arrow or chevron icon.

### 15.4 Token Mapping

#### Light mode (`:root`)

| Element | Token | Value | Source (JSON) |
|---|---|---|---|
| Text | `--dv-insight-text` | `#202020` | `Insight.Text` |
| Headline / metric | `--dv-insight-headline` | `#000000` | `Insight.Headline` |
| Background | `--dv-insight-bg-primary` | `#FFFFFF` | `Insight.Background.Primary` |
| Neutral surface | `--dv-insight-bg-neutral` | `rgba(241,241,239,0.5)` | `Insight.Background.Neutral` (alpha=0.5) |
| Icon colour (neutral) | `--dv-insight-icon-color` | `#7500C0` | `Insight.Icon.Color` |
| Corner accent bg | `--dv-insight-corner-bg` | `#7500C0` | `Insight.Corner Icon.Background` |
| Corner accent icon | `--dv-insight-corner-icon` | `#FFFFFF` | `Insight.Corner Icon.Color` |
| Border — success | `--dv-insight-border-success` | `#167C61` | `Insight.Border.Success` |
| Border — warning | `--dv-insight-border-warning` | `#C16B02` | `Insight.Border.Warning` |
| Border — critical | `--dv-insight-border-critical` | `#D60D0D` | `Insight.Border.Critical` |
| Spacing (vertical gap between items) | `--space-2` | `8px` | `Insight.Spacing.Vertical` |

#### Dark mode (`[data-theme="dark"]`)

| Token | Value | Source (JSON) |
|---|---|---|
| `--dv-insight-text` | `#FFFFFF` | `Insight.Text` |
| `--dv-insight-headline` | `#FFFFFF` | `Insight.Headline` |
| `--dv-insight-bg-primary` | `#000000` | `Insight.Background.Primary` |
| `--dv-insight-bg-neutral` | `#202020` | `Insight.Background.Neutral` |
| `--dv-insight-icon-color` | `#C2A3FF` | `Insight.Icon.Color` (Brand/200 — lighter for dark bg) |
| `--dv-insight-corner-bg` | `#7500C0` | `Insight.Corner Icon.Background` (unchanged) |
| `--dv-insight-corner-icon` | `#FFFFFF` | `Insight.Corner Icon.Color` (unchanged) |
| `--dv-insight-border-success` | `#34D399` | `Insight.Border.Success` (lighter tint for dark bg) |
| `--dv-insight-border-warning` | `#FBBF24` | `Insight.Border.Warning` (lighter tint) |
| `--dv-insight-border-critical` | `#F87171` | `Insight.Border.Critical` (lighter tint) |

### 15.5 Markup

One class, `.dv-insight-item`, plus one type modifier: `--neutral`, `--success`, `--warning` or `--critical`.

```html
<!-- Below the chart's plot, inside the figure -->
<div class="dv-insight-item dv-insight-item--neutral">
  <span class="material-symbols-sharp icon-filled dv-insight-icon" aria-hidden="true">auto_awesome</span>
  <p class="dv-insight-copy">Sales peaked in Q3, driven by enterprise growth.</p>
</div>

<div class="dv-insight-item dv-insight-item--success">
  <span class="material-symbols-sharp icon-filled dv-insight-icon" aria-hidden="true">trending_up</span>
  <p class="dv-insight-copy">User engagement rose 20% since last week.</p>
</div>
```

### 15.6 CSS

Paste once per page, with the shell CSS (§0.4). All colours come from `--dv-insight-*` tokens, so insights flip with `[data-theme="dark"]` on their own. Load the Material Symbols Sharp font (`icons`).

```css
/* Insight (§15) — one class for every chart; the type modifier sets icon colour and left border */
.dv-insight-item {
  display: flex; align-items: flex-start; gap: var(--space-2);
  margin: var(--space-4) 0 0; padding: var(--space-3) var(--space-4);
  background: var(--dv-insight-bg-primary);
  border-radius: 0;
}
.dv-insight-icon { flex-shrink: 0; font-size: 16px; line-height: 20px; color: var(--dv-insight-icon-color); }   /* neutral: sparkle */
.dv-insight-copy { margin: 0; font: 400 14px/20px var(--font-brand); color: var(--dv-insight-text); }

/* Semantic types: 4px left border + icon in the status colour. Neutral has no border. */
.dv-insight-item--success  { border-left: 4px solid var(--dv-insight-border-success); }
.dv-insight-item--warning  { border-left: 4px solid var(--dv-insight-border-warning); }
.dv-insight-item--critical { border-left: 4px solid var(--dv-insight-border-critical); }
.dv-insight-item--success  .dv-insight-icon { color: var(--dv-insight-border-success); }
.dv-insight-item--warning  .dv-insight-icon { color: var(--dv-insight-border-warning); }
.dv-insight-item--critical .dv-insight-icon { color: var(--dv-insight-border-critical); }

/* Insight group list (§16) */
.dv-insight-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: var(--space-2); }
.dv-insight-list .dv-insight-item { margin: 0; }
```

The icon's line height matches the text's, so the icon lines up with the first line of text when the insight wraps to two lines.

### 15.7 Behaviour

- Displayed below the associated chart — inside the `<figure>`, after the plot
- Can also be used as a standalone widget independent of a chart
- The semantic border is a 4px left edge only — not a full border and not the `card` accent bar
- No interactive states — insights are read-only display elements
- Supports light and dark modes via `--dv-insight-*` tokens

### 15.8 When to Use / When Not to Use

| ✅ Use when… | ❌ Do not use when… |
|---|---|
| Highlighting a key trend or change | Repeating exact values already visible in the chart |
| Pointing out an increase or decrease | Describing every detail in the data |
| Calling attention to an important comparison | Writing long explanations or analysis |
| The chart may not be immediately obvious | The chart is already simple and self-explanatory |

### 15.9 Do's & Don'ts

| ✅ Do | ❌ Don't |
|---|---|
| Keep each insight to 1–2 sentences maximum | Write multi-sentence paragraphs |
| Use semantic type to signal meaning (`success`, `warning`, `critical`) | Apply semantic colours arbitrarily without meaning |
| Use `--dv-insight-*` tokens exclusively for all colours | Use `--color-*` foundation tokens inside insight elements |
| Use `neutral` when the trend is neither positive nor negative | Default to `success` or `critical` when the meaning is unclear |
| Place insights below the chart they refer to | Place insights above or inside the chart canvas |

### 15.10 Accessibility

- Render each insight as a `<div>` or `<p>` element — not a heading.
- Metric value and label must both be present as text — never encode the value in colour or icon alone.
- Trend arrows: the direction must be in the text ("up 20%"), not only in the icon.
- Status border colour: never the only cue — include the severity in the text (e.g. "Revenue is down 3% — at risk").
- If insights are grouped in a list, use `<ul>` + `<li>` so screen readers announce the count.

---

## 16. Insight Group

### 16.1 Overview

The Insight Group is a collection of short messages that explain what is happening in a chart. Use it when a single message is not enough. The group highlights a few important takeaways — not everything — as an easy-to-scan short list.

### 16.2 Anatomy

| Part | Description |
|---|---|
| **Container** | Card — `--dv-insight-bg-primary` background |
| **Header** | "Insights" title — `font-size: 14px; font-weight: 600` — colour: `--dv-insight-text` |
| **Corner accent** | Purple square icon block at top-right — background: `--dv-insight-corner-bg`, icon: `--dv-insight-corner-icon` |
| **Item list** | Vertical list of Insight items — gap: `--space-2` (8px) between items |
| **Each item** | A single Insight (§15) — `.dv-insight-item` with its type modifier: 16px filled icon, 14px text, 4px left border on semantic types |

### 16.3 Token Mapping

All tokens are shared with the single Insight component (§15.4).

| Element | Token | Notes |
|---|---|---|
| Container background | `--dv-insight-bg-primary` | White / black in dark mode |
| Group title text | `--dv-insight-text` | `#202020` / `#FFFFFF` |
| Corner accent background | `--dv-insight-corner-bg` | `#7500C0` — same in both modes |
| Corner accent icon | `--dv-insight-corner-icon` | `#FFFFFF` — same in both modes |
| Item-to-item gap | `--space-2` | `8px` |
| Item borders and icons (semantic) | `--dv-insight-border-success/warning/critical` | Per-item type — 4px left border, icon in the same colour (§15.3) |
| Item icon (neutral) | `--dv-insight-icon-color` | `#7500C0` light / `#C2A3FF` dark — sparkle `auto_awesome` |

### 16.4 Markup

```html
<section class="dv-insight-group" aria-labelledby="pipeline-insights-title">
  <div class="dv-insight-group-header">
    <h3 id="pipeline-insights-title">Insights</h3>
    <span class="dv-insight-corner" aria-hidden="true"><span class="material-symbols-sharp icon-filled">auto_awesome</span></span>
  </div>
  <ul class="dv-insight-list">  <!-- max 5 items, most important first -->
    <li class="dv-insight-item dv-insight-item--success">
      <span class="material-symbols-sharp icon-filled dv-insight-icon" aria-hidden="true">trending_up</span>
      <p class="dv-insight-copy">Enterprise deals grew 18% this quarter.</p>
    </li>
    <li class="dv-insight-item dv-insight-item--neutral">…</li>
    <li class="dv-insight-item dv-insight-item--critical">…</li>
  </ul>
</section>
```

### 16.5 Layout & Spacing

| Property | Value | Token |
|---|---|---|
| Container padding | `16px` | `--space-4` |
| Gap between insight items | `8px` | `--space-2` |
| Item padding | `12px 16px` | `--space-3` `--space-4` — from `.dv-insight-item` (§15.6) |
| Corner icon block size | `24×24px` | Fixed — always top-right of header row |
| Max insights in group | 5 | Hard constraint — restructure data if more needed |

### 16.6 Behaviour

- Can be placed below a chart alongside or instead of a single insight
- Can also be used as a **standalone widget** — not attached to any chart
- Item order is meaningful: most important insight first
- Each item is a single Insight and follows its type rules (§15.3). The list CSS is in §15.6
- Group title is "Insights" unless a specific use case requires another
- Supports light and dark modes via `--dv-insight-*` tokens

### 16.7 Constraints

| Constraint | Rule |
|---|---|
| Max items | 5 — do not exceed; restructure or summarise instead |
| Item length | 1–2 sentences per item |
| No raw data | No calculations, number lists or data dumps |
| No duplication | Do not repeat the same insight in different words |
| Tokens only | All colours from `--dv-insight-*` |

### 16.8 When to Use / When Not to Use

| ✅ Use when… | ❌ Do not use when… |
|---|---|
| A single message is not enough to explain the data | One clear takeaway is sufficient — use single Insight instead |
| Multiple patterns or issues are worth surfacing | You want to describe every detail in the data |
| Users need to quickly scan a short set of key points | The insights would be 6+ items — cap at 5 |

### 16.9 Do's & Don'ts

| ✅ Do | ❌ Don't |
|---|---|
| Order insights by importance — most critical first | List insights in arbitrary order |
| Keep the group to ≤ 5 items | Add 6+ items |
| Use semantic types to signal meaning | Mark every item `neutral` when meanings differ |
| Use the group as an independent widget when no chart is present | Assume it must always be coupled to a chart |
| Use `--dv-insight-corner-bg` / `--dv-insight-corner-icon` for the accent block | Hardcode `#7500C0` or `#FFFFFF` directly in styles |

### 16.10 Accessibility

- Render the list as `<ul>` with `<li>` per item — screen readers announce the count.
- Status icons are `aria-hidden="true"`; severity is in the text.
- The group title is a visible heading at the right level for the page outline.
- Reading order matches visual order top-to-bottom.

---

## 17. Pie and Donut Chart

### 17.1 Overview

The pie chart shows part-to-whole relationships by dividing a circle into proportional slices. The **donut** variant cuts a centre hole (inner radius 60% of the outer), which can hold a short summary. Best for quick, high-level comparisons — when accuracy matters, use a bar chart.

**Maximum slices:** 6. Values below 3% of the total are grouped into an "Other" slice.

### 17.2 Anatomy

| # | Part | Description |
|---|---|---|
| 1 | **Title** | `<figcaption>` |
| 2 | **Legend** | Always visible — square swatch + label, in slice order (§13) |
| 3 | **Slices** | Each proportional to its value, separated by a 1px `--dv-pie-border` stroke |
| 4 | **Centre label** | Donut only, optional — descriptor (14px / 400, `--dv-axis-text`) above a value (24px / 600, `--dv-insight-headline`). Must fit inside the hole |
| 5 | **Slice labels** | `labelled` variant only (§17.3) |
| 6 | **Insight** | Optional takeaway below the chart |

### 17.3 Variants

| Variant | Description |
|---|---|
| `pie` | Full circle. Default: no labels; legend + tooltip identify slices |
| `donut` | Centre hole, optional centre label |
| `labelled` | Opt-in, on request. Each slice shows name + %: **inside** the slice (at mid-radius, colour from `labelStyleFor()`) if it fits, otherwise **outside** with a short leader line (`--dv-axis-text`, text `--dv-pie-text`). Never omit a label. Outside labels never overlap and never leave the canvas — shrink the radius until the widest label + leader fits |

### 17.4 Token Mapping

| Element | Token | Notes |
|---|---|---|
| Slice fills | `--dv-pie-1` → `--dv-pie-6` | In order — never skip or reorder (§7.3) |
| Slice separator | `--dv-pie-border` | 1px stroke on every slice |
| Outer edge | `--dv-bar-border` | One 1px stroke around the outer circle (and the hole in a donut), so light slices stay visible on the surface (§0.13) |
| Outside label text | `--dv-pie-text` | `#202020` light / `#FFFFFF` dark |
| Inside label text | `labelStyleFor(fill)` | `--color-neutral-black` or `--color-neutral-white`, or a surface chip on mid-tones |
| Legend swatch edge | `--dv-bar-border` | 1px outline |
| Tooltip | Kit tooltip | Same as bar and line |

### 17.5 Config and data rules

```js
renderPieChart(figureEl, {
  donut: true,                                   // false = full pie
  data: [{ name: 'Direct', value: 4200 }, { name: 'Partner', value: 3100 } /* … */],
  format: function (v) { return '$' + (v / 1000).toFixed(1) + 'M'; },
  centre: { label: 'Total pipeline', value: '$7.3M' },   // donut only, optional (§17.2)
  caption: function () { return 'Pipeline by channel, USD'; },  // optional — filtered charts
  height: 260
});
```

The pie takes `centre: { label, value }` with a value you supply. The sunburst is different: it takes `data.centerLabel` (descriptor only) and draws the computed total as the value (§18.10).

The centre label is drawn on the canvas, which is hidden from screen readers — repeat
its content in the figure's visually-hidden summary ("Total pipeline is $7.3M…"). If
you call `update()` with new totals, set `config.centre.value` first so the label matches.

| Rule | Detail |
|---|---|
| **Auto-sort** | Sorted largest → smallest before render — don't pre-sort |
| **"Other" grouping** | Items below 3% of the total merge into a trailing "Other" slice |
| **Max slices** | 6 — extras dropped with `console.warn`. Merge or summarise upstream |
| **Min slices** | 2 — a single slice is meaningless; use a KPI card |
| **Complete whole** | Values must sum to a meaningful whole |
| **Percentages** | Whole numbers; rounding totals per §0.12 |
| **Table** | One row per slice in sorted order (the rows ship in the markup, so the "Other" row must be known in advance) |
| **Updates** | `update(nextData, message)` morphs every slice's angle to the new values. The first view fixes slice order, colours, legend and table order; inputs that don't match a slice name are added to "Other" |

### 17.6 Reference implementation — `renderPieChart`

```js
/* =====================================================================
   PIE / DONUT CHART — update() morphs slices to new values
   ===================================================================== */
function renderPieChart(figure, config) {
  'use strict';
  var K = ADSChart;
  var plot = figure.querySelector('.dv-plot'), canvas = plot.querySelector('canvas');
  var status = figure.querySelector('output'), tooltip = K.createTooltip();
  var HEIGHT = config.height || 260, sweep = 0, geom = null, cancelMorph = function () {};

  /* Data rules: sort largest → smallest, group < 3% into "Other", max 6.
     The first view fixes slice order and colours; updates keep them, so slices
     morph in place instead of jumping (legend and table keep that order too). */
  var firstTotal = config.data.reduce(function (s, d) { return s + d.value; }, 0);
  var sorted = config.data.slice().sort(function (a, b) { return b.value - a.value; });
  var slices = sorted.filter(function (d) { return d.value / firstTotal >= 0.03; })
    .map(function (d) { return { name: d.name, value: d.value }; });
  var otherNames = sorted.filter(function (d) { return d.value / firstTotal < 0.03; }).map(function (d) { return d.name; });
  if (otherNames.length) slices.push({ name: 'Other', value: 0 });
  if (slices.length > 6) { console.warn('Pie chart: max 6 slices — extra slices dropped'); slices = slices.slice(0, 6); }
  slices.forEach(function (s, i) { s.colorToken = '--dv-pie-' + (i + 1); });

  /* Maps a data set onto the fixed slices: named slices by name, the rest into "Other" */
  function valuesFor(dataSet) {
    var named = slices.map(function (s) { return s.name; });
    return slices.map(function (s) {
      if (s.name !== 'Other') {
        var match = dataSet.filter(function (d) { return d.name === s.name; })[0];
        return match ? match.value : 0;
      }
      return dataSet.filter(function (d) { return named.indexOf(d.name) < 0 || d.name === 'Other'; })
        .reduce(function (sum, d) { return sum + d.value; }, 0);
    });
  }
  /* Target (final) values drive the text; drawn values animate toward them */
  function setTargets(values) {
    var total = values.reduce(function (a, b) { return a + b; }, 0);
    slices.forEach(function (s, i) { s.target = values[i]; s.share = Math.round((values[i] / total) * 100); });
  }
  var firstValues = valuesFor(config.data);
  setTargets(firstValues);
  slices.forEach(function (s, i) { s.value = firstValues[i]; });

  function draw() {
    var c = K.setupCanvas(plot, canvas, HEIGHT), ctx = c.ctx;
    var cx = c.width / 2, cy = HEIGHT / 2, r = Math.min(c.width, HEIGHT) / 2 - 8;
    var inner = config.donut ? r * 0.6 : 0;
    var total = slices.reduce(function (sum, s) { return sum + s.value; }, 0) || 1;
    var angle = -Math.PI / 2;                                  // start at 12 o'clock
    geom = { cx: cx, cy: cy, r: r, inner: inner, arcs: [] };
    ctx.strokeStyle = K.token(figure, '--dv-pie-border'); ctx.lineWidth = 1;
    slices.forEach(function (s) {
      var a = (s.value / total) * Math.PI * 2 * sweep;         // sweep animates 0 → 1 on first view
      if (a > 0.0005) {
        ctx.fillStyle = K.token(figure, s.colorToken);
        ctx.beginPath();
        ctx.arc(cx, cy, r, angle, angle + a);
        ctx.arc(cx, cy, inner, angle + a, angle, true);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      geom.arcs.push({ start: angle, end: angle + a, mid: angle + a / 2 });
      angle += a;
    });
    /* One outer edge for the whole pie (and the hole's edge in a donut), §0.13 */
    if (angle > -Math.PI / 2 + 0.0005) {
      ctx.strokeStyle = K.token(figure, '--dv-bar-border');
      ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, angle); ctx.stroke();
      if (inner > 0) { ctx.beginPath(); ctx.arc(cx, cy, inner, -Math.PI / 2, angle); ctx.stroke(); }
    }
    drawCentre(ctx, cx, cy, inner);
  }

  /* Donut centre label (§17.2): descriptor (14px / 400) above a value
     (24px / 600). Must fit the hole: the value steps down to 14px, the
     descriptor wraps to two lines; if either still doesn't fit, nothing is
     drawn. Fades in after 70% of the sweep, like other canvas labels (§0.7). */
  function drawCentre(ctx, cx, cy, inner) {
    if (!config.donut || !config.centre || inner <= 0) return;
    var alpha = Math.max(0, Math.min(1, (sweep - 0.7) / 0.3));
    if (alpha === 0) return;
    var maxW = inner * 1.6;                                    // stays clear of the ring
    var valueSize = 24;
    ctx.font = K.font(figure, valueSize, 600);
    while (valueSize > 14 && ctx.measureText(config.centre.value).width > maxW) {
      valueSize -= 2; ctx.font = K.font(figure, valueSize, 600);
    }
    if (ctx.measureText(config.centre.value).width > maxW) return;
    ctx.font = K.font(figure, 14, 400);
    var lines = config.centre.label ? K.wrapText(ctx, config.centre.label, maxW) : [];
    if (lines.length > 2 || lines.some(function (l) { return ctx.measureText(l).width > maxW; })) return;
    var lineH = 20, valueH = valueSize + 4, blockH = lines.length * lineH + valueH;
    if (blockH > inner * 1.6) return;
    var y = cy - blockH / 2;
    ctx.save(); ctx.globalAlpha = alpha;
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ctx.fillStyle = K.token(figure, '--dv-axis-text');
    lines.forEach(function (line, i) { ctx.fillText(line, cx, y + i * lineH); });
    ctx.font = K.font(figure, valueSize, 600);
    ctx.fillStyle = K.token(figure, '--dv-insight-headline');
    ctx.fillText(config.centre.value, cx, y + lines.length * lineH);
    ctx.restore();
  }

  /* Which slice is under (x, y)? -1 for none (outside the ring or in the hole). */
  function hitSlice(x, y) {
    var dx = x - geom.cx, dy = y - geom.cy, dist = Math.sqrt(dx * dx + dy * dy);
    if (dist > geom.r || dist < geom.inner) return -1;
    var a = Math.atan2(dy, dx);
    if (a < -Math.PI / 2) a += Math.PI * 2;                    // match the 12 o'clock start
    for (var i = 0; i < geom.arcs.length; i++) if (a >= geom.arcs[i].start && a < geom.arcs[i].end) return i;
    return -1;
  }
  function rows(i) { return [{ label: config.format(slices[i].target) + ' · ' + slices[i].share + '%', value: '' }]; }   // one plain-text line
  function syncAccessible() {
    K.fillTable(figure.querySelector('table'), slices.map(function (s) { return [config.format(s.target), s.share + '%']; }),
                config.caption && config.caption());
  }

  /* Hover: tooltip only — no slice dims or moves. */
  canvas.addEventListener('mousemove', function (e) {
    var rect = canvas.getBoundingClientRect(), i = hitSlice(e.clientX - rect.left, e.clientY - rect.top);
    if (i < 0) { tooltip.hide(); return; }
    tooltip.show(slices[i].name, rows(i), e.clientX, e.clientY);
  });
  canvas.addEventListener('mouseleave', tooltip.hide);
  K.keyboardNav(plot, function () { return slices.length; }, function (i) {
    var rect = canvas.getBoundingClientRect(), mid = geom.arcs[i].mid, rr = (geom.r + geom.inner) / 2;
    tooltip.show(slices[i].name, rows(i), rect.left + geom.cx + Math.cos(mid) * rr, rect.top + geom.cy + Math.sin(mid) * rr);
    K.announce(status, slices[i].name + ': ' + config.format(slices[i].target) + ', ' + slices[i].share + '%');
  }, tooltip.hide);

  K.whenReady(plot, function () {
    syncAccessible();
    K.renderLegend(figure.querySelector('.dv-legend'), slices);
    var m = K.motion(figure);
    K.animate(m.duration, function (elapsed) { sweep = K.progressAt(elapsed, 0, m); draw(); });
    K.onRedraw(plot, draw);
  });

  return {
    /* New values (e.g. another metric): each slice's angle morphs from where it is now */
    update: function (nextData, message) {
      cancelMorph();
      tooltip.hide();
      var to = valuesFor(nextData), from = slices.map(function (s) { return s.value; });
      setTargets(to);
      syncAccessible();
      if (message) K.announce(status, message);
      var m = K.motion(figure, 'update');
      cancelMorph = K.animate(m.duration, function (elapsed) {
        var p = K.progressAt(elapsed, 0, m);
        slices.forEach(function (s, i) { s.value = from[i] + (to[i] - from[i]) * p; });
        draw();
      });
    }
  };
}
```

### 17.7 Legend Behaviour

A pie or donut legend is **always visible** — slices can't be self-labelled at small sizes. It may be hidden only in the `labelled` variant when every slice is labelled.

- **Indicator:** 8×8px square swatch (no radius) with `outline: 1px solid var(--dv-bar-border)` — the slices stay round, the swatch doesn't (§13.2)
- **Typography:** 14px / 400
- **Order:** sorted slice order (largest → smallest), matching the chart

### 17.8 Behaviour & Interaction

| Behaviour | Detail |
|---|---|
| **Animation** | Slices sweep clockwise from 12 o'clock over `--duration-slow` |
| **Hover** | Tooltip only — slice name, value, percentage. No slice dims, grows or moves |
| **Keyboard** | Arrow keys step through slices; tooltip at the slice midpoint + `<output>` announcement |
| **Dark mode** | `--dv-pie-*` tokens flip; `onRedraw()` redraws |
| **Responsive** | Radius fits the smaller of width and height, minus padding |

### 17.9 Constraints

| Constraint | Rule |
|---|---|
| Max slices | 6 — extras dropped with `console.warn` |
| Min slices | 2 |
| Complete whole | Values must sum to a meaningful total |
| No time series | Never for time-based or sequential data |
| No precision | Not when exact comparison matters — use Bar Chart |
| No similar values | Avoid when slices are close in size — differences are imperceptible |
| Tokens only | Slice fills from `--dv-pie-1` → `--dv-pie-6` |

### 17.10 When to Use / When Not to Use

| ✅ Use pie or donut when… | ❌ Do not use when… |
|---|---|
| Showing part-to-whole relationships | Comparing more than 6 categories |
| Displaying proportional distribution (market share, category mix) | Precise comparison is required (use Bar Chart) |
| Highlighting one or two dominant categories | Showing trends over time (use Line Chart) |
| A quick dashboard summary — donut with a centre total | Values are very similar in size |

### 17.11 Do's & Don'ts

| ✅ Do | ❌ Don't |
|---|---|
| Use `--dv-pie-1` → `--dv-pie-6` in order | Substitute `--dv-cat-*` tokens for slices |
| Always show a legend | Hide the legend unless every slice is labelled |
| Sort largest → smallest | Render slices in data-entry order |
| Group values < 3% into "Other" | Show many tiny, unreadable slices |
| Keep slices flush, separated only by the 1px `--dv-pie-border` stroke | Add gaps or explode slices |
| Show the tooltip on hover — nothing else | Dim other slices on hover |
| Test both modes for stops 1, 2, 3 and 5 | Assume the palette is identical across modes |

### 17.12 Accessibility

| Requirement | Implementation |
|---|---|
| Accessible equivalent | Hidden table: slice name, value, share |
| Don't rely on colour alone | Legend labels always present; tooltip and table name each slice |
| Keyboard | Focusable plot, arrow-key reading |
| Slice boundaries | `--dv-pie-border` separator keeps neighbouring slices distinct (WCAG 1.4.11) |

---

## 18. Additional Chart Types

These chart types come from the shared core with the Accenture.com charts team, mapped to ADS tokens for light and dark mode. Every one uses the §0 shell, the chart kit, the tooltip-only rule, the hidden data table, motion (§0.7) and text fitting (§0.10). Only what differs is listed here.

### Choosing a chart

| Question the data answers | Chart |
|---|---|
| How do categories compare? | Bar (§12) or lollipop (§18.1) |
| How has each category changed between two points? | Dumbbell (§18.2) |
| How does a value change over time? | Line (§14) |
| What share does each part have? | Pie / donut (§17), waffle (§18.6), stacked bar (§12.13) |
| How do parts compare across groups of different size? | Marimekko (§18.7) |
| How intense is a value across two dimensions? | Heatmap (§18.3) |
| How big is each part of a hierarchy? | Treemap (§18.4), sunburst (§18.10), packed circles (§18.11) |
| How do two (or three) measures relate? | Scatter / bubble (§18.5) |
| How does a profile compare across several measures? | Radar (§18.9) |
| How does a quantity flow between stages? | Sankey (§18.8) |

Prefer the simplest chart that answers the question. Sunburst, Sankey, radar and packed circles are complex — build them only when explicitly requested.

### 18.1 Lollipop chart

- **Use:** a lighter alternative to bars when there are many categories.
- **Marks:** a 1.5px stem from the zero baseline to a filled dot (radius 7px) at the value. Horizontal (stems go sideways) or vertical.
- **Colour:** single metric — stem and dot `--dv-bar-primary`; dot edge 1px `--dv-bar-border`. Multi-series — `--dv-cat-*`.
- **Labels:** category labels right-aligned left of the baseline (horizontal) or centred below it (vertical), 12px, wrapped. Value ticks shown, since value labels are hidden by default.
- **Gridlines:** none — the stems carry the reading. A 1px zero baseline in `--dv-color-inactive` anchors the stems.
- **Text fit:** category labels wrap to at most 40% of the width (max 200px); the left pad fits the widest wrapped line. Each row is at least 36px tall and grows with its wrapped lines, so the canvas height follows the content. The right pad fits the dot radius and half the last tick label.
- **Height (optional):** pass `height` to fill a panel; spare space is shared across the rows (lollipop and dumbbell).
- **Animation:** stems and dots grow from the baseline, staggered per row.
- **Table:** one row per category — category (row header), value.
- **Hover:** whole row is the hit area; tooltip shows category + value.

**Config:**

```js
renderLollipopChart(figureEl, {
  data: {
    categories: ['Financial services', 'Life sciences', 'Retail'],  // one row each, top → bottom
    values: [64, 58, null]                                          // null = missing → no stem
  },
  format: function (v) { return Math.round(v) + '%'; },
  valueLabel: 'Adoption',                                           // optional — tooltip row label (default 'Value')
  height: 240                                                       // optional — rows stretch to fill it
});
```

**Reference implementation — `renderLollipopChart`** (horizontal, single metric):

```js
/* =====================================================================
   LOLLIPOP CHART — horizontal, single metric
   ===================================================================== */
function renderLollipopChart(figure, config) {
  'use strict';
  var K = ADSChart;
  var plot = figure.querySelector('.dv-plot'), canvas = plot.querySelector('canvas');
  var status = figure.querySelector('output'), tooltip = K.createTooltip();
  var data = config.data;
  var DOT_RADIUS = 7, ROW_MIN = 36, LINE_HEIGHT = 16;
  var growth = [];                     // per-row animation progress (0–1)
  var layout = [];                     // hit areas per row, rebuilt each draw

  function isMissing(v) { return v === null || v === undefined; }

  /* Rows are measured before sizing the canvas: its height follows how the labels wrap. */
  function measureRows(width) {
    var ctx = canvas.getContext('2d');
    ctx.font = K.font(figure, 12);
    var maxLabel = Math.min(200, width * 0.4);
    var lines = data.categories.map(function (name) { return K.wrapText(ctx, name, maxLabel); });
    var labelWidth = 0;
    lines.forEach(function (l) { l.forEach(function (t) { labelWidth = Math.max(labelWidth, ctx.measureText(t).width); }); });
    var rowHeights = lines.map(function (l) { return Math.max(ROW_MIN, l.length * LINE_HEIGHT + 12); });
    return { lines: lines, labelWidth: Math.ceil(labelWidth), rowHeights: rowHeights };
  }

  function draw() {
    var width = Math.floor(Math.min(plot.clientWidth, document.documentElement.clientWidth || plot.clientWidth));
    var rowsInfo = measureRows(width);
    var padT = 8, padB = 32;
    /* Optional target height (fill the panel): spare space is shared across rows */
    var natural = padT + padB + rowsInfo.rowHeights.reduce(function (a, b) { return a + b; }, 0);
    if (config.height && config.height > natural) {
      var extra = (config.height - natural) / rowsInfo.rowHeights.length;
      rowsInfo.rowHeights = rowsInfo.rowHeights.map(function (h) { return h + extra; });
    }
    var plotBottom = padT + rowsInfo.rowHeights.reduce(function (a, b) { return a + b; }, 0);
    var c = K.setupCanvas(plot, canvas, plotBottom + padB), ctx = c.ctx;
    var axisColor = K.token(figure, '--dv-axis-text');
    var baselineColor = K.token(figure, '--dv-color-inactive');
    var markColor = K.token(figure, '--dv-bar-primary');
    var borderColor = K.token(figure, '--dv-bar-border');

    ctx.font = K.font(figure, 12);
    var maxValue = Math.max.apply(null, data.values.filter(function (v) { return !isMissing(v); }));
    var scale = K.niceScale(maxValue, 4);
    var padL = rowsInfo.labelWidth + 16;
    var padR = Math.max(DOT_RADIUS + 2, Math.ceil(ctx.measureText(config.format(scale.max)).width / 2) + 2);
    var plotW = c.width - padL - padR;
    function px(v) { return padL + (v / scale.max) * plotW; }

    /* Zero baseline */
    var baseX = Math.round(padL) + 0.5;
    ctx.strokeStyle = baselineColor; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(baseX, padT); ctx.lineTo(baseX, plotBottom); ctx.stroke();

    /* Value ticks along the bottom — no gridlines */
    ctx.fillStyle = axisColor; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    for (var t = 0; t <= scale.max + 1e-9; t += scale.step) ctx.fillText(config.format(t), px(t), plotBottom + 8);

    layout = [];
    var rowTop = padT;
    data.categories.forEach(function (name, i) {
      var h = rowsInfo.rowHeights[i], cy = rowTop + h / 2;

      /* Category label — right-aligned, wrapped, centred on its row */
      var lines = rowsInfo.lines[i], firstLineY = cy - ((lines.length - 1) * LINE_HEIGHT) / 2;
      ctx.fillStyle = axisColor; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      lines.forEach(function (line, li) { ctx.fillText(line, padL - 12, firstLineY + li * LINE_HEIGHT); });

      var v = data.values[i], tipX = padL;
      if (!isMissing(v)) {
        tipX = px(v * (growth[i] || 0));
        ctx.strokeStyle = markColor; ctx.lineWidth = 1.5;          // stem
        ctx.beginPath(); ctx.moveTo(padL, cy); ctx.lineTo(tipX, cy); ctx.stroke();
        ctx.fillStyle = markColor;                                  // dot + 1px edge
        ctx.beginPath(); ctx.arc(tipX, cy, DOT_RADIUS, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = borderColor; ctx.lineWidth = 1; ctx.stroke();
      }
      layout.push({ y: rowTop, h: h, anchorX: tipX, anchorY: cy });
      rowTop += h;
    });
  }

  function rows(i) {
    var v = data.values[i];
    return [{ label: config.valueLabel || 'Value', value: isMissing(v) ? 'No data' : config.format(v) }];
  }

  /* Hover: the whole row is the hit area. Tooltip only. */
  canvas.addEventListener('mousemove', function (e) {
    var y = e.clientY - canvas.getBoundingClientRect().top;
    var hit = -1;
    layout.forEach(function (l, i) { if (y >= l.y && y < l.y + l.h) hit = i; });
    if (hit < 0) { tooltip.hide(); return; }
    tooltip.show(data.categories[hit], rows(hit), e.clientX, e.clientY);
  });
  canvas.addEventListener('mouseleave', function () { tooltip.hide(); });

  K.keyboardNav(plot, function () { return layout.length; }, function (i) {
    var rect = canvas.getBoundingClientRect();
    tooltip.show(data.categories[i], rows(i), rect.left + layout[i].anchorX, rect.top + layout[i].anchorY);
    K.announce(status, data.categories[i] + ': ' + rows(i)[0].value);
  }, tooltip.hide);

  K.whenReady(plot, function () {
    K.fillTable(figure.querySelector('table'), data.values.map(function (v) { return [isMissing(v) ? '' : config.format(v)]; }));
    var m = K.motion(figure);
    K.animate(m.duration + m.stagger * data.categories.length, function (elapsed) {
      growth = data.categories.map(function (name, i) { return K.progressAt(elapsed, i, m); });
      draw();
    });
    K.onRedraw(plot, draw);
  });
}
```

### 18.2 Dumbbell chart

- **Use:** before / after or two-point comparison per category.
- **Marks:** two dots (radius 6px) joined by a 1px connector in `--dv-axis-text`. The connector colour never changes with direction (increase vs decrease).
- **Colour:** earlier / baseline dot `--dv-seq-a-100`, later / current dot `--dv-color-primary`. Both dots carry a 1px `--dv-bar-border` edge so the light dot is visible on a light surface. Legend names both.
- **Labels:** category labels and row sizing as lollipop. Value ticks shown along the bottom from zero.
- **Gridlines:** none.
- **Animation:** the earlier dot appears, then the connector extends — carrying the later dot — to its value.
- **Table:** one row per category — category (row header), earlier value, later value, change.
- **Hover:** the row is the hit area; tooltip shows category, both values and the change.

**Config:**

```js
renderDumbbellChart(figureEl, {
  data: {
    categories: ['Financial services', 'Life sciences'],                    // rows, top → bottom
    from: { name: '2025', colorToken: '--dv-seq-a-100',    values: [41, 35] },
    to:   { name: '2026', colorToken: '--dv-color-primary', values: [64, 58] }
  },
  format: function (v) { return Math.round(v) + '%'; },
  formatChange: function (d) { return (d > 0 ? '+' : '') + Math.round(d) + ' pts'; },  // optional — defaults to format
  height: 240                                                       // optional — rows stretch to fill it
});
```

**Reference implementation — `renderDumbbellChart`** (horizontal):

```js
/* =====================================================================
   DUMBBELL CHART — horizontal, two points per row
   ===================================================================== */
function renderDumbbellChart(figure, config) {
  'use strict';
  var K = ADSChart;
  var plot = figure.querySelector('.dv-plot'), canvas = plot.querySelector('canvas');
  var status = figure.querySelector('output'), tooltip = K.createTooltip();
  var data = config.data;
  var DOT_RADIUS = 6, ROW_MIN = 36, LINE_HEIGHT = 16;
  var growth = [];                     // per-row animation progress (0–1)
  var layout = [];                     // hit areas per row, rebuilt each draw

  function isMissing(v) { return v === null || v === undefined; }

  /* Same row measuring as the lollipop chart: canvas height follows label wrapping. */
  function measureRows(width) {
    var ctx = canvas.getContext('2d');
    ctx.font = K.font(figure, 12);
    var maxLabel = Math.min(200, width * 0.4);
    var lines = data.categories.map(function (name) { return K.wrapText(ctx, name, maxLabel); });
    var labelWidth = 0;
    lines.forEach(function (l) { l.forEach(function (t) { labelWidth = Math.max(labelWidth, ctx.measureText(t).width); }); });
    var rowHeights = lines.map(function (l) { return Math.max(ROW_MIN, l.length * LINE_HEIGHT + 12); });
    return { lines: lines, labelWidth: Math.ceil(labelWidth), rowHeights: rowHeights };
  }

  /* Filled dot with the 1px edge every mark carries (§0.13). */
  function dot(ctx, x, y, fill, edge) {
    ctx.fillStyle = fill;
    ctx.beginPath(); ctx.arc(x, y, DOT_RADIUS, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = edge; ctx.lineWidth = 1; ctx.stroke();
  }

  function draw() {
    var width = Math.floor(Math.min(plot.clientWidth, document.documentElement.clientWidth || plot.clientWidth));
    var rowsInfo = measureRows(width);
    var padT = 8, padB = 32;
    /* Optional target height (fill the panel): spare space is shared across rows */
    var natural = padT + padB + rowsInfo.rowHeights.reduce(function (a, b) { return a + b; }, 0);
    if (config.height && config.height > natural) {
      var extra = (config.height - natural) / rowsInfo.rowHeights.length;
      rowsInfo.rowHeights = rowsInfo.rowHeights.map(function (h) { return h + extra; });
    }
    var plotBottom = padT + rowsInfo.rowHeights.reduce(function (a, b) { return a + b; }, 0);
    var c = K.setupCanvas(plot, canvas, plotBottom + padB), ctx = c.ctx;
    var axisColor = K.token(figure, '--dv-axis-text');
    var baselineColor = K.token(figure, '--dv-color-inactive');
    var borderColor = K.token(figure, '--dv-bar-border');
    var fromColor = K.token(figure, data.from.colorToken), toColor = K.token(figure, data.to.colorToken);

    ctx.font = K.font(figure, 12);
    var all = data.from.values.concat(data.to.values).filter(function (v) { return !isMissing(v); });
    var scale = K.niceScale(Math.max.apply(null, all), 4);
    var padL = rowsInfo.labelWidth + 16;
    var padR = Math.max(DOT_RADIUS + 2, Math.ceil(ctx.measureText(config.format(scale.max)).width / 2) + 2);
    var plotW = c.width - padL - padR;
    function px(v) { return padL + (v / scale.max) * plotW; }

    /* Zero baseline + value ticks along the bottom — no gridlines */
    var baseX = Math.round(padL) + 0.5;
    ctx.strokeStyle = baselineColor; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(baseX, padT); ctx.lineTo(baseX, plotBottom); ctx.stroke();
    ctx.fillStyle = axisColor; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    for (var t = 0; t <= scale.max + 1e-9; t += scale.step) ctx.fillText(config.format(t), px(t), plotBottom + 8);

    layout = [];
    var rowTop = padT;
    data.categories.forEach(function (name, i) {
      var h = rowsInfo.rowHeights[i], cy = rowTop + h / 2;

      var lines = rowsInfo.lines[i], firstLineY = cy - ((lines.length - 1) * LINE_HEIGHT) / 2;
      ctx.fillStyle = axisColor; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      lines.forEach(function (line, li) { ctx.fillText(line, padL - 12, firstLineY + li * LINE_HEIGHT); });

      var a = data.from.values[i], b = data.to.values[i], p = growth[i] || 0, anchorX = padL;
      if (!isMissing(a) && !isMissing(b)) {
        var x1 = px(a), x2 = px(a + (b - a) * p);   // connector extends from the earlier value
        ctx.strokeStyle = axisColor; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(x1, cy); ctx.lineTo(x2, cy); ctx.stroke();
        if (p > 0) dot(ctx, x1, cy, fromColor, borderColor);
        if (p > 0) dot(ctx, x2, cy, toColor, borderColor);
        anchorX = Math.max(x1, x2);
      } else if (!isMissing(a) || !isMissing(b)) {
        /* Only one value: draw that dot alone, no connector */
        var only = isMissing(a) ? b : a;
        if (p > 0) dot(ctx, px(only), cy, isMissing(a) ? toColor : fromColor, borderColor);
        anchorX = px(only);
      }
      layout.push({ y: rowTop, h: h, anchorX: anchorX, anchorY: cy });
      rowTop += h;
    });
  }

  function rows(i) {
    var a = data.from.values[i], b = data.to.values[i];
    var change = isMissing(a) || isMissing(b) ? 'No data'
      : (config.formatChange ? config.formatChange(b - a) : config.format(b - a));
    return [
      { label: data.from.name, value: isMissing(a) ? 'No data' : config.format(a), color: 'var(' + data.from.colorToken + ')' },
      { label: data.to.name,   value: isMissing(b) ? 'No data' : config.format(b), color: 'var(' + data.to.colorToken + ')' },
      { label: 'Change',       value: change, color: null }
    ];
  }

  /* Hover: the whole row is the hit area. Tooltip only. */
  canvas.addEventListener('mousemove', function (e) {
    var y = e.clientY - canvas.getBoundingClientRect().top;
    var hit = -1;
    layout.forEach(function (l, i) { if (y >= l.y && y < l.y + l.h) hit = i; });
    if (hit < 0) { tooltip.hide(); return; }
    tooltip.show(data.categories[hit], rows(hit), e.clientX, e.clientY);
  });
  canvas.addEventListener('mouseleave', function () { tooltip.hide(); });

  K.keyboardNav(plot, function () { return layout.length; }, function (i) {
    var rect = canvas.getBoundingClientRect();
    tooltip.show(data.categories[i], rows(i), rect.left + layout[i].anchorX, rect.top + layout[i].anchorY);
    K.announce(status, data.categories[i] + ': ' + rows(i).map(function (r) { return r.label + ' ' + r.value; }).join(', '));
  }, tooltip.hide);

  K.whenReady(plot, function () {
    K.fillTable(figure.querySelector('table'), data.categories.map(function (name, i) {
      return rows(i).map(function (r) { return r.value === 'No data' ? '' : r.value; });
    }));
    K.renderLegend(figure.querySelector('.dv-legend'), [data.from, data.to]);
    var m = K.motion(figure);
    K.animate(m.duration + m.stagger * data.categories.length, function (elapsed) {
      growth = data.categories.map(function (name, i) { return K.progressAt(elapsed, i, m); });
      draw();
    });
    K.onRedraw(plot, draw);
  });
}
```

### 18.3 Heatmap

- **Use:** intensity across two categorical dimensions (e.g. region × quarter).
- **Cells:** square-cornered (`fillRect`), flush, separated by a 1px `--global-background-base-primary`. A 1px `--dv-bar-border` edge runs around the whole grid, so the lightest cells stay visible on a light surface.
- **Colour scale:** `--dv-seq-a-100` (lowest) → `--dv-seq-a-200` → `-300` → `-400` → `--dv-seq-a-500` (highest). Bin values into the five stops with four explicit thresholds (`thresholds: [70, 75, 80, 85]` → below 70, 70–74, 75–79, 80–84, 85 and above). Never reverse the order. A diverging scale pairs Palette A and B around a midpoint, only when the data has a meaningful centre.
- **Missing values:** the cell stays empty (surface colour); the tooltip says "No data".
- **Cell labels:** values are tooltip-only by default. When requested, label colour per cell with `labelStyleFor()`, 14px / 400, centred, clipped to the cell.
- **Legend:** always — five swatches, each named with its value range.
- **Axis labels:** row labels left (right-aligned, wrapped to 40% of the width, max 160px), column labels above the grid (centred, wrapped to the column). 12px. When a column label word is wider than its column (12 months on a phone), every nth column label is drawn; the tooltip and table still name every column.
- **Height:** pass `height` to fill the space the chart has (e.g. to match a neighbouring panel). Rows share it equally, never below 40px or their wrapped label. Without `height`, rows are 40px.
- **Animation:** cells grow from their centre, staggered by row. The reference code has no `update()`; a filtered heatmap needs one added on the §0.15 pattern (cell colours transition from the drawn state).
- **Table:** one row per grid row — row name (row header), one column per grid column.
- **Hover:** cell tooltip — row name, then column and value.

**Config:**

```js
renderHeatmap(figureEl, {
  data: {
    rows: ['North America', 'Europe'],               // top → bottom, source order
    columns: ['Q1', 'Q2', 'Q3', 'Q4'],
    values: [[78, 81, 84, 88], [82, 85, null, 87]]   // values[row][column]; null = missing
  },
  thresholds: [70, 75, 80, 85],                      // 4 ascending cut-offs → 5 colour steps
  step: 1,                                           // optional — smallest value difference, for legend ranges (70–74)
  format: function (v) { return String(Math.round(v)); },
  height: 360                                        // optional — rows stretch to fill it
});
```

**Reference implementation — `renderHeatmap`:**

```js
/* =====================================================================
   HEATMAP — rows × columns, five binned colour steps
   ===================================================================== */
function renderHeatmap(figure, config) {
  'use strict';
  var K = ADSChart;
  var plot = figure.querySelector('.dv-plot'), canvas = plot.querySelector('canvas');
  var status = figure.querySelector('output'), tooltip = K.createTooltip();
  var data = config.data, thresholds = config.thresholds;
  var STEPS = ['--dv-seq-a-100', '--dv-seq-a-200', '--dv-seq-a-300', '--dv-seq-a-400', '--dv-seq-a-500'];
  var ROW_MIN = 40, LINE_HEIGHT = 16;
  var growth = [];                     // per-row animation progress (0–1)
  var cells = [];                      // hit areas, row-major, rebuilt each draw

  function isMissing(v) { return v === null || v === undefined; }
  /* Which of the five steps a value falls into */
  function stepOf(v) { var i = 0; while (i < thresholds.length && v >= thresholds[i]) i++; return i; }

  /* Legend names describe each step's range: "Below 70", "70–74", … "85 and above" */
  function legendItems() {
    var unit = config.step || 1;   // smallest value difference — 1 for whole numbers
    return STEPS.map(function (tokenName, i) {
      var name = i === 0 ? 'Below ' + config.format(thresholds[0])
        : i === STEPS.length - 1 ? config.format(thresholds[i - 1]) + ' and above'
        : config.format(thresholds[i - 1]) + '–' + config.format(thresholds[i] - unit);
      return { name: name, colorToken: tokenName };
    });
  }

  function draw() {
    var width = Math.floor(Math.min(plot.clientWidth, document.documentElement.clientWidth || plot.clientWidth));
    var ctx = canvas.getContext('2d');
    ctx.font = K.font(figure, 12);

    /* Measure labels first — the canvas height follows how they wrap */
    var rowLines = data.rows.map(function (name) { return K.wrapText(ctx, name, Math.min(160, width * 0.4)); });
    var labelWidth = 0;
    rowLines.forEach(function (l) { l.forEach(function (t) { labelWidth = Math.max(labelWidth, ctx.measureText(t).width); }); });
    var padL = Math.ceil(labelWidth) + 12;
    var cellW = (width - padL - 1) / data.columns.length;
    var colLines = data.columns.map(function (name) { return K.wrapText(ctx, name, cellW - 8); });
    var padT = Math.max.apply(null, colLines.map(function (l) { return l.length; })) * LINE_HEIGHT + 8;
    var rowHeights = rowLines.map(function (l) { return Math.max(ROW_MIN, l.length * LINE_HEIGHT + 8); });
    var gridH = rowHeights.reduce(function (a, b) { return a + b; }, 0);

    /* Optional target height: share the spare space equally across rows */
    if (config.height && config.height - padT - 1 > gridH) {
      var extra = (config.height - padT - 1 - gridH) / data.rows.length;
      rowHeights = rowHeights.map(function (h) { return h + extra; });
      gridH = config.height - padT - 1;
    }

    var c = K.setupCanvas(plot, canvas, padT + gridH + 1);
    ctx = c.ctx;
    ctx.font = K.font(figure, 12);
    var axisColor = K.token(figure, '--dv-axis-text');

    /* Column labels — centred above each column */
    /* Many narrow columns (12 months on a phone): a single word can't wrap, so when
       the widest label word won't fit its column, draw every nth label (§0.10 —
       labels never overlap). Labels stay inside the canvas; the tooltip and the
       table still name every column. */
    ctx.fillStyle = axisColor; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    var widestWord = 0;
    colLines.forEach(function (lines) { lines.forEach(function (t) { widestWord = Math.max(widestWord, ctx.measureText(t).width); }); });
    var colEvery = Math.max(1, Math.ceil((widestWord + 8) / cellW));
    colLines.forEach(function (lines, k) {
      if (k % colEvery !== 0) return;
      lines.forEach(function (line, li) {
        var half = ctx.measureText(line).width / 2;
        var x = Math.min(Math.max(padL + k * cellW + cellW / 2, padL + half), width - half);
        ctx.fillText(line, x, li * LINE_HEIGHT);
      });
    });

    cells = [];
    var rowTop = padT;
    data.rows.forEach(function (rowName, r) {
      var h = rowHeights[r], p = growth[r] || 0;

      /* Row label — right-aligned, centred on the row */
      var firstLineY = rowTop + h / 2 - ((rowLines[r].length - 1) * LINE_HEIGHT) / 2;
      ctx.fillStyle = axisColor; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      rowLines[r].forEach(function (line, li) { ctx.fillText(line, padL - 12, firstLineY + li * LINE_HEIGHT); });

      data.columns.forEach(function (colName, k) {
        var x = padL + k * cellW, v = data.values[r][k];
        if (!isMissing(v) && p > 0) {
          /* Cell grows from its centre while animating */
          var w = cellW * p, hh = h * p;
          ctx.fillStyle = K.token(figure, STEPS[stepOf(v)]);
          ctx.fillRect(x + (cellW - w) / 2, rowTop + (h - hh) / 2, w, hh);
        }
        cells.push({ r: r, k: k, x: x, y: rowTop, w: cellW, h: h });
      });
      rowTop += h;
    });

    /* 1px separators on every inner cell boundary, then the grid's outer edge */
    ctx.strokeStyle = K.token(figure, '--global-background-base-primary'); ctx.lineWidth = 1;
    ctx.beginPath();
    for (var k = 1; k < data.columns.length; k++) {
      var gx = Math.round(padL + k * cellW) + 0.5;
      ctx.moveTo(gx, padT); ctx.lineTo(gx, padT + gridH);
    }
    var lineY = padT;
    rowHeights.slice(0, -1).forEach(function (h) {
      lineY += h;
      ctx.moveTo(padL, Math.round(lineY) + 0.5); ctx.lineTo(padL + cellW * data.columns.length, Math.round(lineY) + 0.5);
    });
    ctx.stroke();
    ctx.strokeStyle = K.token(figure, '--dv-bar-border');
    ctx.strokeRect(Math.round(padL) + 0.5, padT + 0.5, Math.round(cellW * data.columns.length) - 1, gridH);
  }

  function cellText(r, k) {
    var v = data.values[r][k];
    return isMissing(v) ? 'No data' : config.format(v);
  }

  /* Hover: one cell at a time. Tooltip only. */
  canvas.addEventListener('mousemove', function (e) {
    var rect = canvas.getBoundingClientRect(), x = e.clientX - rect.left, y = e.clientY - rect.top;
    var hit = cells.filter(function (cell) { return x >= cell.x && x < cell.x + cell.w && y >= cell.y && y < cell.y + cell.h; })[0];
    if (!hit) { tooltip.hide(); return; }
    tooltip.show(data.rows[hit.r], [{ label: data.columns[hit.k], value: cellText(hit.r, hit.k) }], e.clientX, e.clientY);
  });
  canvas.addEventListener('mouseleave', function () { tooltip.hide(); });

  /* Keyboard: arrows step through cells row by row */
  K.keyboardNav(plot, function () { return cells.length; }, function (i) {
    var cell = cells[i], rect = canvas.getBoundingClientRect();
    tooltip.show(data.rows[cell.r], [{ label: data.columns[cell.k], value: cellText(cell.r, cell.k) }],
                 rect.left + cell.x + cell.w / 2, rect.top + cell.y + cell.h / 2);
    K.announce(status, data.rows[cell.r] + ', ' + data.columns[cell.k] + ': ' + cellText(cell.r, cell.k));
  }, tooltip.hide);

  K.whenReady(plot, function () {
    K.fillTable(figure.querySelector('table'), data.values.map(function (row) {
      return row.map(function (v) { return isMissing(v) ? '' : config.format(v); });
    }));
    K.renderLegend(figure.querySelector('.dv-legend'), legendItems());
    var m = K.motion(figure);
    K.animate(m.duration + m.stagger * data.rows.length, function (elapsed) {
      growth = data.rows.map(function (name, r) { return K.progressAt(elapsed, r, m); });
      draw();
    });
    K.onRedraw(plot, draw);
  });
}
```

### 18.4 Treemap

- **Layout:** squarified. Sort tiles largest → smallest, normalise areas to the canvas area, then squarify so the tiles cover the canvas exactly. No overlaps, no collapsed tiles.
- **Tiles:** flush, square-cornered, separated by a 1px `--global-background-base-primary`. No padding or gaps.
- **Colour:** `--dv-seq-a-*` for an ordinal measure, or `--dv-cat-*` for unrelated groups. Check touching tiles against §0.13 — never `#460073` next to `#7500C0`.
- **Labels:** clipped to the tile with `ctx.clip()`. Large tile: name (wrapped, max 2 lines) + value + %. Compact tile: % only. Too small: no label (the legend, tooltip and table still carry it). Font steps from 16px down to 14px (14px on mobile) — never below 14px; padding drops from 10px to 6px on tiles narrower than 120px. Label colour from `labelStyleFor()`; weight 400.
- **Legend:** always, because small tiles go unlabelled.
- **Canvas height:** `clamp(340px, width × 0.58, 520px)` desktop; 380px below 600px.
- **Animation:** tiles grow from their centre, staggered largest first; labels fade in after 70%. On data change (`update(nextData, message)`), tiles keep their identity and move/resize to the new layout; zero-value tiles collapse to their centre and hide; labels hide during the move and fade back in after 70%. The table and legend keep the first view's order.
- **Hover:** tile tooltip with name, value and %.
- **Table:** one row per tile, in the first view's order — name (row header), value, share.

**Config:**

```js
renderTreemap(figureEl, {
  data: [                                            // any order — sorted largest → smallest
    { name: 'Compute', value: 4200, colorToken: '--dv-cat-1' },
    { name: 'Storage', value: 2600, colorToken: '--dv-cat-2' }
  ],
  format: function (v) { return '$' + (v / 1000).toFixed(1) + 'M'; },
  caption: function () { return 'Cloud spend by service, USD'; }   // optional — filtered charts
});
```

**Reference implementation — `renderTreemap`** (squarified):

```js
/* =====================================================================
   TREEMAP — squarified layout, labels fitted per tile,
   update() moves and resizes every tile to its new place
   ===================================================================== */
function renderTreemap(figure, config) {
  'use strict';
  var K = ADSChart;
  var plot = figure.querySelector('.dv-plot'), canvas = plot.querySelector('canvas');
  var status = figure.querySelector('output'), tooltip = K.createTooltip();
  var growth = [];                     // per-tile entrance progress (0–1)
  var tiles = [];                      // tiles as drawn this frame (for hover / keyboard)
  var morph = null;                    // { from: { name: rect }, p } while an update animates
  var cancelMorph = function () {};

  /* Items keep their identity (by name) across updates. The table and legend keep
     the first view's order; the layout re-sorts by value every time. */
  var items = config.data.map(function (d) { return { name: d.name, value: d.value, colorToken: d.colorToken }; });
  var tableOrder = items.slice().sort(function (a, b) { return b.value - a.value; });
  var total = 0;
  function computeShares() {
    total = items.reduce(function (sum, d) { return sum + Math.max(0, d.value); }, 0);
    items.forEach(function (d) { d.share = Math.round((d.value / total) * 100); });
  }
  computeShares();

  /* Squarified layout (Bruls et al.): fill rows along the shorter side,
     adding tiles while it keeps their aspect ratios closer to square. */
  function worstRatio(row, side) {
    var sum = 0, max = 0, min = Infinity;
    row.forEach(function (t) { sum += t.area; max = Math.max(max, t.area); min = Math.min(min, t.area); });
    return Math.max((side * side * max) / (sum * sum), (sum * sum) / (side * side * min));
  }
  function squarify(width, height) {
    var live = items.filter(function (d) { return d.value > 0; }).sort(function (a, b) { return b.value - a.value; });
    var scale = (width * height) / total;          // normalise areas to the canvas
    var rest = live.map(function (d) { return { item: d, area: d.value * scale }; });
    var box = { x: 0, y: 0, w: width, h: height }, out = [];
    while (rest.length) {
      var side = Math.min(box.w, box.h), row = [rest[0]], i = 1;
      while (i < rest.length && worstRatio(row.concat(rest[i]), side) <= worstRatio(row, side)) { row.push(rest[i]); i++; }
      rest = rest.slice(i);
      var rowArea = row.reduce(function (s, t) { return s + t.area; }, 0);
      if (box.w >= box.h) {                         // row becomes a column on the left
        var colW = rowArea / box.h, y = box.y;
        row.forEach(function (t) { var h = t.area / colW; out.push({ item: t.item, x: box.x, y: y, w: colW, h: h }); y += h; });
        box = { x: box.x + colW, y: box.y, w: box.w - colW, h: box.h };
      } else {                                      // row runs along the top
        var rowH = rowArea / box.w, x = box.x;
        row.forEach(function (t) { var w = t.area / rowH; out.push({ item: t.item, x: x, y: box.y, w: w, h: rowH }); x += w; });
        box = { x: box.x, y: box.y + rowH, w: box.w, h: box.h - rowH };
      }
    }
    return out;
  }

  /* Finds the largest label that fits the tile: name (≤ 2 lines) + value + %,
     then % only, then nothing. Font steps 16 → 14px (14px only on mobile) —
     never below 14px (accessibility §3: 12px is for axis labels only). */
  function fitLabel(ctx, tile, mobile) {
    var pad = tile.w < 120 ? 6 : 10, sizes = mobile ? [14] : [16, 14];
    var valueText = config.format(tile.item.value) + ' · ' + tile.item.share + '%';
    for (var s = 0; s < sizes.length; s++) {
      ctx.font = K.font(figure, sizes[s]);
      var lines = K.wrapText(ctx, tile.item.name, tile.w - pad * 2);
      if (lines.length > 2) continue;
      var widest = Math.max.apply(null, lines.concat(valueText).map(function (t) { return ctx.measureText(t).width; }));
      var lineH = Math.round(sizes[s] * 1.25);
      if (widest <= tile.w - pad * 2 && (lines.length + 1) * lineH <= tile.h - pad * 2) {
        return { full: true, size: sizes[s], lines: lines, valueText: valueText, lineH: lineH, pad: pad };
      }
    }
    ctx.font = K.font(figure, 14);
    var pct = tile.item.share + '%';
    if (ctx.measureText(pct).width + 12 <= tile.w && 30 <= tile.h) return { full: false, size: 14, text: pct };
    return null;
  }

  function lerp(a, b, p) { return a + (b - a) * p; }

  function draw() {
    var width = Math.floor(Math.min(plot.clientWidth, document.documentElement.clientWidth || plot.clientWidth));
    var mobile = width < 600;
    var height = mobile ? 380 : Math.round(Math.max(340, Math.min(width * 0.58, 520)));
    var c = K.setupCanvas(plot, canvas, height), ctx = c.ctx;
    var separatorColor = K.token(figure, '--global-background-base-primary');
    var target = squarify(c.width, height);

    /* During an update, every tile is interpolated from where it was to where
       it is going. Tiles that drop to zero collapse to their centre. */
    var drawn = target.map(function (t) {
      if (!morph) return t;
      var from = morph.from[t.item.name] || { x: t.x + t.w / 2, y: t.y + t.h / 2, w: 0, h: 0 };
      return { item: t.item, x: lerp(from.x, t.x, morph.p), y: lerp(from.y, t.y, morph.p), w: lerp(from.w, t.w, morph.p), h: lerp(from.h, t.h, morph.p) };
    });
    if (morph) {
      Object.keys(morph.from).forEach(function (name) {
        if (target.some(function (t) { return t.item.name === name; })) return;
        var f = morph.from[name], item = items.filter(function (d) { return d.name === name; })[0], q = 1 - morph.p;
        drawn.push({ item: item, x: f.x + (f.w * (1 - q)) / 2, y: f.y + (f.h * (1 - q)) / 2, w: f.w * q, h: f.h * q, leaving: true });
      });
    }
    tiles = drawn.filter(function (t) { return !t.leaving; });

    drawn.forEach(function (tile) {
      var entrance = growth[tableOrder.indexOf(tile.item)];
      var p = entrance === undefined ? 1 : entrance;
      if (p <= 0 || tile.w < 0.5 || tile.h < 0.5) return;
      var fill = K.token(figure, tile.item.colorToken);

      /* Tile grows from its centre on first view; flush, square corners, 1px separator */
      var w = tile.w * p, h = tile.h * p, x = tile.x + (tile.w - w) / 2, y = tile.y + (tile.h - h) / 2;
      ctx.fillStyle = fill;
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = separatorColor; ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, Math.max(0, w - 1), Math.max(0, h - 1));

      /* Labels fade in after 70% — of the entrance, or of the update's morph */
      var labelProgress = morph ? Math.min(p, morph.p) : p;
      var label = labelProgress > 0.7 && !tile.leaving ? fitLabel(ctx, tile, mobile) : null;
      if (!label) return;
      ctx.save();
      ctx.beginPath(); ctx.rect(tile.x, tile.y, tile.w, tile.h); ctx.clip();
      ctx.globalAlpha = (labelProgress - 0.7) / 0.3;
      var style = K.labelStyleFor(figure, fill);   // { color, chip } — chip on mid-tone fills
      ctx.font = K.font(figure, label.size);
      if (label.full) {
        var lines = label.lines.concat(label.valueText);
        if (style.chip) {
          var chipW = Math.max.apply(null, lines.map(function (t) { return ctx.measureText(t).width; })) + 8;
          ctx.fillStyle = style.chip;
          ctx.fillRect(tile.x + label.pad - 4, tile.y + label.pad - 2, chipW, lines.length * label.lineH + 4);
        }
        ctx.fillStyle = style.color; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
        lines.forEach(function (line, li) {
          ctx.fillText(line, tile.x + label.pad, tile.y + label.pad + li * label.lineH);
        });
      } else {
        var cx = tile.x + tile.w / 2, cy = tile.y + tile.h / 2;
        if (style.chip) {
          var compactW = ctx.measureText(label.text).width + 8;
          ctx.fillStyle = style.chip;
          ctx.fillRect(cx - compactW / 2, cy - 10, compactW, 20);
        }
        ctx.fillStyle = style.color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(label.text, cx, cy);
      }
      ctx.restore();
    });

    /* 1px edge around the whole map */
    ctx.strokeStyle = K.token(figure, '--dv-bar-border'); ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 0.5, c.width - 1, height - 1);
  }

  function rows(item) { return [{ label: config.format(item.value) + ' · ' + item.share + '%', value: '' }]; }   // one plain-text line
  function syncAccessible() {
    /* Table rows ship in the markup in the first view's order — fixed across updates */
    K.fillTable(figure.querySelector('table'), tableOrder.map(function (d) { return [config.format(d.value), d.share + '%']; }),
                config.caption && config.caption());
  }

  /* Hover: tile under the cursor. Tooltip only. */
  canvas.addEventListener('mousemove', function (e) {
    var rect = canvas.getBoundingClientRect(), x = e.clientX - rect.left, y = e.clientY - rect.top;
    var hit = tiles.filter(function (t) { return x >= t.x && x < t.x + t.w && y >= t.y && y < t.y + t.h; })[0];
    if (!hit) { tooltip.hide(); return; }
    tooltip.show(hit.item.name, rows(hit.item), e.clientX, e.clientY);
  });
  canvas.addEventListener('mouseleave', function () { tooltip.hide(); });

  K.keyboardNav(plot, function () { return tiles.length; }, function (i) {
    var t = tiles[i], rect = canvas.getBoundingClientRect();
    tooltip.show(t.item.name, rows(t.item), rect.left + t.x + t.w / 2, rect.top + t.y + t.h / 2);
    K.announce(status, t.item.name + ': ' + config.format(t.item.value) + ', ' + t.item.share + '%');
  }, tooltip.hide);

  K.whenReady(plot, function () {
    syncAccessible();
    K.renderLegend(figure.querySelector('.dv-legend'), tableOrder);
    var m = K.motion(figure);
    K.animate(m.duration + m.stagger * tableOrder.length, function (elapsed) {
      growth = tableOrder.map(function (d, i) { return K.progressAt(elapsed, i, m); });
      draw();
    });
    K.onRedraw(plot, draw);
  });

  return {
    /* New values: tiles keep their identity and move / resize to the new layout */
    update: function (nextData, message) {
      cancelMorph();
      tooltip.hide();
      var from = {};
      tiles.forEach(function (t) { from[t.item.name] = { x: t.x, y: t.y, w: t.w, h: t.h }; });
      nextData.forEach(function (d) {
        var item = items.filter(function (it) { return it.name === d.name; })[0];
        if (item) item.value = d.value;
      });
      computeShares();
      syncAccessible();
      if (message) K.announce(status, message);
      var m = K.motion(figure, 'update');
      morph = { from: from, p: 0 };
      cancelMorph = K.animate(m.duration, function (elapsed) {
        morph.p = K.progressAt(elapsed, 0, m);
        draw();
        if (morph.p >= 1) { morph = null; draw(); }
      });
    }
  };
}
```

### 18.5 Scatter and bubble chart

- **Marks:** dots (radius 5px) or bubbles, fill `--dv-cat-*` by group (single group: `--dv-color-primary`), 1px `--dv-bar-border` edge, no transparency.
- **Gridlines:** horizontal and vertical, dashed `4 3`, 1px `--dv-color-inactive` — both axes are measures. It is the only chart with gridlines in both directions; elsewhere gridlines follow the value axis only (horizontal bars get vertical ones).
- **Axes:** both axes carry a descriptive title (e.g. "Revenue (USD millions)"), since both are measures.
- **Bubble size:** area (not radius) is proportional to the third value. Always include a **size legend** below the chart: three bubbles (small, medium, large) at their real scaled radii, filled `--dv-color-inactive`, each labelled, prefixed with "Bubble size = revenue:".
- **Point labels:** only when requested — above the bubble centre by default, beside it (right) when space is tight. Never inside or below. 14px / 400, `--dv-axis-text`.
- **Quadrants:** only when requested — a short label in each outer corner of the plot on a solid `--dv-insight-bg-primary` pill, 14px. No separate quadrant legend.
- **Scales:** both axes start at 0 with 10% headroom above the largest value, so no bubble is clipped at the edge. The right pad fits the largest bubble radius.
- **Axis titles placement:** the y title is horizontal text above the plot, left-aligned; the x title is centred below the x ticks. Never rotated.
- **Bubble radius:** maximum 28px (18px below 600px); area proportional to the size value. Draw largest first so small bubbles sit on top.
- **Animation:** points scale out from radius 0.
- **Table:** one row per point — point name (row header), group, x, y, and size for a bubble chart.
- **Missing values:** a point with no x or y (or no size, in a bubble chart) can't be placed, and the reference code doesn't check for it. Leave such points out of `data.points` and the table rows, and say so in the summary.
- **Hover:** the point under the cursor, or within 12px of its edge — the smallest wins where bubbles overlap. Tooltip: name, group, both values and the size value.
- **Keyboard:** arrows step through points in data order.

**Config:**

```js
renderScatterChart(figureEl, {
  data: {
    groups: [{ name: 'Americas', colorToken: '--dv-cat-1' }, { name: 'EMEA', colorToken: '--dv-cat-2' }],
    points: [                                         // group = index into groups
      { name: 'Cloud services', group: 0, x: 12.4, y: 18, size: 42 },
      { name: 'Consulting',     group: 1, x: 11.2, y: 6,  size: 61 }
    ]
  },
  xTitle: 'Revenue (USD billions)', yTitle: 'Revenue growth (%)', sizeTitle: 'Headcount (thousands)',
  formatX: function (v) { return '$' + (v % 1 ? v.toFixed(1) : v) + 'B'; },   // $12.4B, but $5B on ticks
  formatY: function (v) { return Math.round(v) + '%'; },
  formatSize: function (v) { return Math.round(v) + 'k'; },   // omit sizeTitle + size for a plain scatter
  height: 360
});
```

The figure also ships an empty `<div class="dv-size-legend" aria-hidden="true"></div>` after the plot — the renderer fills it. It is `aria-hidden` because the table carries the size values.

**Reference implementation — `renderScatterChart`** (scatter or bubble):

```js
/* =====================================================================
   SCATTER / BUBBLE CHART — x, y, optional size, colour by group
   ===================================================================== */
function renderScatterChart(figure, config) {
  'use strict';
  var K = ADSChart;
  var plot = figure.querySelector('.dv-plot'), canvas = plot.querySelector('canvas');
  var status = figure.querySelector('output'), tooltip = K.createTooltip();
  var sizeLegend = figure.querySelector('.dv-size-legend');
  var HEIGHT = config.height || 360, data = config.data;
  var isBubble = !!config.sizeTitle;
  var growth = 0, marks = [], legendRadius = null;

  var maxX = Math.max.apply(null, data.points.map(function (p) { return p.x; }));
  var maxY = Math.max.apply(null, data.points.map(function (p) { return p.y; }));
  var maxSize = isBubble ? Math.max.apply(null, data.points.map(function (p) { return p.size; })) : 0;

  /* Area — not radius — is proportional to the size value */
  function radiusFor(size, maxR) { return isBubble ? Math.max(4, maxR * Math.sqrt(size / maxSize)) : 5; }

  /* Size legend: three reference bubbles at their real radii, in HTML below the chart.
     Reference values round to one significant figure (15.3 → 20, 61 → 60). */
  function niceRound(v) { var mag = Math.pow(10, Math.floor(Math.log10(v))); return Math.round(v / mag) * mag; }
  function renderSizeLegend(maxR) {
    if (!isBubble || !sizeLegend || legendRadius === maxR) return;
    legendRadius = maxR;
    sizeLegend.textContent = '';
    sizeLegend.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px;margin-top:16px;' +
      'font-size:14px;line-height:20px;color:var(--dv-axis-text)';
    var intro = document.createElement('span');
    intro.textContent = 'Bubble size = ' + config.sizeTitle.toLowerCase() + ':';
    sizeLegend.appendChild(intro);
    [0.25, 0.5, 1].forEach(function (f) {
      var value = niceRound(maxSize * f), d = radiusFor(value, maxR) * 2;
      var item = document.createElement('span');
      item.style.cssText = 'display:inline-flex;align-items:center;gap:8px';
      var bubble = document.createElement('span');
      bubble.style.cssText = 'display:inline-block;border-radius:50%;width:' + d + 'px;height:' + d + 'px;' +
        'background:var(--dv-color-inactive);outline:1px solid var(--dv-bar-border)';
      item.appendChild(bubble);
      item.appendChild(document.createTextNode(config.formatSize(value)));
      sizeLegend.appendChild(item);
    });
  }

  function draw() {
    var c = K.setupCanvas(plot, canvas, HEIGHT), ctx = c.ctx;
    var maxR = isBubble ? (c.width < 600 ? 18 : 28) : 5;
    var axisColor = K.token(figure, '--dv-axis-text');
    var gridColor = K.token(figure, '--dv-color-inactive');
    var borderColor = K.token(figure, '--dv-bar-border');
    renderSizeLegend(maxR);

    /* 10% headroom so no bubble touches the edge */
    var xs = K.niceScale(maxX * 1.1, 4), ys = K.niceScale(maxY * 1.1, 4);
    ctx.font = K.font(figure, 12);
    var tickW = 0;
    for (var t = 0; t <= ys.max + 1e-9; t += ys.step) tickW = Math.max(tickW, ctx.measureText(config.formatY(t)).width);
    var lastXTick = ctx.measureText(config.formatX(xs.max)).width / 2;
    var padL = Math.ceil(tickW) + 8, padT = 28, padB = 52, padR = Math.ceil(Math.max(maxR, lastXTick)) + 4;
    var plotW = c.width - padL - padR, plotH = HEIGHT - padT - padB, baseY = padT + plotH;
    function px(v) { return padL + (v / xs.max) * plotW; }
    function py(v) { return baseY - (v / ys.max) * plotH; }

    /* Axis titles — horizontal, never rotated, 14px */
    ctx.font = K.font(figure, 14);
    ctx.fillStyle = axisColor; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText(config.yTitle, 0, 0);
    ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
    ctx.fillText(config.xTitle, padL + plotW / 2, HEIGHT);
    ctx.font = K.font(figure, 12);                 // ticks: axis text, 12px

    /* Gridlines both ways (scatter is the one chart that allows vertical ones) + ticks */
    ctx.strokeStyle = gridColor; ctx.lineWidth = 1; ctx.setLineDash([4, 3]);
    ctx.beginPath();
    for (var ty = 0; ty <= ys.max + 1e-9; ty += ys.step) { var gy = Math.round(py(ty)) + 0.5; ctx.moveTo(padL, gy); ctx.lineTo(padL + plotW, gy); }
    for (var tx = 0; tx <= xs.max + 1e-9; tx += xs.step) { var gx = Math.round(px(tx)) + 0.5; ctx.moveTo(gx, padT); ctx.lineTo(gx, baseY); }
    ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = axisColor;
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    for (ty = 0; ty <= ys.max + 1e-9; ty += ys.step) ctx.fillText(config.formatY(ty), padL - 8, py(ty));
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    for (tx = 0; tx <= xs.max + 1e-9; tx += xs.step) ctx.fillText(config.formatX(tx), px(tx), baseY + 8);

    /* Points — largest first so smaller bubbles sit on top */
    marks = data.points.map(function (p, i) { return { i: i, x: px(p.x), y: py(p.y), r: radiusFor(p.size, maxR) }; });
    marks.slice().sort(function (a, b) { return b.r - a.r; }).forEach(function (m) {
      var r = m.r * growth;
      if (r <= 0) return;
      ctx.fillStyle = K.token(figure, data.groups[data.points[m.i].group].colorToken);
      ctx.beginPath(); ctx.arc(m.x, m.y, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = borderColor; ctx.lineWidth = 1; ctx.stroke();
    });
  }

  function rows(i) {
    var p = data.points[i], g = data.groups[p.group];
    var out = [{ label: g.name, value: '', color: 'var(' + g.colorToken + ')' },
               { label: config.xTitle, value: config.formatX(p.x) },
               { label: config.yTitle, value: config.formatY(p.y) }];
    if (isBubble) out.push({ label: config.sizeTitle, value: config.formatSize(p.size) });
    return out;
  }

  /* Hover: inside a mark or within 12px of its edge; smallest mark wins on overlap */
  canvas.addEventListener('mousemove', function (e) {
    var rect = canvas.getBoundingClientRect(), x = e.clientX - rect.left, y = e.clientY - rect.top;
    var hit = null;
    marks.forEach(function (m) {
      var d = Math.sqrt((x - m.x) * (x - m.x) + (y - m.y) * (y - m.y));
      if (d <= m.r + 12 && (!hit || m.r < hit.r)) hit = m;
    });
    if (!hit) { tooltip.hide(); return; }
    tooltip.show(data.points[hit.i].name, rows(hit.i), e.clientX, e.clientY);
  });
  canvas.addEventListener('mouseleave', function () { tooltip.hide(); });

  K.keyboardNav(plot, function () { return marks.length; }, function (i) {
    var m = marks[i], rect = canvas.getBoundingClientRect();
    tooltip.show(data.points[i].name, rows(i), rect.left + m.x, rect.top + m.y);
    K.announce(status, data.points[i].name + ', ' + rows(i).map(function (r) { return (r.label + ' ' + r.value).trim(); }).join(', '));
  }, tooltip.hide);

  K.whenReady(plot, function () {
    K.fillTable(figure.querySelector('table'), data.points.map(function (p) {
      var cells = [data.groups[p.group].name, config.formatX(p.x), config.formatY(p.y)];
      if (isBubble) cells.push(config.formatSize(p.size));
      return cells;
    }));
    K.renderLegend(figure.querySelector('.dv-legend'), data.groups.length > 1 ? data.groups : []);
    var m = K.motion(figure);
    K.animate(m.duration, function (elapsed) { growth = K.progressAt(elapsed, 0, m); draw(); });
    K.onRedraw(plot, draw);
  });
}
```

### 18.6 Waffle chart

- **Use:** a single share (or a few shares) as a countable 10 × 10 grid.
- **Cells:** square, evenly spaced with a consistent gap (2px), `fillRect`.
- **Colour:** filled cells `--dv-color-primary` (or `--dv-cat-*` per part); empty cells `--dv-color-inactive`.
- **Fill order:** row by row from the top-left, so the count is easy to read.
- **Animation:** cells fill in order, staggered.
- **Table:** one row per part, the remainder last — name (row header), share.
- **Hover:** tooltip with the part name, value and %, for any cell of that part.
- **Values:** whole-number percentages; each part fills that many cells. The remainder (100 − the parts) stays as empty `--dv-color-inactive` cells and is named in the legend, tooltip and table (e.g. "Never").
- **Edges:** every cell, filled or empty, carries a 1px `--dv-bar-border` edge so the empty cells stay visible on any surface.
- **Size:** the grid is square, centred, 320px by default. Pass `size` to fill the space the chart has (e.g. to match a neighbouring panel); the grid is never wider than the plot.
- **Keyboard:** arrows step through the parts, then the remainder.

**Config:**

```js
renderWaffleChart(figureEl, {
  data: [                                              // whole-number %, fill order
    { name: 'Daily',  value: 23, colorToken: '--dv-seq-a-500' },
    { name: 'Weekly', value: 41, colorToken: '--dv-seq-a-300' }
  ],
  remainderName: 'Never',                              // the empty cells (100 − 64 = 36); default 'Other'
  valueLabel: 'Share',                                 // optional — tooltip row label (default 'Share')
  size: 320
});
```

**Reference implementation — `renderWaffleChart`:**

```js
/* =====================================================================
   WAFFLE CHART — 10 × 10 grid, one cell = 1%
   ===================================================================== */
function renderWaffleChart(figure, config) {
  'use strict';
  var K = ADSChart;
  var plot = figure.querySelector('.dv-plot'), canvas = plot.querySelector('canvas');
  var status = figure.querySelector('output'), tooltip = K.createTooltip();
  var GRID = 10, GAP = 2;
  var elapsedMs = 0, layout = null;

  /* Parts fill whole cells in reading order; the remainder stays empty */
  var parts = config.data.map(function (d) { return { name: d.name, value: Math.round(d.value), colorToken: d.colorToken }; });
  var used = parts.reduce(function (sum, d) { return sum + d.value; }, 0);
  var entries = parts.slice();
  if (used < 100) entries.push({ name: config.remainderName || 'Other', value: 100 - used, colorToken: '--dv-color-inactive', empty: true });
  var owner = [];                      // owner[cell] = index into entries
  entries.forEach(function (entry, ei) {
    for (var k = 0; k < entry.value && owner.length < 100; k++) owner.push(ei);
  });

  function draw() {
    var width = Math.floor(Math.min(plot.clientWidth, document.documentElement.clientWidth || plot.clientWidth));
    var side = Math.min(width, config.size || 320);
    var c = K.setupCanvas(plot, canvas, side), ctx = c.ctx;
    var cell = (side - GAP * (GRID - 1)) / GRID, x0 = Math.floor((c.width - side) / 2);
    var emptyColor = K.token(figure, '--dv-color-inactive'), borderColor = K.token(figure, '--dv-bar-border');
    var m = K.motion(figure), perCell = m.duration / 100;   // the grid fills within one duration
    layout = { x0: x0, cell: cell };

    owner.forEach(function (ei, i) {
      var x = x0 + (i % GRID) * (cell + GAP), y = Math.floor(i / GRID) * (cell + GAP);
      ctx.fillStyle = emptyColor;                            // empty grid shows first…
      ctx.fillRect(x, y, cell, cell);
      if (!entries[ei].empty) {                              // …then part cells grow in, in order
        var p = m.duration === 0 ? 1 : Math.max(0, Math.min(1, (elapsedMs - i * perCell) / (m.duration * 0.3)));
        var size = cell * m.ease(p);
        if (size > 0) {
          ctx.fillStyle = K.token(figure, entries[ei].colorToken);
          ctx.fillRect(x + (cell - size) / 2, y + (cell - size) / 2, size, size);
        }
      }
      ctx.strokeStyle = borderColor; ctx.lineWidth = 1;     // every cell keeps a 1px edge
      ctx.strokeRect(x + 0.5, y + 0.5, cell - 1, cell - 1);
    });
  }

  function rows(ei) { return [{ label: config.valueLabel || 'Share', value: entries[ei].value + '%' }]; }

  /* Hover: any cell names its part. Gaps between cells show nothing. */
  canvas.addEventListener('mousemove', function (e) {
    if (!layout) return;
    var rect = canvas.getBoundingClientRect(), x = e.clientX - rect.left - layout.x0, y = e.clientY - rect.top;
    var step = layout.cell + GAP, col = Math.floor(x / step), row = Math.floor(y / step);
    var inCell = x >= 0 && y >= 0 && col < GRID && row < GRID && x - col * step <= layout.cell && y - row * step <= layout.cell;
    if (!inCell) { tooltip.hide(); return; }
    var ei = owner[row * GRID + col];
    tooltip.show(entries[ei].name, rows(ei), e.clientX, e.clientY);
  });
  canvas.addEventListener('mouseleave', function () { tooltip.hide(); });

  /* Keyboard: one stop per part (not per cell); tooltip at the part's first cell */
  K.keyboardNav(plot, function () { return entries.length; }, function (ei) {
    var first = owner.indexOf(ei), rect = canvas.getBoundingClientRect(), step = layout.cell + GAP;
    tooltip.show(entries[ei].name, rows(ei),
                 rect.left + layout.x0 + (first % GRID) * step + layout.cell / 2, rect.top + Math.floor(first / GRID) * step + layout.cell / 2);
    K.announce(status, entries[ei].name + ': ' + entries[ei].value + '%');
  }, tooltip.hide);

  K.whenReady(plot, function () {
    K.fillTable(figure.querySelector('table'), entries.map(function (d) { return [d.value + '%']; }));
    K.renderLegend(figure.querySelector('.dv-legend'), entries);
    var m = K.motion(figure);
    K.animate(m.duration * 1.3, function (elapsed) { elapsedMs = elapsed; draw(); });
    K.onRedraw(plot, draw);
  });
}
```

### 18.7 Marimekko chart

- **Columns:** width proportional to each column's share of the total; together they fill 100% of the width. Every column is 100% tall, stacked with its segments. A 2px gap between columns.
- **Colour:** `--dv-seq-a-*` light → dark for segments, same order in every column. Cells flush with a 1px `--global-background-base-primary`.
- **Column headers:** horizontal, centred above each column — name on the first line, total value or % below. Never rotated; widen the chart or wrap instead. If a word or the total still doesn't fit a narrow column, that column's header is left out — it never spills onto a neighbour. The tooltip and table still name it.
- **Segment labels:** clipped to their cell. Tall + wide: name + %. Compact: % only. Too small: omitted (tooltip and table carry it). Colour from `labelStyleFor()`.
- **Legend:** vertical, right of the chart, each item aligned to the middle of its segment in the last column. **Library exception to §13.1:** on desktop this legend is drawn on the canvas, because each item must line up with a segment; it is hidden from assistive tech with the canvas, and the table names every segment. Below 600px it is the standard HTML legend.
- **Text fit:** the top pad fits two lines of header text; the right pad fits the longest legend label.
- **Animation:** cells grow up from the baseline; headers and legend fade in after 70%.
- **Table:** one row per column — column (row header), one cell per segment, then the column total.
- **Mobile (below 600px):** the right-hand legend moves to the standard HTML legend above the chart, so the columns keep the full width.
- **Legend collisions:** right-hand legend items keep at least 20px between them; when thin segments would overlap, items push apart and stay inside the canvas.
- **Hover:** the whole column is the hit area; the tooltip lists every segment top to bottom with value and share of the column.

**Config:**

```js
renderMarimekkoChart(figureEl, {
  data: {
    segments: [                                        // bottom → top, same in every column
      { name: 'IaaS', colorToken: '--dv-seq-a-100' },
      { name: 'SaaS', colorToken: '--dv-seq-a-500' }
    ],
    columns: [                                         // width follows each column's total
      { name: 'North America', values: [70, 110] },
      { name: 'Europe',        values: [35, 75] }
    ]
  },
  format: function (v) { return '$' + Math.round(v) + 'B'; },
  height: 360
});
```

**Reference implementation — `renderMarimekkoChart`:**

```js
/* =====================================================================
   MARIMEKKO CHART — column width = total, segment height = share
   ===================================================================== */
function renderMarimekkoChart(figure, config) {
  'use strict';
  var K = ADSChart;
  var plot = figure.querySelector('.dv-plot'), canvas = plot.querySelector('canvas');
  var status = figure.querySelector('output'), tooltip = K.createTooltip();
  var legendList = figure.querySelector('.dv-legend');
  var HEIGHT = config.height || 360, GAP = 2, data = config.data;
  var growth = [], fade = 0, layout = [], htmlLegendShown = null;

  function isMissing(v) { return v === null || v === undefined; }
  var totals = data.columns.map(function (col) {
    return col.values.reduce(function (sum, v) { return sum + (v || 0); }, 0);
  });
  var grandTotal = totals.reduce(function (a, b) { return a + b; }, 0);
  function share(ci, si) { return Math.round((data.columns[ci].values[si] / totals[ci]) * 100); }

  /* Fits a 14px label inside a cell: name + %, then % only, then nothing */
  function fitCellLabel(ctx, name, pct, w, h) {
    ctx.font = K.font(figure, 14);
    if (Math.max(ctx.measureText(name).width, ctx.measureText(pct).width) + 12 <= w && h >= 46) return [name, pct];
    if (ctx.measureText(pct).width + 12 <= w && h >= 26) return [pct];
    return null;
  }

  function draw() {
    var width = Math.floor(Math.min(plot.clientWidth, document.documentElement.clientWidth || plot.clientWidth));
    var mobile = width < 600;
    var ctx = canvas.getContext('2d');

    /* Desktop: legend on the right, sized to the longest name. Mobile: HTML legend above. */
    ctx.font = K.font(figure, 14);
    var legendW = mobile ? 0 : Math.ceil(Math.max.apply(null, data.segments.map(function (s) { return ctx.measureText(s.name).width; }))) + 32;
    if (htmlLegendShown !== mobile) { K.renderLegend(legendList, mobile ? data.segments : []); htmlLegendShown = mobile; }

    /* Column widths are proportional to each column's total */
    var usable = width - legendW - GAP * (data.columns.length - 1);
    var widths = totals.map(function (t) { return usable * (t / grandTotal); });

    /* Headers: name (wrapped to the column) + total, never rotated. A narrow column
       can't fit even one word: its header is left out rather than spilling onto its
       neighbours (§0.10 — smaller marks drop their label). Tooltip and table keep it. */
    ctx.font = K.font(figure, 12);
    var headers = data.columns.map(function (col, ci) {
      var lines = K.wrapText(ctx, col.name, Math.max(widths[ci] - 4, 1)).concat(config.format(totals[ci]));
      var fits = lines.every(function (l) { return ctx.measureText(l).width <= widths[ci] - 4; });
      return fits ? lines : [];
    });
    var padT = Math.max(1, Math.max.apply(null, headers.map(function (h) { return h.length; }))) * 16 + 8;

    var c = K.setupCanvas(plot, canvas, HEIGHT);
    ctx = c.ctx;
    var plotH = HEIGHT - padT - 1, baseY = HEIGHT - 1;
    var axisColor = K.token(figure, '--dv-axis-text');
    var separatorColor = K.token(figure, '--global-background-base-primary'), borderColor = K.token(figure, '--dv-bar-border');

    layout = [];
    var x = 0;
    data.columns.forEach(function (col, ci) {
      var w = widths[ci], p = growth[ci] || 0, y = baseY, cells = [];
      data.segments.forEach(function (seg, si) {
        var v = col.values[si];
        if (isMissing(v) || v === 0) return;
        var h = (v / totals[ci]) * plotH * p;
        var fill = K.token(figure, seg.colorToken);
        ctx.fillStyle = fill;
        ctx.fillRect(x, y - h, w, h);
        cells.push({ si: si, top: y - h, h: h, fill: fill });
        y -= h;
      });

      /* 1px separators between touching segments, then the column's outer edge */
      ctx.strokeStyle = separatorColor; ctx.lineWidth = 1;
      for (var i = 1; i < cells.length; i++) {
        if (cells[i].h > 1.5 && cells[i - 1].h > 1.5) {
          var sy = Math.round(cells[i - 1].top) + 0.5;
          ctx.beginPath(); ctx.moveTo(x + 1, sy); ctx.lineTo(x + w - 1, sy); ctx.stroke();
        }
      }
      if (baseY - y > 1) { ctx.strokeStyle = borderColor; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, baseY - y - 1); }

      /* Segment labels — fade in after 70%, clipped to the cell, chip on mid-tones */
      if (fade > 0) {
        cells.forEach(function (cellBox) {
          var text = fitCellLabel(ctx, data.segments[cellBox.si].name, share(ci, cellBox.si) + '%', w, cellBox.h);
          if (!text) return;
          var style = K.labelStyleFor(figure, cellBox.fill);
          ctx.save();
          ctx.beginPath(); ctx.rect(x, cellBox.top, w, cellBox.h); ctx.clip();
          ctx.globalAlpha = fade;
          ctx.font = K.font(figure, 14);
          if (style.chip) {
            var chipW = Math.max.apply(null, text.map(function (t) { return ctx.measureText(t).width; })) + 8;
            ctx.fillStyle = style.chip;
            ctx.fillRect(x + 6 - 4, cellBox.top + 6 - 2, chipW, text.length * 18 + 4);
          }
          ctx.fillStyle = style.color; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
          text.forEach(function (line, li) { ctx.fillText(line, x + 6, cellBox.top + 6 + li * 18); });
          ctx.restore();
        });
      }

      /* Column header — fades in after 70% */
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.fillStyle = axisColor; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      headers[ci].forEach(function (line, li) { ctx.fillText(line, x + w / 2, li * 16); });
      ctx.restore();

      layout.push({ x: x, w: w, anchorX: x + w / 2, anchorY: y });
      x += w + GAP;
    });

    /* Right-hand legend: each item at the middle of its segment in the last column */
    if (!mobile && fade > 0) {
      var last = data.columns.length - 1, cursorY = baseY, targets = [];
      data.segments.forEach(function (seg, si) {
        var v = data.columns[last].values[si] || 0, h = (v / totals[last]) * plotH;
        targets.push({ seg: seg, y: cursorY - h / 2 });
        cursorY -= h;
      });
      /* Keep ≥ 20px between items: push upward from the bottom, then clamp into the canvas */
      for (var t = 1; t < targets.length; t++) targets[t].y = Math.min(targets[t].y, targets[t - 1].y - 20);
      var shift = Math.max(0, padT + 10 - targets[targets.length - 1].y);
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.font = K.font(figure, 14); ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      targets.forEach(function (item) {
        var ly = Math.min(item.y + shift, baseY - 10), lx = width - legendW + 16;
        ctx.fillStyle = K.token(figure, item.seg.colorToken);
        ctx.fillRect(lx, ly - 4, 8, 8);
        ctx.strokeStyle = borderColor; ctx.strokeRect(lx + 0.5, ly - 3.5, 7, 7);
        ctx.fillStyle = axisColor;
        ctx.fillText(item.seg.name, lx + 16, ly);
      });
      ctx.restore();
    }
  }

  /* Tooltip lists segments top → bottom with value and share of the column */
  function rows(ci) {
    return data.segments.map(function (seg, si) {
      var v = data.columns[ci].values[si];
      return { label: seg.name, value: isMissing(v) ? 'No data' : config.format(v) + ' · ' + share(ci, si) + '%', color: 'var(' + seg.colorToken + ')' };
    }).reverse();
  }
  function title(ci) { return data.columns[ci].name + ' · ' + config.format(totals[ci]); }

  canvas.addEventListener('mousemove', function (e) {
    var x = e.clientX - canvas.getBoundingClientRect().left;
    var hit = -1;
    layout.forEach(function (l, i) { if (x >= l.x && x < l.x + l.w + GAP) hit = i; });
    if (hit < 0) { tooltip.hide(); return; }
    tooltip.show(title(hit), rows(hit), e.clientX, e.clientY);
  });
  canvas.addEventListener('mouseleave', function () { tooltip.hide(); });

  K.keyboardNav(plot, function () { return layout.length; }, function (i) {
    var rect = canvas.getBoundingClientRect();
    tooltip.show(title(i), rows(i), rect.left + layout[i].anchorX, rect.top + layout[i].anchorY);
    K.announce(status, title(i) + ': ' + rows(i).map(function (r) { return r.label + ' ' + r.value; }).join(', '));
  }, tooltip.hide);

  K.whenReady(plot, function () {
    K.fillTable(figure.querySelector('table'), data.columns.map(function (col, ci) {
      return col.values.map(function (v) { return isMissing(v) ? '' : config.format(v); }).concat(config.format(totals[ci]));
    }));
    var m = K.motion(figure);
    K.animate(m.duration + m.stagger * data.columns.length, function (elapsed) {
      growth = data.columns.map(function (col, ci) { return K.progressAt(elapsed, ci, m); });
      var overall = K.progressAt(elapsed, data.columns.length - 1, m);
      fade = overall > 0.7 ? (overall - 0.7) / 0.3 : 0;
      draw();
    });
    K.onRedraw(plot, draw);
  });
}
```

### 18.8 Sankey diagram

- **Nodes:** vertical rectangles (`fillRect`), height proportional to the node total, a consistent fixed gap between nodes in a column.
- **Node colours must reach 3:1 against the surface in both modes** (WCAG 1.4.11). Each flow inherits its source node's colour at 32%, so a light node makes its flows vanish — no opacity can fix a fill that is already faint (lavender `#C2A3FF` is 2.1:1 on white). Pick node colours from the tokens that pass in light **and** dark: `--dv-cat-1`, `--dv-cat-3`, `--dv-cat-5`, `--dv-cat-6`, `--dv-seq-a-300`, `--dv-seq-b-300`, `--dv-seq-b-400`, `--dv-color-inactive-alt` (a good neutral for an outcome such as "Left the site"). Never use `--dv-cat-2`, `--dv-cat-4` or `--dv-cat-7` for Sankey nodes.
- **Flows:** bezier bands whose width at each end is proportional to the flow value. A flow takes its source node's colour at **32% opacity** (one of the three places transparency is allowed), so nodes always read first.
- **Labels:** left-column labels right-aligned left of the node; right-column labels left-aligned right of the node; middle-column labels centred above. 14px / 400, `--dv-axis-text`. The left and right pads fit the longest outer labels.
- **Animation:** flows grow left → right from their source nodes; labels fade in after 70%.
- **Hover:** tooltip only — flow: "Source → Target" + value; node: name + total. Flows don't change opacity on hover.
- **Layout:** columns spread evenly across the width; each column is centred vertically. The fullest column sets the scale, so every column uses the same px-per-unit. Node gap 24px (room for middle-column labels). Flows leave a node ordered by their target's position and arrive ordered by their source's, so bands don't cross at the nodes.
- **Edges:** nodes carry the 1px `--dv-bar-border` edge; flows have none.
- **Keyboard:** arrows step through the flows in data order.
- **Table:** one row per flow — source (row header), target, value.

**Config:**

```js
renderSankeyChart(figureEl, {
  data: {
    nodes: [                                           // column = stage, left → right
      { name: 'Search',        column: 0, colorToken: '--dv-cat-1' },
      { name: 'Product pages', column: 1, colorToken: '--dv-cat-6' },        // ≥ 3:1 on both surfaces
      { name: 'Converted',     column: 2, colorToken: '--dv-seq-b-400' }
    ],
    links: [                                           // source / target = node indices
      { source: 0, target: 1, value: 320 },
      { source: 1, target: 2, value: 320 }
    ]
  },
  format: function (v) { return Math.round(v).toLocaleString('en-US') + ' visitors'; },
  height: 380
});
```

**Reference implementation — `renderSankeyChart`:**

```js
/* =====================================================================
   SANKEY DIAGRAM — nodes in columns, flows as bezier bands
   ===================================================================== */
function renderSankeyChart(figure, config) {
  'use strict';
  var K = ADSChart;
  var plot = figure.querySelector('.dv-plot'), canvas = plot.querySelector('canvas');
  var status = figure.querySelector('output'), tooltip = K.createTooltip();
  var data = config.data, HEIGHT = config.height || 380, NODE_W = 14, GAP = 24;
  var reveal = 0, boxes = [], flows = [];

  /* A node's size is the larger of what flows in and what flows out */
  function sumLinks(key, i) { return data.links.reduce(function (s, l) { return s + (l[key] === i ? l.value : 0); }, 0); }
  var nodeTotals = data.nodes.map(function (n, i) { return Math.max(sumLinks('source', i), sumLinks('target', i)); });
  var columnCount = Math.max.apply(null, data.nodes.map(function (n) { return n.column; })) + 1;
  function nodesIn(col) { return data.nodes.map(function (n, i) { return i; }).filter(function (i) { return data.nodes[i].column === col; }); }

  function draw() {
    var c = K.setupCanvas(plot, canvas, HEIGHT), ctx = c.ctx;
    ctx.font = K.font(figure, 14);                 // node labels are not axis text → 14px
    function widest(col) { return Math.max.apply(null, nodesIn(col).map(function (i) { return ctx.measureText(data.nodes[i].name).width; })); }
    var padL = Math.ceil(widest(0)) + 8, padR = Math.ceil(widest(columnCount - 1)) + 8, padT = 20, padB = 4;
    var plotH = HEIGHT - padT - padB;
    var colStep = (c.width - padL - padR - NODE_W) / (columnCount - 1);

    /* The fullest column sets one shared scale (px per unit) */
    var scale = Infinity;
    for (var col = 0; col < columnCount; col++) {
      var ids = nodesIn(col), total = ids.reduce(function (s, i) { return s + nodeTotals[i]; }, 0);
      scale = Math.min(scale, (plotH - GAP * (ids.length - 1)) / total);
    }

    /* Node boxes — each column centred vertically */
    boxes = [];
    for (col = 0; col < columnCount; col++) {
      var colIds = nodesIn(col);
      var used = colIds.reduce(function (s, i) { return s + nodeTotals[i] * scale; }, 0) + GAP * (colIds.length - 1);
      var y = padT + (plotH - used) / 2;
      colIds.forEach(function (i) {
        boxes[i] = { x: padL + col * colStep, y: y, w: NODE_W, h: nodeTotals[i] * scale };
        y += boxes[i].h + GAP;
      });
    }

    /* Flow ends: leave a node ordered by target height, arrive ordered by source height */
    var outY = boxes.map(function (b) { return b.y; }), inY = boxes.map(function (b) { return b.y; });
    var bySourceThenTarget = data.links.map(function (l, i) { return i; })
      .sort(function (a, b) { return boxes[data.links[a].target].y - boxes[data.links[b].target].y; });
    var byTargetThenSource = data.links.map(function (l, i) { return i; })
      .sort(function (a, b) { return boxes[data.links[a].source].y - boxes[data.links[b].source].y; });
    var ends = data.links.map(function () { return {}; });
    bySourceThenTarget.forEach(function (li) { var l = data.links[li]; ends[li].sy = outY[l.source]; outY[l.source] += l.value * scale; });
    byTargetThenSource.forEach(function (li) { var l = data.links[li]; ends[li].ty = inY[l.target]; inY[l.target] += l.value * scale; });

    flows = data.links.map(function (l, li) {
      var s = boxes[l.source], t = boxes[l.target], w = l.value * scale;
      var x0 = s.x + NODE_W, x1 = t.x, mx = (x0 + x1) / 2, sy = ends[li].sy, ty = ends[li].ty;
      var path = new Path2D();
      path.moveTo(x0, sy);
      path.bezierCurveTo(mx, sy, mx, ty, x1, ty);
      path.lineTo(x1, ty + w);
      path.bezierCurveTo(mx, ty + w, mx, sy + w, x0, sy + w);
      path.closePath();
      return { path: path, anchorX: mx, anchorY: (sy + ty) / 2 + w / 2 };
    });

    /* Flows and nodes reveal left → right */
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, padL + (c.width - padL) * reveal, HEIGHT); ctx.clip();
    ctx.globalAlpha = 0.32;                                 // flows always read as secondary
    flows.forEach(function (f, li) {
      ctx.fillStyle = K.token(figure, data.nodes[data.links[li].source].colorToken);
      ctx.fill(f.path);
    });
    ctx.globalAlpha = 1;
    var borderColor = K.token(figure, '--dv-bar-border');
    boxes.forEach(function (b, i) {
      ctx.fillStyle = K.token(figure, data.nodes[i].colorToken);
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.strokeStyle = borderColor; ctx.lineWidth = 1;
      ctx.strokeRect(b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1);
    });
    ctx.restore();

    /* Labels fade in after 70%: left column → left of node, last → right, middle → above */
    if (reveal > 0.7) {
      ctx.save();
      ctx.globalAlpha = (reveal - 0.7) / 0.3;
      ctx.font = K.font(figure, 14);
      ctx.fillStyle = K.token(figure, '--dv-axis-text');
      boxes.forEach(function (b, i) {
        var colIndex = data.nodes[i].column, name = data.nodes[i].name;
        if (colIndex === 0) { ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(name, b.x - 6, b.y + b.h / 2); }
        else if (colIndex === columnCount - 1) { ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(name, b.x + NODE_W + 6, b.y + b.h / 2); }
        else { ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.fillText(name, b.x + NODE_W / 2, b.y - 4); }
      });
      ctx.restore();
    }
  }

  function linkTitle(li) { var l = data.links[li]; return data.nodes[l.source].name + ' → ' + data.nodes[l.target].name; }

  /* Hover: nodes first, then flows (topmost first). Tooltip only. */
  canvas.addEventListener('mousemove', function (e) {
    var rect = canvas.getBoundingClientRect(), x = e.clientX - rect.left, y = e.clientY - rect.top;
    var node = -1;
    boxes.forEach(function (b, i) { if (x >= b.x - 2 && x <= b.x + b.w + 2 && y >= b.y && y <= b.y + b.h) node = i; });
    if (node >= 0) { tooltip.show(data.nodes[node].name, [{ label: 'Total', value: config.format(nodeTotals[node]) }], e.clientX, e.clientY); return; }
    /* isPointInPath takes device pixels; the paths are drawn in CSS pixels */
    var ctx = canvas.getContext('2d'), dpr = window.devicePixelRatio || 1, flow = -1;
    for (var li = flows.length - 1; li >= 0; li--) {
      if (ctx.isPointInPath(flows[li].path, x * dpr, y * dpr)) { flow = li; break; }
    }
    if (flow < 0) { tooltip.hide(); return; }
    tooltip.show(linkTitle(flow), [{ label: 'Value', value: config.format(data.links[flow].value) }], e.clientX, e.clientY);
  });
  canvas.addEventListener('mouseleave', function () { tooltip.hide(); });

  K.keyboardNav(plot, function () { return flows.length; }, function (li) {
    var rect = canvas.getBoundingClientRect();
    tooltip.show(linkTitle(li), [{ label: 'Value', value: config.format(data.links[li].value) }],
                 rect.left + flows[li].anchorX, rect.top + flows[li].anchorY);
    K.announce(status, linkTitle(li) + ': ' + config.format(data.links[li].value));
  }, tooltip.hide);

  K.whenReady(plot, function () {
    K.fillTable(figure.querySelector('table'), data.links.map(function (l) {
      return [data.nodes[l.target].name, config.format(l.value)];
    }));
    var m = K.motion(figure);
    K.animate(m.duration, function (elapsed) { reveal = K.progressAt(elapsed, 0, m); draw(); });
    K.onRedraw(plot, draw);
  });
}
```

### 18.9 Radar chart

- **Shape:** each series is a closed polygon — 2px stroke in the series colour, filled with the same colour at **15% opacity** (8% for background series when there are several). This is one of the three places transparency is allowed.
- **Structure:** evenly spaced polygon rings and axis spokes in `--dv-color-inactive`. These are guides, not gridlines. No ring numbers unless requested.
- **Axis labels:** outside the outer ring, 14px, `--dv-axis-text`, aligned by angle (left / right / centre) so they read away from the centre.
- **Padding is measured from the labels**, not fixed: widest wrapped label + 16px left and right, label height + 16px top and bottom. The radius is the largest that fits, and the canvas height follows it, so no vertical space is wasted. (The AEM standard's fixed 88px left a small chart in a tall, empty box.)
- **Dots:** radius 4px at each data point, series colour, 1px `--dv-bar-border` edge.
- **Multiple series:** drawn back to front (oldest first, current on top), each in its own colour from the 3:1-safe tokens (below), with a legend.
- **Canvas:** width up to `size` (default 420px), height = diameter + top and bottom padding; centred.
- **Animation:** polygons scale out from the centre; labels fade in after 50%.
- **Table:** one row per axis — axis name (row header), one column per series.
- **Missing values:** a closed polygon can't skip a vertex, so the reference code draws a missing value at the centre (as 0) — an exception to §0.12. The tooltip says "No data" and the table cell is empty; say which value is missing in the summary. Avoid radar for data with gaps.
- **Hover:** nearest axis; tooltip lists each series' value on that axis.
- **Series colours must reach 3:1 against the surface in both modes**, because the 2px outline carries the shape (the fill is only 15%). Use the same safe tokens as the Sankey (§18.8) — e.g. `--dv-color-inactive-alt` for an earlier year and `--dv-color-primary` for the current one.
- **Axis labels wrap** to 80px so long names never leave the canvas.
- **Keyboard:** arrows step through the axes.

**Config:**

```js
renderRadarChart(figureEl, {
  data: {
    axes: ['Strategy', 'Data', 'Talent', 'Technology', 'Governance', 'Culture'],  // clockwise from 12 o'clock
    max: 100,                                                                     // outer ring value
    series: [                                                                     // back → front
      { name: '2024', colorToken: '--dv-color-inactive-alt', values: [55, 40, 35, 60, 45, 30] },
      { name: '2026', colorToken: '--dv-color-primary',      values: [80, 70, 55, 75, 72, 50] }
    ]
  },
  format: function (v) { return String(Math.round(v)); },
  size: 420
});
```

**Reference implementation — `renderRadarChart`:**

```js
/* =====================================================================
   RADAR CHART — one closed polygon per series, square canvas
   ===================================================================== */
function renderRadarChart(figure, config) {
  'use strict';
  var K = ADSChart;
  var plot = figure.querySelector('.dv-plot'), canvas = plot.querySelector('canvas');
  var status = figure.querySelector('output'), tooltip = K.createTooltip();
  var data = config.data, RINGS = 4, LABEL_GAP = 12;
  var growth = 0, geom = null;

  /* Axis i points from the centre, clockwise from 12 o'clock */
  function angleOf(i) { return -Math.PI / 2 + (i * Math.PI * 2) / data.axes.length; }

  function draw() {
    var width = Math.floor(Math.min(plot.clientWidth, document.documentElement.clientWidth || plot.clientWidth));
    var side = Math.min(width, config.size || 420);

    /* Padding measured from the real labels: widest line left/right, tallest block top/bottom */
    var measureCtx = canvas.getContext('2d');
    measureCtx.font = K.font(figure, 14);          // axis names are not tick labels → 14px
    var labelW = 0, labelLines = 1;
    data.axes.forEach(function (name) {
      var lines = K.wrapText(measureCtx, name, 80);
      labelLines = Math.max(labelLines, lines.length);
      lines.forEach(function (t) { labelW = Math.max(labelW, measureCtx.measureText(t).width); });
    });
    var padX = Math.ceil(labelW) + LABEL_GAP + 4, padY = labelLines * 18 + LABEL_GAP + 4;
    var r = Math.max(40, Math.min(width / 2 - padX, side / 2 - padY));

    var c = K.setupCanvas(plot, canvas, Math.ceil(r * 2 + padY * 2)), ctx = c.ctx;   // height follows the radius
    var cx = c.width / 2, cy = c.height / 2;
    var guideColor = K.token(figure, '--dv-color-inactive'), borderColor = K.token(figure, '--dv-bar-border');
    geom = { cx: cx, cy: cy, r: r };

    /* Guides: polygon rings + spokes (no ring numbers) */
    ctx.strokeStyle = guideColor; ctx.lineWidth = 1;
    for (var ring = 1; ring <= RINGS; ring++) {
      ctx.beginPath();
      data.axes.forEach(function (a, i) {
        var rr = (r * ring) / RINGS, x = cx + Math.cos(angleOf(i)) * rr, y = cy + Math.sin(angleOf(i)) * rr;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.closePath(); ctx.stroke();
    }
    ctx.beginPath();
    data.axes.forEach(function (a, i) { ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(angleOf(i)) * r, cy + Math.sin(angleOf(i)) * r); });
    ctx.stroke();

    /* Series back → front; polygons scale out from the centre */
    data.series.forEach(function (s, si) {
      var color = K.token(figure, s.colorToken), isFront = si === data.series.length - 1;
      var points = s.values.map(function (v, i) {
        var rr = r * Math.max(0, Math.min(1, (v || 0) / data.max)) * growth;
        return { x: cx + Math.cos(angleOf(i)) * rr, y: cy + Math.sin(angleOf(i)) * rr };
      });
      ctx.beginPath();
      points.forEach(function (pt, i) { if (i === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y); });
      ctx.closePath();
      ctx.globalAlpha = data.series.length > 1 && !isFront ? 0.08 : 0.15;   // fill is the one allowed transparency
      ctx.fillStyle = color; ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.stroke();
      points.forEach(function (pt) {                                         // dots with a 1px edge
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = borderColor; ctx.lineWidth = 1; ctx.stroke();
      });
    });

    /* Axis labels — outside the outer ring, aligned to read away from the centre */
    if (growth > 0.5) {
      ctx.save();
      ctx.globalAlpha = (growth - 0.5) / 0.5;
      ctx.font = K.font(figure, 14);
      ctx.fillStyle = K.token(figure, '--dv-axis-text');
      data.axes.forEach(function (name, i) {
        var a = angleOf(i), cos = Math.cos(a), sin = Math.sin(a);
        var lx = cx + cos * (r + LABEL_GAP), ly = cy + sin * (r + LABEL_GAP);
        ctx.textAlign = cos > 0.2 ? 'left' : cos < -0.2 ? 'right' : 'center';
        var lines = K.wrapText(ctx, name, 80);
        var blockH = lines.length * 18;
        var top = sin < -0.2 ? ly - blockH : sin > 0.2 ? ly : ly - blockH / 2;
        ctx.textBaseline = 'top';
        lines.forEach(function (line, li) { ctx.fillText(line, lx, top + li * 18); });
      });
      ctx.restore();
    }
  }

  function rows(i) {
    return data.series.slice().reverse().map(function (s) {
      var v = s.values[i];
      return { label: s.name, value: v === null || v === undefined ? 'No data' : config.format(v), color: 'var(' + s.colorToken + ')' };
    });
  }

  /* Hover: the axis nearest the cursor's angle, within the chart circle + label ring */
  canvas.addEventListener('mousemove', function (e) {
    if (!geom) return;
    var rect = canvas.getBoundingClientRect(), dx = e.clientX - rect.left - geom.cx, dy = e.clientY - rect.top - geom.cy;
    if (Math.sqrt(dx * dx + dy * dy) > geom.r + 40) { tooltip.hide(); return; }
    var a = Math.atan2(dy, dx) + Math.PI / 2;                   // 0 at 12 o'clock
    if (a < 0) a += Math.PI * 2;
    var i = Math.round(a / ((Math.PI * 2) / data.axes.length)) % data.axes.length;
    tooltip.show(data.axes[i], rows(i), e.clientX, e.clientY);
  });
  canvas.addEventListener('mouseleave', function () { tooltip.hide(); });

  K.keyboardNav(plot, function () { return data.axes.length; }, function (i) {
    var rect = canvas.getBoundingClientRect(), a = angleOf(i);
    tooltip.show(data.axes[i], rows(i), rect.left + geom.cx + Math.cos(a) * geom.r, rect.top + geom.cy + Math.sin(a) * geom.r);
    K.announce(status, data.axes[i] + ': ' + rows(i).map(function (r) { return r.label + ' ' + r.value; }).join(', '));
  }, tooltip.hide);

  K.whenReady(plot, function () {
    K.fillTable(figure.querySelector('table'), data.axes.map(function (name, i) {
      return data.series.map(function (s) { var v = s.values[i]; return v === null || v === undefined ? '' : config.format(v); });
    }));
    K.renderLegend(figure.querySelector('.dv-legend'), data.series.length > 1 ? data.series : [], 'dv-legend-swatch--line');
    var m = K.motion(figure);
    K.animate(m.duration, function (elapsed) { growth = K.progressAt(elapsed, 0, m); draw(); });
    K.onRedraw(plot, draw);
  });
}
```

### 18.10 Sunburst chart

- **Use sparingly** — only when explicitly requested and the hierarchy matters.
- **Structure:** concentric rings around a centre hole. Inner ring = parents; outer ring(s) = children, each child spanning its share of its parent's angle.
- **Centre hole:** always present, with a short summary — descriptor 14px `--dv-axis-text`, value 24px / 600 `--dv-insight-headline`. Both must fit inside the hole: the descriptor is 14px and is dropped if it doesn't fit; the value steps 24 → 20 → 16px.
- **Colour:** parents use stops of one ramp or `--dv-cat-*`. Children use the neighbouring lighter / darker stops of the **same ramp** as their parent (`--dv-seq-a-*` or `--dv-seq-b-*`) — never tints or opacity. Segments separated by 1px `--global-background-base-primary`; one 1px `--dv-bar-border` stroke runs around the outer circle and the hole (§0.13).
- **Labels:** inside each arc, drawn in a second pass over all fills. Wide arcs (sweep > 0.35 rad): name + value. Medium: name only (inner) or value only (outer). Narrow (< 0.18 rad on the outer ring): none. Colour from `labelStyleFor()`, minimum 14px.
- **Square canvas** sized so no label is clipped.
- **Animation:** arcs sweep clockwise from 12 o'clock; labels fade in after 75%, centre label after 60%.
- **Hover:** tooltip only — outer: parent + child + value; inner: parent + value. Segments don't expand on hover.
- **Labels are horizontal** at the middle of each arc, never rotated to follow the curve (§0.10). A label is drawn only if it fits inside the arc: horizontal room is the ring thickness stretched by the angle (÷ |cos θ|, wider near the sides), vertical room the same rotated (÷ |sin θ|), both capped by the arc length at mid-radius.
- **Ring proportions:** hole to 25% of the radius, inner ring to 65%, outer ring to 100% — the inner ring is thick enough for one-word parent names at 14px on desktop widths (narrower charts drop names that don't fit — the legend, tooltip and table carry them), and the hole still fits the 24px centre value.
- **Child colours:** each parent lists `childTokens`; its children alternate through them, so neighbours differ.
- **Keyboard:** arrows step through each parent, then its children, in order.
- **Table:** one row per child — child (row header), parent, value, share of total.

**Config:**

```js
renderSunburstChart(figureEl, {
  data: {
    centerLabel: 'Total revenue',
    parents: [                                                       // clockwise from 12 o'clock
      { name: 'Consulting', colorToken: '--dv-seq-a-500', childTokens: ['--dv-seq-a-300', '--dv-seq-a-100'],
        children: [{ name: 'Strategy', value: 2.1 }, { name: 'Technology consulting', value: 3.4 }] }
    ]
  },
  format: function (v) { return '$' + v.toFixed(1) + 'B'; },
  size: 420
});
```

**Reference implementation — `renderSunburstChart`:**

```js
/* =====================================================================
   SUNBURST CHART — parents (inner ring) and children (outer ring)
   ===================================================================== */
function renderSunburstChart(figure, config) {
  'use strict';
  var K = ADSChart;
  var plot = figure.querySelector('.dv-plot'), canvas = plot.querySelector('canvas');
  var status = figure.querySelector('output'), tooltip = K.createTooltip();
  var data = config.data, START = -Math.PI / 2;
  var sweep = 0, geom = null;

  /* Angles: parents span their total; children subdivide their parent's span */
  var total = 0;
  data.parents.forEach(function (p) {
    p.total = p.children.reduce(function (s, ch) { return s + ch.value; }, 0);
    total += p.total;
  });
  var arcs = [];                       // flat list in reading order: parent, its children, next parent…
  var angle = START;
  data.parents.forEach(function (p) {
    var span = (p.total / total) * Math.PI * 2;
    arcs.push({ ring: 0, item: p, parent: p, a0: angle, a1: angle + span, colorToken: p.colorToken });
    var childAngle = angle;
    p.children.forEach(function (ch, ci) {
      var childSpan = (ch.value / total) * Math.PI * 2;
      arcs.push({ ring: 1, item: ch, parent: p, a0: childAngle, a1: childAngle + childSpan,
                  colorToken: p.childTokens[ci % p.childTokens.length] });
      childAngle += childSpan;
    });
    angle += span;
  });
  function shareOf(v) { return Math.round((v / total) * 100); }

  function draw() {
    var width = Math.floor(Math.min(plot.clientWidth, document.documentElement.clientWidth || plot.clientWidth));
    var side = Math.min(width, config.size || 420);
    var c = K.setupCanvas(plot, canvas, side), ctx = c.ctx;
    var cx = c.width / 2, cy = side / 2, R = side / 2 - 4;
    var radii = [[R * 0.25, R * 0.65], [R * 0.65, R]];      // [inner, outer] per ring
    var separatorColor = K.token(figure, '--global-background-base-primary');
    var limit = START + Math.PI * 2 * sweep;                 // arcs sweep clockwise from 12 o'clock
    geom = { cx: cx, cy: cy, radii: radii };

    arcs.forEach(function (arc) {
      var end = Math.min(arc.a1, limit);
      if (end <= arc.a0) return;
      var r = radii[arc.ring];
      ctx.beginPath();
      ctx.arc(cx, cy, r[1], arc.a0, end);
      ctx.arc(cx, cy, r[0], end, arc.a0, true);
      ctx.closePath();
      ctx.fillStyle = K.token(figure, arc.colorToken); ctx.fill();
      ctx.strokeStyle = separatorColor; ctx.lineWidth = 1; ctx.stroke();
    });
    /* One outer edge for the whole chart, plus the hole's edge (§0.13) */
    var edgeEnd = Math.min(limit, START + Math.PI * 2);
    if (edgeEnd > START + 0.0005) {
      ctx.strokeStyle = K.token(figure, '--dv-bar-border'); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(cx, cy, R, START, edgeEnd); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, radii[0][0], START, edgeEnd); ctx.stroke();
    }

    /* Second pass: labels over all fills, after 75% — horizontal, only where they fit */
    if (sweep > 0.75) {
      ctx.save();
      ctx.globalAlpha = (sweep - 0.75) / 0.25;
      ctx.font = K.font(figure, 14);
      arcs.forEach(function (arc) {
        var r = radii[arc.ring], span = arc.a1 - arc.a0, rm = (r[0] + r[1]) / 2, mid = (arc.a0 + arc.a1) / 2;
        /* Room for horizontal text at the arc's middle: across a ring, horizontal space is the
           thickness stretched by the angle (wider near the sides, narrower near top / bottom),
           capped by the arc length at mid-radius. Vertical room is the same, rotated 90°. */
        var thickness = r[1] - r[0], arcLength = span * rm;
        var roomW = Math.min(thickness / Math.max(Math.abs(Math.cos(mid)), 0.3), arcLength) - 8;
        var roomH = Math.min(thickness / Math.max(Math.abs(Math.sin(mid)), 0.3), arcLength) - 4;
        var name = arc.item.name, value = config.format(arc.ring === 0 ? arc.item.total : arc.item.value);
        function fits(text, rowCount) { return ctx.measureText(text).width <= roomW && rowCount * 18 <= roomH; }
        var lines = null;
        if (span > 0.35 && fits(name, 2) && fits(value, 2)) lines = [name, value];
        else if (arc.ring === 0 && span > 0.18 && fits(name, 1)) lines = [name];
        else if (arc.ring === 1 && span >= 0.18 && fits(value, 1)) lines = [value];
        if (!lines) return;
        var lx = cx + Math.cos(mid) * rm, ly = cy + Math.sin(mid) * rm;
        var style = K.labelStyleFor(figure, K.token(figure, arc.colorToken));
        var blockH = lines.length * 18;
        if (style.chip) {
          var chipW = Math.max.apply(null, lines.map(function (t) { return ctx.measureText(t).width; })) + 8;
          ctx.fillStyle = style.chip;
          ctx.fillRect(lx - chipW / 2, ly - blockH / 2 - 2, chipW, blockH + 4);
        }
        ctx.fillStyle = style.color; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        lines.forEach(function (line, li) { ctx.fillText(line, lx, ly - blockH / 2 + li * 18); });
      });
      ctx.restore();
    }

    /* Centre hole summary — after 60%. Both lines must fit inside the hole:
       the descriptor is 14px or dropped; the value steps 24 → 20 → 16px. */
    if (sweep > 0.6) {
      ctx.save();
      ctx.globalAlpha = (sweep - 0.6) / 0.4;
      ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      var holeW = radii[0][0] * 2 - 12, valueText = config.format(total);
      function firstFit(text, sizes, weight) {
        for (var i = 0; i < sizes.length; i++) { ctx.font = K.font(figure, sizes[i], weight); if (ctx.measureText(text).width <= holeW) return sizes[i]; }
        return null;
      }
      var valueSize = firstFit(valueText, [24, 20, 16], 600) || 16;
      var labelSize = firstFit(data.centerLabel, [14], 400);
      if (labelSize) {
        ctx.font = K.font(figure, labelSize);
        ctx.fillStyle = K.token(figure, '--dv-axis-text');
        ctx.fillText(data.centerLabel, cx, cy - 4);
      }
      ctx.font = K.font(figure, valueSize, 600);
      ctx.fillStyle = K.token(figure, '--dv-insight-headline');
      ctx.fillText(valueText, cx, labelSize ? cy + valueSize : cy + valueSize / 3);
      ctx.restore();
    }
  }

  function tip(arc) {
    if (arc.ring === 0) return { title: arc.item.name, rows: [{ label: config.format(arc.item.total) + ' · ' + shareOf(arc.item.total) + '%', value: '' }] };
    return { title: arc.parent.name + ' · ' + arc.item.name, rows: [{ label: config.format(arc.item.value) + ' · ' + shareOf(arc.item.value) + '%', value: '' }] };
  }

  /* Hover: which ring (by distance) and which arc (by angle). Tooltip only. */
  canvas.addEventListener('mousemove', function (e) {
    if (!geom) return;
    var rect = canvas.getBoundingClientRect(), dx = e.clientX - rect.left - geom.cx, dy = e.clientY - rect.top - geom.cy;
    var d = Math.sqrt(dx * dx + dy * dy), ring = -1;
    geom.radii.forEach(function (r, ri) { if (d >= r[0] && d <= r[1]) ring = ri; });
    var a = Math.atan2(dy, dx);
    if (a < START) a += Math.PI * 2;
    var hit = ring < 0 ? null : arcs.filter(function (arc) { return arc.ring === ring && a >= arc.a0 && a < arc.a1; })[0];
    if (!hit) { tooltip.hide(); return; }
    var t = tip(hit);
    tooltip.show(t.title, t.rows, e.clientX, e.clientY);
  });
  canvas.addEventListener('mouseleave', function () { tooltip.hide(); });

  K.keyboardNav(plot, function () { return arcs.length; }, function (i) {
    var arc = arcs[i], r = geom.radii[arc.ring], mid = (arc.a0 + arc.a1) / 2, rm = (r[0] + r[1]) / 2;
    var rect = canvas.getBoundingClientRect(), t = tip(arc);
    tooltip.show(t.title, t.rows, rect.left + geom.cx + Math.cos(mid) * rm, rect.top + geom.cy + Math.sin(mid) * rm);
    K.announce(status, t.title + ': ' + t.rows[0].label);
  }, tooltip.hide);

  K.whenReady(plot, function () {
    var cells = [];
    data.parents.forEach(function (p) {
      p.children.forEach(function (ch) { cells.push([p.name, config.format(ch.value), shareOf(ch.value) + '%']); });
    });
    K.fillTable(figure.querySelector('table'), cells);
    K.renderLegend(figure.querySelector('.dv-legend'), data.parents);
    var m = K.motion(figure);
    K.animate(m.duration, function (elapsed) { sweep = K.progressAt(elapsed, 0, m); draw(); });
    K.onRedraw(plot, draw);
  });
}
```

### 18.11 Packed circles (hierarchical bubbles)

- **Use sparingly** — only when explicitly requested.
- **Structure:** two levels — a parent bubble per group containing its child circles. Child radius is `√value` (area proportional to value); the parent radius is the smallest circle around the packed children, plus a small padding (see "Deterministic layout"). All groups pack into one cluster.
- **Packing:** force-directed relaxation at both levels — children pushed apart and pulled to their parent centre (≥ 200 iterations), parents pushed apart and pulled to the canvas centre (≥ 300 iterations). Recompute fully on resize.
- **Colour:** children `--dv-cat-*` per group with a 1px `--dv-bar-border` edge. Parent bubble: the group colour at **18% opacity**, no edge (one of the three places transparency is allowed).
- **Group labels:** drawn last, above each parent bubble (`top − 10px`), 14px / 400, `--dv-axis-text`. The canvas height leaves room for the tallest bubble plus its label.
- **Labels never overlap a neighbouring bubble:** the parent packing treats each group label as part of its group's footprint (a box above the circle, 4px clearance). Because label size in layout units depends on the final scale, the layout packs, measures the labels at that scale and repacks — three rounds settle it. Labels also stay inside the canvas horizontally.
- **Child labels:** inside the circle only if radius > 22px; name + value if radius > 36px, value only otherwise. Clipped to the circle; colour from `labelStyleFor()`.
- **Animation:** circles scale out from radius 0; group labels fade in after 65%, child labels after 80%.
- **Hover:** tooltip only — child: name, group, value; parent: group name, total.
- **Deterministic layout:** circles start on a spiral (never `Math.random()`), so the same data always packs the same way. Children are centred on their bounding box; the parent radius is the circle around that centre that encloses them, plus a small padding. The whole cluster is then scaled to fit the canvas, leaving room for the group labels.
- **Group colours** must reach 3:1 against the surface and carry readable labels: `--dv-cat-1`, `--dv-cat-5` and `--dv-seq-b-400` work in both modes.
- **Child labels** also need to fit the circle's width (85% of its diameter); otherwise they drop to value only, then nothing.
- **Keyboard:** arrows step through the children in data order.
- **Table:** one row per child — child (row header), group, value.

**Config:**

```js
renderPackedCircles(figureEl, {
  data: [                                                  // one entry per group
    { name: 'Technology', colorToken: '--dv-cat-1',
      children: [{ name: 'Cloud', value: 64 }, { name: 'Security', value: 22 }] },
    { name: 'Operations', colorToken: '--dv-seq-b-400',
      children: [{ name: 'Finance', value: 30 }] }
  ],
  format: function (v) { return Math.round(v) + 'k'; },
  valueLabel: 'Headcount',                                 // optional — tooltip row label (default 'Value')
  height: 440
});
```

**Reference implementation — `renderPackedCircles`:**

```js
/* =====================================================================
   PACKED CIRCLES — groups (parents) containing children, force-packed
   ===================================================================== */
function renderPackedCircles(figure, config) {
  'use strict';
  var K = ADSChart;
  var plot = figure.querySelector('.dv-plot'), canvas = plot.querySelector('canvas');
  var status = figure.querySelector('output'), tooltip = K.createTooltip();
  var groups = config.data, HEIGHT = config.height || 440, LABEL_SPACE = 28;
  var growth = 0, placed = null;

  /* Spiral start positions keep the layout deterministic */
  function spiral(i) { var a = i * 2.4, d = 4 * Math.sqrt(i); return { x: Math.cos(a) * d, y: Math.sin(a) * d }; }

  /* Push overlapping circles apart and pull each toward the origin */
  function relax(items, gap, iterations, pull) {
    for (var it = 0; it < iterations; it++) {
      for (var i = 0; i < items.length; i++) {
        for (var j = i + 1; j < items.length; j++) {
          var a = items[i], b = items[j], dx = b.x - a.x, dy = b.y - a.y;
          var d = Math.sqrt(dx * dx + dy * dy) || 0.01, min = a.r + b.r + gap;
          if (d < min) {
            var push = (min - d) / 2, ux = dx / d, uy = dy / d;
            a.x -= ux * push; a.y -= uy * push; b.x += ux * push; b.y += uy * push;
          }
        }
      }
      items.forEach(function (c) { c.x *= 1 - pull; c.y *= 1 - pull; });
    }
  }

  /* A group label is a box centred above its parent circle. If another parent
     circle overlaps that box, push the two parents apart (half each). */
  function separateLabel(owner, box, other) {
    var bx = owner.x, by = owner.y - owner.r - box.gap - box.h / 2;          // box centre
    var nx = Math.max(bx - box.w / 2, Math.min(other.x, bx + box.w / 2));    // closest point in the box
    var ny = Math.max(by - box.h / 2, Math.min(other.y, by + box.h / 2));
    var dx = other.x - nx, dy = other.y - ny, d = Math.sqrt(dx * dx + dy * dy);
    var min = other.r + box.margin, push;
    if (d < 1e-6) {
      /* The other circle's centre is inside the box: push it out from the box centre */
      dx = other.x - bx; dy = other.y - by; d = Math.sqrt(dx * dx + dy * dy) || 1;
      push = (min + Math.max(box.w, box.h) / 2) / 2;
    } else {
      if (d >= min) return;                                   // already clear
      push = (min - d) / 2;
    }
    var ux = dx / d, uy = dy / d;
    other.x += ux * push; other.y += uy * push;
    owner.x -= ux * push; owner.y -= uy * push;
  }

  /* Children packed once, in abstract units (radius = √value) */
  function packChildren() {
    return groups.map(function (g, gi) {
      var kids = g.children.map(function (ch, ci) {
        var pos = spiral(ci);
        return { item: ch, group: gi, r: Math.sqrt(ch.value), x: pos.x, y: pos.y };
      });
      relax(kids, 0.5, 200, 0.04);                             // children: ≥ 200 iterations
      /* Centre the children on their bounding box, then enclose them tightly */
      var bx0 = Infinity, bx1 = -Infinity, by0 = Infinity, by1 = -Infinity;
      kids.forEach(function (k) { bx0 = Math.min(bx0, k.x - k.r); bx1 = Math.max(bx1, k.x + k.r); by0 = Math.min(by0, k.y - k.r); by1 = Math.max(by1, k.y + k.r); });
      var mx = (bx0 + bx1) / 2, my = (by0 + by1) / 2, enclose = 0;
      kids.forEach(function (k) { k.x -= mx; k.y -= my; enclose = Math.max(enclose, Math.sqrt(k.x * k.x + k.y * k.y) + k.r); });
      var start = spiral(gi * 3);
      return { group: gi, kids: kids, r: enclose + 0.6, startX: start.x * 3, startY: start.y * 3,
               total: g.children.reduce(function (s, ch) { return s + ch.value; }, 0) };
    });
  }
  var packedGroups = packChildren();

  /* Parents packed from the same start every time (deterministic). With labelBoxes,
     each group's label is treated as part of its footprint, so no label sits on a
     neighbouring circle. Boxes are in abstract units (px ÷ current scale). */
  function packParents(labelBoxes) {
    var parents = packedGroups.map(function (g) {
      return { group: g.group, kids: g.kids, r: g.r, total: g.total, x: g.startX, y: g.startY };
    });
    relax(parents, 2.5, 300, 0.01);                            // parents: ≥ 300 iterations
    if (labelBoxes) {
      for (var it = 0; it < 300; it++) {
        relax(parents, 2.5, 1, 0.005);
        parents.forEach(function (a, i) {
          parents.forEach(function (b, j) { if (i !== j) separateLabel(a, labelBoxes[a.group], b); });
        });
      }
    }
    return parents;
  }

  /* Fit the cluster to the canvas, keeping LABEL_SPACE free above the top circle */
  function fitScale(parents, width) {
    var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    parents.forEach(function (p) {
      minX = Math.min(minX, p.x - p.r); maxX = Math.max(maxX, p.x + p.r);
      minY = Math.min(minY, p.y - p.r); maxY = Math.max(maxY, p.y + p.r);
    });
    var scale = Math.min((width - 8) / (maxX - minX), (HEIGHT - 8 - LABEL_SPACE) / (maxY - minY));
    return { scale: scale, offX: (width - (maxX - minX) * scale) / 2 - minX * scale,
             offY: LABEL_SPACE + (HEIGHT - LABEL_SPACE - (maxY - minY) * scale) / 2 - minY * scale };
  }

  function draw() {
    var c = K.setupCanvas(plot, canvas, HEIGHT), ctx = c.ctx;
    var borderColor = K.token(figure, '--dv-bar-border');

    /* Label boxes depend on the scale, and the scale on the layout — so pack,
       measure the labels at that scale, and repack. Three rounds settle it. */
    ctx.font = K.font(figure, 14);                 // group labels are not axis text → 14px
    var labelPx = groups.map(function (g) { return ctx.measureText(g.name).width + 8; });
    var units = packParents(null), fit = fitScale(units, c.width);
    for (var round = 0; round < 3; round++) {
      var s = fit.scale;
      var boxes = labelPx.map(function (w) { return { w: w / s, h: 18 / s, gap: 10 / s, margin: 4 / s }; });
      units = packParents(boxes);
      fit = fitScale(units, c.width);
    }
    var scale = fit.scale, offX = fit.offX, offY = fit.offY;
    placed = units.map(function (p) {
      return { group: p.group, total: p.total, x: offX + p.x * scale, y: offY + p.y * scale, r: p.r * scale,
               kids: p.kids.map(function (k) { return { item: k.item, x: offX + (p.x + k.x) * scale, y: offY + (p.y + k.y) * scale, r: k.r * scale }; }) };
    });

    placed.forEach(function (p) {
      var color = K.token(figure, groups[p.group].colorToken);
      /* Parent: the group colour at 18% opacity, no edge (one of the allowed transparencies) */
      ctx.globalAlpha = 0.18; ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * growth, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
      p.kids.forEach(function (k) {
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(k.x, k.y, k.r * growth, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = borderColor; ctx.lineWidth = 1; ctx.stroke();
      });
    });

    /* Child labels after 80% — inside, clipped to the circle, chip on mid-tones */
    if (growth > 0.8) {
      ctx.save();
      ctx.globalAlpha = (growth - 0.8) / 0.2;
      ctx.font = K.font(figure, 14);
      placed.forEach(function (p) {
        var style = K.labelStyleFor(figure, K.token(figure, groups[p.group].colorToken));
        p.kids.forEach(function (k) {
          if (k.r <= 22) return;
          var fitW = k.r * 2 * 0.85, value = config.format(k.item.value);
          var lines = k.r > 36 && ctx.measureText(k.item.name).width <= fitW ? [k.item.name, value]
                    : ctx.measureText(value).width <= fitW ? [value] : null;
          if (!lines) return;
          ctx.save();
          ctx.beginPath(); ctx.arc(k.x, k.y, k.r, 0, Math.PI * 2); ctx.clip();
          var blockH = lines.length * 18;
          if (style.chip) {
            var chipW = Math.max.apply(null, lines.map(function (t) { return ctx.measureText(t).width; })) + 8;
            ctx.fillStyle = style.chip;
            ctx.fillRect(k.x - chipW / 2, k.y - blockH / 2 - 2, chipW, blockH + 4);
          }
          ctx.fillStyle = style.color; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
          lines.forEach(function (line, li) { ctx.fillText(line, k.x, k.y - blockH / 2 + li * 18); });
          ctx.restore();
        });
      });
      ctx.restore();
    }

    /* Group labels drawn last, above each parent, after 65% */
    if (growth > 0.65) {
      ctx.save();
      ctx.globalAlpha = (growth - 0.65) / 0.35;
      ctx.font = K.font(figure, 14);
      ctx.fillStyle = K.token(figure, '--dv-axis-text');
      ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
      placed.forEach(function (p) {
        /* Keep the label inside the canvas horizontally */
        var half = ctx.measureText(groups[p.group].name).width / 2 + 4;
        var lx = Math.max(half, Math.min(c.width - half, p.x));
        ctx.fillText(groups[p.group].name, lx, p.y - p.r - 10);
      });
      ctx.restore();
    }
  }

  /* Flat list of children for hover and keyboard */
  function kidsList() {
    var list = [];
    if (placed) placed.forEach(function (p) { p.kids.forEach(function (k) { list.push({ kid: k, parent: p }); }); });
    return list;
  }
  function kidRows(entry) {
    var g = groups[entry.parent.group];
    return [{ label: g.name, value: '', color: 'var(' + g.colorToken + ')' }, { label: config.valueLabel || 'Value', value: config.format(entry.kid.item.value) }];
  }

  /* Hover: smallest child circle under the cursor, else its parent. Tooltip only. */
  canvas.addEventListener('mousemove', function (e) {
    var rect = canvas.getBoundingClientRect(), x = e.clientX - rect.left, y = e.clientY - rect.top;
    function inside(circle) { var dx = x - circle.x, dy = y - circle.y; return dx * dx + dy * dy <= circle.r * circle.r; }
    var kid = kidsList().filter(function (entry) { return inside(entry.kid); })
      .sort(function (a, b) { return a.kid.r - b.kid.r; })[0];
    if (kid) { tooltip.show(kid.kid.item.name, kidRows(kid), e.clientX, e.clientY); return; }
    var parent = (placed || []).filter(inside)[0];
    if (parent) { tooltip.show(groups[parent.group].name, [{ label: 'Total', value: config.format(parent.total) }], e.clientX, e.clientY); return; }
    tooltip.hide();
  });
  canvas.addEventListener('mouseleave', function () { tooltip.hide(); });

  K.keyboardNav(plot, function () { return kidsList().length; }, function (i) {
    var entry = kidsList()[i], rect = canvas.getBoundingClientRect();
    tooltip.show(entry.kid.item.name, kidRows(entry), rect.left + entry.kid.x, rect.top + entry.kid.y);
    K.announce(status, entry.kid.item.name + ', ' + groups[entry.parent.group].name + ': ' + config.format(entry.kid.item.value));
  }, tooltip.hide);

  K.whenReady(plot, function () {
    var cells = [];
    groups.forEach(function (g) { g.children.forEach(function (ch) { cells.push([g.name, config.format(ch.value)]); }); });
    K.fillTable(figure.querySelector('table'), cells);
    K.renderLegend(figure.querySelector('.dv-legend'), groups);
    var m = K.motion(figure);
    K.animate(m.duration, function (elapsed) { growth = K.progressAt(elapsed, 0, m); draw(); });
    K.onRedraw(plot, draw);
  });
}
```

---

## 19. Pre-ship Checklist

- [ ] Native Canvas 2D + ADS chart kit — no chart library, no CDN script, no React
- [ ] Every colour read from a `--dv-*` token on each draw — no hex in chart code
- [ ] Checked in light **and** dark mode; theme switch redraws the chart
- [ ] Animation on first view and data change; morphs from the current state; `prefers-reduced-motion` draws instantly
- [ ] Hover shows the tooltip only — no fill, opacity, brightness or outline change on any mark; `mouseleave` hides it
- [ ] Value labels hidden unless requested
- [ ] Plot is focusable; arrow keys read values; focus ring visible
- [ ] Canvas and tooltip `aria-hidden="true"`; figure named by its `<figcaption>`; takeaway in a hidden `<p>`
- [ ] Hidden data table: structure in the markup, every `<th>` has `scope`, caption names chart + filters + unit, fixed row order, missing values empty, wrapped in a visually-hidden `<div>`
- [ ] `<output role="status">` live region with default text; announces filter changes
- [ ] No text cut off, truncated or rotated; 12px only for axis labels and tooltips, all other chart text ≥ 14px, legend ≥ 14px; sentence case
- [ ] At a 390px viewport, `document.documentElement.scrollWidth` equals the viewport width
- [ ] Percentages rounded to whole numbers; rounding totals handled per §0.12
- [ ] Single metric = one colour; series in palette order; neighbouring segments pass §0.13
- [ ] Every filled mark has its 1px edge or separator; square corners (`fillRect`)
- [ ] Legend matches chart colours and order; square 8×8px swatches with a 1px edge; 400 weight
- [ ] Lines, outlines, nodes and unedged dots reach 3:1 against the surface in light **and** dark (§0.13)
- [ ] Labels on fills pass WCAG 2 (4.5:1) **and** APCA (Lc 60), or sit on a chip — via `labelStyleFor()`
- [ ] No label overlaps another mark or label (§0.10)
- [ ] Every insight is true for the data — and for every filter option (§15.1)
- [ ] Insights: one `.dv-insight-item` spec — 1–2 sentences, 14px text, 16px filled icon by type, 4px left border on semantic types; an insight group has at most 5 items (§15, §16.7)
- [ ] MetricCards: value 40px / 600; label 14px sentence case; trend chip with the status colour on the arrow only, direction in words, comparison as visible 14px text under the chip; light card unless inverse is requested (§8.1, §8.2)
- [ ] Chart limits respected: bar ≤ 12 categories, line ≤ 3 series, pie ≤ 6 slices (2 minimum), legend ≤ 7 items (§12.10, §14.8, §17.9, §13.9)
- [ ] Panels in a row end level — no empty band under a shorter chart (§0.16)
- [ ] Filter chips: radio or checkbox semantics, group label names the chart, checkmark on selected, 44px targets on mobile (§0.15)
- [ ] Filter changes animate from the current state, axis included; tooltip hides; table, caption and `<output>` update
