---
phase: 04-glass-chrome
verified: 2026-10-20T17:14:50Z
status: human_needed
score: 8/8 criteria verified
covered_files:
  - src/globals.css
  - src/components/sections/dock.tsx
  - src/components/sections/navbar.tsx
  - src/components/sections/navbar-link.tsx
  - src/components/sections/header.tsx
  - src/components/sections/header-constants.ts
  - src/components/sections/dock-constants.ts
  - src/hooks/use-active-section.ts
  - src/hooks/use-scroll-progress.ts
  - src/hooks/use-proximity-magnify.ts
  - scripts/probe/phase-04-glass.ts
  - scripts/probe/render-reads-04.cjs
  - .planning/phases/04-glass-chrome/04-RENDERED-EVIDENCE.md
  - .planning/phases/04-glass-chrome/04-GATE-EVIDENCE.md
  - .planning/phases/04-glass-chrome/04-RENDERED-READS.json
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: 8/8 criteria (1 blocker regression outside the 8)
  gaps_closed:
    - "The expanded pill kept the docked inline width after returning to the top: `fitPill` now clears `nav.style.width` whenever the state is not `docked`, and `dock.tsx` observes `[data-dock-state]` with a `MutationObserver` that re-runs `sync`. Measured in one document at 1440x900: fresh top 438 -> docked 349 (inline `349px`) -> back to top 438 (inline style empty), labels 445.17..871.17 inside a 439.17..877.17 pill, CV at 885.17 — no clipping, no overlap."
  gaps_remaining: []
  regressions: []
gaps: []
human_verification:
  - test: "Scroll the hero and Experiência and watch the pill's edge and shadow over the content behind it."
    expected: "The content behind the pill is visibly blurred and the inset edge reads as glass, in both header states."
    why_human: "`backdrop-filter: blur(24px) saturate(1.8)` over a 52%-alpha surface is the mechanism; whether the blur is perceived against a moving background is a visual judgement."
covered_digest: "v3:sha256:85f0b76753b3b606cfe806787b7cb162c620daacc08eea77cdfc348663b15924"
---

# Phase 4: Glass Chrome — Verification Report

**Phase Goal:** The header's two states share one glass language — an expanded labelled nav and a compact Dynamic-Island-style icon dock, both with proximity magnify and gap growth.

**Verified:** 2026-10-20
**Status:** human_needed — all eight criteria verified programmatically; one visual judgement (perceived blur) remains.
**Re-verification:** Yes — after the docked-width fix `2146b1a`.

## Goal Achievement

| # | Truth (roadmap criterion) | Status | Evidence (independent reads, production build) |
|---|---------------------------|--------|-----------------------------------------------|
| 1 | Both pills use the same glass recipe and zero `border-width`; content behind each is visibly blurred | ✓ VERIFIED | 1440×900, one node read in both states: `blur(24px) saturate(1.8) brightness(1.06)`, `oklab(0.11492 2.01050e-7 -0.00000999798 / 0.52)`, identical inset+lift shadow, `border-top-width 0px`; `sameRecipe: true`. 375×812: pill 12..361, full recipe, 0px border. 320×568: pill 12..308, identical recipe, `scrollWidth 320 = innerWidth 320`. |
| 2 | The capsule marks the current section and does not move on hover; hover tints the label | ✓ VERIFIED | Real wheel pass, 400px notches: 23 settled positions 399→9010, **0 mismatches** against a live-geometry oracle, capsule delta `0` at every position, sections reached 0→1→2→3→4→5 in order, bottom reads index 5. Hovering a different dock icon: capsule delta `0.02`, width `44 → 44`. Expanded marker delta `0`, width `92` at rest, hover and leave. Idle label `oklch(0.709 0.01 56.259)` → hovered `oklch(0.98611 0.03648 102.074)`. |
| 3 | Six icons, one `aria-current`, tooltip on hover/focus, no progress bar | ✓ VERIFIED | 6 `[data-dock-link]`, all `44×44`, one `aria-current` in the dock per state; tooltip opacity `1` text `Contato` on hover and `1` text `Sobre` on keyboard focus; `[role=progressbar]` count `0`. Focus rings: `2px solid currentColor`, offset `-2px` declared on both item files. |
| 4 | Hover magnifies the item and widens the row; gaps grow and settle | ✓ VERIFIED | Dock 349 → 382 (+33), boxes `[44…]` → `[44.02, 44.19, 45.19, 48.69, 55.69, 59.27]`, back to 349/44 on leave. Expanded 438 → 489.20 (+51.20), boxes `[92, 88, 108, 138]` → `[92.33, 95.27, 145.78, 143.83]`, back to 438/rest. Glyph-edge gap 28 → 35.09 (committed reader). |
| 5 | One model both states, +0.35 at the pointer, 100px radius, lerped; the pointer's item grows | ✓ VERIFIED | One `MAGNIFY {amplitude 0.35, radiusPx 100, liftPx 3, smoothing 0.18}`, `magnifyCallers 2`, `magnifyTicker 1`. Peak box at the pointer: expanded 145.78/108 = 1.3498; dock 59.27/44 = 1.347 — the model's `1 + 0.35`, settled. |
| 6 | The `ms` logo and the language toggle do not move | ✓ VERIFIED | Across a hover that grew the nav by 51.20px: logo `x 16 → 16`, toggle `x 1302.80 → 1302.80`, toggle right `1424 → 1424`. |
| 7 | Reduced motion: no magnification, no gap growth, no morph; capsule tracks; icons navigate | ✓ VERIFIED | `reducedMotion: reduce`: boxes 44→44 (delta `0`), gap delta `0`, capsule delta `0` on its active icon, 6/6 hrefs resolve to shipped sections. |
| 8 | Surface probe tuple `0/0/0/0`; six carriers survive | ✓ VERIFIED | `scrollWidth = innerWidth` at 1440 (1440=1440), 375 (375=375) and 320 (320=320). Carriers 6/6 by role, `[data-nav-item]` total 9, `phase-08-a11y` reports `overflowXHidden 0 / shellMinWidth 0 / shellClip 0 / nonVisible 0` in the green suite. |

**Score:** 8/8 criteria verified. **Gaps:** none. **Behavior-unverified:** 0.

## Gaps

None. The previous blocker (the docked inline width surviving the undock) is closed and re-measured; the two earlier blockers remain closed.

## Human Verification

| # | Test | Expected | Why human |
|---|------|----------|-----------|
| 1 | Scroll the hero and Experiência and watch the pill's edge and shadow over the content behind it | Content behind the pill is visibly blurred; the inset edge reads as glass in both states | A computed `backdrop-filter` is the mechanism; perceived blur over a moving background is a visual judgement |

## Post-Review Fixes

| Finding | Commit | Verified in this pass |
|---------|--------|-----------------------|
| CR-01 / B1 — docked surface lost below `md` | `ff462b3` | ✓ 375: full recipe, pill 12..361 inside 375, 6×44 links inside, no overflow. 320: 12..308, same recipe |
| B2 — capsule stale under continuous scroll | `8cc503b` | ✓ 23 wheel positions, 0 mismatches against the band oracle, dome reaches all six sections, capsule delta 0 |
| **Docked width persisted after undock** | `2146b1a` | ✓ One document: top 438 → docked 349 (`349px`) → top 438 (`""`); labels 445.17/537.17/625.17/733.17..871.17 inside 439.17..877.17; CV left 885.17 (14px clearance); no crossing, no overlap |
| WR-01 — CV focus ring | `a0214b5` | ✓ `2px solid` / `-2px` / `currentColor` |
| WR-02 — separate hover/focus tooltip owners | `5a983c5` | ✓ Focus `Sobre` survives the pointer elsewhere and clearing; hover names its own icon |
| WR-03 — non-circular probe assertions | `04efaaf` | ✓ Mutation `amplitude 0.36` fails the probe (recorded in gate evidence) |
| WR-04 — dead `bg` state | `0315512` | ✓ Hook returns `{ activeIndex }` only |
| IN-01…IN-04 | `80d4f89`, `18594b6`, `04059e3`, `ce608a5` | ✓ Source read: no dead constants, docblock on `naturalWidth`, `restRef` keyed by index, corrected message |

## Evidence

- **Canonical chain**, run by this verifier from a removed `.next`, first attempt: `npx tsc --noEmit` 0 · `npm run lint` `✔ No ESLint warnings or errors` · `npm run build` 8/8 pages · `npx tsc -p tsconfig.probe.json` 0 · `npm run probe` `✓ all 37 probes passed`.
- **Byte line:** `phase-03-budget total 61378 ceiling 61440 headroom 62 (own files 8)` — unchanged. Plugins `["ScrollTrigger","SplitText"]`; no `requestAnimationFrame(` in `src/` (comment mentions only).
- **Dock cycle (own Playwright read, one document, 1440×900):** `top 438 / inline ""` → `docked 349 / inline "349px"` → `top 438 / inline ""`; `recovered true`, `noCrossing true`, `noCvOverlap true`; labels `Início 445.17–537.17`, `Skills 537.17–625.17`, `Projetos 625.17–733.17`, `Experiência 733.17–871.17`, CV `885.17–1000.83`.
- **Narrow reads (own):** 375×812 docked — `blur(24px) saturate(1.8) brightness(1.06)`, `border-top-width 0px`, 6×44 inside, `scrollWidth 375`. 320×568 — same recipe, 6×44 inside, `scrollWidth 320`.
- **Wheel (own):** 23 settled samples, 0 mismatches, capsule max delta `0`; `pageErrors []` in every context.
- **Surface/carriers (own):** both states identical recipe and border; carriers header 1, logo 1, nav 1, nav items 4, CV 1, language 1; `[data-nav-item]` total 9 (the documented file-count vs element-count distinction).
- **Seam note:** the Projects → Experiência handoff still switches at the 45–55% band boundary (~5199), exactly where the app marks index 4; the oracle and the capsule agree at every sampled position around the seam, so this is the defined rule, not a stale marker.
- **Anti-patterns:** no `TBD`/`FIXME`/`XXX`/`TODO`/`HACK`/`PLACEHOLDER` in the phase's files; no page errors in any rendered pass.

## VERIFICATION COMPLETE
