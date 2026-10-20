---
phase: 03-horizontal-experiencia
plan: 04
subsystem: ui
tags: [gate, rendered-evidence, playwright, scrolltrigger, budget, plugin-set]

# Dependency graph
requires:
  - phase: 03-horizontal-experiencia
    plan: 01
    provides: "the stage, the seven-card track, the rail, the list and the phase probe"
  - phase: 03-horizontal-experiencia
    plan: 02
    provides: "the borderless marks, the typographic card and the two-per-viewport geometry"
  - phase: 03-horizontal-experiencia
    plan: 03
    provides: "the accessible list, the declared list mode and the travel wrapper as content box"
provides:
  - "the canonical six-command chain recorded from a removed .next, at 36 probes"
  - "a budget probe that pins the plugin set and the unmoved byte total, so a charged edit is red"
  - "the rendered reads for all eight roadmap criteria, in three browser contexts"
  - "two Rule-1 fixes the rendered read forced: the pinned mode is written before measuring, and the track tween spans the whole travel"
affects: [03-horizontal-experiencia, 04-glass-chrome]

# Actuals (#2632) — chars/4 over the realized diff, same scale as the plan's estimate.
actuals:
  tokens: 8726
  tasks: 2
  commits: 2

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "a gate record quotes the suite's own printed lines, and the probe pins the number so a later edit cannot spend the headroom silently"
    - "a rendered read samples a scrubbed transform only after two consecutive stable reads, so a value is a settled value"
    - "a read that finds the section never moves is a finding, not a flake: fix, re-run the chain, and re-record"

key-files:
  created:
    - .planning/phases/03-horizontal-experiencia/03-GATE-EVIDENCE.md
    - .planning/phases/03-horizontal-experiencia/03-RENDERED-EVIDENCE.md
    - .planning/phases/03-horizontal-experiencia/03-RENDERED-READS.json
  modified:
    - scripts/probe/phase-03-budget.ts
    - src/components/experience/experience-stage.tsx

key-decisions:
  - "The byte total is pinned, not merely bounded: 61378 is compared for equality, so one byte of drift on a charged path is red with the delta named."
  - "The registered plugin set is compared by set equality against the provider's own registerPlugin call, and every other file under src/ is scanned for a second registration site."
  - "The rendered read records the rail label's painted (text-transform) text alongside its computed transformation, so a lost uppercasing cannot hide behind normalization."
  - "The present label is recorded as written in messages/pt-BR.json ('Atual') and compared after case-normalizing both sides."
  - "The sticky stage's first upward movement is measured on `.experience-stage`, not on `[data-experience-stage]`: the latter is the travel wrapper and moves from the first pixel."
  - "The end-of-travel sample uses the floor of the exact un-stick boundary (6794, not 6795), because one pixel past it moves the sticky stage and turns a real 0 into -0.87."

requirements-completed: [V2-EXP-01, V2-EXP-02, V2-EXP-03, V2-EXP-04, V2-EXP-05]

coverage:
  - id: D1
    description: "The canonical chain runs from a removed build directory, the suite is at 36 probes, and the budget line and plugin set are unmoved"
    requirement: V2-EXP-01
    verification:
      - kind: build
        ref: "rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe — exit 0, `✓ all 36 probes passed`"
        status: pass
      - kind: unit
        ref: "npm run probe — `phase-03-budget total 61378 ceiling 61440 headroom 62 (own files 8)` and `phase-03-budget plugins [\"ScrollTrigger\",\"SplitText\"] sites 1`"
        status: pass
  - id: D2
    description: "All eight roadmap criteria have a rendered value behind them"
    requirement: V2-EXP-01
    verification:
      - kind: e2e
        ref: "the plan's rendered verify over 03-RENDERED-READS.json — prints `rendered reads ok`"
        status: pass
      - kind: e2e
        ref: "03-RENDERED-EVIDENCE.md — 77 table rows and a Falsified expectations section"
        status: pass

# Metrics
duration: ~2h (dominated by three full chain runs and five browser read passes)
completed: 2026-10-20
status: complete
plan_head_before: 3029e612b56ceb788b784e59ff8295f62181ae5e
plan_head_after: f32a0650a5a6b74fbedeca0162762dc73a17a271
---

# Phase 3 Plan 04: The gate and the rendered evidence Summary

**The canonical chain green at 36 probes with the byte total pinned and unmoved, and a real browser
read that found the section never moved — then proved it does, in both directions, two cards at a
time.**

## Performance

- **Duration:** ≈2 h across two commits (`a2a9c13`, `f32a065`), of which three were full
  `rm -rf .next` chains and five were browser passes.
- **Tasks:** 2 / 2.
- **Files:** 5 changed — 3 created, 2 modified. 685 insertions, 4 deletions.
- **Actuals:** 8 726 tokens (chars/4 over the realized diff) against the plan's 44 000 estimate.
  The miss is honest: the estimate priced the evidence prose, not the two defects the read found
  and the four chain runs it took to land them.

## Accomplishments

- **The gate, recorded from a removed build directory.** The six commands in their mandated order,
  exit 0, the suite at `✓ all 36 probes passed`, the app routes prerendered 8/8, and the two pinned
  lines quoted verbatim. `03-GATE-EVIDENCE.md` reproduces the run from its own command.
- **The budget probe now guards the phase's own claim.** Clause 3 compares the provider's
  `gsap.registerPlugin(...)` argument list to `{ScrollTrigger, SplitText}` by set equality and
  scans the rest of `src/` for a second registration site. Clause 4 compares the computed total to
  `61378` instead of only bounding it by the 61440 ceiling — a one-byte drift on a charged path is
  now red with the measured, pinned and delta figures named.
- **The rendered read exists, and it is not a wall of passes.** Three contexts: `1440×900` with
  motion for criteria 1–5 and 7–8, `1440×900` under `reducedMotion: 'reduce'` and `390×844` for
  criterion 6 and 7. `03-RENDERED-READS.json` carries the keys the verify reads; the markdown
  interprets them and records six numbered falsified expectations rather than smoothing them.
- **Two real defects were found by the read and fixed.** The first build of this plan shipped a
  stage that never entered pinned mode (`clientWidth 0`, no travel, `x 0` at every scroll) because
  the pinned layer is `display: none` until the mode attribute exists and the measurement that
  writes it read zeros. The second: the track tween took the timeline's `0.5` default against the
  fill's `1`, so the cards finished their travel at the halfway scroll and the second half was dead
  scroll. Both are Rule-1 fixes, both are in `f32a065`, and the chain was re-run on the fixed tree.

## The eight criteria, and where each is evidenced

| # | Criterion | Rendered value |
|---|---|---|
| 1 | Bidirectional travel, heading stays put | `x` `0 → −2188.22 → −2916` and back; heading top `200.72` at all four samples, `delta 0` |
| 2 | Two cards fully visible at 1440, the rest reachable | `7` cards, `2` fully inside `0…1440`, first not fully visible index `2`; card 3 peeks `144px` |
| 3 | Seven dates, one grammar, `ATUAL` on the open end | seven painted uppercase labels, last `JUN 2026 – ATUAL` |
| 4 | Real borderless logo and derived duration on every card | seven marks at `naturalWidth 100`; seven time lines, six ending in a duration |
| 5 | Oldest → newest, ending current, ABDOU adjacent | `fev 2023 – mar 2023` … `jun 2026 – atual`; cards 3 and 4 both `ABDOU \| Retail Design` with `abdou.jpg` |
| 6 | Reduced motion and below `md` render the list | list visible, `7` items, `stageTriggers 0`; at `390×844` list and heading visible |
| 7 | `<ol>` accessible, no horizontal page scroll | `scrollWidth === innerWidth` at 1440 and 390; heading keeps `tabindex="-1"` and accepts focus |
| 8 | The handoff does not open early | stage first moves up at `6795`, handoff starts at `6994.125`, stage already at `−199.87`; wrapper bottom `200px` above the section's |

## The numbers the writes moved

| Read | Value |
|---|---|
| card width (measured) | `540px` |
| track width | `4212px` |
| overflow / full travel | `2916px` |
| travel wrapper height | `2099.52px` |
| `--pad-section-bottom` gap | `200px` |
| probe pass line | `✓ all 36 probes passed` |
| budget line | `phase-03-budget total 61378 ceiling 61440 headroom 62 (own files 8)` |
| plugin line | `phase-03-budget plugins ["ScrollTrigger","SplitText"] sites 1` |

## Falsified expectations, as recorded

1. The card is `540px`, not the `612px` plan 01-01's arithmetic printed — the formula divides the
   padded container (`1296px`), not the `1440` viewport.
2. The travel is `2099.52px ≈ 2.33` viewport heights, below the proposal's `2.4–2.8` band at 1440,
   as a consequence of (1).
3. The committed stage never entered pinned mode. Fixed.
4. The track reached full travel at the halfway scroll. Fixed.
5. The heading moved `0.87px` at the rounded end scroll — a sampling artifact of the exact
   un-stick boundary at `6794.13`, not a page defect. The sample now uses the floor.
6. The rail labels' `textContent` is lowercase; the uppercase is `text-transform`. Both facts are
   recorded so the two stay separable.

## Task Commits

1. **Task 1 — the two budget clauses and the gate record** — `a2a9c13` (test), 2 files
2. **Task 2 — the two Rule-1 fixes and the rendered evidence** — `f32a065` (feat), 4 files

## Verification

```
rm -rf .next && npx tsc --noEmit && npm run lint && npm run build \
  && npx tsc -p tsconfig.probe.json && npm run probe
```

- `npx tsc --noEmit` — exit 0
- `npm run lint` — `✔ No ESLint warnings or errors`
- `npm run build` — compiled, 8/8 static pages
- `npm run probe` — **`✓ all 36 probes passed`**
- the plan's rendered verify — **`rendered reads ok`**
- the evidence-file verify — `Falsified expectations` present, 77 table rows

The chain was run three times: on Task 1's tree, after the pinned-mode fix, and after the tween
duration fix. The record quotes the final run, on the tree the phase ships.

## Decisions Made

- **The byte total is pinned rather than bounded.** The ceiling alone would let a charged edit spend
  the phase's 62 bytes silently; equality makes it red with a delta.
- **The plugin set is asserted where it lives.** Reading the provider's own call means the assertion
  moves with the code instead of restating it, and the tree-wide scan catches a second registration
  site that a single-file check would miss.
- **The read records painted text, not source text.** `text-transform` is part of what the rail
  paints, so the label is recorded transformed *and* with its computed transformation.
- **The seam is measured on the sticky element.** `[data-experience-stage]` is the travel wrapper
  and moves from the first pixel; the sticky one is its `.experience-stage` child. Reading the
  wrapper produced a `−1200px` "movement" that was simply the page scrolling.
- **The end sample floors the exact boundary.** `6794.13` rounded up to `6795` un-sticks the stage
  by `0.87px` and would have needed either a fudge or a dishonest `0`.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] The stage measured its own hidden layer and never entered pinned mode**
- **Found during:** Task 2, the first browser read — `[data-experience-mode]` `null`, viewport
  `clientWidth 0`, track `offsetWidth 0`, `x 0` at every scroll position.
- **Issue:** the pinned layer is `display: none` in the resting state, so the measurement that
  decides whether to write the mode attribute read zeros and returned early. The section rendered
  as a list at 1440 forever.
- **Fix:** the mode attribute is written before the first measurement and removed again if the
  measurement finds nothing to travel. Write, read and travel property all run in one synchronous
  block, so no paint can show the intermediate state.
- **Files modified:** `src/components/experience/experience-stage.tsx`
- **Commit:** `f32a065`

**2. [Rule 1 - Bug] The track's tween spanned half the scroll**
- **Found during:** Task 2, the first working read — `x` `−891.7` at 8% of the range and already
  `−2916` at 50%, while the rail fill kept animating to the end.
- **Issue:** `trackTo` declared no `duration` and took the timeline's `0.5` default, against the
  fill's declared `1`. The travel happened in the first half of the scroll and the second half was
  dead.
- **Fix:** `duration: 1` stated on the track's tween, with the measured reason beside it. The
  midpoint now reads `−2188.22`.
- **Files modified:** `src/components/experience/experience-stage.tsx`
- **Commit:** `f32a065`

**3. [Process] The gate record was re-run and re-quoted**
- **Issue:** the gate was recorded before the two fixes, so the committed record described a tree
  the phase no longer ships.
- **Fix:** the chain was re-run twice on the final tree and `03-GATE-EVIDENCE.md` now quotes the
  final run, names the three runs and the two defects, and carries the corrected
  `guards {…,modeWrite:2333}` line.
- **Committed in:** `f32a065`

**4. [Process] Commits landed on `main`**
- **Issue:** `workflow.use_worktrees` is `false` and the dispatch instructs sequential commits on
  the main working tree; this repo's history is entirely on `main`.
- **Fix:** per-task commits on `main` with the husky hook (`prettier`, `next lint`, type check).

---

**Total deviations:** 2 auto-fixed bugs, 1 record correction, 1 process note.
**Impact on plan:** no clause was deleted or widened; the two fixes are the phase's own criteria 1
and 2 becoming true in a browser rather than in source, and the budget headroom is still 62 bytes.

## Issues Encountered

- **The plan ledger was written fresh**, as plans 02 and 03 learned to do: base `3029e61`, two
  commits measured.
- **`playwright` could not be required from a script outside the repo.** The reads run with
  `NODE_PATH=./node_modules`; no dependency was added and `package.json` is byte-untouched.
- **`next/image` is lazy and the track is wider than the viewport**, so a card's logo only loads
  once that card has been on screen. The read visits the whole travel and returns to the start
  before reading the marks; that is a precondition of the read, recorded in the evidence, not a
  retry that hides a broken path.
- **Lenis drives the scroll.** Every sample waits until the scroll position and the transform are
  stable across two consecutive reads, so no sample is a frame mid-tween.
- **Ports 3913 and 4005 were already in use**; the read used 3901, which was free, and the server
  was stopped by PID before each rebuild.

## Known Stubs

None. No placeholder data, no skipped test, no unrun `<verify>`; both tasks' automated verifications
ran, and the two flags the phase owes (`V2-EXP-01`…`V2-EXP-05`) have rendered values behind them.

## Threat Flags

None beyond the plan's register. T-03-12 is implemented (every row carries its viewport and the
reads are re-checked by the verify from a machine-readable file); T-03-13 is implemented (the pass
line, the budget line and the plugin line are read from the suite's own output, and the chain ran
from a removed `.next`); T-03-14 is accepted (a production server on a local high port for the
length of one script, stopped by PID); T-03-SC holds (`playwright` was already a dev dependency,
no `npx --yes`, no lockfile change).

## Next Phase Readiness

- Phase 3 is complete on evidence: the gate is reproducible from `03-GATE-EVIDENCE.md`, and the
  eight criteria have rendered values in `03-RENDERED-EVIDENCE.md`.
- One recorded limit for `/gsd-verify-work`: the read is single-pass on one machine, at 1440 and
  390 only; no viewport between 768 and 1440 was exercised, and the entrance's painted rise was not
  sampled.
- The card geometry differs from plan 01-01's printed arithmetic (`540px`, not `612px`) because the
  width formula divides the padded container. If a future phase wants the `2.4–2.8` travel band
  literally, that is a formula change, not a measurement fix.

---

*Phase: 03-horizontal-experiencia*
*Completed: 2026-10-20*

## Self-Check: PASSED

- FOUND: `.planning/phases/03-horizontal-experiencia/03-GATE-EVIDENCE.md`
- FOUND: `.planning/phases/03-horizontal-experiencia/03-RENDERED-EVIDENCE.md`
- FOUND: `.planning/phases/03-horizontal-experiencia/03-RENDERED-READS.json`
- FOUND: `scripts/probe/phase-03-budget.ts`
- FOUND: `src/components/experience/experience-stage.tsx`
- FOUND: `a2a9c13` (Task 1)
- FOUND: `f32a065` (Task 2)
