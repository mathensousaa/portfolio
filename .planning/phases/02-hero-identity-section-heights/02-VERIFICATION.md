---
phase: 2
phase_name: Hero Identity & Section Heights
verified: 2026-10-20
status: passed
score: 7/7 must-haves verified
covered_files:
  - src/globals.css
  - src/components/sections/section.tsx
  - .planning/phases/02-hero-identity-section-heights/02-CONTEXT.md
  - .planning/phases/02-hero-identity-section-heights/02-01-PLAN.md
  - .planning/phases/02-hero-identity-section-heights/02-01-SUMMARY.md
behavior_unverified: 0
overrides_applied: 0
gaps: []
covered_digest: "v3:sha256:de30ae259e980db618d032480c4a4c37e34463749d78523a3894a91518110379"
---

# Phase 2: Hero Identity & Section Heights — Verification Report

**Phase Goal:** The hero reads as the same editorial family as the six sections below it, and the closing sections stop occupying a full viewport.

**Verified:** 2026-10-20 — initial verification (no previous VERIFICATION.md)
**Status:** passed
**Method:** goal-backward. The gate was re-run from a clean `.next`, and every numeric claim in `02-01-SUMMARY.md` was re-measured on a fresh production server (`next start`, port 4015) at 1440×900 with Playwright/Chromium. Nothing below is copied from the SUMMARY.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence (re-measured) |
|---|-------|--------|------------------------|
| 1 | **D-01 / SC1** — the hero name spans 65–75% of the 1440 viewport on one line at the new display size | ✓ VERIFIED | `Range` over the base `<h1>` text: **1030.3px = 71.5%** of 1440, **1 line box**, computed `font-size: 126.72px` (band 120–132). The block box is 1216px — measuring the box, not the text, is the trap the SUMMARY warned about and it reproduces. |
| 2 | **D-02 / SC2** — three flashlight layers stay structurally distinct and the pointer still moves them; glow and ring untouched | ✓ VERIFIED | 3 layers in DOM: base `oklab(… / 0.5)`, mid full `oklch(0.5213 0.0847 157.6)`, core `oklch(0.9861 0.0365 102.1)`. Pointer move x=188px → x=988px changed **both** mid and core masks; idle radii 180/80 → pointer 300/130. Glow div present at 520×520 (`HERO_GLOW.offsetPx` −260), ring present at 28×28. `git diff` touches neither `hero-flashlight.tsx` nor any cursor file. |
| 3 | **D-03** — the base layer keeps the owner-approved `text-tertiary/50`, and reduced motion still provides a readable state | ✓ VERIFIED | Base computed colour carries alpha **0.50196** at rest. Under `prefers-reduced-motion: reduce` the base resolves to **rgb(255,252,224) at alpha 1.0** (cream, 19.0:1) — the readable path is intact. |
| 4 | **D-04 / V2-LAYOUT-01 (SC5)** — Contato adopts the per-shell `minHeight: 'content'` mechanism, not an ad-hoc className | ✓ VERIFIED | `SHELLS[5]` reads `pad: 'contact'`, `minHeight: 'content'`; the one `fillsViewport` branch reads the field. Exactly **2** shells carry `'content'` (contato, footer) and **5** carry `'viewport'`, confirmed against rendered `min-h-svh` classes. `#contato` = **811px** = 587px content + 112 + 112. |
| 5 | **D-05** — the size lives in the globals type scale; no inline literal, no new colour | ✓ VERIFIED | `src/globals.css:192` `--type-hero-display-size: clamp(44px, 8.8vw, 168px)`, consumed by `@utility text-hero-display` at :927. `git diff` = 2 files, **4 insertions / 3 deletions**: one clamp, one `SHELLS` pair, one `PADDING.contact` line (same tokens as `section`, symmetric). No colour added. |
| 6 | **V2-HERO-02 / SC3 + SC4** — `#top` is exactly `100svh`, no eyebrow, Sobre begins at the fold | ✓ VERIFIED | `#top` height **900** = `innerHeight` 900 = a measured `100svh` probe element 900. Zero eyebrow candidates inside `#top`; `innerText` starts directly with `matheus de sousa`. Sobre's **layout** top is `offsetTop` **844** (the deliberate −56px section overlap, `--section-overlap`). Its painted top at scroll 0 is 1384 because Phase 8's scrubbed seam applies `matrix(1,0,0,1,0,540)` (60vh) and returns it to 0 over the first viewport of scroll — pre-existing handoff choreography, absent from this phase's diff and absent under reduced motion (painted top = 844 = layout top). No second screenful sits between hero and Sobre. |
| 7 | **V2-LAYOUT-02 (SC5)** — the footer sizes to content and its line row stays intact | ✓ VERIFIED | Footer shell `minHeight: 'content'`, no `min-h-svh` class, measured **356px**. One `[data-footer-row]` holding all **3** lines (`© 2026 matheus de sousa`, `matheusousa.dev`, `voltar ao topo ↑`). |

**Score:** 7/7 truths verified (0 present-but-behavior-unverified)

### Deferred

| Item | Owner decision | Measured |
|------|----------------|----------|
| Hero base layer contrast at rest | **D-03 — the owner owns it.** `text-tertiary/50` is the mockup's approved alpha; the phase was about type size, and the SUMMARY recorded the limitation instead of silently changing it. **Not a criterion failure**: SC2 asks the layers be *distinct* (base deeper than mid, core cream), which they are. | Base composited over `oklch(0.147 0.004 49.25)` (rgb 12,10,9) = rgb(35,65,48) → **1.76:1** (the SUMMARY's "near 2:1" is accurate). Mid **3.76:1**, core **19.0:1**; reduced-motion base **19.0:1**. Worth an owner decision on accessibility grounds (below the 3:1 large-text floor), but outside this phase's contract. |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `src/globals.css` | enlarged `--type-hero-display-size` clamp | ✓ VERIFIED | `clamp(44px, 8.8vw, 168px)`; all four `--type-hero-display-*` consumers unchanged (weight 800, tracking −0.055em, leading 1) |
| `src/components/sections/section.tsx` | `SHELLS[5].minHeight = 'content'` | ✓ VERIFIED | plus the `contact` padding variant consumed only by shell 6 |
| `src/components/sections/hero.tsx` | three layers | ✓ VERIFIED | untouched by this phase; 3 `data-hero-layer` nodes render one name |
| `src/components/sections/hero-flashlight.tsx` | 520px glow / mask writer | ✓ VERIFIED | untouched; masks respond to pointer |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `hero.tsx` `<h1>`/mid/core | `--type-hero-display-size` | `text-hero-display` utility | ✓ WIRED | all three layers compute 126.72px at 1440, so one token moves all three |
| `section.tsx` `Section` | `SHELLS[i].minHeight` | `fillsViewport` branch | ✓ WIRED | `min-h-svh` present on shells 1–5 only; absent on 6–7 in the rendered DOM |
| `PADDING.contact` | shell 6 only | `PADDING[shell.pad]` | ✓ WIRED | `padding: 112px` top and bottom measured on `#contato` |

### Data-Flow Trace (Level 4)

Not applicable — no new data path. The hero name is still `Profile.name` passed from `page.tsx` and rendered lowercase; the measured text is the real payload (`matheus de sousa`), not a placeholder.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Hero name is one line at 1440 | Chromium `Range.getClientRects()` | 1 rect, 1030.3px, 126.72px | ✓ PASS |
| Name wraps, never clips, below 1200 | widths 1200/1100/1024/900/768/600/480/390/360 | 1 line down to 480; 2 lines at 390 and 360; `scrollWidth == clientWidth`, `document.scrollWidth == innerWidth` at every step | ✓ PASS |
| Flashlight follows pointer | mask value at x=188 vs x=988 | mid and core masks both moved | ✓ PASS |
| `#contato` is content-sized | `getBoundingClientRect()` | 811 < 900, equals content + 112 + 112 | ✓ PASS |
| Footer line row | DOM query | 1 row, 3 lines, 356px | ✓ PASS |

### Probe Execution

| Probe | Command | Result | Status |
|-------|---------|--------|--------|
| full suite (35) | `npm run probe` | `✓ all 35 probes passed`; `phase-04-hero … heroLayers 3`, `surface glow {"sizePx":520,…}`, `phase-06-contact … footerLines 3` | ✓ PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| V2-HERO-01 | 02-01 | hero name at editorial scale, three-layer treatment, pointer unchanged | ✓ SATISFIED | truths 1–3 |
| V2-HERO-02 | 02-01 | hero exactly one viewport, no eyebrow | ✓ SATISFIED | truth 6 |
| V2-LAYOUT-01 | 02-01 | Contato sizes to content | ✓ SATISFIED | truth 4 |
| V2-LAYOUT-02 | 02-01 | footer sizes to content | ✓ SATISFIED | truth 7 |

No orphaned requirements: all four Phase 2 IDs appear in `02-01-PLAN.md`'s `requirements`.

### Anti-Patterns Found

None. No `TBD`/`FIXME`/`XXX`, no placeholder literal, no hardcoded empty data, no new file. Both changed files are substantive (a live token read by three layers; a table entry read by the one `fillsViewport` branch).

## Gaps

None.

## Human Verification

None. Every criterion in this phase is numeric and was measured directly; the one experiential question (the contrast of the base layer) is an owner product decision recorded under **Deferred**, not an unverified truth.

## Evidence

Canonical chain, run from a clean build (`rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe`):

```
> portfolio-2@0.1.0 lint
> next lint

✔ No ESLint warnings or errors

> portfolio-2@0.1.0 build
> next build

   ▲ Next.js 15.2.4
   - Environments: .env

   Creating an optimized production build ...
 ✓ Compiled successfully
   Linting and checking validity of types ...
 ✓ Generating static pages (8/8)
   Finalizing page optimization ...
   Collecting build traces ...
```

`npx tsc --noEmit` and `npx tsc -p tsconfig.probe.json` both exited 0 with no diagnostics. The probe run ended:

```
phase-08-perf … budgetLine "phase-03-budget total 61378 ceiling 61440 headroom 62 (own files 8)"
perf-ok
phase-08-fallback … fallback-ledger-ok
phase-01-experience companies 6 roles 7 abdou 2023-07-01..2025-09-01 months 27 logos 6 order 7 oldest-first
experience-ok
✓ all 35 probes passed
```

Byte line is unchanged at `61378 / 61440 / 62`.

Re-measured rendered values (production server, 1440×900, Playwright):

```
h1 Range text width   1030.3px  (71.5% of 1440)
h1 computed size      126.72px  (8.8vw), line-height 1, font-family Inter
h1 line boxes         1
#top                  900px  (innerHeight 900, 100svh probe 900)
#sobre                offsetTop 844  (-56px design overlap); painted top 1384
                      matrix(1,0,0,1,0,540) = Phase 8 seam 60vh, 0 under reduced motion
#contato              811px  (content 587 + 112 + 112)
footer                356px  (1 data-footer-row, 3 lines)
shells min-h-svh      1-5 true, 6-7 false
layers base/mid/core  alpha .50196 / full tertiary / full cream
pointer masks         188px -> 988px (mid and core both moved)
glow / ring           520x520 / 28x28
```

## VERIFICATION COMPLETE

**Status:** `passed` — 7/7 must-haves verified (0 present-but-behavior-unverified, 0 gaps, 0 human items).
**Re-measured:** hero name **1030.3px = 71.5%** at **126.72px**, one line; `#top` **900 = 100svh**; `#contato` **811px** (587 + 112/112), footer **356px**.
**Deferred:** base-layer `text-tertiary/50` sits at **1.76:1** at rest (mid 3.76:1, core 19:1) — an owner decision recorded under D-03, not a criterion failure.
