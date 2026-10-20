# Phase 3 Gate Evidence — the canonical clean chain

**Phase:** 03-horizontal-experiencia
**Plan:** 03-04
**Captured:** 2026-10-20 (the chain ran to completion in one shell group; the log is at
`%TEMP%/opencode/gate-03-04.log`)
**Tree:** `main` at `a2a9c13` (this plan's Task 1) plus this plan's two Rule-1 fixes from the
rendered read, in `src/components/experience/experience-stage.tsx`
**Host:** win32 (Git Bash), the project root as cwd

The chain was run three times: once on the tree Task 1 committed, and again after each of the two
fixes the rendered read forced (see `03-RENDERED-EVIDENCE.md`, falsified expectations 3 and 4). The
lines below are the **final** run, on the tree the phase ships.

## The chain

The six declared commands, run in this order from a removed `.next`:

```
rm -rf .next
npx tsc --noEmit
npm run lint
npm run build
npx tsc -p tsconfig.probe.json
npm run probe
```

Run as one shell group, so a failing command stops the chain and its status is the chain status:

```bash
{ rm -rf .next && npx tsc --noEmit && npm run lint && npm run build \
  && npx tsc -p tsconfig.probe.json && npm run probe; } > gate-03-04.log 2>&1
echo "GATE_EXIT=$?"
```

```
GATE_EXIT=0
```

The order is load-bearing: the rendered-document probe reads the built output, so the build has to
precede the suite, and the probe program's own type check has to precede the run.

## The pinned lines

The suite is at 36 probes — the count plan 03-01 left it at, with no probe added or removed here
(this plan adds clauses to an existing probe, never an entry):

```
✓ all 36 probes passed
```

The motion budget did not move. The phase touches no path under `src/lib/motion`,
`src/components/motion` or `src/providers/motion-provider.tsx`, so the total is the same 61378
bytes with the same 62 bytes of headroom:

```
phase-03-budget total 61378 ceiling 61440 headroom 62 (own files 8)
```

The registered plugin set did not move either. Phase 3 adds no plugin:

```
phase-03-budget plugins ["ScrollTrigger","SplitText"] sites 1
```

## The two clauses this plan added to the budget probe

`scripts/probe/phase-03-budget.ts` grew clauses 3 and 4, both read from source and from the
probe's own computed values rather than transcribed:

1. **Clause 3 — the registered plugin set.** The provider's single `gsap.registerPlugin(...)` call
   is parsed and compared by set equality to `['ScrollTrigger', 'SplitText']`; every other file
   under `src/` is scanned for a second registration site. A third plugin, a moved argument, or a
   new registration file fails by name.
2. **Clause 4 — the byte total is unmoved, not merely bounded.** `PINNED_TOTAL_BYTES = 61378` is
   compared to the computed total. A charged path that grows by one byte would still pass the
   61440 ceiling while silently eating the phase's headroom; it now fails with the measured,
   pinned and delta figures named.

Both clauses are green in the run above, and their printed lines appear in the record.

## The property probe, confirmed rather than assumed

The phase's two tween keys are `x` (the track's horizontal translate) and `scaleX` (the rail
fill's horizontal scale). Read out of the probe's own declarations with a node one-liner, not
transcribed:

```bash
node -e "…read ANIMATED_PROPERTY_ALLOWLIST and EXCEPTIONS out of scripts/probe/phase-03-props.ts…"
```

```
props allowlist x true scaleX true exceptions 2 ["src/components/ui/text-fill.tsx","src/components/ui/number-ticker.tsx"]
```

The exception list is still exactly two entries, both pre-existing leaves outside this phase's file
set, and both of the phase's tween keys are allowlisted. No file this phase added lands in the
violating set.

## Last lines of the combined output

```
a11y-ok
phase-08-perf readings 61 present {"R1":true,"R2":true,"R3":true,"R4":true,"R5":true,"R6":true,"R7":true} lcp {"en":1336,"pt-br":1368} cls {"en":0.0063,"pt-br":0.0019} inp {"en":96,"pt-br":96} lcpInstrument "largest-contentful-paint API trace under 4x CPU / slow-4G" lighthouseLcpSimulatedMs 3906.6 handoffMinFrameDeltaMs 16.64 handoffMeanFrameDeltaMs 30.81 worstSeamFps 16.6 handoffInstrument "minimum frame delta across the six seams, throttled (the criterion names ~60fps)" physicsFrameDeltaMs 16.97 thresholds {lcp:2000,cls:0.05,inp:200,handoff:16.666666666666668,physics:22.22222222222222,frame:8} motionDarken 4 reduceDarken 0 hookRows 4 budgetLine "phase-03-budget total 61378 ceiling 61440 headroom 62 (own files 8)" willChangeAtRest 0 runnerEntries 1 fpsFloor 45 dprCap 2 handoffFpsFloor 60
perf-ok
phase-08-fallback systems 8 axes 4 cells 32 ledgerRows 32 audit {"declaresRowShape":true,"declaresAxisUnion":true,"declaredRowKeys":8,"phase3Phase8Clauses":0,"runnerPhase3Entries":1} reduce {cursorSlots:0,docCursor:auto,inlineOpacityZero:0,scopedInline:0,inlineZIndex:7,rail:"none",clip:"none",slotTransform:"none",darken:0,sticky:0} motionOn {darken:4,triggers:19} reduceTriggers 0 mobile {cursorSlots:0} lowEnd {forced:true,cursorSlots:0} noJs {shells:7,stacked:7,docCursor:"auto",darken:0} componentsWalked 106 runnerEntries 1 hookRows 4 newCount 4
fallback-ledger-ok
phase-01-experience companies 6 roles 7 abdou 2023-07-01..2025-09-01 months 27 logos 6 order 7 oldest-first
experience-ok
phase-03-experience roles 7 first 1 last 7 triggers 1
phase-03-experience-fallback list {"orderedLists":1,"itemTemplate":1,"itemAttribute":1,"label":1,"nested":0,"hidden":0,"state":0,"dim":0,"rowGap":1} facts 7 guards {reduce:1134,list:1341,modeWrite:2333}
experience-03-ok
✓ all 36 probes passed
```

## The build's own lines

```
✔ No ESLint warnings or errors
 ✓ Compiled successfully
 ✓ Generating static pages (8/8)
```

## What this evidence does and does not prove

- It proves the six commands ran in the declared order on a clean build directory and that the
  whole chain exited 0: types, lint, the production build, the probe type gate and the 36-probe
  suite all agree on this tree.
- It proves the suite count, the budget line and the plugin set, because all three appear verbatim
  above and a moved value would have been recorded as measured rather than edited to match an
  expectation. The byte total is now pinned inside the probe, so the next edit to a charged path is
  red here rather than green with less room.
- It does not prove any rendered behaviour. The painted page is `03-RENDERED-EVIDENCE.md`'s, and
  its values were read from the build this chain produced.

## Re-run after the code-review fixes (2026-10-20)

The gate above is the record of the phase as plan 03-04 shipped it. The code review (`REVIEW.md`,
8 warnings + 5 infos) then changed the stage, the stylesheet, the constants, the section and three
probes, so the chain was re-run from a removed `.next` on the tree the fixes ship
(`ec49150…` plus the twelve `fix(03):` commits). Same six commands, same order, same shell group.

```
GATE_EXIT=0
✓ all 36 probes passed
phase-03-budget total 61378 ceiling 61440 headroom 62 (own files 8)
phase-08-handoff-window start bottom bottom end "+=100%" padTop 112 padBottom 200 wrapper "max(calc(100svh+var(--experience-travel-height)),calc(100svh-var(--pad-section-top)-var(--pad-section-bottom)))" stage width 100svh
phase-03-experience roles 7 first 1 last 7 triggers 1
phase-03-experience-fallback list {"orderedLists":1,"itemTemplate":1,"itemAttribute":1,"label":1,"nested":0,"hidden":0,"state":0,"dim":0,"rowGap":1} facts 7 guards {reduce:1681,list:1877,modeWrite:2846}
```

Three lines moved, all of them expected: the wrapper declaration now carries the `100svh` term
(WR-02), and the guard offsets in the fallback line moved with the stage's new `useListOnlyViewport`
subscription and the explicit `list` write (WR-01, IN-02). The byte total, the ceiling and the
headroom are unmoved — every fix landed under `src/components/experience/`, `src/globals.css` or
`scripts/probe/`, none of which is a charged motion-layer path. The suite is still 36 probes: the
clauses were amended in place, no entry was added or removed.
