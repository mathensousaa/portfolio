---
phase: 01
review: 01-REVIEW.md
titles: json
findings:
  - id: WR-10
    severity: warning
    disposition: open
    title: "Unquoted `Source Serif 4` — the `text-serif-lead` role silently renders the wrong family (NEW)"
  - id: WR-02
    severity: warning
    disposition: open
    title: "The page has no `<main>` landmark and the footer is not exposed as `contentinfo` (prior, deferred in 01-05 — NOT RESOLVED)"
  - id: WR-03
    severity: warning
    disposition: open
    title: "The shell primitive consumes none of the rhythm tokens the spec assigns to the shells (prior, deferred in 01-05 — NOT RESOLVED)"
  - id: WR-04
    severity: warning
    disposition: open
    title: "Missing `GA_ID` still ships a broken gtag request (prior, deferred in 01-05 — NOT RESOLVED)"
  - id: WR-05
    severity: warning
    disposition: open
    title: "Unchecked `as` cast over runtime message JSON (prior, deferred in 01-05 — NOT RESOLVED)"
  - id: WR-06
    severity: warning
    disposition: open
    title: "`NumberTicker` is a hook-using client component with no `'use client'` (prior, deferred in 01-05 — NOT RESOLVED)"
  - id: WR-07
    severity: warning
    disposition: open
    title: "`NumberTicker` latches forever and mixes React/imperative ownership of one text node (prior, deferred in 01-05 — NOT RESOLVED)"
  - id: WR-08
    severity: warning
    disposition: open
    title: "Mobile loses the language switcher; desktop chrome flashes on first paint (prior, deferred in 01-05 — NOT RESOLVED)"
  - id: WR-09
    severity: warning
    disposition: open
    title: "`TextFill` never kills its tween; `onComplete` in the deps restarts the animation (prior, deferred in 01-05 — NOT RESOLVED)"
  - id: IN-14
    severity: info
    disposition: open
    title: "`<GoogleAnalytics>` is mounted outside `<body>` (NEW)"
  - id: IN-15
    severity: info
    disposition: open
    title: "`TextFill` server-renders the finished frame, then snaps to the wipe start (NEW)"
  - id: IN-16
    severity: info
    disposition: open
    title: "External links use `target=\"_blank\"` without `rel=\"noopener noreferrer\"` (NEW)"
  - id: IN-01
    severity: info
    disposition: open
    title: "Convention (a)'s `data-slot` is absent from every phase primitive; `Section` cannot receive `aria-labelledby` (prior — NOT RESOLVED)"
  - id: IN-02
    severity: info
    disposition: open
    title: "`TYPE_ROLES` duplicates the CSS `@utility` names with nothing coupling them (prior — NOT RESOLVED)"
  - id: IN-03
    severity: info
    disposition: open
    title: "`SHELLS[index - 1]` positional coupling (prior — NOT RESOLVED)"
  - id: IN-04
    severity: info
    disposition: open
    title: "Redundant breakpoint class on the logo (prior — NOT RESOLVED)"
  - id: IN-05
    severity: info
    disposition: open
    title: "Magic geometry in `text-fill.tsx`, duplicated across JSX and the tween (prior — NOT RESOLVED)"
  - id: IN-06
    severity: info
    disposition: open
    title: "Hard-coded DOM id `text-clip` (prior — NOT RESOLVED)"
  - id: IN-07
    severity: info
    disposition: open
    title: "`direction=\"down\"` starts from the wrong value; `decimalPlaces` is unvalidated (prior — NOT RESOLVED)"
  - id: IN-08
    severity: info
    disposition: open
    title: "Theme-independent tokens duplicated across `:root` and `.dark` (prior — NOT RESOLVED)"
  - id: IN-09
    severity: info
    disposition: open
    title: "Mixed tab/space indentation; `prettier --check` fails and the pre-commit hook cannot catch it (prior — NOT RESOLVED)"
  - id: IN-10
    severity: info
    disposition: open
    title: "The seam's two literals are independent (prior — NOT RESOLVED)"
  - id: IN-11
    severity: info
    disposition: open
    title: "Convention (f)'s rationale is stale for this repo (prior — NOT RESOLVED)"
  - id: IN-12
    severity: info
    disposition: open
    title: "Duplicate imports and a redundant fragment in the layout (prior — NOT RESOLVED)"
  - id: IN-13
    severity: info
    disposition: open
    title: "The hero child re-declares the shell's responsibilities (prior — NOT RESOLVED, deferred to Phase 4)"
  - id: IN-17
    severity: info
    disposition: open
    title: "Placeholder a11y name baked into a reusable primitive (NEW)"
  - id: CR-01
    severity: critical
    disposition: fixed
    title: "`text-muted-foreground` used on both green shells — 2.03:1, explicitly prohibited"
  - id: CR-02
    severity: critical
    disposition: fixed
    title: "Chrome renders below the grain overlay (`z-50` vs the locked `z-70`)"
  - id: CR-03
    severity: critical
    disposition: fixed
    title: "Nav links drop the locale — `next/link` used instead of next-intl's `Link`"
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "`docs/CONVENTIONS.md` prescribes a green-panel token that measures 1.76:1"
open: 26
fixed: 4
total: 30
recorded: 2026-10-16T13:37:14.479Z
---

# Phase 01: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-10 | warning | open | - |
| WR-02 | warning | open | - |
| WR-03 | warning | open | - |
| WR-04 | warning | open | - |
| WR-05 | warning | open | - |
| WR-06 | warning | open | - |
| WR-07 | warning | open | - |
| WR-08 | warning | open | - |
| WR-09 | warning | open | - |
| IN-14 | info | open | - |
| IN-15 | info | open | - |
| IN-16 | info | open | - |
| IN-01 | info | open | - |
| IN-02 | info | open | - |
| IN-03 | info | open | - |
| IN-04 | info | open | - |
| IN-05 | info | open | - |
| IN-06 | info | open | - |
| IN-07 | info | open | - |
| IN-08 | info | open | - |
| IN-09 | info | open | - |
| IN-10 | info | open | - |
| IN-11 | info | open | - |
| IN-12 | info | open | - |
| IN-13 | info | open | - |
| IN-17 | info | open | - |
| CR-01 | critical | fixed | fixed by plan 01-05; verified 2026-10-16 by code re-review + security audit + UI re-audit (not in the current review) |
| CR-02 | critical | fixed | fixed by plan 01-05; verified 2026-10-16 by code re-review + security audit + UI re-audit (not in the current review) |
| CR-03 | critical | fixed | fixed by plan 01-05; verified 2026-10-16 by code re-review + security audit + UI re-audit (not in the current review) |
| WR-01 | warning | fixed | fixed by plan 01-05; verified 2026-10-16 by code re-review + security audit + UI re-audit (not in the current review) |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
