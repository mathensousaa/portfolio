---
phase: "2"
plan: "01"
status: complete
---

# Plan 02-01 — Summary

**Shipped:** 2026-10-20

## What changed

Two source files, two values — the phase was narrower than the roadmap assumed because two of its
four requirements were already satisfied by the post-milestone polish.

| Change | File | Before | After |
|---|---|---|---|
| Hero display size | `src/globals.css` | `clamp(44px, 6.8vw, 140px)` | `clamp(44px, 8.8vw, 168px)` |
| Contato shell height | `src/components/sections/section.tsx` | `minHeight: 'viewport'` | `minHeight: 'content'` |
| Contato padding | `src/components/sections/section.tsx` | `pad: 'section'` (112 / 200) | `pad: 'contact'` (112 / 112) |

## Measured (1440×900, production build)

- Hero name: **1030px wide = 72% of the viewport** at **127px**, on **one line** — inside the
  65–75% band the criterion names.
- `#top`: **900px** = exactly `100svh`.
- `#contato`: **899 → 811px**; content 587px plus symmetric 112px padding.
- Footer: **356px** (unchanged).
- `✓ all 35 probes passed`; byte line `phase-03-budget total 61378 ceiling 61440 headroom 62`.

## Already true, verified not rebuilt

- **V2-HERO-02** — `#top` was already `100svh` (shell 1 is `minHeight: 'viewport'` and the inner
  section is `flex-1`), and the hero carries no eyebrow.
- **V2-LAYOUT-02** — the footer shell already carried `minHeight: 'content'`.

## Two measurement corrections worth recording

1. **The mockup's 69% width was font-dependent.** The mockup renders with a system-sans fallback, so
   its 126.7px produced a narrower line than the app's real Inter. Measuring the app's `<h1>`
   **bounding box** returns the container width (a block element), not the glyph width — the first
   reading of "84%" was that box. The correct measure is a `Range` over the text, which gives 72%.
2. **Contato was already at content height.** With `min-h-svh` removed it measured 899px — its 587px
   of content plus 112 + 200px of section padding. Content-height alone changed nothing visible, so
   the closing section adopted a symmetric 112/112 padding variant (`contact`), which is what
   actually makes it read as a closing statement rather than a screen.

## Known limitation (recorded, not changed)

The hero's base flashlight layer keeps the owner-approved `text-tertiary/50` alpha. At rest the outer
letters sit near 2:1 against the dark surface; the reduced-motion path shows the cream core, so the
readable state is preserved. D-03 intentionally leaves this to the owner rather than changing it in
a phase about type size.
