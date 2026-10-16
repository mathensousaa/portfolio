---
phase: 02
review: 02-REVIEW.md
titles: json
findings:
  - id: CR-01
    severity: critical
    disposition: fixed
    title: "`isResumePayload` is an unsound type predicate — a partial body resolves as a typed resume and the selectors return `undefined`"
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "`mergeSkillsWithPresentation` resolves its key through the prototype chain, so a prototype-named skill silently renders at the origin instead of throwing"
  - id: WR-02
    severity: warning
    disposition: fixed
    title: "the live branch has no request timeout, so an unresponsive API never becomes the rendered failure state"
  - id: WR-03
    severity: warning
    disposition: fixed
    title: "the \"retained probe harness\" has no committed runner — the `@/` resolver shim exists only inside a SUMMARY command string"
  - id: IN-01
    severity: info
    disposition: open
    title: "the typed error's message is a user-visible string, so `DataLayerError`'s format is a UI contract"
  - id: IN-02
    severity: info
    disposition: open
    title: "the boundary probe asserts only the marker string, not that any failure content renders"
  - id: IN-03
    severity: info
    disposition: open
    title: "`ResumeResponse` carries no CV/resume field, so D-12's \"`ResumeResponse` surfaces the CV download\" is not met by the contract"
  - id: IN-04
    severity: info
    disposition: open
    title: "mock tables are inconsistently mutable, and the mutable ones are process-wide shared singletons"
  - id: IN-05
    severity: info
    disposition: open
    title: "`accessors.ts` omits the `server-only` marker the phase's own pattern map mandates, and three client exports have no consumer"
  - id: IN-06
    severity: info
    disposition: open
    title: "four experience rows claim `node: 'active'` while three of them carry an `endDate`"
  - id: IN-07
    severity: info
    disposition: open
    title: "a non-JSON 200 body is reported as \"could not reach the API\""
open: 7
fixed: 4
total: 11
recorded: 2026-10-16T21:02:04Z
---

# Phase 02: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| CR-01 | critical | fixed | 7fbdaf6 - guard now requires profile plus all eight arrays; the failure probe rejects a {"profile":{}} 200 and the compiled guard was reverted to prove the probe fails |
| WR-01 | warning | fixed | ff92b36 - Object.hasOwn replaces the === undefined test; the presentation probe asserts all four prototype-member keys throw, reverted to prove it fails |
| WR-02 | warning | fixed | 7fbdaf6 - the live fetch carries AbortSignal.timeout(RESUME_TIMEOUT_MS); measured at 10009ms against a real non-responding server |
| WR-03 | warning | fixed | 8b31271 - scripts/probe/run.cjs and npm run probe are committed; all seven probes re-run from the tree |
| IN-01 | info | open | - |
| IN-02 | info | open | - |
| IN-03 | info | open | - |
| IN-04 | info | open | - |
| IN-05 | info | open | - |
| IN-06 | info | open | - |
| IN-07 | info | open | - |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
