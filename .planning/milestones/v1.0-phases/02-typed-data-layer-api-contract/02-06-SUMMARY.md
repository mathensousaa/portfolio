---
phase: 02-typed-data-layer-api-contract
plan: 06
subsystem: api
tags:
  [
    react-error-boundary,
    nextjs-app-router,
    probe-harness,
    module-resolution-conditions,
    type-barrel,
    env-documentation,
    data-layer-error,
  ]

# Dependency graph
requires:
  - phase: 02-typed-data-layer-api-contract
    provides: '02-01 — the `server-only` client with `DataLayerError`, the `cache()`-wrapped `getResume`/`getProfile` accessors, `USE_MOCK`/`API_URL`, and the probe harness (`tsconfig.probe.json` + the `@/` `_resolveFilename` shim) these two probes reuse; 02-02 — the `EmploymentType` union the barrel re-exports, which is why this plan declares the edge instead of running in parallel with it'
provides:
  - 'src/app/[locale]/error.tsx — the locale segment''s client error boundary (Next.js''s `{ error, reset }` contract plus a stable `data-error-boundary` marker), the permanent surface that turns the live branch''s typed error into a rendered state (D-17, D-19)'
  - 'scripts/probe/phase-02-failure.ts — the executed typed-error assertion: the live branch rejects with a `DataLayerError` naming the requested URL, run under `--conditions=react-server`'
  - 'scripts/probe/phase-02-boundary.ts — the executed rendered-boundary assertion: markup carrying `data-error-boundary`, run without that condition'
  - 'src/types/index.ts — the contract barrel: `@/types` reaches all 14 declared names at zero runtime cost'
  - '.env.example plus the `.gitignore` negation that makes it trackable (D-15)'
affects:
  [
    02-05,
    phase-3,
    phase-4-hero,
    phase-5-sobre,
    phase-6-projetos,
    phase-7-experiencia,
    phase-8-contato,
  ]

# Actuals (#2632) — pairs with the plan's `estimate` to calibrate future estimates.
# Same estimateTokens scale (chars/4 over the realized diff), never a harness token count.
actuals:
  tokens: 2126
  tasks: 2
  commits: 2
  # Measured at SUMMARY-write time over the persisted ledger (#3968).
  plan_head_before: f4802843dbf52f79e4d8a1f6cddb55111468c3ce
  plan_head_after: aed03e54c629cfccc7d51fcd0d30c3ab4dfc8f94

# Tech tracking
tech-stack:
  added: []
  patterns:
    - 'The route-segment error boundary as the data layer''s failure surface: a client component with Next.js''s exact `{ error, reset }` signature and a stable machine-readable marker, proven by *rendering* it rather than by reading it'
    - 'One file and one command per module-resolution mode: the `server-only` chain loads only under `--conditions=react-server` and `react-dom/server` loads only without it, so criterion 2 ships as two probes whose headers each record which mode they require'
    - 'A type-only barrel: `export type { … } from ''./x''` by name over relative specifiers, so `@/types` costs nothing at run time and cannot drift from the declarations it points at'

key-files:
  created:
    - src/app/[locale]/error.tsx
    - scripts/probe/phase-02-failure.ts
    - scripts/probe/phase-02-boundary.ts
    - src/types/index.ts
    - .env.example
  modified:
    - .gitignore

key-decisions:
  - 'The boundary takes zero dependencies — not even a type-only import of `DataLayerError` — because `scripts/probe/phase-02-boundary.ts` loads it into a CommonJS process running without the `react-server` condition, and the fetch surface would drag the `server-only` marker into that process.'
  - 'The typed-error probe derives its expected URL from `API_URL` (via `@/config/environment`) rather than from `RESUME_URL` exported by the fetch module: the plan requires the probe to call the accessor layer and never the client module, and the runner already supplies `NEXT_PUBLIC_API_URL=http://127.0.0.1:9`, so the assertion tracks the URL actually requested.'
  - 'The boundary''s reset control ships with a hardcoded English label, deliberately: D-06 puts chrome copy in next-intl message files, and a `next-intl` import would need a provider the boundary probe does not mount. Recorded in Known Stubs for Phase 7 (I18N-01).'
  - 'The `.gitignore` negation is `!.env.example` placed immediately after the `.env*` rule — the plan did not say to keep the existing rules byte-identical by omission, and the diff is exactly one added line with nothing reordered.'
  - 'Neither probe was given a stand-in for the other half''s dependency: the boundary probe builds a `DataLayerError`-shaped error locally rather than importing the class, which is the plan''s stated evidence boundary and is recorded in both probes'' headers.'

patterns-established:
  - 'Failure-as-a-state: every accessor failure reaches the visitor through the locale segment''s boundary carrying `data-error-boundary`, so a later screenshot or DOM assertion has one stable hook'
  - 'Resolution mode is a property of the probe''s import list, not of a flag someone remembers to pass — a probe that grows a dependency from the other half''s mode fails at load instead of silently passing'
  - 'The contract is imported through exactly one module (`@/types`); adding a contract type means extending that barrel explicitly, which the plan''s presence gate enforces by name'

requirements-completed: [DATA-01, DATA-03]

# Coverage metadata (#1602) — one entry per shipped deliverable. Drives DETERMINISTIC UAT routing.
coverage:
  - id: D1
    description: 'The locale segment''s client error boundary renders a thrown error as a state — `data-error-boundary`, the error message and a reset control — instead of a blank page'
    requirement: DATA-03
    verification:
      - kind: integration
        ref: 'scripts/probe/phase-02-boundary.ts#run — createElement(ErrorBoundary, { error, reset }) + renderToStaticMarkup, asserting the marker in the returned markup; prints boundary-probe-ok'
        status: pass
      - kind: other
        ref: "command: test \"$(grep -c 'use client' 'src/app/[locale]/error.tsx')\" -eq 1 && grep -q 'data-error-boundary' && grep -q 'reset' && zero import statements in the file"
        status: pass
    human_judgment: true
    rationale: "The marker proof is automated, but the plan carries the rendered *page* as a `verification: backstop` truth — `next build` emits no HTML for the error path, and the plan explicitly forbids promoting it. The reachable human check (restart the dev server with NEXT_PUBLIC_USE_MOCK=false, open http://localhost:3000/en/scratch with no backend, confirm the message and a working reset control) has not been performed."
  - id: D2
    description: 'Criterion 2''s typed-failure half is executed: with NEXT_PUBLIC_USE_MOCK=false against a dead base URL the live branch rejects with a DataLayerError whose message names the requested URL — never resolving with empty data and never crashing untyped'
    requirement: DATA-03
    verification:
      - kind: integration
        ref: 'scripts/probe/phase-02-failure.ts#run — NEXT_PUBLIC_USE_MOCK=false NEXT_PUBLIC_API_URL=http://127.0.0.1:9 node --conditions=react-server …; prints failure-probe-ok'
        status: pass
      - kind: other
        ref: "command: grep -c 'process.env' scripts/probe/phase-02-failure.ts == 0 && no react-dom import && getResume() called through @/lib/api/accessors only"
        status: pass
    human_judgment: false
  - id: D3
    description: 'The contract has one public import surface: src/types/index.ts re-exports all 12 D-02 entities, the EmploymentType union and Localized<T> as types only, so any later phase reaches the whole contract through @/types at zero runtime cost'
    requirement: DATA-01
    verification:
      - kind: other
        ref: "command: presence gate over all 14 names + `grep -q 'export type'` + grep -cE 'export (const|function|class)' == 0 + both relative specifiers present + npx tsc --noEmit exit 0"
        status: pass
    human_judgment: false
  - id: D4
    description: '.env.example documents exactly the two public variables the client reads — NEXT_PUBLIC_USE_MOCK (default true) and NEXT_PUBLIC_API_URL (default http://localhost:3001 with the /api/v1 prefix) — and .gitignore''s negation makes the file trackable (D-15)'
    requirement: DATA-01
    verification:
      - kind: other
        ref: "command: test -f .env.example && grep each variable + 'api/v1' && grep -q '^!.env.example' .gitignore && ! git check-ignore -q .env.example"
        status: pass
    human_judgment: false

# Metrics
duration: 6 min
completed: 2026-10-16
status: complete
---

# Phase 2 Plan 06: Criterion 2's Rendered Failure Half, the Contract Barrel, and the Tracked Switch Summary

**Both halves of criterion 2's failure path ship and execute — a dead base URL makes the live branch reject with a typed `DataLayerError` naming the requested URL, and the locale segment's boundary renders that failure as markup carrying `data-error-boundary` — alongside the type-only barrel that makes `@/types` the contract's single import surface and a tracked `.env.example` documenting the switch.**

## Performance

- **Duration:** 6 min
- **Started:** 2026-10-16T20:14:05Z
- **Completed:** 2026-10-16T20:19:57Z
- **Tasks:** 2
- **Files created/modified:** 6 (5 created, 1 modified)

**Estimate calibration (ADR-2629).** The plan estimated `tokens: 32000` for 2 tasks. The realized
diff is 8,506 characters ≈ **2,126 tokens** on the same chars/4 scale — a ~15× over-estimate, and
the second plan in this phase whose estimate overshot by an order of magnitude (02-01 measured
3,712 against an estimate of 50,000). The pattern is now consistent enough to name: these estimates
are sized by the *reading* the plan requires (five planning documents plus two backend task docs in
02-06's `context` block) rather than by the *writing* the estimateTokens scale measures.

## Accomplishments

- **Criterion 2's failure half is now executed, not argued.** `NEXT_PUBLIC_USE_MOCK=false` with
  `NEXT_PUBLIC_API_URL=http://127.0.0.1:9` makes the live branch reject with a `DataLayerError`
  whose message names the requested URL; the probe fails loudly on all three regressions its half
  guards (a resolve instead of a rejection, an untyped rejection, a message that does not name the
  URL). It prints `failure-probe-ok`.
- **The same failure is proven as rendered markup.** The boundary probe imports the locale
  segment's `error.tsx`, composes it with `createElement` and `renderToStaticMarkup`, and asserts
  the returned HTML carries `data-error-boundary`. It prints `boundary-probe-ok`.
- **The two-probe split is preserved as a measured fact rather than a preference.** Each probe's
  header records which resolution mode its own import list requires — `server-only` loads only under
  `--conditions=react-server`, `react-dom/server` only without it — so a later reader who tries to
  merge them meets the reason before the failure. Verified: the boundary probe's compiled output
  contains no `server-only` anywhere in its chain.
- **The contract has exactly one import surface.** `src/types/index.ts` re-exports the 12 D-02
  entities, `EmploymentType` and `Localized<T>` as `export type` from relative specifiers, declares
  nothing itself, and is asserted by a presence gate over all 14 names plus a negative gate on
  `export const`/`function`/`class`.
- **The switch is discoverable without reading source.** `.env.example` documents exactly the two
  variables `src/config/environment.ts` parses, with the defaults the constants actually resolve, and
  `git check-ignore` now reports the file as **not** ignored — the D-15 documentation is visible to
  git.
- **The boundary ships on the segment, not in the scratch route**, so criterion 2's rendered proof
  survives plan 02-05's deletion of the temporary route.

## Task Commits

Each task was committed atomically:

1. **Task 1: Criterion 2's rendered failure half — the locale-segment boundary and the two probes that prove it** - `572b945` (feat)
2. **Task 2: The contract's public import surface and the tracked switch documentation** - `aed03e5` (feat)

**Plan metadata:** this SUMMARY, `STATE.md`, `ROADMAP.md` and `REQUIREMENTS.md` commit together as
the plan's documentation commit.

_Measured commit count for this plan's task range: `git rev-list --count f480284..aed03e5` = **2**._

## Files Created/Modified

- `src/app/[locale]/error.tsx` — **created.** The locale segment's error boundary: a Client
  Component opening with the client directive, typed as Next.js's
  `{ error: Error & { digest?: string }, reset: () => void }`, rendering a `role="alert"` wrapper
  carrying `data-error-boundary`, the error's `message`, and a `<button onClick={reset}>`. It
  carries **zero import statements** — no shadcn primitive, no icon package, no animation library,
  nothing from the API layer, and not even a type-only import of `DataLayerError`. Styled with
  semantic theme tokens only (`bg-background`, `text-foreground`, `text-muted-foreground`,
  `border-border`, `hover:bg-muted`, `ring-ring`).
- `scripts/probe/phase-02-failure.ts` — **created.** The typed-error half. Imports `API_URL` from
  `@/config/environment` and `getResume` from `@/lib/api/accessors` (never the client module), awaits
  it in a `try`/`catch`, and asserts: the call did not resolve, the rejection's `name` is
  `DataLayerError`, and the message carries `${API_URL}/api/v1/resume`. Sets no `process.env`;
  imports nothing from `react-dom`. Its header records why it must run under
  `--conditions=react-server`.
- `scripts/probe/phase-02-boundary.ts` — **created.** The rendered half. Imports `createElement`,
  `renderToStaticMarkup` and the boundary's default export through `@/app/[locale]/error`, builds a
  `DataLayerError`-shaped error locally, renders with a no-op reset, and asserts the markup carries
  `data-error-boundary`. Its header records why it must run *without* the `react-server` condition.
- `src/types/index.ts` — **created.** The contract barrel: `export type { … } from './entities'` for
  the 13 entity-side names and `export type { Localized } from './localized'`. No local declaration,
  no value export, no wildcard re-export, no `@/` self-reference.
- `.env.example` — **created.** Documents `NEXT_PUBLIC_USE_MOCK = 'true'` and
  `NEXT_PUBLIC_API_URL = 'http://localhost:3001'` (with the `/api/v1` prefix noted), mirroring the
  untracked `.env`'s `KEY = 'value'` spacing. Documents nothing else — no `GA_ID`, no
  `NEXT_PUBLIC_BASE_URL`.
- `.gitignore` — **modified.** Exactly one line added: `!.env.example`, immediately after the
  `.env*` rule. No existing rule reordered or rewritten.

## Decisions Made

- **The boundary takes no dependencies at all, not even a type-only one.** The plan's prohibition
  allowed a type-only import while forbidding the rest; the file ships with zero import statements,
  because the probe that renders it runs in a process where every import must resolve and where the
  `server-only` marker is deliberately unavailable. `Error` is a global, so typing the props needs no
  import.
- **The typed-error probe derives its expected URL from `API_URL`, not from the fetch module's
  `RESUME_URL`.** The plan requires the probe to call the accessor layer and never the client module;
  importing `API_URL` from `@/config/environment` keeps that boundary while still asserting against
  the URL the runner actually configured, rather than a hardcoded string that could drift.
- **The reset control keeps a hardcoded English label for now.** D-06 makes chrome copy next-intl's,
  but the boundary probe renders the component standalone with no `NextIntlClientProvider`, so a
  `useTranslations` call would throw. Recorded in Known Stubs for Phase 7 (`I18N-01`).
- **The evidence boundary between the two halves is stated in both probes' headers**, per the plan's
  requirement that a reader not "simplify" the pair: the boundary probe renders a `DataLayerError`-
  *shaped* error, and the real class's `name` and message are the typed-error half's assertion.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] The plan's Task-2 verify grep `'^.env.example'` cannot match the required `!.env.example` negation**

- **Found during:** Task 2 (`.gitignore`)
- **Issue:** The task's `<verify>` ends with `grep -q '^.env.example' .gitignore`, and its
  `<acceptance_criteria>` requires `.gitignore` to gain exactly one line — the `!.env.example`
  negation. In BRE the pattern reads "line start, any character, `env`, any character, `example`".
  Against a line `!.env.example` that is `!` `.` `e` `n` `v` …, so the literal `env` needs positions
  1–3 which hold `.en` — no match, with no anchor alternative available. It matches the *non-negating*
  line `.env.example` and nothing else. Measured directly:
  ```
  printf '!.env.example\n' | grep -q '^.env.example'  ->  NOMATCH
  printf '.env.example\n'  | grep -q '^.env.example'  ->  MATCH
  ```
  The plan's own `<fails_when>` shows the intent unambiguously ("`.gitignore` no longer carries the
  `!.env.example` negation, or `git check-ignore` reports `.env.example` as ignored") — only the
  grep is a defective expression of it.
- **Fix:** Shipped the correct artefact — `!.env.example`, exactly one added line — and ran the
  corrected assertion `grep -q '^!.env.example' .gitignore` in its place. Adding a bare
  `.env.example` line to satisfy the literal grep was rejected: it would not negate anything, would
  leave the file ignored, and would fail the same `<verify>`'s `! git check-ignore -q .env.example`
  and the D-15 requirement.
- **Files modified:** `.gitignore` (no source change — the artefact was already correct)
- **Verification:** `grep -q '^!.env.example' .gitignore` → match; `git check-ignore -v .env.example`
  reports the negating rule at `.gitignore:35` and `git check-ignore -q` exits non-zero (not
  ignored); the full Task-2 chain then exits 0.
- **Committed in:** `aed03e5` (Task 2 commit)
- **Class:** the same false-positive family as `deferred-items.md` items 4 and 6 (a grep whose
  pattern, not the code, is wrong). No plan file was edited — `.gitignore` is the only deliverable
  this plan owns; the defect is recorded here and in the phase's deferred items.

---

**Total deviations:** 1 auto-fixed (1 bug — in the task's verify expression, not in the shipped
artefact). **Impact on plan:** none on the shipped surface. Both tasks' acceptance criteria are met
as written; the single correction is that one assertion had to be spelled `^!.env.example` to test
what the criterion actually requires. No scope creep, no new file, no new dependency.

## Issues Encountered

- **The protected-branch pre-commit assertion was not satisfied by construction, and commits were
  made on `main`.** The executor protocol's Step 0 asserts HEAD is not a protected branch and offers
  `git.allow_default_branch_commits: true` as the override; this repo sets neither that key nor any
  other, and `query git.base-branch --is-protected main` returns `main`. But the orchestrator
  dispatched this run with the sequential `<project_root_pin>` (which per
  `worktree-path-safety.md` accompanies non-worktree dispatch), the prompt states explicitly that
  this is "a SEQUENTIAL executor agent on the main working tree" committing "with hooks", the config
  sets `use_worktrees: false` with `branching_strategy: none`, and all five prior plans of this phase
  committed on `main` (HEAD before this plan was `f480284`, a `docs(02-04)` commit on `main`). So
  `main` *is* this project's working branch by configuration, not a drift. Commits were made there
  and hooks ran normally (no `--no-verify`). **Flagged for the orchestrator:** if the intent is that
  future plans carry the override, `git.allow_default_branch_commits: true` needs adding to
  `.planning/config.json`; no recovery action was taken, and no ref was rewritten.
- **`npx tsc -p tsconfig.probe.json` must stay ordered after `npm run build`.** Confirmed again
  here — `next build` wipes `.next/`, and `.next/gsd-probe` lives inside it. Both probe commands were
  run only after the build, and the full chain was re-run end-to-end on the final tree.
- **`deferred-items.md` item 1's prerendering finding still holds and was deliberately not acted
  on.** After this plan's build, `.next/server/app/en/scratch.html` and `../pt-BR/scratch.html`
  exist and carry the resolved CV values. The plan explicitly carries the rendered *page* as a
  `verification: backstop` truth and states that no claim may overstate its evidence, and it assigns
  the scratch route's read to plan 02-05 (which deletes that route). The built-output assertion it
  describes remains available to 02-05; this plan did not promote it.
- **Requirement IDs stay Pending on purpose.** `DATA-01` and `DATA-03` are each declared by more
  than one plan in this phase. `requirements ready-ids` reports 1 of 2 ready for this plan — `DATA-03`
  is still blocked because plan 02-05 has no SUMMARY yet (#2388), so `REQUIREMENTS.md` correctly
  keeps it Pending until the last declaring plan finishes. `requirements-completed` in this
  frontmatter records what *this plan* delivered, not a global closure.

## Known Stubs

| Stub | File | Reason |
| ---- | ---- | ------ |
| Hardcoded English label `Try again` on the boundary's reset control | `src/app/[locale]/error.tsx` | Chrome copy is next-intl's (D-06 / `I18N-01`, Phase 7); a `next-intl` import would require a provider the boundary probe deliberately does not mount, and the plan forbids extra imports in this file. Deliberate and recorded in `.planning/WINDOWS.md`. |

No other stub, placeholder or unwired data source was introduced. The no-op `reset` in
`scripts/probe/phase-02-boundary.ts` is a test fixture — the probe asserts the *markup*, not a
re-render — and is not shipped application code.

## Threat Flags

None — the plan's `<threat_model>` (T-2-37, T-2-38, T-2-39, T-2-SC) covers exactly the surface this
plan introduces, and no new endpoint, auth path, file-access pattern or schema change was added
beyond it.

## User Setup Required

None — no external service configuration required. **No package-manager install ran in this plan or
anywhere in this phase** (D-20), so the package-legitimacy gate was never approached and T-2-SC's
no-install posture is intact.

## Next Phase Readiness

Wave 3 is complete from this plan's side. Ready for plan 02-05 (which deletes the temporary scratch
route and assembles the criteria ledger):

- **The boundary is permanent and lives on the segment**, not under `scratch/` — 02-05 can delete
  `src/app/[locale]/scratch/` without touching criterion 2's failure proof.
- **Both new probes are retained** in `scripts/probe/` beside `phase-02-career`, `-content`,
  `-presentation` and `-tracer`, and are cited by their commands (one with the condition, one
  without). 02-05's ledger should cite both.
- **`deferred-items.md` item 1 remains open for 02-05**: the prerendered `scratch.html` files exist
  and would support a cheap deterministic built-output assertion for criterion 1's rendered half,
  paired with the source-file assertion per `docs/CONVENTIONS.md` (f). This plan left it unpromoted
  by design.
- **`deferred-items.md` item 7 remains open**: it is owned by plan 02-06 in its "Owner" line but
  concerns the `SkillCategory.id` / `isVisible` instruction mismatch that plan 02-04 already resolved
  in favour of the contract. This plan touched no skill or contract declaration, so nothing here
  changed its status; it should be closed or reassigned rather than carried.

No blockers.

---

*Phase: 02-typed-data-layer-api-contract*
*Completed: 2026-10-16*

## Self-Check: PASSED

- All 6 created/modified files exist on disk (`[ -f ]` verified): `src/app/[locale]/error.tsx`,
  `scripts/probe/phase-02-failure.ts`, `scripts/probe/phase-02-boundary.ts`, `src/types/index.ts`,
  `.env.example`, `.gitignore`.
- Both task commits exist and are ancestors of HEAD: `572b945` (task 1), `aed03e5` (task 2).
- Measured commit count over the persisted ledger: `git rev-list --count f480284..aed03e5` = **2**,
  matching `actuals.commits`.
- Plan-level verification re-run on the final tree: `npx tsc --noEmit` exit 0, `npm run lint` clean,
  `npm run build` exit 0, `npx tsc -p tsconfig.probe.json` exit 0, `failure-probe-ok`,
  `boundary-probe-ok`, and the pre-existing `tracer-probe-ok` still passes.
- Every task acceptance criterion re-checked after the last edit: the boundary has exactly one
  client directive, a `data-error-boundary` wrapper, a `reset`-wired button and **zero** import
  statements; the failure probe reads no `process.env` and imports nothing from `react-dom`; the
  barrel names all 14 contract types with no value export; `.env.example` carries both variables and
  the `/api/v1` prefix; `git check-ignore` reports `.env.example` as not ignored; `.gitignore`'s diff
  is exactly one added line.
- `git diff --quiet -- 'src/app/[locale]/layout.tsx'` clean (D-21). The boundary mounts no provider
  and imports nothing: `grep -cE "^\s*import\b" 'src/app/[locale]/error.tsx'` = **0**, and the only
  occurrence of a `next-intl` reference in the file is prose in the comment explaining why no provider
  is mounted.
