---
phase: 04-hero-v2-sobre
plan: 05
subsystem: verification
tags:
  [
    cr-01,
    scrolltrigger-refresh,
    reduced-motion,
    rendered-evidence,
    playwright,
    windows-ledger,
    motion-budget,
    probe-harness,
    probe-pins,
    deferred-diagnostics,
  ]

# Dependency graph
requires:
  - phase: 04-hero-v2-sobre
    plan: 04
    provides: the Sobre section, the hero→Sobre seam, the provider's `useLenis()` handle, and the 17-probe harness
  - phase: 04-hero-v2-sobre
    plan: 03
    provides: the flashlight state machine, the pointer overlay, and the rendered surfaces the reads exercise
  - phase: 03-motion-scaffold-reveal-primitives
    provides: the deferred refresh policy, the `hasPassedStart` guards, and `03-RENDERED-EVIDENCE.md` (the template)
provides:
  - "the scoped CR-01 fix on the re-creation path in `src/providers/motion-provider.tsx` (shape (b))"
  - "`.planning/phases/04-hero-v2-sobre/04-RENDERED-EVIDENCE.md` — M1–M9 as one command plus one observed value each"
  - "`WINDOWS.md` entry 11 closed, entries 14 and 15 opened, the frontmatter and the JSON mirror reconciled"
affects: [gsd-verify-work-4, 05-skills-physics-section, 07-header-rework, 08-section-handoff]

# Actuals (#2632) — pairs with the plan's `estimate` (105000 tokens, confidence low).
# Same estimateTokens scale (chars/4 over the realized diff), never a harness token count.
# MEASURED over `git diff -U0 <ledger>..HEAD` excluding `.planning/`: 1867 chars -> 466 tokens.
# The miss is large and honest: the plan's cost was almost entirely *browser reads and diagnostic
# builds*, not shipped bytes — one file changed, by 24 lines.
actuals:
  tokens: 466
  tasks: 3
  commits: 3
  plan_head_before: ca783a018249ac3f28310bdae4f5160c6965f50d
  plan_head_after: 0a145bb5105e192ef8f8a85171dce6647b3a53cc

tech-stack:
  added: []
  patterns:
    - "A reduced-motion publication is moved off the media-query event's own task so the context re-creation window it opens never begins inside an in-flight ScrollTrigger refresh (CR-01 shape (b))"
    - "A scripted browser read is recorded as one command plus one observed value with its own limits (port, build mode, viewport, throttle), and a discarded read is recorded as discarded rather than reported clean"
    - "A pre-existing defect found by a read is attributed by rebuilding the tree with the *previous* provider and re-running the read, so the finding cannot be blamed on the current change"

key-files:
  created:
    - .planning/phases/04-hero-v2-sobre/04-RENDERED-EVIDENCE.md
  modified:
    - src/providers/motion-provider.tsx
    - .planning/WINDOWS.md

key-decisions:
  - "Shape (b) — a refresh-ordering change — over shape (a)'s per-element start-position guard, because it is the one shape the provider can apply to every creation path at once, including the seam Phase 4 adds, without editing a leaf"
  - "The flip is published by clearing and re-setting one `setTimeout` (a debounce), so a rapid reduce→no-preference→reduce burst collapses to a single publication of the final value rather than four"
  - "`WINDOWS.md` entry 11 is marked `fixed` on a full pass at all five offsets in dev and in production — and the stated limit that it could not be *falsified* again on the Phase-4 layout even with the phase-3 fix diagnostically reverted is recorded inside the entry rather than omitted"
  - "The `Download CV` defect found by M1 is recorded on the ledger and left unfixed: `entrance-screen.tsx` and the header are outside this plan's file set and the defect is not caused by this plan's changes (scope boundary), and it was reproduced against the pre-fix provider to prove that"
  - "The two counter-mismatch clauses in M5 are recorded as falsified by the curtain rather than rewritten: the curtain is the one node that keeps an inline zero opacity under `reduce`, and it is un-painted rather than removed"
  - "No `deferred-items.md` was created: the ledger entry (14) is the cross-phase register the ship gate reads, and the phase directory's file set is otherwise exactly the plan's"

patterns-established:
  - "A diagnostic revert of a prior fix, used to test whether a defect is still falsifiable, is done in the working tree and reverted with `git checkout --` — never committed, and always reported"
  - "A production server and a Turbopack dev server must never run concurrently: `next dev` rewrites `.next/`, and the production server then serves 400s for its own chunks, hydrating the page with no JavaScript"

requirements-completed: [MOTION-03, HERO-01, HERO-02, HERO-03, HERO-04, ABOUT-01, ABOUT-02, ABOUT-03, ABOUT-04]

coverage:
  - id: D1
    description: "The CR-01 crash class has a scoped fix on the primitives' re-creation path in the provider, its comment names shape (b) and why, every count the `raf` probe asserts is unchanged, and the reverse toggle is clean at the five recorded offsets in dev and in production"
    requirement: MOTION-03
    verification:
      - kind: unit
        ref: "npm run probe → ✓ all 17 probes passed; provider counts intact: one engine, one ticker pair, one deferred refresh, one destroy"
        status: pass
      - kind: unit
        ref: "rm -rf .next && npx tsc --noEmit && npm run lint && npx next build → every stage exit 0, ✓ Compiled successfully, 8/8 static pages"
        status: pass
      - kind: e2e
        ref: "node .playwright-mcp/gsd-cr01-repro.cjs http://localhost:3213 (production) and :3214 (next dev, StrictMode) → clean at 0 / 800 / 1500 / 3000 / bottom, errorBoundary 0, pageErrors []"
        status: pass
    human_judgment: false
  - id: D2
    description: "`04-RENDERED-EVIDENCE.md` exists with all nine reads, nine named commands, eighteen fenced command/observation pairs, M5's five scroll offsets and M9's measured letter-spacing, and it ends with a per-read verdict table and a 'what this file does not prove' section"
    requirement: MOTION-03
    verification:
      - kind: unit
        ref: "node -e \"…\" → evidence file carries all nine reads, nine named commands, the five M5 offsets and the measured letter-spacing (11 '## ' sections, 18 fences)"
        status: pass
    human_judgment: false
  - id: D3
    description: "`WINDOWS.md` entry 11 is resolved with its resolution recorded, the frontmatter counts match the table's rows, the M9 deviation is on the ledger with its measured value, and the machine-readable mirror carries all fifteen entries"
    requirement: ABOUT-01
    verification:
      - kind: unit
        ref: "node -e \"…\" → ledger consistent: 5 open, 9 fixed, 15 total, 15 rows"
        status: pass
      - kind: unit
        ref: "node -e \"…\" → the M9 deviation is on the ledger; the JSON mirror parses with 15 entries (5 open, 9 fixed, 1 waived)"
        status: pass
    human_judgment: false
  - id: D4
    description: "The reads' partial verdicts and the two carried defects are acceptable as shipped: M1's step order is not carried by the read, the header's `Download CV` is invisible on every first visit (pre-existing), M5's two counting clauses read 1 rather than 0, and M6 leaves an identity-matrix residue"
    requirement: HERO-01
    verification: []
    human_judgment: true
    rationale: "No automated check can rank a six-step timeline's order, judge whether a pre-existing hidden CTA should have been fixed inside a plan whose file set excludes it, or decide whether an identity matrix counts as an orphaned transform. Each is recorded verbatim in the evidence file and on the ledger for the verifier."

# Metrics
duration: 110min
completed: 2026-10-17
status: complete
---

# Phase 4 Plan 05: The CR-01 fix, the rendered evidence, and the ledger Summary

**The inherited CR-01 crash class got a scoped fix on the re-creation path, the phase's nine rendered behaviours were read out of a real browser and recorded as command-plus-value evidence, and the ledger closed entry 11 while opening two honest new entries — one a pre-existing invisible CTA and one a measured typography deviation.**

## Performance

- **Duration:** ~110 min (the plan-start epoch was not captured; derived from the run's first build to the final commit)
- **Completed:** 2026-10-17T20:51Z
- **Tasks:** 3 / 3
- **Files modified:** 3 (1 created, 2 modified)
- **Commits:** 3 (measured — `git rev-list --count ca783a0..HEAD`)

## Accomplishments

- **The CR-01 fix.** `subscribeToReducedMotion` now publishes a preference change from its own task (one debounced `setTimeout`) instead of from the media-query event dispatch, so the context re-creation window it opens never begins inside an in-flight `ScrollTrigger` refresh. The comment names shape (b) and says why it was chosen over the per-element `hasPassedStart` guard: it is the one shape the provider can apply to *every* creation path at once, including the seam Phase 4 adds. `refreshTriggers`' deferred coalescing form is untouched.
- **The reverse toggle is clean.** The recorded sequence (`goto /en` → scroll → `reduce` → `no-preference`, no reload) was run at the five offsets the defect was recorded at, in `next dev` (StrictMode, port 3214) and in a production build (port 3213): no `TypeError`, no locale error boundary, no page error, the hero title and the ten reveal wrappers intact, the scroll position preserved.
- **Every count survived.** `new Lenis(` 1, `gsap.ticker.add(` 1, `gsap.ticker.remove(` 1, `lagSmoothing(0)` 1, `ScrollTrigger.refresh(` 1, `lenis.destroy()` 1 — the provider counts clause prints "provider counts intact".
- **The nine reads.** M1–M9 recorded as one command plus one observed value each, with the read's own limits (port, build mode, viewport, throttle) stated, three falsified expectations recorded verbatim, one discarded read recorded as discarded, and a per-read verdict table at the foot.
- **The ledger.** Entry 11 (`open` since phase 3) → `fixed` with its resolution and its stated limit; entry 14 (`unmet-truth`, `open`) for the hidden `Download CV`; entry 15 (`deviation`, `open`) for the counter's measured `letter-spacing`. Frontmatter and the JSON mirror reconciled: 5 open, 9 fixed, 1 waived, 15 total, 15 rows.
- **The phase gate is green on a clean tree:** `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe` → `✓ all 17 probes passed`, budget `total 61358 / ceiling 61440 / headroom 82`.

## Task Commits

Each task was committed atomically.

1. **Task 1: Close CR-01 on the re-creation path** — `44407f7` (fix)
2. **Task 2: Take the phase's rendered reads and record them as evidence** — `2420b50` (docs)
3. **Task 3: The phase gate and the ledger updates** — `0a145bb` (docs)

**Plan metadata:** this summary's own docs commit (`docs(04-05): complete …`)

## Files Created/Modified

- `src/providers/motion-provider.tsx` — **modified**: `subscribeToReducedMotion` publishes the flip from its own task; the doc comment names shape (b) and its reason. 24 insertions, 2 deletions.
- `.planning/phases/04-hero-v2-sobre/04-RENDERED-EVIDENCE.md` — **created**: M1–M9, the verdict table, "what this file does not prove".
- `.planning/WINDOWS.md` — entry 11 resolved, entries 14 and 15 added, frontmatter + JSON mirror reconciled.

## Decisions Made

- **Shape (b), not (a).** A refresh-ordering change is the only shape implementable in the provider alone, and it is the shape that generalises: the phase-3 fix guarded two leaves one at a time, this guards the window itself.
- **A debounce, not a queue.** `clearTimeout` + `setTimeout` collapses a rapid burst to one publication of the final value; the first draft (a queued single shot) cost 169 B of the 236 B budget headroom, the debounce costs 154 B and leaves **82 B**.
- **The reproduction is carried as preventive, not as a demonstrated repair.** The crash could not be made to reproduce on the Phase-4 layout at all — not with the fix, and not with the phase-3 fix diagnostically reverted (guards neutralised, `ScrollTrigger.refresh()` restored to its immediate form) in a production build at the five offsets, nor under a rapid double-toggle. The evidence file and the ledger both say so.
- **A defect found by a read is attributed before it is recorded.** The hidden `Download CV` was reproduced against a build of the *pre-fix* provider (`ca783a0`'s file, port 3216), which is what makes "pre-existing, not caused by this plan" a fact rather than an assumption.
- **The falsified clauses stay falsified.** M5's "zero inline zero-opacity elements" and "curtain count 0" both read **1**; the node is the curtain. Rewriting the clause to match would have destroyed the evidence, so the observation and the reason are recorded instead.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] A Turbopack dev server silently invalidated a production read**

- **Found during:** the post-fix production reproduction (port 3213)
- **Issue:** `next dev` rewrites `.next/`. A production server started before it kept serving its own HTML, but every `/_next/static/chunks/*` request returned **400**; the page never hydrated, no client effect ran, and the entrance curtain stayed at its initial `clip-path: inset(0 0 0% 0)`. The first post-fix production read therefore reported "clean" for a document with **no JavaScript at all** — the exact false-clean this plan exists to prevent.
- **Fix:** killed the dev server, cleared `.next`, rebuilt, restarted the production server, and **verified the chunks return 200 and that `?debug=1` mounts the overlay** before trusting any read. The discarded read is recorded in the evidence file's M5 section rather than deleted.
- **Files modified:** none (process only)
- **Verification:** chunks 200; `[data-slot="debug-overlay"]` 1; `sessionStorage['portfolio_visited']` `true`; the hero mask written
- **Committed in:** n/a

**2. [Rule 3 - Blocking] The entrance does not run when JavaScript is absent, so a read must prove hydration first**

- **Found during:** the same pass
- **Issue:** the entrance leaf returns early when `documentElement.dataset.entrance !== 'play'`, and `sessionStorage` is never written when the client never runs — so a hydration failure is indistinguishable from "the entrance did not play" if only the attribute is read. `entranceAtCommit` was `play` while `setItemCalls` was `0`.
- **Fix:** every read now checks a hydration signal (the debug overlay with `?debug=1`, `sessionStorage['portfolio_visited']`, or the hero's written mask) before its values are recorded, and each read's limits name the build mode and port.
- **Files modified:** none (read methodology only)
- **Verification:** the discarded read is the reason the check exists; every recorded read has a hydration signal
- **Committed in:** n/a

**3. [Rule 1 - Bug] My own M1 step-order metric ranked the six steps wrongly**

- **Found during:** the first M1 run
- **Issue:** `firstAt(opacity > 0.01)` fired on the *pre-hydration* markup, where the server output is already visible — the first post-hydration frame had not yet applied the `from` state. The metric reported all six steps at the same millisecond.
- **Fix:** every step is now measured as a first departure *after* its `from` state was observed (`firstAfter`), which produced a real timeline (curtain 163 ms, unmask 840 ms, ignite 1023 ms, cue 1756 ms, lead/socials 1823 ms) — and revealed that the metric still cannot rank the steps, which the read records as its own limit rather than asserting the order.
- **Files modified:** none (read tooling only, under gitignored `.playwright-mcp/`)
- **Verification:** the recorded `stepFirstChangeMs` and the "not carried by this file" limit
- **Committed in:** n/a

**4. [Rule 3 - Blocking] The plan's provider-counts clause is a `node -e` one-liner that bash mangles**

- **Found during:** the Task 1 clause run
- **Issue:** the clause's `node -e "…"` string contains `$` (in `//.*$`), which bash expands inside double quotes, so the comment-stripping regex silently became `//.*` — the same defect class 04-01…04-04 each recorded for the probe-runner path.
- **Fix:** invoked the identical script with the `$` escaped, so the clause's own logic runs unchanged. No probe logic changed; a clause-form issue, not an implementation issue.
- **Files modified:** none (verification-only)
- **Verification:** "provider counts intact: one engine, one ticker pair, one deferred refresh, one destroy"
- **Committed in:** n/a

---

**Total deviations:** 4 auto-fixed (3 blocking, 1 bug), all in the read/verification methodology — **no shipped file was changed by any of them**.

**Impact on plan:** None on scope. Deviation 1 is the most consequential: it is why every recorded read names its port and build mode, and why one read is reported as discarded rather than as evidence.

## Checkpoint decisions (autonomous)

The orchestrator ran with the user unavailable, so no checkpoint was raised. Three calls were made and are recorded here:

| Question | Options | Choice | Rationale |
|---|---|---|---|
| Which CR-01 shape, given the crash cannot be reproduced on this tree? | (a) per-element start-position guard / (b) refresh-ordering change | **(b), provider-side** | (a) needs a leaf edit, which the plan's file set excludes; (b) is the shape that generalises to every creation path including the seam. The plan mandates a fix; the read's inability to falsify it is recorded, not hidden. |
| Fix the hidden `Download CV` found by M1? | fix it / record it and carry it | **record it and carry it** | It is pre-existing (proved against the pre-fix provider) and lives in files outside this plan's set. The executor scope boundary says only defects *caused by the current task* are auto-fixed. Recorded as `WINDOWS.md` entry 14. |
| Write `deferred-items.md` for the out-of-scope finding? | create the file / record on the ledger only | **record on the ledger only** | `WINDOWS.md` is the cross-phase register `/gsd-ship` actually reads, the plan's file set is exactly three files, and entry 14 carries the full observation and its attribution. |

## Issues Encountered

- **The crash class could not be re-falsified.** With the phase-3 fix diagnostically reverted — `hasPassedStart` neutralised in both primitives and `ScrollTrigger.refresh(true)` restored to `ScrollTrigger.refresh()` — the five-offset reverse toggle and a rapid double-toggle were both clean in a production build. The pre-fix geometry (a 5512 px document with seven `once: true` triggers) is no longer the shipped layout (5681 px, ten reveal wrappers, one scrubbed seam trigger), so the guard is carried as preventive. Recorded in the evidence file and inside `WINDOWS.md` entry 11.
- **The header's `Download CV` is invisible on every first visit.** Reproduced in `/en` and `/pt-BR`, in production, and against the pre-fix provider. Traced per frame: opacity `1 → 0` at ~175 ms and never rises. `WINDOWS.md` entry 14; not fixed here.
- **The entrance's step order is not carried by M1.** The sampler's first-departure metric ranks the unmask before the ignite. The steps were observed to fire; their order was not measured frame-accurately. Recorded as a read limit.
- **Two M5 clauses read 1 rather than 0.** The curtain root keeps an inline `opacity: 0` under `reduce` and stays in the DOM (`display: block`, `visibility: hidden`). The clause was written for the reveal population, which Phase 3 measured at 0; the curtain is a new member. Recorded verbatim.
- **M6 leaves an identity matrix.** After a full down-and-up round trip the hero shell's transform is `matrix(1, 0, 0, 1, 0, 0)`, not `none`. Visually inert; recorded because the clause says "no orphaned transform".
- **The budget moved from 236 B to 82 B of headroom** — the fix costs 154 B of the charged motion layer. Green, ceiling untouched, no artifact deleted, no probe loosened; flagged for Phases 5-8.
- **`.planning/phases/03-motion-scaffold-reveal-primitives/03-VERIFICATION.md` was already modified in the working tree** before this plan started. Not this plan's file; deliberately left uncommitted.

## CR-01 — the read-H residue, adjudicated (Phase 4 code review)

`04-RENDERED-EVIDENCE.md`'s read H recorded the residue verbatim but never adjudicated it:
`H_afterMove {"opacity":"0.9718", …}`. `04-VERIFICATION.md`'s Falsified-Expectations table
adjudicated four residues as acceptable; this one was **not** in that list — it was carried as an
observation rather than a defect.

**Adjudication: NOT acceptable — a real defect, now fixed.** `0.9718` is the killed breath's
mid-flight opacity, neither the breath's start (`0.85`) nor its rest (`1`). `stopBreath()` called
`breath.kill()`, which removes the tween from the ticker and leaves every target wherever the
playhead stood; nothing else in the leaf restored `scale`/`opacity`, and `startBreath()` runs only
when a *fresh* 4s stillness expires. So the sequence "the breath starts after 4s of stillness → the
visitor moves the pointer" left `[data-hero-layer='mid']` and `[data-hero-layer='core']` permanently
offset from the base `<h1>` — the breath scales the layer *box* about its centre (`0.96`→`1.04`),
up to ~23px off the base glyphs at a 1152px box width. It is the same defect class as G1 (an
animated target not returned to its rest state), with a decorative rather than functional blast
radius.

**Fix.** `stopBreath()` now calls `breath.revert()` (GSAP 3.13's `Animation.revert`, which restores
the pre-tween values and then kills the tween) instead of `breath.kill()`. `phase-04-hero.ts`
clause 11 pins the teardown: the leaf must call `breath.revert()` and must not carry a bare
`breath.kill()`; the clause was shown RED against the pre-fix source. The re-taken read-H
pointer-move sample is expected to read `opacity: 1` / `transform: none` (the pre-tween rest
state); the live browser re-take is owed to the fix's own review-fix report, because this summary is
plan 04-05's point-in-time record and its reads were taken on the pre-fix tree.

## Known Stubs

None introduced. The two defects this plan found are recorded on the ledger rather than stubbed in code: `WINDOWS.md` entry 14 (the hidden `Download CV`, `open`) and entry 15 (the counter's measured `letter-spacing`, `open`). Both are also in the cross-phase register's JSON mirror.

## Verification Evidence

**Canonical clean-build chain** (order matters — `next build` wipes `.next/`, which holds the probe output):

```console
$ rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe
===TSC OK===
✔ No ESLint warnings or errors
===LINT OK===
 ✓ Compiled successfully
Route (app)                                 Size  First Load JS
├ ● /[locale]                              20 kB         195 kB
+ First Load JS shared by all             101 kB
===BUILD OK===
===PROBETSC OK===
✓ all 17 probes passed
```

**Every probe, by name:** `tracer`, `career`, `presentation`, `content`, `criteria`, `failure`, `boundary`, `raf`, `budget`, `props`, `primitives`, `fallback`, `debug`, `data`, `hero`, `entrance`, `about` — **17 / 17**, no `-FAIL` line.

**Budget (D-06) — the phase's hard constraint:**

```console
phase-03-budget third-party subtotal 55998
phase-03-budget own normalised 5360 (raw 14837)
phase-03-budget total 61358 ceiling 61440 headroom 82 (own files 8)
phase-03-budget external specifiers ["@gsap/react","class-variance-authority","gsap","gsap/ScrollTrigger","gsap/SplitText","lenis","react"]
```

**Task-1 clause 2:**

```console
provider counts intact: one engine, one ticker pair, one deferred refresh, one destroy
```

**The CR-01 reproduction, all four runs:**

| Tree | Port | Mode | Result |
|---|---|---|---|
| pre-fix provider (shipped `ca783a0`) | 3210 | production | clean at 0 / 800 / 1500 / 3000 / bottom |
| phase-3 fix diagnostically reverted | 3212 | production | clean at all five; rapid double-toggle also clean |
| shipped tree (this plan) | 3213 | production | clean at all five; **re-taken after the chunk-200 / hydration check** |
| shipped tree (this plan) | 3214 | `next dev`, StrictMode | clean at all five |

**Task-2 clause:**

```console
evidence file carries all nine reads, nine named commands, the five M5 offsets and the measured letter-spacing
## sections: 11 | Command: 9 | fences: 18 | lines: 479
```

**Task-3 clauses:**

```console
ledger consistent: 5 open, 9 fixed, 15 total, 15 rows
the M9 deviation is on the ledger
json mirror updated: 15 entries | open 5 | fixed 9 | waived 1
```

**Rendered reads (full detail in `04-RENDERED-EVIDENCE.md`):** M1 PARTIAL, M2 PASS, M3 PASS, M4 PASS, M5 PASS/PARTIAL, M6 PASS, M7 PASS, M8 PASS, M9 PASS (deviation).

## The ROADMAP's nine criteria — per-criterion verdict

| # | Criterion | Carrier | Verdict |
|---|---|---|---|
| 1 | Entrance runs in order, once per session, never replaying on scroll | `phase-04-entrance` (positions, carriers, the built-CSS gate) + M1 | **PARTIAL** — `play`/`skip`, one `setItem`, the flash-free repeat visit and the curtain's `display: none` observed; the step *order* is not carried by M1, and the nav step leaves `Download CV` hidden (WINDOWS 14) |
| 2 | Pointer moves the flashlight across three layers at 180/80 and 300/130, with the 520px glow and the 28px ring; after 4 s of stillness it breathes | `phase-04-hero` (constants, mask-key offenders, ticker pair, stillness gate, breath) + M2 + M4 | PASS — mask strings, radii and box-relative origin observed at four states; the breath starts only after the 4000 ms gate and stops on a pointer move |
| 3 | On a touch device the torch auto-drifts and no ring is mounted | `phase-04-hero` (drift loop, pointer gate, ring gates) + M3 | PASS — drift loops, the pointer mask is never written, glow 0 and ring 0 |
| 4 | Under reduced motion the hero renders a static cream core with no breathing and no ring | `phase-04-hero` + `phase-04-entrance` + M5 | PASS — cream `oklch(0.98611 0.03648 102.074)`, mid/core `display: none`, glow 0, ring 0, no mask on the title box, at all five offsets |
| 5 | The lead and the GitHub/LinkedIn socials render from the Phase 2 hooks; a payload change changes the copy with no component edit | `phase-04-data` (pure helper, zero hero literals, one `getResume()` call) + M8 | PASS — both labels and both `href`s follow the mock payload; `hero.tsx` untouched |
| 6 | The hero scales, blurs and darkens while Sobre rises; the fade group leaves first, the flashlight collapses; scrolling back reverses with no snap | `phase-04-about` (one trigger, no refresh, no pin, 4 carriers, blur cap, darken 0.35) + M6 | PASS — fade group first, four channels monotonic, exact byte-identical reversal; one identity-matrix residue recorded |
| 7 | Sobre shows eyebrow `01` and the serif italic accent; the portrait uses `next/image` with the dashed fallback | `phase-04-about` (eyebrow text, one `h2`, the role + accent span, the SVG triple, the `onError` path) | PASS (structural) — carried by the probe; the no-asset rendered state was read by 04-04 and is not re-taken here |
| 8 | Sobre's paragraphs and photo reveal on scroll; the CTA jumps to `#experiencia` | `phase-04-about` (four `Reveal` wraps at 0.6 s, delays 0/0.08/0.16/0.24, the `href`, the tokens, the fallthrough) + M5 | PASS — all five `#sobre [data-reveal="true"]` nodes read `opacity: 1 / transform: none` under `reduce`; the landing offset is 04-04's read, not re-taken |
| 9 | At 320 px the hero title and the Sobre heading wrap without horizontal overflow | `phase-04-about` + M7 | PASS — `scrollWidth` 320 = the viewport, `overflow-x: visible`, the title on two lines, the Sobre row a single centred column |

**Partial criteria, named explicitly:** **criterion 1** (the step order is unmeasured and the nav step leaves `Download CV` hidden — `WINDOWS.md` entry 14) and **criterion 4's two counting clauses** in the UI-SPEC's verification shape (the curtain is the one node that keeps an inline zero opacity and is un-painted rather than removed). Criteria 7 and 8's rendered halves rest on 04-04's reads, which this plan did not re-take; their structural halves are probe-carried and green.

## Next Phase Readiness

- **`/gsd-verify-work 4` has what it needs.** `04-RENDERED-EVIDENCE.md` is the phase's verification surface; the two open ledger entries (14, 15) are the outstanding defects; the gate chain is green on a clean tree.
- **Phase 5 should re-read the budget line first.** `total 61358 / ceiling 61440` leaves **82 B**. Any charged edit in `src/lib/motion/`, `src/components/motion/` or `src/providers/` will need a reduction elsewhere, or a value routed section-local as `hero-constants.ts` already does.
- **The `Download CV` defect is owed.** `WINDOWS.md` entry 14 names it, its attribution, and its reproduction command. The likely lever is the entrance's nav-target filter or the tween that fails to complete on that one target — not diagnosed here.
- **CR-01's guard is preventive.** If a later phase reintroduces a `once: true` trigger past its start at a scrolled position, the reproduction script under `.playwright-mcp/gsd-cr01-repro.cjs` is the read to re-run — but it is gitignored, so the command shape is what survives, in `04-RENDERED-EVIDENCE.md` M5.
- **`03-VERIFICATION.md` remains modified in the working tree**, deliberately uncommitted, as 04-04 also recorded.

---

*Phase: 04-hero-v2-sobre*
*Completed: 2026-10-17*

## Self-Check: PASSED

- FOUND: `.planning/phases/04-hero-v2-sobre/04-RENDERED-EVIDENCE.md`
- FOUND: `44407f7` (Task 1 commit, ancestor of HEAD)
- FOUND: `2420b50` (Task 2 commit, ancestor of HEAD)
- FOUND: `0a145bb` (Task 3 commit, ancestor of HEAD)
- MEASURED: `commits: 3` via `git rev-list --count ca783a0..HEAD` (ledger base `plan_head_before: ca783a0`)
- VERIFIED: `npm run probe` → `✓ all 17 probes passed`; budget `total 61358 ceiling 61440 headroom 82`
