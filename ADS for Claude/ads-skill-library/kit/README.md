# ADS kit

The files a page needs to actually render ADS. Skills describe the design system; the
kit makes it work. Claude copies what a build needs from here into the project (see
`core/design/SKILL.md` §2b).

**Do not edit anything in this folder.** Every file is an unmodified copy from the
ADS Hub, which is the source of truth — except `fonts/graphik.css` (see below).

## Copied from

| | |
|---|---|
| ADS Hub repo | `canvas-ux-projects/_git/ads_hub` (Azure DevOps) |
| Hub commit | `5063d14` — "Merged PR 72: Gen AI Collaborative Workspace components…" |
| ADS version | 3.3 |
| Copied on | 2026-11-30 |

## What's here

| Kit path | Copied from (Hub path) | What it is |
|---|---|---|
| `spec-tokens.css` | `spec-tokens.css` | Every ADS token, light and dark (light/dark apply under `data-theme`) |
| `spec-components/*.js` | `Spec Components/*.js` (all 83 files) | The `<ads-*>` web components. Plain JavaScript, no dependencies, prototype grade |
| `images/Gradient.png` | `Images/Gradient.png` | The shared brand gradient image |
| `fonts/Graphik-{Light,Regular,Semibold}-Web.woff2` | `temp/static/storybook/assets/fonts/graphik/` | Graphik, the brand typeface (approved by legal and brand). Only the three weights ADS uses |
| `fonts/graphik.css` | Adapted from `temp/static/storybook/assets/styles/fonts.css` | Loads Graphik. Rewritten by the library: the Hub's version uses absolute `/assets/…` paths that only work on the Hub's server |

Not included: the GT Sectra Fine serif (not in the Hub) and the Hub's sample images and portraits.
