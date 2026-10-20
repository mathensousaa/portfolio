---
phase: "4"
plan: "03"
status: complete
---

# Plan 04-03 — Summary

**Shipped:** 2026-10-20 (the run was interrupted by a server restart after Task 1; the working tree
was recovered, re-verified and committed as Task 2)

## What shipped

One proximity model, shared by both header states, that grows each item's **real box** so the row
widens and the gaps open — the half of the macOS/Magic-UI behaviour the dock was missing.

```
s = 1 + 0.35 · exp(-(d / 100)^2)      lerp 0.18      lift -3px
```

## Measured (probe `phase-04-glass`)

```
magnify {"amplitude":0.35,"radiusPx":100,"liftPx":3,"smoothing":0.18}
magnifyTicker 1   magnifyCallers 2   magnifyOverride after-morph
glass icons 6 capsule 1 progress 0 tooltip 1 divider 1 cv 1 surfaces 3
recipe "blur(24px) saturate(1.8) brightness(1.06)"
pillSurfaceRules 1 navBlocks 6 dockedRules 11 capsuleSections 6 currentSites 2
```

- **One ticker** (`gsap.ticker`) drives both states — no `requestAnimationFrame(` anywhere in `src/`.
- **Two callers**: the dock's icon row and the expanded nav's labelled row.
- The override lands **after** the morph, so a magnified item cannot fight the dock transition.
- The capsule and the expanded indicator both re-read their item's **live** box while the row grows.

## Files

`src/hooks/use-proximity-magnify.ts` (new), `src/components/sections/{navbar,navbar-link,dock}.tsx`,
`src/components/sections/header-constants.ts`, `src/globals.css`, `scripts/probe/phase-04-glass.ts`.

## Gate

```
npx tsc --noEmit                 → 0
npm run lint                     → ✔ No ESLint warnings or errors
npm run build                    → 8/8 pages (the first attempt hit the known flaky /_document; the retry exited 0)
npx tsc -p tsconfig.probe.json   → 0
npm run probe                    → ✓ all 37 probes passed
byte line                        → 61378 / 61440 / 62  (unchanged)
```

`src/lib/motion/tokens.ts` untouched. No new plugin. Whole-line comments only.

## Deviation worth recording

The run's first `rm -rf .next && … && npm run build` exited 1 with no diagnostics; the identical
retry on a clean `.next` succeeded. This is the same flaky `/_document` first-build the 03-02 executor
recorded — it is an environment artifact, not a code defect, and the canonical chain must be judged on
the settled run.
