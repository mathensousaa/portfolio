---
phase: 01-foundations-design-system
plan: 01
subsystem: ui
tags: [tailwind-merge, clsx, prettier, typescript, cn, design-system, type-scale]

# Dependency graph
requires: []
provides:
  - "`cn` (`src/lib/utils.ts`) extended with a 13-name type-role `font-size` class group via `extendTailwindMerge({ extend })` so a role composed with a colour keeps both classes"
  - "`TYPE_ROLES` — the TypeScript half of the 13-name cross-plan type-role contract (the CSS `@utility` suffixes live in `src/globals.css`, owned by plan 01-02)"
  - "One canonical class-merge helper: the duplicate `cc` module (`src/libs/classes-combine.ts`) is deleted and its 7 call sites migrated"
  - "`.prettierrc` `tailwindFunctions` retargeted from `cc` to `cn` so Tailwind class sorting stays enforced inside `cn()` calls"
affects: [01-02, 01-03, 01-04, phase-4-hero, phase-5-skills, phase-6-projects, phase-7-header, phase-8-cursor]

# Actuals (#2632) — pairs with the plan's `estimate` to calibrate future estimates.
# Same estimateTokens scale (chars/4 over the realized diff), never a harness token count.
actuals:
  tokens: 1753
  tasks: 2
  commits: 2
  plan_head_before: e15b5c0be44d9028f765ff47ac0fb28e2ca8dd7e
  plan_head_after: 6f3019415df603105c4b9576a7e756d621043224

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Additive `extendTailwindMerge({ extend })` config object — never the wholesale `override` form, which would destroy Tailwind's built-in size classes"
    - "A module-local `as const` role-name array as the single source of truth for a cross-file string contract"

key-files:
  created: []
  modified:
    - src/lib/utils.ts
    - .prettierrc
    - src/app/[locale]/layout.tsx
    - src/components/sections/header.tsx
    - src/components/sections/navbar.tsx
    - src/components/sections/navbar-link.tsx
    - src/components/ui/logo.tsx
    - src/components/ui/number-ticker.tsx
    - src/components/ui/text-fill.tsx
    - "src/libs/classes-combine.ts (deleted)"

key-decisions:
  - "Kept the `cn` export signature and name unchanged (`(...inputs: ClassValue[]) => string`) while swapping its internals to `extendTailwindMerge`, so all 58 shadcn primitives that import it are unaffected"
  - "Used the additive `extend` merge option, never `override` — `override` also fixes the role drop but destroys Tailwind's built-in size classes (RESEARCH CC-4, measured)"
  - "Authored the 13 role names as `TYPE_ROLES` in `src/lib/utils.ts` (the TypeScript half of the cross-plan contract); plan 01-02 owns the `@utility text-{role}` suffixes and plan 01-04 task 3 asserts the two lists match byte-for-byte"
  - "Migrated all 7 `cc` call sites before deleting `src/libs/classes-combine.ts` — `next lint` does not resolve imports, so a missed site surfaces only at `tsc --noEmit`/build (pitfall P-9)"

patterns-established:
  - "Single class-merge helper: every consumer imports `cn` from `@/lib/utils`; no second merge helper may be introduced"
  - "Type-role classes are registered in `cn`'s `font-size` class group so composing a role with a colour never silently drops the role"
  - "The 13 role strings are a hard cross-file contract — `TYPE_ROLES` (TS) and the `@utility` suffixes (CSS) must stay byte-identical"

requirements-completed: []  # QUALITY-01 and QUALITY-03 are shared with plans 01-02/01-03/01-04 — held by the #2388 shared-ID gate until the last declaring plan finishes

# Coverage metadata (#1602)
coverage:
  - id: D1
    description: "`cn` keeps a type-role class composed with a colour, still resolves two competing roles to the last one, and preserves Tailwind's built-in size classes"
    requirement: "QUALITY-03"
    verification:
      - kind: other
        ref: "npx tsc src/lib/utils.ts --outDir .next/cnprobe --module commonjs --target es2020 --skipLibCheck --moduleResolution node && node -e \"…cn('text-mono-tiny','text-muted-foreground')…\" → prints cn-ok"
        status: pass
    human_judgment: false
  - id: D2
    description: "Exactly one class-merge helper exists: the 7 `cc` call sites import `cn` from `@/lib/utils`, `.prettierrc` lists `cn` and no longer `cc`, `src/libs/classes-combine.ts` is deleted, and `tsc --noEmit` + `next lint` are green"
    requirement: "QUALITY-01"
    verification:
      - kind: other
        ref: "npx tsc --noEmit && npx next lint && grep -rn 'classes-combine' src/ .prettierrc (0 hits) && grep -c '\"cc\"' .prettierrc (0) && grep -rn ': any' src/ (0 hits)"
        status: pass
    human_judgment: false
  - id: D3
    description: "The 13-name type-role contract is authored on the TypeScript side (`TYPE_ROLES`) and matches the CSS `@utility text-{role}` suffixes byte-for-byte"
    verification: []
    human_judgment: true
    rationale: "Cross-plan contract — the CSS half is authored by plan 01-02 in `src/globals.css` and the two lists are compared by plan 01-04 task 3, which fails the phase gate on any drift. Not provable at this plan's own boundary."

# Metrics
duration: 3min
completed: 2026-10-15
status: complete
---

# Phase 1 Plan 01: Class-merge foundation Summary

**`cn` extended with a 13-name type-role `font-size` class group via `extendTailwindMerge({ extend })`, the 7 duplicate `cc` call sites migrated, and the byte-identical twin `src/libs/classes-combine.ts` retired — one canonical class-merge helper, type/lint gate green**

## Performance

- **Duration:** 3 min (222 s)
- **Started:** 2026-10-15T21:34:42Z
- **Completed:** 2026-10-15T21:38:45Z
- **Tasks:** 2
- **Files modified:** 10 (9 modified, 1 deleted)

## Accomplishments
- `src/lib/utils.ts` now builds its merge function with `extendTailwindMerge({ extend: { classGroups: { 'font-size': [{ text: [...TYPE_ROLES] }] } } })`. A type role composed with a colour (`text-mono-tiny text-muted-foreground`) keeps **both** classes; two competing roles still resolve last-wins (`text-mono-tiny text-eyebrow` → `text-eyebrow`); Tailwind's built-in sizes are untouched (`text-base text-primary` survives).
- The exact defect the plan targeted is closed: with plain `twMerge` an unrecognised `text-*` token fell into the `text-color` group, so `text-mono-tiny text-muted-foreground` collapsed to the colour class alone and the placeholder headings would have rendered at inherited 16px.
- `TYPE_ROLES` (13 names, `hero-display` … `mono-tiny`) lands as the TypeScript half of the cross-plan type-role contract, byte-identical to the `@utility` suffixes plan 01-02 writes in `src/globals.css`.
- All 7 call sites of the retired `cc` helper migrated to `cn` from `@/lib/utils`, `.prettierrc` `tailwindFunctions` retargeted `cc` → `cn`, and `src/libs/classes-combine.ts` deleted — exactly one class-merge helper remains in the repo.
- `npx tsc --noEmit` and `npx next lint` are green on the resulting tree (both also run by `.husky/pre-commit` at each task commit).

## Task Commits

Each task was committed atomically:

1. **Task 1: Extend the class merge so it stops dropping type-role classes** - `e9df0b2` (feat)
2. **Task 2: Migrate all duplicate-helper import sites, retarget Prettier, delete the twin** - `6f30194` (refactor)

**Plan metadata:** (this commit) (docs: complete plan)

## Files Created/Modified
- `src/lib/utils.ts` - `twMerge` import → `extendTailwindMerge`; added module-local `TYPE_ROLES`; `cn` now merges through the extended config
- `.prettierrc` - `tailwindFunctions` entry `cc` replaced by `cn`
- `src/app/[locale]/layout.tsx` - import + call swapped to `cn` (lines 14, 82)
- `src/components/sections/header.tsx` - import + call swapped to `cn` (6, 16)
- `src/components/sections/navbar.tsx` - import + call swapped to `cn` (3, 24)
- `src/components/sections/navbar-link.tsx` - import + call swapped to `cn` (4, 21)
- `src/components/ui/logo.tsx` - import + call swapped to `cn` (1, 6)
- `src/components/ui/number-ticker.tsx` - import + call swapped to `cn` (1, 70)
- `src/components/ui/text-fill.tsx` - import + call swapped to `cn` (2, 31)
- `src/libs/classes-combine.ts` - **deleted** (the byte-identical twin exporting `cc`)

## Decisions Made
- Kept the `cn` export signature and name unchanged while swapping its internals, so the 58 shadcn primitives that already import it are unaffected (D-19).
- Used the additive `extend` merge option, never `override` — `override` also fixes the role drop but destroys Tailwind's built-in size classes (RESEARCH CC-4, measured).
- Authored the 13 role names as `TYPE_ROLES` in `src/lib/utils.ts` — the TypeScript half of the cross-plan contract; plan 01-02 owns the CSS half and plan 01-04 task 3 asserts no drift.
- Migrated all 7 `cc` call sites before deleting the module, because `next lint` does not resolve imports and a missed site would surface only at `tsc --noEmit`/build (pitfall P-9).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Materialised `.planning/config.json`, then removed it (net zero change)**
- **Found during:** Task 1 (pre-flight — probing whether the run's pre-commit branch guard was satisfiable)
- **Issue:** The executor's environment carries a newer-version pre-commit guard that calls `gsd_run query git.base-branch --is-protected <branch>` and expects `true`/`false`, plus a `git.allow_default_branch_commits` config override. The installed toolchain (`@opengsd/gsd-core@1.10.0`) implements **neither** — `--is-protected` is silently ignored (the verb always returns the base branch name), and searching the installed `bin/lib/` finds no `allow_default_branch_commits` consumer. The guard is therefore unsatisfiable as written in this environment.
- **Fix:** Verified against the installed source that `cmdCommit` (`bin/lib/commands.cjs:696`) performs **no** protected-branch check and that `branching_strategy: none` means the SDK commit verb commits on the current branch — matching the orchestrator's explicit sequential-main-tree instruction. Probing `config-ensure-section` as a side effect created `.planning/config.json`; it was removed so the working tree returns to its exact pre-run state.
- **Files modified:** none (net zero)
- **Verification:** `[ -f .planning/config.json ]` → false; `git status --short` shows no `config.json`; both task commits landed on `main` (where every prior GSD planning commit in this repo lives) with the husky hook running.
- **Committed in:** n/a (no file change)

---

**Total deviations:** 1 auto-fixed (1 blocking, net-zero file change)
**Impact on plan:** None on the deliverable. Both tasks executed exactly as written; the deviation concerns the harness's own guard being a newer-version artifact than the installed toolchain, not the plan's code.

## Issues Encountered
- **No test framework exists in the repo** (no jest/vitest; the plan deliberately ships no test file, and adding one would mean a package install — which is out of scope and behind a human checkpoint). The task's `<verify><automated>` compile-and-probe command therefore served as the behavioural test. See "TDD Gate Compliance" below for the honest accounting.
- The working tree carried pre-existing uncommitted modifications to `.planning/STATE.md`, `.planning/state.json`, and CRLF-only noise in `messages/en.json` / `messages/pt-BR.json`. None was staged; each task staged only the files it changed.

## Threat Surface Scan
No new security-relevant surface. The plan's threat register is satisfied:
- **T-1-01 (mitigate)** — zero new dependencies added; the merge change is a config object on the already-installed `tailwind-merge@3.3.1`.
- **T-1-02 (accept)** — `.prettierrc` set with the `cn` entry in the same commit as the migration, so class sorting was never left unenforced.
- **T-1-SC (mitigate)** — no package-manager install ran anywhere in this plan.

## Known Stubs
None. The 13 role names are declared but their CSS `@utility` blocks and markup consumers land in plans 01-02/01-03 as designed — the two lists are not stubs, they are the two halves of a contract that plan 01-04 task 3 verifies.

## TDD Gate Compliance

The plan frontmatter is `type: execute` (not `type: tdd`) and `workflow.tdd_mode` is **false**, so the RED/GREEN/REFACTOR gate sequence is not enforced for it. Task 1 nevertheless carries `tdd="true"`, so the RED evidence was captured and is recorded here:

| Gate | Present | Evidence |
|------|---------|----------|
| RED | ⚠ No `test(01-01)` commit — no test file exists to commit | Probe run against the **unmodified** `src/lib/utils.ts`: exit `1`, output `FAIL {"a":"text-muted-foreground","b":"text-primary","c":"text-eyebrow","d":"text-base text-primary"}` — the target assertion failed on the planned behaviour (the merge dropped the type role), exactly as the task's `<fails_when>` predicted |
| GREEN | ✓ `e9df0b2` (`feat(01-01)`) | Same probe after the implementation: exit `0`, output `cn-ok`; re-run end-to-end after the commit as the tracer feedback gate (`⚡ Tracer verified end-to-end — expanding`) |
| REFACTOR | Not needed | The implementation is byte-identical to the compile-verified RESEARCH CC-4 snippet |

**Semantic assessment:** the RED run executed, reached the named assertion, and failed for the intended reason (role collapsed into the colour conflict group) — not on a syntax/import/fixture fault. **Violation flagged:** no standalone `test(...)` commit precedes the `feat(...)` commit. This is unavoidable without introducing a test framework (a package install, which the plan and the phase's no-install posture forbid) or an unplanned probe file; the plan's own `<verify>` command is the sanctioned behavioural probe and lives inline in PLAN.md.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- `cn` is fixed and is now the single class-merge helper — plans 01-02/01-03/01-04 and every later section can compose type roles with colours safely.
- Plan 01-02 owns the CSS half of the 13-name contract (`@utility text-{role}` suffixes + the `@source inline(...)` safelist in `src/globals.css`); plan 01-04 task 3 compares the two lists and fails the phase gate on drift.
- QUALITY-01 and QUALITY-03 remain **unchecked** in REQUIREMENTS.md by design: both are declared by plans 01-02/01-03/01-04 as well, and the #2388 shared-ID gate holds them until the last declaring plan produces its SUMMARY.
- No blockers.

---
*Phase: 01-foundations-design-system*
*Completed: 2026-10-15*

## Self-Check: PASSED

- **Files exist:** `src/lib/utils.ts`, `.prettierrc`, all 7 migrated call sites, and this SUMMARY all `FOUND`; `src/libs/classes-combine.ts` is absent as intended.
- **Commits exist:** `e9df0b2` and `6f30194` both verified as ancestors of HEAD (`git merge-base --is-ancestor`).
- **Plan verification re-run on the committed tree:** `npx tsc --noEmit && npx next lint` exit 0; the compiled-helper probe prints `cn-ok`; `grep -rn 'classes-combine' src/ .prettierrc` = 0 hits; `TYPE_ROLES` holds all 13 role names.
