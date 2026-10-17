---
phase: "2"
slug: "typed-data-layer-api-contract"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false)
status: validated
# PARTIAL: every requirement ID has a green automated assertion, and the two gaps this pass found
# are filled and RED-demonstrated (see Validation Audit) — but 4 requirement *behaviors* are
# rendered/interaction facts no in-process harness can reach (see Manual-Only Verifications).
# Per the template's lifecycle comment, validated + false == PARTIAL (#2117).
nyquist_compliant: false
wave_0_complete: true
created: "2026-10-17"
---

# Phase 2 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> **State B (reconstructed):** `02-VALIDATION.md` did not exist at phase close; this file was
> derived from the seven PLAN + seven SUMMARY files of 02-01…02-07, the phase's criterion ledger
> (`02-05-SUMMARY.md`) and `02-VERIFICATION.md`. Every command cited below was **re-executed** on
> the shipped tree at `f94fcee` during this validation; nothing here is asserted unrun.

**Phase goal** (`.planning/ROADMAP.md`): *Every section reads its content through typed accessors
that serve CV-backed mock data today and the live `portfolio-api` tomorrow, behind a single
`NEXT_PUBLIC_USE_MOCK` switch, resolved on the server.*

**Requirements:** DATA-01, DATA-02, DATA-03, DATA-04, DATA-05, QUALITY-02.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | none installed — the phase's executable evidence is a purpose-built CommonJS probe harness: `tsc -p tsconfig.probe.json` compiles `scripts/probe/*.ts` into `.next/gsd-probe`, then `scripts/probe/run.cjs` spawns one Node child per probe with a `Module._resolveFilename` shim for the `@/` alias |
| **Config file** | `tsconfig.probe.json` (probe program); `scripts/probe/run.cjs` (runner); wired as `package.json` → `scripts.probe`. Two resolution modes in separate processes: six probes run under `node --conditions=react-server` (the only mode where `server-only` loads) and `phase-02-boundary` runs **without** it (the only mode where `react-dom/server` loads) |
| **Quick run command** | `npm run probe` |
| **Full suite command** | `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npm run probe` |
| **Estimated runtime** | ~90–150 s (build dominated) |

**Probe inventory (all 7 green):** `phase-02-tracer` (one CV value end to end), `phase-02-career`
(six roles + four project cards vs the spec), `phase-02-presentation` (27-tile map + resolver + nav
vs the spec), `phase-02-content` (whole dataset vs the spec and the CV), `phase-02-criteria`
(accessor payloads, the projection property, payload purity), `phase-02-failure` (typed rejection
against a dead port), `phase-02-boundary` (the rendered error surface).

---

## Sampling Rate

- **After every task commit:** `npm run probe`
- **After every plan wave:** full suite command above
- **Before `/gsd-verify-work`:** full suite must be green
- **Max feedback latency:** ~180 s (build dominated)
- **Ordering rule (recorded, not cosmetic):** clear `.next` first, then `tsc` → `lint` → `build` → `probe`. `next build` wipes `.next/gsd-probe`, and both `next build` and `tsc --noEmit` are non-deterministic against a stale `.next` in this environment (`.planning/WINDOWS.md` #5).

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 02-01-T1 | 02-01 | 1 | DATA-01, DATA-03, DATA-04, DATA-05 | T-2-19, T-2-20, T-2-21 | `server-only` keeps the fetch surface out of any client bundle; the switch parses once so a missing/malformed var can never reach the network | integration (probe) | `npm run probe` → `tracer-ok` | ✅ | ✅ green |
| 02-01-T2 | 02-01 | 1 | DATA-01 | T-2-23 | nullable columns are `\| null`, never `?`; `metadata` is `Record<string, unknown>`, never `any` | static (compile) | `npx tsc --noEmit`; `grep -c 'export interface' src/types/entities.ts` == 12; `grep -c '?:' src/types/entities.ts` == 0; `grep -rn ': any' src/` == 0 | ✅ | ✅ green |
| 02-02-T1 | 02-02 | 2 | DATA-02 | T-2-24, T-2-25 | the profile carries only CV-published values; `avatarUrl` stays `null` rather than a guessed asset | integration (probe) | `npm run probe` → `career-ok` | ✅ | ✅ green |
| 02-02-T2 | 02-02 | 2 | DATA-02 | T-2-26 | the spec/CV disagreement is resolved per field and asserted, never blended | integration (probe) | `npm run probe` → `career-ok` | ✅ | ✅ green |
| 02-02-T3 | 02-02 | 2 | DATA-02 | T-2-25, T-2-27 | exactly one bracketed placeholder survives, on the card flagged `metadata.stub`; no layout field in the dataset | integration (probe) | `npm run probe` → `career-ok` | ✅ | ✅ green |
| 02-03-T1 | 02-03 | 2 | DATA-04, QUALITY-02 | T-2-28 | the tile map is complete against the spec and an unknown key throws rather than rendering at the origin | integration (probe) | `npm run probe` → `presentation-ok` | ✅ | ✅ green |
| 02-03-T2 | 02-03 | 2 | DATA-04 | T-2-29, T-2-30 | one no-fallback locale resolver; nav labels carry both languages | integration (probe) | `npm run probe` → `presentation-ok` | ✅ | ✅ green |
| 02-04-T1 | 02-04 | 3 | DATA-02 | T-2-31 | 27-tile set equality against the spec; every skill's `icon` matches the spec slug (five `null`s) | integration (probe) | `npm run probe` → `content-ok` | ✅ | ✅ green |
| 02-04-T2 | 02-04 | 3 | DATA-02 | T-2-32 | CV-sourced rows asserted; the one sourceless resource ships empty rather than invented | integration (probe) | `npm run probe` → `content-ok` | ✅ | ✅ green |
| 02-04-T3 | 02-04 | 3 | DATA-02 | T-2-31, T-2-33 | aggregate key set/order asserted with no `undefined`; expectations read from the spec JSON, not transcribed | integration (probe) | `npm run probe` → `content-ok` | ✅ | ✅ green |
| 02-05-T1 | 02-05 | 4 | DATA-03, DATA-04, DATA-05 | T-2-36 | the four selectors are projections of one cached aggregate; the surface reaches data through accessors, never the transport module | integration + static | `npm run probe` → `criteria-ok`; `grep -c 'await getResume()' src/lib/api/accessors.ts` == 4; `grep -rn 'lib/api/client\|fetch(' src/components src/app \| wc -l` == 0 | ✅ | ✅ green |
| 02-05-T2 | 02-05 | 4 | DATA-04, QUALITY-02 | T-2-35 | payload purity asserted as a property of the data; the probe states the one thing it does not measure | integration (probe) | `npm run probe` → `criteria-ok` | ✅ | ✅ green |
| 02-05-T3 | 02-05 | 4 | DATA-03, DATA-05 | T-2-34, T-2-35, T-2-36 | the temporary verification surface is deleted and the whole gate re-run on the post-deletion tree | integration + static | `npm run probe`; `npx tsc --noEmit`; `npm run lint`; `npm run build`; `grep -rn 'scratch' src/ \| wc -l` == 0 | ✅ | ✅ green |
| 02-06-T1 | 02-06 | 3 | DATA-03 | T-2-37 | the live branch rejects with a typed error; the locale segment's boundary renders it as a state | integration (probe) | `npm run probe` → `failure-ok` + `boundary-ok` (two resolution modes) | ✅ | ✅ green |
| 02-06-T2 | 02-06 | 3 | DATA-01 | T-2-38, T-2-39 | the barrel declares nothing (type-only, zero runtime cost); `.env.example` is trackable and documents exactly the two parsed vars | typecheck + static | new barrel-reachability typecheck (below) + `grep -cE 'export (const\|function\|class)' src/types/index.ts` == 0 + `git check-ignore -q .env.example` → **not** ignored | ✅ | ✅ green |
| 02-07-T1 | 02-07 | 5 | DATA-03 | T-2-40, T-2-41 | no internal request detail reaches the visitor; the `digest` is presence-gated; the four rendered clauses are observed on markup | integration (probe) | `npm run probe` → `boundary-ok` (heading+role, ring-offset class pair + theme entry, digest gating across two renders, `href="/"`) | ✅ | ✅ green |
| 02-07-T2 | 02-07 | 5 | DATA-03 | T-2-42 | the design contract names the error surface (additive only; no role/token added) | static | `grep -qF 'Phase 2 addendum' 01-UI-SPEC.md`; `grep -qF 'is **never** used for' 01-UI-SPEC.md` | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

**Tasks audited:** 17 across seven plans. Every row's command was re-run on the shipped tree; none
is marked green from a SUMMARY's claim.

---

## Requirement → assertion map

| Req ID | Behavior the requirement demands | Test Type | Automated check (all executed this pass) | Verdict |
|--------|----------------------------------|-----------|------------------------------------------|---------|
| DATA-01 | The 12-entity contract mirroring the backend entities, plus `Localized<T>`, reachable through one type-only import surface | typecheck | `npx tsc --noEmit` exit 0 (12 `export interface`, 0 `?:`, 0 `any` under `src/`); **new** barrel-reachability typecheck importing all 14 names from `@/types` — `tsc -p <temp>/tsconfig.nyquist-barrel.json` exit 0, and RED (exit 2, `TS2305`) against a mutant barrel missing `EmploymentType` | ✅ FILLED (gap G-1 closed this pass) |
| DATA-02 | CV-backed mock data: 6 roles incl. the ABDOU sub-role, 27 tiles at the spec's positions, 4 projects with the spec's variants | integration (probe) | `npm run probe` → `career-ok` + `content-ok` (27-tile set equality vs `docs/mockup-spec.json`, per-category counts 5/3/7/4/4/4, CV rows); mutation-proven live in 02-04 (renaming one tile produced `CONTENT-PROBE-FAIL`) | ✅ COVERED |
| DATA-03 | The API client honours `NEXT_PUBLIC_USE_MOCK`; the same accessors serve mock or live; a failure surfaces as a rendered state, not a crash | integration (probe) | `npm run probe` → `tracer-ok` (mock is the default), `failure-ok` (`NEXT_PUBLIC_USE_MOCK=false` against `http://127.0.0.1:9` → typed `DataLayerError` naming the URL, never a resolve), `boundary-ok` (6 rendered-surface assertions) | ✅ COVERED |
| DATA-04 | Server-first accessors (`getProfile`, `getResume`, `getExperiences`, `getSkills`, `getProjects`) consumed by Server Components | integration (probe) + typecheck | `npm run probe` → `criteria-ok` (all five accessors resolve real payloads; each selector deep-equals the matching slice of `getResume()`); `npx tsc --noEmit`; `grep -rn 'use client' src/lib/` == 0 | ⚠️ PARTIAL — the "consumed by Server Components" clause has **no shipped consumer**: the only one (the scratch route) was deleted by design in `cc65e87` (D-18). Carried as Manual-Only |
| DATA-05 | Components depend on contract types, never on the fetch implementation (Dependency Inversion) | behavioral (new) + static | **new** boundary-enforcement test on the compiled module: unloadable without `--conditions=react-server` (throws the `server-only` guard) and loadable with it, with a data-only negative control — GREEN, and RED (`BOUNDARY-ENFORCEMENT-FAIL`) against a mutant with the guard stripped; plus `grep -cE 'import .server-only' src/lib/api/client.ts` == 1 and `grep -rn 'lib/api/client' src/components src/app \| wc -l` == 0 | ✅ FILLED (gap G-2 closed this pass) |
| QUALITY-02 | Single responsibility; sections compose and never fetch | static + integration | `grep -c 'fetchResume(' src/lib/api/accessors.ts` == 1; `grep -c 'cache(' …` == 1; `grep -c 'await getResume()' …` == 4; `grep -rn 'fetch(' src/components src/app \| wc -l` == 0; `grep -rn 'process.env' src/` → `src/config/environment.ts` only; `npm run probe` → `criteria-ok` | ✅ COVERED |

### Gaps found and closed by this pass

| Gap | Requirement | What was missing | Test created (executed, then RED-demonstrated) | Result |
|-----|-------------|------------------|------------------------------------------------|--------|
| G-1 | DATA-01 | The contract barrel had **no executable test and no consumer**: `grep -rn "from '@/types'" src/ scripts/` returns **0 hits**, and `src/types/index.ts` is absent from the probe program's graph (`.next/gsd-probe/src/types/` contains only `entities.js` and `localized.js`). Its completeness was asserted once by a plain grep inside plan 02-06's `<verify>` block — not part of `npm run probe`. | `/tmp/opencode/nyquist-02-barrel-contract.ts` + `tsconfig.nyquist-barrel.json` — imports all 14 declared names from `@/types` and uses each in a type position (including `Profile['metadata']`, `SkillCategory['skills']`, `Experience['sub']`), typechecked with the project's own sources via the `@/*` path mapping | **GREEN** (tsc exit 0). **RED:** a mutant barrel dropping `EmploymentType` → `error TS2305: Module '"@/types"' has no exported member 'EmploymentType'` (exit 2) |
| G-2 | DATA-05 (T-2-19) | The `server-only` enforcement was asserted only **structurally** — a grep for the marker plus a grep for zero importers. The *behavior* the requirement names ("importing it from a Client Component fails") was never executed, so a marker that was present but ineffective would have passed every gate. | `/tmp/opencode/nyquist-02-boundary-enforcement.cjs` — requires the compiled `client.js` in both resolution modes (spawning a child per mode, with the runner's own `@/` resolver hook), asserting it throws the server-only error without the condition, loads with it, and that a data-only module loads as a negative control | **GREEN** (`BOUNDARY-ENFORCEMENT-OK`). **RED:** stripping `require("server-only")` from the compiled module → `FAIL client module is unloadable outside the react-server condition :: loaded without throwing` (exit 1); restored by recompiling |

**Not a gap, deliberately:** both new tests were run from outside `src/` and `scripts/` (see
Sign-Off) because this validation is explicitly additive. **Recommended follow-up:** promote both
into the committed harness (`scripts/probe/phase-02-contract.ts` and a boundary-enforcement probe)
so the coverage becomes part of `npm run probe` and survives a clean clone.

---

## Wave 0 Requirements

- [x] `tsconfig.probe.json` — the CommonJS probe program (`paths` for `@/*`, `resolveJsonModule`, `jsx`), emitting to `.next/gsd-probe` (plan 02-01)
- [x] `scripts/probe/run.cjs` + `npm run probe` — the committed runner that compiles the probes and spawns one child per probe with the `@/` resolver hook and the right resolution mode (plan 02-05 task 2, WR-03)
- [x] The `@/` `Module._resolveFilename` shim — required because `tsc` has no output-side `paths` support, so compiled probes still `require('@/…')`
- [x] The two-mode split — `--conditions=react-server` for every probe whose import chain reaches `server-only`; **no** condition for `phase-02-boundary` (which imports `react-dom/server`). Merging the two would break at load, so the split is structural
- [x] **Do NOT install a test framework** — explicitly out of scope; D-20's no-install posture *is* the phase's supply-chain control (T-2-SC). `package.json` carries no `react-query` entry

*Existing infrastructure covers all phase requirements. No `tests/conftest.py` analogue, no shared fixtures, no framework install.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| **A single page load issues exactly one aggregate request** (SC4) | DATA-04 / QUALITY-02 | **Not measurable in process.** `React.cache` deduplicates only inside a React request context, and no in-process harness can enter one (measured in this repo: three sequential `getResume()` calls produced three resolutions outside a context). The invariant is argued structurally — one `fetch(` site, one `cache`-wrapped request, four `await getResume()` projections, zero `fetch(` under `src/components`/`src/app` — and the rendered surface that would have made it a fact was deleted by design (D-18) | Re-create a Server Component page that awaits all five accessors; count outbound requests to `NEXT_PUBLIC_API_URL` in one page load. Expect exactly one `GET /api/v1/resume` and zero client-side fetches. `02-VERIFICATION.md` carries this as `human_verification` #1 |
| **The failure state renders in situ** (SC2's rendered half) | DATA-03 | The locale segment's boundary is **unreachable from any shipped route** until Phases 4–6 wire the data layer to a route (`page.tsx` does not import the data layer; `/scratch` was deleted in `cc65e87`). The probe proves the rendered markup; the browser path is closed | `NEXT_PUBLIC_USE_MOCK=false` and no backend, `npm run dev`, open a route that renders the data layer. Expected: the boundary's message and a working reset control. `02-VERIFICATION.md` carries this as `human_verification` #2 |
| **No white focus halo paints on the error control** | DATA-03 | The probe is a **static** render: it observes class attributes and the `globals.css` theme entry the offset colour resolves through, not computed styles. The class pair being present is necessary but not sufficient to prove the paint | Focus the boundary's control in a browser and confirm the offset band is painted in the page's own background colour, not white. 02-07 recorded this read as **not performed** (the route is unreachable); `02-VERIFICATION.md` carries it as `human_verification` #3 |
| **The error document is headed, brand-consistent and localised** | DATA-03 | Heading presence and the role class **are** probe-asserted; the *visual* quality — type scale at real size, colour on the near-black page, and the still-English `the content could not load` / `home` / `Try again` strings — is not probe-verifiable. The English strings are a disclosed Phase-7 deferral (`.planning/WINDOWS.md` #4, `D-06`/`I18N-01`) | Open the boundary in a browser and assess: one heading, no generic-label copy, no accent misuse, and note that the three user-facing strings are English pending Phase 7. `02-UI-REVIEW.md` Pillars 1/3 and `02-VERIFICATION.md` `human_verification` #3 |

*Everything else — all six requirement IDs' automated assertions — is green and re-runnable from the
tree via `npm run probe` plus the `tsc`/`lint`/`build` gates.*

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 180s (build dominated)
- [ ] `nyquist_compliant: true` set in frontmatter — **not set: PARTIAL by design.** All 6
      requirement IDs have a green automated assertion, and the two gaps this pass found are filled
      and RED-demonstrated — but 4 requirement *behaviors* (the single-request count, the in-situ
      failure state, the rendered focus paint, and the visual/copy quality of the error document)
      have no automated verdict by construction. They are listed under Manual-Only Verifications and
      are closed by `/gsd-verify-work 2`.

**Approval:** validated 2026-10-17 (PARTIAL — automated coverage complete for all 6 requirement IDs;
4 behaviors manual-only; 2 coverage gaps found and filled with RED-demonstrated tests)

---

## Validation Audit

<!-- Metrics are appended by /gsd-validate-phase (verify:post step hook, cap: nyquist) through
     `gsd-tools verification append-audit`, which writes the dated block below. The prose trail
     here is the reasoning that block summarises. -->

**Audit trail:**

- 2026-10-17 — **State B** (no `VALIDATION.md` existed; 14 SUMMARY/PLAN artifacts present).
  Reconstructed the contract from 02-01…02-07 and re-executed every cited command on the shipped
  tree at `f94fcee` (`git status --short` clean apart from the pre-existing untracked
  `.planning/milestone.lock`).
- **Executed this pass (all green):** `npx tsc --noEmit` exit 0 · `npm run lint` "✔ No ESLint
  warnings or errors" · `npm run build` exit 0 (`✓ Generating static pages (8/8)`, no scratch route)
  · `npm run probe` → `tracer-ok, career-ok, presentation-ok, content-ok, criteria-ok, failure-ok,
  boundary-ok` then `✓ all 7 probes passed`. Structural sets re-measured: 1 `server-only` import and
  1 `fetch(` in `client.ts`; 1 `fetchResume(`, 1 `cache(`, 4 `await getResume()` in `accessors.ts`;
  0 `lib/api/client` refs and 0 `fetch(` under `src/components`+`src/app`; 0 `react-query` in
  `package.json`; `layout.tsx` clean vs HEAD; 12 `export interface` / 0 `?:` / 0 `: any`; 27
  `TILE_PRESENTATION` entries; `error.tsx` 0 imports / 0 `error.message` / 1 `ring-offset-background`
  / 1 literal `href="/"`; 0 `scratch` refs under `src/`.
- **Gap G-1 (DATA-01) — FILLED.** The barrel had no test and no consumer. New typecheck test
  (`nyquist-02-barrel-contract.ts` + `tsconfig.nyquist-barrel.json`) imports all 14 names from
  `@/types` and uses each in a type position → **tsc exit 0**. RED demonstrated: a mutant barrel
  without `EmploymentType` → `TS2305` (exit 2).
- **Gap G-2 (DATA-05, T-2-19) — FILLED.** The `server-only` enforcement was structural-only. New
  behavioral test (`nyquist-02-boundary-enforcement.cjs`) requires the compiled `client.js` in both
  resolution modes → `BOUNDARY-ENFORCEMENT-OK` (throws the server-only guard without the condition;
  loads with it; data-only negative control loads). RED demonstrated: stripping
  `require("server-only")` from the compiled module → `BOUNDARY-ENFORCEMENT-FAIL`, restored by
  `npx tsc -p tsconfig.probe.json`.
- **Debug iterations:** 0 assertion failures. Two path-format corrections were needed in the first
  boundary-test invocation (a POSIX-style `pwd` path handed to Node on Windows); the assertions
  themselves never changed. No implementation defect was found, so nothing was escalated and no
  source file was touched.
- **Residue.** The 4 Manual-Only behaviors above have no automated verdict by construction —
  SC4's request count is unmeasurable in process (no React request context), and the boundary is
  unreachable from shipped routes until Phases 4–6 (D-18/D-19). They are closed by
  `/gsd-verify-work 2`.
- **Additivity.** This pass created only `.planning/phases/02-typed-data-layer-api-contract/02-VALIDATION.md`.
  The two new tests live outside the repository (in the OS temp directory, operating on the compiled
  `.next/gsd-probe` output); `src/`, `scripts/`, `STATE.md`, `ROADMAP.md`, `02-VERIFICATION.md`,
  `02-SECURITY.md` and `02-UI-REVIEW.md` were not modified. Promoting both tests into the committed
  harness is recommended and is the one open follow-up.

## Validation Audit 2026-10-17

| Metric | Count |
|---|---|
| Gaps found | 2 |
| Resolved | 2 |
| Escalated | 0 |
| Manual-only | 4 |
| Tasks audited | 17 |
| Requirements with an automated assertion | 6 |
