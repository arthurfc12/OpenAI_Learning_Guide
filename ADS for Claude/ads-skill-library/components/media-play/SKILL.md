---
name: media-play
description: "ADS Media Play Button (ads-media-play): sizes, states, tokens, and accessibility. Use when UI includes a play control for video or audio."
---

# ADS Media Play Button

This skill covers the ADS Media Play Button component (`ads-media-play`). It depends on `foundation` — all token values, spacing, motion, and accessibility rules defined there apply here.

> Always run the **Pre-build Checklist** from `foundation` before finalising any Media Play instance.

---

## 1. Media Play Button

### 1.1 Overview

The ADS Media Play Button is a square icon button displayed over video thumbnails to signal playable media. It renders the Accenture brand-purple square with a white right-pointing play triangle, matching the ADS Core Library Media Play Button spec.

Two sizes serve different contexts:
- **SM (48×48px)** — nested media cards, thumbnail lists, sidebar panels
- **MD (80×80px)** — hero video players, full-width feature media

The button has no border-radius (square per spec) and no gradient overlay — it stands cleanly on any thumbnail image.

ADS Hub page: `Components/media-play.html` (Hub only — not shipped with this plugin)
Web component: `ads-spec-media-play.js`

---

### 1.2 When to Use

| Situation | Rationale |
|---|---|
| Thumbnail image indicating a playable video | Primary use case — signals "tap to play" |
| Hero video section | Use MD size for prominence |
| Nested media cards | Use SM size for cards in a grid or sidebar |
| Video detail page link from a thumbnail | Use `href` attribute for direct-link thumbnails |

---

### 1.3 When Not to Use

- **Audio-only content** — the play triangle implies video; use a different control for podcast or audio.
- **Inline media controls** — use a dedicated player control bar, not this button.
- **Non-media interactive elements** — this button carries strong "play video" semantics.

---

### 1.4 Anatomy

```
┌──────────────────┐
│                  │
│    ▶             │   ← square purple background (brand-300)
│                  │   ← white play triangle (60% of button size)
│                  │
└──────────────────┘
```

| Part | Required | Notes |
|---|---|---|
| Button/link shell | Yes | Square, brand-300 rested, brand-400 on hover. Renders as `<button>` or `<a>` |
| Play triangle icon | Yes | White filled triangle. Inline SVG, no external asset dependency |

The component does **not** include the thumbnail image or wrapper — the caller provides those.

---

### 1.5 Sizes

| size | Dimensions | Use case |
|---|---|---|
| `sm` (default) | 48 × 48 px | Media cards, list thumbnails, sidebar panels |
| `md` | 80 × 80 px | Hero video players, full-width feature media |

---

### 1.6 States

| State | Background | Notes |
|---|---|---|
| Rested | `--color-brand-300` (#A100FF) | Default |
| Hover  | `--color-brand-400` (#7500C0) | Also applies on keyboard focus-visible |
| Activated | Hidden (`hidden` attribute, prototype pattern) | Hide it after the tap to show that playback started. Never `opacity: 0` — an invisible button stays focusable and clickable |

---

### 1.7 Props / API

**Attributes:**

| Attribute | Type | Default | Description |
|---|---|---|---|
| `size` | `"sm"` \| `"md"` | `"sm"` | Button dimensions |
| `label` | string | `"Play video"` | Accessible name. Update after activation to "Pause video" if needed |
| `href` | string | — | When set, renders as `<a>` for direct navigation. No `ads-media-play-click` is fired |

**Events:**

| Event | Detail | Fires when |
|---|---|---|
| `ads-media-play-click` | — | Button (non-link) variant is clicked or activated via keyboard. `bubbles: true, composed: true` |

---

### 1.8 Positioning

The component is `display: inline-block` and does not self-position. Center it over a thumbnail with:

```css
.thumbnail-wrapper {
  position: relative;
}
ads-media-play {
  position:  absolute;
  top:       50%;
  left:      50%;
  transform: translate(-50%, -50%);
  z-index:   1;
}
```

---

### 1.9 Script Load Order

```html
<script src="ads-spec-media-play.js"></script>
```

No dependencies — standalone component.

---

### 1.10 Usage Examples

```html
<!-- SM (default) — button, fires ads-media-play-click -->
<div style="position:relative; display:inline-block;">
  <img src="thumb.jpg" alt="Video title" style="display:block;" />
  <ads-media-play id="play-btn" style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);z-index:1;"></ads-media-play>
</div>
<style>
  /* The component sets display:inline-block on itself, which beats the browser's
     own [hidden] rule — this page rule makes the hidden attribute work. */
  ads-media-play[hidden] { display: none; }
</style>
<script>
  const playBtn = document.getElementById('play-btn');
  playBtn.addEventListener('ads-media-play-click', () => {
    // Start playback, move focus to the player, then hide the button
    playBtn.hidden = true;
  });
</script>

<!-- MD — hero video player -->
<div style="position:relative;">
  <img src="hero-thumb.jpg" alt="Keynote presentation" style="display:block;width:100%;" />
  <ads-media-play size="md" label="Play keynote"
    style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);z-index:1;">
  </ads-media-play>
</div>

<!-- Link variant — navigates to video page -->
<div style="position:relative; display:inline-block;">
  <img src="thumb.jpg" alt="Product overview" style="display:block;" />
  <ads-media-play href="/videos/product-overview" label="Watch product overview"
    style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);z-index:1;">
  </ads-media-play>
</div>
```

---

### 1.11 Token Cheat-sheet

```css
/* Sizes */
width:  48px; height: 48px;   /* sm */
width:  80px; height: 80px;   /* md */

/* Background */
background: var(--color-brand-300, #A100FF);   /* rested */
background: var(--color-brand-400, #7500C0);   /* hover */

/* Shape — no border-radius (square per spec) */
border-radius: 0;

/* Icon */
fill: var(--color-white);   /* white play triangle */
width:  60%;     /* of button size */
height: 60%;     /* of button size */

/* Motion */
transition: background var(--duration-fast, 150ms) var(--easing-standard);
```

---

### 1.12 Accessibility

| Rule | Detail |
|---|---|
| Accessible name | Always provide a descriptive `label` attribute. Default "Play video" is acceptable; prefer context-specific names like "Play Q3 earnings call" |
| Button vs link | Use `<button>` (no href) when the component triggers JS playback. Use `<a>` (href set) when it navigates to a video page |
| Focus ring | 2px brand-300 outline, 2px offset — keyboard users see a clear ring |
| Icon | SVG has `aria-hidden="true"` and `focusable="false"` — the accessible name comes from the `aria-label` on the button/link, not the icon |

---

### 1.13 Constraints & Guardrails

| Do | Don't |
|---|---|
| Position the button absolutely over a `position:relative` wrapper | Rely on the component to self-position |
| Use `size="md"` for hero/full-width media | Use SM on a large hero — it will appear too small |
| Update `label` attribute to "Pause video" after activation | Leave the label as "Play video" once playing starts |
| Use `href` for thumbnail links to video detail pages | Combine `href` with `ads-media-play-click` — the event is not fired for links |
| Hide the button after activation with `hidden` (plus the `ads-media-play[hidden]` page rule) and move focus to the player | Fade it to `opacity: 0` — it stays focusable and clickable — or remove and re-insert the element to simulate state changes |
