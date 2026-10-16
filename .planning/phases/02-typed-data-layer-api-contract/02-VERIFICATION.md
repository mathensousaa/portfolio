---
phase: 02-typed-data-layer-api-contract
verified: 2026-10-16T22:18:18Z
status: human_needed
score: 12/13 must-haves verified
covered_files: [".env.example", ".gitignore", ".planning/phases/02-typed-data-layer-api-contract/02-01-PLAN.md", ".planning/phases/02-typed-data-layer-api-contract/02-01-SUMMARY.md", ".planning/phases/02-typed-data-layer-api-contract/02-02-PLAN.md", ".planning/phases/02-typed-data-layer-api-contract/02-02-SUMMARY.md", ".planning/phases/02-typed-data-layer-api-contract/02-03-PLAN.md", ".planning/phases/02-typed-data-layer-api-contract/02-03-SUMMARY.md", ".planning/phases/02-typed-data-layer-api-contract/02-04-PLAN.md", ".planning/phases/02-typed-data-layer-api-contract/02-04-SUMMARY.md", ".planning/phases/02-typed-data-layer-api-contract/02-05-PLAN.md", ".planning/phases/02-typed-data-layer-api-contract/02-05-SUMMARY.md", ".planning/phases/02-typed-data-layer-api-contract/02-06-PLAN.md", ".planning/phases/02-typed-data-layer-api-contract/02-06-SUMMARY.md", "package.json", "scripts/probe/phase-02-boundary.ts", "scripts/probe/phase-02-career.ts", "scripts/probe/phase-02-content.ts", "scripts/probe/phase-02-criteria.ts", "scripts/probe/phase-02-failure.ts", "scripts/probe/phase-02-presentation.ts", "scripts/probe/phase-02-tracer.ts", "scripts/probe/run.cjs", "src/app/[locale]/error.tsx", "src/config/environment.ts", "src/lib/api/accessors.ts", "src/lib/api/client.ts", "src/lib/i18n/localized.ts", "src/lib/mock/education.ts", "src/lib/mock/experiences.ts", "src/lib/mock/github-metrics.ts", "src/lib/mock/index.ts", "src/lib/mock/languages.ts", "src/lib/mock/profile.ts", "src/lib/mock/projects.ts", "src/lib/mock/skills.ts", "src/lib/mock/social-links.ts", "src/lib/mock/volunteering.ts", "src/lib/presentation/nav.ts", "src/lib/presentation/tiles.ts", "src/types/entities.ts", "src/types/index.ts", "src/types/localized.ts", "tsconfig.probe.json"]
covered_digest: "v3:sha256:288d0df7d8df26cc08562dc86b86754995a7aaf83ec9ea03d8683137659db2e3"
behavior_unverified: 1
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: 10/13
  gaps_closed:
    - "CR-01 — the live branch now rejects a malformed/partial 200 instead of resolving it: `isResumePayload` requires `profile` plus `Array.isArray` for all eight array keys via `RESUME_ARRAY_KEYS` (7fbdaf6). Reproduced: the failure probe FAILS when the profile-only guard is reintroduced."
    - "WR-01 — `mergeSkillsWithPresentation` now tests ownership with `Object.hasOwn`, so a prototype-named key throws instead of rendering at the origin (ff92b36). Reproduced: the presentation probe FAILS when the `=== undefined` test is reintroduced."
    - "WR-02 — the single live `fetch` now carries `AbortSignal.timeout(RESUME_TIMEOUT_MS)` (7fbdaf6). Independently measured: a hanging server rejects with a typed `DataLayerError` at 10009ms naming the URL and the bound."
    - "WR-03 — the probe harness is committed (`scripts/probe/run.cjs` + `npm run probe`), so the phase's durable evidence re-runs from the tree alone (8b31271). `npm run probe` reports all seven probes OK."
  gaps_remaining: []
  regressions: []
behavior_unverified_items:
  - truth: "A single page load issues exactly one aggregate data request; no client component fetches data on its own (SC4)."
    test: "Render a Server Component page that awaits `getProfile()`, `getResume()`, `getExperiences()`, `getSkills()` and `getProjects()`, and count the outbound requests to the API base URL in one page load."
    expected: "Exactly one request to `NEXT_PUBLIC_API_URL + /api/v1/resume`; zero requests from any client component."
    why_human: "`React.cache` only deduplicates inside a React request context, and no in-process harness can enter one (measured previously: three sequential `getResume()` calls produced three resolutions outside a context). The 'no client component fetches' half is verified by grep, but the 'exactly one request' invariant is not exercised by any test — it is argued structurally (one `fetch(` site, one `cache(`-wrapped request, four `await getResume()` projections). The scratch page that would have made it a rendered fact was deleted in cc65e87 (D-18)."
human_verification:
  - test: "SC4's single-request invariant — render a page that awaits all five accessors and count outbound requests to the API base URL."
    expected: "Exactly one `/api/v1/resume` request per page load; zero client-side fetches."
    why_human: "`React.cache` dedup needs a React request context no in-process harness can enter; the invariant is argued structurally, not measured (see `behavior_unverified_items`)."
  - test: "SC2's rendered failure state in situ — start `next dev` with `NEXT_PUBLIC_USE_MOCK=false` and no backend, then load a route that renders the data layer."
    expected: "The locale segment's boundary renders the message and a working reset control."
    why_human: "The boundary is currently unreachable from any shipped route (`page.tsx` does not import the data layer; `/scratch` was deleted in cc65e87). Criterion 2's rendered half is probe-only until Phases 4–6 wire the data layer to a route."
  - test: "The error boundary's rendered quality — open the boundary in a browser and assess heading/copy/focus/colour."
    expected: "A localised, headed, brand-consistent failure state with no white focus halo."
    why_human: "`02-UI-REVIEW.md` records no heading, an English-only `Try again`, a raw `error.message` dump, and a `focus:ring-offset-2` white halo (scored 15/24 on one component). Visual/copy quality is not probe-verifiable."
---

# Phase 2: Typed Data Layer & API Contract Verification Report

**Phase Goal:** Every section reads its content through typed accessors that serve CV-backed mock data today and the live `portfolio-api` tomorrow, behind a single `NEXT_PUBLIC_USE_MOCK` switch, resolved on the server.
**Verified:** 2026-10-16T22:18:18Z
**Status:** human_needed
**Re-verification:** Yes — after gap closure (commits `7fbdaf6`, `ff92b36`, `8b31271`)

## Goal Achievement

The four gaps the previous run opened are closed and independently reproduced. Both guards whose soundness the previous run falsified now hold under the exact inputs that defeated them — and this verification re-confirmed the probes *fail* when each defect is reintroduced into the compiled output, so the new assertions are load-bearing rather than passing on the happy path. The bounded live request (WR-02) was exercised here against a real hanging server, which the committed probes do not do. The mock half remains solid: contract, dataset, accessors, switch and layout separation all check out. The one truth that stays behaviour-unverified is SC4's request count, which no in-process harness can measure (`React.cache` needs a request context) and whose rendered surface (the scratch route) was deleted by design.

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Mock branch resolves real content through typed accessors — profile, 6 categories, 27 tiles, 4 projects, 6 roles (SC1) | ✓ VERIFIED | `npm run probe` → `tracer-ok`, `criteria-ok`, `content-ok` all pass. `phase-02-criteria.ts` asserts `profile.name === 'Matheus de Sousa'`, 6 categories, 27 nested skills, 6 experiences, 4 projects, 9 aggregate keys in backend order. The *rendered* half (scratch page) is a recorded observation only — the route was deleted in cc65e87 (D-18) |
| 2 | Flipping `NEXT_PUBLIC_USE_MOCK=false` sends the same accessors at the live base URL; a failure surfaces as a rendered error state, not a crash (SC2) | ✓ VERIFIED | `failure-ok` (real `fetch` against the runner's dead port → typed `DataLayerError` naming `http://127.0.0.1:9/api/v1/resume`, never resolving) + `boundary-ok` (`renderToStaticMarkup(ErrorBoundary)` emits `data-error-boundary`). Both re-run by this verification |
| 3 | The mock content matches the CV and the approved spec — 6 roles incl. the ABDOU sub-role, 27 tiles at the spec positions, 4 projects with the spec's variants (SC3) | ✓ VERIFIED | `content-ok` + `career-ok` pass; independently spot-checked: `profile`/`education`/`languages`/`volunteering` verbatim vs `career-ops/cv.md`; all 27 `TILE_PRESENTATION` entries equal the spec's `data.skillTiles.tiles` (0 mismatches, fills cream 14 / ink 8 / deep 5); `experiences[3]` = the `ABDOU \| Retail Design` sub-role; `projectCards` variants 0–3 |
| 4 | Exactly one aggregate request per page load; no client component fetches on its own (SC4) | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | Structure re-measured: 1 `fetch(` (`client.ts:96`), 1 `cache(` (`accessors.ts:17`), 1 `fetchResume` call site, 4 `await getResume()`, 0 `fetch(` under `src/components`/`src/app`. The request count is *not* measured — see Behavior-Unverified |
| 5 | No component file imports the fetch layer; replacing the client changes zero component/section files (SC5) | ✓ VERIFIED | `grep -rn 'lib/api/client\|fetch(' src/components src/app` → 0; `server-only` on `client.ts:1`; the client module is imported only by `accessors.ts` |
| 6 | The mock payload carries API fields only; tile layout is added by the UI layer (SC6) | ✓ VERIFIED | `criteria-ok` recursive purity walk finds no `fill`/`x`/`y`/`rotation` at any depth; `grep -rn 'fill\|rotation' src/lib/mock/` → 0; the merge adds exactly the four layout keys |
| 7 | The 12-entity contract is faithful, camelCase, nullable `\| null` never `?`, no `any` (DATA-01) | ✓ VERIFIED | `npx tsc --noEmit` exit 0; `grep '?:' src/types/` → 0; `grep ': any\|<any>\|as any' src/` → 0; `entities.ts` carries 29 `\| null`; the barrel re-exports 12 entities + `EmploymentType` + `Localized` as type-only |
| 8 | The live branch rejects rather than resolving with empty or partial data (D-17, CR-01) | ✓ VERIFIED | `isResumePayload` now requires `profile` (non-null object) + `Array.isArray` over all eight keys of `RESUME_ARRAY_KEYS`. Adversarial: patching the compiled guard back to profile-only makes `failure-ok` FAIL on the `{"profile":{}}` body — reproduced in this run |
| 9 | `mergeSkillsWithPresentation` throws a named error when a key has no entry (D-13, WR-01) | ✓ VERIFIED | `Object.hasOwn(TILE_PRESENTATION, key)` replaces the `=== undefined` test; `presentation-ok` asserts `toString`/`constructor`/`hasOwnProperty`/`valueOf` all throw. Adversarial: patching the compiled check back to `=== undefined` makes `presentation-ok` FAIL — reproduced in this run |
| 10 | A hung live endpoint rejects (bounded by a named timeout) rather than hanging the render (WR-02) | ✓ VERIFIED | `fetch(RESUME_URL, { signal: AbortSignal.timeout(RESUME_TIMEOUT_MS) })`, `RESUME_TIMEOUT_MS = 10_000`; a `TimeoutError` gets its own detail string. Independently measured this run against a real non-responding server: rejected at 10009ms with `DataLayerError` "the resume request did not answer within 10000ms (…)" |
| 11 | The switch is a single named constant; only the client module reads `process.env` (D-15) | ✓ VERIFIED | `grep -rn 'process.env' src/` → only `src/config/environment.ts:1,2,8,12`; `USE_MOCK`/`API_URL` read once at module scope; the client imports both |
| 12 | `.env.example` documents exactly the two public vars and is trackable (D-15) | ✓ VERIFIED | file names `NEXT_PUBLIC_USE_MOCK` and `NEXT_PUBLIC_API_URL` with the defaults the constants parse; `git check-ignore .env.example` → not ignored (exit 1); `git ls-files .env.example` lists it |
| 13 | The probe harness that carries the phase's durable evidence can be re-run from a clean clone, and the temporary verification route leaves nothing behind (WR-03, D-18) | ✓ VERIFIED | `scripts/probe/run.cjs` + `"probe"` script committed (8b31271); `npm run probe` compiles and runs all seven probes → "✓ all 7 probes passed". `src/app/[locale]/scratch/` absent; `grep -rn 'scratch' src/` → 0; `error.tsx` retained |

**Score:** 12/13 truths verified (1 present, behavior-unverified)

### Deferred Items

None. No later phase in the milestone roadmap (Phases 3–8) has a goal or success criterion covering the live-branch payload guard, the tile-merge key resolution, the request bound, or the probe runner — all are Phase 2's own deliverables. `LIVE-01` (v2) covers *connecting* to the real backend, not fixing the guard.

### Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| `src/types/entities.ts` | 12-entity contract | ✓ VERIFIED | substantive; consumed by mock + barrel; `tsc` green |
| `src/types/localized.ts` | `Localized<T>` | ✓ VERIFIED | imports `Locale` from `@/i18n/locales`, no redeclaration |
| `src/types/index.ts` | contract barrel | ✓ VERIFIED | type-only re-exports of 14 names; no value export |
| `src/config/environment.ts` | `USE_MOCK`/`API_URL` | ✓ VERIFIED | `USE_MOCK = … !== 'false'`; only env reader |
| `src/lib/api/client.ts` | single fetch surface | ✓ VERIFIED | exists, `server-only`, one bounded `fetch(`, typed error, nine-key guard now sound (Gap 1 closed) |
| `src/lib/api/accessors.ts` | 5 accessors | ✓ VERIFIED | one `cache(`-wrapped `getResume` + 4 projections |
| `src/lib/mock/*.ts` (9) | CV-backed dataset | ✓ VERIFIED | all 9 keys populated/explicitly empty; pure data |
| `src/lib/presentation/tiles.ts` | UI-only tile layer | ✓ VERIFIED | 27-entry map + merge; ownership throw now sound (Gap 2 closed) |
| `src/lib/presentation/nav.ts` | 4 bilingual nav items | ✓ VERIFIED | spec verbatim, `as const satisfies NavItem[]` |
| `src/lib/i18n/localized.ts` | `resolveLocalized` | ✓ VERIFIED | single lookup, no fallback |
| `src/app/[locale]/error.tsx` | locale error boundary | ✓ VERIFIED | `'use client'`, zero imports, marker present (quality flagged by UI review — see Human Verification) |
| `.env.example` | documented switch | ✓ VERIFIED | two vars, trackable |
| `tsconfig.probe.json` | probe compiler config | ✓ VERIFIED | compiles to `.next/gsd-probe`, exit 0; `lib` bumped to `ES2022` for `Object.hasOwn` |
| `scripts/probe/*.ts` (7) | executed probes | ✓ VERIFIED | all 7 modules compile; all 7 probes pass under `npm run probe` |
| `scripts/probe/run.cjs` | committed probe runner | ✓ VERIFIED | compiles + spawns one child per probe with the `@/` resolver hook; Node built-ins only; `npm run probe` green (WR-03) |
| `src/app/[locale]/scratch/page.tsx` | temp verification route | ✗ ABSENT (by design) | deleted in cc65e87 (D-18) — intended, not a gap |

### Key Link Verification

| From | To | Via | Status | Details |
| ---- | -- | --- | ------ | ------- |
| `accessors.ts` | `client.ts` | `getResume` is the single `fetchResume` call site | WIRED | 1 `fetchResume(` in accessors; 4 `await getResume()` projections |
| `client.ts` | `environment.ts` | `USE_MOCK`/`API_URL` read at module scope | WIRED | no inline `process.env` |
| `client.ts` | `server-only` | marker import | WIRED | `client.ts:1`; 0 references under `src/components`/`src/app` |
| `tiles.ts` | `entities.ts` | merge takes `Skill[]`, adds layout beside it | WIRED | layout never enters the API type |
| `localized.ts` | `types/localized.ts` | only consumer of `Localized<T>` | WIRED | single resolution path |
| `nav.ts` | `types/localized.ts` | each label is `Localized<string>` | WIRED | proven by `presentation-ok` |
| `error.tsx` | error state | typed error caught + rendered | WIRED (probe) | `boundary-ok` renders the marker; the class's name/message asserted by `failure-ok` |
| `types/index.ts` | `entities.ts` | barrel re-exports by name | WIRED | 12 entity names + `EmploymentType` + `Localized` |
| `.env.example` | `environment.ts` | documents the two parsed vars | WIRED | no third switch named |
| `run.cjs` | `scripts/probe/*.ts` | compiles + spawns each probe | WIRED | `npm run probe` → all 7 OK |
| `scratch/page.tsx` | `accessors.ts` | page imports accessors only | N/A (deleted) | was the mechanical form of SC5; the `error.tsx` + harness surface remains |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
| -------- | ------------- | ------ | ------------------ | ------ |
| `accessors.ts` (getProfile/getExperiences/getSkills/getProjects) | projections of `getResume()` | `client.fetchResume` → `mock.getMockResume()` (today) / HTTP GET (live) | Yes — resolved real values asserted by `criteria-ok`/`content-ok` | ✓ FLOWING |
| `client.fetchResume` (mock branch) | `ResumeResponse` | `src/lib/mock/index.ts` aggregate | Yes — 9 keys, backend order | ✓ FLOWING |
| `client.fetchResume` (live branch) | `payload` | `fetch(RESUME_URL, { signal })` | Guard now sound — a partial 200 rejects; a full nine-key 200 resolves; a hang times out | ✓ FLOWING |
| `mergeSkillsWithPresentation` | `TileViewModel[]` | `TILE_PRESENTATION` + `Skill[]` | Yes for the 27 shipped keys; non-owned keys throw | ✓ FLOWING |

### Behavioral Spot-Checks

All commands run by this verification on the shipped tree (commits `1bfa68f..HEAD`, working tree clean).

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| Type check | `npx tsc --noEmit` | exit 0 | ✓ PASS |
| Lint | `npm run lint` | "✔ No ESLint warnings or errors" | ✓ PASS |
| Production build | `npm run build` | exit 0; "✓ Generating static pages (8/8)" (scratch route absent) | ✓ PASS |
| Probe runner (all 7) | `npm run probe` | tracer-ok, career-ok, presentation-ok, content-ok, criteria-ok, failure-ok, boundary-ok; "✓ all 7 probes passed" | ✓ PASS |
| Structural grep — single fetch | `grep -rn 'fetch(' src/` | 1 hit (`client.ts:96`) | ✓ PASS |
| Structural grep — no client fetch | `grep -rn 'lib/api/client\|fetch(' src/components src/app` | 0 hits | ✓ PASS |
| Structural grep — env scoping | `grep -rn 'process.env' src/` | only `environment.ts` | ✓ PASS |
| Structural grep — no `?`/`any` | `grep -rn '?:' src/types/; grep -rn ': any' src/` | 0 hits each | ✓ PASS |
| Structural grep — layout out of data | `grep -rn 'fill\|rotation' src/lib/mock/` | 0 hits | ✓ PASS |
| Spec cross-check — 27 tiles | compiled `TILE_PRESENTATION` vs `docs/mockup-spec.json` | 27 keys, 27 spec tiles, 0 mismatches | ✓ PASS |
| Adversarial — CR-01 reintroduced | patched compiled `client.js` to profile-only guard → run `failure` probe | `FAILURE-FAIL … RESOLVED under NEXT_PUBLIC_USE_MOCK=false` | ✓ CATCHES DEFECT |
| Adversarial — WR-01 reintroduced | patched compiled `tiles.js` to `=== undefined` → run `presentation` probe | `PRESENTATION-FAIL … expected a throw for the prototype-member key "toString"` | ✓ CATCHES DEFECT |
| Adversarial — WR-02 (hang) | real non-responding server, `NEXT_PUBLIC_USE_MOCK=false` | `REJECTED name=DataLayerError ms=10009` naming the URL and the bound | ✓ PASS |

### Probe Execution

Run by this verification with the committed runner (`npm run probe`, which compiles with `tsc -p tsconfig.probe.json` first).

| Probe | Command | Result | Status |
| ----- | ------- | ------ | ------ |
| `scripts/probe/phase-02-tracer.ts` | `npm run probe` (label `tracer`) | `tracer-ok` | PASS |
| `scripts/probe/phase-02-career.ts` | `npm run probe` (label `career`) | `career-ok` | PASS |
| `scripts/probe/phase-02-presentation.ts` | `npm run probe` (label `presentation`) | `presentation-ok` | PASS |
| `scripts/probe/phase-02-content.ts` | `npm run probe` (label `content`) | `content-ok` | PASS |
| `scripts/probe/phase-02-criteria.ts` | `npm run probe` (label `criteria`) | `criteria-ok` | PASS |
| `scripts/probe/phase-02-failure.ts` | `npm run probe` (label `failure`, `NEXT_PUBLIC_USE_MOCK=false`, dead port) | `failure-ok` | PASS |
| `scripts/probe/phase-02-boundary.ts` | `npm run probe` (label `boundary`, no `react-server` condition) | `boundary-ok` | PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| ----------- | ----------- | ----------- | ------ | -------- |
| DATA-01 | 02-01, 02-06 | Typed contract for the entities (widened to 12 by D-02) | ✓ SATISFIED | `entities.ts` + `index.ts` barrel; `tsc` green; 0 `?:`/`any` |
| DATA-02 | 02-02, 02-04 | Mock data with real CV content (6 roles, 27 skills, 4 projects) | ✓ SATISFIED | `content-ok`/`career-ok`; spot-checked against `career-ops/cv.md` and `mockup-spec.json` |
| DATA-03 | 02-01, 02-05, 02-06 | API client honouring `NEXT_PUBLIC_USE_MOCK` | ✓ SATISFIED | switch + both branches ship; the failure half is proven and the live-branch payload guard is now sound (CR-01 closed) |
| DATA-04 | 02-01, 02-03, 02-05 | Server-first accessors consumed by Server Components | ✓ SATISFIED | 5 accessors, no `'use client'` in the data layer, exercised by probes |
| DATA-05 | 02-01, 02-05 | Components depend on contract types, not the fetch impl (DI) | ✓ SATISFIED | 0 `lib/api/client` refs under `src/components`/`src/app`; `layout.tsx` untouched |
| QUALITY-02 | 02-03, 02-05 | Single responsibility; sections compose and never fetch | ✓ SATISFIED | one concern per file; 0 `fetch(` in components/app |

No orphaned requirements: `REQUIREMENTS.md` maps DATA-01..05 and QUALITY-02 to Phase 2, and all six appear in the plans' `requirements` frontmatter.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| ---- | ---- | ------- | -------- | ------ |
| — | — | No `TBD`/`FIXME`/`XXX` debt markers in any phase-modified file | ℹ️ Info | Debt-marker gate satisfied |
| `src/app/[locale]/error.tsx` | 44 | Hardcoded English `Try again` label | ℹ️ Info | Declared stub, `WINDOWS.md` #4, scoped to Phase 7 (`I18N-01`) |
| `src/lib/mock/projects.ts` | 67-71 | Card 04 placeholder strings (`[NOME DO PROJETO]`) | ℹ️ Info | Deliberate declared stub (`metadata.stub: true`), D-10 |
| `scripts/probe/phase-02-boundary.ts` | 31 | `const reset = () => {}` | ℹ️ Info | Test double, not production code |
| `.planning/phases/02-typed-data-layer-api-contract/02-REVIEW-DISPOSITION.md` | 8-21 | CR-01..WR-03 still recorded `open` after their fixes landed | ℹ️ Info | The review ledger (managed by the review workflow) was not re-run after `7fbdaf6`/`ff92b36`/`8b31271`; the code fixes are real and verified, but the ledger is stale. Re-run the review gate to refresh it. |
| `.planning/phases/02-typed-data-layer-api-contract/02-0*-PLAN.md` | `<verify>` blocks | Inline `node -e` shim in the plans' verify expressions predates `scripts/probe/run.cjs` | ℹ️ Info | The plans' evidence commands are now redundant: `npm run probe` is the canonical runner (WR-03). The inline strings still execute but are stale documentation of *how* the evidence runs; they do not affect shipped code. |

### Human Verification Required

1. **SC4's single-request invariant** — render a page that awaits all five accessors and count outbound requests to the API base URL.
   *Expected:* exactly one `/api/v1/resume` request per page load; zero client-side fetches.
   *Why human:* `React.cache` dedup needs a React request context no in-process harness can enter; the invariant is argued structurally, not measured (see `behavior_unverified_items`).

2. **SC2's rendered failure state in situ** — start `next dev` with `NEXT_PUBLIC_USE_MOCK=false` and no backend, then load a route that renders the data layer.
   *Expected:* the locale segment's boundary renders the message and a working reset control.
   *Why human:* the boundary is currently unreachable from any shipped route (`page.tsx` does not import the data layer; `/scratch` was deleted in cc65e87). Criterion 2's rendered half is probe-only until Phases 4–6 wire the data layer to a route.

3. **The error boundary's rendered quality** — open the boundary in a browser and assess heading/copy/focus/colour.
   *Expected:* a localised, headed, brand-consistent failure state with no white focus halo.
   *Why human:* `02-UI-REVIEW.md` records no heading, an English-only `Try again`, a raw `error.message` dump, and a `focus:ring-offset-2` white halo (scored 15/24 on one component). Visual/copy quality is not probe-verifiable.

### Gaps Summary

No gaps. All four gaps the previous run opened are closed and independently reproduced:

1. **CR-01 (closed)** — the live branch now rejects a malformed or partial 200: `isResumePayload` requires `profile` plus `Array.isArray` over all eight keys of `RESUME_ARRAY_KEYS` (complete against the nine-key `ResumeResponse`). Reintroducing the profile-only guard into the compiled module makes the failure probe FAIL, and the probe's positive case confirms the guard is not over-strict (a full nine-key aggregate still resolves).
2. **WR-01 (closed)** — `mergeSkillsWithPresentation` tests ownership with `Object.hasOwn`, so a prototype-named key throws. Reintroducing the `=== undefined` test makes the presentation probe FAIL.
3. **WR-02 (closed)** — the live `fetch` carries `AbortSignal.timeout(RESUME_TIMEOUT_MS)`; measured here against a real hanging server, the request rejects at 10009ms with the typed error and a distinct timeout detail.
4. **WR-03 (closed)** — `scripts/probe/run.cjs` + `npm run probe` are committed; all seven probes run from the tree with no hand-built shim. The `coincidental_reliance_items` entry the previous run raised (evidence depending on an uncommitted `@/` resolver) is therefore resolved.

One truth remains behaviour-unverified and is routed to human verification: SC4's "exactly one request" count, unmeasurable in-process because `React.cache` dedup requires a request context and the rendered surface was deleted by design.

---

_Verified: 2026-10-16T22:18:18Z_
_Verifier: the agent (gsd-verifier)_
