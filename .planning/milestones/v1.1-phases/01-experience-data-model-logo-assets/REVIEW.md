---
phase: 01-experience-data-model-logo-assets
reviewed: 2026-10-20T04:00:44Z
depth: deep
files_reviewed: 13
files_reviewed_list:
  - docs/mockup-spec.json
  - scripts/probe/phase-01-experience.ts
  - scripts/probe/phase-02-career.ts
  - scripts/probe/phase-02-content.ts
  - scripts/probe/phase-06-a11y.ts
  - scripts/probe/phase-06-timeline.ts
  - scripts/probe/run.cjs
  - src/components/experience/experience-constants.ts
  - src/components/experience/timeline-entry.tsx
  - src/lib/experience/dates.ts
  - src/lib/experience/roles.ts
  - src/lib/mock/experiences.ts
  - src/types/entities.ts
findings:
  critical: 0
  warning: 4
  info: 6
  total: 10
status: issues_found
---

# Phase 1: Code Review Report

**Reviewed:** 2026-10-20T04:00:44Z
**Depth:** deep (all of standard plus cross-file call-chain, contract-boundary and probe-integrity analysis)
**Files Reviewed:** 13
**Status:** issues_found

## Summary

The data-model work is sound and I could not break it. I verified the arithmetic against D-03 by hand and
by execution: `inclusiveMonthCount` returns 27 / 15 / 13 / 9 / 2 for the five pinned pairs, the ABDOU span
resolves `2023-07-01..2025-09-01` → 27 → `2 anos 3 meses` / `2 yrs 3 mos`, and the four open-ended paths
(CI&T alone, and `companySpan` with a mixed open/closed set) return `null` at the company level and in both
formatters. `formatMonthYear` is genuinely UTC-anchored (`Date.UTC` + `timeZone: 'UTC'`), so the rendered
month cannot shift on a UTC+X host; I confirmed `dez`/`mai`/`ago`/`set`/`jan` resolve correctly in both
locales. `flattenExperienceRoles` is pure (the probe's before/after `JSON.stringify` is a real check, not a
decoration), fixed-comparator, `readonly`-input, and returns the seven rows in the mandated order. The
`[ExperienceRole, ...ExperienceRole[]]` tuple does fail `tsc` on `[]` and the `@ts-expect-error` gate is
therefore load-bearing. `npx tsc --noEmit` is green, `npm run probe` prints `✓ all 35 probes passed`, and I
re-verified every count in `01-GATE-EVIDENCE.md`.

On security: nothing in scope builds a URL, path or selector from data. The logo path is a literal per
company (`/logos/<slug>.jpg`), the probe's only filesystem join is guarded by an equality against
`EXPECTED_LOGOS` **and** a closed `/^\/logos\/[a-z0-9-]+\.jpg$/` pattern before `join`, and there is no new
`dangerouslySetInnerHTML`, `innerHTML`, `eval` or dynamic class construction. No secrets.

The four amended v1.0 probes were re-expressed, not loosened: `sub` → `previousRoles` guards read the same
shape, `period`'s bilingual check was replaced by the role `description` check (not deleted), and the
`phase-06-a11y` depth walk that proves the nested `<ul>` sits inside the entry's own `<li>` is still a real
walk, not a string count. No Phase 3 redesign leaked into `timeline-entry.tsx`: it is the same vertical
company-per-row leaf with `period`/`meta` swapped for derived time lines and `location`.

What follows is what is still wrong: one content defect that reproduces the very misreading the phase was
chartered to remove, one locale regression in the retired `meta` field, one validation gap that contradicts
`dates.ts`'s own stated invariant, and one new instance of a lint-gate hole the milestone already carries.

## Warnings

### WR-01: the ABDOU card still pairs the full-stack title with the whole company tenure

**File:** `src/components/experience/timeline-entry.tsx:70`, `:87-93`

**Issue:** The leaf renders `primaryRole.title` (the latest role) and then `formatCompanyPeriod(...)` and
`formatCompanyDuration(...)` — the **company** span and count, never the primary role's own. For ABDOU the
rendered block is therefore

```
ABDOU | Retail Design
Full-stack Software Engineer
jul 2023 – set 2025
2 anos 3 meses
```

which is the exact artefact `01-CONTEXT.md` names as the reason the phase exists: *"the ABDOU row reads
`role: 'Full-stack Software Engineer'` with `period: 'jul 2023 – set 2025'`, pairing the latest title with
the whole company tenure."* The shape was fixed; the displayed sentence was not — it is now derived instead
of stored, and `formatRolePeriod` / `formatRoleDuration` are called for **previous** roles only (`:129`,
`:119`), so the primary role's real dates (`2024-09-01..2025-09-01`, 13 months) never appear anywhere on
the page. `docs/v2-proposal-hero-experience.md:279` fixes the target grammar as per-role
(`SET 2024 – SET 2025 · 1 ano 1 mês`) and `:262` states the period moved to the per-role rail label, so the
company-level total under a role title is not the v2 reading either.

**Fix:** render the primary role's own line, and keep the company total only if something still needs it:

```tsx
<p className="text-card-title-md text-primary-foreground">{primaryRole.title}</p>
<p className="text-mono-tiny text-muted-on-cream">{formatRolePeriod(primaryRole, locale)}</p>
{primaryRoleDuration !== null ? (
  <p className="text-mono-tiny text-muted-on-cream">{primaryRoleDuration}</p>
) : null}
```

with `const primaryRoleDuration = formatRoleDuration(primaryRole, locale)`. If the company span must stay
visible, label it as such on the company line rather than under the title.

### WR-02: the retired bilingual `meta` was replaced by a non-localized `location`, so `en` renders Portuguese work-mode words

**File:** `src/types/entities.ts:125-126`, `src/lib/mock/experiences.ts:72`, `:107`, `:142`, `:177`,
`:225`, `:260`, `src/components/experience/timeline-entry.tsx:94-96`

**Issue:** D-04 reduced `meta` to `location: string | null`, and every row now carries one Portuguese
string (`'Remoto'`, `'Santa Mónica, Califórnia · Remoto'`, `'São José dos Campos, SP · Presencial'`,
`'Jacareí, SP · Presencial'`). The field has no locale, so the English page renders `Remoto` / `Presencial`
on all six cards, where the retired `meta.en` said `Remote` / `On-site`. The phase therefore trades one
bilingual field for one Portuguese-only field at the contract level — a regression that outlives Phase 3,
because `location` is the API column now, not just a placeholder line. The probe cannot catch it: its
`location` parity check (`phase-01-experience.ts:616`) compares one string to one spec string and passes.

**Fix:** make the field bilingual, mirroring the field it replaced:

```ts
/** The company's city and work mode, e.g. `"Jacareí, SP · Presencial"` (D-04). */
location: Localized<string> | null
```

and split the work-mode word at render (`location` = city, `t('workMode.remote' | 'onSite')`) if only the
city is meant to be data.

### WR-03: `parseIsoMonth` accepts days the month does not have, and `Date.UTC` silently rolls them into the next month

**File:** `src/lib/experience/dates.ts:26-30`, `:97-113`, `:259-266`

**Issue:** `LAST_DAY = 31` is applied uniformly, so `2023-04-31` passes validation; `Date.UTC(2023, 3, 31)`
is 1 May and `formatMonthYear` — whose doc block promises *"the rendered month is the month the ISO date
names on every host"* — returns `mai 2023`, not `abr`. Likewise `feb 30` → `Mar 2023`. Measured, not
inferred:

```
formatMonthYear('2023-04-31','pt-BR') -> "mai 2023"
formatMonthYear('2023-02-30','en')    -> "Mar 2023"
formatMonthYear('0099-01-01','en')    -> "Jan 1999"   // Date.UTC maps years 0..99 to 19xx
```

This is the one place where the module's fail-loudly thesis inverts: month 13 throws a named `RangeError`,
but an impossible day renders a wrong month with no signal, so a backend date defect reaches the rail as a
plausible-looking lie instead of an error. The comment on `:29` defers *"day validity beyond the range"* to
the backend, which is a choice — but then `Date.UTC` should not be the validator of record.

**Fix:** round-trip the construct and reject when it moved, plus require a four-digit-plausible year:

```ts
const instant = Date.UTC(year, month - FIRST_MONTH, day)
const constructed = new Date(instant)
if (constructed.getUTCMonth() !== month - FIRST_MONTH || year < MINIMUM_FOUR_DIGIT_YEAR) {
  throw invalidDate(iso)
}
```

or keep a per-month length table and reject `day > daysInMonth(year, month)` in `parseIsoMonth`, so the
throw names the offending string before any formatter runs.

### WR-04: the new probe's bare `@ts-expect-error` adds another instance to the still-open lint-gate hole (v1.0 `WR-05`)

**File:** `scripts/probe/phase-01-experience.ts:698`, with `package.json:9` (`"lint": "next lint"`)

**Issue:** `npx eslint scripts/probe/phase-01-experience.ts` exits 1:

```
698:1  error  Include a description after the "@ts-expect-error" directive to explain why
              the @ts-expect-error is necessary ...  @typescript-eslint/ban-ts-comment
```

`npm run lint` is green because `next lint` scans only the Next directories, so the phase's 721 new lines
of probe code are outside the lint gate entirely — the class v1.0's `02-REVIEW.md` WR-05 already recorded
(`open` in `02-REVIEW-DISPOSITION.md`). This phase widens it by one instance in its own new file. A bare
directive is also weaker evidence than the SUMMARY implies: it suppresses *any* error on that line, so if
the tuple ever widened in a way that produced a different diagnostic the gate would still read green.

**Fix:** describe the directive, and consider adding `scripts` to the lint invocation or an
`eslint.config.mjs` block for `scripts/**` (which also closes the five `no-require-imports` errors in
`run.cjs`):

```ts
// @ts-expect-error — a zero-role company must not typecheck (D-01); fails TS2578 if widened to ExperienceRole[]
const zeroRoles: ExperienceRoles = []
```

## Info

### IN-01: the `logoCount` assertion can never fail

**File:** `scripts/probe/phase-01-experience.ts:312`, `:360`, `:394-396`

**Issue:** `logoCount += 1` runs unconditionally inside a loop over `experiences`, whose length is already
asserted to be 6 at `:304`. The `if (logoCount !== COMPANY_COUNT)` branch is therefore unreachable — it
reads like a sixth-logo check but proves nothing the length assertion did not. `assertCompanies` is the
probe's longest function and a dead clause invites the reader to trust coverage it does not have.

**Fix:** drop `logoCount` (the per-company `existsSync` already gates each logo), or make it count only rows
whose `companyLogoUrl` actually resolved to an existing file, so the total can differ from 6.

### IN-02: the tiebreak fixture cannot distinguish `role.id` from an `endDate` ordering

**File:** `scripts/probe/phase-01-experience.ts:526-553`

**Issue:** The synthetic pair shares `startDate: '2023-07-01'`, with ids `104` (full-stack clone) and `3`
(intern clone) in that input order. But the intern clone's `endDate` is `2024-09-01` and the full-stack
clone's is `2025-09-01`, so a comparator keyed on `endDate` — a wrong comparator — produces the same
`[3, 104]` order and the clause passes. Since no real pair shares a start date, the whole suite would stay
green under that mutant.

**Fix:** give the two clones the same `endDate` (or invert them so `endDate` and `id` disagree), leaving
`role.id` as the only field that can produce the expected order.

### IN-03: the tag row's React key is the tag string across two roles' tag lists

**File:** `src/components/experience/timeline-entry.tsx:104-108`

**Issue:** `experience.roles.flatMap((role) => role.tags).map((tag) => <CardPill key={tag} …>)` is now
data-dependent on tag uniqueness *within a company*. ABDOU's two lists happen to be disjoint, so it renders
cleanly today; the moment one company's roles share a tag (`Next.js` across a promotion, say) React emits a
duplicate-key warning and may drop or duplicate a pill. The pre-change code keyed a per-company list that
could not have duplicates by construction.

**Fix:** make the key role-scoped:

```tsx
{experience.roles.flatMap((role) =>
  role.tags.map((tag) => <CardPill key={`${role.id}:${tag}`} label={tag} />),
)}
```

### IN-04: named constants around trivial literals, plus one unreachable branch

**File:** `src/lib/experience/dates.ts:21-42`, `:100`

**Issue:** `FIRST_MONTH`, `LAST_MONTH`, `FIRST_DAY`, `LAST_DAY`, `INCLUSIVE_MONTH_OFFSET` and
`NO_MONTH_REMAINDER` each carry a doc block for a value used once, so the arithmetic at `:108`, `:122` and
`:141` reads `parts.month - FIRST_MONTH`, `+ INCLUSIVE_MONTH_OFFSET` and `remainder === NO_MONTH_REMAINDER`
where the bare numbers would be clearer and the constants contribute nothing (CONVENTIONS (c) is about
spacing, durations and thresholds, not about `1`). `match.length !== ISO_DATE_PARTS + 1` at `:100` is dead:
a three-group anchored pattern always yields four elements when `match !== null`.

**Fix:** inline the unit-bearing literals, keep `MONTHS_PER_YEAR` and `ISO_DATE_PATTERN`, and reduce the
guard to `if (match === null) throw invalidDate(iso)`.

### IN-05: the comparator comment overstates what produces equality

**File:** `src/lib/experience/roles.ts:28-29`

**Issue:** `ORDER_EQUAL` is documented as *"only an identical id can produce it"*, but the comparator only
reaches that line after both `startDate` comparisons returned equal, so it takes an identical **start date
and** an identical id. A reader auditing "is this total?" would conclude `id` alone is sufficient.

**Fix:** `/** The comparison result when both the start date and the id are equal. */`

### IN-06: `companySpan` does not reject a role whose end precedes its start

**File:** `src/lib/experience/dates.ts:153-186`

**Issue:** The doc block says *"Every role's dates are parsed on the way, so a malformed one fails here
rather than downstream"*. Parse shape and ranges do fail, but ordering does not: a role recorded
`2024-01-01..2023-01-01` alongside one spanning `2023-06..2025-06` has its reversed end silently ignored
(`roleEndIndex > endIndex` is false), no `RangeError` is raised, and the company duration is derived from a
span the bad row never contributed to. `inclusiveMonthCount` would have rejected that row, but it is never
called on it.

**Fix:** validate inside the loop, before the comparisons:

```ts
if (role.endDate !== null && monthIndex(parseIsoMonth(role.endDate)) < roleStartIndex) {
  throw new RangeError(`${role.startDate}..${role.endDate} ends before it starts`)
}
```

---

_Reviewed: 2026-10-20T04:00:44Z_
_Reviewer: the agent (gsd-code-reviewer)_
_Depth: deep_

## REVIEW COMPLETE
