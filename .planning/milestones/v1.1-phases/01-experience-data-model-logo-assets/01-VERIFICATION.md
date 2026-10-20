---
phase: 01-experience-data-model-logo-assets
verified: 2026-10-20T03:57:07Z
status: passed
score: 8/8 must-haves verified
behavior_unverified: 0
overrides_applied: 0
covered_files:
  - src/types/entities.ts
  - src/lib/mock/experiences.ts
  - src/lib/experience/dates.ts
  - src/lib/experience/roles.ts
  - src/components/experience/timeline-entry.tsx
  - src/components/experience/experience-constants.ts
  - docs/mockup-spec.json
  - scripts/probe/phase-01-experience.ts
  - scripts/probe/phase-02-career.ts
  - scripts/probe/phase-02-content.ts
  - scripts/probe/phase-06-a11y.ts
  - scripts/probe/phase-06-timeline.ts
  - scripts/probe/run.cjs
gaps: []
deferred:
  - item: "Production consumption of flattenExperienceRoles (one card per role) and per-role card durations"
    addressed_in: "Phase 3"
    evidence: "ROADMAP Phase 3 deliverable: 'seven role cards ... chronological (oldest → newest)'; D-07 names Phase 3 as the helper's first consumer"
covered_digest: "v3:sha256:f2de1f0d2eb319790776420d265aea3a754af1514eb16a3cd8d7948ef66f3d4f"
---

# Phase 1: Experience Data Model & Logo Assets Verification Report

**Phase Goal:** The data layer can express any number of roles inside one company, derives every company's span and duration from those roles, and every company carries a local logo path.
**Verified:** 2026-10-20T03:57:07Z
**Status:** passed
**Re-verification:** No — initial verification

ROADMAP.md lists **5** success criteria for this phase (the objective's "8" is satisfied by splitting criterion 1's type contract from its retired fields, and by counting the two PLAN must-have truths D-07 and D-08 as their own criteria). All are verified below.

## Goal Achievement

### Observable Truths / Success Criteria

| # | Criterion | Verdict | Evidence |
|---|-----------|---------|----------|
| 1 | `Experience.roles[]` exists and no singular `role`/`sub`; TypeScript rejects zero roles (SC1) | ✓ verified (explicit) | `src/types/entities.ts:106` `ExperienceRoles = [ExperienceRole, ...ExperienceRole[]]`; `Experience` has `roles`+`location`, no `role`/`sub`/`period`/`meta`/company dates. Temp file `const zeroRoles: ExperienceRoles = []` → `error TS2322: Type '[]' is not assignable ... Source has 0 element(s) but target requires 1`; removed, tree clean. Probe's `@ts-expect-error` gate compiled green. |
| 2 | Six companies flatten to exactly seven roles in the timeline's chronological order (SC2) | ✓ verified (explicit) | `flattenExperienceRoles` (`src/lib/experience/roles.ts:69`) does one `flatMap` + fixed comparator (startDate asc, `role.id` tiebreak), no comparator parameter, no `localeCompare`, no mutation. Independently recomputed from `docs/mockup-spec.json`: 7 rows, order Industrial Service → IFSP → ABDOU intern → ABDOU full-stack → Vello → 8 Figure → CI&T. Probe compares the same sequence field-by-field against `EXPECTED_FLAT_ORDER`. |
| 3 | ABDOU's two roles carry real periods and the company resolves to Jul 2023–Sep 2025 / 27 inclusive months, derived not typed (SC3) | ✓ verified (explicit) | Mock `roles`: intern `2023-07-01→2024-09-01`, full-stack `2024-09-01→2025-09-01`. `companySpan` returns `2023-07-01..2025-09-01`; `inclusiveMonthCount` = 27; `formatCompanyDuration` = `2 anos 3 meses` / `2 yrs 3 mos`. Independent recompute in Python: 27 (roles 15 and 13). No duration string or company-level date pair exists in `src/lib/experience/` or the mock (grep: only unit labels and comments). |
| 4 | Every `companyLogoUrl` resolves to an existing file under `public/logos/` (SC4) | ✓ verified (explicit) | Six paths `/logos/{ciandt,8figure,vello,ifsp,abdou,industrial-service}.jpg`; all six files present in `public/logos/` with non-zero size. Probe's `existsSync` passes; `next.config.ts` is an empty config — no `remotePatterns` (metadata probe: `remotePatterns 0`). |
| 5 | `tsc --noEmit`, `next lint`, `next build`, `npm run probe` all pass (SC5) | ✓ verified (explicit) | Canonical chain run by this verifier from `rm -rf .next`: `GATE_EXIT=0`, eslint clean, build 8/8 static pages, `✓ all 35 probes passed`, budget line byte-identical to the recorded `61378 / 61440 / 62`. |
| 6 | Duration and span are derived and localized at render, in both locales (D-02/D-03, V2-DATA-02) | ✓ verified (explicit) | `dates.ts` computes from ISO roles only (no clock, no stored count). Recomputed via compiled module: 13→`1 ano 1 mês`/`1 yr 1 mo`, 15→`1 ano 3 meses`/`1 yr 3 mos`, 27→`2 anos 3 meses`/`2 yrs 3 mos`, 2→`2 meses`/`2 mos`, 9→`9 meses`/`9 mos`; periods `jul 2023 – set 2025` / `Jul 2023 – Sep 2025`, open end `jun 2026 – atual` / `Jun 2026 – Present`. `formatMonthYear` is UTC-anchored (`Date.UTC` + `timeZone:'UTC'`), gated in source. |
| 7 | One pure flattening helper is the single order source, proven by tiebreak and purity (D-07) | ✓ verified (explicit) | Probe asserts exact order, open final role, adjacent ABDOU pair, swapped-id tiebreak (input `[104, 3]` → id `3` first) and `JSON.stringify` before/after equality. Source gate asserts zero `.sort(` in `experience.tsx` and `timeline.tsx`. Mutating the helper's order failed the suite (the recorded reversed-comparator mutant is the same non-vacuity mechanism; this verifier's own derived-value mutant is below). |
| 8 | Spec, mock and accessors move together: `docs/mockup-spec.json` parity and one cached `getResume()` (D-08, V2-DATA-03) | ✓ verified (explicit) | Independent node comparison of the compiled mock against `data.experiences.items` across logo, location, node, role count, id/title/employmentType/startDate/endDate/tags and both `text`/`description` locales: **0 mismatches** over 6 companies / 7 roles. `sub` absent from the spec; items carry exactly `company, companyLogoUrl, location, text, node, roles`. `getResume` is `cache()`-wrapped, server-only via `client.ts`'s `import 'server-only'`, and awaited once in the page (probe clause). |

**Score:** 8/8 verified (0 present-but-behavior-unverified)

### Deferred Items

| Item | Addressed In | Evidence |
|------|-------------|----------|
| Production rendering of the seven flat roles and per-role card durations | Phase 3 | ROADMAP Phase 3 deliverable ("seven role cards, chronological"); D-07 names Phase 3 as the helper's first consumer. Not a gap: the vertical entry remains a company-per-row placeholder by design. |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `src/types/entities.ts` | `ExperienceRole`, `ExperienceRoles`, `Experience.roles` | ✓ verified | Non-empty tuple; retired keys removed; comment-only JSDoc cites D-01…D-04 |
| `src/lib/mock/experiences.ts` | 6 companies, 7 roles, 6 local logos | ✓ verified | 288 lines, real dates/types/tags; no stored spans or durations |
| `src/lib/experience/dates.ts` | span, inclusive duration, localized formatting | ✓ verified | 315 lines, all named constants, range-checked parsing, no `any` |
| `src/lib/experience/roles.ts` | `FlatExperienceRole`, `flattenExperienceRoles` | ✓ verified | Pure, `readonly` input, new array out |
| `docs/mockup-spec.json` | `data.experiences.items[]` with `roles[]`, `companyLogoUrl`, `location` | ✓ verified | 0 mismatches vs the payload |
| `scripts/probe/phase-01-experience.ts` | the data/derivation/logo/spec/order evidence | ✓ verified | 721 lines, registered in `run.cjs:209`, reported `experience-ok` |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `src/lib/mock/experiences.ts` | `getResume()` → `src/components/sections/experience.tsx` → `TimelineEntry` | accessors → props | ✓ WIRED | Entry reads `experience.roles` (`primaryRole`, `previousRoles`, tags) and the derived helpers; no `.role`/`.sub`/`.period` reader remains in `src/` |
| `docs/mockup-spec.json` | mock payload | probe `assertSpecParity` + independent node diff | ✓ WIRED | Compared per company, per role, per locale |
| `companyLogoUrl` | `public/logos/<slug>.jpg` | `existsSync` + filesystem listing | ✓ WIRED | All six files exist |
| `src/lib/experience/dates.ts` | rendered period/duration | `timeline-entry.tsx` | ✓ WIRED | Prerendered `pt-BR.html` / `en.html` contain `jul 2023 – set 2025` / `2 anos 3 meses` and `Jul 2023 – Sep 2025` / `2 yrs 3 mos`, plus the nested intern role |
| `src/lib/experience/roles.ts` | Phase 3 section | not consumed yet | ⏳ DEFERRED | Single order source exists and is proven; Phase 3 is its first consumer (D-07) |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| `timeline-entry.tsx` | `primaryRole`, `companyDuration`, `formatCompanyPeriod` | mock payload → `getResume()` → props | Yes (prerendered HTML shows derived strings, both locales) | ✓ FLOWING |
| `flattenExperienceRoles` | flat role list | same mock payload | Yes (probe, 7 rows) | ✓ FLOWING (no production renderer yet — Phase 3) |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Zero-role company is a type error | `npx tsc --noEmit` with `const zeroRoles: ExperienceRoles = []` | `TS2322 ... Source has 0 element(s) but target requires 1` | ✓ PASS |
| Probe is non-vacuous on a derived value | `INCLUSIVE_MONTH_OFFSET 1→2`, `npm run probe` | `EXPERIENCE-FAIL 8 Figure Agency duration: expected 9 months, measured 10`, `✗ 1/35 probe(s) failed: experience`; file restored, `git diff` empty | ✓ PASS |
| Suite green after restore | `npm run probe` | `✓ all 35 probes passed` | ✓ PASS |
| Localized strings, both locales | compiled `dates.js` | 13/15/27/2/9 → pt `1 ano 1 mês`…, en `1 yr 1 mo`… | ✓ PASS |
| Spec parity | node diff compiled mock vs `docs/mockup-spec.json` | `companies 6 roles 7 mismatches 0` | ✓ PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| V2-DATA-01 | 01-01, 01-02 | `roles[]` per company, `role`/`sub` gone, zero roles = type error | ✓ SATISFIED | Criteria 1, 2 |
| V2-DATA-02 | 01-01, 01-02 | Span/duration derived and localized, never stored | ✓ SATISFIED | Criteria 3, 6 |
| V2-DATA-03 | 01-01 | Local logo path per company, no CDN/`remotePatterns` | ✓ SATISFIED | Criterion 4 |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| — | — | No `TBD`/`FIXME`/`XXX` in any phase-modified file | — | — |
| — | — | No placeholder/empty implementations; `metadata: {}` is the backend metadata column, not a render stub | — | — |

### Human Verification Required

None. The plan's one `human_judgment` item (rendered vertical entry lines) was closed by reading the prerendered documents for both locales; the entry's visual form is not a Phase 1 criterion and is replaced in Phase 3.

### Gaps Summary

None. Every success criterion is observably true in the code, the spec, the filesystem and the gate output. The only non-phase-1 behaviour — rendering seven cards from the flat list — is explicitly Phase 3's deliverable.

## Evidence

Canonical chain, run by this verifier from `rm -rf .next` in the project root:

```
npx tsc --noEmit            → exit 0
npm run lint                → ✔ No ESLint warnings or errors
npm run build               → ✓ Compiled successfully / ✓ Generating static pages (8/8)
npx tsc -p tsconfig.probe.json → exit 0
npm run probe:
  phase-01-experience companies 6 roles 7 abdou 2023-07-01..2025-09-01 months 27 logos 6 order 7 oldest-first
  experience-ok
  phase-03-budget total 61378 ceiling 61440 headroom 62 (own files 8)
  ✓ all 35 probes passed
GATE_EXIT=0
```

Probe non-vacuity, on the same tree (mutant reverted, `git status` clean):

```
src/lib/experience/dates.ts:36: const INCLUSIVE_MONTH_OFFSET = 2
EXPERIENCE-FAIL 8 Figure Agency duration: expected 9 months, measured 10
✗ 1/35 probe(s) failed: experience
restored → ✓ all 35 probes passed
```

Zero-role type proof:

```
src/__zero-role-check.ts(3,14): error TS2322: Type '[]' is not assignable to type 'ExperienceRoles'.
  Source has 0 element(s) but target requires 1.
```

Independently recomputed derived facts (from `docs/mockup-spec.json`, Python month-index arithmetic):

```
order: Industrial Service 2023-02-01 → IFSP 2023-04-01 → ABDOU intern 2023-07-01
       → ABDOU full-stack 2024-09-01 → Vello 2025-09-01 → 8 Figure 2025-10-01
       → CI&T 2026-06-01 (open)
ABDOU span 2023-07-01..2025-09-01 | months 27 | roles 15 (intern), 13 (full-stack)
companies: CI&T null (open), 8 Figure 9, Vello 2, ABDOU 27, IFSP 9, Industrial Service 2
```

---

_Verified: 2026-10-20T03:57:07Z_
_Verifier: gsd-verifier_

## VERIFICATION COMPLETE
