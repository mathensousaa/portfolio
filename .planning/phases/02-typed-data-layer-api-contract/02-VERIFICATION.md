---
phase: 02-typed-data-layer-api-contract
verified: 2026-10-16T21:07:10Z
status: gaps_found
score: 10/13 must-haves verified
covered_files: [".env.example", ".gitignore", ".planning/phases/02-typed-data-layer-api-contract/02-01-PLAN.md", ".planning/phases/02-typed-data-layer-api-contract/02-01-SUMMARY.md", ".planning/phases/02-typed-data-layer-api-contract/02-02-PLAN.md", ".planning/phases/02-typed-data-layer-api-contract/02-02-SUMMARY.md", ".planning/phases/02-typed-data-layer-api-contract/02-03-PLAN.md", ".planning/phases/02-typed-data-layer-api-contract/02-03-SUMMARY.md", ".planning/phases/02-typed-data-layer-api-contract/02-04-PLAN.md", ".planning/phases/02-typed-data-layer-api-contract/02-04-SUMMARY.md", ".planning/phases/02-typed-data-layer-api-contract/02-05-PLAN.md", ".planning/phases/02-typed-data-layer-api-contract/02-05-SUMMARY.md", ".planning/phases/02-typed-data-layer-api-contract/02-06-PLAN.md", ".planning/phases/02-typed-data-layer-api-contract/02-06-SUMMARY.md", "scripts/probe/phase-02-boundary.ts", "scripts/probe/phase-02-career.ts", "scripts/probe/phase-02-content.ts", "scripts/probe/phase-02-criteria.ts", "scripts/probe/phase-02-failure.ts", "scripts/probe/phase-02-presentation.ts", "scripts/probe/phase-02-tracer.ts", "src/app/[locale]/error.tsx", "src/config/environment.ts", "src/lib/api/accessors.ts", "src/lib/api/client.ts", "src/lib/i18n/localized.ts", "src/lib/mock/education.ts", "src/lib/mock/experiences.ts", "src/lib/mock/github-metrics.ts", "src/lib/mock/index.ts", "src/lib/mock/languages.ts", "src/lib/mock/profile.ts", "src/lib/mock/projects.ts", "src/lib/mock/skills.ts", "src/lib/mock/social-links.ts", "src/lib/mock/volunteering.ts", "src/lib/presentation/nav.ts", "src/lib/presentation/tiles.ts", "src/types/entities.ts", "src/types/index.ts", "src/types/localized.ts", "tsconfig.probe.json"]
covered_digest: "v3:sha256:80ca5b59c6e4b4691ca6bacda22e20ff68db3481c73e7883ef65d40eb77b1d70"
behavior_unverified: 1
overrides_applied: 0
gaps:
  - truth: "The live branch rejects rather than resolving with empty or partial data — no failure mode can be mistaken for a successful empty response (D-17, DATA-03)."
    status: failed
    reason: "CR-01 reproduced against the compiled module. `isResumePayload` (src/lib/api/client.ts:32-40) is a type predicate declared over the whole nine-key `ResumeResponse` but validates a single property (`profile`). A 200 body of `{\"profile\":{}}` passes the guard and `fetchResume` returns it as a typed resume; the four projection accessors then return `undefined` under non-optional array types (measured: `getExperiences() -> undefined`, `getSkills() -> undefined`). Falsifies the 02-01 must-have truth clause ('never returns empty data — so no failure mode can be mistaken for a successful empty response'), the 02-01 prohibition ('must reject with a typed error rather than resolve with empty or partial data'), D-17's 'there is no `undefined`-in-data state', and closed high threat T-2-21. The failure probe only exercises the connection-refused shape (port 9), not a malformed 200."
    artifacts:
      - path: "src/lib/api/client.ts"
        issue: "lines 32-40: `isResumePayload` checks only `profile`; `return payload` (line 70) then casts the body to `ResumeResponse` without validating socialLinks/skills/experiences/projects/education/languages/volunteering/githubMetrics."
      - path: "src/lib/api/accessors.ts"
        issue: "lines 20-50: the four selectors destructure keys the guard never checked and return them under non-optional `Promise<T[]>` types."
    missing:
      - "Validate every key the selectors read (require `Array.isArray` for the eight array keys, `profile` separately) before treating a 200 body as a `ResumeResponse`, or fail the guard."
  - truth: "`mergeSkillsWithPresentation` throws a named error when a key has no entry — a tile can never silently lose its layout or render at the origin (D-13, DATA-04)."
    status: failed
    reason: "WR-01 reproduced against the compiled module. The lookup `TILE_PRESENTATION[key]` (src/lib/presentation/tiles.ts:137) falls through to `Object.prototype`, and the 'no entry' test is `=== undefined` (line 139), so a skill whose resolved key names a prototype member (`toString`, `constructor`, `hasOwnProperty`, `valueOf`) does not throw — `presentation` is a function and `fill`/`x`/`y`/`rotation` are all `undefined` (the tile renders at the origin, exactly the failure the throw exists to prevent). Falsifies the 02-03 must-have truth and closed high threat T-2-28. The shipped 27 mock keys are all safe, so the defect is latent until the live branch feeds backend-derived keys into Phase 5's pile."
    artifacts:
      - path: "src/lib/presentation/tiles.ts"
        issue: "lines 137-143: prototype-chain bracket access tested with `=== undefined`."
      - path: "scripts/probe/phase-02-presentation.ts"
        issue: "lines 95, 116: the probe's own `key in TILE_PRESENTATION` check shares the family (hardening only; the 27 spec keys are safe)."
    missing:
      - "Test ownership instead of `undefined` — `if (!Object.hasOwn(TILE_PRESENTATION, key)) throw …` — or key the table with `Object.create(null)` / a `Map`; mirror the change in the probe."
  - truth: "A failure of the live branch surfaces as a rendered error state, not a hang (SC2)."
    status: partial
    reason: "WR-02. The single `fetch` (src/lib/api/client.ts:58) passes no signal, so a connection-refused endpoint rejects promptly and the boundary renders (proven by `failure-ok` + `boundary-ok`), but an endpoint that accepts the TCP connection and never responds leaves the Server Component render pending — criterion 2's rendered state never occurs. Only the refused shape (port 9) is exercised."
    artifacts:
      - path: "src/lib/api/client.ts"
        issue: "line 58: `await fetch(RESUME_URL)` has no `AbortSignal`/timeout."
    missing:
      - "Bound the request with a named timeout constant so a hung API normalises into the same typed `DataLayerError` the boundary renders."
  - truth: "The probe harness that carries the phase's durable evidence can be re-run from a clean clone (T-2-35, evidence integrity)."
    status: partial
    reason: "WR-03. Every probe exports `run()` but nothing committed calls it: the `@/` resolver shim exists only inside an inline `node -e` string in the plans/SUMMARYs, `package.json` has no probe script, and `scripts/` holds only the seven `.ts` files. The probes ARE runnable (this verification reconstructed the shim and ran all six — see Behavioral Spot-Checks), but not from the tree alone."
    artifacts:
      - path: "scripts/probe/"
        issue: "no committed runner; the `module._resolveFilename` `@/` shim is unrecorded in the tree."
      - path: "package.json"
        issue: "no `probe` script."
    missing:
      - "Commit the `@/` resolver runner and wire it as an npm script so the probes run from a clean clone."
behavior_unverified_items:
  - truth: "A single page load issues exactly one aggregate data request; no client component fetches data on its own (SC4)."
    test: "Render a Server Component page that calls `getProfile()`, `getResume()`, `getExperiences()`, `getSkills()` and `getProjects()`, and count the outbound requests to the API base URL in one page load."
    expected: "Exactly one request to `NEXT_PUBLIC_API_URL + /api/v1/resume`; zero requests from any client component."
    why_human: "`React.cache` only deduplicates inside a React request context, and no in-process harness can enter one (the phase measured three sequential `getResume()` calls producing three resolutions outside a context). The 'no client component fetches' half is verified by grep, but the 'exactly one request' invariant is not exercised by any test — only argued structurally (one `fetch(` site, one `cache(`-wrapped request, four `await getResume()` projections). The scratch page that would have made it a rendered fact was deleted in cc65e87."
coincidental_reliance_items:
  - truth: "The mock branch resolves all content through the typed accessors (SC1)."
    reason: undeclared-precondition
    harden: "The durable evidence (the six probes) requires reconstructing an uncommitted `@/` resolver shim to execute (WR-03); commit the runner so the evidence does not depend on a precondition the phase's artifacts do not themselves carry."
---

# Phase 2: Typed Data Layer & API Contract Verification Report

**Phase Goal:** Every section reads its content through typed accessors that serve CV-backed mock data today and the live `portfolio-api` tomorrow, behind a single `NEXT_PUBLIC_USE_MOCK` switch, resolved on the server.
**Verified:** 2026-10-16T21:07:10Z
**Status:** gaps_found
**Re-verification:** No — initial verification

## Goal Achievement

The mock half of the goal is achieved and independently reproduced: the 12-entity contract compiles, the CV-backed dataset is complete and matches its sources, the five accessors resolve it server-side behind the single switch, and the layout stays out of the API payload. Two guards the phase ships and *claims* do not hold under input they explicitly cover — a malformed 200 resolves as a typed resume (CR-01), and a prototype-named merge key does not throw (WR-01). Both were reproduced against the compiled output in this verification.

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Mock branch resolves real content through typed accessors — profile, 6 categories, 27 tiles, 4 projects, 6 roles (SC1) | ✓ VERIFIED | `tracer-ok`, `criteria-ok`, `content-ok` re-run by this verification; `phase-02-content.ts` asserts 6 categories / 27 tiles / 4 projects / 6 roles through `getResume()`. The *rendered* half (scratch page) is a recorded observation only — the route was deleted in cc65e87 (D-18) |
| 2 | Flipping `NEXT_PUBLIC_USE_MOCK=false` sends the same accessors at the live base URL; a connection failure surfaces as a rendered error state, not a crash (SC2) | ✓ VERIFIED (connection half) | `failure-ok` (typed `DataLayerError` naming `http://127.0.0.1:9/api/v1/resume`, never resolving) + `boundary-ok` (rendered `data-error-boundary` markup), both re-run by this verification |
| 3 | The live branch rejects rather than resolving with empty or partial data — no failure mode mistaken for success (D-17) | ✗ FAILED | CR-01 reproduced: `{"profile":{}}` resolves; `getExperiences()/getSkills()` return `undefined`. See Gap 1 |
| 4 | Mock content matches the CV and the approved spec — 6 roles incl. the ABDOU sub-role, 27 tiles at the spec positions, 4 projects with the spec's variants (SC3) | ✓ VERIFIED | `content-ok` + `career-ok` re-run; independently spot-checked: `profile`/`education`/`languages`/`volunteering`/projects verbatim vs `career-ops/cv.md`; `TILE_PRESENTATION.typescript` = spec `tiles[0]`, `.AWS` = `tiles[15]`; 6 sub-role at index 3 = spec `items[3].sub` |
| 5 | Exactly one aggregate request per page load; no client component fetches on its own (SC4) | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | Structure verified (1 `fetch(`, 1 `cache(`, 4 `await getResume()`, 0 `fetch(` in components/app); the request count is *not* measured — see Behavior-Unverified |
| 6 | No component file imports the fetch layer; replacing the client changes zero component/section files (SC5) | ✓ VERIFIED | `grep -rn 'lib/api/client' src/components src/app` → 0; `grep -rn 'fetch(' src/components src/app` → 0; `server-only` on `client.ts:1`; `layout.tsx` byte-identical to HEAD |
| 7 | The mock payload carries API fields only; tile layout is added by the UI layer (SC6) | ✓ VERIFIED | `criteria-ok` purity walk (no `fill`/`x`/`y`/`rotation` at any depth); `grep -rn 'fill\|rotation' src/lib/mock/` → 0; merge adds exactly 4 keys |
| 8 | `mergeSkillsWithPresentation` throws a named error when a key has no entry (D-13) | ✗ FAILED | WR-01 reproduced: prototype-named keys (`toString`, `constructor`, …) do not throw. See Gap 2 |
| 9 | The 12-entity contract is faithful, camelCase, nullable `\| null` never `?`, no `any` (DATA-01) | ✓ VERIFIED | `tsc --noEmit` green; `grep '?:' src/types/` → 0; `grep ': any\|<any>\|as any' src/` → 0; 29 `\| null` in `entities.ts`; barrel re-exports all 14 names |
| 10 | The switch is a single named constant; only the client module reads `process.env` (D-15) | ✓ VERIFIED | `grep -rn 'process.env' src/` → only `src/config/environment.ts:1,2,8,12`; `USE_MOCK`/`API_URL` read once at module scope |
| 11 | `.env.example` documents exactly the two public vars and is trackable (D-15) | ✓ VERIFIED | file contents match `USE_MOCK`/`API_URL` defaults; `git check-ignore -q .env.example` → not ignored; `git ls-files .env.example` lists it |
| 12 | The temporary verification route leaves nothing behind (D-18) | ✓ VERIFIED | `src/app/[locale]/scratch/` absent; `grep -rn 'scratch' src/` → 0 hits; `error.tsx` retained |

**Score:** 10/13 truths verified (1 present, behavior-unverified; 2 failed)

### Deferred Items

None. No later phase in the milestone roadmap (`PHASE 3–8`) has a goal or success criterion covering the live-branch payload guard or the tile-merge key resolution — both are Phase 2's own deliverables. `LIVE-01` (v2) covers *connecting* to the real backend, not fixing the guard.

### Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| `src/types/entities.ts` | 12-entity contract | ✓ VERIFIED | substantive; consumed by mock + barrel; `tsc` green |
| `src/types/localized.ts` | `Localized<T>` | ✓ VERIFIED | imports `Locale` from `@/i18n/locales`, no redeclaration |
| `src/types/index.ts` | contract barrel | ✓ VERIFIED | type-only re-exports of 14 names; no value export |
| `src/config/environment.ts` | `USE_MOCK`/`API_URL` | ✓ VERIFIED | `USE_MOCK = … !== 'false'`; only env reader |
| `src/lib/api/client.ts` | single fetch surface | ⚠️ PRESENT, guard unsound | exists, `server-only`, one `fetch(`, typed error — but `isResumePayload` falsified (Gap 1) |
| `src/lib/api/accessors.ts` | 5 accessors | ✓ VERIFIED | one `cache(`-wrapped `getResume` + 4 projections |
| `src/lib/mock/*.ts` (9) | CV-backed dataset | ✓ VERIFIED | all 9 keys populated/explicitly empty; pure data |
| `src/lib/presentation/tiles.ts` | UI-only tile layer | ⚠️ PRESENT, merge guard unsound | 27-entry map + merge; throw falsified (Gap 2) |
| `src/lib/presentation/nav.ts` | 4 bilingual nav items | ✓ VERIFIED | spec verbatim, `as const satisfies NavItem[]` |
| `src/lib/i18n/localized.ts` | `resolveLocalized` | ✓ VERIFIED | single lookup, no fallback |
| `src/app/[locale]/error.tsx` | locale error boundary | ✓ VERIFIED | `'use client'`, zero imports, marker present |
| `.env.example` | documented switch | ✓ VERIFIED | two vars, trackable |
| `tsconfig.probe.json` | probe compiler config | ✓ VERIFIED | compiles to `.next/gsd-probe`, exit 0 |
| `scripts/probe/*.ts` (7) | executed probes | ✓ VERIFIED | all 7 modules compile; 6 probes pass (see below) |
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
| `error.tsx` | `DataLayerError` | typed error caught + rendered | WIRED (probe) | `boundary-ok` renders the marker; the class's name/message asserted by `failure-ok` |
| `types/index.ts` | `entities.ts` | barrel re-exports by name | WIRED | 13 entity names + `EmploymentType` |
| `.env.example` | `environment.ts` | documents the two parsed vars | WIRED | no third switch named |
| `scratch/page.tsx` | `accessors.ts` | page imports accessors only | N/A (deleted) | was the mechanical form of SC5; the `error.tsx` + harness surface remains |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
| -------- | ------------- | ------ | ------------------ | ------ |
| `accessors.ts` (getProfile/getExperiences/getSkills/getProjects) | projections of `getResume()` | `client.fetchResume` → `mock.getMockResume()` (today) / HTTP GET (live) | Yes — resolved real values asserted by `criteria-ok`/`content-ok` | ✓ FLOWING |
| `client.fetchResume` (mock branch) | `ResumeResponse` | `src/lib/mock/index.ts` aggregate | Yes — 9 keys, backend order | ✓ FLOWING |
| `client.fetchResume` (live branch) | `payload` | `fetch(RESUME_URL)` | Guard unsound — a partial 200 flows as `undefined` under array types | ✗ DISCONNECTED (CR-01) |
| `mergeSkillsWithPresentation` | `TileViewModel[]` | `TILE_PRESENTATION` + `Skill[]` | Yes for the 27 shipped keys | ✓ FLOWING |

### Behavioral Spot-Checks

All commands run by this verification on the shipped tree (commits `1bfa68f..HEAD`).

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| Type check | `rm -rf .next && npx tsc --noEmit` | exit 0 | ✓ PASS |
| Lint | `npm run lint` | "✔ No ESLint warnings or errors" | ✓ PASS |
| Production build | `npm run build` | exit 0; "✓ Generating static pages (8/8)" (scratch route absent) | ✓ PASS |
| Probe compile | `npx tsc -p tsconfig.probe.json` | exit 0; 7 probe modules emitted | ✓ PASS |
| tracer probe | `node --conditions=react-server <shim> phase-02-tracer` | `tracer-ok` | ✓ PASS |
| presentation probe | `node --conditions=react-server <shim> phase-02-presentation` | `presentation-ok` | ✓ PASS |
| content probe | `node --conditions=react-server <shim> phase-02-content` | `content-ok` | ✓ PASS |
| criteria probe | `node --conditions=react-server <shim> phase-02-criteria` | `criteria-ok` | ✓ PASS |
| failure probe | `NEXT_PUBLIC_USE_MOCK=false NEXT_PUBLIC_API_URL=http://127.0.0.1:9 node --conditions=react-server <shim> phase-02-failure` | `failure-ok` | ✓ PASS |
| boundary probe | `node <shim> phase-02-boundary` | `boundary-ok` | ✓ PASS |
| Structural grep — single fetch | `grep -rn 'fetch(' src/` | 1 hit (`client.ts:58`) | ✓ PASS |
| Structural grep — no client fetch | `grep -rn 'lib/api/client\|fetch(' src/components src/app` | 0 hits | ✓ PASS |
| Structural grep — env scoping | `grep -rn 'process.env' src/` | only `environment.ts` | ✓ PASS |
| Structural grep — no `?`/`any` | `grep -rn '?:' src/types/; grep -rn ': any' src/` | 0 hits each | ✓ PASS |
| Structural grep — layout out of data | `grep -rn 'fill\|rotation' src/lib/mock/` | 0 hits | ✓ PASS |
| Structural grep — no react-query | `grep -rn 'react-query\|tanstack' package.json src/` | 0 hits | ✓ PASS |
| Adversarial — CR-01 | stubbed `fetch` → `{ok:true, status:200, json:()=>({profile:{}})}` | `getResume()` resolved with keys `['profile']`; `getExperiences() -> undefined` | ✗ DEFECT CONFIRMED |
| Adversarial — WR-01 | `mergeSkillsWithPresentation([{name:'toString', icon:null}])` | NO THROW; `typeof presentation = function`, `fill=undefined` | ✗ DEFECT CONFIRMED |

### Probe Execution

| Probe | Command | Result | Status |
| ----- | ------- | ------ | ------ |
| `scripts/probe/phase-02-tracer.ts` | `node --conditions=react-server <shim>` | `tracer-ok` | PASS |
| `scripts/probe/phase-02-presentation.ts` | `node --conditions=react-server <shim>` | `presentation-ok` | PASS |
| `scripts/probe/phase-02-content.ts` | `node --conditions=react-server <shim>` | `content-ok` | PASS |
| `scripts/probe/phase-02-career.ts` | `node --conditions=react-server <shim>` | `career-ok` | PASS |
| `scripts/probe/phase-02-criteria.ts` | `node --conditions=react-server <shim>` | `criteria-ok` | PASS |
| `scripts/probe/phase-02-failure.ts` | `NEXT_PUBLIC_USE_MOCK=false NEXT_PUBLIC_API_URL=http://127.0.0.1:9 node --conditions=react-server <shim>` | `failure-ok` | PASS |
| `scripts/probe/phase-02-boundary.ts` | `node <shim>` (no condition) | `boundary-ok` | PASS |

`<shim>` = the `@/` → `.next/gsd-probe/src/` `module._resolveFilename` override, reconstructed by this verification (no committed runner exists — WR-03).

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| ----------- | ----------- | ----------- | ------ | -------- |
| DATA-01 | 02-01, 02-06 | Typed contract for the entities (widened to 12 by D-02) | ✓ SATISFIED | `entities.ts` + `index.ts` barrel; `tsc` green; 0 `?:`/`any` |
| DATA-02 | 02-02, 02-04 | Mock data with real CV content (6 roles, 27 skills, 4 projects) | ✓ SATISFIED | `content-ok`/`career-ok`; spot-checked against `career-ops/cv.md` and `mockup-spec.json` |
| DATA-03 | 02-01, 02-05, 02-06 | API client honouring `NEXT_PUBLIC_USE_MOCK` | ⚠️ PARTIAL | switch + both branches ship and the failure half is proven; the live-branch payload guard is unsound (CR-01) |
| DATA-04 | 02-01, 02-03, 02-05 | Server-first accessors consumed by Server Components | ✓ SATISFIED | 5 accessors, no `'use client'`, exercised by probes |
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

The mock half of the phase is solid and independently reproduced: the contract compiles, the dataset is complete and matches `cv.md`/`mockup-spec.json`, the accessors resolve it server-side behind the switch, and the layout stays out of the API payload. Two **failed** guards and two **partial** robustness gaps remain:

1. **CR-01 (failed)** — the live branch resolves a malformed 200 instead of rejecting; falsifies the phase's own protection against an "empty-data success" and D-17's no-undefined-in-data claim.
2. **WR-01 (failed)** — the tile merge does not throw for prototype-named keys; falsifies D-13's "fail loudly" guarantee (latent on the shipped data).
3. **WR-02 (partial)** — no request timeout on the live branch; a hung API never reaches the rendered failure state.
4. **WR-03 (partial)** — the probe harness has no committed runner; the phase's durable evidence cannot be re-run from a clean clone.

Plus one behavior-unverified truth (SC4's request count) routed to human verification.

---

_Verified: 2026-10-16T21:07:10Z_
_Verifier: the agent (gsd-verifier)_
