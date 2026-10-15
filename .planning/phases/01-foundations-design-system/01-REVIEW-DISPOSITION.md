---
phase: 01
review: 01-REVIEW.md
titles: json
findings:
  - id: CR-01
    severity: critical
    disposition: open
    title: "`text-muted-foreground` used on both green shells — 2.03:1, explicitly prohibited"
  - id: CR-02
    severity: critical
    disposition: open
    title: "Chrome renders below the grain overlay (`z-50` vs the locked `z-70`)"
  - id: CR-03
    severity: critical
    disposition: open
    title: "Nav links drop the locale — `next/link` used instead of next-intl's `Link`"
  - id: WR-01
    severity: warning
    disposition: open
    title: "`docs/CONVENTIONS.md` prescribes a green-panel token that measures 1.76:1"
  - id: WR-02
    severity: warning
    disposition: open
    title: "The footer is not exposed as the `<footer>` landmark, and the page has no `<main>`"
  - id: WR-03
    severity: warning
    disposition: open
    title: "The shell primitive consumes none of the rhythm the spec assigns to the shells"
  - id: WR-04
    severity: warning
    disposition: open
    title: "Missing `GA_ID` silently ships a broken gtag request"
  - id: WR-05
    severity: warning
    disposition: open
    title: "Unchecked `as` cast over runtime message JSON"
  - id: WR-06
    severity: warning
    disposition: open
    title: "`NumberTicker` is a hook-using client component with no `'use client'`"
  - id: WR-07
    severity: warning
    disposition: open
    title: "`hasAnimated` latches forever — a changed `value` never re-renders"
  - id: WR-08
    severity: warning
    disposition: open
    title: "Mobile loses the language switcher; the desktop chrome flashes on first paint"
  - id: WR-09
    severity: warning
    disposition: open
    title: "`TextFill` never kills its tween, and `onComplete` in the deps restarts the animation"
  - id: IN-01
    severity: info
    disposition: open
    title: "Convention (a)'s `data-slot` is absent from every primitive in this phase"
  - id: IN-02
    severity: info
    disposition: open
    title: "`TYPE_ROLES` duplicates the CSS `@utility` names with nothing coupling them"
  - id: IN-03
    severity: info
    disposition: open
    title: "`SHELLS[index - 1]` positional coupling in the shell primitive"
  - id: IN-04
    severity: info
    disposition: open
    title: "Redundant breakpoint class on the logo"
  - id: IN-05
    severity: info
    disposition: open
    title: "Magic geometry in `text-fill.tsx`, duplicated across JSX and the tween"
  - id: IN-06
    severity: info
    disposition: open
    title: "Hard-coded DOM id `text-clip`"
  - id: IN-07
    severity: info
    disposition: open
    title: "`direction=\"down\"` starts from the wrong value; `decimalPlaces` is unvalidated"
  - id: IN-08
    severity: info
    disposition: open
    title: "Theme-independent tokens duplicated across `:root` and `.dark`"
  - id: IN-09
    severity: info
    disposition: open
    title: "Mixed tab/space indentation; `prettier --check` fails and the hook cannot catch it"
  - id: IN-10
    severity: info
    disposition: open
    title: "The seam's two literals are independent"
  - id: IN-11
    severity: info
    disposition: open
    title: "Convention (f)'s rationale is stale for this repo"
  - id: IN-12
    severity: info
    disposition: open
    title: "Duplicate imports and a redundant fragment in the layout"
  - id: IN-13
    severity: info
    disposition: open
    title: "The hero child re-declares the shell's responsibilities"
open: 25
total: 25
recorded: 2026-10-15T23:53:55.054Z
---

# Phase 01: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| CR-01 | critical | open | - |
| CR-02 | critical | open | - |
| CR-03 | critical | open | - |
| WR-01 | warning | open | - |
| WR-02 | warning | open | - |
| WR-03 | warning | open | - |
| WR-04 | warning | open | - |
| WR-05 | warning | open | - |
| WR-06 | warning | open | - |
| WR-07 | warning | open | - |
| WR-08 | warning | open | - |
| WR-09 | warning | open | - |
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

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
