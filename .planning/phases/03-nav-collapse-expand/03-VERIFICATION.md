# Phase 3 — Verification: Nav Collapse & Expand

**Verified:** 2026-11-02
**Build:** production, from `rm -rf .next` (the gate's own build then served for the rendered read)
**Status:** passed — 1/1 plan, 4/4 success criteria on measurement

## Success criteria

| # | Criterion (ROADMAP § Phase 3) | Evidence | Result |
|---|------------------------------|----------|--------|
| 1 | Crossing 80px down and back up both interpolate: sampling the pill's width across the transition yields intermediate values, never a single step. | `03-RENDERED-EVIDENCE.md` rows 6-8: **22** distinct widths down, **23** up, each sampled every animation frame with the transition's own `currentTime`/`progress` attached. Baseline rows 1-2 show **1** distinct width per crossing before the fix. | **Pass** |
| 2 | The resting widths at both ends are unchanged from the shipped ones. | Row 9-10: expanded `536.17px`, docked `349px`, returned `536.17px`; the header's wordmark and toggle rectangles are byte-identical to their pre-change values (`16/48.39` and `1302.8/121.2`). Row 11: capsule delta `0` in both resting states. | **Pass** |
| 3 | Reduced motion drops the interpolation and keeps the state change instant. | Row 13: `536.17 → 349` and `349 → 536.17`, one distinct width per crossing, `at: null` on every frame. The belt that removes the nav's transitions is unchanged. | **Pass** |
| 4 | The canonical gate is green. | § Gate below: `✓ all 40 probes passed`, byte line `61378 / 61440 / 62`. | **Pass** |

## Requirements

| Id | Delivered by | Proof |
|----|--------------|-------|
| `V12-NAV-01` | `19cf68f` — `width: max-content` + `interpolate-size: allow-keywords` on `[data-dock-nav]` | rendered read rows 6-8 (the observable) and `phase-nav-morph` clauses 1-3 (the mechanism) |
| `V12-NAV-02` | unchanged `fitPill`, docked rule, capsule and magnify override | rendered read rows 9-12, `phase-nav-morph` clauses 4-5, `phase-04-glass` clause 7 (still green), `phase-07-dock` clause 1 (still green) |

## Gate

```
rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe
```

```
✓ all 40 probes passed
phase-03-budget total 61378 ceiling 61440 headroom 62 (own files 8)
phase-03-budget plugins ["ScrollTrigger","SplitText"] sites 1
phase-nav-morph expanded max-content interpolation interpolate-size:allow-keywords docked width: var(--dock-width) mobile width: auto order base<docked<mobile true duration 380ms ease "cubic-bezier(0.16, 1, 0.3, 1)" fitPill clears 2 capped 1 widthWrites 3 frameSources 0
```

The first build after `rm -rf .next` exited **0** — the known no-diagnostics flake did not fire. The
byte line is unchanged at `61378 / 61440 / 62`; `src/lib/motion/tokens.ts` was not opened.

## RED proof

Three deliberate breaks, each restored with `git checkout -- src/globals.css` and re-verified green:

| Break | Probe output |
|-------|--------------|
| Delete both new declarations from `[data-dock-nav]` | `NAV-MORPH-FAIL src/globals.css declares width in 0 whole-selector [data-dock-nav] rules, expected exactly one — the pill's width has one home` |
| Keep the declaration but change `max-content` back to `auto` | `NAV-MORPH-FAIL src/globals.css's [data-dock-nav] rule does not declare width: max-content — a self-referential keyword end (auto) cannot interpolate, so the up crossing steps` |
| Delete `width: auto` from the `<768px` `[data-dock-state] [data-dock-nav]` block | `NAV-MORPH-FAIL src/globals.css declares no [data-dock-state] [data-dock-nav] block carrying "width: auto" — the rule that must win has moved or lost its declaration` |

The behavioural clause's RED is the pre-change rendered baseline: one distinct width per crossing
(`03-RENDERED-EVIDENCE.md` rows 1-2), and the discriminating experiment (rows 3-5) showing that
`interpolate-size` alone fixes the down crossing (22 widths) but not the up one (3 widths, done in
~48ms) while `max-content` fixes both.

## Probe clauses changed

| File | Change |
|------|--------|
| `scripts/probe/phase-nav-morph.ts` | **New** (40th probe, label `nav-morph`, unique). Five clause groups: the expanded end is `max-content` and not `auto`; `interpolate-size: allow-keywords` declared once and on the pill; the same rule's transition still animates the width with the declared duration/ease; the docked and `<768px` overrides still win by source order (and the mobile block is the fixed bar); `fitPill`'s two-branch contract plus zero `requestAnimationFrame(` under `src/`. |
| `scripts/probe/run.cjs` | One appended `PROBES` entry (`nav-morph`), 39 → 40. Nothing removed or reordered. |
| `phase-07-dock.ts` | **Untouched** — its transition/duration/ease clause and the ease mirror are still the claim they were, and they are still green. |
| `phase-04-glass.ts` | **Untouched** — the docked ceiling clause (`width: var(--dock-width)` + `max-width: 100%` + `fitPill`'s `clientWidth`/`Math.min`) and the magnify override's order are unchanged and green. |

No clause was weakened: what replaced "the transition covers the width" is "the rule that animates
the width declares an interpolatable end and the switch that interpolates it", which fails on the
shipped tree (rows 1-2) — the same failure the rendered read records.

## Deviations

- `docs/mockup-spec.json`'s `dockMorph.steps[1]` carried the **capsule's** bezier
  (`cubic-bezier(.34, 1.56, .64, 1)`) as the morph's ease. The shipped morph uses
  `--dock-morph-ease` = `cubic-bezier(0.16, 1, 0.3, 1)` (`EASES.entrance.css`, pinned by
  `phase-07-dock`). The row was corrected in the commit that edits it (`19cf68f`), together with the
  mechanism and the two new step entries. No probe reads that string; the correction makes the row
  agree with the code it describes.
- `dock.tsx` was not edited. The decision to keep `fitPill` unchanged (D-04) survived the
  measurement: both ends are the stylesheet's.

## Deferred

1. **The expanded indicator has no box on a fresh load** (`[data-nav-indicator]` without
   `data-nav-indicator-placed`, width `0`) until the magnify's first tick or a section change places
   it. Verified pre-existing on the pre-change build (same `placed: false`, same geometry). It is a
   `navbar.tsx` effect-ordering issue (the placement effect runs on the commit before `mounted`
   renders the span), outside this phase's boundary. Recorded in `03-RENDERED-EVIDENCE.md` § 4.
2. **`interpolate-size` support** is Chromium-measured only. Firefox/Safari were not driven; the
   fallback is today's step with every resting width intact (D-13).
