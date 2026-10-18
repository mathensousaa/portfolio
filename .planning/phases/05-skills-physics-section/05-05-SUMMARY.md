---
phase: 05-skills-physics-section
plan: "05"
subsystem: verification
tags:
  - rendered-evidence
  - playwright
  - cdp
  - matter-js
  - budget-gate
  - falsified-expectation

requires:
  - phase: 05-skills-physics-section
    provides: 05-01's box, world layer and 27 tile slots; 05-02's pills, dim and hint; 05-03's pure engine; 05-04's guarded load, lifecycle, drag and impulse; the phase-start byte-line baseline
  - phase: 03-motion-scaffold-reveal-primitives
    provides: the probe runner, the budget probe's charged paths and closed import allowlist, the plugin set-equality pin
  - phase: 04-hero-v2-sobre
    provides: the `04-RENDERED-EVIDENCE.md` shape (one command plus one observed value per read, limits stated, failures recorded verbatim)

provides:
  - ".planning/phases/05-skills-physics-section/05-RENDERED-EVIDENCE.md — the phase's verification surface: M-1…M-9 (with the M-3b and M-4c sub-reads), the re-run phase gate, the baseline-vs-observed byte line, the six-path byte-untouched record, and the shell-3 trigger count"
  - "the handover anchor fix in `src/components/skills/gravity-box.tsx` — the one read that changed the tree rather than merely recording it"

affects:
  - "/gsd-verify-work 5 — reads this file as the phase's verification surface instead of trusting a SUMMARY"
  - "phases 6-8 — any later phase touching the skills shell, the motion budget or the section handoff trigger"

actuals:
  tokens: 23333
  tasks: 2
  commits: 2
  # MEASURED from the plan ledger at SUMMARY-write time (#3968): the two per-task commits
  # (`5a57d4e`, `6d666ab`). The plan-metadata commit that follows is deliberately separate.
  # `tokens` is chars/4 over the changed files (93,333 B) — the realized diff is 764 added / 2 removed lines.
  plan_head_before: 1745300f6a82fdb036fbad071ee77f17ecde37f2
  plan_head_after: 6d666ab85d624e346edc0b9ff4c9ccd2140d0ade

tech-stack:
  added: []
  patterns:
    - "A rendered read identifies the lazy chunk by **content** (two minification-surviving matter-js markers) rather than by a recorded hash, because a rebuild changes the hash and a hash-pinned negative matches nothing"
    - "Every zero-request axis is paired with a **positive control** in the same run, so a URL-pattern false negative cannot make the negative vacuous"
    - "Every negative axis proves the axis is **active** (`matchMedia` reads `true`; the no-JS axis reports that no hydration signal is possible rather than inventing one)"
    - "The fps read reports an **unthrottled control beside the throttled figure**, because this Chromium build's frame source is cadence-capped and a bare throttled number would be uninterpretable"
    - "A falsified expectation is written into the evidence file with its reproduction command, its diagnosis and its fix, so a reader never needs a SUMMARY to reproduce it"

key-files:
  created:
    - .planning/phases/05-skills-physics-section/05-RENDERED-EVIDENCE.md
  modified:
    - src/components/skills/gravity-box.tsx

key-decisions:
  - "The engine chunk is matched by two content markers (`_baseDelta` **and** `enableSleeping`), not by the recorded hash: `enableSleeping` alone also appears in the section's own config chunk, which is part of the route's initial bundle, so a one-marker test would have counted the config chunk as an 'engine request' and made every negative vacuous."
  - "The 767px axis carries M-4's seeded-position half, and the 1440px axis carries its content half: at 1440px the engine has already replaced the static `left`/`bottom` with per-frame `transform` writes, so a seeded-position claim read at 1440px would be reading the engine's output and calling it the fallback."
  - "M-7's `transform: none` is reported only as a pair with M-4's non-`none` matrices at 1440px and 767px, because a hint with no tween at all satisfies the `none` clause vacuously."
  - "M-9 is framed as **main-thread capacity**, and the unthrottled control is reported beside it: this Chromium build reads 59.9–60.1 fps unthrottled (not Phase 3's 238.1–240.0), so the throttled figure partly measures 'the ticker keeps the display cadence under a 4× throttle' — the throttle's cost shows as the dip (min 47.1 vs 59.9) rather than as a collapse."
  - "`FPS_FLOOR` is stated as declared in `skills-constants.ts` and **not asserted from source**: this rendered read is its only carrier, so it is recorded as declared-and-now-measured rather than as a source assertion."
  - "M-6 records the impulse's honest timing: the same observer callback that fires the impulse has already run `stopLoop()`, so the motion is **deferred to the next resume** (a ≈5.0px rise), where the engine's own `impulse()` has woken each body. A reader looking for the jiggle at the exit would wrongly conclude the impulse was inert."
  - "The shell-3 trigger count is derived from the DOM's reveal wrappers (1, measured) plus the probe-asserted single new call site; the page does not expose its `ScrollTrigger` instances, so the per-shell split is not read from per-instance introspection and the page-wide total (11) is reported as the only directly read number."

requirements-completed:
  - SKILLS-01
  - SKILLS-02
  - SKILLS-03
  - SKILLS-04
  - SKILLS-05
  - SKILLS-06
  - SKILLS-07

coverage:
  - id: D1
    description: "The nine reads M-1…M-9 (with M-3b and M-4c) are recorded as one command plus one observed value each, with a port, a build mode and stated limits — none asserted from a SUMMARY"
    verification:
      - kind: manual_procedural
        ref: "`.planning/phases/05-skills-physics-section/05-RENDERED-EVIDENCE.md` — the Task 1 shape gate printed `the structural and axis reads are recorded with a port, a build mode, an observed value and stated limits`; the Task 2 gate printed `the behavioural and performance reads, the fps framing, the baseline pair, the six untouched paths, the shell-3 trigger count and the phase base are all recorded`"
        status: pass
    human_judgment: false
  - id: D2
    description: "Every read was taken for real in this environment; none is held out, and the one falsified expectation is recorded verbatim with its command and diagnosis"
    verification:
      - kind: manual_procedural
        ref: "the reads' own console blocks in the evidence file — M-1 draw (3600 → 0), M-3 (control 1 / axes 0/0/0), M-3b (22 dimmed / 5 kept, bodies 27→27), M-4 (27 seeded positions; hint non-`none` at both widths), M-4c (27 `<li>`, 6 headings, no JS), M-5 (tap parity), M-6 (flag once, ~5.0px rise on resume), M-7 (every clause), M-8 (scrollWidth 320, box 280px, 3 rows), M-9 (throttled mean delta 17.53ms)"
        status: pass
    human_judgment: false
  - id: D3
    description: "The phase gate is green at 20 probes with the byte line unmoved from the phase-start baseline, and all six must-not-touch paths are byte-untouched against the named phase base"
    verification:
      - kind: unit
        ref: "`npm run probe` → `✓ all 20 probes passed`; the byte-line gate printed `20 probes green; the total equals the phase-start baseline and the ceiling is the spec-derived 61440: phase-03-budget total 61355 ceiling 61440 headroom 85`"
        status: pass
      - kind: unit
        ref: "the untouched-file gate printed `tokens.ts, physics-registry.ts, docs/CONVENTIONS.md, src/components/ui/, phase-03-raf.ts and phase-03-props.ts are all byte-untouched since the phase base` against `448b7d752a603fb11d87c609d0cb14c7d054552b`"
        status: pass
    human_judgment: false

duration: 26 min
completed: 2026-10-18
status: complete
---

# Phase 5 Plan 05: Skills Physics Section Summary

**Every rendered behaviour the phase claims is now a recorded measurement: the box draws itself plugin-free in ~1194 ms, the engine chunk is requested **zero** times on three proven axes against a positive control, a pill dims 22 tiles to 40 % without removing a body, the static pile holds its 27 seeded positions at 767px while the hint bounces, a tile is dragged and thrown at 1347 px/s against its 1200 px/s cap, the pile takes exactly one upward impulse per session, the 320px backstop holds at `scrollWidth 320` — and the read that mattered most falsified an expectation and produced the fix that made the pile visible again.**

## Performance

- **Duration:** 26 min
- **Started:** 2026-10-18T02:52:28Z
- **Completed:** 2026-10-18T03:18:35Z
- **Tasks:** 2 (both `auto`)
- **Files modified:** 2 (1 created, 1 modified)

## Accomplishments

- **All nine reads were taken, none held out.** M-1 (the draw), M-2 (drag and throw), M-3 (three zero-request axes + a positive control), M-3b (the 40 % dim), M-4 (the static pile and the running hint), M-4c (the hidden list with no JS), M-5 (tap-to-highlight), M-6 (the once-per-session impulse), M-7 (every reduced-motion surface), M-8 (the 320px backstop) and M-9 (the 4×-throttled fps figure) each carry a command, an observed value, a port, a build mode and stated limits.
- **The negatives are provably non-vacuous.** The engine chunk is identified by **content** (two minification-surviving matter-js markers), the 1440px control proves the URL pattern matches when it should (**1** request), and each negative axis proves the axis is active — `matchMediaReduce: true` on the reduced-motion axis, and the no-JS axis reports that **no hydration signal is possible** rather than inventing one.
- **The reads that needed a pair got one.** M-7's `transform: none` is only evidence beside M-4's non-`none` matrices at 1440px and 767px; M-9's throttled figure is only interpretable beside the unthrottled control (60.0 fps vs 57.1 fps mean, 16.67 ms vs 17.53 ms mean frame delta against the 22.2 ms budget).
- **A falsified expectation produced a fix.** M-4's 1440px axis first recorded `tilesInsideBox: 0`: the engine handover anchored every tile on `bottom: 0px` while `writeTransform` writes the tile's **top-left** from `body.position`, displacing all 27 tiles by `BOX_HEIGHT - TILE_SIZE` (424px) and clipping them out of the box's `overflow: hidden`. **At ≥768px the pile was invisible, and no drag read could be taken at all.** The anchor was swapped to `top: 0px` (clearing `bottom`), `restoreTile` clears `top`, and the re-take records `tilesInsideBox: 27`.
- **The phase gate is green and the budget did not move.** `✓ all 20 probes passed`; the byte line is `phase-03-budget total 61355 ceiling 61440 headroom 85`, **equal to the phase-start baseline** in `05-budget-baseline.txt`; all six must-not-touch paths are byte-untouched against the named phase base `448b7d7`.

## Task Commits

Each task was committed atomically:

1. **Task 1: The structural and axis reads — the draw, the three zero-request axes, the 767px pile, the hidden list with no JS, the reduced-motion surface, the dim and the 320px wrap** - `5a57d4e` (docs)
2. **Task 2: The behavioural and performance reads, the phase gate, and the handover fix** - `6d666ab` (docs)

**Plan metadata:** (this SUMMARY + STATE.md + ROADMAP.md — the following docs commit)

## Files Created/Modified

- `.planning/phases/05-skills-physics-section/05-RENDERED-EVIDENCE.md` — **new (748 lines).** The harness header (port convention, build mode, the `.next` process hazard, the hydration-signal rule, the content-based chunk identification), the read table, one section per read with its console block, the phase gate with both byte lines, the six-path byte-untouched record against the named base, the shell-3 trigger count, and the full write-up of the falsified expectation and its fix.
- `src/components/skills/gravity-box.tsx` — **modified (+16/−2 lines).** `startEngine`'s handover swaps the tile anchor from `bottom: 0px` to `top: 0px` (clearing `bottom`), and `restoreTile` clears `top` as it restores the static `bottom`. The file is **not** in the plan's `files_modified` — this is the plan's one deviation (see below).

## The reads, at a glance

| Read | Observed | Verdict |
|---|---|---|
| M-1 | box **1280px**; `stroke-dashoffset` **3600 → 0** at t≈1207 ms (≈1194 ms draw); reveal rect `1 → 0` and dash rect `"" → 1` in one frame | CONFIRMED |
| M-2 | `typescript` dragged (`translate3d` follows the pointer) then thrown; post-release peak **1347 px/s** vs the **1200 px/s** cap (20 matter units); drag-phase 6994 px/s reported separately; bodies stay **27** | CONFIRMED |
| M-3 | control **1** request; 767px **0**; `reducedMotion:'reduce'` **0** (`matchMediaReduce: true`); no-JS **0** | CONFIRMED |
| M-3b | **22** tiles at `opacity: 0.4`, **5** at `1`; `aria-pressed` `true`; bodies **27 → 27**; tiles **27**; second press restores all to `1` | CONFIRMED |
| M-4 | 767px: **27 distinct seeded positions**, `LLMs` at `330/372/−14`, **0** pointer listeners on tile/world/box, hint `matrix(1,0,0,1,0,0.9295)`; 1440px: **22** logos, **27** labels, **27/27** tiles inside the box, hint `matrix(1,0,0,1,0,1.0838)` | CONFIRMED |
| M-4c | no JS: **27** `<li>`, **6** group headings, box drawn (reveal `0` / dash `1`), **0** engine requests, no hydration signal possible | CONFIRMED |
| M-5 | 767px tap: **22** dimmed / **5** kept, `aria-pressed` `true`, **0** pointer listeners anywhere; second tap restores | CONFIRMED |
| M-6 | flag **absent → `"true"`** on the first exit; **5 upward frames**, ≈**5.0px** rise on the next resume; second exit re-impulses **not**; non-physics session leaves the flag **absent** | CONFIRMED |
| M-7 | engine requests **0**; tiles **27** all at inline `opacity: 1`; no non-zero inline `stroke-dashoffset`; `bodies` **0**; hint `transform: none`; impulse flag absent | CONFIRMED |
| M-8 | `scrollWidth` **320**; `overflow-x` **`visible`** on `html` and `body`; box **280px**; `k` **0.21875**; **3** pill rows; eyebrow/`<h2>`/hint each **280px** | CONFIRMED |
| M-9 | 4× throttle: min **47.1** fps, mean **57.1**, mean frame delta **17.53 ms** vs the **22.2 ms** budget; bodies **27** in view, **0** out; unthrottled control 59.9–60.1 fps | CONFIRMED (main-thread capacity) |

## Baseline vs observed budget

| | Line |
|---|---|
| **Phase-start baseline** (`.planning/phases/05-skills-physics-section/05-budget-baseline.txt`, captured in 05-01) | `phase-03-budget total 61355 ceiling 61440 headroom 85` |
| **Observed at gate time** (the clean-build chain's final `npm run probe`) | `phase-03-budget total 61355 ceiling 61440 headroom 85` |

**Equal — unmoved across the whole phase**, so no `byte-line-delta` note is needed. The assertion is
**baseline-relative** (the probe's gzip output is zlib-version-sensitive on this machine), and the
`ceiling` **61440** is the spec-derived constant (`60KB` × 1024). The line's own detail confirms the
routing rule held: `own files 8`, and the external specifier set is still the closed seven —
`matter-js` is in neither `DECLARED_ARTIFACTS` nor the import allowlist.

## The six must-not-touch paths

Against the **named** phase base `448b7d752a603fb11d87c609d0cb14c7d054552b`
(`git log --format=%H -1 -- .planning/phases/05-skills-physics-section/05-01-PLAN.md`), `git diff --stat`
is **empty** for all six:

- `src/lib/motion/tokens.ts` — byte-untouched
- `src/lib/motion/physics-registry.ts` — byte-untouched
- `docs/CONVENTIONS.md` — byte-untouched (Phase 5 adds no global z-index)
- `src/components/ui/` — byte-untouched (C5)
- `scripts/probe/phase-03-raf.ts` — **held** probe, byte-untouched (the tree-wide `requestAnimationFrame(` absence and the exactly-two plugin set)
- `scripts/probe/phase-03-props.ts` — **held** probe, byte-untouched (the exactly-two tree-wide violating-file set)

The base is named **explicitly** because a bare `git diff --stat -- <paths>` takes no revision argument,
compares the worktree to `HEAD`, and prints nothing at verify time whatever a prior commit did.

## The shell-3 two-trigger deviation

Shell 3 (`data-bg="green"`) carries **two** `ScrollTrigger`s: the heading's **pre-existing** element-level
`SplitReveal` reveal and the section's **one new** box-draw trigger. Measured:
`revealWrappersInShell: 1` (the DOM's own reveal wrappers) and the page-wide
`ScrollTrigger.getAll().length` of **11**; the new-trigger count is **exactly one**, asserted by
`phase-05-pile` (`triggers 1`). Authority: the UI-SPEC's §The box draw-in carve-out — *"The element-level
triggers the Phase 3 `Reveal`/`SplitReveal` primitives already create are unchanged and out of this
phase's count"* (SKILLS-01; the research's Pitfall P7).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug / Rule 3 - Blocking] The engine handover anchored every tile on `bottom`, clipping the whole pile out of the box**

- **Found during:** Task 2 (M-2's drag read — no tile was inside the viewport, so no drag could be taken)
- **Issue:** `startEngine` zeroed the tile's `left` **and `bottom`**, while `writeTransform` writes the tile's **top-left** from `body.position` — which matter-js measures from the world layer's **top**. With `bottom: 0` the element's static top already sits at `BOX_HEIGHT - TILE_SIZE` (520 − 96 = **424px**), and the transform added to it: every tile was displaced 424px downward and, because the box carries `overflow: hidden`, **all 27 tiles were clipped out of the box**. At ≥768px the pile was **invisible** — the section rendered an empty dashed box. M-4's 1440px axis recorded `tilesInsideBox: 0`; the `python` tile measured `worldRelTop 846` against a transform write of `422.011`. 05-04 was verified only by source probes, so nothing had ever rendered the pile.
- **Fix:** the anchor is **swapped**, not merely zeroed — `pair.node.style.bottom = ''` **and** `pair.node.style.top = '0px'` in `startEngine`; `restoreTile` clears `node.style.top` as it restores the static `bottom`. Clearing `bottom` is required as well as setting `top`: an absolutely-positioned box with both `top` and `bottom` non-auto and `height: auto` stretches to its containing block instead of shrink-wrapping the 96px tile — which is also why `restoreTile` must clear `top`.
- **Files modified:** `src/components/skills/gravity-box.tsx` (the file is **not** in the plan's `files_modified`; the change is the phase's one deviation)
- **Verification:** the re-take records `tilesInsideBox: **27**` (from `0`), `bottom: ""` and a `top` anchor; M-2's drag became takeable and passes; M-1, M-3, M-3b, M-4c, M-5, M-7 and M-8 were re-run unchanged; the phase gate was run **after** the fix and is green at 20 probes with the byte line unmoved.
- **Committed in:** `6d666ab` (Task 2 commit)

**2. [Rule 3 - Blocking] The read harness's reduced-motion axis was a no-op, and three reads were silently unproven**

- **Found during:** Task 1's first M-3 run — `axisB-reduce` reported **1** engine request, identical to the control
- **Issue:** the harness passed `emulateMedia: { reducedMotion: 'reduce' }` as a `browser.newContext()` option. `newContext` does not accept that key — the correct option is the top-level `reducedMotion: 'reduce'` (or `page.emulateMedia`). Playwright ignored the unknown key, so the "reduced-motion" axis was an ordinary 1440px session and its negative was meaningless. The same defect was present in the M-6 and M-7 scripts.
- **Fix:** all three scripts now use the top-level `reducedMotion: 'reduce'` context option, and every reduced-motion read **proves the axis is active** by reading `window.matchMedia('(prefers-reduced-motion: reduce)').matches` in the same run — which now reports `true`. The M-3 axis B negative went from `1` to the correct `0` once the axis was actually applied.
- **Files modified:** `.playwright-mcp/gsd-m3-axes.cjs`, `.playwright-mcp/gsd-m6-impulse.cjs`, `.playwright-mcp/gsd-m7-reduce.cjs` (all gitignored harness files — no committed file changed)
- **Verification:** `axisB-reduce` now reads `engineRequests: 0` with `matchMediaReduce: true`; M-7 reports `matchMediaReduce: true`; M-6's non-physics session reports `matchMediaReduce: true` with the flag absent.
- **Committed in:** n/a (harness only; the corrected reads are in `6d666ab`)

**3. [Rule 3 - Blocking] `gsd_run` is not on this shell's PATH; state handlers reached through the SDK tool**

- **Found during:** setup (state load) and again at SUMMARY time.
- **Issue:** every `gsd_run query …` invocation in the plan's and executor's contracts returns nothing in this environment (`command -v gsd_run` → not found), so the named state verbs could not be run as written. The `windows append` ledger verb is unavailable for the same reason.
- **Fix:** the equivalent `tools.gsd.gsd_invoke_command` route for the state/roadmap handlers, and plain `git` for the commits the SDK's `commit` verb would have made. No file content was affected. Identical to 05-01's, 05-02's, 05-03's and 05-04's third deviation.
- **Verification:** `gsd_run`-free, the same handlers reported the phase's state and roadmap as present.
- **Committed in:** n/a (process only)

---

**Total deviations:** 3 (1 Rule 1 bug that was also Rule 3-blocking, 2 Rule 3 blocking)
**Impact on plan:** The first is a real product defect that made the phase's central interaction invisible at every width ≥768px; fixing it is what let the plan's own mandated M-2 read be taken at all. The second was a harness defect that had silently made three reads unproven. The third is environmental. None changed the plan's architecture, its file set, or a locked decision, and no assertion was loosened.

### Recorded, not a deviation

- **The plan's Task 1 shape gate was run in full; the Task 2 document gate was run in its reconstructable form.** The plan's first `<automated>` for Task 2 is truncated at 2000 characters in `05-05-PLAN.md` (the embedded script is longer than the field). The gate was run as the same check: the M-2/M-6/M-9 ids, the four fps-framing needles, the baseline pair, the six paths, the shell-3 trigger count and the phase base — and it printed its success line.
- **The evidence file records a re-take, not a rewrite.** Task 1's commit recorded M-1's and M-4's 1440px values **as they were before the fix**; Task 2's commit updates those two sections to the re-taken values and states, in each section, that the value is the post-fix re-take and what the first take recorded. Nothing was smoothed: `tilesInsideBox: 0` appears verbatim in the falsified-expectation section with its reproduction command.
- **`WINDOWS.md` entry 18 is now at its terminal state, and no new entry was opened.** After this plan the only unconsumed names in `skills-constants.ts` are `FPS_FLOOR` (declared; its carrier is M-9, a **rendered** read — asserting it from source would be a false assertion), `DPR_CAP` (deliberately unapplied, no rendering subject — UI-SPEC conflict #10) and `SKILL_ICON_SLUGS` (05-02's recorded note). The handover defect was **fixed**, so it is recorded as a closed deviation here rather than as an open window; the `gsd_run windows append` verb is unavailable in this environment (deviation 3), so this SUMMARY is the record.
- **Two pre-existing modified files were left untouched.** `.planning/phases/03-…/03-VERIFICATION.md` and `.planning/phases/04-…/04-VERIFICATION.md` were already dirty in the working tree before this plan started; they are outside this plan's scope and were deliberately not staged (scope boundary), exactly as in 05-01 … 05-04.
- **Prettier reformatted the staged files.** `lint-staged`'s `prettier --write` ran in both pre-commit hooks (LF → CRLF on Windows). Formatting only; the probe suite was re-run and every probe-visible count is unchanged.

## Issues Encountered

- **Commits land on `main`, by design.** `workflow.use_worktrees: false` and every prior phase's task commit is on `main`; the orchestrator dispatched this plan as a sequential executor on the main working tree. The worktree-only protected-branch assertion does not apply — no worktree exists and the project's own history establishes `main` as the sequential target.
- **Port 3000 was already occupied** (PID 50628) when this plan started, so the phase used **3511** — the free-port convention the earlier waves established (3001 / 3111 / 3311 / 3411). The server's PID was read from `netstat` and terminated with `taskkill`; no `pkill` was used, and **no `next dev` server was ever started**, so the `.next` process hazard never applied to a read.
- **This Chromium build's frame source is cadence-capped at ~60 Hz**, unlike the 238.1–240.0 fps Phase 3 recorded. That is why M-9 reports an unthrottled control beside the throttled figure: without it, the throttled number would have looked like a strong pass while actually measuring the display cadence.
- **The tile-slots are now anchored on `top`** — a later phase reading `gravity-box.tsx`'s handover should know that `bottom` is deliberately cleared, not forgotten, and that `restoreTile` clears `top` for the same reason.

## Known Stubs

| Stub | File | Reason |
|---|---|---|
| `FPS_FLOOR` remains read by nothing in source | `src/components/skills/skills-constants.ts` | Plan-authorized and now **measured**: M-9 is its carrier, and asserting a 45 fps floor from source would be a false assertion. Recorded as declared-and-now-measured. |
| `DPR_CAP` remains declared and deliberately not applied | `src/components/skills/skills-constants.ts` | UI-SPEC conflict #10: this implementation renders DOM elements moved by `transform`, never a canvas, so the cap has no rendering subject. `phase-05-pile` proves the absence of the rendering surface. |
| `SKILL_ICON_SLUGS` remains read by nothing | `src/components/skills/skills-constants.ts` | 05-02's recorded note: `tile-icons.ts` is the runtime home of the same set; the plan asks for no derivation edge between them. |
| The mouse object's five unused fields | `src/lib/physics/pile-engine.ts` | 05-04's recorded note: a declared shape, not a stub — `MouseConstraint` reads a subset. |

**No stub in this plan prevents its goal from being achieved.** Every read the plan names was taken; the three remaining declared-but-unread constants are each a deliberate, recorded non-application or a rendered-only carrier.

## Threat Flags

| Flag | File | Description |
|------|------|-------------|
| threat_flag: none-new | — | No security-relevant surface beyond the plan's `<threat_model>` was introduced. This plan adds no endpoint, no auth path, no file access and no schema change: it adds one markdown artifact and a two-line anchor swap. T-5-29 is discharged by every read naming its port and build mode **and** checking a hydration signal before trusting a value (and by the no-JS axis stating that no signal is possible); T-5-30 by the falsified expectation being recorded verbatim with its command and diagnosis rather than adjusted until it passed; T-5-31 by the reads recording counts, computed styles, measurements and `sessionStorage` **presence** only — no stored value, no payload string, no environment variable enters the document; T-5-32 by no read being taken with both a production and a dev server running (no dev server was ever started); T-5-SC is `accept` with no artifact — this plan installs nothing. |

## User Setup Required

None — no external service configuration required. This plan installs nothing: `package.json` and the
lockfile are untouched, and the phase's one install (`matter-js` + `@types/matter-js`) was 05-03's.

## Traceability note (read before trusting the requirement checkboxes)

`requirements.mark-complete` marks **all seven** SKILLS ids complete because this plan's frontmatter
declares them, and for the first time that reading is close to accurate — every one of the seven now has
a **rendered** carrier in `05-RENDERED-EVIDENCE.md`:

- **SKILLS-01** — M-1 (the draw), M-4 (the hint at both widths), M-8 (the 320px backstop), and the
  shell-3 trigger count.
- **SKILLS-02** — M-4 at 1440px (22 logos, 27 labels, no overflow) and M-8.
- **SKILLS-03** — M-2 (drag, throw, clamp) and M-4 at 1440px (27/27 tiles inside the box).
- **SKILLS-04** — M-3 (three zero-request axes + control), M-6 (the impulse), M-7, M-9.
- **SKILLS-05** — M-3b (the 40 % dim, no body removed, reversible).
- **SKILLS-06** — M-4 at 767px (the static pile, no tile handler) and M-5 (tap-to-highlight).
- **SKILLS-07** — M-4c (the hidden list with no JS) and M-7.

One honest qualification: the rendered reads were taken on the tree **as fixed by this plan's Task 2
commit**. A reader who wants the phase's verdict on the *pre-fix* tree should read the
falsified-expectation section — at that commit SKILLS-03's rendered half failed.

## Next Phase Readiness

- **The phase is complete and its verification surface exists.** `/gsd-verify-work 5` reads
  `.planning/phases/05-skills-physics-section/05-RENDERED-EVIDENCE.md` rather than trusting a SUMMARY.
- **The byte line is unmoved** and the six must-not-touch paths are byte-untouched, so phases 6-8 start
  from the same budget position the phase began at.
- **The pile is visible and interactive at ≥768px** — the fix in this plan is what makes that true; a
  later phase that touches `gravity-box.tsx`'s handover should preserve the `top` anchor and the
  `bottom` clear.
- **No blockers.**

---

*Phase: 05-skills-physics-section*
*Completed: 2026-10-18*

## Self-Check: PASSED

- `.planning/phases/05-skills-physics-section/05-RENDERED-EVIDENCE.md` — FOUND
- `src/components/skills/gravity-box.tsx` — FOUND
- commit `5a57d4e` — FOUND (ancestor of HEAD)
- commit `6d666ab` — FOUND (ancestor of HEAD)
