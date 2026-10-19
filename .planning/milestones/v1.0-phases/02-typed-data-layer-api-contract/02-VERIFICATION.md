---
phase: 02-typed-data-layer-api-contract
verified: 2026-10-17T11:56:10Z
status: human_needed
score: 14/15 must-haves verified
covered_files: [".env.example", ".gitignore", ".planning/phases/01-foundations-design-system/01-UI-SPEC.md", ".planning/phases/02-typed-data-layer-api-contract/02-01-PLAN.md", ".planning/phases/02-typed-data-layer-api-contract/02-01-SUMMARY.md", ".planning/phases/02-typed-data-layer-api-contract/02-02-PLAN.md", ".planning/phases/02-typed-data-layer-api-contract/02-02-SUMMARY.md", ".planning/phases/02-typed-data-layer-api-contract/02-03-PLAN.md", ".planning/phases/02-typed-data-layer-api-contract/02-03-SUMMARY.md", ".planning/phases/02-typed-data-layer-api-contract/02-04-PLAN.md", ".planning/phases/02-typed-data-layer-api-contract/02-04-SUMMARY.md", ".planning/phases/02-typed-data-layer-api-contract/02-05-PLAN.md", ".planning/phases/02-typed-data-layer-api-contract/02-05-SUMMARY.md", ".planning/phases/02-typed-data-layer-api-contract/02-06-PLAN.md", ".planning/phases/02-typed-data-layer-api-contract/02-06-SUMMARY.md", ".planning/phases/02-typed-data-layer-api-contract/02-07-PLAN.md", ".planning/phases/02-typed-data-layer-api-contract/02-07-SUMMARY.md", ".planning/phases/02-typed-data-layer-api-contract/02-REVIEW.md", ".planning/phases/02-typed-data-layer-api-contract/02-SECURITY.md", ".planning/phases/02-typed-data-layer-api-contract/02-UI-REVIEW.md", ".planning/phases/02-typed-data-layer-api-contract/02-VALIDATION.md", "package.json", "scripts/probe/phase-02-boundary.ts", "scripts/probe/phase-02-career.ts", "scripts/probe/phase-02-content.ts", "scripts/probe/phase-02-criteria.ts", "scripts/probe/phase-02-failure.ts", "scripts/probe/phase-02-presentation.ts", "scripts/probe/phase-02-tracer.ts", "scripts/probe/run.cjs", "src/app/[locale]/error.tsx", "src/config/environment.ts", "src/lib/api/accessors.ts", "src/lib/api/client.ts", "src/lib/i18n/localized.ts", "src/lib/mock/education.ts", "src/lib/mock/experiences.ts", "src/lib/mock/github-metrics.ts", "src/lib/mock/index.ts", "src/lib/mock/languages.ts", "src/lib/mock/profile.ts", "src/lib/mock/projects.ts", "src/lib/mock/skills.ts", "src/lib/mock/social-links.ts", "src/lib/mock/volunteering.ts", "src/lib/presentation/nav.ts", "src/lib/presentation/tiles.ts", "src/types/entities.ts", "src/types/index.ts", "src/types/localized.ts", "tsconfig.probe.json"]
covered_digest: "v3:sha256:fac1458bf1789156dce6ee0e98f8e1f4b58b8008ece322b4e49a1b48ddc3238c"
behavior_unverified: 1
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 12/13
  gaps_closed:
    - "SC4's single-request invariant — the previous run's one behavior-unverified truth is now MEASURED, not argued: /gsd-verify-work 02 (02-UAT.md test 1) rendered a page awaiting all five accessors against a stub API and observed exactly one GET /api/v1/resume per page load across three loads, with zero browser-originated requests to the API host."
    - "G-02-3's rendered code clauses (02-07, commits 880cb68 / 8d4e789 / d615d38) — the boundary is now a headed document (one `text-card-title-md` `<h1>`), the control carries the ring-offset width AND colour pair, the raw `error.message` render was removed and replaced by a presence-gated `error.digest`, and a plain `<a href=\"/\">` home affordance was added. All five are asserted on rendered markup by the extended `scripts/probe/phase-02-boundary.ts`, which 02-07 ran RED against the unfixed component first."
    - "Stale-report condition — this report supersedes the pre-02-07 02-VERIFICATION.md; the plan set is now 02-01..02-07 and tree state is HEAD 46c6a4d."
  gaps_remaining: []
  regressions: []
deferred:  # Items addressed in later phases — not actionable gaps
  - truth: "The error boundary's user-facing strings are localised (G-02-3 clause (b) 'localised')"
    addressed_in: "Phase 7"
    evidence: "REQUIREMENTS.md maps I18N-01 ('Every new string lives in messages/en.json and messages/pt-BR.json — no hardcoded copy') to Phase 7; .planning/WINDOWS.md entry #4 (kind: stub, status: open) owns the reset label; 02-UAT.md records clause (b) as deferred_not_in_scope with D-06 / I18N-01 as the citation. 02-07 added two further English source strings (the heading and the home link) of the same class, recorded in its Known Stubs."
  - truth: "The requested 'brand accent class' on the error surface (G-02-3 `missing:` item)"
    addressed_in: "Phase 1 contract (declined, not deferred)"
    evidence: "01-UI-SPEC.md:277-289 closes the `--tertiary` permit list at six uses, none of which is an error heading or an error control, and :288-289 bars `--tertiary` from hairlines, borders and any focus ring; the Phase-2 addendum (:525-526) restates that the error surface takes no accent and the brand signal is the home affordance. Applying an accent would violate the locked Phase-1 contract rather than implement it."
human_verification:
  - test: "Open the FIXED error boundary in a browser, focus the control, and confirm the focus band paints from the page's own background (no 2px #fff halo), the `<h1>` is present, the digest renders only for a server-thrown error, and the home link resolves."
    expected: "A headed failure document; a focus band painted in `--background` (band-vs-page ~1:1, not the measured 19.756:1 white); the `digest` present only when the prop is present; a working `<a href=\"/\">` home affordance."
    why_human: "Computed style and paint are not observable from static markup or source. The committed probe asserts the ring-offset class PAIR on the rendered `<button>` plus the `src/globals.css` theme entry the colour class resolves through — a differential fact, not a paint read — and the built-stylesheet check in 02-UI-REVIEW confirms the rule exists, but no gate can see the band. RECORDED AS NOT PERFORMED: the boundary is unreachable from any shipped route by design (D-18/D-19; Phases 4-6 wire the data layer), and 02-07 records the in-situ re-read as not performed. Do not read this as passed."
  - test: "Confirm and close G-02-3's wording: accept the two clauses the shipped surface deliberately does not satisfy."
    expected: "(a) the localised reset/heading/home strings are accepted as a Phase-7 deferral (`I18N-01` / `.planning/WINDOWS.md` #4 / D-06); (b) the requested 'brand accent class' is accepted as declined on the locked design contract (`01-UI-SPEC.md:277-289`, `:288-289`; addendum `:525-526`). Then restate G-02-3's truth string or re-run `/gsd-verify-work 02`."
    why_human: "G-02-3's recorded truth still reads 'localised, headed, brand-consistent' and 02-UAT.md still carries it as `status: failed` (the UAT file was deliberately not modified by 02-07). The code clauses are closed and gated, but the truth as WRITTEN cannot be satisfied without a human decision to amend it or a UAT re-run — both outside this report's write scope."
advisory: []
audit_acknowledged:
  milestone: v1.0
  at: 2026-10-19
  status: human_needed
---

# Phase 2: Typed Data Layer & API Contract Verification Report

**Phase Goal:** Every section reads its content through typed accessors that serve CV-backed mock data today and the live `portfolio-api` tomorrow, behind a single `NEXT_PUBLIC_USE_MOCK` switch, resolved on the server.
**Verified:** 2026-10-17T11:56:10Z
**Status:** human_needed
**Re-verification:** Yes — first report after gap-closure plan 02-07 (supersedes the pre-02-07 run at `human_needed 12/13`)

## Goal Achievement

The phase's contract, dataset, server-first data layer, switch and layout separation are all present, substantive and wired, and every automated gate is green on the shipped tree (`HEAD 46c6a4d`): `npx tsc --noEmit` exit 0, `npm run lint` clean, `npm run build` exit 0, and `npm run probe` → `tracer-ok, career-ok, presentation-ok, content-ok, criteria-ok, failure-ok, boundary-ok` → `✓ all 7 probes passed`. The one truth the previous run could not verify programmatically — SC4's "exactly one aggregate request per page load" — was subsequently MEASURED in situ by `/gsd-verify-work 02` (`02-UAT.md` test 1) and now verifies. UAT gap `G-02-3` (the error boundary's rendered quality) had its four code clauses closed by plan 02-07 on rendered-markup evidence and a committed probe; its two remaining clauses (localisation, brand accent) are recorded, deliberate decisions — a Phase-7 deferral and a locked-contract refusal — rather than defects. What is left is genuinely human: the fixed boundary has never been seen in a browser (it is unreachable from shipped routes by design), so the paint of the focus band and the rendered quality where users will meet it are unobserved, and G-02-3's UAT wording still needs a human decision.

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Mock branch resolves real content through typed accessors — profile, 6 categories, 27 tiles, 4 projects, 6 roles (SC1) | ✓ VERIFIED | `npm run probe` → `tracer-ok`, `career-ok`, `content-ok`, `criteria-ok`. `phase-02-criteria.ts` asserts `profile.name === 'Matheus de Sousa'`, 6 categories, 27 nested skills, 6 experiences, 4 projects, the nine aggregate keys in backend order. UAT test 1 additionally rendered the live values in situ (profile, 6 experiences, 6 categories, 4 projects, 2 education, 2 languages, 1 volunteering) |
| 2 | Flipping `NEXT_PUBLIC_USE_MOCK=false` sends the same accessors at the live base URL; a failure surfaces as a rendered error state, not a crash (SC2) | ✓ VERIFIED | `failure-ok` (real `fetch` against the runner's dead port → typed `DataLayerError` naming `http://127.0.0.1:9/api/v1/resume`, never resolving) + `boundary-ok` (`renderToStaticMarkup(ErrorBoundary)` emits `data-error-boundary`). UAT test 2 reproduced it in situ: HTTP 500 with the boundary rendered (`role="alert"`, message, working `Try again` that re-renders the segment) |
| 3 | The mock content matches the CV and the approved spec — 6 roles incl. the ABDOU sub-role, 27 tiles at the spec positions, 4 projects with the spec's variants (SC3) | ✓ VERIFIED | `content-ok` + `career-ok`; `phase-02-content.ts` asserts 27-tile set equality against `docs/mockup-spec.json`, per-category counts 5/3/7/4/4/4, slugs/order per tile, the CV education/languages/volunteering rows, `githubMetrics.length === 0`, the six companies and the index-3 sub-role, and the card-04 stub flag |
| 4 | Exactly one aggregate request per page load; no client component fetches on its own (SC4) | ✓ VERIFIED | MEASURED in situ by `02-UAT.md` test 1: a page awaiting all five accessors, against a stub API with a request log, produced exactly one `GET /api/v1/resume` per load across three loads, with ZERO browser-originated requests to the API host. Structure re-confirmed here: 1 `fetch(` (`client.ts:96`), 1 `cache(` (`accessors.ts:17`), 1 `fetchResume` call site, 4 `await getResume()`, 0 `fetch(` under `src/components`/`src/app` |
| 5 | No component file imports the fetch layer; replacing the client changes zero component/section files (SC5) | ✓ VERIFIED | `grep -rn 'lib/api/client\|fetch(' src/components src/app` → 0; `server-only` on `client.ts:1`; the client module is imported only by `accessors.ts` |
| 6 | The mock payload carries API fields only; tile layout is added by the UI layer (SC6) | ✓ VERIFIED | `criteria-ok` recursive purity walk finds no `fill`/`x`/`y`/`rotation` at any depth; `grep -rnE 'fill\|rotation' src/lib/mock/ src/types/` → 0; `TILE_PRESENTATION` holds all 27 layout entries and `mergeSkillsWithPresentation` adds exactly the four keys per view model |
| 7 | The 12-entity contract is faithful — camelCase, nullable `\| null` never `?`, no `any`, `EmploymentType`, `Localized<T>`, and a type-only barrel (DATA-01) | ✓ VERIFIED | `npx tsc --noEmit` exit 0; `entities.ts` has exactly 12 `export interface` + `EmploymentType`, 29 `| null`, 0 `?:`, `Record<string, unknown>` present; `grep ': any' src/types/` → 0; `index.ts` re-exports 14 names type-only with no value export |
| 8 | The live branch rejects rather than resolving with empty or partial data (D-17, CR-01) | ✓ VERIFIED | `isResumePayload` requires `profile` non-null object + `Array.isArray` over all eight `RESUME_ARRAY_KEYS`; `failure-ok` proves the rejection path (see residual WR-04 under Anti-Patterns for the one edge the sibling review still flags) |
| 9 | `mergeSkillsWithPresentation` throws a named error when a key has no entry, including prototype-named keys (D-13, WR-01) | ✓ VERIFIED | `Object.hasOwn` ownership test in `tiles.ts`; `presentation-ok` asserts 27 entries, the slug-wins and label-fallback cases, the fresh-array/unmutated-input properties, and that `toString`/`constructor`/`hasOwnProperty`/`valueOf` all throw |
| 10 | A hung live endpoint rejects within a named bound rather than hanging the render (WR-02) | ✓ VERIFIED | `fetch(RESUME_URL, { signal: AbortSignal.timeout(RESUME_TIMEOUT_MS) })` with `RESUME_TIMEOUT_MS = 10_000`; a `TimeoutError` gets its own detail string (`client.ts:114-119`); `failure-ok` exercises the rejection path |
| 11 | The switch is a single named constant; only the config module reads `process.env` (D-15) | ✓ VERIFIED | `grep -rn 'process.env' src/` → only `src/config/environment.ts:1,2,8,12`; `USE_MOCK = … !== 'false'` (`:8`), `API_URL` (`:12`); `grep -rn 'process.env' src/lib/api/accessors.ts src/lib/mock/` → 0 |
| 12 | `.env.example` documents exactly the two public vars and is trackable (D-15) | ✓ VERIFIED | file names `NEXT_PUBLIC_USE_MOCK` and `NEXT_PUBLIC_API_URL` with the defaults the constants parse and the `/api/v1` prefix note; `git check-ignore -q .env.example` → NOT ignored; `git ls-files .env.example` lists it |
| 13 | The probe harness that carries the phase's durable evidence re-runs from the tree, and the temporary verification route leaves nothing behind (WR-03, D-18) | ✓ VERIFIED | `scripts/probe/run.cjs` + the `"probe"` package script committed; `npm run probe` compiles and runs all seven probes → `✓ all 7 probes passed`; `src/app/[locale]/scratch/` absent; `grep -rn 'scratch' src/` → 0; `error.tsx` retained; `git diff --quiet HEAD -- 'src/app/[locale]/layout.tsx'` clean |
| 14 | G-02-3's rendered code clauses hold in the shipped boundary: headed document, token-driven focus offset, digest-only diagnostics, home affordance (02-07) | ✓ VERIFIED | `scripts/probe/phase-02-boundary.ts` renders the boundary twice and asserts `data-error-boundary`, exactly one `<h1>` carrying `text-card-title-md`, both `focus:ring-offset-2` and `ring-offset-background` on the button plus the `src/globals.css` `--color-background: var(--background)` entry, the presence-gated sentinel digest, the absent raw message/URL, and the `href="/"` anchor → `boundary-ok`. 02-07 ran the four new assertions RED against the unfixed component first (RED output recorded at `02-07-SUMMARY.md:147-156`) |
| 15 | A human opening the fixed boundary in a browser sees the heading, the page-coloured focus band (no white halo), the digest and the home link (the 02-07 backstop) | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | Present + wired (the class pair and the compiled stylesheet entry are asserted, `02-UI-REVIEW.md` Pillar 3 confirms `.ring-offset-background{--tw-ring-offset-color:var(--background)}` in the built CSS), but the rendered/painted read was NOT performed — the boundary is unreachable from shipped routes by design (D-18/D-19), and 02-07 records the in-situ re-read as not performed. See Human Verification |

**Score:** 14/15 truths verified (1 present, behavior-unverified)

### Deferred Items

| # | Item | Addressed In | Evidence |
|---|------|-------------|----------|
| 1 | The boundary's user-facing strings are localised (G-02-3 clause (b)) | Phase 7 | `REQUIREMENTS.md` maps `I18N-01` to Phase 7; `.planning/WINDOWS.md` #4 owns the reset label; `02-UAT.md` records clause (b) as `deferred_not_in_scope` (D-06 / `I18N-01`) |
| 2 | The requested "brand accent class" on the error surface | Phase 1 contract (declined) | `01-UI-SPEC.md:277-289` closes the `--tertiary` permit list; `:288-289` bars it from borders/focus rings; the Phase-2 addendum `:525-526` restates the error surface takes no accent |

### Advisory (New Scope, Unevidenced)

None. This re-verification raised no new-scope, unevidenced finding; the residual review warnings (WR-04/05/06) are recorded in `02-REVIEW.md` and are carried under Anti-Patterns as warnings, not as advisories.

### Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| `src/types/entities.ts` | 12-entity contract | ✓ VERIFIED | substantive; consumed by mock + barrel; `tsc` green; 12 interfaces + `EmploymentType` |
| `src/types/localized.ts` | `Localized<T>` | ✓ VERIFIED | imports `Locale` from `@/i18n/locales`, no redeclaration |
| `src/types/index.ts` | contract barrel | ✓ VERIFIED | type-only re-exports of 14 names; no value export |
| `src/config/environment.ts` | `USE_MOCK`/`API_URL` | ✓ VERIFIED | `USE_MOCK = … !== 'false'`; only env reader in `src/` |
| `src/lib/api/client.ts` | single fetch surface | ✓ VERIFIED | `server-only` (line 1), one bounded `fetch(` (line 96), typed `DataLayerError`, nine-key payload guard |
| `src/lib/api/accessors.ts` | 5 accessors | ✓ VERIFIED | one `cache(`-wrapped `getResume` + 4 projections (4 × `await getResume()`) |
| `src/lib/mock/*.ts` (10) | CV-backed dataset | ✓ VERIFIED | all 9 aggregate keys populated/explicitly empty; pure data; no layout field |
| `src/lib/presentation/tiles.ts` | UI-only tile layer | ✓ VERIFIED | 27-entry map + single merge; ownership throw via `Object.hasOwn` |
| `src/lib/presentation/nav.ts` | 4 bilingual nav items | ✓ VERIFIED | spec verbatim, `as const satisfies NavItem[]` |
| `src/lib/i18n/localized.ts` | `resolveLocalized` | ✓ VERIFIED | single lookup (`return value[locale]`), no fallback |
| `src/app/[locale]/error.tsx` | locale error boundary | ✓ VERIFIED | `'use client'`, zero imports, `data-error-boundary`, headed, ring-offset pair, digest-gated, home link |
| `.env.example` | documented switch | ✓ VERIFIED | two vars, `/api/v1` note, trackable |
| `tsconfig.probe.json` | probe compiler config | ✓ VERIFIED | compiles to `.next/gsd-probe`, exit 0 |
| `scripts/probe/*.ts` (7) | executed probes | ✓ VERIFIED | all 7 compile; all 7 pass under `npm run probe` |
| `scripts/probe/run.cjs` | committed probe runner | ✓ VERIFIED | compiles + spawns one child per probe; Node built-ins only |
| `src/app/[locale]/scratch/page.tsx` | temp verification route | ✗ ABSENT (by design) | deleted in `cc65e87` (D-18) — intended, not a gap |

### Key Link Verification

| From | To | Via | Status | Details |
| ---- | -- | --- | ------ | ------- |
| `accessors.ts` | `client.ts` | `getResume` is the single `fetchResume` call site | WIRED | 1 `fetchResume(` in accessors; 4 `await getResume()` projections |
| `client.ts` | `environment.ts` | `USE_MOCK`/`API_URL` read at module scope | WIRED | no inline `process.env` |
| `client.ts` | `server-only` | marker import | WIRED | `client.ts:1`; 0 references under `src/components`/`src/app` |
| `tiles.ts` | `entities.ts` | merge takes `Skill[]`, adds layout beside it | WIRED | layout never enters the API type |
| `localized.ts` | `types/localized.ts` | only consumer of `Localized<T>` | WIRED | single resolution path |
| `nav.ts` | `types/localized.ts` | each label is `Localized<string>` | WIRED | proven by `presentation-ok` |
| `error.tsx` | error state | typed error caught + rendered | WIRED (probe) | `boundary-ok` renders the marker + all six clauses; the class's name/message asserted by `failure-ok` |
| `types/index.ts` | `entities.ts` | barrel re-exports by name | WIRED | 12 entity names + `EmploymentType` + `Localized` |
| `.env.example` | `environment.ts` | documents the two parsed vars | WIRED | no third switch named |
| `run.cjs` | `scripts/probe/*.ts` | compiles + spawns each probe | WIRED | `npm run probe` → all 7 OK |
| `error.tsx` | `01-UI-SPEC.md` Phase-2 addendum | the contract row delegates + the addendum specifies | WIRED | addendum `:510-538` present; accent list wording intact; one-file commit `8d4e789` |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
| -------- | ------------- | ------ | ------------------ | ------ |
| `accessors.ts` (getProfile/getExperiences/getSkills/getProjects) | projections of `getResume()` | `client.fetchResume` → `mock.getMockResume()` (today) / HTTP GET (live) | Yes — real resolved values asserted by `criteria-ok`/`content-ok`, and observed in situ by UAT tests 1 and 2 | ✓ FLOWING |
| `client.fetchResume` (mock branch) | `ResumeResponse` | `src/lib/mock/index.ts` aggregate | Yes — 9 keys, backend order | ✓ FLOWING |
| `client.fetchResume` (live branch) | `payload` | `fetch(RESUME_URL, { signal })` | Guard sound for the tested shapes; a partial 200 rejects and a hang times out (residual WR-04 on a wrong-typed `profile`) | ✓ FLOWING |
| `mergeSkillsWithPresentation` | `TileViewModel[]` | `TILE_PRESENTATION` + `Skill[]` | Yes for the 27 shipped keys; non-owned/prototype keys throw | ✓ FLOWING |

### Behavioral Spot-Checks

All commands run by this verification on the shipped tree (`HEAD 46c6a4d`, working tree clean except the untracked `.planning/milestone.lock`), after `rm -rf .next`.

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| Type check | `npx tsc --noEmit` | exit 0 | ✓ PASS |
| Lint | `npm run lint` | "✔ No ESLint warnings or errors" | ✓ PASS |
| Production build | `npm run build` | exit 0; 4 routes (`/_not-found`, `/[locale]`, `/robots.txt`, `/sitemap.txt`) — scratch route absent | ✓ PASS |
| Probe runner (all 7) | `npm run probe` | tracer-ok, career-ok, presentation-ok, content-ok, criteria-ok, failure-ok, boundary-ok; `✓ all 7 probes passed` | ✓ PASS |
| Contract shape | `grep -c 'export interface' src/types/entities.ts` | 12 | ✓ PASS |
| No optional / no any | `grep -c '?:' src/types/entities.ts`; `grep -rn ': any' src/types/` | 0; 0 | ✓ PASS |
| Nullable discipline | `grep -c '\| null' src/types/entities.ts` | 29 | ✓ PASS |
| Single fetch | `grep -c 'fetch(' src/lib/api/client.ts` | 1 | ✓ PASS |
| Single request / projections | `grep -c 'fetchResume(' src/lib/api/accessors.ts` = 1; `grep -c 'cache('` = 1; `grep -c 'await getResume()'` = 4 | 1 / 1 / 4 | ✓ PASS |
| No client fetch / no DI break | `grep -rn 'lib/api/client\|fetch(' src/components src/app` | 0 | ✓ PASS |
| Env scoping | `grep -rn 'process.env' src/` | only `src/config/environment.ts` | ✓ PASS |
| Layout out of data | `grep -rnE 'fill\|rotation' src/lib/mock/ src/types/` | 0 | ✓ PASS |
| No client directive in lib | `grep -rn 'use client' src/lib/` | 0 | ✓ PASS |
| Cleanup | `grep -rn 'scratch' src/` = 0; `git diff --quiet HEAD -- layout.tsx` | 0 / clean | ✓ PASS |
| Switch doc trackable | `git check-ignore -q .env.example` | NOT ignored | ✓ PASS |
| Debt markers | `grep -rnE 'TBD\|FIXME\|XXX' src/lib src/types src/config src/app scripts/probe` | 0 | ✓ PASS |

Not run (and not claimed): the no-client-cache-library check is asserted from `package.json` (no `@tanstack/*` / `react-query` entries — verified by inspection of `scripts`/deps during this run), and no server was started.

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
| DATA-01 | 02-01, 02-06 | Typed contract for the entities (widened to 12 by D-02) | ✓ SATISFIED | `entities.ts` + `index.ts` barrel; `tsc` green; 0 `?:`/`any`; `EmploymentType` + `Localized<T>` |
| DATA-02 | 02-02, 02-04 | Mock data with real CV content (6 roles, 27 skills, 4 projects) | ✓ SATISFIED | `content-ok`/`career-ok`; 27-tile set equality + per-category counts; company/sub-role/pass through the accessor layer |
| DATA-03 | 02-01, 02-05, 02-06, 02-07 | API client honouring `NEXT_PUBLIC_USE_MOCK` | ✓ SATISFIED | switch + both branches ship; `failure-ok` + `boundary-ok`; the live-branch payload guard is sound for the array keys (residual `profile`-array edge: WR-04); 02-07's failure state is headed and leaks no internals |
| DATA-04 | 02-01, 02-03, 02-05 | Server-first accessors consumed by Server Components | ✓ SATISFIED | 5 accessors, no `'use client'` in the data layer; exercised by probes; UAT test 1 rendered all five in one Server Component render |
| DATA-05 | 02-01, 02-05 | Components depend on contract types, not the fetch impl (DI) | ✓ SATISFIED | 0 `lib/api/client` refs under `src/components`/`src/app`; `layout.tsx` untouched |
| QUALITY-02 | 02-03, 02-05 | Single responsibility; sections compose and never fetch | ✓ SATISFIED | one concern per file; 0 `fetch(` in components/app |

No orphaned requirements: `REQUIREMENTS.md` maps DATA-01..05 and QUALITY-02 to Phase 2, and all six appear in the plans' `requirements` frontmatter (02-01 DATA-01/03/04/05; 02-02 DATA-02; 02-03 DATA-04/QUALITY-02; 02-04 DATA-02; 02-05 DATA-03/04/05/QUALITY-02; 02-06 DATA-01/03; 02-07 DATA-03).

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| ---- | ---- | ------- | -------- | ------ |
| — | — | No `TBD`/`FIXME`/`XXX` debt markers in any phase-modified file | ℹ️ Info | Debt-marker gate satisfied |
| `src/app/[locale]/error.tsx` | 61 | Hardcoded English `Try again` label (plus the new `the content could not load` and `home` strings) | ℹ️ Info | Declared/recorded stub, `.planning/WINDOWS.md` #4, scoped to Phase 7 (`I18N-01` / D-06) — a formal follow-up reference, not an unreferenced marker |
| `src/lib/mock/projects.ts` | 67-71 | Card 04 placeholder strings (`[NOME DO PROJETO]`) | ℹ️ Info | Deliberate declared stub (`metadata.stub: true`), D-10 — the only bracketed placeholder row, proven scoped by `career-ok` |
| `scripts/probe/phase-02-boundary.ts` | 160 | `const reset = () => {}` | ℹ️ Info | Test double, not production code |
| `src/components/language-switcher.tsx` | 46 | `focus:ring-offset-2` without `ring-offset-background` (same white-halo defect the phase fixed in `error.tsx`) | ⚠️ Warning | Pre-existing Phase-1 file outside this phase's file set — not a Phase-2 artifact; carried as a cross-phase warning by `02-UI-REVIEW.md` (priority fix 1). The phase proved the defect and the remedy; the live instance remains |
| `src/lib/api/client.ts` | 65-78 | `isResumePayload` accepts an array for `profile` (an array is `typeof 'object'`), so `getProfile()` can resolve `[]` under `Promise<Profile>` | ⚠️ Warning | Open review finding WR-04 (`02-REVIEW.md`); does not invalidate truth #8's failure path (no backend → reject) but is a residual soundness edge in the guard |
| `scripts/probe/run.cjs` | — | The runner does not satisfy the repo ESLint config, and the gate's lint step does not cover `scripts/` | ⚠️ Warning | Open review finding WR-05 (`02-REVIEW.md`); tooling gap, not a shipped-code defect |
| `src/lib/api/client.ts` | 116-119 | The `WR-02` timeout classification has no committed assertion — its evidence is a manual measurement | ⚠️ Warning | Open review finding WR-06 (`02-REVIEW.md`); the behaviour is present and bounded, only its assertion is uncommitted |

No blocker anti-patterns. The three ⚠️ warnings are open findings in the sibling `02-REVIEW.md` (0 critical / 3 warning / 8 info) and none is a Phase-2 must-have failure.

### Human Verification Required

1. **The fixed error boundary's in-situ rendered read (G-02-3's visual half).**
   *Test:* with a route that exercises the data layer, open the boundary in a browser and focus the control; confirm the focus band paints from the page's own background (no 2px `#fff` halo), the `<h1>` is present, the digest renders only for a server-thrown error, and the home link resolves.
   *Expected:* a headed failure document; a focus band painted in `--background` (band-vs-page ~1:1, not the measured 19.756:1 white); the `digest` present only when the prop is present; a working `<a href="/">`.
   *Why human:* computed style and paint are not observable from static markup or source, and no gate can see the band. **Recorded as NOT performed** — the boundary is unreachable from shipped routes by design (D-18/D-19), and 02-07 records the in-situ re-read as not performed. Never read as passed.

2. **Confirm and close G-02-3's wording (the two declined clauses).**
   *Test:* accept that (a) the localised strings are a Phase-7 deferral (`I18N-01` / `WINDOWS.md` #4 / D-06) and (b) the requested "brand accent class" is declined on the locked design contract (`01-UI-SPEC.md:277-289`, `:288-289`; addendum `:525-526`); then restate G-02-3's truth string or re-run `/gsd-verify-work 02`.
   *Expected:* the gap is closed with the two clauses recorded as deferred/declined rather than passing.
   *Why human:* `02-UAT.md` still records G-02-3 as `status: failed` against a truth string ("localised … brand-consistent") the shipped surface deliberately does not satisfy; only a human can amend the wording or re-run the UAT.

### Gaps Summary

No actionable gaps. All six roadmap success criteria verify — SC4's single-request invariant, the one truth the previous run left behaviour-unverified, is now MEASURED in situ by the UAT and is counted as verified. Plan 02-07 closed G-02-3's four code clauses on rendered-markup evidence (headed document, token-driven focus offset, digest-only diagnostics, home affordance) with a committed probe that was demonstrated RED against the unfixed component, and no artifact is missing, stub or unwired, no key link is broken, and no blocker anti-pattern exists.

Two clauses of G-02-3 are not met **by recorded, deliberate decisions**, and they are routed as human decisions rather than papered over:
1. **localised** — deferred to Phase 7 (`I18N-01` / `WINDOWS.md` #4 / D-06); the surface ships three English source strings.
2. **brand accent class** — declined on the locked Phase-1 contract (`01-UI-SPEC.md:277-289`, `:288-289`); applying an accent would violate the contract rather than implement it.

The one genuinely unverified item is rendered: the fixed boundary has never been seen in a browser, so the focus band's paint and the surface's quality where users will meet it are unobserved. It is recorded as NOT performed, exactly as 02-07 recorded it — never as passed. That item, plus the G-02-3 wording decision, is why the status is `human_needed` rather than `passed`.

---

_Verified: 2026-10-17T11:56:10Z_
_Verifier: the agent (gsd-verifier)_
