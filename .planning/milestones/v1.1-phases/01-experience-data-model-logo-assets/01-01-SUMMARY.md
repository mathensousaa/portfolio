---
phase: 01-experience-data-model-logo-assets
plan: 01
subsystem: data-model
tags: [experience, roles, typescript, intl, derived-dates, local-logos, probes]

requires:
  - phase: v1.0 Phase 2
    provides: the typed aggregate, the single cached getResume() and the six spec-authored experience rows
  - phase: v1.0 Phase 6
    provides: the vertical Experiência section, TimelineEntry, experience-constants and the phase-06 probes

provides:
  - ExperienceRole / ExperienceRoles (a non-empty role tuple) and Experience.roles / Experience.location
  - six companies carrying seven roles with the recorded employment types and six local /logos paths
  - src/lib/experience/dates.ts — derived span, inclusive-month duration and UTC-anchored localized formatting
  - docs/mockup-spec.json data.experiences.items[] mirrored to the payload by shape and bilingual value
  - scripts/probe/phase-01-experience.ts — the phase's data, derivation, logo, spec-parity and type evidence

affects: [phase-02-hero, phase-03-horizontal-experiencia, phase-04-glass-chrome]

actuals:
  tokens: 23180
  tasks: 2
  commits: 2

plan_head_before: 58a79f0bfadd71427ac6239697be34c18cddd7ff
plan_head_after: 55d52ee295a62dbb1bd37b59d1a2bfdad03a316b

tech-stack:
  added: []
  patterns:
    - "Non-empty tuple as the zero-role guard: `[ExperienceRole, ...ExperienceRole[]]` makes an empty company a compile error, with a `@ts-expect-error` probe gate that fails TS2578 if widened"
    - "Derived-not-stored time facts: the payload keeps ISO role dates only; span, period and duration are computed at render"
    - "UTC-anchored month formatting: `Date.UTC` from parsed parts plus `timeZone: 'UTC'`, gated in source because a local construct passes on a negative-offset host"

key-files:
  created:
    - src/lib/experience/dates.ts
    - scripts/probe/phase-01-experience.ts
  modified:
    - src/types/entities.ts
    - src/lib/mock/experiences.ts
    - docs/mockup-spec.json
    - src/components/experience/timeline-entry.tsx
    - src/components/experience/experience-constants.ts
    - scripts/probe/phase-02-career.ts
    - scripts/probe/phase-02-content.ts
    - scripts/probe/phase-06-timeline.ts
    - scripts/probe/phase-06-a11y.ts
    - scripts/probe/run.cjs

key-decisions:
  - "The recorded employment types are preserved, not reclassified: Vello stays `contract` and Industrial Service `freelance`; only ABDOU's new intern row takes `intern`, the union's existing member for the owner's export's `internship`"
  - "`roles[]` entries are stored earliest-first and the entry renders the last one as the primary line, so the array order carries the promotion without a second field"
  - "ABDOU's bullet list is the flattening of its two role tag lists, keeping `toTagBullets` the single construction site and every one of the six tags exactly once"
  - "The company period and duration are two conditional paragraphs, so CI&T's open company renders its period alone rather than a guessed duration"

patterns-established:
  - "A probe that pins a data model compares the runtime spec to the payload by shape **and** by bilingual value, so neither can drift in prose"
  - "A source gate pairs the behavioural pin it cannot replace (the UTC construction) with named positive and negative controls recorded in the probe's own comment"

requirements-completed: [V2-DATA-01, V2-DATA-02, V2-DATA-03]

coverage:
  - id: D1
    description: "The role contract: `Experience.roles` is a non-empty `ExperienceRoles` tuple with no singular `role`, `sub`, `period`, `meta` or company date pair, and a zero-role company fails the compile"
    requirement: V2-DATA-01
    verification:
      - kind: integration
        ref: "npm run probe#phase-01-experience (retired-key walk, six companies / seven roles) + npx tsc -p tsconfig.probe.json (the @ts-expect-error gate)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Six companies carry seven real roles with the recorded employment types and six local `/logos/*.jpg` paths that resolve on disk"
    requirement: V2-DATA-01
    verification:
      - kind: integration
        ref: "npm run probe#phase-01-experience (EXPECTED_EMPLOYMENT_TYPES by role id, EXPECTED_LOGOS + existsSync)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Company span, period and inclusive-month duration are derived from the role ISO dates and localized at render, with the month instant UTC-anchored"
    requirement: V2-DATA-02
    verification:
      - kind: integration
        ref: "npm run probe#phase-01-experience (span 27 months, 15/13/2/9 pins, both locales, Date.UTC source gate)"
        status: pass
    human_judgment: false
  - id: D4
    description: "The spec, the mock data and the accessor move together: `docs/mockup-spec.json` mirrors the payload by shape and bilingual value with one `await getResume()` on the page"
    requirement: V2-DATA-03
    verification:
      - kind: integration
        ref: "npm run probe#phase-01-experience (per-company/per-role/per-locale parity, single-fetch and zero-remotePatterns clauses)"
        status: pass
    human_judgment: false
  - id: D5
    description: "The existing vertical Experiência section still renders one entry per company with the earlier roles nested and the derived time lines"
    verification: []
    human_judgment: true
    rationale: "No DOM read was taken for the new period/duration/location lines: `next build` prerenders both locales and the phase-06 probes assert the source forms, but the rendered line set is Phase 3's to replace and a visual check is owed to `/gsd-verify-work`."

duration: ~50 min
completed: 2026-10-20
status: complete
---

# Phase 1 Plan 01: Experience Data Model & Logo Assets Summary

**`Experience.roles[]` as a non-empty tuple carrying seven real roles, with the company span and inclusive-month duration derived at render and six local logo paths**

## Performance

- **Duration:** ~50 min (start time approximate — the baseline clean-build chain ran first)
- **Started:** 2026-10-20T02:50:00Z
- **Completed:** 2026-10-20T03:39:47Z
- **Tasks:** 2
- **Files modified:** 12

## Accomplishments

- The entity moved from one role per company to a non-empty `roles[]`; `role`, `sub`, `period`, `meta` and the company date pair are gone, and `location` is the one retained company string.
- The six companies now carry the seven real roles with the recorded employment types (CI&T, 8 Figure and ABDOU's full-stack `full-time`, Vello `contract`, IFSP `apprenticeship`, Industrial Service `freelance`, ABDOU's intern row `intern`), and all six `companyLogoUrl` values resolve under `public/logos/`.
- `src/lib/experience/dates.ts` derives the span (earliest start, latest end or open), the inclusive month count (27 / 15 / 13 / 2 / 9 measured) and the localized `MMM YYYY – MMM YYYY` and duration strings, with the month instant built through `Date.UTC`.
- `docs/mockup-spec.json` `data.experiences.items` mirrors the payload by shape **and** bilingual value in the same commit, and `implementation.dataContract` names `ExperienceRole`.
- The suite grew from 34 to 35 green probes; the motion budget byte line did not move (`61378 / 61440 / 62`).

## Task Commits

1. **Task 1: End-to-end — the role-based contract, the seven roles and the matching spec** — `8e04c56` (feat)
2. **Task 2: Derived company span and duration, localized at render, plus the phase probe** — `55d52ee` (feat)

**Plan metadata:** this commit (docs)

## Files Created/Modified

- `src/types/entities.ts` — `ExperienceRole`, `ExperienceRoles` (non-empty tuple), `Experience.roles` / `location`; the retired fields removed
- `src/lib/mock/experiences.ts` — six companies, seven roles, six local logo paths, role-scoped tags, derived bullets
- `docs/mockup-spec.json` — `data.experiences.items[]` mirrored, `$comment` and `implementation.dataContract` updated
- `src/lib/experience/dates.ts` — `parseIsoMonth`, `inclusiveMonthCount`, `companySpan`, `companyDurationMonths`, `roleDurationMonths` and the six `format*` helpers
- `src/components/experience/timeline-entry.tsx` — reads `roles`, renders the latest role plus the derived company period/duration, nests the earlier roles with their own period/duration
- `src/components/experience/experience-constants.ts` — comment-only: `TIMELINE_NODE_COUNT` documented as six company rows carrying seven roles; values untouched
- `scripts/probe/phase-02-career.ts`, `phase-02-content.ts`, `phase-06-timeline.ts`, `phase-06-a11y.ts` — the four v1.0 pins amended to the new shape
- `scripts/probe/phase-01-experience.ts` — the phase's data, derivation, logo, spec-parity, source-gate and type evidence
- `scripts/probe/run.cjs` — the appended `experience` entry

## Decisions Made

- Kept every recorded employment type exactly as the data stated it; only ABDOU's intern row is a new value (`intern`, from the owner's LinkedIn export).
- Roles are stored earliest-first and the entry renders `roles[roles.length - 1]` as the primary line, so the promotion is carried by array order rather than a second `current` flag.
- The company duration renders as its own conditional paragraph, so CI&T's open company shows its period alone.
- `formatMonthYear` hands `Date.UTC(year, month - 1, day)` straight to `Intl.DateTimeFormat.format`, and the probe gates the source because the output pins cannot distinguish the two constructions on this UTC−3 host.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

- The first baseline probe run reported `header` RED because `.next` had just been deleted; `phase-07-header` reads the prerendered documents. Re-running the canonical chain in its mandated order (`build` before `probe`) printed `✓ all 34 probes passed`. No code was changed for it.
- Sequential mode commits on `main` (`workflow.use_worktrees: false`), so the pre-commit hook and the plan's per-task commits land on the configured branch rather than a per-agent one.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Ready for `01-02-PLAN.md`: the seven roles are ordered per company and no current consumer re-sorts, so the flattening helper has a single job and the probe already asserts zero `.sort(` in `experience.tsx` and `timeline.tsx`.
- Phase 3 can read one card per role from `roles[]` and derive both the card and rail time lines from `src/lib/experience/dates.ts`; the vertical entry is intentionally a placeholder until then.
- The rendered line set of the vertical section has no DOM read (recorded as `human_judgment: true` in the coverage block).

## Self-Check: PASSED

- `src/lib/experience/dates.ts` — FOUND
- `scripts/probe/phase-01-experience.ts` — FOUND
- `8e04c56` is an ancestor of HEAD — FOUND
- `55d52ee` is an ancestor of HEAD — FOUND
- `npm run probe` on a clean `.next` + `next build` — `✓ all 35 probes passed`
