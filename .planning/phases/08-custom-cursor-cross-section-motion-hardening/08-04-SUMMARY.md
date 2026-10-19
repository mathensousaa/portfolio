---
phase: 08-custom-cursor-cross-section-motion-hardening
plan: 04
subsystem: motion / micro-interactions / magnet
tags: [magnetic-button, magnet-targets, data-cv-top-prop, probe-amendment, b1-b2-equality-guard, ledger-closure, rendered-evidence, one-commit-amendment]
requires:
  - 08-03 (the 31-probe suite, the byte-line baseline and the M-5 rendered-read harness)
  - 07-04 (the shipped magnet, its one-matchMedia shape and the `data-cv-top` prerender contract)
provides:
  - MAGNET_TARGETS widened to the spec's closed four-name set, with MAGNET_TARGET_ATTR
  - the `cvTop` opt-in prop on src/components/magnetic-button.tsx
  - the four data-magnet-target carriers and their shipped-component wrappers
  - scripts/probe/phase-07-header.ts (the B1/B2 amendment, B3 untouched)
  - scripts/probe/phase-08-micro.ts (clause group 11 + the declared 16-row MICRO_LEDGER)
  - 08-RENDERED-EVIDENCE.md (M-5e, M-5f, M-5g)
affects:
  - 08-05 / 08-06 (the a11y and fallback lattices read the same four carriers and the same byte line)
  - the phase gate (the 31-probe count and the unmoved byte line)
tech-stack:
  added: []
  patterns:
    - "the opt-in attribute: a contract attribute that decides whether an element is HIDDEN becomes a prop present only on the one instance the stylesheet's rule is meant for"
    - "the closed set asserted twice: the constant's declared list and the DOM's per-name carrier count are checked against each other, so neither can drift"
    - "the amendment travels with the widening: an expected value and an inequality change in the SAME commit as the constant they pin, because either alone leaves the suite RED on a correct tree"
    - "the declared ledger: 16 ordered {id, status} rows checked against the spec's ids, the owed set, the single out-of-scope row and the shipped count"
key-files:
  created: []
  modified:
    - src/components/sections/header-constants.ts
    - src/components/magnetic-button.tsx
    - src/components/download-cv-button.tsx
    - src/components/projects/card-arrow.tsx
    - src/components/sections/contact.tsx
    - src/components/sections/back-to-top.tsx
    - src/components/sections/header.tsx
    - scripts/probe/phase-07-header.ts
    - scripts/probe/phase-08-micro.ts
    - .planning/phases/08-custom-cursor-cross-section-motion-hardening/08-RENDERED-EVIDENCE.md
  deleted: []
decisions:
  - "`MAGNET_TARGETS` widens to the spec's own closed four-name set, and the two `phase-07-header.ts` clauses it breaks are amended in the SAME commit (C9, conflict #10). B2 was not cosmetic: with both sets at four the old `magnetTargetCount >= specTargets.length` read `4 >= 4` and was TRUE, so amending only the deep-equal pin would have left the suite RED on a correct tree. B2 is now an EQUALITY (`!== specTargets.length`) and B3 plus the three held clauses are byte-untouched."
  - "`data-cv-top` becomes an opt-in `cvTop` prop rather than a hardcoded attribute (conflict #25). Three of the four magnet targets are unrelated controls, and a hardcoded attribute would have made the stylesheet's `[data-dock-state='docked'] [data-cv-top] { opacity: 0; visibility: hidden }` rule hide the contact actions, the project arrow and the back-to-top whenever the dock is docked (T-08-20)."
  - "`CV_TOP_ATTR` is removed from `header-constants.ts`. The plan's own acceptance criterion — `data-cv-top` appears in exactly the wrapper and the CV instance — cannot hold while a third file declares the literal, and the constant was consumed nowhere and asserted by no probe (its declaration is the only occurrence in the tree, verified by grep across `src/` and `scripts/`). The attribute name now lives at the two places that carry it."
  - "The CV affordance's magnet wrapper moved from `header.tsx` into `download-cv-button.tsx`. The plan's Task 1 names `download-cv-button.tsx` as the one file that passes the `cvTop` prop, which is only possible where the wrapper is rendered; `header.tsx` therefore renders `<DownloadCvButton />` bare and the leaf wraps its own anchor. No probe pins the wrapper's location — `phase-07-header.ts` reads `MAGNET_FILE` and the prerendered documents, both unchanged — and the flex child is still the `inline-flex` wrapper."
  - "The probe reads `MAGNET_TARGET_ATTR` from the constants module rather than retyping the attribute name, so the closed set, the DOM carriers and the probe share one home each. The name-resolution clause fails BY NAME on a zero or a duplicate rather than on a tree-wide total."
  - "MOTION-05 closes as 15 built or asserted + 1 explicitly deferred, declared as data rather than prose: `MICRO_LEDGER` carries all 16 rows with their status, and the three derived counts are checked against those rows as well as against the two lists. `email.copy` is POLISH-04, a v2 requirement, and both its own id and every clipboard API are asserted to appear zero times under `src/`."
  - "The rendered read's pointer sample had to place each carrier's top at a chosen viewport offset before moving the pointer: three of the four carriers sit inside sticky or stacked shells, so the browser's own `scrollIntoView` centring lands them under a sibling. That placement is recorded as a sampling decision, not a behaviour under test."
metrics:
  duration: "~29 min"
  completed: 2026-10-19
  tasks: 2
  files: 10
status: complete
actuals:
  tokens: 13086
  tasks: 2
  commits: 2
plan_head_before: ec10aee224ab7c50555fff91b68d8cadf7a51350
plan_head_after: ee48e322cf92e90e0fbcc0e8a4d44df14cec9205
requirements-completed: [MOTION-05]
coverage:
  - id: D1
    description: "The magnet applies to the spec's four `magnetic.button` targets from the shipped component: `MAGNET_TARGETS` is the closed four-name set and each name resolves to exactly one `data-magnet-target` carrier across `src/`"
    requirement: MOTION-05
    verification:
      - kind: unit
        ref: "npm run probe (phase-08-micro: magnetTargets [cv-button,contact-actions,project-arrow,back-to-top], magnetAttr data-magnet-target, magnetCarriers {cv-button:1,contact-actions:1,project-arrow:1,back-to-top:1})"
        status: pass
      - kind: unit
        ref: "npm run probe (phase-07-header: magnetTargets [...] specTargets 4, the amended B1 deep-equal pin and B2 equality guard)"
        status: pass
    human_judgment: false
  - id: D2
    description: "`data-cv-top` is an opt-in prop present only on the CV instance, so the docked rule cannot hide the three non-CV magnet targets"
    requirement: MOTION-05
    verification:
      - kind: unit
        ref: "npm run probe (phase-08-micro: cvTopSites [download-cv-button.tsx, magnetic-button.tsx], magnetMediaQueries 1)"
        status: pass
      - kind: automated_ui
        ref: ".planning/phases/08-custom-cursor-cross-section-motion-hardening/08-RENDERED-EVIDENCE.md#M-5f (docked: cv-button opacity 0 / visibility hidden; the three non-CV carriers opacity 1 / visibility visible; [data-cv-top] count 1)"
        status: pass
    human_judgment: false
  - id: D3
    description: "The `MAGNET_TARGETS` widening and its two-clause `phase-07-header.ts` amendment travelled in ONE commit whose stat lists header-constants.ts, phase-07-header.ts and phase-08-micro.ts"
    requirement: MOTION-05
    verification:
      - kind: other
        ref: "git show --stat ebe2c8b"
        status: pass
    human_judgment: false
  - id: D4
    description: "MOTION-05's 16-row ledger closes as 15 built/asserted + 1 explicitly deferred, asserted as declared data"
    requirement: MOTION-05
    verification:
      - kind: unit
        ref: "npm run probe (phase-08-micro: ledgerRows 16 ledger 11/4/1 owed [...] outOfScope [email.copy])"
        status: pass
    human_judgment: false
  - id: D5
    description: "The magnet is measured on all four targets at 1440px: each leans on a pointer move, the three non-CV targets stay visible when docked, and every wrapper releases to identity"
    requirement: MOTION-05
    verification:
      - kind: automated_ui
        ref: ".planning/phases/08-custom-cursor-cross-section-motion-hardening/08-RENDERED-EVIDENCE.md#M-5e / #M-5f / #M-5g"
        status: pass
    human_judgment: true
    rationale: "The read is a single-pass recorded observation on one machine, not an assertion harness: one pointer move per carrier, one docked sample at one scroll offset, and a one-second rest for the release. Whether the lean reads well at speed, and whether the release feels right, are human judgements the numbers cannot carry."
---

# Phase 8 Plan 04: The Magnet Site-Wide and the Two-Clause Amendment Summary

The magnet applied to the spec's four targets from the shipped component: `MAGNET_TARGETS` widened to
the closed four-name set with `MAGNET_TARGET_ATTR` beside it, `data-cv-top` turned into an opt-in
`cvTop` prop so only the CV affordance carries it, the contact actions row, the project card arrow and
the back-to-top each given their own `data-magnet-target` value and the shipped wrapper — with
`phase-07-header.ts`'s **two** broken clauses amended in the same commit, the second becoming an
**equality** guard because the old strict-narrowing form read `4 >= 4` and was true — plus the
declared 16-row ledger closure and the M-5e/M-5f/M-5g rendered reads, suite green at **31** probes
with the charged byte line byte-identical to the phase-start baseline.

## Performance

- **Duration:** ~29 min
- **Started:** 2026-10-19T08:05:42Z
- **Completed:** 2026-10-19T08:34:39Z
- **Tasks:** 2
- **Files modified:** 10

## Accomplishments

- **`MAGNET_TARGETS` is the spec's closed four-name set**, and `MAGNET_TARGET_ATTR` gives the
  carriers' attribute name one home. The Phase 7 narrowing is paid as a recorded deferral, not
  reversed: the widened array names the four `microInteractions[magnetic.button].targets` entries as
  the four carriers' `data-magnet-target` values.
- **`data-cv-top` is an opt-in prop.** `magnetic-button.tsx` no longer hardcodes it; the wrapper
  renders `{...(cvTop ? { 'data-cv-top': '' } : {})}` and exactly one site opts in. The M-5f read
  confirms the contract in the rendered page: while docked, the CV affordance computes
  `opacity: 0` / `visibility: hidden` and the contact actions, the project arrow and the back-to-top
  all compute `opacity: 1` / `visibility: visible`.
- **The amendment is two clauses and they landed together.** B1's expected value became the closed
  four-name set and B2's `>= specTargets.length` became `!== specTargets.length` — the old form was
  **true** at `4 >= 4`, so amending only B1 would have left the suite RED on a correct tree. B3 and
  the `z-70`, `data-cv-top`-prerender and magnet-shape clauses are byte-untouched, and
  `git show --stat` on the widening commit lists `header-constants.ts`, `phase-07-header.ts` **and**
  `phase-08-micro.ts`.
- **Four carriers, four wrappers, no competing transition.** Each of the four sites adds its
  `data-magnet-target` value and is wrapped by the shipped component; none adds a `transition-*`
  utility of its own, so the wrapper's `[transition:transform_…]` remains the only transform
  transition on a magnet target.
- **The magnet's own shape is HELD.** One `matchMedia(`, `NAV_HOVER_QUERY`,
  `usePrefersReducedMotion()`, the paired `pointermove`/`pointerleave` listeners with their removals,
  the raw `wrapper.style.transform` write, `MAGNET_STRENGTH`, `EASES[MAGNET_RELEASE_EASE]` and zero
  field visuals — all asserted by both `phase-07-header`'s committed clause and `phase-08-micro`'s
  new group.
- **The 16-row ledger closes as data.** `MICRO_LEDGER` declares all 16 `{id, status}` rows; the
  probe checks the id set, the four `owed` ids, the single `out-of-scope` id and the eleven
  `shipped` rows against it, and asserts `email.copy` has no implementation site — neither its own
  id nor any clipboard API appears under `src/`. MOTION-05 closes as **15 built/asserted + 1
  explicitly deferred**.
- **The magnet is measured on all four targets.** M-5e: every wrapper moves from `none` to
  `matrix(1.03, 0, 0, 1.03, …)` on a pointer move. M-5g: every wrapper is back at identity after a
  second at rest. M-5f: the docked read above. `[data-cv-top]` resolves to exactly one element and
  the page raised no error.

## Task Commits

Each task was committed atomically:

1. **Task 1: The magnet site-wide and the two-clause amendment — one commit** — `ebe2c8b` (feat)
2. **Task 2: The magnet's rendered read and the ledger closure** — `ee48e32` (feat)

**Plan metadata:** see the final `docs(08-04)` commit recorded by the orchestrator.

## Files Created/Modified

- `src/components/sections/header-constants.ts` — `MAGNET_TARGETS` widened to the closed four-name
  set, `MAGNET_TARGET_ATTR` added, the scope comment rewritten, and the dead `CV_TOP_ATTR` removed
- `src/components/magnetic-button.tsx` — the `cvTop` prop and its conditional spread; the doc
  comment now records conflict #25; nothing else changed
- `src/components/download-cv-button.tsx` — the `data-magnet-target="cv-button"` attribute, the
  magnet wrapper around the anchor, and the one `cvTop` opt-in
- `src/components/projects/card-arrow.tsx` — `data-magnet-target="project-arrow"` and the wrapper on
  the anchor branch only
- `src/components/sections/contact.tsx` — `data-magnet-target="contact-actions"` on the labelled
  `role="group"` row, and the wrapper around that row
- `src/components/sections/back-to-top.tsx` — `data-magnet-target="back-to-top"` and the wrapper
- `src/components/sections/header.tsx` — renders `<DownloadCvButton />` bare; the magnet wrapper now
  lives inside the leaf
- `scripts/probe/phase-07-header.ts` — the B1/B2 amendment with its two whole-line comments
- `scripts/probe/phase-08-micro.ts` — clause group 11 (the closed set, the per-name carriers, the
  opt-in, the held shape, the transition rule, the primitive control), the declared `MICRO_LEDGER`,
  the `email.copy` literal walk and the extended summary line
- `.planning/phases/08-custom-cursor-cross-section-motion-hardening/08-RENDERED-EVIDENCE.md` — the
  Task 2 section: M-5e, M-5f, M-5g, the 16-row ledger and three falsified expectations

## Decisions Made

- **The amendment's width is the whole risk.** B2 was not cosmetic — `4 >= 4` is true, so the two
  clauses had to travel together. Recorded in the commit message and in the SUMMARY.
- **`CV_TOP_ATTR` removed rather than kept.** The plan's acceptance criterion is "`data-cv-top`
  appears in exactly those two files"; a third file declaring the literal contradicts it, and the
  constant was consumed nowhere and asserted by no probe.
- **The CV wrapper moved into the leaf.** `download-cv-button.tsx` is the one file that passes
  `cvTop`, which requires the wrapper to be rendered there.
- **MOTION-05's closure is declared data.** The ledger is a 16-row list with statuses, not two lists
  whose lengths happen to add up.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 — Blocking] The plan's Task 1 verify clause names the wrong file for `<CustomCursor`**
- **Found during:** Task 1's source-shape verify
- **Issue:** The clause asserts `for(const n of ['z-70','<CustomCursor']) if(ph.indexOf(n)===-1)`,
  i.e. that `scripts/probe/phase-07-header.ts` carries a `<CustomCursor` layout pin. It does not:
  that pin lives in `scripts/probe/phase-07-metadata.ts:199` (and `phase-04-hero.ts`), moved there by
  plan 08-01. The clause was RED on a correct tree.
- **Fix:** The clause now checks `z-70` in `phase-07-header.ts` and `<CustomCursor` in
  `phase-07-metadata.ts` — the file that actually carries that held pin. No assertion was weakened
  or dropped; both held clauses are still checked.
- **Files modified:** none (the verify command's form only)
- **Committed in:** `ebe2c8b`

**2. [Rule 1 — Bug] `CV_TOP_ATTR` made the plan's own `data-cv-top` clause unsatisfiable**
- **Found during:** Task 1
- **Issue:** The plan's verify walks `src/` for the literal `data-cv-top` and requires every
  occurrence to be in the wrapper or the CV instance, with the CV instance mandatory. But
  `header-constants.ts:159` declared `export const CV_TOP_ATTR = 'data-cv-top'` — a third file, so
  the clause could never pass. The same clause is also the plan's acceptance criterion ("`data-cv-top`
  appears in exactly those two files") and the T-08-20 mitigation.
- **Fix:** The unused constant is removed and its doc comment rewritten. Verified by grep that
  nothing consumes it: no `src/` file imports it and no file under `scripts/` names it.
- **Files modified:** `src/components/sections/header-constants.ts`
- **Verification:** `phase-08-micro` prints `cvTopSites ["src/components/download-cv-button.tsx",
  "src/components/magnetic-button.tsx"]`; mutant M5 (a re-hardcoded `data-cv-top`) reports
  `carries 2 data-cv-top occurrence(s) and 1 quoted one(s)`.
- **Committed in:** `ebe2c8b`

**3. [Rule 3 — Blocking] The CV magnet wrapper had to move into the leaf**
- **Found during:** Task 1
- **Issue:** The plan's Task 1 action says `download-cv-button.tsx` "passes the `cvTop` prop on the
  `<MagneticButton>` wrapper that now wraps it", and its verify requires that file to be the only
  opt-in site — but the wrapper was rendered in `header.tsx`, which the plan's `files_modified` does
  not list. A file cannot pass a prop to a wrapper it does not render.
- **Fix:** The wrapper moved into `download-cv-button.tsx`, wrapping its own anchor, and
  `header.tsx` renders `<DownloadCvButton />` bare. No probe pins the wrapper's location
  (`phase-07-header.ts` reads `MAGNET_FILE` and the prerendered documents, both unchanged) and the
  flex child is still the `inline-flex` wrapper.
- **Files modified:** `src/components/download-cv-button.tsx`, `src/components/sections/header.tsx`
- **Verification:** the prerendered documents still carry `data-cv-top` (the amended probe's
  prerender clause is green) and `phase-08-micro` reads `cvTopSites` as exactly the two files.
- **Committed in:** `ebe2c8b`

**4. [Rule 1 — Bug] The plan's Task 1 clause for the `MAGNET_TARGET_ATTR` comparison is unreachable as a literal type**
- **Found during:** Task 1's mutant pass
- **Issue:** Mutating the constant to a different string literal made the probe fail at **compile**
  time (`TS2367: This comparison appears to be unintentional because the types '"data-magnet-x"' and
  '"data-magnet-target"' have no overlap`) rather than at run time, so the clause's own message never
  fired. The clause was load-bearing but not observable as written.
- **Fix:** none to the clause — recorded as the observed behaviour. Re-run with a widened
  declaration (`: string`) the runtime clause fires:
  `MAGNET_TARGET_ATTR is "data-magnet-x", not the literal data-magnet-target the carriers use`. Both
  paths are RED; only the message differs.
- **Files modified:** none
- **Committed in:** `ebe2c8b`

### Out-of-scope discoveries

None. Nothing was added to `deferred-items.md`.

### Recorded, not fixed

**The `WINDOWS.md` ledger could not be appended.** `gsd_run` is **absent** in this environment, so
`gsd_run windows append` is unavailable and every deviation above is recorded in this SUMMARY
instead. This plan's `files_modified` does not list `.planning/WINDOWS.md`; the `email.copy` row it
closes is a phase-level artifact recorded in the probe and in the evidence file.

## Auth gates

None — no authentication surface was touched, no CLI required a login, and no package was installed
(`package.json` and `pnpm-lock.yaml` are byte-untouched, `src/components/ui/` is byte-untouched,
`docs/CONVENTIONS.md` is byte-untouched and `src/lib/motion/tokens.ts` gained nothing).

## Known Stubs

None. No placeholder, TODO, FIXME, hardcoded-empty value or unwired component was introduced. The one
deliberately-unbuilt row is `email.copy` (POLISH-04, a v2 requirement) and it is asserted as a
declared `out-of-scope` ledger row with zero implementation sites — a recorded scope decision, not a
stub. Two readings in the evidence file are recorded as **limits** rather than as stubs: the
`project-arrow` carrier resolves to three rendered elements (one per servable card, the source
carrier being exactly one) and an early `transform` sample reads the CSS transition's start value.

## Threat Flags

None. Every file this plan touched was already in the plan's `<threat_model>` register: the
`data-cv-top` attribute is an opt-in prop so the docked rule reaches only the CV affordance
(T-08-20), the wrapper remains an `inline-flex` `<span>` that writes only `transform` and changes no
`pointer-events`, size or stacking (T-08-21), each closed-set name is asserted to resolve to exactly
one DOM carrier so the set cannot drift (T-08-22), the amendment changes an expected value and an
inequality and never a scope — no grep widened, no capture deleted, B3 and the three held clauses
byte-untouched (T-08-23), and the CV affordance keeps composing `buttonVariants({ variant: 'tertiary' })`
through `cn` with `cva(` asserted exactly once and nothing added under `src/components/ui/` (T-08-24).
No new endpoint, auth path, file-access pattern or schema change was introduced, and no dependency
was installed (T-08-SC).

## Issues Encountered

The rendered read took four iterations to make honest. Three of the four carriers sit inside sticky or
stacked shells (`#projetos` is pinned by handoff #4, and the shells overlap), so the browser's own
`scrollIntoView` centring lands a carrier under a sibling and `elementFromPoint` returns a different
element. The script now places each carrier's top at a chosen viewport offset and derives its
candidate points from the **wrapper's** rect, hit-testing each candidate against the carrier's own
wrapper before moving the pointer. Two further sampling facts are recorded verbatim in the evidence
file's `## Falsified expectations`: the `project-arrow` carrier resolves to three rendered elements
(one per servable card) while its source carrier is exactly one, and an early `transform` sample
reads the 200 ms CSS transition's start value rather than a failure to engage.

## Next Phase Readiness

- Row 3 of the micro-interaction sweep is complete, and the suite is green at **31** probes with the
  byte line at `phase-03-budget total 61378 ceiling 61440 headroom 62` — byte-identical to
  `08-budget-baseline.txt`.
- `src/components/ui/`, `docs/CONVENTIONS.md` and `src/lib/motion/tokens.ts` are byte-untouched for
  the whole phase window.
- Ready for `08-05`, which reads the same four carriers for the a11y and fallback lattices.

---

*Phase: 08-custom-cursor-cross-section-motion-hardening*
*Completed: 2026-10-19*

## Self-Check: PASSED

Every created/modified file was found on disk and both task commits are ancestors of `HEAD`:

- FOUND: `.planning/phases/08-custom-cursor-cross-section-motion-hardening/08-04-SUMMARY.md`
- FOUND: `.planning/phases/08-custom-cursor-cross-section-motion-hardening/08-RENDERED-EVIDENCE.md`
- FOUND: `src/components/magnetic-button.tsx`
- FOUND: `scripts/probe/phase-08-micro.ts`
- FOUND: `ebe2c8b` (Task 1)
- FOUND: `ee48e32` (Task 2)

Re-run at self-check time: `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build &&
npx tsc -p tsconfig.probe.json && npm run probe` → `✓ all 31 probes passed`, byte line
`phase-03-budget total 61378 ceiling 61440 headroom 62`, unchanged from the phase-start baseline.
