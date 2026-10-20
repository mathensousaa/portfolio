---
phase: 01-experience-data-model-logo-assets
fixed_at: 2026-10-20T00:00:00Z
review_path: .planning/phases/01-experience-data-model-logo-assets/REVIEW.md
iteration: 1
findings_in_scope: 10
fixed: 10
skipped: 0
status: all_fixed
---

# Phase 1: Code Review Fix Report

**Fixed at:** 2026-10-20
**Source review:** `.planning/phases/01-experience-data-model-logo-assets/REVIEW.md`
**Iteration:** 1

**Summary:**

- Findings in scope: 10 (4 warnings, 6 info)
- Fixed: 10
- Skipped: 0

## Verification

`workflow.use_worktrees` is `false` in `.planning/config.json`, so every fix was applied and
committed in the **main checkout** — the canonical chain below is reproducible from this tree.

After every fix, all seven legs ran: `rm -rf .next && npx tsc --noEmit && npm run lint &&
npm run build && npx tsc -p tsconfig.probe.json && npm run probe`.

**Final output:** `✓ all 35 probes passed`
**Final byte line:** `phase-03-budget total 61378 ceiling 61440 headroom 62 (own files 8)`

No probe was loosened. Four assertions were added (three WR-03 range pins plus a leap-day control,
one IN-02 end-date pin, one IN-06 reversed-span pin); one unreachable clause (IN-01) was deleted
rather than repurposed.

The rendered half was read out of the production build's prerendered documents
(`.next/server/app/{en,pt-BR}.html`) — see "Rendered evidence" below.

## Fixed Issues

### WR-01: the ABDOU card paired the full-stack title with the whole company tenure

**Files modified:** `src/components/experience/timeline-entry.tsx`
**Commit:** 42ee3a3
**Applied fix:** the primary line now renders the entry's **own** role — `formatRolePeriod` and
`formatRoleDuration` over that role's ISO dates — and each nested earlier role already rendered its
own. The company-level period/duration lines were dropped: they are what produced the misreading,
`formatCompanyPeriod` is no longer imported, and Phase 3's per-card rail label owns the company span.
The header comment now records that the time lines belong to the role, never the company.

### WR-02: the non-localized `location` rendered Portuguese work-mode words on `en`

**Files modified:** `src/types/entities.ts`, `src/lib/mock/experiences.ts`, `docs/mockup-spec.json`,
`src/components/experience/timeline-entry.tsx`, `scripts/probe/phase-01-experience.ts`
**Commit:** 7ad8ace
**Applied fix:** `Experience.location` is `Localized<string> | null`; all six mock rows and all six
spec rows carry both locales; the entry reads `location[locale]`. The probe's `SpecCompany.location`
is `Localized<string>`, `assertCompanies` requires a non-empty string in **both** locales, and
`assertSpecParity` compares per locale. The `en` values are the retired `meta.en` words, not new
copy: `Remote` / `On-site`.

### WR-03: `parseIsoMonth` accepted days the month does not have, and short years became 19xx

**Files modified:** `src/lib/experience/dates.ts`, `scripts/probe/phase-01-experience.ts`
**Commit:** 0f17862
**Applied fix (reject, not clamp):** `LAST_DAY = 31` is replaced by a per-month length table with the
leap-year rule (`isLeapYear` / `lastDayOfMonth`), and `parseIsoMonth` rejects any year below four
digits, so `Date.UTC`'s mapping of `0..99` onto `19xx` cannot apply. `2023-04-31`, `2023-02-30` and
`0099-01-01` now throw a `RangeError` naming the string **before** any formatter runs. UTC anchoring
is untouched (`Date.UTC` + `timeZone: 'UTC'`). Probe additions: three range pins plus
`formatMonthYear('2024-02-29','en') === 'Feb 2024'` as the positive control.

### WR-04: the probe's bare `@ts-expect-error`

**Files modified:** `scripts/probe/phase-01-experience.ts`
**Commit:** 91573cb
**Applied fix:** the directive now carries a description naming what it suppresses and what turns it
red (`TS2578` if `ExperienceRoles` is widened). `npx eslint scripts/probe/phase-01-experience.ts`
exits 0. `package.json`'s lint scope (`next lint`) was **not** widened — that is a milestone-level
lint-gate decision, outside this phase's diff.

### IN-01: the `logoCount` assertion could never fail

**Files modified:** `scripts/probe/phase-01-experience.ts`
**Commit:** a1c69d1
**Applied fix:** the counter, its increment and the closing `logoCount !== COMPANY_COUNT` clause were
deleted. The per-company `existsSync` check is the real logo gate; nothing that could fail was lost.

### IN-02: the tiebreak fixture could not distinguish `role.id` from an `endDate` ordering

**Files modified:** `scripts/probe/phase-01-experience.ts`
**Commit:** 230937a
**Applied fix:** both clones now share the start date **and** the end date (`tieEndDate =
intern.endDate`), with the higher id presented first, so an `endDate`-keyed comparator falls back to
the input order `[higher, lower]` and fails. An explicit assertion pins `[tieEndDate, tieEndDate]`.
Status: fixed — **requires human verification** that the mutant reasoning is the one you want to
lock in.

### IN-03: the tag row keyed pills by tag string across two roles

**Files modified:** `src/components/experience/timeline-entry.tsx`
**Commit:** f5dfc92
**Applied fix:** the flattened row keys each pill `${role.id}:${tag}`, which cannot collide across
roles; the per-company tag set is unchanged.

### IN-04: single-use constants and the dead `match.length` branch

**Files modified:** `src/lib/experience/dates.ts`
**Commit:** 75a59bd
**Applied fix:** `FIRST_MONTH`, `LAST_MONTH`, `FIRST_DAY`, `INCLUSIVE_MONTH_OFFSET`,
`NO_MONTH_REMAINDER` and `ISO_DATE_PARTS` were inlined (`month - 1`, `+ 1`, `remainder === 0`) and
the guard reduced to `if (match === null)`. `MONTHS_PER_YEAR`, `ISO_DATE_PATTERN` and the duration
threshold were kept (CONVENTIONS (c) covers thresholds).

### IN-05: `ORDER_EQUAL`'s doc overstated what produces equality

**Files modified:** `src/lib/experience/roles.ts`
**Commit:** 14a6659
**Applied fix:** the comment now reads "both the start date and the id are equal".

### IN-06: `companySpan` silently ignored a role ending before it starts

**Files modified:** `src/lib/experience/dates.ts`, `scripts/probe/phase-01-experience.ts`
**Commit:** 6c4b896
**Applied fix:** the loop parses the role end once, **before** the span comparisons, and throws
`RangeError(\`<start>..<end> ends before it starts\`)` when the end precedes the start. The doc block
now states ordering is validated. Probe: a synthetic reversed clone of ABDOU's full-stack role must
throw.

## Rendered evidence

Read from the production build's prerendered documents (`.next/server/app/{en,pt-BR}.html`):

| Locale | ABDOU card | Company values |
|---|---|---|
| `en` | `ABDOU \| Retail Design` · `Full-stack Software Engineer` · `Sep 2024 – Sep 2025` · `1 yr 1 mo` · `Jacareí, SP · On-site` · nested `Front-end Software Development Intern` · `Jul 2023 – Sep 2024` · `1 yr 3 mos` | `Remote`, `Santa Monica, California · Remote`, `São José dos Campos, SP · On-site`, `Jacareí, SP · On-site`, `Jacareí, SP · Remote`, `Jacareí, SP · Remote` |
| `pt-BR` | `ABDOU \| Retail Design` · `Full-stack Software Engineer` · `set 2024 – set 2025` · `1 ano 1 mês` · `Jacareí, SP · Presencial` · nested `Front-end Software Development Intern` · `jul 2023 – set 2024` · `1 ano 3 meses` | `Remoto`, `Santa Mónica, Califórnia · Remoto`, `São José dos Campos, SP · Presencial`, `Jacareí, SP · Presencial`, `Jacareí, SP · Remoto`, `Jacareí, SP · Remoto` |

CI&T remains open-ended: `Jun 2026 – Present` / `jun 2026 – atual` with no duration line.

**Unchanged as required:** Vello stays `contract`, Industrial Service stays `freelance`; the probe's
`EXPECTED_EMPLOYMENT_TYPES` map was not touched. The timeline was not redesigned — same classes,
same nesting, same single `data-timeline-entry`.

---

_Fixed: 2026-10-20_
_Fixer: the agent (gsd-code-fixer)_
_Iteration: 1_
