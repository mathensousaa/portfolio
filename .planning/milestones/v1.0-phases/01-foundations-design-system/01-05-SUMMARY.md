---
phase: 01-foundations-design-system
plan: 05
subsystem: ui
tags: [tailwind, next-intl, z-index, contrast, design-tokens, accessibility, nextjs]

# Dependency graph
requires:
  - phase: 01-foundations-design-system (plans 01-04)
    provides: design-system foundations (cn helper, type-role classes, shells, grain overlay, surface tokens) that this gap-closure pass corrects
provides:
  - chrome lifted above the grain at the locked z-index 70 (failing must-have closed)
  - green-shell placeholders on the green surface's own text token (5.03:1)
  - locale-aware nav links through next-intl's Link wrapper
  - self-consistent docs/CONVENTIONS.md (b) green-panel rule
  - 01-05-RECONCILIATION.md record superseding the <=12-char placeholder bound
affects: [phases-4-8-header-nav, phases-4-6-copy, phase-8-accessibility, phase-4-hero]

# Actuals (#2632) — pairs with the plan's `estimate` to calibrate future estimates.
# Realized-diff scale (chars/4 over the diff actually written), not a harness token count.
actuals:
  tokens: 1613
  tasks: 3
  commits: 3

# Tech tracking
tech-stack:
  added: []
  patterns:
    - bare-number z-index utility (z-70) matched to the grain's z-60 mechanism, asserted on both source and built stylesheet per CONVENTIONS (f)
    - locale-aware navigation via next-intl createNavigation(routing) Link/ usePathname wrappers instead of the raw Next.js router

key-files:
  created:
    - .planning/phases/01-foundations-design-system/01-05-RECONCILIATION.md
  modified:
    - src/components/sections/header.tsx
    - src/app/[locale]/page.tsx
    - src/components/sections/navbar-link.tsx
    - docs/CONVENTIONS.md

key-decisions:
  - "Resolved the UI-SPEC copy-table vs locked-contrast conflict in favour of the measured locked rule: the green shells render text-tertiary-foreground (5.03:1) and the conflict is recorded, not silently chosen."
  - "Scoped the locale-aware Link fix to the nav only, keeping hero.tsx's raw Next.js Link for absolute external URLs; asserted exactly one raw import remains in src/ as proof of surgical scope."
  - "z-70 is a bare-number Tailwind v4 utility (same as the grain's z-60), asserted via the emitted z-index:70 declaration rather than assumed."

patterns-established:
  - "Layering contract: shell range 1-7 (inline), grain 60, chrome 70, future cursor 80; nothing ad-hoc between the shell range and 60."

requirements-completed: [FOUND-01, FOUND-03, FOUND-04, QUALITY-03]

# Coverage metadata (#1602) — one entry per shipped deliverable.
coverage:
  - id: D1
    description: "Chrome resolves above the grain: header root at locked z-index 70 over the z-60 grain overlay, proven in source and the built stylesheet (CR-02 / gap 1, the failing must-have)."
    verification:
      - kind: other
        ref: "npx tsc --noEmit && npm run lint && npm run build && (grep -c z-70 header.tsx == 1) && (built CSS has z-index:70 and z-index:60)"
        status: pass
    human_judgment: false
  - id: D2
    description: "The two green-shell placeholders (skills, contato) render in the green surface's text token text-tertiary-foreground (5.03:1) instead of the prohibited dark-only muted token (2.03:1), with every placeholder string byte-identical (CR-01)."
    verification:
      - kind: other
        ref: "grep counts: text-mono-tiny text-tertiary-foreground == 2, text-muted-on-cream == 1, text-muted-foreground == 3; all six [ ... ] strings present exactly once"
        status: pass
    human_judgment: false
  - id: D3
    description: "Nav links preserve the active locale: NavBarLink renders next-intl's locale-aware Link, so a click from a /pt-BR page stays on pt-BR (CR-03)."
    verification:
      - kind: other
        ref: "navbar-link.tsx imports Link + usePathname from @/i18n/navigation and no raw next/link; exactly one raw next/link remains in src/ (hero.tsx)"
        status: pass
    human_judgment: true
    rationale: "The structural import assertion passes deterministically, but the runtime outcome (a click from /pt-BR staying on pt-BR) is behavioral and asserted by no automated test; the plan lists it as an end-of-phase browser check, so a human must confirm it live."
  - id: D4
    description: "docs/CONVENTIONS.md (b) split by surface so the published standard no longer prescribes a below-floor pairing (WR-01): cream text-muted-on-cream 8.91:1, green text-tertiary-foreground 5.03:1, text-muted-on-cream on green 1.76:1 prohibited."
    verification:
      - kind: other
        ref: "grep docs/CONVENTIONS.md records 8.91, 5.03 and 1.76"
        status: pass
    human_judgment: false
  - id: D5
    description: "01-05-RECONCILIATION.md records the <=12-character placeholder bound superseded for [ experiencia ] by the binding UI-SPEC copy contract (gap 2) and the copy-table/green-contrast conflict resolved to the measured 5.03:1 rule, with no copy change."
    verification:
      - kind: other
        ref: "01-05-RECONCILIATION.md exists; grep matches 'superseded', '01-UI-SPEC', 'experiencia', '5.03'"
        status: pass
    human_judgment: false

# Metrics
duration: 6min
completed: 2026-10-16
status: complete
---

# Phase 01 Plan 05: Foundations Gap-Closure Summary

**Chrome lifted above the grain at the locked z-index 70, green-shell placeholders moved onto the green surface's own 5.03:1 text token, locale-aware nav links, and the `[ experiencia ]` character-bound reconciliation recorded — closing CR-01/CR-02/CR-03, WR-01 and gap 2.**

## Performance

- **Duration:** 6 min
- **Started:** 2026-10-16T11:41:23Z
- **Completed:** 2026-10-16T11:48:06Z
- **Tasks:** 3
- **Files modified:** 5 (4 modified, 1 created)

## Accomplishments
- Closed the phase's failing must-have: the header chrome now paints at `z-70`, above the `z-60` grain overlay, so the nav pill, logo and language switcher are no longer covered by the fixed noise layer — proven in both source and the shipped stylesheet.
- Fixed the prohibited 2.03:1 contrast on the two green shells: the `skills` and `contato` placeholders now use `text-tertiary-foreground` (5.03:1), with every placeholder string byte-identical.
- Made the nav links locale-aware (`next-intl`'s `Link`), so navigation from a `/pt-BR` page stays on `pt-BR`, while the hero's external-URL links correctly keep the raw Next.js `Link`.
- Corrected `docs/CONVENTIONS.md` (b) to split the surface rule by cream vs green, so the published standard no longer prescribes a below-floor pairing.
- Wrote `01-05-RECONCILIATION.md`, explicitly superseding the ≤12-character placeholder bound for `[ experiencia ]` with the binding UI-SPEC copy contract and resolving the copy-table/green-contrast conflict in favour of the measured locked rule.

## Task Commits

Each task was committed atomically:

1. **Task 1: Lift the chrome above the grain** - `c1224b6` (fix)
2. **Task 2: Green shells on the green surface text token (code + published rule)** - `85a23ae` (fix)
3. **Task 3: Locale-aware nav links + reconciliation record** - `64b10ce` (fix)

**Plan metadata:** committed as the `docs(01-05)` commit that contains this SUMMARY.

_Note: the three task commits are measured from `plan_head_before` (`10fead2`) to `plan_head_after` (`64b10ce`)._

## Files Created/Modified
- `src/components/sections/header.tsx` - chrome root `z-50` → `z-70` (locked layering value)
- `src/app/[locale]/page.tsx` - `skills` + `contato` placeholder headings onto `text-tertiary-foreground`; strings/ids untouched
- `src/components/sections/navbar-link.tsx` - `Link` now imported from `@/i18n/navigation` alongside `usePathname` (raw `next/link` import removed)
- `docs/CONVENTIONS.md` - section (b) split by surface with the three measured ratios (8.91 / 5.03 / 1.76)
- `.planning/phases/01-foundations-design-system/01-05-RECONCILIATION.md` - two-entry reconciliation record (gap 2 + token conflict)

## Decisions Made
- **Copy-table vs locked-contrast conflict resolved to the measured locked rule.** The UI-SPEC copy table prescribed `text-muted-foreground` for the green shells while the same document's "Contrast constraint" locked rule prohibits it on green (2.03:1). Chose the measured locked rule (5.03:1) because it is explicit, literal-derived, marked "Locked rule", and corroborated by `docs/CONVENTIONS.md`; recorded the conflict in the reconciliation file rather than silently picking. The colour of a placeholder is not "copy", so no string or copy decision changed.
- **Locale-aware `Link` scoped to the nav only.** `hero.tsx`'s raw Next.js `Link` serves absolute external URLs (GitHub, LinkedIn) where a locale-prefixed href would be wrong, so it is deliberately left as-is; the assertion that exactly one raw `next/link` import remains in `src/` proves the fix was surgical.
- **`z-70` as a bare-number utility, asserted not assumed.** Same mechanism as the grain's `z-60`; the verify greps the compiled `z-index:70` declaration in the built stylesheet alongside the source class (CONVENTIONS (f) pairing rule).

## Deviations from Plan

None - plan executed exactly as written.

_All three tasks' `<automated>` gates and `<acceptance_criteria>` passed on the first run; the toolchain (`npx tsc --noEmit`, `npm run lint`, `npm run build`) was green in tasks 1, 2 and 3._

---

**Total deviations:** 0 auto-fixed.
**Impact on plan:** None — no scope creep, no unplanned work.

## Issues Encountered
None.

## User Setup Required
None - no external service configuration required.

## Known Stubs
None. The `[ sobre ]`, `[ skills ]`, `[ projetos ]`, `[ experiencia ]`, `[ contato ]` and `[ footer ]` shell labels are the contract-documented Phase 1 mono placeholders (must-have truth #5), intentionally replaced by real copy in Phases 4–6 through the same roles — not defects and not stubs.

## Carried as the verifier's recorded dispositions (not delivered here)
Consistent with must-have truths, this plan claims neither of the two type-role facts and records them as the phase verifier already did:
1. **behavior-unverified** — "each of the 13 roles renders at its locked size, weight, tracking and leading" (`01-VERIFICATION.md` `behavior_unverified_items[0]`): 12 of 13 roles have no Phase 1 consumer (D-16 keeps shells to mono placeholders). This plan adds no role consumer.
2. **Deferred to Phase 4** — the inline-typography site `hero.tsx` (`text-4xl sm:text-6xl …`, `leading-tight`) against the no-inline-typography standard (`01-VERIFICATION.md` `deferred[0]`, D-17). This plan does not edit `hero.tsx`.

## Next Phase Readiness
- All Phase 1 gap-closure items (CR-01/CR-02/CR-03, WR-01, gap 2) are closed or reconciled; the remaining review findings (WR-02…WR-09, IN-01…IN-13, entrance-screen `z-[999]`) are explicitly dispositioned as deferred/recorded in the plan's ledger.
- Ready for `/gsd-verify-work 01` and the end-of-phase human check (chrome crispness on `/en`; locale-preserving nav click on `/pt-BR`).

---
*Phase: 01-foundations-design-system*
*Completed: 2026-10-16*

## Self-Check: PASSED

- **Created files exist:** `01-05-SUMMARY.md`, `01-05-RECONCILIATION.md`, `src/components/sections/header.tsx`, `src/app/[locale]/page.tsx`, `src/components/sections/navbar-link.tsx`, `docs/CONVENTIONS.md` — all FOUND.
- **Task commits exist** (ancestors of HEAD): `c1224b6`, `85a23ae`, `64b10ce` — all FOUND. SUMMARY commit `6494422` FOUND.
- **Toolchain actually run and green:** `npx tsc --noEmit` ✓, `npm run lint` (next lint) ✓ "No ESLint warnings or errors", `npm run build` ✓ (8/8 static pages) — run in tasks 1, 2 and 3, each exit 0.
- **Task-level assertions verified** (not claimed, executed): z-70 present exactly once and no 8–59 band token in `header.tsx`/`section.tsx`; built stylesheet contains `z-index:70` + `z-index:60`; green `text-tertiary-foreground` count 2, cream 1, dark-muted 3; all six placeholder strings byte-identical and each exactly once; `navbar-link.tsx` imports `Link, usePathname` from `@/i18n/navigation` with no `next/link`, exactly one raw `next/link` remains (hero.tsx); `01-05-RECONCILIATION.md` cites `01-UI-SPEC`, `experiencia`, `5.03`, `superseded`.
- **No forbidden file modified:** no existing PLAN, SUMMARY, `01-VERIFICATION.md` or `01-UI-SPEC.md` was changed.
