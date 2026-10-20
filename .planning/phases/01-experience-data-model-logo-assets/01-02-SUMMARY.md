---
phase: 01-experience-data-model-logo-assets
plan: 02
subsystem: data-model
tags: [experience, roles, ordering, purity, probes, canonical-gate]

requires:
  - phase: 01-experience-data-model-logo-assets
    plan: 01
    provides: the non-empty `roles[]` contract, the six companies carrying seven roles, the derived span and duration helpers and the 35-probe suite

provides:
  - src/lib/experience/roles.ts — FlatExperienceRole and flattenExperienceRoles, the single oldest-to-newest order source (D-07)
  - the probe's EXPECTED_FLAT_ORDER with the exact seven-row sequence, the open final role, the adjacent ABDOU pair, the role.id tiebreak and the before/after serialisation purity check
  - the `order 7 oldest-first` summary line at 35 probes
  - .planning/phases/01-experience-data-model-logo-assets/01-GATE-EVIDENCE.md — the clean canonical chain, the pass line and the unmoved budget line

affects: [phase-03-horizontal-experiencia]

actuals:
  tokens: 5908
  tasks: 2
  commits: 2

plan_head_before: 53b0e06c435a32f5690950fb5ca5c98aac05b248
plan_head_after: d7733754a1aaa5d3a0c92f4ecdef85b3b5677ef2

tech-stack:
  added: []
  patterns:
    - "One order source with no comparator parameter: the helper fails D-07's failure mode by construction, because a consumer cannot pass a second order while still calling it"
    - "A tiebreak proven by a fixture rather than argued: a synthetic company whose two roles share a start date and whose ids are swapped in the input, so a helper that kept input order would fail by index"
    - "Purity as serialisation equality: JSON.stringify before and after the call, which catches a nested role write a shallow copy check would miss"

key-files:
  created:
    - src/lib/experience/roles.ts
    - .planning/phases/01-experience-data-model-logo-assets/01-GATE-EVIDENCE.md
  modified:
    - scripts/probe/phase-01-experience.ts

key-decisions:
  - "The comparator is fixed, not a parameter: a caller-supplied sort would let a consumer impose a second order while still calling the helper, which is exactly the disagreement D-07 forbids"
  - "`role.id` ascending breaks a same-start tie, proved with a synthetic company built from the real ABDOU row whose input order is [higher id, lower id]"
  - "The ABDOU adjacency indices are derived from EXPECTED_FLAT_ORDER (`findIndex` then `+ ADJACENT_DISTANCE`) rather than hardcoded as 2 and 3, so the assertion cannot drift from the expected list and carries no magic number"
  - "`src/components/` was untouched: Phase 3 owns the horizontal cards, and the vertical `timeline-entry.tsx` stays a company-per-row placeholder until then"

patterns-established:
  - "An independently written expected list, compared field by field with index, field, expected and measured in every message, so a reversed order names its first wrong row instead of printing two arrays"
  - "RED evidence captured in place when the test file and the implementation must typecheck together: `tsc -p tsconfig.probe.json` prints TS2307 for the missing module before the helper exists"

requirements-completed: [V2-DATA-01, V2-DATA-02, V2-DATA-03]

coverage:
  - id: D1
    description: "One pure `flattenExperienceRoles` returns the seven roles oldest to newest — Industrial Service, IFSP, ABDOU intern, ABDOU full-stack, Vello, 8 Figure, CI&T — with `role.id` as the tiebreak, an open final role and an unmutated input (D-07)"
    requirement: V2-DATA-01
    verification:
      - kind: integration
        ref: "npm run probe#phase-01-experience (EXPECTED_FLAT_ORDER per-field, open final role, adjacent ABDOU pair, swapped-id tiebreak fixture, before/after JSON.stringify), plus the reversed-comparator mutant observed RED as `EXPERIENCE-FAIL flatten order[0].company`"
        status: pass
    human_judgment: false
  - id: D2
    description: "The phase probe reports `order 7 oldest-first` on its deterministic summary line and the suite stays at 35 probes"
    requirement: V2-DATA-02
    verification:
      - kind: integration
        ref: "npm run probe#phase-01-experience companies 6 roles 7 abdou 2023-07-01..2025-09-01 months 27 logos 6 order 7 oldest-first"
        status: pass
    human_judgment: false
  - id: D3
    description: "The canonical six-command chain runs from a removed `.next` and exits 0 at 35 probes, with the motion budget line unmoved at 61378 / 61440 / 62; the record is on disk (D-08)"
    requirement: V2-DATA-03
    verification:
      - kind: integration
        ref: "rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe → GATE_EXIT=0; recorded in 01-GATE-EVIDENCE.md (`Exit status: 0`, `✓ all 35 probes passed`, `phase-03-budget total 61378 ceiling 61440 headroom 62`)"
        status: pass
    human_judgment: false

duration: ~7 min
completed: 2026-10-20
status: complete
---

# Phase 1 Plan 02: The Seven-Role Order and the Canonical Gate Summary

**One pure `flattenExperienceRoles` returns the seven roles oldest-first with `role.id` as the tiebreak, proven by an eleven-value order comparison, a swapped-id fixture and a serialisation purity check, and the phase closes on a clean 35-probe chain with the byte line unmoved**

## Performance

- **Duration:** ~7 min
- **Started:** 2026-10-20T03:44:56Z
- **Completed:** 2026-10-20T03:51:48Z
- **Tasks:** 2
- **Files modified:** 3 (1 created source, 1 extended probe, 1 evidence record)

## Accomplishments

- `src/lib/experience/roles.ts` exports `FlatExperienceRole` and a pure `flattenExperienceRoles`: one `flatMap` over the six companies, one `sort` by ascending ISO `startDate` then ascending `role.id`, a `readonly` input and a new array out. It imports types only, reads no clock, consults no timezone, accepts no comparator and uses no `localeCompare`.
- The probe now states the order independently: `EXPECTED_FLAT_ORDER` carries the seven rows in the mandated sequence, every row is compared by company, title and start date with a message naming the index, field, expected value and measured value, and the clause additionally asserts the open CI&T role (`endDate: null`) and the two adjacent ABDOU rows.
- The tiebreak is measured, not assumed: a synthetic company built from the real ABDOU row carries two roles on the same `2023-07-01` start with ids `104` and `3` in that input order, and the flattened result puts `3` first.
- Purity is a before/after `JSON.stringify` equality around the call, so a nested role write would be caught even though the helper returns a new array.
- The probe's deterministic line now ends `order 7 oldest-first`, the suite is still 35, and `01-GATE-EVIDENCE.md` records the six-command chain (`Exit status: 0`), the pass line and `phase-03-budget total 61378 ceiling 61440 headroom 62 (own files 8)` — byte-identical to plan 01-01's reading.

## Task Commits

1. **Task 1: The seven-role flattening helper and its order, tiebreak and purity evidence** — `1e64c92` (feat)
2. **Task 2: The canonical clean-chain gate and its evidence record** — `d773375` (docs)

**Plan metadata:** this commit (docs)

## The order, as measured

| # | Company | Role | Start |
|---|---------|------|-------|
| 0 | Industrial Service | Web Developer | 2023-02-01 |
| 1 | IFSP · Instituto Federal de São Paulo | Bolsista de Projeto de Ensino | 2023-04-01 |
| 2 | ABDOU \| Retail Design | Front-end Software Development Intern | 2023-07-01 |
| 3 | ABDOU \| Retail Design | Full-stack Software Engineer | 2024-09-01 |
| 4 | Vello Aceleradora de E-commerces | Full-stack Software Engineer | 2025-09-01 |
| 5 | 8 Figure Agency | AI Engineer | 2025-10-01 |
| 6 | CI&T | Senior AI Engineer | 2026-06-01 (`endDate: null`) |

## TDD Cycle

- **RED:** the probe's clauses were written first, so `npx tsc -p tsconfig.probe.json` printed `scripts/probe/phase-01-experience.ts(46,65): error TS2307: Cannot find module '@/lib/experience/roles'` before the helper existed.
- **GREEN:** with the helper in place the probe compiled clean and `npm run probe` printed `✓ all 35 probes passed`.
- **Mutant check:** the comparator was temporarily reversed and the suite printed `EXPERIENCE-FAIL flatten order[0].company: expected "Industrial Service", measured "CI&T"` and `✗ 1/35 probe(s) failed: experience`, then the file was restored byte-for-byte. The clause fails by index and field, as the plan's `<fails_when>` states.
- **REFACTOR:** none — no change was needed after GREEN.

## Files Created/Modified

- `src/lib/experience/roles.ts` — `FlatExperienceRole` and `flattenExperienceRoles`, the single oldest-to-newest order source (D-07)
- `scripts/probe/phase-01-experience.ts` — `EXPECTED_FLAT_ORDER`, `assertFlatOrder`, `assertFlatTiebreak`, the two named synthetic offsets and the extended summary line
- `.planning/phases/01-experience-data-model-logo-assets/01-GATE-EVIDENCE.md` — the six-command chain, `Exit status: 0`, the two pinned lines and the last 40 output lines

## Decisions Made

- The comparator is fixed rather than a parameter, so a consumer cannot impose a second order while still calling the helper (D-07).
- `role.id` ascending is the tiebreak, and the fixture that proves it is built from real data with the input order deliberately inverted.
- The ABDOU adjacency indices come from `EXPECTED_FLAT_ORDER.findIndex(...)` plus `ADJACENT_DISTANCE`, not from the literals `2` and `3`: same assertion, no magic number, and the check cannot drift from the expected list.
- `src/components/` stayed untouched; Phase 3 is the helper's first production consumer.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] RED could not be committed as its own `test(...)` commit**
- **Found during:** Task 1 (TDD RED)
- **Issue:** the task is `tdd="true"`, but `tsconfig.json` includes `**/*.ts`, so a committed probe importing a not-yet-existing module would fail the pre-commit hook's `npx tsc --noEmit` and put a tree in history that cannot typecheck.
- **Fix:** the RED was observed in place (`error TS2307: Cannot find module '@/lib/experience/roles'`) and recorded above, then the helper was written and the task landed as one `feat` commit. No source change was made to satisfy a count.
- **Files modified:** none beyond the task's own two files.
- **Verification:** RED output captured before the helper existed; GREEN and the reversed-comparator mutant captured after.
- **Committed in:** `1e64c92`

---

**Total deviations:** 1 auto-fixed (1 blocking).
**Impact on plan:** the TDD evidence exists in the SUMMARY instead of as a separate RED commit; the code, the assertions and the gate are exactly as planned.

## Issues Encountered

None. The canonical chain ran in its mandated order on the first attempt: `GATE_EXIT=0`, `✓ all 35 probes passed`, and the budget line unmoved at `61378 / 61440 / 62`.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Phase 3 can import `flattenExperienceRoles` and render seven cards without re-sorting; the probe's source gate already asserts zero `.sort(` in `experience.tsx` and `timeline.tsx`.
- `/gsd-verify-work 1` is the next gate: the rendered vertical entry remains the one `human_judgment: true` item carried from plan 01-01, because this plan changed no component.
- The suite is at 35 and the budget at 62 bytes of headroom; Phase 2 and 3 inherit both unchanged.

## Self-Check: PASSED

- `src/lib/experience/roles.ts` — FOUND
- `scripts/probe/phase-01-experience.ts` — FOUND
- `.planning/phases/01-experience-data-model-logo-assets/01-GATE-EVIDENCE.md` — FOUND
- `1e64c92` is an ancestor of HEAD — FOUND
- `d773375` is an ancestor of HEAD — FOUND
- `npm run probe` — `✓ all 35 probes passed`; `phase-03-budget total 61378 ceiling 61440 headroom 62 (own files 8)`
