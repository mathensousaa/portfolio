---
phase: 02-typed-data-layer-api-contract
plan: 01
subsystem: api
tags:
  [typescript, type-contract, server-only, rsc, react-cache, fetch, mock-data, probe-harness, next-intl]

# Dependency graph
requires:
  - phase: 01-foundations-design-system
    provides: the Next.js 15 / React 19 scaffold, next-intl routing with hasLocale + setRequestLocale, the `@/` path alias, the dark-only semantic token set, and the husky `tsc --noEmit` + `next lint` gate this plan's tree must survive on every commit
provides:
  - the complete contract in src/types/ — the 12 D-02 entities, camelCase on the wire and nullability mirroring the backend
  - Localized<T> = Record<Locale, T>, importing Locale from @/i18n/locales rather than redeclaring it
  - USE_MOCK (default true) and API_URL beside the existing GA_ID/BASE_URL — the only two process.env reads in the data layer
  - src/lib/api/client.ts — the single fetch surface, both halves of the NEXT_PUBLIC_USE_MOCK seam, DataLayerError, the /api/v1 path constants and the server-only guard
  - src/lib/api/accessors.ts — the cache-wrapped getResume request plus the getProfile projection
  - src/lib/mock/index.ts — getMockResume() answering the backend aggregate's nine keys with the real CV profile
  - the temporary /[locale]/scratch Server Component verification surface (deleted in plan 02-05)
  - tsconfig.probe.json + scripts/probe/phase-02-tracer.ts — the in-process probe harness every later probe in this phase reuses
affects: [02-02, 02-03, 02-04, 02-05, 02-06, phase-4-hero, phase-5-sobre, phase-6-projetos, phase-7-experiencia, phase-8-contato]

# Actuals (#2632) — pairs with the plan's `estimate` to calibrate future estimates.
# Realized-diff scale (chars/4 over the diff actually written), never a harness token count.
actuals:
  tokens: 3712
  tasks: 2
  commits: 2
  # Measured at SUMMARY-write time over the persisted ledger (#3968); the trailing
  # documentation commit is necessarily outside its own measurement.
  plan_head_before: 1bfa68f1867ea87c6edc742f8d14b0c5ba454f08
  plan_head_after: 5ddb1c15d3cdc58a4c5123ccd46859dc9f888b73

# Tech tracking
tech-stack:
  added: []
  patterns:
    - 'server-only marker as the enforcement mechanism for the client/server boundary: importing src/lib/api/client.ts from a Client Component fails the build, so Dependency Inversion is a build property rather than a convention'
    - 'one aggregate request: getResume is a single React cache()-wrapped call and every accessor is a zero-argument projection of its result, so no selector can fetch on its own'
    - 'string-to-boolean env parsing as a named constant (USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK !== ''false''), so a missing or malformed switch can never point the app at the network'
    - 'a paths-aware CommonJS probe program (tsconfig.probe.json) plus a module._resolveFilename shim for the @/ alias, which makes the data layer runnable in process with no browser and no Next.js server'
    - 'nullability as | null and never as an optional property, so a caller must handle absence explicitly'

key-files:
  created:
    - src/types/entities.ts
    - src/types/localized.ts
    - src/lib/api/client.ts
    - src/lib/api/accessors.ts
    - src/lib/mock/index.ts
    - src/app/[locale]/scratch/page.tsx
    - tsconfig.probe.json
    - scripts/probe/phase-02-tracer.ts
  modified:
    - src/config/environment.ts

key-decisions:
  - 'The tracer path ships first and the contract completes in the same plan: types are compile-time only, so the only way to learn the data layer is wrong is to push one real value through every layer it touches.'
  - 'Experience.employmentType is declared `string` in this plan and narrowed to the EmploymentType union by plan 02-02 — the backend column is a varchar, so `string` is the faithful reading of the column table and the narrowing stays in the plan that owns the spec wording.'
  - 'A minimal live-branch payload guard (isResumePayload) was added inside the plan''s delegated discretion (CONTEXT: "whether request/response shapes are validated at the boundary"), so a 200 carrying an unresolved body cannot resolve as typed data.'
  - 'The tracer probe imports @/lib/api/accessors and never @/lib/api/client, so it proves the same surface a section will use and does not weaken the criterion-5 story.'
  - 'The probe compile is ordered after npm run build in every verify command, because next build wipes .next/ and .next/gsd-probe lives inside it.'

patterns-established:
  - 'Contract-first data layer: sections will import accessors and contract types, never src/lib/api/client.ts'
  - 'Mock dataset answers the backend aggregate''s exact key order, so a widened interface and a widened literal always land in the same commit'
  - 'In-process probe harness: probe files are .ts (never .tsx) and compose anything React-shaped with createElement, so the probe tsconfig include pattern never needs a .tsx glob'

requirements-completed: [DATA-01, DATA-03, DATA-04, DATA-05]

# Coverage metadata (#1602) — one entry per shipped deliverable.
coverage:
  - id: D1
    description: 'src/types/entities.ts declares the full 12-entity D-02 contract, camelCase on the wire, every nullable backend column as `| null` and never `?`, `metadata` as `Record<string, unknown>`, `metricValue` as `unknown` — compile-time only, zero runtime cost'
    requirement: DATA-01
    verification:
      - kind: other
        ref: "command: npx tsc --noEmit && the 02-01 task-2 source assertions (grep -c 'export interface' == 12, grep -c '?\\:' == 0, grep -c '| null' >= 10, 'Record<string, unknown>' present, 'active' | 'past' present) — all exit 0"
        status: pass
    human_judgment: false
  - id: D2
    description: 'src/types/localized.ts declares Localized<T> as Record<Locale, T> and imports Locale from @/i18n/locales rather than redeclaring it, so a locale added to LOCALES cannot drift from the content types'
    requirement: DATA-01
    verification:
      - kind: other
        ref: "command: grep -c 'export type Localized' src/types/localized.ts == 1 && grep -c '@/i18n/locales' src/types/localized.ts == 1 && grep -rn ': any' src/types/ is empty"
        status: pass
    human_judgment: false
  - id: D3
    description: 'src/lib/mock/index.ts — getMockResume() answers the backend aggregate''s nine keys in the backend''s own order, with the real CV profile (name, title, subtitle, location, email, phone, CV summary, avatarUrl null) and no spec sentinel'
    verification:
      - kind: integration
        ref: 'scripts/probe/phase-02-tracer.ts#run — executed in process through the probe harness (node --conditions=react-server + the @/ shim); prints tracer-probe-ok'
        status: pass
      - kind: other
        ref: "command: for k in profile socialLinks skills experiences projects education languages volunteering githubMetrics; do grep -q $k src/lib/mock/index.ts; done && grep -rn 'TODO' src/lib/mock/ is empty"
        status: pass
    human_judgment: false
  - id: D4
    description: 'src/lib/api/client.ts is the single fetch surface: server-only imported exactly once, one fetch( call site inside a try/catch, the API_PATH_PREFIX/RESUME_PATH/RESUME_URL named constants, and a DataLayerError whose message names the requested URL'
    requirement: DATA-03
    verification:
      - kind: other
        ref: "command: grep -cE 'import .server-only' src/lib/api/client.ts == 1 && grep -c 'fetch(' == 1 && grep -rn 'lib/api/client' src/components src/app is empty"
        status: pass
    human_judgment: false
  - id: 'D4b — the live branch rejects rather than resolving with empty data (the mock/live seam''s failure half)'
    description: 'NEXT_PUBLIC_USE_MOCK=false must fail safely: a typed DataLayerError naming the URL, never a crash and never an empty-data success'
    requirement: DATA-03
    verification: []
    human_judgment: true
    rationale: "Only the branch's structure and its default are asserted here. The rejection itself is executed by plan 02-06's phase-02-failure probe against a dead port (http://127.0.0.1:9), which owns criterion 2's failure evidence; this plan deliberately does not stand up a backend to prove it (D-19)."
  - id: D5
    description: 'src/lib/api/accessors.ts — getResume is the one cache()-wrapped request and getProfile is a zero-argument projection of it, with no ''use client'', no process.env read and no direct fetch'
    requirement: DATA-04
    verification:
      - kind: integration
        ref: 'scripts/probe/phase-02-tracer.ts#run — getProfile() resolves the CV profile through the accessor path and asserts name, email and location by value'
        status: pass
      - kind: other
        ref: "command: grep -c 'fetchResume(' src/lib/api/accessors.ts == 1 && grep -c 'cache' >= 1 && grep -rn 'process.env' src/lib/api/accessors.ts src/lib/mock/index.ts is empty"
        status: pass
    human_judgment: false
  - id: D6
    description: 'Zero files under src/components/ or src/app/ reach the fetch layer — the mechanical form of success criterion 5 (Dependency Inversion)'
    requirement: DATA-05
    verification:
      - kind: other
        ref: "command: grep -rn 'lib/api/client' src/components src/app is empty && grep -cE 'import .server-only' src/lib/api/client.ts == 1"
        status: pass
    human_judgment: false
  - id: D7
    description: 'The retained probe harness — tsconfig.probe.json compiles the data-layer chain to CommonJS into .next/gsd-probe with a paths-aware project config, and scripts/probe/phase-02-tracer.ts asserts the one path end to end — survives deletion of the temporary route in plan 02-05'
    requirement: DATA-04
    verification:
      - kind: integration
        ref: "command: npx tsc -p tsconfig.probe.json && node --conditions=react-server -e '<shim>; require('./.next/gsd-probe/scripts/probe/phase-02-tracer.js').run()' — prints tracer-probe-ok"
        status: pass
    human_judgment: false
  - id: D8
    description: 'The scratch route renders the resolved CV profile at /en/scratch rather than a sentinel string'
    requirement: DATA-04
    verification:
      - kind: automated_ui
        ref: "command: npm run build, then the prerendered markup — grep -o 'Matheus de Sousa' .next/server/app/en/scratch.html and .next/server/app/pt-BR/scratch.html both match, together with data-accessor=\"getProfile\", 'AI Full-Stack Engineer', 'São Paulo, Brazil' and the CV email"
        status: pass
    human_judgment: true
    rationale: 'The plan carries the browser read of this route as a held-out `verification: backstop` truth, so the human judgment is not replaced here — the verifier abstains unless it can confirm it explicitly. The build-time prerendered markup above is additional evidence that appeared during execution and now makes the read cheaply checkable; see deferred-items.md item 1, which is why it is not promoted to the criterion''s primary evidence in this plan.'

# Metrics
duration: 5 min
completed: 2026-10-16
status: complete
---

# Phase 2 Plan 01: Typed Data Layer Tracer Summary

**One real CV profile travels `NEXT_PUBLIC_USE_MOCK` → the 12-entity contract → the mock aggregate → the `server-only` fetch client → a `cache()`-wrapped accessor → a rendered Server Component, asserted in process by a retained probe.**

## Performance

- **Duration:** 5 min
- **Started:** 2026-10-16T19:20:15Z
- **Completed:** 2026-10-16T19:25:07Z
- **Tasks:** 2
- **Files created/modified:** 9

**Estimate calibration (ADR-2629).** The plan estimated `tokens: 50000` for 2 tasks. The realized diff is 14,849 characters ≈ **3,712 tokens** on the same chars/4 scale — a ~13× over-estimate. The likely cause is that the estimate counted the *reading* required (five planning documents, two backend task docs and a 94 KB spec) rather than the *writing* the estimateTokens scale actually measures. Worth knowing before the remaining five plans in this phase are sized.

## Accomplishments

- The phase's architecture is proven on its first commit: the tracer path is a real value, not a scaffold, and every later plan in this phase fills it rather than replacing it.
- The contract is complete and faithful — exactly 12 exported interfaces, the backend aggregate's nine keys in the backend's own order, **28 nullable columns declared `| null`, zero optional properties anywhere**, `metadata` as `Record<string, unknown>` and `metricValue` as `unknown`. Verified mechanically with the TypeScript compiler API, not by reading the file.
- Both halves of the `NEXT_PUBLIC_USE_MOCK` seam ship in one small module: the mock branch resolves the aggregate and is the default; the live branch issues exactly one HTTP GET and normalises `!res.ok`, a network rejection and an unresolved body into one typed `DataLayerError` that names the requested URL.
- The client/server boundary is a *build* property, not a convention: `server-only` is imported exactly once and zero files under `src/components/` or `src/app/` reference the module.
- The probe harness runs the data layer in process with no browser and no server — `npx tsc -p tsconfig.probe.json` compiles the chain to `.next/gsd-probe` and a `module._resolveFilename` shim resolves the `@/` alias at run time. Every later plan in this phase reuses it.
- The scratch route was built and then read back out of the build: `next build` prerendered `/[locale]/scratch` and the emitted HTML carries the resolved CV name, title, location and email.

## Task Commits

Each task was committed atomically:

1. **Task 1: One profile value end-to-end — switch, contract, mock, server-only client, accessor, scratch route, probe** — `06f98ba` (feat)
2. **Task 2: The full 12-entity contract, `Localized<T>`, and the aggregate's nine keys** — `5ddb1c1` (feat)

**Plan metadata:** this SUMMARY, `STATE.md`, `ROADMAP.md` and `REQUIREMENTS.md` commit together as the plan's documentation commit.

_Measured commit count for this plan's task range: `git rev-list --count 1bfa68f..5ddb1c1` = 2._

## Files Created/Modified

- `src/config/environment.ts` — **modified.** Added `USE_MOCK` (parsed as `process.env.NEXT_PUBLIC_USE_MOCK !== 'false'`, so the mock branch is what an unset variable selects) and `API_URL` (default `http://localhost:3001`). `GA_ID` and `BASE_URL` are byte-identical to what shipped; `BASE_URL` stays the site's own origin.
- `src/types/entities.ts` — **created.** The 12 D-02 entities plus the bilingual content fields: `Experience.period`/`meta`/`text` as `Localized<string>`, a nullable `sub` carrying `role`/`period`/`text`, `tags: string[]`, `node: 'active' | 'past'`, and `SkillCategory.label` beside its canonical `name`.
- `src/types/localized.ts` — **created.** `Localized<T> = Record<Locale, T>`, with `Locale` imported from `@/i18n/locales`.
- `src/lib/api/client.ts` — **created.** `import 'server-only'`, the `API_PATH_PREFIX`/`RESUME_PATH`/`RESUME_URL` constants, `DataLayerError`, `fetchResume()` with both branches.
- `src/lib/api/accessors.ts` — **created.** `getResume` wrapped in React's `cache`, and `getProfile` projected from it.
- `src/lib/mock/index.ts` — **created.** `getMockResume()` returning the backend aggregate's nine keys with the real CV profile.
- `src/app/[locale]/scratch/page.tsx` — **created.** The temporary Server Component verification surface (awaits `params`, validates with `hasLocale`, calls `setRequestLocale`, awaits `getProfile()`, renders the resolved values under `data-accessor="getProfile"`). Deleted in plan 02-05.
- `tsconfig.probe.json` — **created.** The probe program: CommonJS, `paths` mapping `@/*` to `./src/*`, `outDir` `.next/gsd-probe`, `resolveJsonModule` and `jsx: react-jsx` on, seeded from `scripts/probe/**/*.ts`.
- `scripts/probe/phase-02-tracer.ts` — **created.** The end-to-end assertion of the one path; every mismatch names the failing field.

## Decisions Made

- **Tracer first, contract completion in the same plan.** The thin path lands in task 1 and the other ten entities join the same file in task 2 — a fill, not a restructure — because the tracer needs `Profile` and `ResumeResponse` anyway.
- **`Experience.employmentType` is `string` here, not a union.** The backend column is a `varchar` with example values in a Notes column, not a closed enum; plan 02-02 owns the spec's own wording (`apprenticeship`, `freelance`) and narrows it. Keeping the narrow union out of this plan also keeps `EmploymentType` in exactly one plan's artifact list.
- **The mock's eight empty arrays land in the same commit as the widened `ResumeResponse`.** `getMockResume()` is typed `ResumeResponse`, so a one-key aggregate against a nine-key interface would not compile — and this way no task's `tsc` gate is left failing on an intermediate state.
- **The probe asserts the mock branch through the parsed `USE_MOCK` constant**, not by reading `process.env` itself, so the probe cannot observe a different branch decision than the client it is testing.
- **The probe compile is ordered after `npm run build`.** `next build` wipes `.next/`, and `.next/gsd-probe` lives inside it; running the compile first would be silently discarded by the build that follows.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] `../../career-ops/cv.md` does not resolve from the repo root**

- **Found during:** Task 1 (resolving the `<read_first>` list)
- **Issue:** The plan, the CONTEXT and the later phase-2 plans all reference the canonical CV source as `../../career-ops/cv.md`. From `Portfólio/portfolio-2`, `../../` is `Workspace/Pessoais/`, and there is no `career-ops` directory there, so the file does not exist at the stated path.
- **Fix:** Located the real file at `Pessoais/career-ops/cv.md` (three levels up) and read the Summary text from it verbatim into `src/lib/mock/index.ts`. No value was invented.
- **Files modified:** `src/lib/mock/index.ts` (the `summary` field only)
- **Verification:** The shipped `summary` is character-for-character the "Summary" section of the real `cv.md`.
- **Committed in:** `06f98ba` (Task 1 commit)
- **Owner for the fix:** plan 02-02 and every later plan that lists the path — recorded in `deferred-items.md` item 2.

**2. [Rule 2 - Missing Critical] Added a payload guard to the live branch**

- **Found during:** Task 1 (`src/lib/api/client.ts`)
- **Issue:** The plan's prohibition states the live branch must never be mistaken for a successful empty response. `res.ok` alone cannot enforce that: a 200 carrying an empty or unrelated body would have resolved as typed `ResumeResponse` data, and the accessors would have handed a page an absent `profile` — the "`undefined`-in-data state" D-17 forbids.
- **Fix:** Added `isResumePayload`, a narrow type guard that rejects anything without a `profile` object, and threw `DataLayerError` when it fails. `CONTEXT.md` delegates exactly this decision ("Whether request/response shapes are validated at the boundary — only if the validation earns its keep"), and the guard is hand-written so no package install is needed (D-20 stays intact).
- **Files modified:** `src/lib/api/client.ts`
- **Verification:** `grep -c 'fetch(' src/lib/api/client.ts` is still exactly 1; the mock branch is unaffected and the tracer probe still passes; plan 02-06's dead-port failure probe reaches its `DataLayerError` through the network-rejection path, which the guard does not touch.
- **Committed in:** `06f98ba` (Task 1 commit)

### Cosmetic corrections made before committing

Two Prettier-driven corrections were applied to files the task had just written (`tailwind-plugin` class order in the scratch page's `className`; a wrapped line in the tracer probe), and the mock module's header comment was reworded to drop the word "placeholder" so it cannot be confused with a sentinel value by a later plan's grep. Neither changes behaviour.

---

**Total deviations:** 2 auto-fixed (1 blocking, 1 missing critical) + 1 cosmetic pre-commit correction. **Impact:** both auto-fixes are correctness/blocking in nature, neither expands scope, and neither weakens a planned claim — the payload guard strictly *increases* the set of live-branch failures that reject, which is the direction the plan's own prohibition requires. No new dependency, no new file beyond the plan's own list.

## Issues Encountered

- **The plan's premise about prerendering is now false, and this plan disproved it by accident.** The plan states as *verified* that `/[locale]` is not prerendered by `next build`, so there is no built HTML to grep and criterion 1's rendered half must be a `backstop` truth. After this plan added `src/app/[locale]/scratch/page.tsx`, `next build` reports `● /[locale]/scratch` and writes `.next/server/app/en/scratch.html` and `.next/server/app/pt-BR/scratch.html` — both of which contain the resolved CV name, title, location and email plus the `data-accessor="getProfile"` marker. `/[locale]` itself still emits no `.html`. This is **not** acted on here: the plan deliberately declares that truth as a `backstop` and states that no claim may overstate its evidence, and rewriting another plan's evidence strategy is out of scope for this executor. It is recorded with the exact commands and the caveat (the files are wiped by the next build) in `deferred-items.md` item 1, for plans 02-05 and 02-06 to promote if they choose.
- **`npm run build` wipes `.next/gsd-probe`.** Not a defect — the verify commands already order the build before the probe compile, and this was confirmed by running the chain in order twice.
- **Requirements stay Pending on purpose.** `DATA-01`, `DATA-03`, `DATA-04` and `DATA-05` are each declared by more than one plan in this phase (`DATA-01` by 02-01/02-06; `DATA-03` by 02-01/02-05/02-06; `DATA-04` by 02-01/02-03/02-05; `DATA-05` by 02-01/02-05). `requirements ready-ids` reports **0 of 4 ready**, so `REQUIREMENTS.md` correctly keeps all four Pending until the last declaring plan produces a SUMMARY (#2388). `requirements-completed` in this frontmatter records what *this plan* delivered; it is not a claim that the requirement is globally closed.

## User Setup Required

None — no external service configuration required. No package-manager install ran in this plan (D-20), so the package-legitimacy gate was never approached.

## Next Phase Readiness

Wave 2 can start:

- **02-02** fills the career mock (`profile.ts`, `social-links.ts`, `experiences.ts`, `projects.ts`) and adds the `EmploymentType` union. It should read `../../../career-ops/cv.md`, not `../../career-ops/cv.md` (see `deferred-items.md` item 2). The profile literal it moves out of `src/lib/mock/index.ts` carries the CV `summary` verbatim.
- **02-03** adds the presentation layer and the locale resolver; nothing in this plan blocks it.
- The probe harness (`tsconfig.probe.json` + the `@/` shim + `--conditions=react-server`) is proven and ready for the four probes the later plans add.
- **Open for 02-05/02-06:** whether to promote criterion 1's rendered half from a `backstop` truth to a deterministic built-output assertion now that the scratch route prerenders (see `deferred-items.md` item 1).

No blockers.

---
*Phase: 02-typed-data-layer-api-contract*
*Completed: 2026-10-16*

## Self-Check: PASSED

- All 9 created/modified production files exist on disk (`[ -f ]` verified): `src/types/entities.ts`, `src/types/localized.ts`, `src/lib/api/client.ts`, `src/lib/api/accessors.ts`, `src/lib/mock/index.ts`, `src/app/[locale]/scratch/page.tsx`, `tsconfig.probe.json`, `scripts/probe/phase-02-tracer.ts`, `src/config/environment.ts`.
- Both task commits exist and are ancestors of HEAD: `06f98ba` (task 1), `5ddb1c1` (task 2).
- Measured commit count over the persisted ledger: `git rev-list --count 1bfa68f..5ddb1c1` = **2**, matching `actuals.commits`.
- Plan-level verification re-run on the final tree: `npx tsc --noEmit` exit 0, `npm run lint` clean, `npm run build` exit 0 with `● /[locale]/scratch` prerendered, `npx tsc -p tsconfig.probe.json` exit 0, tracer probe prints `tracer-probe-ok`.
- Every task acceptance criterion re-checked after the last edit: 12 exported interfaces, zero `: any` under `src/types/`, zero optional properties, exactly one `server-only` import, exactly one `fetch(` call site.
- `git diff --quiet -- 'src/app/[locale]/layout.tsx'` clean (D-21) and `grep -c 'react-query' package.json` = 0 (D-20).
