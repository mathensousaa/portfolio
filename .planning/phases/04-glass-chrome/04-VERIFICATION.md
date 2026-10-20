---
phase: 04-glass-chrome
verified: 2026-10-20T16:10:00Z
status: gaps_found
score: 6/8 must-haves verified
covered_files:
  - src/globals.css
  - src/components/sections/header.tsx
  - src/components/sections/header-constants.ts
  - src/components/sections/dock-constants.ts
  - src/components/sections/navbar.tsx
  - src/components/sections/navbar-link.tsx
  - src/components/sections/dock.tsx
  - src/hooks/use-active-section.ts
  - src/hooks/use-proximity-magnify.ts
  - scripts/probe/render-reads-04.cjs
  - scripts/probe/phase-04-glass.ts
behavior_unverified: 0
overrides_applied: 0
gaps:
  - truth: "Both pills use the same glass recipe — content behind each is visibly blurred"
    status: failed
    reason: "The surface is scoped to `@media (min-width: 768px)`. The docked state is not, so below 768px the six dock icons, the divider and the CV anchor are visible over the page with background-color rgba(0,0,0,0), backdrop-filter none and box-shadow none. Pre-Phase-4 `DOCK_THEMES` painted a background on the dock contents at every width, so this is a mobile regression introduced by 04-01. The rendered evidence was taken at 1440x900 only."
    artifacts:
      - path: "src/globals.css"
        issue: "The only glass surface rule sits inside @media (min-width: 768px) (lines 1105-1113); [data-dock-contents] is revealed while docked at every width (1157-1174) and [data-dock-nav] is resized at every width (1135-1139)."
      - path: "src/components/sections/dock.tsx"
        issue: "The contents root paints no surface (lines 240-247); the removed DOCK_THEMES variant was the pre-phase surface at all widths."
    missing:
      - "Paint the glass on the state, not the breakpoint: [data-dock-state='docked'] [data-dock-nav] carries the recipe at every width (or hide the dock contents below md, which is not the current design)."
      - "Add a 375x812 rendered read to scripts/probe/render-reads-04.cjs so criterion 1 is proved where this can appear."
  - truth: "The active capsule marks the current section in both states"
    status: failed
    reason: "The band-share rewrite is still a snapshot taken at the IntersectionObserver's enter/exit crossing (no thresholds), not a live coverage read. With continuous wheel scrolling the map holds the coverage at the instant a section entered the band — measured 16/90 for sobre, 76/90 for skills, 16/90 for projetos, 61/90 for contato — so a later section never overtakes an earlier one and `resolveActive` keeps the previous index when everything reads zero. Three of three wheel passes failed: at scrollY 9010 (Contato) the active section, the dock capsule and `aria-current` read `Skills` (two runs) or `Experiencia` (one run) — the theme stayed `green`, which both sections share, so it cannot expose the error; `projetos` was skipped in one full pass. The hash-jump readings in the phase evidence are correct only because a jump produces an entry at full coverage."
    artifacts:
      - path: "src/hooks/use-active-section.ts"
        issue: "lines 143-149 store `intersectionRect.height / rootBounds.height` from the entry alone; the observer options (line 156) carry no `threshold`, so no entry is delivered when a section later covers the whole band. The comment's claim that 'a fully covered band reads 1 for every stage in it' is false. lines 124-135 keep the previous active index when every stored ratio is 0."
      - path: ".planning/phases/04-glass-chrome/04-RENDERED-EVIDENCE.md"
        issue: "The per-section table (rows 52-57) is not reproducible: a re-run of the committed reader recorded `experiencia` at index 2 / width 108 (Projetos) for the same scrollY 5483."
    missing:
      - "Measure coverage continuously rather than only on threshold crossings (e.g. thresholds [0, 0.5, 1] plus an explicit re-read, a scroll-driven measurement, or an observer callback that stores `entry.isIntersecting` and re-measures the band on each fire)."
      - "Make `resolveActive` fall back to a measured topmost covering section instead of the previous index."
      - "Re-take the six-section table with a real wheel pass, not only hash jumps."
---

# Phase 4: Glass Chrome Verification Report

**Phase Goal:** The header's two states share one glass language — an expanded labelled nav and a compact Dynamic-Island-style icon dock, both with proximity magnify and gap growth.

**Verified:** 2026-10-20
**Status:** gaps_found
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths (the 8 roadmap success criteria)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Both pills use the same glass recipe, zero `border-width`, content behind blurred | ✗ FAILED | At 1440 both states are identical: `blur(24px) saturate(1.8) brightness(1.06)`, `oklab(0.11492 … / 0.52)`, the same inset+lift shadow list, `border-top-width 0px`. **At 375×812 docked the same node reads `rgba(0,0,0,0)` / `none` / `none` while six icons are visible** — the recipe is inside `@media (min-width: 768px)` (globals.css:1105). |
| 2 | The capsule marks the current section in both states and does not move on hover; hover is a label tint | ✗ FAILED | The no-move half is verified: dock capsule `x` 0 → −0.39 (width 44 both), expanded marker `x` 0 → 0 (width 92 both), label `oklch(0.709 0.01 56.259)` → `oklch(0.98611 0.03648 102.074)`. **The current-section half fails under normal wheel scrolling** — at scrollY 9010 the active section, `aria-current` and capsule read `Skills` (2 runs) or `Experiencia` (1 run); see Gaps. |
| 3 | Six icons, one `aria-current`, tooltip on hover/focus, no progress bar | ✓ VERIFIED | 6 `[data-dock-link]` at 44×44, one `aria-current="true"`; tooltip opacity 1 on hover and 1 on focus with the same text (`Skills`); `[role=progressbar]` count 0; probe `progress 0 tooltip 1 divider 1 cv 1`. |
| 4 | Hover magnifies the item and widens the row; gaps grow and settle | ✓ VERIFIED | Dock 349 → 395 (+46), gap 28 → 35.1 → 28 on leave; expanded 438 → 487.97 (+49.97), gap 36.11 → 43.85; boxes `[47.91, 54.55, 59.39, 54.67, 48, 44.95]`. |
| 5 | One model both states, +0.35 at the pointer, 100px radius, lerped; the pointer's item grows | ✓ VERIFIED | `MAGNIFY {amplitude .35, radiusPx 100, liftPx 3, smoothing .18}` declared once; two callers of one hook; one `gsap.ticker`; peak 59.39/44 = 1.3498, neighbours ≈1.24, ends 1.089 / 1.022. |
| 6 | The `ms` logo and the language toggle do not move | ✓ VERIFIED | logo `x` 16 → 16, toggle `x` 1302.8 → 1302.8, toggle right 1424 → 1424 across a hover that grew the nav by 49.97px (`1fr auto 1fr` absorbs it). |
| 7 | Reduced motion: no magnification, no gap growth, no morph; capsule tracks; icons navigate | ✓ VERIFIED | `reducedMotion: reduce`: all six boxes 44→44 (delta 0), gap 28→28 (delta 0); capsule 647.5 = active 647.5; 6/6 hrefs resolve; belt 869-877 sets `transition: none !important` on the nav, items, contents, capsule, tooltip and links. |
| 8 | Surface probe tuple stays `0/0/0/0`; six carriers survive | ✓ VERIFIED | `scrollWidth 1440 = innerWidth 1440`; six named carriers present (`carriersTotal 9`, the attribute total); `phase-04-about` prints `pageSurface 0/0/0/0`; dock anchors 6. |

**Score:** 6/8 truths verified.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `src/globals.css` | The one glass recipe + the three theme pairs + the morph | ✓ VERIFIED (desktop) / ✗ mobile | `--glass-filter/-edge/-lift/--glass-surface-alpha` at 454-457; theme pairs 1081-1103; surface 1105-1113 (md-gated — the gap). |
| `src/components/sections/dock.tsx` | Six anchors, capsule, tooltip, divider, CV, no progress | ✓ VERIFIED | 6 anchors, capsule from `offsetLeft/Top/Width/Height`, tooltip `data-active`, no bar; `naturalWidth`/`fitPill` keep the docked pill around its boxes. |
| `src/components/sections/navbar.tsx` | Capsule from the section, magnify in the expanded state | ✓ VERIFIED | `NAV_CAPSULE_SECTION_INDEX` resolves the detector index; `placeIndicator` writes `left` from `items.offsetLeft` (the docked-offset fix). |
| `src/hooks/use-proximity-magnify.ts` | One box-writing model, capability-gated, one ticker | ✓ VERIFIED | `s = 1 + 0.35·exp(-(d/100)²)`, lerp .18, writes the real box + glyph scale, removes its ticker entry on settle/unmount. |
| `src/hooks/use-active-section.ts` | Six observers, one active section | ✗ STALE under continuous scroll | The band division is an entry-time snapshot; see the gap. |
| `scripts/probe/render-reads-04.cjs` | Reproducible browser reads | ⚠️ PARTIAL | Re-ran green, but one per-section row differed (experiencia read as Projetos). |

### Key Link Verification

| From | To | Via | Status |
|------|----|-----|--------|
| `dock.tsx` / `navbar.tsx` | `use-proximity-magnify.ts` | `useProximityMagnify` (2 callers) | ✓ WIRED |
| `use-active-section.ts` | `header.tsx` → `NavBar` → `Dock` | `activeIndex` prop drives `aria-current` + both capsules | ✓ WIRED (value wrong under continuous scroll) |
| `dock-constants.ts` `data-dock-theme` | `globals.css` theme pairs | Detector writes the attribute; stylesheet reads it | ✓ WIRED |
| `header.tsx` root | `globals.css` `[data-dock-state='docked']` | `useScrollProgress` writes the state | ✓ WIRED |

### Data-Flow Trace (Level 4)

| Artifact | Data variable | Source | Produces real data | Status |
|----------|---------------|--------|--------------------|--------|
| Dock capsule | `activeIndex` | `useActiveSection` → `DOCK_SECTIONS` | Real detector, but stale under wheel scroll | ⚠️ |
| Dock tooltip | `hovered` | Pointer/focus handlers | Real | ✓ |
| Magnified boxes | `MAGNIFY` + pointer | gsap ticker per frame | Real | ✓ |

### Behavioral Spot-Checks (independent re-measure, 1440×900, production build on :4007)

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Canonical chain | `rm -rf .next && tsc && lint && build && tsc -p tsconfig.probe.json && probe` | exit 0; `✓ all 37 probes passed`; `61378 / 61440 / 62`; plugins `["ScrollTrigger","SplitText"]` | ✓ PASS |
| Glass at 79 vs 81 | computed styles at scrollY 79 / 81 | state top→docked, theme `dark` both; identical surface strings; width 438→349; height 56 both | ✓ PASS |
| Pill width + gaps, docked | rest → hover | 349→395; 28→35.1; settle 28 | ✓ PASS |
| Pill width + gaps, expanded | rest → hover | 438→487.97; 36.11→43.85 | ✓ PASS |
| Capsule vs hover | rest → hover a different item | dock 0 → −0.39 (w 44); expanded 0 → 0 (w 92) | ✓ PASS |
| Anchors | rest → magnified | logo 16→16 / toggle 1302.8→1302.8 / right 1424→1424 | ✓ PASS |
| Six sections, settled | jump + 3 stable reads each | `top, sobre, skills, projetos, experiencia, contato` — all six correct, `aria-current` agrees (`0,0,1,2,3,3`) | ✓ PASS (jump path) |
| Six sections, wheel path | 3 real wheel passes to the bottom | bottom reads `Skills` (2×) / `Experiencia` (1×); Contato never marked; `projetos` skipped once | ✗ FAIL |
| Reduced motion | boxes/gap/capsule/hrefs | 0 / 0 / 647.5=647.5 / 6 of 6 | ✓ PASS |
| Surface + carriers | DOM | 1440=1440; carriers 6/6 (attribute total 9); progress nodes 0 | ✓ PASS |
| Docked at 375×812 | computed styles | background `rgba(0,0,0,0)`, filter `none`, shadow `none`, six icons visible | ✗ FAIL |

### Anti-Patterns Found

None. No `TBD`/`FIXME`/`XXX`/`TODO` in the phase's files; no `requestAnimationFrame(` in `src/` outside comments; no new plugin; `src/lib/motion/tokens.ts` last touched in Phase 7 (`386e426`), not by this phase.

## Gaps

### 1. BLOCKER — criterion 1 fails below 768px: the docked pill has no surface
The glass rule lives in `@media (min-width: 768px)` (`src/globals.css:1105-1113`), but the docked state is width-independent: `useScrollProgress` writes `data-dock-state='docked'` at 375px, `[data-dock-contents]` becomes visible and `[data-dock-items]` hides. Measured at 375×812, scrollY 400: `background-color rgba(0,0,0,0)`, `backdrop-filter none`, `box-shadow none`, `border-top-width 0px`, six anchors visible. Before this phase `DOCK_THEMES({ theme })` painted `bg-[var(--dock-pill-background)]` on the dock contents at every width, so this is a regression introduced here, and the phase's rendered evidence only covers 1440×900.

**Missing:** move the surface from the breakpoint to the state (`[data-dock-state='docked'] [data-dock-nav]`), or hide the dock contents below `md`; add a 375×812 read.

### 2. BLOCKER — criterion 2: the capsule does not track the current section under real scrolling
The 04-04 fix replaced `entry.intersectionRatio` with `entry.intersectionRect.height / entry.rootBounds.height`, but the value is still written only from the entry the observer delivers at the 0-threshold crossing. With the default `threshold: [0]` no entry is delivered when a section later covers the whole band, so the map stores the coverage at the moment of entry. Instrumented entries during one wheel pass to the bottom: `sobre 16/90`, `skills 76/90`, `projetos 16/90`, `experiencia 90/90`, `contato 61/90` — skills/experiencia therefore win, and `resolveActive` keeps the previous index when all stored ratios are 0.

Observed (production build, 1440×900, three independent wheel passes):
- scrollY 9010 (Contato): active `skills` (twice) / `experiencia` (once); dock capsule and `aria-current` on the same wrong item; clicking the Contato dock icon leaves `skills` active.
- A full wheel pass never marked `projetos` in one run; another never marked `contato`.
- The committed reader's per-section table is not reproducible: my re-run of `render-reads-04.cjs` recorded `experiencia` at index 2 (`Projetos`, width 108) for scrollY 5483, the exact row the phase evidence records as index 3.

The jump-based six-position table is correct (verified 3/3 at each position) but does not exercise the continuous path a visitor uses.

**Missing:** a live coverage measurement (thresholds plus a re-read, or a scroll/ticker-driven band measurement), a fallback in `resolveActive` to the measured topmost covering section, and a wheel-path regression read in the reader.

### Adjudication of the four falsified expectations

1. **`carriers` is 9 elements, not 6 — accepted and correctly recorded.** Verified: `carriersTotal 9`, six named carrier roles all present.
2. **Docked marker 44.5px offset — fixed and verified.** `placeIndicator` now writes `left` from `items.offsetLeft`; expanded marker `relX 0`, coverage index correct.
3. **`projetos`/`experiencia` were never active — pre-existing, and the fix is incomplete.** The `intersectionRatio` line predates the phase (Phase 7 `8fff89b`), so the bug was not introduced here. The replacement makes the six sections reachable by a jump, but not by continuous scrolling (gap 2).
4. **First expanded read mid-morph — instrument correction.** The reader opens a fresh document per state; reproduced.

## Human Verification

| # | Test | Expected | Why human |
|---|------|----------|-----------|
| 1 | Scroll the hero and Experiência and look at the pill's edge/shadow over the content behind it | The content behind the pill is visibly blurred; the inset edge reads as glass, not a stroke | One computed filter at one frame is a mechanism, not a perception claim |
| 2 | After the active-section fix, wheel-scroll the whole page at reading speed and watch the dock capsule | The capsule, the `aria-current` icon and the tooltip name follow the section being read, including Contato at the bottom | Requires a real scroll session and visual judgement, not a settled jump |

## Deferred

None. Phase 4 is the final phase of v1.1; no later phase covers either gap.

## Evidence

- **Canonical chain (fresh `.next`, first attempt):** `npx tsc --noEmit` 0 · `npm run lint` `✔ No ESLint warnings or errors` · `npm run build` 8/8 pages · `npx tsc -p tsconfig.probe.json` 0 · `npm run probe` `✓ all 37 probes passed` · `phase-03-budget total 61378 ceiling 61440 headroom 62 (own files 8)` · plugins `["ScrollTrigger","SplitText"]`.
- **Production server:** `node node_modules/next/dist/bin/next start -p 4007` (killed by PID), 1440×900, deviceScaleFactor 1; fresh document per state.
- **Reader re-run:** `READ_BASE=http://localhost:4007 node scripts/probe/render-reads-04.cjs` → dock 349→395 gap 28→35.09, expanded 438→487.97 gap 36.11→43.86, anchors 0/0, reduce 0/0, carriers 6/9. Differences from the committed JSON: the base URL, `widthHover` 487.97 vs 487.98, and the `experiencia` per-section row.
- **Independent measure (my own Playwright pass):** the numbers in the spot-check table above; 3 settled reads at each of the six evidence positions; three wheel passes; one instrumented pass wrapping `IntersectionObserver`; one 375×812 pass.
- **Source:** `MAGNIFY` single declaration (header-constants.ts:184-189); `NAV_CAPSULE_SECTION_INDEX` (121-128); band map (use-active-section.ts:143-149); surface gate (globals.css:1105-1113); reduced-motion belt (globals.css:843-931); `placeIndicator` (navbar.tsx:111-133).

## VERIFICATION COMPLETE
